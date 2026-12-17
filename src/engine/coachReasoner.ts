import { Chess, type Square } from 'chess.js';
import type { EngineEval, MoveClassification } from '../types/chess';

const PIECE_NAMES: Record<string, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

function getMaterialFor(chess: Chess, color: 'w' | 'b'): number {
  let own = 0;
  let opp = 0;
  for (const row of chess.board()) {
    for (const sq of row) {
      if (!sq) continue;
      const val = PIECE_VALUES[sq.type] ?? 0;
      if (sq.color === color) own += val;
      else opp += val;
    }
  }
  return own - opp;
}

function materialWord(cpDelta: number): string {
  const abs = Math.abs(cpDelta);
  if (abs >= 800) return 'a queen';
  if (abs >= 450) return 'a rook';
  if (abs >= 280) return 'a minor piece';
  if (abs >= 180) return 'the exchange or multiple pawns';
  return 'a pawn';
}

function simulateLine(
  fen: string,
  uciLine: string[],
  perspective: 'w' | 'b',
  maxPlies = 4
): {
  sanMoves: string[];
  firstMove: { san: string; from: string; to: string; captured?: string; piece: string } | null;
  materialGain: number;
  hasPromotion: boolean;
  firstGivesCheck: boolean;
  forkTargets: number;
} {
  const chess = new Chess(fen);
  const startMat = getMaterialFor(chess, perspective);
  const sanMoves: string[] = [];
  let firstMove: {
    san: string;
    from: string;
    to: string;
    captured?: string;
    piece: string;
  } | null = null;
  let hasPromotion = false;
  let firstGivesCheck = false;
  let forkTargets = 0;

  for (let i = 0; i < Math.min(uciLine.length, maxPlies); i++) {
    const uci = uciLine[i];
    if (!uci || uci.length < 4) break;
    try {
      const m = chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined,
      });
      if (!m) break;
      sanMoves.push(m.san);
      if (m.promotion) hasPromotion = true;

      if (i === 0) {
        firstMove = {
          san: m.san,
          from: m.from,
          to: m.to,
          captured: m.captured,
          piece: m.piece,
        };
        firstGivesCheck = chess.inCheck();

        // Check if the moved piece now attacks >= 2 opponent non-pawn pieces (or undefended pieces)
        const oppColor = perspective === 'w' ? 'b' : 'w';
        const movedVal = PIECE_VALUES[m.piece] ?? 0;
        let targets = 0;
        for (const row of chess.board()) {
          for (const sq of row) {
            if (!sq || sq.color !== oppColor) continue;
            const targetVal = PIECE_VALUES[sq.type] ?? 0;
            if (sq.type === 'k' || targetVal > movedVal || targetVal >= 300) {
              if (chess.isAttacked(sq.square as Square, perspective)) {
                targets++;
              }
            }
          }
        }
        forkTargets = targets;
      }
    } catch {
      break;
    }
  }

  const endMat = getMaterialFor(chess, perspective);
  return {
    sanMoves,
    firstMove,
    materialGain: endMat - startMat,
    hasPromotion,
    firstGivesCheck,
    forkTargets,
  };
}

export function generateCoachExplanation(params: {
  classification: MoveClassification;
  san: string;
  from: string;
  to: string;
  piece: string;
  captured?: string;
  ply: number;
  color: 'w' | 'b';
  fenBefore: string;
  fenAfter: string;
  bestMoveSan: string;
  evalBefore: EngineEval;
  evalAfter: EngineEval;
  winProbBefore: number;
  winProbAfter: number;
  winProbLoss: number;
}): string {
  const {
    classification,
    san,
    from,
    to,
    piece,
    captured,
    ply,
    color,
    fenBefore,
    fenAfter,
    bestMoveSan,
    evalBefore,
    evalAfter,
    winProbLoss,
  } = params;

  const oppColor: 'w' | 'b' = color === 'w' ? 'b' : 'w';

  const oppMateAfter =
    evalAfter.mate !== null &&
    ((color === 'w' && evalAfter.mate < 0) || (color === 'b' && evalAfter.mate > 0));
  const selfMateAfter =
    evalAfter.mate !== null &&
    ((color === 'w' && evalAfter.mate > 0) || (color === 'b' && evalAfter.mate < 0));
  const missedMateBefore =
    evalBefore.mate !== null &&
    ((color === 'w' && evalBefore.mate > 0) || (color === 'b' && evalBefore.mate < 0));

  // Simulate opponent's refutation (from fenAfter) and player's best line (from fenBefore)
  const refutation = simulateLine(fenAfter, evalAfter.pv, oppColor, 4);
  const bestLine = simulateLine(fenBefore, evalBefore.pv, color, 4);

  // Check if the piece we just moved is immediately hanging/captured in refutation
  const movedPieceCaptured =
    refutation.firstMove && refutation.firstMove.to === to;

  const pick = <T,>(options: T[]): T => options[ply % options.length];

  if (classification === 'book') {
    return pick([
      `Theory move—${san} follows well-known opening lines.`,
      `Right out of the opening book with ${san}.`,
      `Standard theory: ${san} keeps everything on track.`,
    ]);
  }

  if (classification === 'brilliant') {
    if (selfMateAfter) {
      return pick([
        `Pure magic! ${san} is a brilliant sacrifice forcing checkmate in ${Math.abs(evalAfter.mate!)}!`,
        `What a stunner! ${san} sacrifices material to force mate in ${Math.abs(evalAfter.mate!)}!`,
      ]);
    }
    if (bestLine.firstGivesCheck) {
      return `Brilliant sacrifice! ${san} gives up material with check to blow open the enemy king.`;
    }
    return pick([
      `Brilliant sacrifice! ${san} gives up material for a devastating attack.`,
      `Bold and brilliant—${san} sacrifices material and seizes complete control.`,
    ]);
  }

  if (classification === 'great') {
    if (captured) {
      return pick([
        `Clutch find! Capturing with ${san} was the only way to keep your edge.`,
        `Nailed it! ${san} was the single move that holds the advantage.`,
      ]);
    }
    return pick([
      `What a find! In a razor-sharp spot, ${san} was the only move that works.`,
      `Spot-on defense and precision—${san} was the lone move holding everything together.`,
    ]);
  }

  if (classification === 'best' || classification === 'excellent' || classification === 'good') {
    const reasons: string[] = [];
    if (selfMateAfter) {
      reasons.push(`forces checkmate in ${Math.abs(evalAfter.mate!)}`);
    } else if (san === 'O-O' || san === 'O-O-O') {
      reasons.push('tucks your king into safety and activates your rook');
    } else if (captured) {
      const capName = PIECE_NAMES[captured] || 'piece';
      reasons.push(`wins a ${capName} cleanly`);
    } else if (san.includes('=')) {
      reasons.push('promotes your pawn into a major piece');
    } else if (san.includes('+')) {
      reasons.push('puts the opponent in check and keeps the initiative');
    } else if (ply <= 16 && (piece === 'n' || piece === 'b') && (from[1] === '1' || from[1] === '8')) {
      reasons.push(`develops your ${PIECE_NAMES[piece]} to an active square`);
    } else if (bestLine.forkTargets >= 2) {
      reasons.push('creates a strong double attack');
    } else {
      reasons.push(
        classification === 'best'
          ? 'claims the strongest square in the position'
          : 'keeps your pieces well-coordinated'
      );
    }

    const prefix =
      classification === 'best'
        ? pick([
            `Top choice! ${san}`,
            `Clinical! ${san}`,
            `Spot on—${san}`,
            `Best move! ${san}`,
          ])
        : classification === 'excellent'
        ? pick([
            `Very sharp! ${san}`,
            `Strong play—${san}`,
            `Clean and accurate, ${san}`,
          ])
        : pick([
            `Solid move since ${san}`,
            `Steady play—${san}`,
            `Sensible choice, ${san}`,
          ]);

    const alt =
      classification !== 'best' && bestMoveSan && bestMoveSan !== san
        ? ` (${bestMoveSan} was slightly sharper.)`
        : '.';

    return `${prefix} ${reasons[0]}${alt === '.' ? '.' : alt}`;
  }

  // Bad moves: inaccuracy, mistake, miss, blunder
  const badReasons: string[] = [];

  if (oppMateAfter) {
    const refStr = refutation.firstMove ? ` starting with ${refutation.firstMove.san}` : '';
    badReasons.push(`allows forced checkmate in ${Math.abs(evalAfter.mate!)}${refStr}`);
  } else if (missedMateBefore && !selfMateAfter) {
    badReasons.push(`misses a forced checkmate starting with ${bestMoveSan}`);
  } else if (movedPieceCaptured && refutation.materialGain >= 100) {
    const movedName = PIECE_NAMES[piece] || 'piece';
    badReasons.push(
      `hangs your ${movedName} to ${refutation.firstMove!.san}`
    );
  } else if (refutation.forkTargets >= 2 && refutation.materialGain >= 100) {
    badReasons.push(
      `allows a fork with ${refutation.firstMove?.san || 'an opponent tactic'}, losing ${materialWord(refutation.materialGain)}`
    );
  } else if (refutation.hasPromotion) {
    badReasons.push(
      `allows the opponent to promote a pawn (${refutation.sanMoves.join(' ')})`
    );
  } else if (refutation.materialGain >= 100 && refutation.firstMove) {
    badReasons.push(
      `loses ${materialWord(refutation.materialGain)} after ${refutation.firstMove.san}`
    );
  } else if (bestLine.materialGain >= 100 && bestMoveSan && bestMoveSan !== san) {
    badReasons.push(
      `misses a tactic to win ${materialWord(bestLine.materialGain)} with ${bestMoveSan}`
    );
  } else if (bestLine.forkTargets >= 2 && bestMoveSan && bestMoveSan !== san) {
    badReasons.push(`misses a strong double attack with ${bestMoveSan}`);
  } else if (refutation.firstGivesCheck && refutation.firstMove) {
    badReasons.push(
      `exposes your king to a strong check (${refutation.firstMove.san})`
    );
  } else {
    badReasons.push(
      `gives up some initiative (${winProbLoss.toFixed(1)}% drop)`
    );
  }

  const leadIn =
    classification === 'blunder'
      ? pick([
          `Big blunder! ${san}`,
          `Uh oh—${san}`,
          `Disaster strikes: ${san}`,
          `Costly blunder! ${san}`,
        ])
      : classification === 'miss'
      ? pick([
          `Missed chance! ${san}`,
          `Let them off the hook—${san}`,
          `You had a winning shot! ${san}`,
        ])
      : classification === 'mistake'
      ? pick([
          `Ouch! ${san}`,
          `Tricky slip—${san}`,
          `That hurts: ${san}`,
        ])
      : pick([
          `Slight slip—${san}`,
          `A bit imprecise: ${san}`,
          `Not the sharpest—${san}`,
        ]);

  const suggestion =
    bestMoveSan && bestMoveSan !== san && !missedMateBefore
      ? ` ${bestMoveSan} was much better.`
      : '';

  return `${leadIn} ${badReasons[0]}.${suggestion}`;
}

export function generateIntroCommentary(params: {
  result: 'win' | 'loss' | 'draw' | 'unknown';
  playerAccuracy: number;
  openingName: string;
  blunders: number;
  brilliants: number;
}): string {
  const { result, playerAccuracy, blunders, brilliants } = params;

  if (result === 'win') {
    if (brilliants > 0) {
      return `What a brilliant victory! You even dropped a brilliant move along the way—let's relive the highlights!`;
    }
    if (playerAccuracy >= 85) {
      return `Clinical win! You controlled the board from start to finish. Step through the moves to see how you sealed the deal.`;
    }
    return `Nice victory! You fought through a sharp battle—let's check the key turning points that won you the game!`;
  }

  if (result === 'loss') {
    if (blunders >= 2) {
      return `Tough loss, but don't sweat it—every game is a lesson. Let's spot the critical moments so you crush it next time!`;
    }
    return `Hard-fought game! Let's review where the balance tipped and how you could turn it around.`;
  }

  if (result === 'draw') {
    return `A solid, hard-fought draw! Let's inspect the critical moments to see if either side missed a winning shot.`;
  }

  return `Review complete! Step through the moves using the arrow keys or click pieces on the board to explore variations.`;
}
