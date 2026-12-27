import React, { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  Crown,
  GraduationCap,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Swords,
} from 'lucide-react';
import { ChessBoard, type BoardArrow } from './ChessBoard';
import { EvalBar } from './EvalBar';
import { MiniBoard } from './MiniBoard';
import type { EngineEval } from '../types/chess';
import { chessSounds } from '../utils/chessSounds';

interface HomePageProps {
  onNavigate: (
    mode: 'play' | 'review' | 'learn' | 'middlegame' | 'endgame'
  ) => void;
}

interface HeroChallenge {
  id: string;
  label: string;
  tag: string;
  fen: string;
  solutionUci: string;
  solutionSan: string;
  evalBefore: EngineEval;
  evalSolved: EngineEval;
  prompt: string;
  hint: string;
  successText: string;
  hintArrow: BoardArrow;
}

const HERO_CHALLENGES: HeroChallenge[] = [
  {
    id: 'kasparov',
    label: 'Kasparov ’99',
    tag: 'White to move · Wijk aan Zee 1999',
    fen: '1k1r4/ppq1ppbp/2n2np1/8/2pPP3/P1P2P2/1P4PP/1K1RRQ2 w - - 0 24',
    solutionUci: 'd1d4',
    solutionSan: '24. Rxd4!!',
    evalBefore: { cp: 140, mate: null, bestMove: 'd1d4', pv: ['d1d4'], depth: 16 },
    evalSolved: { cp: 480, mate: null, bestMove: 'c6d4', pv: ['c6d4'], depth: 16 },
    prompt: 'Kasparov unleashed a historic rook sacrifice here. Can you spot it?',
    hint: 'Sacrifice the d1 rook on d4 to rip open the center toward Black’s king.',
    successText: 'Brilliant! 24. Rxd4!! drags Black’s king out into a lethal crossfire.',
    hintArrow: { from: 'd1', to: 'd4', color: 'green' },
  },
  {
    id: 'fried-liver',
    label: 'Fried Liver',
    tag: 'White to move · Italian Game',
    fen: 'r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6',
    solutionUci: 'g5f7',
    solutionSan: '6. Nxf7!',
    evalBefore: { cp: 120, mate: null, bestMove: 'g5f7', pv: ['g5f7'], depth: 14 },
    evalSolved: { cp: 260, mate: null, bestMove: 'e8f7', pv: ['e8f7'], depth: 14 },
    prompt: 'Black recaptured on d5 too early. Strike the weakest square in Black’s camp!',
    hint: 'Only the Black king defends f7—fork the Queen and Rook!',
    successText: 'Spot on! 6. Nxf7! forces Kxf7 and 7. Qf3+ wins the knight back with a huge attack.',
    hintArrow: { from: 'g5', to: 'f7', color: 'amber' },
  },
  {
    id: 'back-rank',
    label: 'Queen Deflection',
    tag: 'White to move · Tactical Motif',
    fen: '3r2k1/5ppp/8/8/8/8/3Q1PPP/4R1K1 w - - 0 1',
    solutionUci: 'd2d8',
    solutionSan: '1. Qxd8+!',
    evalBefore: { cp: 900, mate: 2, bestMove: 'd2d8', pv: ['d2d8'], depth: 14 },
    evalSolved: { cp: 1200, mate: 1, bestMove: 'g8h8', pv: [], depth: 14 },
    prompt: 'Black’s back rank is overloaded. Find the clean winning blow!',
    hint: 'Capture the rook on d8—nothing can stop checkmate next.',
    successText: '1. Qxd8+! Trade into a won endgame or force back-rank checkmate.',
    hintArrow: { from: 'd2', to: 'd8', color: 'blue' },
  },
];

const IMMORTAL_MOVES = [
  'e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'Qd2', 'c6',
  'f3', 'b5', 'Nge2', 'Nbd7', 'Bh6', 'Bxh6', 'Qxh6', 'Bb7', 'a3', 'e5',
  'O-O-O', 'Qe7', 'Kb1', 'a6', 'Nc1', 'O-O-O', 'Nb3', 'exd4', 'Rxd4', 'c5',
  'Rd1', 'Nb6', 'g3', 'Kb8', 'Na5', 'Ba8', 'Bh3', 'd5', 'Qf4+', 'Ka7',
  'Rhe1', 'd4', 'Nd5', 'Nbxd5', 'exd5', 'Qd6', 'Rxd4', 'cxd4', 'Re7+',
];

interface StoryChapter {
  step: number;
  ply: number;
  title: string;
  moveLabel: string;
  text: string;
  arrow?: BoardArrow;
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    step: 1,
    ply: 20,
    title: 'Opposite-Side Castling',
    moveLabel: '10... e5',
    text: 'Both sides are about to castle on opposite wings. Kasparov (White) prepares a kingside clamp while Topalov fights in the center.',
    arrow: { from: 'e7', to: 'e5', color: 'amber' },
  },
  {
    step: 2,
    ply: 43,
    title: '22. Nd5! — The Knight Leap',
    moveLabel: '22. Nd5',
    text: 'Instead of retreating, Kasparov leaps into d5! If Black takes the knight, the e-file blasts open straight toward Black’s king.',
    arrow: { from: 'c3', to: 'd5', color: 'blue' },
  },
  {
    step: 3,
    ply: 47,
    title: '24. Rxd4!! — The Immortal Sacrifice',
    moveLabel: '24. Rxd4!!',
    text: 'One of the greatest moves ever played. White sacrifices a full Rook on d4 to drag Black’s king out into a deadly crossfire.',
    arrow: { from: 'd1', to: 'd4', color: 'green' },
  },
  {
    step: 4,
    ply: 49,
    title: '25. Re7+! — The King Hunt Begins',
    moveLabel: '25. Re7+',
    text: 'With check! Black’s king has no shelter—every White piece (Queen, Bishop, Knight, Rook) swarms the king for a historic finish.',
    arrow: { from: 'e1', to: 'e7', color: 'blue' },
  },
];

const SICILIAN_PREVIEW_MOVES = ['e4', 'c5', 'Nf3', 'd6', 'd4'];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [activeChapterIdx, setActiveChapterIdx] = useState(2);
  const [spotlightShowRefutation, setSpotlightShowRefutation] = useState(false);

  // Interactive Hero Puzzle state
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenge = HERO_CHALLENGES[challengeIdx];
  const [heroFen, setHeroFen] = useState(challenge.fen);
  const [heroLastMove, setHeroLastMove] = useState<{ from: string; to: string } | null>(null);
  const [heroStatus, setHeroStatus] = useState<'idle' | 'solved' | 'retry'>('idle');
  const [heroShowHint, setHeroShowHint] = useState(false);

  const heroEval =
    heroStatus === 'solved'
      ? challenge.evalSolved
      : heroStatus === 'retry'
        ? { cp: -180, mate: null, bestMove: '', pv: [], depth: 12 }
        : challenge.evalBefore;

  const selectChallenge = (idx: number) => {
    const next = HERO_CHALLENGES[idx];
    setChallengeIdx(idx);
    setHeroFen(next.fen);
    setHeroLastMove(null);
    setHeroStatus('idle');
    setHeroShowHint(false);
    chessSounds.playMove();
  };

  const resetHeroBoard = () => {
    setHeroFen(challenge.fen);
    setHeroLastMove(null);
    setHeroStatus('idle');
    setHeroShowHint(false);
  };

  const handleHeroMove = (from: string, to: string, promotion?: string) => {
    if (heroStatus === 'solved') return;
    const chess = new Chess(heroFen);
    try {
      const move = chess.move({ from, to, promotion: promotion || 'q' });
      if (!move) return;
      const uci = `${move.from}${move.to}`;
      setHeroFen(chess.fen());
      setHeroLastMove({ from: move.from, to: move.to });

      if (uci === challenge.solutionUci) {
        setHeroStatus('solved');
        setHeroShowHint(false);
        if (move.captured) chessSounds.playCapture();
        else chessSounds.playMove();
      } else {
        setHeroStatus('retry');
        chessSounds.playMove();
      }
    } catch {
      // Ignore illegal moves
    }
  };

  const snapshots = useMemo(() => {
    const chess = new Chess();
    const list: { fen: string; lastMove: { from: string; to: string } | null }[] = [
      { fen: chess.fen(), lastMove: null },
    ];
    for (const san of IMMORTAL_MOVES) {
      const m = chess.move(san);
      if (!m) break;
      list.push({ fen: chess.fen(), lastMove: { from: m.from, to: m.to } });
    }
    return list;
  }, []);

  const activeChapter = STORY_CHAPTERS[activeChapterIdx] ?? STORY_CHAPTERS[0];
  const snap = snapshots[activeChapter.ply] ?? snapshots[0];

  useEffect(() => {
    const els = document.querySelectorAll('[data-story-idx]');
    if (els.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-story-idx'));
            if (!Number.isNaN(idx)) {
              setActiveChapterIdx(idx);
            }
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.1 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="home-page">
        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="hero-bg-grid" aria-hidden="true" />
          <div className="hero-sun" aria-hidden="true" />

          <div className="hero-inner">
            <div className="hero-content">
              <div className="hero-eyebrow">
                <span className="hero-dot" />
                <span>PLAY YOUR COACH · INSTANT GAME REVIEW · 24 MASTER OPENINGS</span>
              </div>

              <h1 className="hero-title">
                Master the board.
                <br />
                <span className="hero-highlight">Think like a grandmaster.</span>
              </h1>

              <p className="hero-subtitle">
                Play live against a Coach that intercepts your blunders and
                analyzes every move at the end, review any Chess.com game in seconds,
                and study 24 classic openings interactively.
              </p>

              <div className="hero-cta-row">
                <motion.button
                  type="button"
                  className="hero-btn-gold"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  onClick={() => onNavigate('play')}
                >
                  <Bot size={18} />
                  Play Your Coach
                  <ArrowRight size={17} />
                </motion.button>

                <motion.button
                  type="button"
                  className="hero-btn-ink"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  onClick={() => onNavigate('review')}
                >
                  <BarChart3 size={18} />
                  Review Your Games
                  <ArrowRight size={17} />
                </motion.button>

                <motion.button
                  type="button"
                  className="hero-btn-outline"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  onClick={() => onNavigate('learn')}
                >
                  <GraduationCap size={18} />
                  24 Openings
                </motion.button>
              </div>

              <div className="hero-quick-links">
                <span>Mastery tracks:</span>
                <button type="button" onClick={() => onNavigate('middlegame')}>
                  <Swords size={13} /> Middlegame
                </button>
                <button type="button" onClick={() => onNavigate('endgame')}>
                  <Crown size={13} /> Endgame
                </button>
              </div>
            </div>

            {/* Interactive "Try a Master Move" Hero Board + Live Eval */}
            <motion.div
              className={`hero-interactive-card ${heroStatus === 'solved' ? 'solved' : ''}`}
              initial={{ opacity: 0, y: 14 }}
              animate={
                heroStatus === 'solved'
                  ? { opacity: 1, y: 0, scale: [1, 1.015, 1] }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
            >
              <div className="hic-tabs">
                {HERO_CHALLENGES.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`hic-tab ${idx === challengeIdx ? 'active' : ''}`}
                    onClick={() => selectChallenge(idx)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="hic-meta">
                <span className="hic-badge">
                  <Sparkles size={12} /> PLAY ON THE BOARD
                </span>
                <span className="hic-turn">{challenge.tag}</span>
              </div>

              <div className="hic-board-row">
                <EvalBar evaluation={heroEval} orientation="w" />
                <div className="hic-board-wrap">
                  <ChessBoard
                    fen={heroFen}
                    orientation="w"
                    lastMove={heroLastMove}
                    classification={
                      heroStatus === 'solved'
                        ? 'brilliant'
                        : heroStatus === 'retry'
                          ? 'mistake'
                          : null
                    }
                    arrows={heroShowHint && heroStatus !== 'solved' ? [challenge.hintArrow] : []}
                    interactive={heroStatus !== 'solved'}
                    onUserMove={handleHeroMove}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${challenge.id}-${heroStatus}-${heroShowHint}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                  className={`hic-coach-box ${heroStatus}`}
                >
                  {heroStatus === 'solved'
                    ? challenge.successText
                    : heroStatus === 'retry'
                      ? `Not quite! ${challenge.hint}`
                      : heroShowHint
                        ? challenge.hint
                        : challenge.prompt}
                </motion.div>
              </AnimatePresence>

              <div className="hic-actions">
                {heroStatus !== 'solved' ? (
                  <button
                    type="button"
                    className="hic-btn"
                    onClick={() => setHeroShowHint((v) => !v)}
                  >
                    <Lightbulb size={14} /> {heroShowHint ? 'Hide Hint' : 'Hint'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="hic-btn primary"
                    onClick={() => selectChallenge((challengeIdx + 1) % HERO_CHALLENGES.length)}
                  >
                    Next Puzzle <ArrowRight size={14} />
                  </button>
                )}

                {heroStatus !== 'idle' && (
                  <button type="button" className="hic-btn" onClick={resetHeroBoard}>
                    <RotateCcw size={14} /> Reset
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </section>

        {/* BENTO FEATURE SHOWCASE */}
        <section className="home-cards-section">
          <div className="bento-header">
            <span className="story-kicker">
              <Sparkles size={13} /> EVERYTHING IN ONE STUDIO
            </span>
            <h2>Four ways to sharpen your game</h2>
          </div>

          <div className="home-cards-grid">
            <motion.button
              type="button"
              className="home-feature-card bento-featured"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={() => onNavigate('play')}
            >
              <div className="hfc-badge gold">01 · PLAY YOUR COACH</div>
              <h3>Live Socratic Coaching &amp; Post-Game Summary</h3>
              <p>
                Play against a Coach that explains its plans, pauses when you blunder,
                and delivers a full move-by-move summary of what you did well and what
                could be better.
              </p>
              <div className="bento-pills">
                <span>4 Strength Tiers</span>
                <span>Blunder Interception</span>
                <span>End-of-Game Report</span>
              </div>
              <span className="hfc-link">
                Play Your Coach <ArrowRight size={15} />
              </span>
            </motion.button>

            <motion.button
              type="button"
              className="home-feature-card"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={() => onNavigate('review')}
            >
              <div className="hfc-badge ink">02 · GAME REVIEW</div>
              <h3>Instant Chess.com Analysis</h3>
              <p>
                Enter any Chess.com username, pick a game, and get move classifications,
                accuracy %, and interactive evaluation graphs.
              </p>
              <div className="bento-pills">
                <span className="pill-brilliant">!! Brilliant</span>
                <span className="pill-best">★ Best</span>
                <span className="pill-mistake">? Mistake</span>
              </div>
              <span className="hfc-link">
                Open Game Review <ArrowRight size={15} />
              </span>
            </motion.button>

            <motion.button
              type="button"
              className="home-feature-card"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={() => onNavigate('learn')}
            >
              <div className="hfc-badge blue">03 · 24 OPENINGS</div>
              <h3>5-Part Opening Studio</h3>
              <p>
                Master Core Moves, Your Style variations, Traps, Strong &amp; Weak
                squares, and Middlegame plans.
              </p>
              <div className="bento-miniboard-strip">
                <div className="bento-mini-thumb">
                  <MiniBoard moves={SICILIAN_PREVIEW_MOVES} orientation="b" />
                </div>
                <div className="bento-mini-caption">
                  <strong>B20 · Sicilian Defense</strong>
                  <span>+ 23 more interactive repertoires</span>
                </div>
              </div>
              <span className="hfc-link">
                Browse Openings <ArrowRight size={15} />
              </span>
            </motion.button>

            <motion.div
              className="home-feature-card bento-split-card"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            >
              <div className="hfc-badge ink">04 · MASTERY</div>
              <h3>Middlegame &amp; Endgame</h3>
              <p>
                Interactive tactical drills for the Greek Gift, outposts, Lucena &amp;
                Philidor endgames.
              </p>
              <div className="bento-dual-actions">
                <button
                  type="button"
                  className="hic-btn"
                  onClick={() => onNavigate('middlegame')}
                >
                  <Swords size={14} /> Middlegame
                </button>
                <button
                  type="button"
                  className="hic-btn primary"
                  onClick={() => onNavigate('endgame')}
                >
                  <Crown size={14} /> Endgame
                </button>
              </div>
            </motion.div>
          </div>

          {/* Interactive Coach Blunder-Interception Spotlight */}
          <div className="coach-spotlight-banner">
            <div className="csb-left">
              <span className="hfc-badge gold">
                <AlertTriangle size={12} style={{ marginRight: '4px' }} /> LIVE BLUNDER INTERCEPTION
              </span>
              <h3>
                {spotlightShowRefutation
                  ? '“13. Ne2? drops the d4 pawn—13. Be2 kept everything defended.”'
                  : '“Hold on! Look at that move again. What can I play now?”'}
              </h3>
              <p>
                {spotlightShowRefutation
                  ? 'After spotting the refutation on the board, you can either take your move back immediately or play on—and review every slip in your Post-Game Summary.'
                  : 'In Play Your Coach, your Coach doesn’t silently punish mistakes—it pauses the game so you can spot the refutation yourself.'}
              </p>
              <div className="csb-interactive-row">
                <button
                  type="button"
                  className="hic-btn"
                  onClick={() => setSpotlightShowRefutation((v) => !v)}
                >
                  <Lightbulb size={14} />
                  {spotlightShowRefutation ? 'Hide Refutation' : 'Preview Coach Interception'}
                </button>
              </div>
            </div>
            <motion.button
              type="button"
              className="hero-btn-ink"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              onClick={() => onNavigate('play')}
            >
              Try Play Your Coach <ArrowRight size={16} />
            </motion.button>
          </div>
        </section>

        {/* SCROLL-STORYTELLING IMMORTAL GAME */}
        <section className="story-section">
          <div className="story-header">
            <span className="story-kicker">
              <BookOpen size={14} /> IMMORTAL GAME WALKTHROUGH
            </span>
            <h2>Kasparov vs. Topalov, Wijk aan Zee 1999</h2>
            <p>
              Step through the key moments with the controls or click any chapter
              to see how a master plan unfolds move by move.
            </p>
          </div>

          <div className="story-split">
            <div className="story-board-sticky">
              <div className="story-board-frame">
                <ChessBoard
                  fen={snap.fen}
                  orientation="w"
                  lastMove={snap.lastMove}
                  classification={activeChapter.step === 3 ? 'brilliant' : 'best'}
                  arrows={activeChapter.arrow ? [activeChapter.arrow] : []}
                  interactive={false}
                />
              </div>
              <div className="story-board-caption">
                <span>Garry Kasparov (White) vs. Veselin Topalov (Black)</span>
                <strong>{activeChapter.moveLabel}</strong>
              </div>
              <div className="story-step-controls">
                <button
                  type="button"
                  className="hic-btn"
                  disabled={activeChapterIdx === 0}
                  onClick={() => {
                    setActiveChapterIdx((i) => Math.max(0, i - 1));
                    chessSounds.playMove();
                  }}
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                <span className="story-step-counter">
                  Chapter {activeChapterIdx + 1} / {STORY_CHAPTERS.length}
                </span>
                <button
                  type="button"
                  className="hic-btn primary"
                  disabled={activeChapterIdx === STORY_CHAPTERS.length - 1}
                  onClick={() => {
                    setActiveChapterIdx((i) => Math.min(STORY_CHAPTERS.length - 1, i + 1));
                    chessSounds.playMove();
                  }}
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div className="story-chapters-col">
              {STORY_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.step}
                  type="button"
                  data-story-idx={idx}
                  className={`story-chapter-card ${
                    activeChapterIdx === idx ? 'active' : ''
                  }`}
                  onClick={() => {
                    setActiveChapterIdx(idx);
                    chessSounds.playMove();
                  }}
                >
                  <div className="sc-top">
                    <span className="sc-step">CHAPTER 0{ch.step}</span>
                    <span className="sc-move">{ch.moveLabel}</span>
                  </div>
                  <h3>{ch.title}</h3>
                  <p>{ch.text}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
};
