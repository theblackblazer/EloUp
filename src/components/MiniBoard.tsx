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
  const { pieces, highlights } = useMemo(() => {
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

    const board = chess.board();
    const pieceList: { key: string; src: string; col: number; row: number }[] = [];
    const hlList: { key: string; col: number; row: number }[] = [];

    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = `${FILES[f]}${RANKS[r]}`;
        const col = orientation === 'w' ? f : 7 - f;
        const row = orientation === 'w' ? r : 7 - r;

        if (last && (last.from === sq || last.to === sq)) {
          hlList.push({ key: `hl-${sq}`, col, row });
        }

        const piece = board[r]?.[f];
        if (piece) {
          pieceList.push({
            key: `${sq}-${piece.color}${piece.type}`,
            src: `/pieces/neo/${piece.color}${piece.type}.svg`,
            col,
            row,
          });
        }
      }
    }

    return { pieces: pieceList, highlights: hlList };
  }, [moves, fen, orientation]);

  return (
    <div className="mini-board">
      {highlights.map((hl) => (
        <div
          key={hl.key}
          className="mini-sq-hl-box"
          style={{
            transform: `translate3d(${hl.col * 100}%, ${hl.row * 100}%, 0)`,
          }}
        />
      ))}
      {pieces.map((p) => (
        <div
          key={p.key}
          className="mini-piece-slot"
          style={{
            transform: `translate3d(${p.col * 100}%, ${p.row * 100}%, 0)`,
          }}
        >
          <img
            src={p.src}
            alt=""
            className="mini-piece-img"
            draggable={false}
            loading="lazy"
            decoding="async"
          />
        </div>
      ))}
    </div>
  );
});
