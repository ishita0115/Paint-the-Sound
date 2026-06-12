import type { Level, LevelData, PuzzlePiece, ValidationResponse } from '../types'

const API_BASE_URL = '/api'

export const api = {
  async getLevels(): Promise<{ levels: Level[] }> {
    const response = await fetch(`${API_BASE_URL}/levels`)
    if (!response.ok) throw new Error('Failed to fetch levels')
    return response.json()
  },

  async getLevel(levelId: number): Promise<LevelData> {
    const response = await fetch(`${API_BASE_URL}/level/${levelId}`)
    if (!response.ok) throw new Error('Failed to fetch level')
    return response.json()
  },

  async validateSolution(
    pattern: PuzzlePiece[],
    level: number,
    correctPattern: PuzzlePiece[]
  ): Promise<ValidationResponse> {
    const response = await fetch(`${API_BASE_URL}/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pattern, level, correctPattern }),
    })
    if (!response.ok) throw new Error('Failed to validate solution')
    return response.json()
  },

  async uploadAudio(file: File): Promise<any> {
    const formData = new FormData()
    formData.append('audio', file)
    
    const response = await fetch(`${API_BASE_URL}/upload-audio`, {
      method: 'POST',
      body: formData,
    })
    if (!response.ok) throw new Error('Failed to upload audio')
    return response.json()
  },
}