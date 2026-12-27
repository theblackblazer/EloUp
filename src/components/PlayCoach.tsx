import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flag,
  FlipVertical2,
  HelpCircle,
  Lightbulb,
  ListTree,
  Play,
  RotateCcw,
  Shield,
  Swords,
  Undo2,
  Award,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { StockfishEngine } from '../engine/stockfishWorker';
import { evalToWinProb, formatEvalLabel, uciToSanLine } from '../engine/reviewAnalyzer';
import { generateCoachExplanation } from '../engine/coachReasoner';
import { detectOpeningFromMoves } from '../engine/openingBook';
import type { EngineEval, MoveClassification } from '../types/chess';
import { ChessBoard, type BoardArrow, type SquareHighlight } from './ChessBoard';
import { EvalBar } from './EvalBar';
import { chessSounds } from '../utils/chessSounds';

type CoachStrength = 'friendly' | 'intermediate' | 'hard' | 'master';
type CoachPanelTab = 'moves' | 'plans' | 'opening';

const STRENGTH_DEPTH: Record<CoachStrength, { depth: number; label: string; elo: string }> = {
  friendly: { depth: 4, label: 'Friendly', elo: '~1000' },
  intermediate: { depth: 7, label: 'Club', elo: '~1400' },
  hard: { depth: 10, label: 'Hard', elo: '~1800' },
  master: { depth: 14, label: 'Extra Hard', elo: '~2200' },
};

interface PlanStep {
  san: string;
  from: string;
  to: string;
  reason: string;
}

interface GameSnapshot {
  fen: string;
  lastMove: { from: string; to: string } | null;
  san: string | null;
  color?: 'w' | 'b';
  evalAfter: EngineEval;
  classification: MoveClassification | null;
  bestMoveSan?: string;
  bestMoveUci?: string;
  winLoss?: number;
  reason?: string;
}

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const INITIAL_EVAL: EngineEval = {
  cp: 20,
  mate: null,
  bestMove: 'e2e4',
  pv: ['e2e4'],
  depth: 8,
};

function describeCoachMoveReason(
  chessBefore: Chess,
  chessAfter: Chess,
  san: string,
  from: string,
  to: string,
  captured?: string,
  piece?: string
): string {
  if (san === 'O-O' || san === 'O-O-O') {
    return 'It tucks my king into safety and connects my rooks.';
  }
  if (chessAfter.isCheckmate()) return 'Checkmate!';
  if (chessAfter.inCheck()) return 'It puts your king in check and forces a response.';
  if (captured) {
    const names: Record<string, string> = {
      p: 'pawn',
      n: 'knight',
      b: 'bishop',
      r: 'rook',
      q: 'queen',
    };
    return `It captures your ${names[captured] || 'piece'} on ${to}.`;
  }
  // Check if moved piece pins or attacks a high-value piece
  const oppColor = chessAfter.turn();
  const oppPieces = chessAfter
    .board()
    .flat()
    .filter((p) => p && p.color === oppColor && (p.type === 'q' || p.type === 'r' || p.type === 'n' || p.type === 'b'));
  const attackedTargets = oppPieces.filter((p) =>
    p ? chessAfter.isAttacked(p.square as Square, chessBefore.turn()) : false
  );
  if (piece === 'b' && attackedTargets.some((t) => t?.type === 'n' || t?.type === 'q')) {
    return `It activates my bishop on ${to} and puts pressure on your pieces.`;
  }
  if ((piece === 'n' || piece === 'b') && (from[1] === '1' || from[1] === '8')) {
    return `It develops my piece toward the center and prepares to castle.`;
  }
  if (piece === 'p' && (to[0] === 'd' || to[0] === 'e' || to[0] === 'c')) {
    return `It stakes out central space and opens lines for my pieces.`;
  }
  return `It improves my piece coordination and prepares my next plan.`;
}

function extractCoachPlan(fenAfterCoachMove: string, pv: string[], coachColor: 'w' | 'b'): PlanStep[] {
  // Simulate PV and pick Coach's next 2-3 moves
  const temp = new Chess(fenAfterCoachMove);
  const steps: PlanStep[] = [];
  for (let i = 0; i < Math.min(pv.length, 6); i++) {
    const uci = pv[i];
    if (!uci || uci.length < 4) break;
    try {
      const m = temp.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined,
      });
      if (!m) break;
      if (m.color === coachColor && steps.length < 3) {
        let reason = 'Improves piece placement.';
        if (m.captured) reason = `Wins your ${m.captured === 'p' ? 'pawn' : 'piece'} on ${m.to}.`;
        else if (temp.inCheck()) reason = 'Delivers check to restrict your king.';
        else if (m.san === 'O-O' || m.san === 'O-O-O') reason = 'Brings my king to safety.';
        else if (m.piece === 'p') reason = `Advances on ${m.to} to gain space and open lines.`;
        else reason = `Targets key squares from ${m.to}.`;

        steps.push({ san: m.san, from: m.from, to: m.to, reason });
      }
    } catch {
      break;
    }
  }
  return steps;
}

export const PlayCoach: React.FC = () => {
  // Setup state
  const [phase, setPhase] = useState<'setup' | 'playing' | 'ended'>('setup');
  const [colorChoice, setColorChoice] = useState<'w' | 'b' | 'random'>('w');
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [boardOrientation, setBoardOrientation] = useState<'w' | 'b'>('w');
  const [strength, setStrength] = useState<CoachStrength>('intermediate');
  const [interceptBlunders, setInterceptBlunders] = useState(true);
  const [activeTab, setActiveTab] = useState<CoachPanelTab>('plans');

  // Game history & live state
  const [snapshots, setSnapshots] = useState<GameSnapshot[]>([
    {
      fen: INITIAL_FEN,
      lastMove: null,
      san: null,
      evalAfter: INITIAL_EVAL,
      classification: null,
    },
  ]);
  const [viewIdx, setViewIdx] = useState(0);
  const [coachThinking, setCoachThinking] = useState(false);

  // Rich Socratic Coach Commentary state (matching study.chess)
  const [playerAssessment, setPlayerAssessment] = useState<string | null>(null);
  const [coachPlayText, setCoachPlayText] = useState<string>(
    'Pick your color and strength, then start your coaching game!'
  );
  const [coachPlanSteps, setCoachPlanSteps] = useState<PlanStep[]>([]);
  const [coachDecisionNote, setCoachDecisionNote] = useState<string | null>(null);
  const [showPlanArrows, setShowPlanArrows] = useState(false);
  const [gameResultText, setGameResultText] = useState<string | null>(null);

  // Blunder interception state
  const [interceptedMove, setInterceptedMove] = useState<{
    fenBefore: string;
    fenAfter: string;
    san: string;
    evalBefore: EngineEval;
    evalAfter: EngineEval;
    refutationSan: string;
    refutationUci: string;
    bestMoveSan: string;
    bestMoveUci: string;
    explanation: string;
    showRefutation: boolean;
  } | null>(null);

  // Visual helpers
  const [hintUci, setHintUci] = useState<string | null>(null);
  const [dangerSquares, setDangerSquares] = useState<SquareHighlight[]>([]);
  const [coachArrow, setCoachArrow] = useState<BoardArrow | null>(null);

  const engineRef = useRef<StockfishEngine | null>(null);

  useEffect(() => {
    engineRef.current = new StockfishEngine();
    return () => {
      engineRef.current?.terminate();
    };
  }, []);

  const latestSnap = snapshots[snapshots.length - 1];
  const activeSnap = snapshots[viewIdx] ?? latestSnap;
  const isAtLatest = viewIdx === snapshots.length - 1;

  // Opening detection from played moves
  const openingInfo = useMemo(() => {
    const sans = snapshots
      .slice(1)
      .map((s) => s.san)
      .filter((s): s is string => Boolean(s));
    return detectOpeningFromMoves(sans, {});
  }, [snapshots]);

  const checkGameOver = useCallback((chess: Chess): string | null => {
    if (chess.isCheckmate()) {
      const winner = chess.turn() === 'w' ? 'Black' : 'White';
      return `Checkmate! ${winner} wins.`;
    }
    if (chess.isStalemate()) return 'Draw by stalemate.';
    if (chess.isThreefoldRepetition()) return 'Draw by threefold repetition.';
    if (chess.isInsufficientMaterial()) return 'Draw by insufficient material.';
    if (chess.isDraw()) return 'Game drawn.';
    return null;
  }, []);

  const makeCoachMove = useCallback(
    async (currentFen: string, pColor: 'w' | 'b', str: CoachStrength) => {
      if (!engineRef.current) return;
      const chessBefore = new Chess(currentFen);
      const over = checkGameOver(chessBefore);
      if (over) {
        setPhase('ended');
        setGameResultText(over);
        setCoachPlayText(over);
        return;
      }

      setCoachThinking(true);
      setCoachDecisionNote(null);
      setShowPlanArrows(false);

      const startedAt = Date.now();

      try {
        const cfg = STRENGTH_DEPTH[str];
        const ev = await engineRef.current.evaluate(currentFen, cfg.depth);
        let uci = ev.bestMove;

        if (str === 'friendly' && ev.secondBestMove && Math.random() < 0.3) {
          uci = ev.secondBestMove;
        } else if (str === 'intermediate' && ev.secondBestMove && Math.random() < 0.12) {
          uci = ev.secondBestMove;
        }

        if (!uci || uci.length < 4) {
          const legal = chessBefore.moves({ verbose: true });
          if (legal.length === 0) return;
          const pick = legal[0];
          uci = `${pick.from}${pick.to}${pick.promotion || ''}`;
        }

        // Wait at least 600ms so player's move animation finishes cleanly before Coach responds!
        const elapsed = Date.now() - startedAt;
        if (elapsed < 600) {
          await new Promise((r) => setTimeout(r, 600 - elapsed));
        }

        const chessAfter = new Chess(currentFen);
        const m = chessAfter.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci[4] : undefined,
        });
        if (!m) return;

        chessSounds.playFromSan(m.san);
        const nextFen = chessAfter.fen();
        const evAfter = await engineRef.current.evaluate(
          nextFen,
          Math.min(10, cfg.depth + 2)
        );

        const nextSnap: GameSnapshot = {
          fen: nextFen,
          lastMove: { from: m.from, to: m.to },
          san: m.san,
          color: m.color,
          evalAfter: evAfter,
          classification: null,
        };

        setSnapshots((prev) => {
          const updated = [...prev, nextSnap];
          setViewIdx(updated.length - 1);
          return updated;
        });
        setCoachArrow({ from: m.from, to: m.to, color: 'blue' });

        const coachColor: 'w' | 'b' = pColor === 'w' ? 'b' : 'w';
        const plan = extractCoachPlan(nextFen, evAfter.pv, coachColor);
        setCoachPlanSteps(plan);

        const overAfter = checkGameOver(chessAfter);
        if (overAfter) {
          setPhase('ended');
          setGameResultText(overAfter);
          setCoachPlayText(`I played ${m.san}. ${overAfter}`);
        } else {
          const reason = describeCoachMoveReason(
            chessBefore,
            chessAfter,
            m.san,
            m.from,
            m.to,
            m.captured,
            m.piece
          );
          setCoachPlayText(`I played ${m.san}. ${reason}`);
        }
      } catch {
        setCoachPlayText('Your turn!');
      } finally {
        setCoachThinking(false);
      }
    },
    [checkGameOver]
  );

  const startNewGame = () => {
    const resolvedColor: 'w' | 'b' =
      colorChoice === 'random'
        ? Math.random() < 0.5
          ? 'w'
          : 'b'
        : colorChoice;

    engineRef.current?.newGame();
    setPlayerColor(resolvedColor);
    setBoardOrientation(resolvedColor);
    setSnapshots([
      {
        fen: INITIAL_FEN,
        lastMove: null,
        san: null,
        evalAfter: INITIAL_EVAL,
        classification: null,
      },
    ]);
    setViewIdx(0);
    setInterceptedMove(null);
    setHintUci(null);
    setDangerSquares([]);
    setCoachArrow(null);
    setShowPlanArrows(false);
    setPlayerAssessment(null);
    setCoachPlanSteps([]);
    setCoachDecisionNote(null);
    setGameResultText(null);
    setActiveTab('plans');
    setPhase('playing');

    if (resolvedColor === 'b') {
      setCoachPlayText('You are Black. Coach makes the first move!');
      makeCoachMove(INITIAL_FEN, 'b', strength);
    } else {
      setCoachPlayText(
        "Your turn. You're White—make your opening move on the board!"
      );
    }
  };

  const handlePlayerMove = useCallback(
    async (from: string, to: string, promotion?: string) => {
      if (
        phase !== 'playing' ||
        coachThinking ||
        interceptedMove ||
        !isAtLatest
      ) {
        return;
      }

      const currentFen = latestSnap.fen;
      const chess = new Chess(currentFen);
      if (chess.turn() !== playerColor) return;

      let move;
      try {
        move = chess.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!move) return;

      chessSounds.playFromSan(move.san);
      setHintUci(null);
      setDangerSquares([]);
      setCoachArrow(null);
      setShowPlanArrows(false);

      const nextFen = chess.fen();
      const evalBefore = latestSnap.evalAfter;

      setCoachThinking(true);
      try {
        const evalAfter = engineRef.current
          ? await engineRef.current.evaluate(nextFen, 9)
          : evalBefore;

        const winBefore = evalToWinProb(evalBefore, playerColor);
        const winAfter = evalToWinProb(evalAfter, playerColor);
        const winLoss = Math.max(0, winBefore - winAfter);
        const bestSan = uciToSanLine(currentFen, [evalBefore.bestMove], 1)[0] || '';

        const isBlunder = winLoss >= 14;
        const isMistake = winLoss >= 7;
        const isInaccuracy = winLoss >= 3.5;
        const isBest =
          move.from + move.to + (move.promotion || '') === evalBefore.bestMove ||
          winLoss <= 0.5;

        const classification: MoveClassification = isBlunder
          ? 'blunder'
          : isMistake
          ? 'mistake'
          : isInaccuracy
          ? 'inaccuracy'
          : isBest
          ? 'best'
          : 'good';

        const moveReason = generateCoachExplanation({
          classification,
          san: move.san,
          from: move.from,
          to: move.to,
          piece: move.piece,
          captured: move.captured,
          ply: snapshots.length,
          color: playerColor,
          fenBefore: currentFen,
          fenAfter: nextFen,
          bestMoveSan: bestSan,
          evalBefore,
          evalAfter,
          winProbBefore: winBefore,
          winProbAfter: winAfter,
          winProbLoss: winLoss,
        });

        if (isBest) {
          setPlayerAssessment(`${move.san} is the top move!`);
        } else if (!isInaccuracy) {
          setPlayerAssessment(
            `${move.san} is fine.${bestSan && bestSan !== move.san ? ` ${bestSan} was slightly better.` : ''}`
          );
        } else if (!isBlunder) {
          setPlayerAssessment(
            `${move.san} is a slight slip.${bestSan ? ` ${bestSan} was stronger.` : ''}`
          );
        }

        const playerSnap: GameSnapshot = {
          fen: nextFen,
          lastMove: { from: move.from, to: move.to },
          san: move.san,
          color: playerColor,
          evalAfter,
          classification,
          bestMoveSan: bestSan,
          bestMoveUci: evalBefore.bestMove || undefined,
          winLoss,
          reason: moveReason,
        };

        setSnapshots((prev) => {
          const next = [...prev, playerSnap];
          setViewIdx(next.length - 1);
          return next;
        });

        const over = checkGameOver(chess);
        if (over) {
          setPhase('ended');
          setGameResultText(over);
          setCoachPlayText(`You played ${move.san}. ${over}`);
          setCoachThinking(false);
          return;
        }

        if (interceptBlunders && isBlunder) {
          const refLine = uciToSanLine(nextFen, evalAfter.pv, 1);
          const explanation = generateCoachExplanation({
            classification: 'blunder',
            san: move.san,
            from: move.from,
            to: move.to,
            piece: move.piece,
            captured: move.captured,
            ply: snapshots.length,
            color: playerColor,
            fenBefore: currentFen,
            fenAfter: nextFen,
            bestMoveSan: bestSan,
            evalBefore,
            evalAfter,
            winProbBefore: winBefore,
            winProbAfter: winAfter,
            winProbLoss: winLoss,
          });

          setInterceptedMove({
            fenBefore: currentFen,
            fenAfter: nextFen,
            san: move.san,
            evalBefore,
            evalAfter,
            refutationSan: refLine[0] || '',
            refutationUci: evalAfter.bestMove || '',
            bestMoveSan: bestSan,
            bestMoveUci: evalBefore.bestMove || '',
            explanation,
            showRefutation: false,
          });
          setCoachPlayText(
            `Hold on! Look closely at ${move.san}. What can I play now? Click my piece on the board to show me!`
          );
          setCoachThinking(false);
          return;
        }

        setCoachThinking(false);
        await makeCoachMove(nextFen, playerColor, strength);
      } catch {
        setCoachThinking(false);
      }
    },
    [
      phase,
      coachThinking,
      interceptedMove,
      isAtLatest,
      latestSnap,
      playerColor,
      interceptBlunders,
      snapshots.length,
      checkGameOver,
      makeCoachMove,
      strength,
    ]
  );

  const handleGuessRefutation = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!interceptedMove) return;
      const chess = new Chess(interceptedMove.fenAfter);
      let guess;
      try {
        guess = chess.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!guess) return;

      chessSounds.playFromSan(guess.san);
      const guessedUci = `${guess.from}${guess.to}${guess.promotion || ''}`;
      if (
        guess.san === interceptedMove.refutationSan ||
        guessedUci === interceptedMove.refutationUci
      ) {
        setInterceptedMove((prev) =>
          prev ? { ...prev, showRefutation: true } : null
        );
        setCoachPlayText(
          `Spot on! You found ${guess.san}! ${interceptedMove.explanation} Take your move back to avoid it, or click Play on.`
        );
      } else {
        setCoachPlayText(
          `Not quite—${guess.san} lets you off the hook. Look for a stronger punishment on the board, or click "I don’t see it"!`
        );
      }
    },
    [interceptedMove]
  );

  const handleTakeBack = () => {
    if (snapshots.length <= 1 || coachThinking) return;
    setShowPlanArrows(false);
    setCoachDecisionNote(null);
    if (interceptedMove) {
      setSnapshots((prev) => prev.slice(0, -1));
      setViewIdx(snapshots.length - 2);
      setInterceptedMove(null);
      setHintUci(null);
      setCoachArrow(null);
      setPlayerAssessment(null);
      setCoachPlayText('Move taken back! Find a stronger continuation.');
      return;
    }
    const removeCount = snapshots.length >= 3 ? 2 : 1;
    setSnapshots((prev) => prev.slice(0, -removeCount));
    setViewIdx(Math.max(0, snapshots.length - 1 - removeCount));
    setCoachArrow(null);
    setHintUci(null);
    setPlayerAssessment(null);
    setCoachPlayText('Taken back! Your turn.');
  };

  const handleContinueAfterBlunder = async () => {
    if (!interceptedMove) return;
    const fen = interceptedMove.fenAfter;
    setInterceptedMove(null);
    setHintUci(null);
    setCoachArrow(null);
    await makeCoachMove(fen, playerColor, strength);
  };

  const handleGiveHint = async () => {
    if (phase !== 'playing' || coachThinking) return;
    setCoachThinking(true);
    try {
      const ev = engineRef.current
        ? await engineRef.current.evaluate(latestSnap.fen, 10)
        : latestSnap.evalAfter;
      if (ev.bestMove) {
        setHintUci(ev.bestMove);
        const san = uciToSanLine(latestSnap.fen, [ev.bestMove], 1)[0];
        setCoachDecisionNote(
          `Hint: Look at ${san || ev.bestMove}—I drew a green arrow on the board for you.`
        );
      }
    } finally {
      setCoachThinking(false);
    }
  };

  const handleWhatsInDanger = () => {
    const chess = new Chess(latestSnap.fen);
    const oppColor = playerColor === 'w' ? 'b' : 'w';
    const attacked: SquareHighlight[] = [];
    for (const row of chess.board()) {
      for (const sq of row) {
        if (sq && sq.color === playerColor && sq.type !== 'p' && sq.type !== 'k') {
          if (chess.isAttacked(sq.square as Square, oppColor)) {
            attacked.push({ square: sq.square, color: 'red' });
          }
        }
      }
    }
    setDangerSquares(attacked);
    if (attacked.length === 0) {
      setCoachDecisionNote('None of your major or minor pieces are under direct attack right now.');
    } else {
      setCoachDecisionNote(
        `Watch out! Your piece(s) on ${attacked.map((a) => a.square).join(', ')} are under attack (highlighted in red).`
      );
    }
  };

  const handleWhosBetter = () => {
    const wp = evalToWinProb(latestSnap.evalAfter, playerColor);
    const label = formatEvalLabel(latestSnap.evalAfter);
    if (wp >= 62) {
      setCoachDecisionNote(`You are clearly better (${label})! Keep your pieces active.`);
    } else if (wp <= 38) {
      setCoachDecisionNote(`Coach has the advantage (${label}). Look for active counterplay!`);
    } else {
      setCoachDecisionNote(`The position is roughly equal (${label}).`);
    }
  };

  const handleHowCanIStopIt = async () => {
    if (!engineRef.current) return;
    setCoachThinking(true);
    try {
      const ev = await engineRef.current.evaluate(latestSnap.fen, 10);
      if (ev.bestMove) {
        setHintUci(ev.bestMove);
        const san = uciToSanLine(latestSnap.fen, [ev.bestMove], 1)[0];
        setCoachDecisionNote(
          `To counter my plan, play ${san || ev.bestMove} (shown with a green arrow) to challenge my idea immediately!`
        );
      }
    } finally {
      setCoachThinking(false);
    }
  };

  const arrows: BoardArrow[] = [];
  if (coachArrow) arrows.push(coachArrow);
  if (showPlanArrows) {
    coachPlanSteps.forEach((step) => {
      arrows.push({ from: step.from, to: step.to, color: 'amber' });
    });
  }
  if (interceptedMove?.showRefutation && interceptedMove.refutationUci.length >= 4) {
    arrows.push({
      from: interceptedMove.refutationUci.slice(0, 2),
      to: interceptedMove.refutationUci.slice(2, 4),
      color: 'amber',
    });
  }

  // Build 2-column move pairs for Moves tab
  const movePairs: { num: number; white?: string; black?: string; wIdx?: number; bIdx?: number }[] = [];
  for (let i = 1; i < snapshots.length; i += 2) {
    movePairs.push({
      num: Math.ceil(i / 2),
      white: snapshots[i]?.san || undefined,
      wIdx: i,
      black: snapshots[i + 1]?.san || undefined,
      bIdx: i + 1,
    });
  }

  // Post-game Coach Summary analyzing all player moves
  const postGameSummary = useMemo(() => {
    if (phase !== 'ended') return null;

    const playerEntries = snapshots
      .map((snap, idx) => ({ snap, idx }))
      .filter(({ snap, idx }) => idx > 0 && snap.color === playerColor && snap.san);

    const strongMoves = playerEntries.filter(
      ({ snap }) => snap.classification === 'best' || snap.classification === 'good'
    );
    const bestOnly = playerEntries.filter(
      ({ snap }) => snap.classification === 'best'
    );
    const errors = playerEntries.filter(
      ({ snap }) =>
        snap.classification === 'inaccuracy' ||
        snap.classification === 'mistake' ||
        snap.classification === 'blunder'
    );

    const totalMoves = playerEntries.length;
    const avgLoss =
      totalMoves > 0
        ? playerEntries.reduce((acc, { snap }) => acc + (snap.winLoss ?? 0), 0) / totalMoves
        : 0;
    const estAccuracy = Math.max(15, Math.min(99, Math.round(100 - avgLoss * 2.1)));

    const blunders = errors.filter((e) => e.snap.classification === 'blunder');
    const mistakes = errors.filter((e) => e.snap.classification === 'mistake');

    let takeaway = '';
    if (totalMoves === 0) {
      takeaway = 'Play a few moves in your next game so I can break down your strengths and improvements!';
    } else if (blunders.length > 0) {
      const worst = blunders[0];
      const moveNum = Math.ceil(worst.idx / 2);
      takeaway = `Focus on blunder checks before moving—around move ${moveNum} (${worst.snap.san}), ${
        worst.snap.bestMoveSan ? `${worst.snap.bestMoveSan} kept you much safer.` : 'pausing to check opponent threats would have saved material.'
      }`;
    } else if (mistakes.length > 0) {
      const m = mistakes[0];
      const moveNum = Math.ceil(m.idx / 2);
      takeaway = `Solid fight overall! Tightening up tactical precision around move ${moveNum} (${m.snap.san}) will push your play to the next level.`;
    } else {
      takeaway = `Very clean game with ${estAccuracy}% accuracy! Keep trusting your calculation and pushing active piece play.`;
    }

    return {
      totalMoves,
      estAccuracy,
      bestCount: bestOnly.length,
      goodCount: strongMoves.length - bestOnly.length,
      errorCount: errors.length,
      highlights: (bestOnly.length > 0 ? bestOnly : strongMoves).slice(0, 4),
      errors,
      takeaway,
    };
  }, [phase, snapshots, playerColor]);

  return (
    <main className="studio-workspace">
      {/* Left Column: Board + EvalBar + Circular Transport */}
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
              Coach ({STRENGTH_DEPTH[strength].label} {STRENGTH_DEPTH[strength].elo})
            </span>
          </div>
          <span className="pb-acc">
            {coachThinking ? 'Thinking...' : phase === 'ended' ? 'Game Over' : 'Ready'}
          </span>
        </div>

        <div className="board-and-eval">
          <EvalBar evaluation={activeSnap.evalAfter} orientation={boardOrientation} />
          <ChessBoard
            fen={activeSnap.fen}
            orientation={boardOrientation}
            lastMove={activeSnap.lastMove}
            classification={activeSnap.classification}
            bestMoveUci={hintUci}
            showBestArrow={Boolean(hintUci)}
            highlightSquares={dangerSquares}
            arrows={arrows}
            interactive={
              phase === 'playing' &&
              !coachThinking &&
              isAtLatest
            }
            onUserMove={interceptedMove ? handleGuessRefutation : handlePlayerMove}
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
              You ({playerColor === 'w' ? 'White' : 'Black'})
            </span>
          </div>
          <span className="pb-acc">
            {interceptedMove
              ? 'Waiting for you to decide'
              : phase === 'playing'
              ? `Your turn. You're ${playerColor === 'w' ? 'White' : 'Black'}.`
              : `Move ${Math.ceil(viewIdx / 2)}`}
          </span>
        </div>

        <div className="study-transport-bar">
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => setViewIdx(Math.max(0, viewIdx - 1))}
            disabled={viewIdx === 0}
            title="One move back"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => setViewIdx(Math.min(snapshots.length - 1, viewIdx + 1))}
            disabled={isAtLatest}
            title="One move forward"
          >
            <ChevronRight size={18} />
          </button>
          <button
            type="button"
            className="study-circle-btn"
            onClick={() => setBoardOrientation((o) => (o === 'w' ? 'b' : 'w'))}
            title="Turn the board round"
          >
            <FlipVertical2 size={17} />
          </button>
        </div>
      </section>

      {/* Right Column: Setup OR study.chess-style Moves | Plans | Opening */}
      <section className="review-panel play-coach-panel">
        <div className="pc-top-header">
          <div className="pc-status-title">
            {phase === 'setup'
              ? 'Play Your Coach'
              : interceptBlunders && interceptedMove
              ? `Hold on — look at ${interceptedMove.san}`
              : phase === 'ended'
              ? gameResultText || 'Game Over'
              : coachThinking
              ? 'Coach is thinking...'
              : `Your turn. You're ${playerColor === 'w' ? 'White' : 'Black'}.`}
          </div>
        </div>

        {phase === 'setup' ? (
          <div className="review-tab-content" style={{ gap: '16px' }}>
            <div className="sw-card">
              <div className="sw-title">Your colour</div>
              <div className="panel-tabs">
                {[
                  { id: 'w' as const, label: 'White' },
                  { id: 'b' as const, label: 'Black' },
                  { id: 'random' as const, label: 'Random' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`panel-tab ${colorChoice === c.id ? 'active' : ''}`}
                    onClick={() => setColorChoice(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sw-card">
              <div className="sw-title">Coach strength</div>
              <div className="depth-pills" style={{ flexWrap: 'wrap', gap: '6px' }}>
                {(Object.keys(STRENGTH_DEPTH) as CoachStrength[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`depth-pill ${strength === key ? 'active' : ''}`}
                    onClick={() => setStrength(key)}
                  >
                    {STRENGTH_DEPTH[key].label} ({STRENGTH_DEPTH[key].elo})
                  </button>
                ))}
              </div>
            </div>

            <label
              className="sw-card clickable"
              style={{ flexDirection: 'row', alignItems: 'center', gap: '10px' }}
            >
              <input
                type="checkbox"
                checked={interceptBlunders}
                onChange={(e) => setInterceptBlunders(e.target.checked)}
              />
              <span style={{ fontSize: '13.5px', fontWeight: 600 }}>
                Ask me questions, and stop me when I make a mistake
              </span>
            </label>

            <button
              type="button"
              className="study-next-btn"
              style={{ flex: 'none', marginTop: 'auto' }}
              onClick={startNewGame}
            >
              <Play size={17} /> Start Coaching Game
            </button>
          </div>
        ) : (
          <div className="review-tab-content" style={{ gap: '14px' }}>
            {/* Clean Segmented Tabs: Moves | Plans | Opening */}
            <div className="pc-tabs-bar">
              <button
                type="button"
                className={`pc-tab-btn ${activeTab === 'moves' ? 'active' : ''}`}
                onClick={() => setActiveTab('moves')}
              >
                <ListTree size={14} /> Moves
              </button>
              <button
                type="button"
                className={`pc-tab-btn ${activeTab === 'plans' ? 'active' : ''}`}
                onClick={() => setActiveTab('plans')}
              >
                <Swords size={14} /> Plans
              </button>
              <button
                type="button"
                className={`pc-tab-btn ${activeTab === 'opening' ? 'active' : ''}`}
                onClick={() => setActiveTab('opening')}
              >
                <BookOpen size={14} /> Opening
              </button>
            </div>

            {/* Ask Your Coach Pills */}
            <div className="pc-ask-section">
              <div className="pc-micro-label">ASK YOUR COACH</div>
              <div className="ask-coach-pills">
                <button
                  type="button"
                  className="pc-pill-btn"
                  disabled={phase !== 'playing' || coachThinking}
                  onClick={handleGiveHint}
                >
                  Give me a hint
                </button>
                <button
                  type="button"
                  className="pc-pill-btn"
                  disabled={phase !== 'playing'}
                  onClick={handleWhatsInDanger}
                >
                  What’s in danger?
                </button>
                <button
                  type="button"
                  className="pc-pill-btn"
                  disabled={coachPlanSteps.length === 0}
                  onClick={() => {
                    setActiveTab('plans');
                    setShowPlanArrows((v) => !v);
                  }}
                >
                  Show me plans
                </button>
                <button
                  type="button"
                  className="pc-pill-btn"
                  onClick={handleWhosBetter}
                >
                  Who’s better?
                </button>
              </div>
            </div>

            {/* Blunder Interception Recovery Panel */}
            {interceptedMove ? (
              <div className="sw-card" style={{ borderColor: '#ef5350' }}>
                <div className="sw-title">
                  <AlertTriangle size={16} color="#ef5350" />
                  Hold on! Look at {interceptedMove.san} again
                </div>
                <p>{coachPlayText}</p>
                <div className="lesson-controls-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: '6px' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setInterceptedMove((prev) =>
                        prev ? { ...prev, showRefutation: true } : null
                      );
                      setCoachPlayText(interceptedMove.explanation);
                    }}
                  >
                    <HelpCircle size={14} /> I don’t see it
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      if (interceptedMove.bestMoveUci) {
                        setHintUci(interceptedMove.bestMoveUci);
                        setCoachPlayText(
                          `${interceptedMove.bestMoveSan} was much better (shown in green).`
                        );
                      }
                    }}
                  >
                    <Lightbulb size={14} /> Show better move
                  </button>
                  <button type="button" className="btn-primary" onClick={handleTakeBack}>
                    <Undo2 size={14} /> Take it back
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleContinueAfterBlunder}
                  >
                    <Play size={14} /> Play on
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* TAB 1: PLANS / POST-GAME SUMMARY */}
                {activeTab === 'plans' && (
                  <div className="plans-scroll-col">
                    {phase === 'ended' && postGameSummary ? (
                      <div className="pc-postgame-summary">
                        <div className="pc-summary-hero">
                          <div className="pc-summary-title">
                            <Award size={18} /> Post-Game Coach Summary
                          </div>
                          <p className="pc-summary-result">{gameResultText || 'Game Over'}</p>
                          <div className="pc-summary-metrics">
                            <div className="pc-metric-box">
                              <span className="pc-metric-val">{postGameSummary.estAccuracy}%</span>
                              <span className="pc-metric-lbl">Accuracy</span>
                            </div>
                            <div className="pc-metric-box good">
                              <span className="pc-metric-val">{postGameSummary.bestCount}</span>
                              <span className="pc-metric-lbl">Top Moves</span>
                            </div>
                            <div className="pc-metric-box warn">
                              <span className="pc-metric-val">{postGameSummary.errorCount}</span>
                              <span className="pc-metric-lbl">Slips</span>
                            </div>
                          </div>
                        </div>

                        <div className="takeaway-box">
                          <strong>Coach’s Takeaway:</strong> {postGameSummary.takeaway}
                        </div>

                        {postGameSummary.highlights.length > 0 && (
                          <div className="pc-summary-section">
                            <div className="pc-micro-label good">
                              <CheckCircle2 size={13} /> WHAT YOU DID WELL
                            </div>
                            <div className="pc-summary-list">
                              {postGameSummary.highlights.map(({ snap, idx }) => (
                                <button
                                  key={idx}
                                  type="button"
                                  className="pc-summary-item good"
                                  onClick={() => {
                                    setViewIdx(idx);
                                    setHintUci(null);
                                  }}
                                >
                                  <div className="pc-si-top">
                                    <span className="pc-si-move">
                                      {Math.ceil(idx / 2)}
                                      {playerColor === 'w' ? '.' : '...'} {snap.san}
                                    </span>
                                    <span className="pc-si-tag good">
                                      {snap.classification === 'best' ? 'Best Move' : 'Strong'}
                                    </span>
                                  </div>
                                  <p className="pc-si-reason">
                                    {snap.reason || 'Kept the initiative and improved your position.'}
                                  </p>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {postGameSummary.errors.length > 0 ? (
                          <div className="pc-summary-section">
                            <div className="pc-micro-label warn">
                              <XCircle size={13} /> WHERE YOU WENT WRONG &amp; WHAT WAS BETTER
                            </div>
                            <div className="pc-summary-list">
                              {postGameSummary.errors.map(({ snap, idx }) => (
                                <button
                                  key={idx}
                                  type="button"
                                  className="pc-summary-item warn"
                                  onClick={() => {
                                    setViewIdx(idx);
                                    setHintUci(snap.bestMoveUci || null);
                                  }}
                                >
                                  <div className="pc-si-top">
                                    <span className="pc-si-move">
                                      {Math.ceil(idx / 2)}
                                      {playerColor === 'w' ? '.' : '...'} {snap.san}
                                    </span>
                                    <span className="pc-si-tag warn">
                                      {snap.classification}
                                      {snap.bestMoveSan ? ` · Better: ${snap.bestMoveSan}` : ''}
                                    </span>
                                  </div>
                                  <p className="pc-si-reason">
                                    {snap.reason ||
                                      (snap.bestMoveSan
                                        ? `${snap.bestMoveSan} was stronger here.`
                                        : 'Missed a stronger continuation.')}
                                  </p>
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          postGameSummary.totalMoves > 0 && (
                            <div className="pc-summary-section">
                              <div className="pc-micro-label good">
                                <CheckCircle2 size={13} /> ZERO MAJOR MISTAKES
                              </div>
                              <p className="pc-si-reason">
                                You didn’t make any notable inaccuracies or blunders in this game!
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <>
                    {playerAssessment && (
                      <div className="assessment-line">{playerAssessment}</div>
                    )}

                    <div className="pc-narrative-block">
                      <p className="pc-coach-speech">{coachPlayText}</p>
                    </div>

                    {coachPlanSteps.length > 0 && (
                      <div className="pc-plan-block">
                        <div className="pc-micro-label" style={{ marginBottom: '6px' }}>
                          COACH’S PLAN
                        </div>
                        <div className="coach-plan-list">
                          {coachPlanSteps.map((step, idx) => (
                            <div key={idx} className="coach-plan-row">
                              <span className="plan-san">{step.san}</span>
                              <span className="plan-reason">{step.reason}</span>
                            </div>
                          ))}
                        </div>
                        <div className="plan-action-pills">
                          <button
                            type="button"
                            className={`pc-pill-btn ${showPlanArrows ? 'active' : ''}`}
                            onClick={() => setShowPlanArrows((v) => !v)}
                          >
                            <Eye size={12} /> Show my plan on the board
                          </button>
                          <button
                            type="button"
                            className="pc-pill-btn"
                            disabled={phase !== 'playing' || coachThinking}
                            onClick={handleHowCanIStopIt}
                          >
                            <Shield size={12} /> How can I stop it?
                          </button>
                          <button
                            type="button"
                            className="pc-pill-btn"
                            onClick={() =>
                              setCoachDecisionNote(
                                `Evaluated to depth ${latestSnap.evalAfter.depth} (${formatEvalLabel(
                                  latestSnap.evalAfter
                                )}). This line keeps the most active squares and threats.`
                              )
                            }
                          >
                            <HelpCircle size={12} /> How did you decide?
                          </button>
                        </div>
                      </div>
                    )}

                    {coachDecisionNote && (
                      <div className="takeaway-box">{coachDecisionNote}</div>
                    )}
                      </>
                    )}
                  </div>
                )}

                {/* TAB 2: MOVES */}
                {activeTab === 'moves' && (
                  <div className="movelist-container">
                    <div className="movelist-scroll">
                      {movePairs.map((pair) => (
                        <div key={pair.num} className="move-pair-row">
                          <span className="move-num">{pair.num}.</span>
                          <button
                            type="button"
                            className={`move-cell ${viewIdx === pair.wIdx ? 'active' : ''}`}
                            onClick={() => pair.wIdx && setViewIdx(pair.wIdx)}
                          >
                            {pair.white || ''}
                          </button>
                          <button
                            type="button"
                            className={`move-cell ${viewIdx === pair.bIdx ? 'active' : ''}`}
                            onClick={() => pair.bIdx && setViewIdx(pair.bIdx)}
                          >
                            {pair.black || ''}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 3: OPENING */}
                {activeTab === 'opening' && (
                  <div className="sw-card">
                    <div className="sw-title">
                      <BookOpen size={15} /> {openingInfo.eco} · {openingInfo.openingName}
                    </div>
                    <p>
                      {openingInfo.bookPlies > 0
                        ? `You followed ${openingInfo.bookPlies} plies of established theory in the ${openingInfo.openingName}.`
                        : 'Play a few moves to identify the opening system.'}
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Bottom Controls */}
            <div className="lesson-controls-grid" style={{ marginTop: 'auto' }}>
              <button
                type="button"
                className="btn-secondary"
                disabled={snapshots.length <= 1 || coachThinking}
                onClick={handleTakeBack}
              >
                <Undo2 size={14} /> Take back
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={phase !== 'playing'}
                onClick={() => {
                  setPhase('ended');
                  setActiveTab('plans');
                  setGameResultText('You resigned.');
                  setCoachPlayText('Game over—check your Post-Game Coach Summary!');
                }}
              >
                <Flag size={14} /> Resign
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setPhase('setup');
                  setInterceptedMove(null);
                  setShowPlanArrows(false);
                }}
              >
                <RotateCcw size={14} /> New game
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
