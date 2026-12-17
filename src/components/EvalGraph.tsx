import React from 'react';
import type { AnalyzedMove, EngineEval } from '../types/chess';
import { evalToWinProb } from '../engine/reviewAnalyzer';
import { CLASSIFICATION_META } from '../utils/classifications';

interface EvalGraphProps {
  startEval: EngineEval;
  moves: AnalyzedMove[];
  currentPly: number;
  onSelectPly: (ply: number) => void;
}

export const EvalGraph: React.FC<EvalGraphProps> = ({
  startEval,
  moves,
  currentPly,
  onSelectPly,
}) => {
  const width = 420;
  const height = 96;
  const totalPlies = moves.length;

  if (totalPlies === 0) return null;

  const points: { x: number; y: number; ply: number; move?: AnalyzedMove }[] = [
    {
      x: 0,
      y: height - (evalToWinProb(startEval, 'w') / 100) * height,
      ply: 0,
    },
  ];

  moves.forEach((m, idx) => {
    const ply = idx + 1;
    const x = (ply / totalPlies) * width;
    const whiteWin = evalToWinProb(m.evalAfter, 'w');
    const y = height - (whiteWin / 100) * height;
    points.push({ x, y, ply, move: m });
  });

  const areaPath =
    `M 0 ${height} ` +
    points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
    ` L ${width} ${height} Z`;

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const currentPoint = points[currentPly] ?? points[0];

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetPly = Math.round(ratio * totalPlies);
    onSelectPly(targetPly);
  };

  return (
    <div className="eval-graph-card">
      <div className="eval-graph-header">
        <span>Evaluation Graph</span>
        <span className="eval-graph-hint">Click to jump to move</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="eval-graph-svg"
        onClick={handleSvgClick}
        preserveAspectRatio="none"
      >
        {/* Black background */}
        <rect x="0" y="0" width={width} height={height} fill="#21201d" />
        {/* White advantage area */}
        <path d={areaPath} fill="#e8e6e1" />
        {/* Center 50% equality line */}
        <line
          x1="0"
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="rgba(130, 130, 130, 0.45)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        {/* Evaluation curve */}
        <path d={linePath} fill="none" stroke="#81b64c" strokeWidth="1.8" />

        {/* Key move markers */}
        {points.map((p) => {
          if (!p.move) return null;
          const cls = p.move.classification;
          if (!['brilliant', 'great', 'blunder', 'mistake', 'miss'].includes(cls)) {
            return null;
          }
          const meta = CLASSIFICATION_META[cls];
          return (
            <circle
              key={p.ply}
              cx={p.x}
              cy={p.y}
              r={3.2}
              fill={meta.color}
              stroke="#1a1917"
              strokeWidth="1"
            />
          );
        })}

        {/* Current ply cursor */}
        <line
          x1={currentPoint.x}
          y1="0"
          x2={currentPoint.x}
          y2={height}
          stroke="#5dade2"
          strokeWidth="1.8"
        />
        <circle
          cx={currentPoint.x}
          cy={currentPoint.y}
          r={4}
          fill="#5dade2"
          stroke="#ffffff"
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
};
