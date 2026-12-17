export type MoveClassification =
  | 'book'
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder';

export interface EngineEval {
  /** Centipawns from White's perspective (positive = White advantage) */
  cp: number | null;
  /** Mate in N moves from White's perspective (positive = White mates, negative = Black mates) */
  mate: number | null;
  /** Best move in UCI format (e.g., "e2e4") */
  bestMove: string;
  /** Principal variation in UCI moves */
  pv: string[];
  /** Search depth reached */
  depth: number;
  /** Second best move eval (from MultiPV 2) */
  secondBestCp?: number | null;
  secondBestMate?: number | null;
  secondBestMove?: string;
}

export interface AnalyzedMove {
  ply: number;
  moveNumber: number;
  color: 'w' | 'b';
  san: string;
  uci: string;
  from: string;
  to: string;
  fenBefore: string;
  fenAfter: string;
  evalBefore: EngineEval;
  evalAfter: EngineEval;
  /** Win probability (0-100) for the moving player BEFORE the move */
  winProbBefore: number;
  /** Win probability (0-100) for the moving player AFTER the move */
  winProbAfter: number;
  /** Win probability lost by this move (>= 0) */
  winProbLoss: number;
  classification: MoveClassification;
  accuracy: number;
  explanation: string;
  bestMoveSan: string;
  bestLineSan: string[];
  /** Material difference from moving player's perspective */
  materialBefore: number;
  materialAfter: number;
}

export interface GameReviewResult {
  whiteAccuracy: number;
  blackAccuracy: number;
  whiteEstimatedElo: number;
  blackEstimatedElo: number;
  openingName: string;
  eco: string;
  moves: AnalyzedMove[];
  /** Eval at starting position (ply 0) */
  startEval: EngineEval;
  counts: {
    w: Record<MoveClassification, number>;
    b: Record<MoveClassification, number>;
  };
  phaseAccuracy: {
    opening: { w: number | null; b: number | null };
    middlegame: { w: number | null; b: number | null };
    endgame: { w: number | null; b: number | null };
  };
}

export interface ChessComProfile {
  username: string;
  name?: string;
  title?: string;
  avatar?: string;
  country?: string;
  url: string;
  followers?: number;
}

export interface ChessComStats {
  chess_rapid?: { last: { rating: number } };
  chess_blitz?: { last: { rating: number } };
  chess_bullet?: { last: { rating: number } };
  chess_daily?: { last: { rating: number } };
}

export interface ChessComPlayerSide {
  username: string;
  rating: number;
  result: string;
}

export interface ChessComGame {
  url: string;
  pgn?: string;
  time_control: string;
  end_time: number;
  rated: boolean;
  time_class: 'bullet' | 'blitz' | 'rapid' | 'daily';
  rules: string;
  white: ChessComPlayerSide;
  black: ChessComPlayerSide;
  accuracies?: {
    white: number;
    black: number;
  };
}
