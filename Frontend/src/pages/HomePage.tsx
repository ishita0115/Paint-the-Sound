import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import type { Level } from '../types'
import { Music, Play } from 'lucide-react'

export function HomePage() {
  const navigate = useNavigate()
  const [levels, setLevels] = useState<Level[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLevels()
  }, [])

  const loadLevels = async () => {
    try {
      const data = await api.getLevels()
      setLevels(data.levels)
    } catch (error) {
      console.error('Failed to load levels:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-500'
      case 'medium':
        return 'bg-yellow-500'
      case 'hard':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Music className="w-16 h-16 text-primary" />
          </div>
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Paint the Sound
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Transform sound waves into visual patterns. Listen, visualize, and arrange shapes to match the audio signature.
          </p>
        </div>

        {/* How to Play */}
        <div className="mb-12 p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-center">How to Play</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">Listen</h3>
              <p className="text-sm text-muted-foreground">
                Play the sound and watch the waveform visualization
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">Arrange</h3>
              <p className="text-sm text-muted-foreground">
                Drag and drop shapes to match the sound pattern
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">Submit</h3>
              <p className="text-sm text-muted-foreground">
                Check your solution and unlock the next level
              </p>
            </div>
          </div>
        </div>

        {/* Levels */}
        <div>
          <h2 className="text-3xl font-bold mb-8 text-center">Choose Your Level</h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="text-lg">Loading levels...</div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {levels.map((level) => (
                <div
                  key={level.id}
                  className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer"
                  onClick={() => navigate(`/game/${level.id}`)}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-blue-400 opacity-20 rounded-bl-full" />
                  
                  <div className="relative p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="text-sm font-semibold text-muted-foreground mb-1">
                          Level {level.id}
                        </div>
                        <h3 className="text-2xl font-bold mb-2">{level.name}</h3>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${getDifficultyColor(level.difficulty)}`}>
                        {level.difficulty.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-muted-foreground mb-6 min-h-[3rem]">
                      {level.description}
                    </p>
                    
                    <button className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg group-hover:bg-primary/90 transition-colors">
                      <Play className="w-5 h-5" />
                      Start Level
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}