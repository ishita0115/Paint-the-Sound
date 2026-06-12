import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AudioVisualizer } from '../components/AudioVisualizer'
import { GameBoard } from '../components/GameBoard'
import { api } from '../services/api'
import type { LevelData, PuzzlePiece } from '../types'
import { ArrowLeft, CheckCircle, RotateCcw, Eye, EyeOff } from 'lucide-react'

export function GamePage() {
  const { levelId } = useParams<{ levelId: string }>()
  const navigate = useNavigate()
  
  const [levelData, setLevelData] = useState<LevelData | null>(null)
  const [currentPieces, setCurrentPieces] = useState<PuzzlePiece[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [message, setMessage] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [showHint, setShowHint] = useState(false)

  useEffect(() => {
    loadLevel()
  }, [levelId])

  const loadLevel = async () => {
    try {
      setLoading(true)
      const data = await api.getLevel(Number(levelId))
      setLevelData(data)
      setCurrentPieces(data.puzzlePieces)
      setIsSubmitted(false)
      setScore(null)
      setMessage('')
    } catch (error) {
      console.error('Failed to load level:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!levelData) return

    try {
      const result = await api.validateSolution(
        currentPieces,
        levelData.level.id,
        levelData.correctPattern
      )
      
      setScore(result.score)
      setMessage(result.message)
      setIsSubmitted(true)

      if (result.correct && result.nextLevel) {
        setTimeout(() => {
          navigate(`/game/${result.nextLevel}`)
        }, 2000)
      }
    } catch (error) {
      console.error('Failed to validate solution:', error)
    }
  }

  const handleReset = () => {
    if (!levelData) return
    setCurrentPieces([...levelData.puzzlePieces])
    setIsSubmitted(false)
    setScore(null)
    setMessage('')
    setShowHint(false)
  }

  const handleShowHint = () => {
    setShowHint(!showHint)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-semibold">Loading level...</div>
      </div>
    )
  }

  if (!levelData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-semibold">Level not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-accent transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Levels
          </button>
          <div className="text-center">
            <h1 className="text-3xl font-bold">{levelData.level.name}</h1>
            <p className="text-muted-foreground">{levelData.level.description}</p>
            <span className="inline-block mt-2 px-3 py-1 bg-primary text-primary-foreground rounded-full text-sm font-medium">
              {levelData.level.difficulty.toUpperCase()}
            </span>
          </div>
          <div className="w-32" />
        </div>

        {/* Audio Visualizer */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Listen to the Sound</h2>
          <AudioVisualizer
            audioUrl={levelData.audioUrl}
            isPlaying={isPlaying}
            onPlayPause={() => setIsPlaying(!isPlaying)}
          />
        </div>

        {/* Instructions */}
        <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <h3 className="text-lg font-bold mb-3 text-center">🎯 How to Solve This Puzzle</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl mb-2">🎵</div>
              <p><strong>Step 1:</strong> Play the sound and listen carefully to the pattern</p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">👁️</div>
              <p><strong>Step 2:</strong> Watch how the waveform changes - each shape represents a different part</p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">🎨</div>
              <p><strong>Step 3:</strong> Drag shapes to match the sound flow from beginning to end</p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-white/50 dark:bg-gray-800/50 rounded text-center">
            <p className="text-xs text-muted-foreground">
              💡 <strong>Hint:</strong> Brighter colors = higher frequencies, Larger shapes = louder sounds
            </p>
          </div>
        </div>

        {/* Game Board */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Arrange the Pieces</h2>
            <button
              onClick={handleShowHint}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm font-medium shadow-md"
            >
              {showHint ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Hide Hint
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Show Hint
                </>
              )}
            </button>
          </div>
          
          {showHint && levelData.correctPattern && (
            <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-2 border-yellow-400">
              <p className="text-sm font-semibold mb-3 text-center">🔍 Correct Order Preview:</p>
              <div className="flex flex-wrap gap-3 justify-center">
                {levelData.correctPattern.map((piece, index) => (
                  <div key={piece.id} className="text-center">
                    <div className="text-xs font-bold mb-1 text-yellow-700 dark:text-yellow-300">
                      Position {index + 1}
                    </div>
                    <div className="opacity-60">
                      <svg width={piece.size * 0.6} height={piece.size * 0.6} viewBox={`0 0 ${piece.size} ${piece.size}`}>
                        <circle cx={piece.size / 2} cy={piece.size / 2} r={piece.size / 2 - 2} fill={piece.color} stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </div>
                    <div className="text-[10px] mt-1 text-muted-foreground">
                      {piece.shape} (ID: {piece.id})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <GameBoard
            pieces={currentPieces}
            onPiecesChange={setCurrentPieces}
            isSubmitted={isSubmitted}
            correctPattern={levelData.correctPattern}
          />
        </div>

        {/* Score Display */}
        {isSubmitted && score !== null && (
          <div className="mb-6 p-6 bg-card rounded-lg border-2 text-center">
            <div className="text-4xl font-bold mb-2">
              Score: {Math.round(score)}%
            </div>
            <div className="text-lg text-muted-foreground">{message}</div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            Reset
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitted}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle className="w-5 h-5" />
            Submit Solution
          </button>
        </div>
      </div>
    </div>
  )
}