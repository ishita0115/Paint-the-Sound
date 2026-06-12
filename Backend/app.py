from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import librosa
import numpy as np
from scipy import signal
import os
import json
from pathlib import Path
import soundfile as sf

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
AUDIO_FOLDER = 'audio_files'
Path(UPLOAD_FOLDER).mkdir(exist_ok=True)
Path(AUDIO_FOLDER).mkdir(exist_ok=True)

class AudioAnalyzer:
    """Analyzes audio files and extracts visual patterns"""
    
    @staticmethod
    def analyze_audio(file_path):
        """Extract frequency, amplitude, and waveform data from audio"""
        # Load audio file
        y, sr = librosa.load(file_path, duration=10)  # Load first 10 seconds
        
        # Extract features
        # 1. Spectral centroid (brightness)
        spectral_centroids = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
        
        # 2. Chroma features (pitch classes)
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        
        # 3. MFCC (timbre)
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        
        # 4. Zero crossing rate (percussiveness)
        zcr = librosa.feature.zero_crossing_rate(y)[0]
        
        # 5. Spectral rolloff
        rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr)[0]
        
        # 6. Tempo and beat frames
        tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
        
        # 7. Onset strength (rhythm)
        onset_env = librosa.onset.onset_strength(y=y, sr=sr)
        
        # Create pattern signature
        pattern = {
            'spectral_centroid': spectral_centroids.tolist(),
            'chroma': chroma.tolist(),
            'mfcc': mfcc.tolist(),
            'zcr': zcr.tolist(),
            'rolloff': rolloff.tolist(),
            'tempo': float(tempo),
            'beat_frames': beat_frames.tolist(),
            'onset_strength': onset_env.tolist(),
            'duration': float(librosa.get_duration(y=y, sr=sr)),
            'sample_rate': sr
        }
        
        return pattern
    
    @staticmethod
    def generate_puzzle_pieces(pattern, difficulty='medium'):
        """Generate visual puzzle pieces from audio pattern"""
        pieces = []
        
        # Extract dominant frequencies for shape generation
        chroma = np.array(pattern['chroma'])
        mfcc = np.array(pattern['mfcc'])
        
        # Number of pieces based on difficulty
        num_pieces = {'easy': 4, 'medium': 6, 'hard': 8}[difficulty]
        
        # Generate pieces based on audio features
        for i in range(num_pieces):
            # Calculate position in the pattern
            section = len(chroma[0]) // num_pieces
            start_idx = i * section
            end_idx = (i + 1) * section
            
            # Extract features for this section
            section_chroma = chroma[:, start_idx:end_idx]
            section_mfcc = mfcc[:, start_idx:end_idx]
            
            # Determine shape based on dominant pitch class
            dominant_pitch = np.argmax(np.mean(section_chroma, axis=1))
            shapes = ['circle', 'square', 'triangle', 'hexagon', 'star', 'diamond', 'pentagon', 'octagon']
            shape = shapes[dominant_pitch % len(shapes)]
            
            # Determine color based on spectral features
            brightness = np.mean(pattern['spectral_centroid'][start_idx:end_idx])
            normalized_brightness = (brightness - min(pattern['spectral_centroid'])) / (max(pattern['spectral_centroid']) - min(pattern['spectral_centroid']) + 1e-10)
            
            # Color mapping based on brightness and pitch
            hue = (dominant_pitch * 30) % 360
            saturation = 60 + (normalized_brightness * 40)
            lightness = 45 + (normalized_brightness * 20)
            
            # Size based on amplitude
            size_factor = np.mean(np.abs(section_mfcc[0]))
            size = max(40, min(120, 60 + size_factor * 10))
            
            piece = {
                'id': i,
                'shape': shape,
                'color': f'hsl({hue}, {saturation}%, {lightness}%)',
                'size': float(size),
                'correctPosition': i,
                'frequency': float(dominant_pitch),
                'amplitude': float(np.mean(np.abs(section_mfcc[0])))
            }
            pieces.append(piece)
        
        return pieces

class PuzzleValidator:
    """Validates player's puzzle solutions"""
    
    @staticmethod
    def calculate_score(player_pattern, correct_pattern):
        """Calculate score based on pattern matching"""
        if len(player_pattern) != len(correct_pattern):
            return 0
        
        # Check exact matches
        exact_matches = sum(1 for i, piece in enumerate(player_pattern) 
                          if piece['id'] == correct_pattern[i]['id'])
        
        # Check adjacent matches (pieces that are close to correct position)
        adjacent_matches = 0
        for i, piece in enumerate(player_pattern):
            correct_pos = correct_pattern[i]['id']
            if abs(piece['id'] - correct_pos) == 1:
                adjacent_matches += 1
        
        # Calculate score (exact matches worth more)
        total_pieces = len(correct_pattern)
        score = ((exact_matches * 100) + (adjacent_matches * 50)) / total_pieces
        
        return min(100, score)

# Sample levels data
LEVELS = [
    {
        'id': 1,
        'name': 'Gentle Waves',
        'difficulty': 'easy',
        'audio_file': 'level1.wav',
        'description': 'Match the gentle sound pattern'
    },
    {
        'id': 2,
        'name': 'Rhythmic Pulse',
        'difficulty': 'medium',
        'audio_file': 'level2.wav',
        'description': 'Arrange the rhythmic elements'
    },
    {
        'id': 3,
        'name': 'Complex Harmony',
        'difficulty': 'hard',
        'audio_file': 'level3.wav',
        'description': 'Master the complex sound structure'
    }
]

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'Paint the Sound API is running'})

@app.route('/api/levels', methods=['GET'])
def get_levels():
    """Get all available levels"""
    return jsonify({'levels': LEVELS})

@app.route('/api/level/<int:level_id>', methods=['GET'])
def get_level(level_id):
    """Get specific level data with puzzle pieces"""
    level = next((l for l in LEVELS if l['id'] == level_id), None)
    
    if not level:
        return jsonify({'error': 'Level not found'}), 404
    
    # For demo, create a simple audio pattern if file doesn't exist
    audio_path = os.path.join(AUDIO_FOLDER, level['audio_file'])
    
    if not os.path.exists(audio_path):
        # Generate a simple sine wave for demo
        duration = 5
        sr = 22050
        t = np.linspace(0, duration, int(sr * duration))
        
        # Create a simple melody
        frequencies = [440, 494, 523, 587, 659, 698, 784, 880]  # A4 to A5
        y = np.zeros_like(t)
        
        for i, freq in enumerate(frequencies[:4]):
            section_start = int(i * len(t) / 4)
            section_end = int((i + 1) * len(t) / 4)
            y[section_start:section_end] = np.sin(2 * np.pi * freq * t[section_start:section_end])
        
        sf.write(audio_path, y, sr)
    
    # Analyze audio and generate puzzle
    pattern = AudioAnalyzer.analyze_audio(audio_path)
    puzzle_pieces = AudioAnalyzer.generate_puzzle_pieces(pattern, level['difficulty'])
    
    # Shuffle pieces for the player
    import random
    shuffled_pieces = puzzle_pieces.copy()
    random.shuffle(shuffled_pieces)
    
    return jsonify({
        'level': level,
        'audioUrl': f'/api/audio/{level["audio_file"]}',
        'puzzlePieces': shuffled_pieces,
        'correctPattern': puzzle_pieces,  # Store for validation
        'pattern': pattern
    })

@app.route('/api/audio/<filename>', methods=['GET'])
def get_audio(filename):
    """Serve audio files"""
    audio_path = os.path.join(AUDIO_FOLDER, filename)
    if os.path.exists(audio_path):
        return send_file(audio_path, mimetype='audio/wav')
    return jsonify({'error': 'Audio file not found'}), 404

@app.route('/api/validate', methods=['POST'])
def validate_solution():
    """Validate player's puzzle solution"""
    data = request.json
    player_pattern = data.get('pattern', [])
    level_id = data.get('level', 1)
    correct_pattern = data.get('correctPattern', [])
    
    # Calculate score
    score = PuzzleValidator.calculate_score(player_pattern, correct_pattern)
    
    # Determine if passed (score >= 70)
    passed = score >= 70
    
    response = {
        'score': score,
        'correct': passed,
        'message': 'Perfect!' if score == 100 else 'Great job!' if passed else 'Try again!',
        'nextLevel': level_id + 1 if passed and level_id < len(LEVELS) else None
    }
    
    return jsonify(response)

@app.route('/api/upload-audio', methods=['POST'])
def upload_audio():
    """Upload custom audio file for analysis"""
    if 'audio' not in request.files:
        return jsonify({'error': 'No audio file provided'}), 400
    
    file = request.files['audio']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    # Save file
    filename = f'custom_{len(os.listdir(UPLOAD_FOLDER))}.wav'
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)
    
    # Analyze audio
    try:
        pattern = AudioAnalyzer.analyze_audio(filepath)
        puzzle_pieces = AudioAnalyzer.generate_puzzle_pieces(pattern, 'medium')
        
        return jsonify({
            'success': True,
            'pattern': pattern,
            'puzzlePieces': puzzle_pieces,
            'audioUrl': f'/api/custom-audio/{filename}'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/custom-audio/<filename>', methods=['GET'])
def get_custom_audio(filename):
    """Serve uploaded audio files"""
    audio_path = os.path.join(UPLOAD_FOLDER, filename)
    if os.path.exists(audio_path):
        return send_file(audio_path, mimetype='audio/wav')
    return jsonify({'error': 'Audio file not found'}), 404

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)