import React from 'react';
import type { EngineEval } from '../types/chess';
import { evalToWinProb, formatEvalLabel } from '../engine/reviewAnalyzer';

interface EvalBarProps {
  evaluation: EngineEval;
  orientation: 'w' | 'b';
}

export const EvalBar: React.FC<EvalBarProps> = ({ evaluation, orientation }) => {
  const whiteWinProb = evalToWinProb(evaluation, 'w');
  const label = formatEvalLabel(evaluation);
  const whiteAdvantage = whiteWinProb >= 50;

  return (
    <div className="eval-bar" title={`Evaluation: ${label}`}>
      <div
        className={`eval-bar-track ${orientation === 'b' ? 'flipped' : ''}`}
      >
        <div
          className="eval-bar-white"
          style={{ height: `${whiteWinProb}%` }}
        />
      </div>
      <span
        className={`eval-bar-label ${
          whiteAdvantage ? 'eval-label-bottom' : 'eval-label-top'
        } ${whiteAdvantage ? 'text-dark' : 'text-light'}`}
      >
        {label}
      </span>
    </div>
  );
};
