import { useState } from 'react'
import type { PuzzlePiece as PuzzlePieceType } from '../types'
import { PuzzlePiece } from './PuzzlePiece'
import { cn } from '../lib/utils'

interface GameBoardProps {
  pieces: PuzzlePieceType[]
  onPiecesChange: (pieces: PuzzlePieceType[]) => void
  isSubmitted?: boolean
  correctPattern?: PuzzlePieceType[]
}

export function GameBoard({ pieces, onPiecesChange, isSubmitted, correctPattern }: GameBoardProps) {
  const [draggedPiece, setDraggedPiece] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const handleDragStart = (index: number) => (e: React.DragEvent) => {
    setDraggedPiece(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (index: number) => (e: React.DragEvent) => {
    e.preventDefault()
    setDragOverIndex(index)
  }

  const handleDrop = (index: number) => (e: React.DragEvent) => {
    e.preventDefault()
    
    if (draggedPiece === null) return

    const newPieces = [...pieces]
    const [removed] = newPieces.splice(draggedPiece, 1)
    newPieces.splice(index, 0, removed)

    onPiecesChange(newPieces)
    setDraggedPiece(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = () => {
    setDraggedPiece(null)
    setDragOverIndex(null)
  }

  const isCorrectPosition = (piece: PuzzlePieceType, index: number) => {
    if (!isSubmitted || !correctPattern) return false
    return correctPattern[index]?.id === piece.id
  }

  return (
    <div className="w-full space-y-4">
      <div className="text-center text-sm text-muted-foreground">
        <p className="font-semibold mb-2">💡 Tip: Drag and drop the shapes to rearrange them</p>
        <p>The position numbers below show where each piece currently is (Position 1, 2, 3...)</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-8 bg-card rounded-lg border-2 border-dashed border-border">
        {pieces.map((piece, index) => (
          <div
            key={piece.id}
            onDragOver={handleDragOver(index)}
            onDrop={handleDrop(index)}
            className={cn(
              'relative transition-all p-4 rounded-lg border-2 flex flex-col items-center gap-2',
              dragOverIndex === index && 'bg-accent border-primary scale-105',
              !isSubmitted && 'border-border hover:border-primary/50',
              isSubmitted && isCorrectPosition(piece, index) && 'bg-green-100 dark:bg-green-900/20 border-green-500',
              isSubmitted && !isCorrectPosition(piece, index) && 'bg-red-100 dark:bg-red-900/20 border-red-500'
            )}
          >
            {/* Position Label */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground rounded-full text-xs font-bold shadow-md">
              Position {index + 1}
            </div>
            
            {/* Piece */}
            <div className="mt-2">
              <PuzzlePiece
                piece={piece}
                isDragging={draggedPiece === index}
                onDragStart={handleDragStart(index)}
                onDragEnd={handleDragEnd}
              />
            </div>
            
            {/* Piece Info */}
            <div className="text-center text-xs text-muted-foreground">
              <div className="font-semibold capitalize">{piece.shape}</div>
              <div className="text-[10px]">ID: {piece.id}</div>
            </div>
            
            {/* Validation Icon */}
            {isSubmitted && (
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-background border-2 shadow-lg">
                {isCorrectPosition(piece, index) ? '✓' : '✗'}
              </div>
            )}
          </div>
        ))}
      </div>
      
      {!isSubmitted && (
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm">
            <strong>How to play:</strong> Listen to the sound carefully. Each shape represents a part of the sound wave. 
            Drag them to arrange in the order that matches what you hear (from left to right, top to bottom).
          </p>
        </div>
      )}
    </div>
  )
}