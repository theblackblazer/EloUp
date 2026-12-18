import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  FlipVertical2,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FUNDAMENTAL_LESSONS,
  type FundamentalCategory,
  type FundamentalLesson,
} from '../data/fundamentalLessons';
import { ChessBoard, type BoardArrow } from './ChessBoard';
import { MiniBoard } from './MiniBoard';
import { chessSounds } from '../utils/chessSounds';
import { speakCommentary, stopCommentary } from '../utils/coachVoice';

interface FundamentalsCenterProps {
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  sidebarOpen?: boolean;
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
  title = 'Chess Fundamentals',
  lessons = FUNDAMENTAL_LESSONS,
  storageKey = 'chesscraft_completed_fundamentals',
}) => {
  // Directory vs Studio view
  const [activeLesson, setActiveLesson] = useState<FundamentalLesson | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'All' | FundamentalCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [completedIds, setCompletedIds] = useState<Set<string>>(() =>
    loadCompleted(storageKey)
  );

  // Studio states
  const [boardOrientation, setBoardOrientation] = useState<'w' | 'b'>('w');
  const [historyStates, setHistoryStates] = useState<HistorySnapshot[]>([]);
  const [viewIndex, setViewIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [retryText, setRetryText] = useState<string | null>(null);
  const [practiceMode, setPracticeMode] = useState<'learn' | 'drill'>('learn');
  const [drillMistakes, setDrillMistakes] = useState(0);
  const [hadMistakeOnStep, setHadMistakeOnStep] = useState(false);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [wrongMovePreview, setWrongMovePreview] = useState<{
    fen: string;
    lastMove: { from: string; to: string };
  } | null>(null);

  const timerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);

  const initLesson = useCallback(
    (lesson: FundamentalLesson, modeOverride?: 'learn' | 'drill') => {
      const mode = modeOverride ?? practiceMode;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (wrongTimerRef.current) {
        window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
      setWrongMovePreview(null);

      const initialMsg =
        mode === 'drill'
          ? `Practise it! Solve "${lesson.title}" from memory on the board.`
          : `${lesson.introCoach} ${lesson.steps[0]?.prompt || ''}`;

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
      setDrillMistakes(0);
      setHadMistakeOnStep(false);
      setFirstTryCount(0);
    },
    [practiceMode]
  );

  const openLesson = useCallback(
    (lesson: FundamentalLesson) => {
      setActiveLesson(lesson);
      setBoardOrientation(lesson.playerColor);
      setPracticeMode('learn');
      initLesson(lesson, 'learn');
    },
    [initLesson]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
      stopCommentary();
    };
  }, []);

  const currentSnap = historyStates[viewIndex] ?? historyStates[0];
  const isAtLatest = viewIndex === historyStates.length - 1;
  const activeCoachText = retryText ?? currentSnap?.coachText ?? '';
  const activeFeedbackState = retryText
    ? 'retry'
    : currentSnap?.feedbackState ?? 'prompt';

  useEffect(() => {
    if (activeLesson && voiceEnabled && activeCoachText) {
      speakCommentary(activeCoachText);
    } else if (!voiceEnabled) {
      stopCommentary();
    }
  }, [activeLesson, voiceEnabled, activeCoachText]);

  const navigateHistory = useCallback(
    (targetIdx: number) => {
      if (historyStates.length === 0) return;
      const clamped = Math.max(0, Math.min(historyStates.length - 1, targetIdx));
      if (clamped === viewIndex) return;
      setRetryText(null);
      setShowHint(false);
      setViewIndex(clamped);
      const snap = historyStates[clamped];
      if (snap?.san) chessSounds.playFromSan(snap.san);
    },
    [historyStates, viewIndex]
  );

  const currentStep = activeLesson?.steps[stepIndex] ?? null;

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
        !activeLesson ||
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
        chessSounds.playFromSan(move.san);
        setWrongMovePreview({
          fen: chess.fen(),
          lastMove: { from: move.from, to: move.to },
        });
        if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = window.setTimeout(() => {
          setWrongMovePreview(null);
          wrongTimerRef.current = null;
        }, 850);

        if (practiceMode === 'drill') {
          setDrillMistakes((m) => m + 1);
          setHadMistakeOnStep(true);
          setRetryText(
            `Not quite! ${move.san} isn't the right idea here. Try another square (or press H for a hint).`
          );
        } else {
          setRetryText(
            `Not quite—${move.san} isn't the concept here. ${currentStep.prompt}`
          );
        }
        return;
      }

      setRetryText(null);
      setShowHint(false);
      if (practiceMode === 'drill' && !hadMistakeOnStep) {
        setFirstTryCount((c) => c + 1);
      }
      setHadMistakeOnStep(false);
      chessSounds.playFromSan(move.san);

      const studentSnap: HistorySnapshot = {
        fen: chess.fen(),
        lastMove: { from: move.from, to: move.to },
        san: move.san,
        coachText:
          practiceMode === 'drill'
            ? `Spot on! ${move.san} is right! ${currentStep.successCoach}`
            : currentStep.successCoach,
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

          const finished = nextIndex >= activeLesson.steps.length;
          const nextCoachText = finished
            ? practiceMode === 'drill'
              ? `Practice Complete! ${firstTryCount + (hadMistakeOnStep ? 0 : 1)}/${activeLesson.steps.length} on the first try (${drillMistakes} mistakes). ${activeLesson.completionCoach}`
              : activeLesson.completionCoach
            : practiceMode === 'drill'
            ? `${oppNote || `Opponent played ${oppMove.san}.`} Your turn—find the next move!`
            : oppNote
            ? `${oppNote} ${activeLesson.steps[nextIndex].prompt}`
            : activeLesson.steps[nextIndex].prompt;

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
              next.add(activeLesson.id);
              localStorage.setItem(storageKey, JSON.stringify([...next]));
              return next;
            });
          } else {
            setStepIndex(nextIndex);
          }
        }, 600);
      } else {
        setIsComplete(true);
        setHistoryStates((prev) => {
          const updated = [...prev];
          const finalFirstTry = firstTryCount + (hadMistakeOnStep ? 0 : 1);
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            coachText:
              practiceMode === 'drill'
                ? `Practice Complete! ${finalFirstTry}/${activeLesson.steps.length} on the first try (${drillMistakes} mistakes). ${activeLesson.completionCoach}`
                : activeLesson.completionCoach,
          };
          return updated;
        });
        setCompletedIds((prev) => {
          const next = new Set(prev);
          next.add(activeLesson.id);
          localStorage.setItem(storageKey, JSON.stringify([...next]));
          return next;
        });
      }
    },
    [
      activeLesson,
      currentStep,
      currentSnap,
      isComplete,
      waitingForOpponent,
      isAtLatest,
      stepIndex,
      practiceMode,
      hadMistakeOnStep,
      firstTryCount,
      drillMistakes,
      storageKey,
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
      if (m) executeCorrectStep(m.from, m.to, m.promotion);
    } catch {
      // ignore
    }
  }, [currentStep, isComplete, waitingForOpponent, isAtLatest, currentSnap, executeCorrectStep]);

  useEffect(() => {
    if (!activeLesson) return;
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
      } else if (e.key.toLowerCase() === 'f') {
        setBoardOrientation((o) => (o === 'w' ? 'b' : 'w'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLesson, historyStates.length, viewIndex, navigateHistory, handleAutoPlayStep]);

  const categories = useMemo(
    () => Array.from(new Set(lessons.map((l) => l.category))),
    [lessons]
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lessons.filter((l) => {
      if (categoryFilter !== 'All' && l.category !== categoryFilter) return false;
      if (
        q &&
        !l.title.toLowerCase().includes(q) &&
        !l.category.toLowerCase().includes(q) &&
        !l.tagline.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [lessons, categoryFilter, searchQuery]);

  // =========================================================
  // VIEW 1: DIRECTORY GRID (matches Openings tab)
  // =========================================================
  if (!activeLesson) {
    return (
      <div className="directory-page">
        <div className="directory-hero">
          <h1>{title}</h1>
          <p>
            Pick any interactive lesson below to master the core principles,
            tactical patterns, and winning plans with your Coach.
          </p>

          <div className="directory-search-row">
            <div className="directory-search-box">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${title.toLowerCase()}...`}
                className="directory-search-input"
              />
            </div>
            <button
              type="button"
              className="btn-primary directory-open-btn"
              onClick={() => {
                if (filteredLessons[0]) openLesson(filteredLessons[0]);
              }}
            >
              Open
            </button>
          </div>

          <div className="directory-filters-row">
            <div className="dir-filter-group">
              <button
                type="button"
                className={`dir-pill ${categoryFilter === 'All' ? 'active' : ''}`}
                onClick={() => setCategoryFilter('All')}
              >
                All ({lessons.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`dir-pill ${categoryFilter === cat ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="openings-grid">
          {filteredLessons.map((lesson) => {
            const isDone = completedIds.has(lesson.id);
            return (
              <div key={lesson.id} className="opening-grid-card-wrap">
                <button
                  type="button"
                  className="opening-grid-card"
                  onClick={() => openLesson(lesson)}
                >
                  <div className="opening-card-board">
                    <MiniBoard
                      fen={lesson.initialFen}
                      orientation={lesson.playerColor}
                    />
                    {isDone && (
                      <span className="card-done-badge" title="Completed">
                        <CheckCircle2 size={15} />
                      </span>
                    )}
                  </div>
                  <div className="opening-card-info">
                    <div className="opening-card-title">{lesson.title}</div>
                    <div className="opening-card-meta">
                      <span className="opening-eco">{lesson.category}</span>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================
  // VIEW 2: 2-COLUMN INTERACTIVE LESSON STUDIO
  // =========================================================
  const progressPct = isComplete
    ? 100
    : Math.round((stepIndex / activeLesson.steps.length) * 100);

  const boardArrows: BoardArrow[] = [];
  if (currentSnap?.lastMove && isAtLatest && !wrongMovePreview) {
    boardArrows.push({
      from: currentSnap.lastMove.from,
      to: currentSnap.lastMove.to,
      color: 'blue',
    });
  }

  return (
    <main className="studio-workspace">
      <section className="board-stage">
        <div className="player-banner">
          <div className="pb-left">
            <span
              className={`coach-dot-avatar ${
                boardOrientation === 'w' ? 'dark' : 'light'
              }`}
            >
              ♞
            </span>
            <span className="pb-name">Coach Bot</span>
          </div>
          <span className="pb-acc">
            Topic: <strong>{activeLesson.category}</strong>
          </span>
        </div>

        <div className="board-and-eval">
          <ChessBoard
            fen={wrongMovePreview?.fen || currentSnap?.fen || activeLesson.initialFen}
            orientation={boardOrientation}
            lastMove={wrongMovePreview?.lastMove || currentSnap?.lastMove || null}
            classification={
              wrongMovePreview
                ? 'mistake'
                : activeFeedbackState === 'success'
                ? 'best'
                : null
            }
            bestMoveUci={hintUci}
            showBestArrow={showHint}
            arrows={boardArrows}
            interactive={
              !isComplete && !waitingForOpponent && isAtLatest && !wrongMovePreview
            }
            onUserMove={executeCorrectStep}
          />
        </div>

        <div className="player-banner">
          <div className="pb-left">
            <span
              className={`coach-dot-avatar ${
                boardOrientation === 'w' ? 'light' : 'dark'
              }`}
            >
              ★
            </span>
            <span className="pb-name">
              You ({activeLesson.playerColor === 'w' ? 'White' : 'Black'})
            </span>
          </div>
          <span className="pb-acc">
            {isComplete
              ? 'Concept Mastered!'
              : `Step ${stepIndex + 1} of ${activeLesson.steps.length}`}
          </span>
        </div>

        {/* 4 Circular Transport Buttons below board (study.chess style) */}
        <div className="study-transport-bar">
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => navigateHistory(0)}
            disabled={viewIndex === 0}
            title="Go to the start (Home)"
          >
            <ChevronsLeft size={18} />
          </button>
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => navigateHistory(viewIndex - 1)}
            disabled={viewIndex === 0}
            title="One move back (←)"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => navigateHistory(viewIndex + 1)}
            disabled={isAtLatest}
            title="One move forward (→)"
          >
            <ChevronRight size={18} />
          </button>
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => setBoardOrientation((o) => (o === 'w' ? 'b' : 'w'))}
            title="Turn the board round (F)"
          >
            <FlipVertical2 size={17} />
          </button>
        </div>

        <div className="your-line-bar">
          <span className="your-line-label">Your line:</span>
          <div className="your-line-pills">
            {historyStates.slice(1).map((snap, idx) => (
              <button
                key={idx}
                type="button"
                className={`line-move-pill ${
                  viewIndex === idx + 1 ? 'active' : ''
                }`}
                onClick={() => navigateHistory(idx + 1)}
              >
                {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}.` : ''}
                {snap.san}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="review-panel">
        <div className="studio-top-bar">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              stopCommentary();
              setActiveLesson(null);
            }}
          >
            <ArrowLeft size={14} /> All Lessons
          </button>

          <div className="studio-side-toggle">
            <button
              type="button"
              className={`side-btn ${boardOrientation === 'w' ? 'active' : ''}`}
              onClick={() => setBoardOrientation('w')}
            >
              White
            </button>
            <button
              type="button"
              className={`side-btn ${boardOrientation === 'b' ? 'active' : ''}`}
              onClick={() => setBoardOrientation('b')}
            >
              Black
            </button>
          </div>

          <button
            type="button"
            className={`btn-primary btn-sm ${
              practiceMode === 'drill' ? 'practising-active' : ''
            }`}
            onClick={() => {
              const nextMode = practiceMode === 'drill' ? 'learn' : 'drill';
              setPracticeMode(nextMode);
              initLesson(activeLesson, nextMode);
            }}
          >
            {practiceMode === 'drill' ? 'End practice' : 'Practise it'}
          </button>
        </div>

        <div className="opening-banner">
          <Sparkles size={15} className="opening-icon" />
          <span className="opening-name">{activeLesson.title}</span>
        </div>

        <div className="takeaway-box">
          <span className="takeaway-label">Golden Rule:</span>{' '}
          <span>{activeLesson.keyTakeaway}</span>
        </div>

        {practiceMode === 'drill' && (
          <div className="drill-stats-bar">
            <span>
              First-try: <strong>{firstTryCount}/{activeLesson.steps.length}</strong>
            </span>
            <span>
              Mistakes: <strong>{drillMistakes}</strong>
            </span>
          </div>
        )}

        <div className="lesson-progress-wrap">
          <div className="lesson-progress-labels">
            <span>{practiceMode === 'drill' ? 'Practising' : 'Progress'}</span>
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
            <div className="coach-avatar">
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
                  ? 'Ready for the next lesson'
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
          >
            <Lightbulb size={15} />
            {showHint ? 'Hide Hint' : 'Hint (H)'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            disabled={isComplete || waitingForOpponent || !isAtLatest}
            onClick={handleAutoPlayStep}
          >
            <Play size={15} />
            Play (Space)
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={() => initLesson(activeLesson)}
          >
            <RotateCcw size={15} />
            Restart
          </button>
        </div>

        <div className="study-bottom-stepper">
          <button
            type="button"
            className="study-back-btn"
            disabled={viewIndex === 0}
            onClick={() => navigateHistory(viewIndex - 1)}
          >
            <ChevronLeft size={16} /> Back
          </button>

          {!isComplete && currentStep && isAtLatest ? (
            <button
              type="button"
              className="study-next-btn"
              disabled={waitingForOpponent}
              onClick={handleAutoPlayStep}
              title="Shortcut: Space"
            >
              <span>
                Next:{' '}
                {practiceMode === 'drill' ? 'Reveal Move' : currentStep.studentSan}
              </span>
              <ChevronRight size={17} />
            </button>
          ) : (
            <button
              type="button"
              className="study-next-btn"
              onClick={() => initLesson(activeLesson)}
            >
              <RotateCcw size={15} /> Restart Lesson
            </button>
          )}
        </div>
      </section>
    </main>
  );
};
