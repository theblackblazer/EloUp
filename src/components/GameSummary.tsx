import React from 'react';
import type { GameReviewResult } from '../types/chess';
import { CLASSIFICATION_META, CLASSIFICATION_ORDER } from '../utils/classifications';

interface GameSummaryProps {
  review: GameReviewResult;
  whiteName: string;
  blackName: string;
  whiteRating?: number;
  blackRating?: number;
  officialAccuracies?: { white: number; black: number };
}

export const GameSummary: React.FC<GameSummaryProps> = ({
  review,
  whiteName,
  blackName,
  whiteRating,
  blackRating,
  officialAccuracies,
}) => {
  return (
    <div className="summary-container">
      {/* Players & Accuracy Header */}
      <div className="accuracy-cards-row">
        <div className="accuracy-card white-card">
          <div className="player-name-row">
            <span className="color-dot white-dot" />
            <span className="player-label" title={whiteName}>
              {whiteName}
            </span>
            {whiteRating ? <span className="player-elo">({whiteRating})</span> : null}
          </div>
          <div className="accuracy-score-box white-box">
            {review.whiteAccuracy.toFixed(1)}%
          </div>
          <div className="est-rating-row">
            Est. Rating: <strong>{review.whiteEstimatedElo}</strong>
          </div>
          {officialAccuracies && (
            <div className="est-rating-row">
              Chess.com CAPS2: <strong>{officialAccuracies.white.toFixed(1)}%</strong>
            </div>
          )}
        </div>

        <div className="accuracy-card black-card">
          <div className="player-name-row">
            <span className="color-dot black-dot" />
            <span className="player-label" title={blackName}>
              {blackName}
            </span>
            {blackRating ? <span className="player-elo">({blackRating})</span> : null}
          </div>
          <div className="accuracy-score-box black-box">
            {review.blackAccuracy.toFixed(1)}%
          </div>
          <div className="est-rating-row">
            Est. Rating: <strong>{review.blackEstimatedElo}</strong>
          </div>
          {officialAccuracies && (
            <div className="est-rating-row">
              Chess.com CAPS2: <strong>{officialAccuracies.black.toFixed(1)}%</strong>
            </div>
          )}
        </div>
      </div>

      {/* Classification Breakdown */}
      <div className="breakdown-table">
        <div className="breakdown-header">
          <span>White</span>
          <span>Move Type</span>
          <span>Black</span>
        </div>
        {CLASSIFICATION_ORDER.map((cls) => {
          const meta = CLASSIFICATION_META[cls];
          const wCount = review.counts.w[cls];
          const bCount = review.counts.b[cls];
          return (
            <div key={cls} className="breakdown-row">
              <span className={`count-cell ${wCount > 0 ? 'has-count' : 'zero-count'}`}>
                {wCount}
              </span>
              <span className="type-cell">
                <span
                  className="mini-badge"
                  style={{ backgroundColor: meta.color }}
                >
                  {meta.symbol}
                </span>
                <span>{meta.label}</span>
              </span>
              <span className={`count-cell ${bCount > 0 ? 'has-count' : 'zero-count'}`}>
                {bCount}
              </span>
            </div>
          );
        })}
      </div>

      {/* Phase Accuracy */}
      <div className="phase-section">
        <div className="phase-title">Game Phases Accuracy</div>
        <div className="phase-grid">
          {(['opening', 'middlegame', 'endgame'] as const).map((phase) => {
            const wVal = review.phaseAccuracy[phase].w;
            const bVal = review.phaseAccuracy[phase].b;
            return (
              <div key={phase} className="phase-row">
                <span className="phase-val">
                  {wVal !== null ? `${wVal.toFixed(0)}%` : '—'}
                </span>
                <span className="phase-name">
                  {phase.charAt(0).toUpperCase() + phase.slice(1)}
                </span>
                <span className="phase-val">
                  {bVal !== null ? `${bVal.toFixed(0)}%` : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
