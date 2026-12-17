import { Chess } from 'chess.js';
import type {
  AnalyzedMove,
  EngineEval,
  GameReviewResult,
  MoveClassification,
} from '../types/chess';
import { StockfishEngine } from './stockfishWorker';
import { detectOpeningFromMoves } from './openingBook';
import { generateCoachExplanation } from './coachReasoner';

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

export function evalToWinProb(evalObj: EngineEval, perspective: 'w' | 'b'): number {
  if (evalObj.mate !== null) {
    if (perspective === 'w') {
      return evalObj.mate > 0 ? 100 : 0;
    }
    return evalObj.mate < 0 ? 100 : 0;
  }

  const cp = evalObj.cp ?? 0;
  const perspCp = perspective === 'w' ? cp : -cp;
  const winProb = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * perspCp)) - 1);
  return Math.min(100, Math.max(0, winProb));
}

export function formatEvalLabel(evalObj: EngineEval): string {
  if (evalObj.mate !== null) {
    const absM = Math.abs(evalObj.mate);
    return evalObj.mate > 0 ? `M${absM}` : `-M${absM}`;
  }
  const cp = (evalObj.cp ?? 0) / 100;
  const sign = cp > 0 ? '+' : '';
  return `${sign}${cp.toFixed(1)}`;
}

function getMaterialBalance(chess: Chess, perspective: 'w' | 'b'): number {
  const board = chess.board();
  let whiteMat = 0;
  let blackMat = 0;
  for (const row of board) {
    for (const sq of row) {
      if (!sq) continue;
      const val = PIECE_VALUES[sq.type] ?? 0;
      if (sq.color === 'w') whiteMat += val;
      else blackMat += val;
    }
  }
  return perspective === 'w' ? whiteMat - blackMat : blackMat - whiteMat;
}

function getTotalNonKingMaterial(chess: Chess): number {
  const board = chess.board();
  let total = 0;
  for (const row of board) {
    for (const sq of row) {
      if (!sq || sq.type === 'k') continue;
      total += PIECE_VALUES[sq.type] ?? 0;
    }
  }
  return total;
}

export function uciToSanLine(fen: string, uciMoves: string[], maxMoves = 5): string[] {
  const temp = new Chess(fen);
  const sanList: string[] = [];
  for (let i = 0; i < Math.min(uciMoves.length, maxMoves); i++) {
    const uci = uciMoves[i];
    if (!uci || uci.length < 4) break;
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? uci[4] : undefined;
    try {
      const m = temp.move({ from, to, promotion });
      if (!m) break;
      sanList.push(m.san);
    } catch {
      break;
    }
  }
  return sanList;
}

function computeMoveAccuracy(winProbLoss: number): number {
  if (winProbLoss <= 0) return 100;
  const acc = 103.1668 * Math.exp(-0.04354 * winProbLoss) - 3.1669;
  return Math.min(100, Math.max(0, acc));
}

function estimateGameElo(
  accuracy: number,
  playerRating?: number,
  opponentRating?: number,
  resultScore?: 1 | 0.5 | 0
): number {
  // Chess.com's Estimated Game Rating is anchored to the player's/opponent's rating,
  // expected accuracy at that rating level, and the game outcome.
  if (!playerRating && !opponentRating) {
    // Unrated / PGN without Elo: map accuracy directly to rating band
    const purePerf = Math.round(300 + Math.pow(accuracy / 100, 1.35) * 2300);
    return Math.max(100, Math.min(3200, purePerf));
  }

  const base =
    playerRating && opponentRating
      ? Math.round((playerRating + opponentRating) / 2)
      : (playerRating || opponentRating || 1200);

  // Expected accuracy scales with rating (~62% at 600, ~70% at 1200, ~78% at 1800, ~86% at 2400)
  const expectedAcc = 54 + (Math.min(2800, Math.max(200, base)) / 2800) * 32;
  const accDelta = (accuracy - expectedAcc) * 26;
  const resultBonus = resultScore === 1 ? 100 : resultScore === 0 ? -100 : 0;

  return Math.max(100, Math.min(3200, Math.round(base + accDelta + resultBonus)));
}

function emptyCounts(): Record<MoveClassification, number> {
  return {
    book: 0,
    brilliant: 0,
    great: 0,
    best: 0,
    excellent: 0,
    good: 0,
    inaccuracy: 0,
    mistake: 0,
    miss: 0,
    blunder: 0,
  };
}

export async function analyzeGame(
  pgn: string,
  engine: StockfishEngine,
  depth: number,
  options: {
    whiteRating?: number;
    blackRating?: number;
    onProgress?: (completed: number, total: number) => void;
    signal?: AbortSignal;
  } = {}
): Promise<GameReviewResult> {
  const chess = new Chess();
  chess.loadPgn(pgn);

  const headers = chess.header();
  const verboseMoves = chess.history({ verbose: true });
  const sanMoves = verboseMoves.map((m) => m.san);

  const { bookPlies, openingName, eco } = detectOpeningFromMoves(sanMoves, headers);

  // Build FEN list from start to end
  const replay = new Chess();
  const fens: string[] = [replay.fen()];
  const totalMaterials: number[] = [getTotalNonKingMaterial(replay)];
  const materialDiffsWhite: number[] = [getMaterialBalance(replay, 'w')];

  for (const m of verboseMoves) {
    replay.move(m);
    fens.push(replay.fen());
    totalMaterials.push(getTotalNonKingMaterial(replay));
    materialDiffsWhite.push(getMaterialBalance(replay, 'w'));
  }

  const totalPositions = fens.length;
  const evals: EngineEval[] = [];

  engine.newGame();

  for (let i = 0; i < totalPositions; i++) {
    if (options.signal?.aborted) {
      throw new Error('Analysis aborted');
    }

    // Check if position is already checkmate or stalemate
    const posChess = new Chess(fens[i]);
    if (posChess.isCheckmate()) {
      const loser = posChess.turn();
      evals.push({
        cp: null,
        mate: loser === 'w' ? -1 : 1,
        bestMove: '',
        pv: [],
        depth,
      });
    } else if (posChess.isDraw() || posChess.isStalemate()) {
      evals.push({
        cp: 0,
        mate: null,
        bestMove: '',
        pv: [],
        depth,
      });
    } else {
      const ev = await engine.evaluate(fens[i], depth);
      evals.push(ev);
    }

    options.onProgress?.(i + 1, totalPositions);
  }

  const analyzedMoves: AnalyzedMove[] = [];
  const counts = {
    w: emptyCounts(),
    b: emptyCounts(),
  };

  let prevOpponentLoss = 0;

  for (let i = 0; i < verboseMoves.length; i++) {
    const move = verboseMoves[i];
    const ply = i + 1;
    const color = move.color;
    const uci = `${move.from}${move.to}${move.promotion || ''}`;
    const evalBefore = evals[i];
    const evalAfter = evals[i + 1];

    const winProbBefore = evalToWinProb(evalBefore, color);
    const winProbAfter = evalToWinProb(evalAfter, color);
    const winProbLoss = Math.max(0, winProbBefore - winProbAfter);

    const materialBefore =
      color === 'w' ? materialDiffsWhite[i] : -materialDiffsWhite[i];
    const materialAfter =
      color === 'w' ? materialDiffsWhite[i + 1] : -materialDiffsWhite[i + 1];

    const bestLineSan = uciToSanLine(fens[i], evalBefore.pv, 5);
    const bestMoveSan =
      bestLineSan[0] ||
      (evalBefore.bestMove ? uciToSanLine(fens[i], [evalBefore.bestMove], 1)[0] : '') ||
      move.san;

    // Second best move gap (for Great move detection)
    let secondBestGap = 0;
    if (
      evalBefore.secondBestMove &&
      (evalBefore.secondBestCp !== null && evalBefore.secondBestCp !== undefined ||
        evalBefore.secondBestMate !== null && evalBefore.secondBestMate !== undefined)
    ) {
      const secondEval: EngineEval = {
        cp: evalBefore.secondBestCp ?? null,
        mate: evalBefore.secondBestMate ?? null,
        bestMove: evalBefore.secondBestMove,
        pv: [],
        depth: evalBefore.depth,
      };
      const secondWinProb = evalToWinProb(secondEval, color);
      secondBestGap = Math.max(0, winProbBefore - secondWinProb);
    }

    // Classification logic (aligned with Chess.com Expected Points Model V2)
    let classification: MoveClassification;
    const isBook = ply <= bookPlies;
    const playedBest = uci === evalBefore.bestMove;
    const isSacrifice = materialAfter <= materialBefore - 100;

    const walkedIntoMate =
      evalAfter.mate !== null &&
      ((color === 'w' && evalAfter.mate < 0) || (color === 'b' && evalAfter.mate > 0)) &&
      !(
        evalBefore.mate !== null &&
        ((color === 'w' && evalBefore.mate < 0) || (color === 'b' && evalBefore.mate > 0))
      );

    if (isBook) {
      classification = 'book';
    } else if (
      isSacrifice &&
      winProbLoss <= 2.5 &&
      winProbAfter >= 35 &&
      winProbBefore < 94
    ) {
      classification = 'brilliant';
    } else if (
      (playedBest || winProbLoss <= 0.5) &&
      secondBestGap >= 12 &&
      winProbAfter >= 25 &&
      winProbBefore < 94
    ) {
      classification = 'great';
    } else if (playedBest || winProbLoss <= 0.05) {
      classification = 'best';
    } else if (winProbLoss <= 2.0) {
      classification = 'excellent';
    } else if (winProbLoss <= 5.0) {
      classification = 'good';
    } else if (prevOpponentLoss >= 10 && winProbBefore >= 55 && winProbLoss >= 10 && winProbLoss <= 20) {
      classification = 'miss';
    } else if (winProbLoss <= 10.0 && !walkedIntoMate) {
      classification = 'inaccuracy';
    } else if (winProbLoss <= 20.0 && !walkedIntoMate) {
      classification = 'mistake';
    } else {
      classification = 'blunder';
    }

    const accuracy = isBook ? 100 : computeMoveAccuracy(winProbLoss);
    const explanation = generateCoachExplanation({
      classification,
      san: move.san,
      from: move.from,
      to: move.to,
      piece: move.piece,
      captured: move.captured,
      ply,
      color,
      fenBefore: fens[i],
      fenAfter: fens[i + 1],
      bestMoveSan,
      evalBefore,
      evalAfter,
      winProbBefore,
      winProbAfter,
      winProbLoss,
    });

    counts[color][classification]++;
    prevOpponentLoss = winProbLoss;

    analyzedMoves.push({
      ply,
      moveNumber: Math.ceil(ply / 2),
      color,
      san: move.san,
      uci,
      from: move.from,
      to: move.to,
      fenBefore: fens[i],
      fenAfter: fens[i + 1],
      evalBefore,
      evalAfter,
      winProbBefore,
      winProbAfter,
      winProbLoss,
      classification,
      accuracy,
      explanation,
      bestMoveSan,
      bestLineSan,
      materialBefore,
      materialAfter,
    });
  }

  // Compute volatility-weighted + harmonic mean blend for White and Black
  const calcPlayerAccuracy = (side: 'w' | 'b', subset?: AnalyzedMove[]) => {
    const list = (subset ?? analyzedMoves).filter((m) => m.color === side);
    if (list.length === 0) return subset ? null : 100;

    let weightedSum = 0;
    let totalWeight = 0;
    let harmonicSum = 0;
    for (const m of list) {
      const criticality =
        m.classification === 'book'
          ? 0.5
          : m.winProbBefore >= 15 && m.winProbBefore <= 85
          ? 1.35
          : 0.85;
      weightedSum += m.accuracy * criticality;
      totalWeight += criticality;
      harmonicSum += 1 / Math.max(10, m.accuracy);
    }
    const weightedMean = weightedSum / totalWeight;
    const harmonicMean = list.length / harmonicSum;
    const blended = 0.65 * weightedMean + 0.35 * harmonicMean;
    return Number(Math.min(100, Math.max(0, blended)).toFixed(1));
  };

  const whiteAccuracy = calcPlayerAccuracy('w') ?? 100;
  const blackAccuracy = calcPlayerAccuracy('b') ?? 100;

  const pgnResult = headers.Result;
  const whiteResultScore: 1 | 0.5 | 0 | undefined =
    pgnResult === '1-0' ? 1 : pgnResult === '0-1' ? 0 : pgnResult === '1/2-1/2' ? 0.5 : undefined;
  const blackResultScore: 1 | 0.5 | 0 | undefined =
    pgnResult === '0-1' ? 1 : pgnResult === '1-0' ? 0 : pgnResult === '1/2-1/2' ? 0.5 : undefined;

  // Phase accuracy
  const openingMoves = analyzedMoves.filter((m) => m.ply <= Math.max(bookPlies, 16));
  const endgameMoves = analyzedMoves.filter(
    (m) => m.ply > Math.max(bookPlies, 16) && totalMaterials[m.ply] <= 2600
  );
  const middlegameMoves = analyzedMoves.filter(
    (m) => m.ply > Math.max(bookPlies, 16) && totalMaterials[m.ply] > 2600
  );

  return {
    whiteAccuracy,
    blackAccuracy,
    whiteEstimatedElo: estimateGameElo(
      whiteAccuracy,
      options.whiteRating,
      options.blackRating,
      whiteResultScore
    ),
    blackEstimatedElo: estimateGameElo(
      blackAccuracy,
      options.blackRating,
      options.whiteRating,
      blackResultScore
    ),
    openingName,
    eco,
    moves: analyzedMoves,
    startEval: evals[0],
    counts,
    phaseAccuracy: {
      opening: {
        w: calcPlayerAccuracy('w', openingMoves),
        b: calcPlayerAccuracy('b', openingMoves),
      },
      middlegame: {
        w: calcPlayerAccuracy('w', middlegameMoves),
        b: calcPlayerAccuracy('b', middlegameMoves),
      },
      endgame: {
        w: calcPlayerAccuracy('w', endgameMoves),
        b: calcPlayerAccuracy('b', endgameMoves),
      },
    },
  };
}
