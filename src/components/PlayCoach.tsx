import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  AlertTriangle,
  Bot,
  ChevronLeft,
  ChevronRight,
  Flag,
  FlipVertical2,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StockfishEngine } from '../engine/stockfishWorker';
import { evalToWinProb, formatEvalLabel, uciToSanLine } from '../engine/reviewAnalyzer';
import { generateCoachExplanation } from '../engine/coachReasoner';
import type { EngineEval, MoveClassification } from '../types/chess';
import { ChessBoard, type BoardArrow, type SquareHighlight } from './ChessBoard';
import { EvalBar } from './EvalBar';
import { chessSounds } from '../utils/chessSounds';
import { speakCommentary, stopCommentary } from '../utils/coachVoice';

interface PlayCoachProps {
  voiceEnabled: boolean;
  onToggleVoice: () => void;
}

type CoachStrength = 'friendly' | 'intermediate' | 'hard' | 'master';

const STRENGTH_DEPTH: Record<CoachStrength, { depth: number; label: string; elo: string }> = {
  friendly: { depth: 3, label: 'Friendly', elo: '~1000' },
  intermediate: { depth: 6, label: 'Club', elo: '~1400' },
  hard: { depth: 10, label: 'Hard', elo: '~1800' },
  master: { depth: 14, label: 'Extra Hard', elo: '~2200' },
};

interface GameSnapshot {
  fen: string;
  lastMove: { from: string; to: string } | null;
  san: string | null;
  evalAfter: EngineEval;
  classification: MoveClassification | null;
}

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const INITIAL_EVAL: EngineEval = {
  cp: 20,
  mate: null,
  bestMove: 'e2e4',
  pv: ['e2e4'],
  depth: 8,
};

export const PlayCoach: React.FC<PlayCoachProps> = ({
  voiceEnabled,
  onToggleVoice,
}) => {
  // Setup state
  const [phase, setPhase] = useState<'setup' | 'playing' | 'ended'>('setup');
  const [colorChoice, setColorChoice] = useState<'w' | 'b' | 'random'>('w');
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [boardOrientation, setBoardOrientation] = useState<'w' | 'b'>('w');
  const [strength, setStrength] = useState<CoachStrength>('intermediate');
  const [interceptBlunders, setInterceptBlunders] = useState(true);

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
  const [coachMessage, setCoachMessage] = useState(
    'Pick your color and strength, then start your coaching game!'
  );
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
      stopCommentary();
    };
  }, []);

  useEffect(() => {
    if (phase !== 'setup' && voiceEnabled && coachMessage) {
      speakCommentary(coachMessage);
    } else if (!voiceEnabled) {
      stopCommentary();
    }
  }, [phase, voiceEnabled, coachMessage]);

  const latestSnap = snapshots[snapshots.length - 1];
  const activeSnap = snapshots[viewIdx] ?? latestSnap;
  const isAtLatest = viewIdx === snapshots.length - 1;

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
      const chess = new Chess(currentFen);
      const over = checkGameOver(chess);
      if (over) {
        setPhase('ended');
        setGameResultText(over);
        setCoachMessage(over);
        return;
      }

      setCoachThinking(true);
      setCoachMessage('Coach is thinking...');

      try {
        const cfg = STRENGTH_DEPTH[str];
        const ev = await engineRef.current.evaluate(currentFen, cfg.depth);
        let uci = ev.bestMove;

        // Add slight human-like variety at Friendly/Club levels
        if (str === 'friendly' && ev.secondBestMove && Math.random() < 0.32) {
          uci = ev.secondBestMove;
        } else if (str === 'intermediate' && ev.secondBestMove && Math.random() < 0.14) {
          uci = ev.secondBestMove;
        }

        if (!uci || uci.length < 4) {
          const legal = chess.moves({ verbose: true });
          if (legal.length === 0) return;
          const pick = legal[0];
          uci = `${pick.from}${pick.to}${pick.promotion || ''}`;
        }

        const m = chess.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci[4] : undefined,
        });
        if (!m) return;

        chessSounds.playFromSan(m.san);
        const nextFen = chess.fen();
        const evAfter = await engineRef.current.evaluate(nextFen, Math.min(8, cfg.depth + 2));

        const nextSnap: GameSnapshot = {
          fen: nextFen,
          lastMove: { from: m.from, to: m.to },
          san: m.san,
          evalAfter: evAfter,
          classification: null,
        };

        setSnapshots((prev) => {
          const updated = [...prev, nextSnap];
          setViewIdx(updated.length - 1);
          return updated;
        });
        setCoachArrow({ from: m.from, to: m.to, color: 'blue' });

        const overAfter = checkGameOver(chess);
        if (overAfter) {
          setPhase('ended');
          setGameResultText(overAfter);
          setCoachMessage(`I played ${m.san}. ${overAfter}`);
        } else {
          const ideas: string[] = [];
          if (m.captured) ideas.push(`capturing your ${m.captured === 'p' ? 'pawn' : 'piece'}`);
          else if (m.san === 'O-O' || m.san === 'O-O-O') ideas.push('getting my king safe');
          else if (m.san.includes('+')) ideas.push('giving check');
          else ideas.push('improving my piece activity');

          setCoachMessage(
            `I played ${m.san}, ${ideas[0]}. Your move as ${
              pColor === 'w' ? 'White' : 'Black'
            }!`
          );
        }
      } catch {
        setCoachMessage('Your move!');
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
    setGameResultText(null);
    setPhase('playing');

    if (resolvedColor === 'b') {
      setCoachMessage('You are Black. Coach makes the first move!');
      makeCoachMove(INITIAL_FEN, 'b', strength);
    } else {
      setCoachMessage(
        'Game on! You are White. Make your opening move on the board.'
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

      const nextFen = chess.fen();
      const evalBefore = latestSnap.evalAfter;

      // Evaluate player's move quickly for blunder interception
      setCoachThinking(true);
      try {
        const evalAfter = engineRef.current
          ? await engineRef.current.evaluate(nextFen, 8)
          : evalBefore;

        const winBefore = evalToWinProb(evalBefore, playerColor);
        const winAfter = evalToWinProb(evalAfter, playerColor);
        const winLoss = Math.max(0, winBefore - winAfter);

        const isBlunder = winLoss >= 14;
        const classification: MoveClassification = isBlunder
          ? 'blunder'
          : winLoss >= 7
          ? 'mistake'
          : move.from + move.to + (move.promotion || '') === evalBefore.bestMove
          ? 'best'
          : 'good';

        const playerSnap: GameSnapshot = {
          fen: nextFen,
          lastMove: { from: move.from, to: move.to },
          san: move.san,
          evalAfter,
          classification,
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
          setCoachMessage(`You played ${move.san}. ${over}`);
          setCoachThinking(false);
          return;
        }

        // Socratic Blunder Interception!
        if (interceptBlunders && isBlunder) {
          const bestLine = uciToSanLine(currentFen, [evalBefore.bestMove], 1);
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
            bestMoveSan: bestLine[0] || '',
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
            bestMoveSan: bestLine[0] || '',
            bestMoveUci: evalBefore.bestMove || '',
            explanation,
            showRefutation: false,
          });
          setCoachMessage(
            `Hold on! Look closely at ${move.san}. Why is this risky? Try taking it back, or ask me what I can play!`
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

  // Blunder recovery actions
  const handleTakeBack = () => {
    if (snapshots.length <= 1 || coachThinking) return;
    if (interceptedMove) {
      // Revert just the intercepted move
      setSnapshots((prev) => prev.slice(0, -1));
      setViewIdx(snapshots.length - 2);
      setInterceptedMove(null);
      setHintUci(null);
      setCoachArrow(null);
      setCoachMessage('Move taken back! Find a stronger continuation.');
      return;
    }
    // Normal take back: revert both Coach + Player move
    const removeCount = snapshots.length >= 3 ? 2 : 1;
    setSnapshots((prev) => prev.slice(0, -removeCount));
    setViewIdx(Math.max(0, snapshots.length - 1 - removeCount));
    setCoachArrow(null);
    setHintUci(null);
    setCoachMessage('Taken back! Your turn.');
  };

  const handleContinueAfterBlunder = async () => {
    if (!interceptedMove) return;
    const fen = interceptedMove.fenAfter;
    setInterceptedMove(null);
    setHintUci(null);
    setCoachArrow(null);
    await makeCoachMove(fen, playerColor, strength);
  };

  // Socratic Coach Helper Pills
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
        setCoachMessage(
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
      setCoachMessage('Good news—none of your major or minor pieces are under direct attack right now.');
    } else {
      setCoachMessage(
        `Watch out! Your piece(s) on ${attacked.map((a) => a.square).join(', ')} are under attack (highlighted in red).`
      );
    }
  };

  const handleWhosBetter = () => {
    const wp = evalToWinProb(latestSnap.evalAfter, playerColor);
    const label = formatEvalLabel(latestSnap.evalAfter);
    if (wp >= 62) {
      setCoachMessage(`You are clearly better (${label})! Keep your pieces active and stay alert.`);
    } else if (wp <= 38) {
      setCoachMessage(`Coach has the edge (${label}). Look for active defense and counterplay!`);
    } else {
      setCoachMessage(`The position is roughly equal (${label}). Fight for key squares!`);
    }
  };

  const arrows: BoardArrow[] = [];
  if (coachArrow) arrows.push(coachArrow);
  if (interceptedMove?.showRefutation && interceptedMove.refutationUci.length >= 4) {
    arrows.push({
      from: interceptedMove.refutationUci.slice(0, 2),
      to: interceptedMove.refutationUci.slice(2, 4),
      color: 'amber',
    });
  }

  return (
    <main className="studio-workspace">
      {/* Left Column: Board + EvalBar + Transport */}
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
              !interceptedMove &&
              isAtLatest
            }
            onUserMove={handlePlayerMove}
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

      {/* Right Column: Setup OR Active Socratic Coaching */}
      <section className="review-panel">
        <div className="opening-banner">
          <Bot size={16} className="opening-icon" />
          <span className="opening-name">Play Your Coach</span>
          <button
            type="button"
            className={`btn-icon ${voiceEnabled ? 'active-icon' : ''}`}
            style={{ marginLeft: 'auto' }}
            onClick={onToggleVoice}
            title={voiceEnabled ? 'Mute voice' : 'Read coach commentary'}
          >
            {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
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

            <label className="sw-card clickable" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={interceptBlunders}
                onChange={(e) => setInterceptBlunders(e.target.checked)}
              />
              <span style={{ fontSize: '13.5px', fontWeight: 600 }}>
                Stop me when I make a mistake and help me fix it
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
          <div className="review-tab-content">
            {/* Coach Commentary Card */}
            <div
              className="coach-card"
              style={{
                borderLeft: `4px solid ${
                  interceptedMove ? '#ef5350' : phase === 'ended' ? '#81b64c' : '#5dade2'
                }`,
              }}
            >
              <div className="coach-header">
                <div className="coach-avatar">
                  {interceptedMove ? (
                    <AlertTriangle size={20} color="#ef5350" />
                  ) : (
                    <span className="coach-symbol">♞</span>
                  )}
                </div>
                <div className="coach-title-group">
                  <span className="coach-name">
                    {interceptedMove
                      ? 'Wait — Check That Move!'
                      : phase === 'ended'
                      ? 'Game Complete'
                      : 'Live Coach'}
                  </span>
                  <span className="coach-sub">
                    {gameResultText || `${STRENGTH_DEPTH[strength].label} Coach`}
                  </span>
                </div>
              </div>
              <div className="coach-bubble">
                <p>{coachMessage}</p>
              </div>
            </div>

            {/* Blunder Interception Recovery Panel */}
            {interceptedMove ? (
              <div className="sw-card" style={{ borderColor: '#ef5350' }}>
                <div className="sw-title">
                  <ShieldAlert size={16} color="#ef5350" />
                  What would you like to do?
                </div>
                <div className="lesson-controls-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setInterceptedMove((prev) =>
                        prev ? { ...prev, showRefutation: true } : null
                      );
                      setCoachMessage(interceptedMove.explanation);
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
                        setCoachMessage(
                          `${interceptedMove.bestMoveSan} was much better (shown in green). Take back your move to play it!`
                        );
                      }
                    }}
                  >
                    <Lightbulb size={14} /> Show better move
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleTakeBack}
                  >
                    <Undo2 size={14} /> Take it back
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleContinueAfterBlunder}
                  >
                    <Play size={14} /> Play on anyway
                  </button>
                </div>
              </div>
            ) : (
              /* Ask Your Coach Socratic Pills */
              <div className="sw-card">
                <div className="sw-title">
                  <Sparkles size={15} /> Ask your coach
                </div>
                <div className="depth-pills" style={{ flexWrap: 'wrap', gap: '6px' }}>
                  <button
                    type="button"
                    className="dir-pill"
                    disabled={phase !== 'playing' || coachThinking}
                    onClick={handleGiveHint}
                  >
                    Give me a hint
                  </button>
                  <button
                    type="button"
                    className="dir-pill"
                    disabled={phase !== 'playing'}
                    onClick={handleWhatsInDanger}
                  >
                    What’s in danger?
                  </button>
                  <button
                    type="button"
                    className="dir-pill"
                    onClick={handleWhosBetter}
                  >
                    Who’s better?
                  </button>
                </div>
              </div>
            )}

            {/* Move History Pills */}
            <div className="lesson-steps-list" style={{ maxHeight: '180px' }}>
              <div className="lesson-steps-title">Game Moves</div>
              <div className="your-line-pills" style={{ flexWrap: 'wrap' }}>
                {snapshots.slice(1).map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`line-move-pill ${viewIdx === idx + 1 ? 'active' : ''}`}
                    onClick={() => setViewIdx(idx + 1)}
                  >
                    {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}.` : ''}
                    {s.san}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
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
                  setGameResultText('You resigned. Better luck next game!');
                  setCoachMessage('Game over—review the moves or start a new game!');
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
