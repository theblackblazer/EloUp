import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  Compass,
  FlipVertical2,
  GitBranch,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  OPENING_LESSONS,
  type LessonLevel,
  type OpeningLesson,
} from '../data/openingLessons';
import { getLessonEnrichment } from '../data/openingEnrichment';
import { ChessBoard, type BoardArrow, type SquareHighlight } from './ChessBoard';
import { MiniBoard } from './MiniBoard';
import { chessSounds } from '../utils/chessSounds';
import { speakCommentary, stopCommentary } from '../utils/coachVoice';

interface LearningCenterProps {
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  sidebarOpen?: boolean;
}

type LessonPart = 'core' | 'variations' | 'traps' | 'strongweak' | 'middlegame';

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

function getLessonBaseMoves(lesson: OpeningLesson): string[] {
  const all: string[] = [...(lesson.setupMoves ?? [])];
  for (const st of lesson.steps.slice(0, 2)) {
    all.push(st.studentSan);
    if (st.opponentSan) all.push(st.opponentSan);
  }
  return all;
}

function buildLineSnapshots(moves: string[], note: string): HistorySnapshot[] {
  const chess = new Chess();
  const snaps: HistorySnapshot[] = [
    {
      fen: chess.fen(),
      lastMove: null,
      san: null,
      coachText: note,
      feedbackState: 'prompt',
    },
  ];
  for (const san of moves) {
    try {
      const m = chess.move(san);
      if (!m) break;
      snaps.push({
        fen: chess.fen(),
        lastMove: { from: m.from, to: m.to },
        san: m.san,
        coachText: note,
        feedbackState: 'success',
      });
    } catch {
      break;
    }
  }
  return snaps;
}

export const LearningCenter: React.FC<LearningCenterProps> = ({
  voiceEnabled,
  onToggleVoice,
}) => {
  // Directory vs Studio view
  const [activeLesson, setActiveLesson] = useState<OpeningLesson | null>(null);
  const [levelFilter, setLevelFilter] = useState<'all' | LessonLevel>('all');
  const [sideFilter, setSideFilter] = useState<'all' | 'w' | 'b'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [completedIds, setCompletedIds] = useState<Set<string>>(() =>
    loadCompleted()
  );

  // Studio states
  const [lessonPart, setLessonPart] = useState<LessonPart>('core');
  const [boardOrientation, setBoardOrientation] = useState<'w' | 'b'>('w');
  const [styleFilter, setStyleFilter] = useState<'all' | 'Solid' | 'Balanced' | 'Attacking'>('all');

  // Core / Practise it state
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

  // Variations / Traps / Quiz state
  const [branchIdx, setBranchIdx] = useState(0);
  const [branchSnaps, setBranchSnaps] = useState<HistorySnapshot[]>([]);
  const [branchPly, setBranchPly] = useState(0);
  const [quizActive, setQuizActive] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [swSelected, setSwSelected] = useState<'strong' | 'weak'>('strong');

  const timerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);

  const enrichment = useMemo(
    () => (activeLesson ? getLessonEnrichment(activeLesson.id) : null),
    [activeLesson]
  );

  // Tabiya snapshot (end of core moves)
  const tabiyaSnap = useMemo(() => {
    if (!activeLesson) return { fen: new Chess().fen(), lastMove: null };
    const chess = new Chess();
    let last: { from: string; to: string } | null = null;
    if (activeLesson.setupMoves) {
      for (const s of activeLesson.setupMoves) {
        const m = chess.move(s);
        if (m) last = { from: m.from, to: m.to };
      }
    }
    for (const st of activeLesson.steps) {
      const m1 = chess.move(st.studentSan);
      if (m1) last = { from: m1.from, to: m1.to };
      if (st.opponentSan) {
        const m2 = chess.move(st.opponentSan);
        if (m2) last = { from: m2.from, to: m2.to };
      }
    }
    return { fen: chess.fen(), lastMove: last };
  }, [activeLesson]);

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
          ? `Practising as ${lesson.playerColor === 'w' ? 'White' : 'Black'}! Play the ${lesson.title} from memory.`
          : `${lesson.introCoach} ${lesson.steps[0]?.prompt || ''}`;
      setHistoryStates([
        {
          fen: chess.fen(),
          lastMove: last,
          san: lastSan,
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
    (lesson: OpeningLesson, initialPart: LessonPart = 'core', variationIndex = 0) => {
      setActiveLesson(lesson);
      setBoardOrientation(lesson.playerColor);
      setLessonPart(initialPart);
      setBranchIdx(variationIndex);
      setPracticeMode('learn');
      setQuizActive(false);
      setQuizFeedback(null);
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

  // Load branch snapshots when switching to variations or traps
  useEffect(() => {
    if (!enrichment) return;
    if (lessonPart === 'variations') {
      const v = enrichment.variations[branchIdx] ?? enrichment.variations[0];
      if (v) {
        const snaps = buildLineSnapshots(v.moves, v.coachNote);
        setBranchSnaps(snaps);
        setBranchPly(snaps.length - 1);
      }
    } else if (lessonPart === 'traps') {
      const t = enrichment.traps[branchIdx] ?? enrichment.traps[0];
      if (t) {
        const snaps = buildLineSnapshots(t.moves, t.coachNote);
        setBranchSnaps(snaps);
        setBranchPly(snaps.length - 1);
      }
    }
  }, [lessonPart, branchIdx, enrichment]);

  const currentSnap = historyStates[viewIndex] ?? historyStates[0];
  const isAtLatest = viewIndex === historyStates.length - 1;
  const activeCoachText = useMemo(() => {
    if (!activeLesson || !enrichment) return '';
    if (lessonPart === 'core') return retryText ?? currentSnap?.coachText ?? '';
    if (lessonPart === 'variations') {
      return enrichment.variations[branchIdx]?.coachNote ?? '';
    }
    if (lessonPart === 'traps') {
      if (quizActive) return quizFeedback ?? 'Find the right move on the board!';
      return enrichment.traps[branchIdx]?.coachNote ?? '';
    }
    if (lessonPart === 'strongweak') {
      return swSelected === 'strong'
        ? enrichment.strongWeak.strongNote
        : enrichment.strongWeak.weakNote;
    }
    return enrichment.middlegame.whitePlan;
  }, [
    activeLesson,
    enrichment,
    lessonPart,
    retryText,
    currentSnap,
    branchIdx,
    quizActive,
    quizFeedback,
    swSelected,
  ]);

  const activeFeedbackState = retryText
    ? 'retry'
    : currentSnap?.feedbackState ?? 'prompt';

  useEffect(() => {
    if (activeLesson && voiceEnabled && activeCoachText && lessonPart === 'core') {
      speakCommentary(activeCoachText);
    } else if (!voiceEnabled) {
      stopCommentary();
    }
  }, [activeLesson, voiceEnabled, activeCoachText, lessonPart]);

  const navigateHistory = useCallback(
    (targetIdx: number) => {
      if (lessonPart === 'variations' || (lessonPart === 'traps' && !quizActive)) {
        if (branchSnaps.length === 0) return;
        const clamped = Math.max(0, Math.min(branchSnaps.length - 1, targetIdx));
        if (clamped === branchPly) return;
        setBranchPly(clamped);
        const s = branchSnaps[clamped];
        if (s?.san) chessSounds.playFromSan(s.san);
        return;
      }

      if (historyStates.length === 0) return;
      const clamped = Math.max(0, Math.min(historyStates.length - 1, targetIdx));
      if (clamped === viewIndex) return;
      setRetryText(null);
      setShowHint(false);
      setViewIndex(clamped);
      const snap = historyStates[clamped];
      if (snap?.san) chessSounds.playFromSan(snap.san);
    },
    [lessonPart, quizActive, branchSnaps, branchPly, historyStates, viewIndex]
  );

  const currentStep = activeLesson?.steps[stepIndex] ?? null;

  const hintUci = useMemo(() => {
    if (
      lessonPart !== 'core' ||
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
  }, [lessonPart, showHint, currentStep, currentSnap, isComplete, waitingForOpponent, isAtLatest]);

  // Quiz current question
  const quizStep = activeLesson?.steps[quizIdx] ?? null;
  const quizFen = useMemo(() => {
    if (!activeLesson || !quizActive) return '';
    const c = new Chess();
    if (activeLesson.setupMoves) {
      for (const s of activeLesson.setupMoves) c.move(s);
    }
    for (let i = 0; i < quizIdx; i++) {
      const st = activeLesson.steps[i];
      c.move(st.studentSan);
      if (st.opponentSan) c.move(st.opponentSan);
    }
    return c.fen();
  }, [activeLesson, quizActive, quizIdx]);

  const executeQuizMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!quizStep || !quizFen) return;
      const c = new Chess(quizFen);
      let m;
      try {
        m = c.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!m) return;
      chessSounds.playFromSan(m.san);
      if (m.san === quizStep.studentSan) {
        setQuizScore((s) => s + 1);
        setQuizFeedback(`Correct! ${m.san} — ${quizStep.successCoach}`);
        if (quizIdx + 1 < (activeLesson?.steps.length ?? 0)) {
          setTimeout(() => {
            setQuizIdx((q) => q + 1);
            setQuizFeedback(null);
          }, 1100);
        } else {
          setQuizFeedback(
            `Quiz complete! You scored ${quizScore + 1}/${activeLesson?.steps.length}!`
          );
        }
      } else {
        setQuizFeedback(
          `Not quite—${m.san} isn't the answer. Try again or click "Show me"!`
        );
      }
    },
    [quizStep, quizFen, quizIdx, activeLesson, quizScore]
  );

  const executeCorrectStep = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (
        !activeLesson ||
        lessonPart !== 'core' ||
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
            `Not quite! ${move.san} is not the ${activeLesson.title} move here. Try another square (or press H for a hint).`
          );
        } else {
          setRetryText(
            `Not quite—${move.san} isn't the lesson move here. ${currentStep.prompt}`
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
              localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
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
          localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
          return next;
        });
      }
    },
    [
      activeLesson,
      lessonPart,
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
    ]
  );

  const handleAutoPlayStep = useCallback(() => {
    if (
      lessonPart !== 'core' ||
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
  }, [
    lessonPart,
    currentStep,
    isComplete,
    waitingForOpponent,
    isAtLatest,
    currentSnap,
    executeCorrectStep,
  ]);

  useEffect(() => {
    if (!activeLesson) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const isBranch = lessonPart === 'variations' || (lessonPart === 'traps' && !quizActive);
      const curIdx = isBranch ? branchPly : viewIndex;
      const maxIdx = isBranch ? branchSnaps.length - 1 : historyStates.length - 1;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateHistory(curIdx - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateHistory(curIdx + 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        navigateHistory(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        navigateHistory(maxIdx);
      } else if ((e.key === ' ' || e.key.toLowerCase() === 'p') && lessonPart === 'core') {
        e.preventDefault();
        handleAutoPlayStep();
      } else if (e.key.toLowerCase() === 'h' && lessonPart === 'core') {
        e.preventDefault();
        setShowHint((v) => !v);
      } else if (e.key.toLowerCase() === 'f') {
        setBoardOrientation((o) => (o === 'w' ? 'b' : 'w'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeLesson,
    lessonPart,
    quizActive,
    branchPly,
    branchSnaps.length,
    viewIndex,
    historyStates.length,
    navigateHistory,
    handleAutoPlayStep,
  ]);

  // Directory filtering
  const directoryLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return OPENING_LESSONS.filter((l) => {
      if (levelFilter !== 'all' && l.level !== levelFilter) return false;
      if (sideFilter !== 'all' && l.playerColor !== sideFilter) return false;
      if (
        q &&
        !l.title.toLowerCase().includes(q) &&
        !l.eco.toLowerCase().includes(q) &&
        !l.tagline.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [levelFilter, sideFilter, searchQuery]);

  // =========================================================
  // VIEW 1: OPENING DIRECTORY GRID (study.chess inspired)
  // =========================================================
  if (!activeLesson) {
    return (
      <div className="directory-page">
        <div className="directory-hero">
          <h1>Openings</h1>
          <p>
            Pick one to learn how it goes, what style it suits, traps to avoid,
            and what to play in the middlegame.
          </p>

          <div className="directory-search-row">
            <div className="directory-search-box">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find an opening or variation (e.g. Sicilian, London, Ruy Lopez...)"
                className="directory-search-input"
              />
              {searchFocused && searchQuery.trim() && (
                <div className="directory-autocomplete">
                  {directoryLessons.slice(0, 6).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      className="autocomplete-item"
                      onMouseDown={() => openLesson(l)}
                    >
                      <span className="ac-title">{l.title}</span>
                      <span className="ac-meta">
                        {l.eco} · {l.level}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn-primary directory-open-btn"
              onClick={() => {
                if (directoryLessons[0]) openLesson(directoryLessons[0]);
              }}
            >
              Open
            </button>
          </div>

          <div className="directory-filters-row">
            <div className="dir-filter-group">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`dir-pill ${levelFilter === lvl ? 'active' : ''}`}
                    onClick={() => setLevelFilter(lvl)}
                  >
                    {lvl === 'all'
                      ? `All Levels (${OPENING_LESSONS.length})`
                      : lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                  </button>
                )
              )}
            </div>

            <div className="dir-filter-group">
              {[
                { label: 'Both Sides', value: 'all' as const },
                { label: 'White', value: 'w' as const },
                { label: 'Black', value: 'b' as const },
              ].map((s) => (
                <button
                  key={s.value}
                  type="button"
                  className={`dir-pill ${sideFilter === s.value ? 'active' : ''}`}
                  onClick={() => setSideFilter(s.value)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 6-column / responsive opening card grid with hover Variations popover */}
        <div className="openings-grid">
          {directoryLessons.map((lesson) => {
            const baseMoves = getLessonBaseMoves(lesson);
            const enr = getLessonEnrichment(lesson.id);
            const isDone = completedIds.has(lesson.id);

            return (
              <div key={lesson.id} className="opening-grid-card-wrap">
                <button
                  type="button"
                  className="opening-grid-card"
                  onClick={() => openLesson(lesson, 'core')}
                >
                  <div className="opening-card-board">
                    <MiniBoard
                      moves={baseMoves}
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
                      <span className="opening-eco">{lesson.eco}</span>
                      <span>{lesson.masterGames.toLocaleString()} games</span>
                    </div>
                  </div>
                </button>

                {/* Hover Variations Popover */}
                {enr.variations.length > 0 && (
                  <div className="variations-popover">
                    <div className="vp-header">VARIATIONS</div>
                    {enr.variations.slice(0, 3).map((v, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="vp-item"
                        onClick={(e) => {
                          e.stopPropagation();
                          openLesson(lesson, 'variations', idx);
                        }}
                      >
                        <span className="vp-letter">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="vp-name">{v.name}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      className="vp-footer"
                      onClick={() => openLesson(lesson, 'core')}
                    >
                      Or the main line →
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================
  // VIEW 2: 2-COLUMN OPENING LESSON STUDIO
  // =========================================================
  const progressPct = isComplete
    ? 100
    : Math.round((stepIndex / activeLesson.steps.length) * 100);

  const activeFen = quizActive
    ? quizFen
    : lessonPart === 'core'
    ? wrongMovePreview?.fen || currentSnap?.fen || ''
    : lessonPart === 'variations' || lessonPart === 'traps'
    ? branchSnaps[branchPly]?.fen || tabiyaSnap.fen
    : tabiyaSnap.fen;

  const activeLastMove = quizActive
    ? null
    : lessonPart === 'core'
    ? wrongMovePreview?.lastMove || currentSnap?.lastMove || null
    : lessonPart === 'variations' || lessonPart === 'traps'
    ? branchSnaps[branchPly]?.lastMove || null
    : tabiyaSnap.lastMove;

  const highlightSquares: SquareHighlight[] =
    lessonPart === 'strongweak' && enrichment
      ? swSelected === 'strong'
        ? enrichment.strongWeak.strongSquares.map((square) => ({
            square,
            color: 'green' as const,
          }))
        : enrichment.strongWeak.weakSquares.map((square) => ({
            square,
            color: 'red' as const,
          }))
      : [];

  // Plan / control arrows on board
  const boardArrows: BoardArrow[] = [];
  if (lessonPart === 'core' && currentSnap?.lastMove && isAtLatest && !wrongMovePreview) {
    boardArrows.push({
      from: currentSnap.lastMove.from,
      to: currentSnap.lastMove.to,
      color: 'blue',
    });
  }

  const navCurIdx =
    lessonPart === 'variations' || (lessonPart === 'traps' && !quizActive)
      ? branchPly
      : viewIndex;
  const navMaxIdx =
    lessonPart === 'variations' || (lessonPart === 'traps' && !quizActive)
      ? Math.max(0, branchSnaps.length - 1)
      : Math.max(0, historyStates.length - 1);

  const filteredVariations = (enrichment?.variations ?? []).filter(
    (v) =>
      styleFilter === 'all' ||
      v.styleTag.toLowerCase().includes(styleFilter.toLowerCase())
  );

  return (
    <main className="studio-workspace">
      {/* Left Column: Board & Line Controls */}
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
            <span className="pb-name">
              {boardOrientation === 'w' ? 'Black' : 'White'}
            </span>
          </div>
          <span className="pb-acc">
            Level:{' '}
            <strong style={{ textTransform: 'capitalize' }}>
              {activeLesson.level}
            </strong>
          </span>
        </div>

        <div className="board-and-eval">
          <ChessBoard
            fen={activeFen}
            orientation={boardOrientation}
            lastMove={activeLastMove}
            classification={
              quizActive
                ? null
                : lessonPart !== 'core'
                ? null
                : wrongMovePreview
                ? 'mistake'
                : activeFeedbackState === 'success'
                ? 'best'
                : null
            }
            bestMoveUci={hintUci}
            showBestArrow={showHint && lessonPart === 'core'}
            highlightSquares={highlightSquares}
            arrows={boardArrows}
            interactive={
              quizActive ||
              (lessonPart === 'core' &&
                !isComplete &&
                !waitingForOpponent &&
                isAtLatest &&
                !wrongMovePreview)
            }
            onUserMove={quizActive ? executeQuizMove : executeCorrectStep}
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
              {boardOrientation === 'w' ? 'White' : 'Black'} (You)
            </span>
          </div>
          <span className="pb-acc">
            {lessonPart === 'core'
              ? isComplete
                ? 'Lesson Complete!'
                : `Move ${stepIndex + 1} of ${activeLesson.steps.length}`
              : `Move ${navCurIdx} of ${navMaxIdx}`}
          </span>
        </div>

        {/* 4 Circular Transport Buttons below board (study.chess style) */}
        <div className="study-transport-bar">
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => navigateHistory(0)}
            disabled={navCurIdx === 0}
            title="Go to the start (Home)"
          >
            <ChevronsLeft size={18} />
          </button>
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => navigateHistory(navCurIdx - 1)}
            disabled={navCurIdx === 0}
            title="One move back (←)"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => navigateHistory(navCurIdx + 1)}
            disabled={navCurIdx >= navMaxIdx}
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

        {/* Clickable "Your line" horizontal move pills */}
        <div className="your-line-bar">
          <span className="your-line-label">Your line:</span>
          <div className="your-line-pills">
            {(lessonPart === 'variations' || (lessonPart === 'traps' && !quizActive)
              ? branchSnaps.slice(1)
              : historyStates.slice(1)
            ).map((snap, idx) => (
              <button
                key={idx}
                type="button"
                className={`line-move-pill ${
                  navCurIdx === idx + 1 ? 'active' : ''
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

      {/* Right Column: Studio Lesson Workspace */}
      <section className="review-panel">
        {/* Studio Header: Back to Openings + Title + Your side + Practise it */}
        <div className="studio-top-bar">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              stopCommentary();
              setActiveLesson(null);
            }}
          >
            <ArrowLeft size={14} /> Openings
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
              practiceMode === 'drill' && lessonPart === 'core' ? 'practising-active' : ''
            }`}
            onClick={() => {
              setLessonPart('core');
              const nextMode = practiceMode === 'drill' ? 'learn' : 'drill';
              setPracticeMode(nextMode);
              initLesson(activeLesson, nextMode);
            }}
          >
            {practiceMode === 'drill' && lessonPart === 'core'
              ? 'End practice'
              : 'Practise it'}
          </button>
        </div>

        <div className="opening-banner">
          <span className="opening-eco">{activeLesson.eco}</span>
          <span className="opening-name">{activeLesson.title}</span>
        </div>

        {/* 5 Parts of the Lesson */}
        <div className="lesson-parts-grid">
          {[
            { id: 'core' as const, label: 'Core moves', icon: <Play size={13} /> },
            { id: 'variations' as const, label: 'Your style', icon: <GitBranch size={13} /> },
            { id: 'traps' as const, label: 'Your answers', icon: <ShieldAlert size={13} /> },
            { id: 'strongweak' as const, label: 'Strong & weak', icon: <Compass size={13} /> },
            { id: 'middlegame' as const, label: 'Middlegame', icon: <Swords size={13} /> },
          ].map((part) => (
            <button
              key={part.id}
              type="button"
              className={`lesson-part-btn ${lessonPart === part.id ? 'active' : ''}`}
              onClick={() => {
                setLessonPart(part.id);
                setBranchIdx(0);
                setQuizActive(false);
              }}
            >
              {part.icon}
              <span>{part.label}</span>
            </button>
          ))}
        </div>

        {/* PART 1: CORE MOVES */}
        {lessonPart === 'core' && (
          <>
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
                <span>
                  {practiceMode === 'drill' ? 'Practising' : 'Core Moves'}
                </span>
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
                    {isComplete && isAtLatest ? 'Lesson Complete!' : 'Coach Tutor'}
                  </span>
                  <span className="coach-sub">
                    {!isAtLatest
                      ? 'Reviewing move history (→ to return)'
                      : isComplete
                      ? 'Mastery unlocked'
                      : waitingForOpponent
                      ? 'Opponent responding...'
                      : `Your turn — play as ${
                          activeLesson.playerColor === 'w' ? 'White' : 'Black'
                        }`}
                  </span>
                </div>
                <button
                  type="button"
                  className={`btn-icon ${voiceEnabled ? 'active-icon' : ''}`}
                  onClick={onToggleVoice}
                  title={voiceEnabled ? 'Mute voice' : 'Read coach commentary'}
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

            {/* Bottom study.chess-style Back / Next: <move> stepper */}
            <div className="study-bottom-stepper">
              <button
                type="button"
                className="study-back-btn"
                disabled={navCurIdx === 0}
                onClick={() => navigateHistory(navCurIdx - 1)}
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
                    Next: {stepIndex + 1}
                    {activeLesson.playerColor === 'w' ? '. ' : '... '}
                    {practiceMode === 'drill' ? 'Reveal' : currentStep.studentSan}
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
          </>
        )}

        {/* PART 2: YOUR STYLE (VARIATIONS) */}
        {lessonPart === 'variations' && (
          <div className="review-tab-content">
            <div className="depth-bar">
              <span className="depth-label">Your style:</span>
              <div className="depth-pills">
                {(['all', 'Solid', 'Balanced', 'Attacking'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`depth-pill ${styleFilter === st ? 'active' : ''}`}
                    onClick={() => {
                      setStyleFilter(st);
                      setBranchIdx(0);
                    }}
                  >
                    {st === 'all' ? 'All' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="branch-list" style={{ maxHeight: 'none', flex: 1 }}>
              {(filteredVariations.length > 0
                ? filteredVariations
                : enrichment?.variations ?? []
              ).map((v, i) => (
                <button
                  key={i}
                  type="button"
                  className={`branch-card variation-with-board ${
                    branchIdx === i ? 'active' : ''
                  }`}
                  onClick={() => setBranchIdx(i)}
                >
                  <div className="var-mini-wrap">
                    <MiniBoard
                      moves={v.moves}
                      orientation={boardOrientation}
                    />
                  </div>
                  <div className="var-text-wrap">
                    <div className="branch-card-header">
                      <span className="branch-title">{v.name}</span>
                      <span className="lesson-side-pill">{v.styleTag}</span>
                    </div>
                    <div className="branch-moves-line">
                      {v.moves
                        .map((m, idx) =>
                          idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}.${m}` : m
                        )
                        .join(' ')}
                    </div>
                    <div className="var-note">{v.coachNote}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PART 3: YOUR ANSWERS (TRAPS + TEST ME QUIZ) */}
        {lessonPart === 'traps' && (
          <div className="review-tab-content">
            <div className="panel-tabs">
              <button
                type="button"
                className={`panel-tab ${!quizActive ? 'active' : ''}`}
                onClick={() => setQuizActive(false)}
              >
                <ShieldAlert size={14} /> Traps &amp; Punishments
              </button>
              <button
                type="button"
                className={`panel-tab ${quizActive ? 'active' : ''}`}
                onClick={() => {
                  setQuizActive(true);
                  setQuizIdx(0);
                  setQuizScore(0);
                  setQuizFeedback(null);
                }}
              >
                <HelpCircle size={14} /> Test me (Quiz)
              </button>
            </div>

            {!quizActive ? (
              <>
                <div className="branch-list" style={{ maxHeight: '260px' }}>
                  {(enrichment?.traps ?? []).map((t, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`branch-card ${branchIdx === i ? 'active' : ''}`}
                      onClick={() => setBranchIdx(i)}
                    >
                      <div className="branch-card-header">
                        <span className="branch-title">{t.title}</span>
                      </div>
                      <div className="branch-moves-line">
                        {t.moves
                          .map((m, idx) =>
                            idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}.${m}` : m
                          )
                          .join(' ')}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="coach-card" style={{ borderLeft: '4px solid #e6912c' }}>
                  <div className="coach-header">
                    <div className="coach-avatar">
                      <span className="coach-symbol">!</span>
                    </div>
                    <div className="coach-title-group">
                      <span className="coach-name">Trap &amp; Answer</span>
                      <span className="coach-sub">Step through with ← / →</span>
                    </div>
                  </div>
                  <div className="coach-bubble">
                    <p>{activeCoachText}</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="coach-card" style={{ borderLeft: '4px solid #81b64c' }}>
                <div className="coach-header">
                  <div className="coach-avatar">
                    <HelpCircle size={20} />
                  </div>
                  <div className="coach-title-group">
                    <span className="coach-name">
                      Question {quizIdx + 1} of {activeLesson.steps.length}
                    </span>
                    <span className="coach-sub">Score: {quizScore} right</span>
                  </div>
                </div>
                <div className="coach-bubble">
                  <p>
                    {quizFeedback ||
                      `Play the ${activeLesson.title} move on the board!`}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PART 4: STRONG AND WEAK */}
        {lessonPart === 'strongweak' && enrichment && (
          <div className="review-tab-content">
            <button
              type="button"
              className={`sw-card sw-strong clickable ${
                swSelected === 'strong' ? 'active-sw' : ''
              }`}
              onClick={() => setSwSelected('strong')}
            >
              <div className="sw-title">
                <span className="sw-dot green" />+ Strong for you (
                {enrichment.strongWeak.strongSquares.join(', ')})
              </div>
              <p>{enrichment.strongWeak.strongNote}</p>
            </button>

            <button
              type="button"
              className={`sw-card sw-weak clickable ${
                swSelected === 'weak' ? 'active-sw' : ''
              }`}
              onClick={() => setSwSelected('weak')}
            >
              <div className="sw-title">
                <span className="sw-dot red" />- Weak / Targets (
                {enrichment.strongWeak.weakSquares.join(', ')})
              </div>
              <p>{enrichment.strongWeak.weakNote}</p>
            </button>
          </div>
        )}

        {/* PART 5: MIDDLEGAME */}
        {lessonPart === 'middlegame' && enrichment && (
          <div className="review-tab-content">
            <div className="sw-card">
              <div className="sw-title">White’s Middlegame Plan</div>
              <p>{enrichment.middlegame.whitePlan}</p>
            </div>

            <div className="sw-card">
              <div className="sw-title">Black’s Middlegame Plan</div>
              <p>{enrichment.middlegame.blackPlan}</p>
            </div>

            <div className="takeaway-box">
              <span className="takeaway-label">Key Pawn Breaks:</span>{' '}
              <span>{enrichment.middlegame.keyBreaks.join(' · ')}</span>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
