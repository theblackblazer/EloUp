import React, { useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import type { MoveClassification } from '../types/chess';
import { CLASSIFICATION_META } from '../utils/classifications';
import { ChessPiece } from './ChessPiece';

export interface SquareHighlight {
  square: string;
  color: 'green' | 'red' | 'blue';
}

export interface BoardArrow {
  from: string;
  to: string;
  color?: 'green' | 'blue' | 'amber';
}

interface ChessBoardProps {
  fen: string;
  orientation: 'w' | 'b';
  lastMove?: { from: string; to: string } | null;
  classification?: MoveClassification | null;
  bestMoveUci?: string | null;
  showBestArrow?: boolean;
  interactive?: boolean;
  highlightSquares?: SquareHighlight[];
  arrows?: BoardArrow[];
  onUserMove?: (from: string, to: string, promotion?: string) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function squareToCoords(sq: string, orientation: 'w' | 'b'): { x: number; y: number } {
  const fileIdx = FILES.indexOf(sq[0]);
  const rankIdx = RANKS.indexOf(sq[1]);
  const col = orientation === 'w' ? fileIdx : 7 - fileIdx;
  const row = orientation === 'w' ? rankIdx : 7 - rankIdx;
  return { x: col * 100 + 50, y: row * 100 + 50 };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation,
  lastMove,
  classification,
  bestMoveUci,
  showBestArrow = true,
  interactive = true,
  highlightSquares = [],
  arrows = [],
  onUserMove,
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const board = useMemo(() => chess.board(), [chess]);

  const legalTargets = useMemo(() => {
    if (!selectedSquare || !interactive) return new Set<string>();
    const moves = chess.moves({ square: selectedSquare, verbose: true });
    return new Set(moves.map((m) => m.to));
  }, [chess, selectedSquare, interactive]);

  const handleSquareClick = (sq: Square) => {
    if (!interactive || !onUserMove) return;

    if (selectedSquare) {
      if (selectedSquare === sq) {
        setSelectedSquare(null);
        return;
      }
      if (legalTargets.has(sq)) {
        const piece = chess.get(selectedSquare);
        const isPromo =
          piece?.type === 'p' &&
          ((piece.color === 'w' && sq[1] === '8') || (piece.color === 'b' && sq[1] === '1'));
        onUserMove(selectedSquare, sq, isPromo ? 'q' : undefined);
        setSelectedSquare(null);
        return;
      }
    }

    const piece = chess.get(sq);
    if (piece && piece.color === chess.turn()) {
      setSelectedSquare(sq);
    } else {
      setSelectedSquare(null);
    }
  };

  const displayRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const displayFiles = orientation === 'w' ? FILES : [...FILES].reverse();

  // Best move arrow coordinates
  const bestArrow = useMemo(() => {
    if (!showBestArrow || !bestMoveUci || bestMoveUci.length < 4) return null;
    const from = bestMoveUci.slice(0, 2);
    const to = bestMoveUci.slice(2, 4);
    if (lastMove && lastMove.from === from && lastMove.to === to) return null;
    const start = squareToCoords(from, orientation);
    const end = squareToCoords(to, orientation);
    return { start, end };
  }, [showBestArrow, bestMoveUci, lastMove, orientation]);

  const badgeMeta = classification ? CLASSIFICATION_META[classification] : null;

  return (
    <div className="chess-board-wrapper">
      <div className="chess-board">
        {displayRanks.map((rank, rIdx) =>
          displayFiles.map((file, fIdx) => {
            const sq = `${file}${rank}` as Square;
            const boardRow = RANKS.indexOf(rank);
            const boardCol = FILES.indexOf(file);
            const isLight = (boardRow + boardCol) % 2 === 0;
            const piece = board[boardRow]?.[boardCol] ?? null;

            const isLastFrom = lastMove?.from === sq;
            const isLastTo = lastMove?.to === sq;
            const isSelected = selectedSquare === sq;
            const isLegalTarget = legalTargets.has(sq);
            const isKingInCheck =
              piece?.type === 'k' && piece.color === chess.turn() && chess.inCheck();
            const customHighlight = highlightSquares.find((h) => h.square === sq);

            return (
              <div
                key={sq}
                onClick={() => handleSquareClick(sq)}
                className={[
                  'board-square',
                  isLight ? 'sq-light' : 'sq-dark',
                  isLastFrom || isLastTo ? 'sq-last-move' : '',
                  isSelected ? 'sq-selected' : '',
                  isKingInCheck ? 'sq-check' : '',
                  customHighlight ? `sq-hl-${customHighlight.color}` : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {/* Coordinates */}
                {fIdx === 0 && (
                  <span className={`coord-rank ${isLight ? 'coord-on-light' : 'coord-on-dark'}`}>
                    {rank}
                  </span>
                )}
                {rIdx === 7 && (
                  <span className={`coord-file ${isLight ? 'coord-on-light' : 'coord-on-dark'}`}>
                    {file}
                  </span>
                )}

                {/* Piece */}
                {piece && (() => {
                  let pieceStyle: React.CSSProperties | undefined;
                  let pieceClass = 'piece-anim-wrap';
                  let pieceKey = `${sq}-${piece.color}-${piece.type}`;
                  if (lastMove && lastMove.to === sq) {
                    const fromFile = FILES.indexOf(lastMove.from[0]);
                    const fromRank = RANKS.indexOf(lastMove.from[1]);
                    const toFile = FILES.indexOf(lastMove.to[0]);
                    const toRank = RANKS.indexOf(lastMove.to[1]);
                    const fromCol = orientation === 'w' ? fromFile : 7 - fromFile;
                    const fromRow = orientation === 'w' ? fromRank : 7 - fromRank;
                    const toCol = orientation === 'w' ? toFile : 7 - toFile;
                    const toRow = orientation === 'w' ? toRank : 7 - toRank;
                    const dx = (fromCol - toCol) * 100;
                    const dy = (fromRow - toRow) * 100;
                    pieceStyle = {
                      '--from-x': `${dx}%`,
                      '--from-y': `${dy}%`,
                    } as React.CSSProperties;
                    pieceClass = 'piece-anim-wrap piece-sliding';
                    pieceKey = `${fen}-${sq}`;
                  }
                  return (
                    <div key={pieceKey} className={pieceClass} style={pieceStyle}>
                      <ChessPiece type={piece.type} color={piece.color} />
                    </div>
                  );
                })()}

                {/* Legal Move Indicator */}
                {isLegalTarget && (
                  <span className={piece ? 'legal-capture-ring' : 'legal-dot'} />
                )}

                {/* Classification Badge on destination square */}
                {isLastTo && badgeMeta && (
                  <span
                    className="square-badge"
                    style={{ backgroundColor: badgeMeta.color }}
                    title={badgeMeta.label}
                  >
                    {badgeMeta.symbol}
                  </span>
                )}
              </div>
            );
          })
        )}

        {/* SVG Arrow Overlay */}
        {(bestArrow || arrows.length > 0) && (
          <svg viewBox="0 0 800 800" className="board-arrows-svg">
            <defs>
              <marker
                id="best-arrow-head-green"
                markerWidth="4"
                markerHeight="4"
                refX="2.4"
                refY="2"
                orient="auto"
              >
                <path d="M0,0 L4,2 L0,4 Z" fill="rgba(129, 182, 76, 0.9)" />
              </marker>
              <marker
                id="best-arrow-head-blue"
                markerWidth="4"
                markerHeight="4"
                refX="2.4"
                refY="2"
                orient="auto"
              >
                <path d="M0,0 L4,2 L0,4 Z" fill="rgba(56, 152, 236, 0.9)" />
              </marker>
              <marker
                id="best-arrow-head-amber"
                markerWidth="4"
                markerHeight="4"
                refX="2.4"
                refY="2"
                orient="auto"
              >
                <path d="M0,0 L4,2 L0,4 Z" fill="rgba(245, 166, 35, 0.9)" />
              </marker>
            </defs>
            {bestArrow && (
              <line
                x1={bestArrow.start.x}
                y1={bestArrow.start.y}
                x2={bestArrow.end.x}
                y2={bestArrow.end.y}
                stroke="rgba(129, 182, 76, 0.9)"
                strokeWidth="16"
                strokeLinecap="round"
                markerEnd="url(#best-arrow-head-green)"
              />
            )}
            {arrows.map((arr, idx) => {
              const start = squareToCoords(arr.from, orientation);
              const end = squareToCoords(arr.to, orientation);
              const c = arr.color || 'blue';
              const stroke =
                c === 'green'
                  ? 'rgba(129, 182, 76, 0.9)'
                  : c === 'amber'
                  ? 'rgba(245, 166, 35, 0.9)'
                  : 'rgba(56, 152, 236, 0.9)';
              return (
                <line
                  key={`${arr.from}-${arr.to}-${idx}`}
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={stroke}
                  strokeWidth="15"
                  strokeLinecap="round"
                  markerEnd={`url(#best-arrow-head-${c})`}
                />
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
};
