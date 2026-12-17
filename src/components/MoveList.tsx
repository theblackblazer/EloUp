import React, { useEffect, useRef } from 'react';
import {
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  FlipVertical2,
} from 'lucide-react';
import type { AnalyzedMove } from '../types/chess';
import { CLASSIFICATION_META } from '../utils/classifications';

interface MoveListProps {
  moves: AnalyzedMove[];
  currentPly: number;
  onSelectPly: (ply: number) => void;
  onFlipBoard: () => void;
}

export const MoveList: React.FC<MoveListProps> = ({
  moves,
  currentPly,
  onSelectPly,
  onFlipBoard,
}) => {
  const activeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [currentPly]);

  // Group into pairs (white move, black move)
  const pairs: { moveNumber: number; white?: AnalyzedMove; black?: AnalyzedMove }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1],
    });
  }

  const renderMoveBtn = (move?: AnalyzedMove) => {
    if (!move) return <div className="move-cell empty" />;
    const isActive = move.ply === currentPly;
    const meta = CLASSIFICATION_META[move.classification];
    const showBadge = move.classification !== 'good' && move.classification !== 'excellent';

    return (
      <button
        ref={isActive ? activeRef : undefined}
        type="button"
        onClick={() => onSelectPly(move.ply)}
        className={`move-cell ${isActive ? 'active' : ''}`}
      >
        <span className="move-san">{move.san}</span>
        {showBadge && (
          <span
            className="move-inline-badge"
            style={{ color: meta.textColor }}
            title={meta.label}
          >
            {meta.symbol}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="movelist-container">
      <div className="movelist-scroll">
        {pairs.map((pair) => (
          <div key={pair.moveNumber} className="move-pair-row">
            <span className="move-num">{pair.moveNumber}.</span>
            {renderMoveBtn(pair.white)}
            {renderMoveBtn(pair.black)}
          </div>
        ))}
      </div>

      {/* Navigation Controls */}
      <div className="nav-controls">
        <button
          type="button"
          className="nav-btn"
          onClick={() => onSelectPly(0)}
          disabled={currentPly === 0}
          title="First move (Home)"
        >
          <ChevronsLeft size={18} />
        </button>
        <button
          type="button"
          className="nav-btn"
          onClick={() => onSelectPly(Math.max(0, currentPly - 1))}
          disabled={currentPly === 0}
          title="Previous move (Left Arrow)"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          className="nav-btn"
          onClick={() => onSelectPly(Math.min(moves.length, currentPly + 1))}
          disabled={currentPly >= moves.length}
          title="Next move (Right Arrow)"
        >
          <ChevronRight size={18} />
        </button>
        <button
          type="button"
          className="nav-btn"
          onClick={() => onSelectPly(moves.length)}
          disabled={currentPly >= moves.length}
          title="Last move (End)"
        >
          <ChevronsRight size={18} />
        </button>
        <button
          type="button"
          className="nav-btn flip-btn"
          onClick={onFlipBoard}
          title="Flip board (F)"
        >
          <FlipVertical2 size={16} />
        </button>
      </div>
    </div>
  );
};
