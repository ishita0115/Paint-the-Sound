import { useEffect, useRef } from 'react'
import { Play, Pause } from 'lucide-react'

interface AudioVisualizerProps {
  audioUrl: string
  isPlaying: boolean
  onPlayPause: () => void
}

export function AudioVisualizer({ audioUrl, isPlaying, onPlayPause }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null)
  const animationRef = useRef<number | undefined>(undefined)

  // Initialize audio context only once
  useEffect(() => {
    const initAudio = () => {
      if (!audioRef.current || audioContextRef.current) return

      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 2048
        analyser.smoothingTimeConstant = 0.8

        // Only create source if it doesn't exist
        if (!sourceRef.current) {
          const source = audioContext.createMediaElementSource(audioRef.current)
          source.connect(analyser)
          analyser.connect(audioContext.destination)
          sourceRef.current = source
        }

        audioContextRef.current = audioContext
        analyserRef.current = analyser
      } catch (error) {
        console.error('Failed to initialize audio context:', error)
      }
    }

    // Delay initialization until user interaction
    const handleFirstPlay = () => {
      initAudio()
    }

    const audio = audioRef.current
    if (audio) {
      audio.addEventListener('play', handleFirstPlay, { once: true })
    }

    return () => {
      if (audio) {
        audio.removeEventListener('play', handleFirstPlay)
      }
    }
  }, [])

  // Handle visualization
  useEffect(() => {
    if (!isPlaying || !analyserRef.current || !canvasRef.current) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      return
    }

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const analyser = analyserRef.current
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    const draw = () => {
      if (!isPlaying) return
      
      animationRef.current = requestAnimationFrame(draw)

      analyser.getByteTimeDomainData(dataArray)

      // Clear with semi-transparent background for trail effect
      ctx.fillStyle = 'rgba(240, 240, 245, 0.2)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw waveform
      ctx.lineWidth = 3
      ctx.strokeStyle = 'hsl(222.2 47.4% 11.2%)'
      ctx.beginPath()

      const sliceWidth = (canvas.width * 1.0) / bufferLength
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0
        const y = (v * canvas.height) / 2

        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }

        x += sliceWidth
      }

      ctx.lineTo(canvas.width, canvas.height / 2)
      ctx.stroke()
    }

    draw()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isPlaying])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close()
      }
    }
  }, [])

  const handlePlayPause = async () => {
    if (!audioRef.current) return

    try {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        // Resume audio context if suspended
        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume()
        }
        await audioRef.current.play()
      }
      onPlayPause()
    } catch (error) {
      console.error('Playback error:', error)
    }
  }

  return (
    <div className="w-full space-y-4">
      <canvas
        ref={canvasRef}
        width={800}
        height={200}
        className="w-full h-48 bg-secondary rounded-lg border border-border"
      />
      <div className="flex items-center justify-center">
        <button
          onClick={handlePlayPause}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-lg"
        >
          {isPlaying ? (
            <>
              <Pause className="w-5 h-5" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              Play Sound
            </>
          )}
        </button>
      </div>
      <audio ref={audioRef} src={audioUrl} loop />
    </div>
  )
}