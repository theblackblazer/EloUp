import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Lightbulb,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  OPENING_LESSONS,
  type LessonLevel,
  type OpeningLesson,
} from '../data/openingLessons';
import { ChessBoard } from './ChessBoard';
import { chessSounds } from '../utils/chessSounds';
import { speakCommentary, stopCommentary } from '../utils/coachVoice';

interface LearningCenterProps {
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  sidebarOpen: boolean;
}

interface HistorySnapshot {
  fen: string;
  lastMove: { from: string; to: string } | null;
  san: string | null;
  coachText: string;
  feedbackState: 'prompt' | 'success' | 'retry';
}

const STORAGE_KEY = 'chessreview_completed_lessons';

function loadCompleted(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export const LearningCenter: React.FC<LearningCenterProps> = ({
  voiceEnabled,
  onToggleVoice,
  sidebarOpen,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<LessonLevel>('beginner');
  const [sideFilter, setSideFilter] = useState<'all' | 'w' | 'b'>('all');
  const [selectedLesson, setSelectedLesson] = useState<OpeningLesson>(
    OPENING_LESSONS[0]
  );
  const [completedIds, setCompletedIds] = useState<Set<string>>(() =>
    loadCompleted()
  );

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
    (lesson: OpeningLesson, modeOverride?: 'learn' | 'drill') => {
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
      const chess = new Chess();
      let last: { from: string; to: string } | null = null;
      let lastSan: string | null = null;
      if (lesson.setupMoves) {
        for (const san of lesson.setupMoves) {
          const m = chess.move(san);
          if (m) {
            last = { from: m.from, to: m.to };
            lastSan = m.san;
          }
        }
      }
      const initialMsg =
        mode === 'drill'
          ? `Try It Yourself! Play the ${lesson.title} from memory. Make your first move on the board!`
          : `${lesson.introCoach} ${lesson.steps[0]?.prompt || ''}`;
      const initialSnap: HistorySnapshot = {
        fen: chess.fen(),
        lastMove: last,
        san: lastSan,
        coachText: initialMsg,
        feedbackState: 'prompt',
      };
      setHistoryStates([initialSnap]);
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

  useEffect(() => {
    initLesson(selectedLesson);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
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

  // Arrow key navigation through played lesson moves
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
        chessSounds.playFromSan(move.san);
        setWrongMovePreview({
          fen: chess.fen(),
          lastMove: { from: move.from, to: move.to },
        });
        if (wrongTimerRef.current) {
          window.clearTimeout(wrongTimerRef.current);
        }
        wrongTimerRef.current = window.setTimeout(() => {
          setWrongMovePreview(null);
          wrongTimerRef.current = null;
        }, 850);

        if (practiceMode === 'drill') {
          setDrillMistakes((m) => m + 1);
          setHadMistakeOnStep(true);
          setRetryText(
            `Not quite! ${move.san} is not the ${selectedLesson.title} move here. Try another square on the board (or press H for a hint).`
          );
        } else {
          setRetryText(
            `Not quite—${move.san} isn't the lesson move here. ${currentStep.prompt} (Click "Hint (H)" if you'd like a visual clue!)`
          );
        }
        return;
      }

      // Correct student move!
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
            ? `Spot on! ${move.san} is correct! ${currentStep.successCoach}`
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

          const finished = nextIndex >= selectedLesson.steps.length;
          const nextCoachText = finished
            ? practiceMode === 'drill'
              ? `Drill Complete! You nailed ${firstTryCount + (hadMistakeOnStep ? 0 : 1)}/${selectedLesson.steps.length} moves on the first try (${drillMistakes} mistakes). ${selectedLesson.completionCoach}`
              : selectedLesson.completionCoach
            : practiceMode === 'drill'
            ? `${oppNote || `Opponent played ${oppMove.san}.`} Your turn—find the next move!`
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
              localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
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
          const finalFirstTry = firstTryCount + (hadMistakeOnStep ? 0 : 1);
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            coachText:
              practiceMode === 'drill'
                ? `Drill Complete! You nailed ${finalFirstTry}/${selectedLesson.steps.length} moves on the first try (${drillMistakes} mistakes). ${selectedLesson.completionCoach}`
                : selectedLesson.completionCoach,
          };
          return updated;
        });
        setCompletedIds((prev) => {
          const next = new Set(prev);
          next.add(selectedLesson.id);
          localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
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
      practiceMode,
      hadMistakeOnStep,
      firstTryCount,
      drillMistakes,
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

  const levelLessons = OPENING_LESSONS.filter(
    (l) =>
      l.level === selectedLevel &&
      (sideFilter === 'all' || l.playerColor === sideFilter)
  );

  const progressPct = isComplete
    ? 100
    : Math.round((stepIndex / selectedLesson.steps.length) * 100);

  return (
    <main className={`main-workspace ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
      {/* Left Sidebar: Level & Opening Lessons */}
      {sidebarOpen && (
        <aside className="sidebar-panel">
          <div className="learn-sidebar-header">
            <BookOpen size={18} className="opening-icon" />
            <span>Opening Academy</span>
          </div>

          <div className="level-tabs">
            {(['beginner', 'intermediate', 'advanced'] as LessonLevel[]).map(
              (lvl) => {
                const count = OPENING_LESSONS.filter(
                  (l) => l.level === lvl && completedIds.has(l.id)
                ).length;
                const total = OPENING_LESSONS.filter((l) => l.level === lvl).length;
                return (
                  <button
                    key={lvl}
                    type="button"
                    className={`level-tab level-${lvl} ${
                      selectedLevel === lvl ? 'active' : ''
                    }`}
                    onClick={() => {
                      setSelectedLevel(lvl);
                      const first = OPENING_LESSONS.find(
                        (l) =>
                          l.level === lvl &&
                          (sideFilter === 'all' || l.playerColor === sideFilter)
                      );
                      if (first) setSelectedLesson(first);
                    }}
                  >
                    <span className="level-tab-name">
                      {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                    </span>
                    <span className="level-tab-count">
                      {count}/{total}
                    </span>
                  </button>
                );
              }
            )}
          </div>

          {/* Side Filter: All / White / Black */}
          <div className="depth-bar">
            <span className="depth-label">Play as:</span>
            <div className="depth-pills">
              {[
                { label: 'All (6)', value: 'all' as const },
                { label: 'White (3)', value: 'w' as const },
                { label: 'Black (3)', value: 'b' as const },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`depth-pill ${sideFilter === opt.value ? 'active' : ''}`}
                  onClick={() => setSideFilter(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="games-list">
            {levelLessons.map((lesson) => {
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
                    <span className="opening-eco">{lesson.eco}</span>
                    <span className="lesson-side-pill">
                      Play {lesson.playerColor === 'w' ? 'White' : 'Black'}
                    </span>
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

      {/* Center Stage: Interactive Practice Board */}
      <section className="board-stage">
        <div className="player-banner">
          <div className="pb-left">
            <span
              className={`coach-dot-avatar ${
                selectedLesson.playerColor === 'w' ? 'dark' : 'light'
              }`}
            >
              ♞
            </span>
            <span className="pb-name">Coach Bot</span>
          </div>
          <span className="pb-acc">
            Level:{' '}
            <strong style={{ textTransform: 'capitalize' }}>
              {selectedLesson.level}
            </strong>
          </span>
        </div>

        <div className="board-and-eval">
          <ChessBoard
            fen={wrongMovePreview?.fen || currentSnap?.fen || ''}
            orientation={selectedLesson.playerColor}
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
                selectedLesson.playerColor === 'w' ? 'light' : 'dark'
              }`}
            >
              ★
            </span>
            <span className="pb-name">
              You ({selectedLesson.playerColor === 'w' ? 'White' : 'Black'})
            </span>
          </div>
          <span className="pb-acc">
            {!isAtLatest
              ? `Viewing move ${viewIndex} of ${historyStates.length - 1} (Press → to resume)`
              : isComplete
              ? 'Lesson Complete!'
              : `Step ${stepIndex + 1} of ${selectedLesson.steps.length}`}
          </span>
        </div>
      </section>

      {/* Right Panel: Coach Tutor & Controls */}
      <section className="review-panel">
        <div className="opening-banner">
          <BookOpen size={15} className="opening-icon" />
          <span className="opening-eco">{selectedLesson.eco}</span>
          <span className="opening-name">{selectedLesson.title}</span>
        </div>

        {/* Learn vs Try It Yourself Mode Toggle */}
        <div className="panel-tabs">
          <button
            type="button"
            className={`panel-tab ${practiceMode === 'learn' ? 'active' : ''}`}
            onClick={() => {
              setPracticeMode('learn');
              initLesson(selectedLesson, 'learn');
            }}
          >
            Guided Lesson
          </button>
          <button
            type="button"
            className={`panel-tab ${practiceMode === 'drill' ? 'active' : ''}`}
            onClick={() => {
              setPracticeMode('drill');
              initLesson(selectedLesson, 'drill');
            }}
          >
            Try It Yourself
          </button>
        </div>

        {practiceMode === 'drill' && (
          <div className="drill-stats-bar">
            <span>
              First-try: <strong>{firstTryCount}/{selectedLesson.steps.length}</strong>
            </span>
            <span>
              Mistakes: <strong>{drillMistakes}</strong>
            </span>
          </div>
        )}

        <div className="lesson-progress-wrap">
          <div className="lesson-progress-labels">
            <span>Lesson Progress</span>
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
                {isComplete && isAtLatest ? 'Lesson Complete!' : 'Coach Tutor'}
              </span>
              <span className="coach-sub">
                {!isAtLatest
                  ? 'Reviewing move history (→ to return)'
                  : isComplete
                  ? 'Great mastery of this opening'
                  : waitingForOpponent
                  ? 'Coach is responding...'
                  : `Your turn — play as ${
                      selectedLesson.playerColor === 'w' ? 'White' : 'Black'
                    }`}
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

        {/* Interactive Lesson Controls */}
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

        {/* Move Sequence Overview + Arrow Navigation */}
        <div className="movelist-container">
          <div className="lesson-steps-list" style={{ border: 'none' }}>
            <div className="lesson-steps-title">Opening Sequence</div>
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
