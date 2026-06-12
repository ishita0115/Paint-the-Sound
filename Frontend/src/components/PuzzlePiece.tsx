import type { PuzzlePiece as PuzzlePieceType } from '../types'
import { cn } from '../lib/utils'

interface PuzzlePieceProps {
  piece: PuzzlePieceType
  isDragging?: boolean
  onDragStart?: (e: React.DragEvent) => void
  onDragEnd?: (e: React.DragEvent) => void
}

export function PuzzlePiece({ piece, isDragging, onDragStart, onDragEnd }: PuzzlePieceProps) {
  const renderShape = () => {
    const size = piece.size
    const style = {
      fill: piece.color,
      stroke: 'hsl(var(--foreground))',
      strokeWidth: 2,
    }

    switch (piece.shape) {
      case 'circle':
        return <circle cx={size / 2} cy={size / 2} r={size / 2 - 2} {...style} />
      
      case 'square':
        return <rect x={2} y={2} width={size - 4} height={size - 4} {...style} />
      
      case 'triangle':
        return (
          <polygon
            points={`${size / 2},2 ${size - 2},${size - 2} 2,${size - 2}`}
            {...style}
          />
        )
      
      case 'hexagon':
        const hexPoints = Array.from({ length: 6 }, (_, i) => {
          const angle = (Math.PI / 3) * i
          const x = size / 2 + ((size / 2 - 2) * Math.cos(angle))
          const y = size / 2 + ((size / 2 - 2) * Math.sin(angle))
          return `${x},${y}`
        }).join(' ')
        return <polygon points={hexPoints} {...style} />
      
      case 'star':
        const starPoints = Array.from({ length: 10 }, (_, i) => {
          const angle = (Math.PI / 5) * i - Math.PI / 2
          const radius = i % 2 === 0 ? size / 2 - 2 : (size / 2 - 2) * 0.5
          const x = size / 2 + radius * Math.cos(angle)
          const y = size / 2 + radius * Math.sin(angle)
          return `${x},${y}`
        }).join(' ')
        return <polygon points={starPoints} {...style} />
      
      case 'diamond':
        return (
          <polygon
            points={`${size / 2},2 ${size - 2},${size / 2} ${size / 2},${size - 2} 2,${size / 2}`}
            {...style}
          />
        )
      
      case 'pentagon':
        const pentPoints = Array.from({ length: 5 }, (_, i) => {
          const angle = (Math.PI * 2 / 5) * i - Math.PI / 2
          const x = size / 2 + ((size / 2 - 2) * Math.cos(angle))
          const y = size / 2 + ((size / 2 - 2) * Math.sin(angle))
          return `${x},${y}`
        }).join(' ')
        return <polygon points={pentPoints} {...style} />
      
      case 'octagon':
        const octPoints = Array.from({ length: 8 }, (_, i) => {
          const angle = (Math.PI / 4) * i
          const x = size / 2 + ((size / 2 - 2) * Math.cos(angle))
          const y = size / 2 + ((size / 2 - 2) * Math.sin(angle))
          return `${x},${y}`
        }).join(' ')
        return <polygon points={octPoints} {...style} />
      
      default:
        return <circle cx={size / 2} cy={size / 2} r={size / 2 - 2} {...style} />
    }
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        'cursor-move transition-all hover:scale-110 active:scale-95',
        isDragging && 'opacity-50'
      )}
      style={{ width: piece.size, height: piece.size }}
    >
      <svg
        width={piece.size}
        height={piece.size}
        viewBox={`0 0 ${piece.size} ${piece.size}`}
        className="drop-shadow-lg"
      >
        {renderShape()}
      </svg>
    </div>
  )
}