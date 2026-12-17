import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FUNDAMENTAL_LESSONS,
  type FundamentalCategory,
  type FundamentalLesson,
} from '../data/fundamentalLessons';
import { ChessBoard } from './ChessBoard';
import { chessSounds } from '../utils/chessSounds';
import { speakCommentary, stopCommentary } from '../utils/coachVoice';

interface FundamentalsCenterProps {
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  sidebarOpen: boolean;
  title?: string;
  lessons?: FundamentalLesson[];
  storageKey?: string;
}

interface HistorySnapshot {
  fen: string;
  lastMove: { from: string; to: string } | null;
  san: string | null;
  coachText: string;
  feedbackState: 'prompt' | 'success' | 'retry';
}

function loadCompleted(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export const FundamentalsCenter: React.FC<FundamentalsCenterProps> = ({
  voiceEnabled,
  onToggleVoice,
  sidebarOpen,
  title = 'Chess Fundamentals',
  lessons = FUNDAMENTAL_LESSONS,
  storageKey = 'chesscraft_completed_fundamentals',
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | FundamentalCategory>('All');
  const [selectedLesson, setSelectedLesson] = useState<FundamentalLesson>(
    lessons[0]
  );
  const [completedIds, setCompletedIds] = useState<Set<string>>(() =>
    loadCompleted(storageKey)
  );

  const [historyStates, setHistoryStates] = useState<HistorySnapshot[]>([]);
  const [viewIndex, setViewIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [retryText, setRetryText] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);

  const initLesson = useCallback((lesson: FundamentalLesson) => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const initialMsg = `${lesson.introCoach} ${lesson.steps[0]?.prompt || ''}`;
    setHistoryStates([
      {
        fen: lesson.initialFen,
        lastMove: null,
        san: null,
        coachText: initialMsg,
        feedbackState: 'prompt',
      },
    ]);
    setViewIndex(0);
    setStepIndex(0);
    setWaitingForOpponent(false);
    setIsComplete(false);
    setShowHint(false);
    setRetryText(null);
  }, []);

  useEffect(() => {
    initLesson(selectedLesson);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      stopCommentary();
    };
  }, [selectedLesson, initLesson]);

  const currentSnap = historyStates[viewIndex] ?? historyStates[0];
  const isAtLatest = viewIndex === historyStates.length - 1;
  const activeCoachText = retryText ?? currentSnap?.coachText ?? '';
  const activeFeedbackState = retryText
    ? 'retry'
    : currentSnap?.feedbackState ?? 'prompt';

  useEffect(() => {
    if (voiceEnabled && activeCoachText) {
      speakCommentary(activeCoachText);
    } else if (!voiceEnabled) {
      stopCommentary();
    }
  }, [voiceEnabled, activeCoachText]);

  const navigateHistory = useCallback(
    (targetIdx: number) => {
      if (historyStates.length === 0) return;
      const clamped = Math.max(0, Math.min(historyStates.length - 1, targetIdx));
      if (clamped === viewIndex) return;
      setRetryText(null);
      setShowHint(false);
      setViewIndex(clamped);
      const snap = historyStates[clamped];
      if (snap?.san) {
        chessSounds.playFromSan(snap.san);
      }
    },
    [historyStates, viewIndex]
  );

  const currentStep = selectedLesson.steps[stepIndex] ?? null;

  const hintUci = useMemo(() => {
    if (
      !showHint ||
      !currentStep ||
      isComplete ||
      waitingForOpponent ||
      !isAtLatest ||
      !currentSnap
    ) {
      return null;
    }
    try {
      const temp = new Chess(currentSnap.fen);
      const m = temp.move(currentStep.studentSan);
      if (!m) return null;
      return `${m.from}${m.to}`;
    } catch {
      return null;
    }
  }, [showHint, currentStep, currentSnap, isComplete, waitingForOpponent, isAtLatest]);

  const executeCorrectStep = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (
        !currentStep ||
        isComplete ||
        waitingForOpponent ||
        !isAtLatest ||
        !currentSnap
      ) {
        return;
      }
      const chess = new Chess(currentSnap.fen);
      let move;
      try {
        move = chess.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!move) return;

      if (move.san !== currentStep.studentSan) {
        setRetryText(
          `Not quite—${move.san} isn't the concept here. ${currentStep.prompt}`
        );
        return;
      }

      setRetryText(null);
      setShowHint(false);
      chessSounds.playFromSan(move.san);

      const studentSnap: HistorySnapshot = {
        fen: chess.fen(),
        lastMove: { from: move.from, to: move.to },
        san: move.san,
        coachText: currentStep.successCoach,
        feedbackState: 'success',
      };

      setHistoryStates((prev) => {
        const next = [...prev, studentSnap];
        setViewIndex(next.length - 1);
        return next;
      });

      const nextIndex = stepIndex + 1;
      if (currentStep.opponentSan) {
        setWaitingForOpponent(true);
        const oppSan = currentStep.opponentSan;
        const oppNote = currentStep.opponentCoach;

        timerRef.current = window.setTimeout(() => {
          const oppChess = new Chess(chess.fen());
          const oppMove = oppChess.move(oppSan);
          setWaitingForOpponent(false);

          if (!oppMove) return;
          chessSounds.playFromSan(oppMove.san);

          const finished = nextIndex >= selectedLesson.steps.length;
          const nextCoachText = finished
            ? selectedLesson.completionCoach
            : oppNote
            ? `${oppNote} ${selectedLesson.steps[nextIndex].prompt}`
            : selectedLesson.steps[nextIndex].prompt;

          const oppSnap: HistorySnapshot = {
            fen: oppChess.fen(),
            lastMove: { from: oppMove.from, to: oppMove.to },
            san: oppMove.san,
            coachText: nextCoachText,
            feedbackState: finished ? 'success' : 'prompt',
          };

          setHistoryStates((prev) => {
            const next = [...prev, oppSnap];
            setViewIndex(next.length - 1);
            return next;
          });

          if (finished) {
            setIsComplete(true);
            setCompletedIds((prev) => {
              const next = new Set(prev);
              next.add(selectedLesson.id);
              localStorage.setItem(storageKey, JSON.stringify([...next]));
              return next;
            });
          } else {
            setStepIndex(nextIndex);
          }
        }, 650);
      } else {
        setIsComplete(true);
        setHistoryStates((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            coachText: selectedLesson.completionCoach,
          };
          return updated;
        });
        setCompletedIds((prev) => {
          const next = new Set(prev);
          next.add(selectedLesson.id);
          localStorage.setItem(storageKey, JSON.stringify([...next]));
          return next;
        });
      }
    },
    [
      currentStep,
      currentSnap,
      isComplete,
      waitingForOpponent,
      isAtLatest,
      stepIndex,
      selectedLesson,
    ]
  );

  const handleAutoPlayStep = useCallback(() => {
    if (
      !currentStep ||
      isComplete ||
      waitingForOpponent ||
      !isAtLatest ||
      !currentSnap
    ) {
      return;
    }
    try {
      const temp = new Chess(currentSnap.fen);
      const m = temp.move(currentStep.studentSan);
      if (m) {
        executeCorrectStep(m.from, m.to, m.promotion);
      }
    } catch {
      // ignore
    }
  }, [currentStep, isComplete, waitingForOpponent, isAtLatest, currentSnap, executeCorrectStep]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (historyStates.length === 0) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateHistory(viewIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateHistory(viewIndex + 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        navigateHistory(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        navigateHistory(historyStates.length - 1);
      } else if (e.key === ' ' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handleAutoPlayStep();
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setShowHint((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [historyStates.length, viewIndex, navigateHistory, handleAutoPlayStep]);

  const categories = useMemo(
    () => Array.from(new Set(lessons.map((l) => l.category))),
    [lessons]
  );

  const filteredLessons = lessons.filter(
    (l) => categoryFilter === 'All' || l.category === categoryFilter
  );

  const progressPct = isComplete
    ? 100
    : Math.round((stepIndex / selectedLesson.steps.length) * 100);

  return (
    <main className={`main-workspace ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
      {sidebarOpen && (
        <aside className="sidebar-panel">
          <div className="learn-sidebar-header">
            <Sparkles size={18} className="opening-icon" />
            <span>{title}</span>
          </div>

          <div className="filters-bar" style={{ gridTemplateColumns: '1fr' }}>
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | FundamentalCategory)
              }
              className="filter-select"
              aria-label="Filter by category"
            >
              <option value="All">All Categories ({lessons.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="games-list">
            {filteredLessons.map((lesson) => {
              const isSelected = lesson.id === selectedLesson.id;
              const isDone = completedIds.has(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  className={`lesson-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedLesson(lesson)}
                >
                  <div className="lesson-card-top">
                    <span className="lesson-side-pill">{lesson.category}</span>
                    {isDone && (
                      <CheckCircle2 size={16} className="lesson-done-icon" />
                    )}
                  </div>
                  <div className="lesson-card-title">{lesson.title}</div>
                  <div className="lesson-card-tagline">{lesson.tagline}</div>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      <section className="board-stage">
        <div className="player-banner">
          <div className="pb-left">
            <span className="coach-dot-avatar dark">♞</span>
            <span className="pb-name">Coach Bot</span>
          </div>
          <span className="pb-acc">
            Topic: <strong>{selectedLesson.category}</strong>
          </span>
        </div>

        <div className="board-and-eval">
          <ChessBoard
            fen={currentSnap?.fen || selectedLesson.initialFen}
            orientation={selectedLesson.playerColor}
            lastMove={currentSnap?.lastMove || null}
            classification={activeFeedbackState === 'success' ? 'best' : null}
            bestMoveUci={hintUci}
            showBestArrow={showHint}
            interactive={!isComplete && !waitingForOpponent && isAtLatest}
            onUserMove={executeCorrectStep}
          />
        </div>

        <div className="player-banner">
          <div className="pb-left">
            <span className="coach-dot-avatar light">★</span>
            <span className="pb-name">You</span>
          </div>
          <span className="pb-acc">
            {!isAtLatest
              ? `Viewing move ${viewIndex} of ${historyStates.length - 1} (Press → to resume)`
              : isComplete
              ? 'Concept Mastered!'
              : `Step ${stepIndex + 1} of ${selectedLesson.steps.length}`}
          </span>
        </div>
      </section>

      <section className="review-panel">
        <div className="opening-banner">
          <Sparkles size={15} className="opening-icon" />
          <span className="opening-name">{selectedLesson.title}</span>
        </div>

        <div className="takeaway-box">
          <span className="takeaway-label">Golden Rule:</span>{' '}
          <span>{selectedLesson.keyTakeaway}</span>
        </div>

        <div className="lesson-progress-wrap">
          <div className="lesson-progress-labels">
            <span>Progress</span>
            <span>{progressPct}%</span>
          </div>
          <div className="progress-track" style={{ maxWidth: '100%' }}>
            <div
              className="progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div
          className="coach-card"
          style={{
            borderLeft: `4px solid ${
              isComplete && isAtLatest
                ? '#81b64c'
                : activeFeedbackState === 'retry'
                ? '#e6912c'
                : activeFeedbackState === 'success'
                ? '#81b64c'
                : '#5dade2'
            }`,
          }}
        >
          <div className="coach-header">
            <div
              className="coach-avatar"
              style={{
                backgroundColor:
                  isComplete && isAtLatest
                    ? 'rgba(129, 182, 76, 0.25)'
                    : activeFeedbackState === 'retry'
                    ? 'rgba(230, 145, 44, 0.2)'
                    : 'rgba(93, 173, 226, 0.2)',
                color:
                  isComplete && isAtLatest
                    ? '#9bc963'
                    : activeFeedbackState === 'retry'
                    ? '#f0a23b'
                    : '#74b3e7',
              }}
            >
              {isComplete && isAtLatest ? (
                <Award size={22} />
              ) : (
                <span className="coach-symbol">♞</span>
              )}
            </div>
            <div className="coach-title-group">
              <span className="coach-name">
                {isComplete && isAtLatest ? 'Concept Mastered!' : 'Coach Tutor'}
              </span>
              <span className="coach-sub">
                {!isAtLatest
                  ? 'Reviewing move history (→ to return)'
                  : isComplete
                  ? 'Ready for the next fundamental'
                  : waitingForOpponent
                  ? 'Coach is responding...'
                  : 'Your turn — play the concept on the board'}
              </span>
            </div>
            <button
              type="button"
              className={`btn-icon ${voiceEnabled ? 'active-icon' : ''}`}
              onClick={onToggleVoice}
              title={
                voiceEnabled
                  ? 'Mute voice commentary'
                  : 'Read coach commentary aloud'
              }
            >
              {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>

          <div className="coach-bubble">
            <p>{activeCoachText}</p>
          </div>
        </div>

        <div className="lesson-controls-grid">
          <button
            type="button"
            className="btn-secondary"
            disabled={isComplete || waitingForOpponent || !isAtLatest}
            onClick={() => setShowHint((v) => !v)}
            title="Shortcut: H"
          >
            <Lightbulb size={15} />
            {showHint ? 'Hide Hint' : 'Hint (H)'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            disabled={isComplete || waitingForOpponent || !isAtLatest}
            onClick={handleAutoPlayStep}
            title="Shortcut: Space or P"
          >
            <Play size={15} />
            Play (Space)
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={() => initLesson(selectedLesson)}
          >
            <RotateCcw size={15} />
            Restart
          </button>
        </div>

        <div className="movelist-container">
          <div className="lesson-steps-list" style={{ border: 'none' }}>
            <div className="lesson-steps-title">Lesson Steps</div>
            {selectedLesson.steps.map((st, idx) => {
              const done = isComplete || idx < stepIndex;
              const current = !isComplete && idx === stepIndex;
              return (
                <div
                  key={idx}
                  className={`lesson-step-pill ${done ? 'done' : ''} ${
                    current ? 'current' : ''
                  }`}
                >
                  <span className="step-num">{idx + 1}.</span>
                  <span className="step-moves">
                    {done ? (
                      <>
                        <strong>{st.studentSan}</strong>
                        {st.opponentSan ? ` ${st.opponentSan}` : ''}
                      </>
                    ) : current ? (
                      <em>Your move...</em>
                    ) : (
                      <span className="muted-text">Locked</span>
                    )}
                  </span>
                  {done && <CheckCircle2 size={14} className="lesson-done-icon" />}
                </div>
              );
            })}
          </div>

          <div className="nav-controls" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <button
              type="button"
              className="nav-btn"
              onClick={() => navigateHistory(0)}
              disabled={viewIndex === 0}
              title="Start (Home)"
            >
              <ChevronsLeft size={18} />
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => navigateHistory(viewIndex - 1)}
              disabled={viewIndex === 0}
              title="Previous move (Left Arrow)"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => navigateHistory(viewIndex + 1)}
              disabled={isAtLatest}
              title="Next move (Right Arrow)"
            >
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => navigateHistory(historyStates.length - 1)}
              disabled={isAtLatest}
              title="Latest move (End)"
            >
              <ChevronsRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
