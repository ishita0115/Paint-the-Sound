# 🎨🎵 Paint the Sound

A game where sound waves transform into visual patterns. Listen to audio, watch the waveform visualization, and arrange shapes to match the correct sound pattern.

## Architecture

### Frontend (React + TypeScript)
- **Audio Visualization**: Real-time waveform display using Web Audio API
- **Interactive Puzzle**: Drag-and-drop interface for arranging shapes
- **Visual Effects**: Canvas-based animations and smooth transitions
- **Responsive Design**: Beautiful UI with Tailwind CSS v4

### Backend (Flask + Python)
- **Audio Analysis**: Sound processing with librosa
- **Pattern Generation**: Converts audio features to visual puzzle pieces
- **Puzzle Validation**: Compares player solutions with correct patterns
- **Level Management**: Progressive difficulty system

## How It Works

1. **Audio Input**: Play preloaded sound clips or upload custom audio
2. **Sound Analysis**: Backend extracts frequency, amplitude, rhythm, and spectral features
3. **Visual Generation**: Features are converted to shapes with specific colors and sizes
4. **Player Interaction**: Drag and arrange shapes to match the sound pattern
5. **Validation**: Backend scores the arrangement and unlocks next level

## Quick Start

### Backend Setup

```bash
cd Backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Backend runs on `http://localhost:5000`

### Frontend Setup

```bash
cd Frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

## Tech Stack

**Frontend:**
- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router v7
- Web Audio API
- Lucide React (icons)

**Backend:**
- Flask
- librosa (audio analysis)
- numpy/scipy (signal processing)
- soundfile (audio I/O)

## Game Features

- 🎵 Real-time audio visualization
- 🎨 Dynamic shape generation based on sound
- 🎯 Multiple difficulty levels (Easy, Medium, Hard)
- 📊 Score tracking and validation
- 🔄 Progressive level unlocking
- 🎭 Beautiful gradient UI
- 📱 Responsive design

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/levels` - Get all levels
- `GET /api/level/<id>` - Get level with puzzle pieces
- `GET /api/audio/<filename>` - Serve audio files
- `POST /api/validate` - Validate puzzle solution
- `POST /api/upload-audio` - Upload custom audio for analysis

## How to Play

1. **Listen**: Play the sound and watch the waveform visualization
2. **Arrange**: Drag and drop shapes to match the sound pattern
3. **Submit**: Check your solution and get scored
4. **Progress**: Unlock the next level by scoring 70% or higher

## Audio Analysis Features

The backend extracts:
- Spectral centroid (brightness)
- Chroma features (pitch classes)
- MFCC (timbre)
- Zero crossing rate (percussiveness)
- Spectral rolloff
- Tempo and beat frames
- Onset strength (rhythm)

These features determine:
- **Shape**: Based on dominant pitch class
- **Color**: Based on spectral brightness (HSL values)
- **Size**: Based on amplitude

## License

MIT