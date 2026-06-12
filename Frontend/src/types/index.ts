export interface PuzzlePiece {
  id: number
  shape: 'circle' | 'square' | 'triangle' | 'hexagon' | 'star' | 'diamond' | 'pentagon' | 'octagon'
  color: string
  size: number
  correctPosition: number
  frequency: number
  amplitude: number
}

export interface Level {
  id: number
  name: string
  difficulty: 'easy' | 'medium' | 'hard'
  audio_file: string
  description: string
}

export interface LevelData {
  level: Level
  audioUrl: string
  puzzlePieces: PuzzlePiece[]
  correctPattern: PuzzlePiece[]
  pattern: AudioPattern
}

export interface AudioPattern {
  spectral_centroid: number[]
  chroma: number[][]
  mfcc: number[][]
  zcr: number[]
  rolloff: number[]
  tempo: number
  beat_frames: number[]
  onset_strength: number[]
  duration: number
  sample_rate: number
}

export interface ValidationResponse {
  score: number
  correct: boolean
  message: string
  nextLevel: number | null
}