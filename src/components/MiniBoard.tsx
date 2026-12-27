import React, { useMemo } from 'react';
import { Chess } from 'chess.js';

interface MiniBoardProps {
  moves?: string[];
  fen?: string;
  orientation?: 'w' | 'b';
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const MiniBoard: React.FC<MiniBoardProps> = React.memo(({
  moves = [],
  fen,
  orientation = 'w',
}) => {
  const { board, lastMove } = useMemo(() => {
    const chess = fen ? new Chess(fen) : new Chess();
    let last: { from: string; to: string } | null = null;
    if (!fen) {
      for (const san of moves) {
        try {
          const m = chess.move(san);
          if (m) last = { from: m.from, to: m.to };
        } catch {
          break;
        }
      }
    }
    return { board: chess.board(), lastMove: last };
  }, [moves, fen]);

  const displayRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const displayFiles = orientation === 'w' ? FILES : [...FILES].reverse();

  return (
    <div className="mini-board">
      {displayRanks.map((rank) =>
        displayFiles.map((file) => {
          const sq = `${file}${rank}`;
          const rIdx = RANKS.indexOf(rank);
          const fIdx = FILES.indexOf(file);
          const isLight = (rIdx + fIdx) % 2 === 0;
          const piece = board[rIdx]?.[fIdx] ?? null;
          const isHighlight =
            lastMove?.from === sq || lastMove?.to === sq;

          return (
            <div
              key={sq}
              className={`mini-sq-cell ${isLight ? 'sq-light' : 'sq-dark'} ${
                isHighlight ? 'mini-sq-hl' : ''
              }`}
            >
              {piece && (
                <img
                  src={`/pieces/neo/${piece.color}${piece.type}.svg`}
                  alt=""
                  className="mini-piece-img"
                  draggable={false}
                />
              )}
            </div>
          );
        })
      )}
    </div>
  );
});
