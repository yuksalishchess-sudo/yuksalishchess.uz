import React from 'react';
import { Chessboard } from 'react-chessboard';

interface ChessBoardProps {
  gamePosition: string; // FEN
  onPieceDrop: (source: string, target: string) => boolean;
  orientation?: 'white' | 'black';
  isPuzzle?: boolean;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({ 
  gamePosition,
  onPieceDrop,
  orientation = 'white',
}) => {
  // Using 'as any' to bypass TypeScript definition mismatch for 'position' prop in react-chessboard
  const Board = Chessboard as any;

  return (
    <div className="w-full max-w-[600px] aspect-square shadow-2xl rounded-lg overflow-hidden border-8 border-slate-800 bg-slate-800">
      <Board 
        position={gamePosition} 
        onPieceDrop={onPieceDrop}
        boardOrientation={orientation}
        customDarkSquareStyle={{ backgroundColor: '#B45309' }} // Amber-700
        customLightSquareStyle={{ backgroundColor: '#FDE68A' }} // Amber-200
        animationDuration={200}
      />
    </div>
  );
};