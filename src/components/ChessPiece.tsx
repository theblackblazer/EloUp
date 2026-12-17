import React from 'react';

interface ChessPieceProps {
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: 'w' | 'b';
}

export const ChessPiece: React.FC<ChessPieceProps> = ({ type, color }) => {
  return (
    <img
      src={`/pieces/neo/${color}${type}.svg`}
      alt={`${color}${type}`}
      className="piece-svg"
      draggable={false}
    />
  );
};
