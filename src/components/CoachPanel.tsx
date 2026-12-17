import React from 'react';
import { Bot, RotateCcw, Sparkles, Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import type { AnalyzedMove, EngineEval } from '../types/chess';
import { CLASSIFICATION_META } from '../utils/classifications';
import { formatEvalLabel } from '../engine/reviewAnalyzer';

interface CoachPanelProps {
  currentMove: AnalyzedMove | null;
  openingName: string;
  eco: string;
  introCommentary?: string;
  isExploring: boolean;
  exploreEval: EngineEval | null;
  exploreLoading: boolean;
  exploreSanHistory: string[];
  showBestArrow: boolean;
  onToggleBestArrow: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onResetExplore: () => void;
}

export const CoachPanel: React.FC<CoachPanelProps> = ({
  currentMove,
  openingName,
  eco,
  introCommentary,
  isExploring,
  exploreEval,
  exploreLoading,
  exploreSanHistory,
  showBestArrow,
  onToggleBestArrow,
  voiceEnabled,
  onToggleVoice,
  onResetExplore,
}) => {
  if (isExploring) {
    return (
      <div className="coach-card explore-mode">
        <div className="coach-header">
          <div className="coach-avatar explore">
            <Sparkles size={20} />
          </div>
          <div className="coach-title-group">
            <span className="coach-badge explore-badge">Explore Variation</span>
            <span className="coach-sub">
              {exploreSanHistory.join(' ')}
            </span>
          </div>
          <button className="btn-secondary btn-sm" onClick={onResetExplore}>
            <RotateCcw size={14} />
            Back to Game
          </button>
        </div>
        <div className="coach-bubble">
          {exploreLoading ? (
            <span className="muted-text">Evaluating this variation...</span>
          ) : exploreEval ? (
            <div className="explore-eval-row">
              <span>
                Live Eval: <strong>{formatEvalLabel(exploreEval)}</strong> (Depth {exploreEval.depth})
              </span>
              {exploreEval.bestMove && (
                <span className="muted-text">
                  Best continuation: <code>{exploreEval.bestMove}</code>
                </span>
              )}
            </div>
          ) : (
            <span>Play moves on the board to test lines.</span>
          )}
        </div>
      </div>
    );
  }

  if (!currentMove) {
    return (
      <div className="coach-card">
        <div className="coach-header">
          <div className="coach-avatar">
            <Bot size={20} />
          </div>
          <div className="coach-title-group">
            <span className="coach-name">Coach Summary</span>
            <span className="coach-sub">
              {eco} · {openingName}
            </span>
          </div>
          <div className="coach-actions">
            <button
              className={`btn-icon ${voiceEnabled ? 'active-icon' : ''}`}
              onClick={onToggleVoice}
              title={voiceEnabled ? 'Mute voice commentary' : 'Read coach commentary aloud'}
            >
              {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
        </div>
        <div className="coach-bubble">
          {introCommentary ||
            'Starting position. Step through the moves using the arrow keys or move list, or click pieces on the board to explore variations.'}
        </div>
      </div>
    );
  }

  const meta = CLASSIFICATION_META[currentMove.classification];
  const evalLabel = formatEvalLabel(currentMove.evalAfter);

  return (
    <div className="coach-card" style={{ borderLeft: `4px solid ${meta.color}` }}>
      <div className="coach-header">
        <div className="coach-avatar" style={{ backgroundColor: meta.bg, color: meta.textColor }}>
          <span className="coach-symbol">{meta.symbol}</span>
        </div>
        <div className="coach-title-group">
          <div className="coach-move-headline">
            <span className="coach-san">
              {currentMove.moveNumber}
              {currentMove.color === 'w' ? '.' : '...'} {currentMove.san}
            </span>
            <span
              className="coach-class-pill"
              style={{ backgroundColor: meta.bg, color: meta.textColor }}
            >
              {meta.label}
            </span>
          </div>
          <span className="coach-sub">
            Eval: <strong>{evalLabel}</strong> · Move Accuracy:{' '}
            <strong>{currentMove.accuracy.toFixed(0)}%</strong>
          </span>
        </div>
        <div className="coach-actions">
          <button
            className={`btn-icon ${voiceEnabled ? 'active-icon' : ''}`}
            onClick={onToggleVoice}
            title={voiceEnabled ? 'Mute voice commentary' : 'Read coach commentary aloud'}
          >
            {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            className="btn-icon"
            onClick={onToggleBestArrow}
            title={showBestArrow ? 'Hide best move arrow' : 'Show best move arrow'}
          >
            {showBestArrow ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        </div>
      </div>

      <div className="coach-bubble">
        <p>{currentMove.explanation}</p>
        {currentMove.bestLineSan.length > 0 &&
          currentMove.classification !== 'best' &&
          currentMove.classification !== 'book' && (
            <div className="coach-best-line">
              <span className="best-line-label">Best line:</span>{' '}
              <code>{currentMove.bestLineSan.join(' ')}</code>
            </div>
          )}
      </div>
    </div>
  );
};
