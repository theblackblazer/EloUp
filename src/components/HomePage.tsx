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
import { chessSounds } from '../utils/chessSounds';

interface HomePageProps {
  onNavigate: (
    mode: 'review' | 'learn' | 'play' | 'fundamentals' | 'middlegame' | 'endgame'
  ) => void;
}

interface HeroChallenge {
  id: string;
  label: string;
  tag: string;
  fen: string;
  solutionUci: string;
  solutionSan: string;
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
    prompt: 'Black’s back rank is overloaded. Find the clean winning blow!',
    hint: 'Capture the rook on d8—if Black’s rook was guarding e8, nothing stops mate.',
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

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [activeChapterIdx, setActiveChapterIdx] = useState(2);

  // Interactive Hero Puzzle state
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenge = HERO_CHALLENGES[challengeIdx];
  const [heroFen, setHeroFen] = useState(challenge.fen);
  const [heroLastMove, setHeroLastMove] = useState<{ from: string; to: string } | null>(null);
  const [heroStatus, setHeroStatus] = useState<'idle' | 'solved' | 'retry'>('idle');
  const [heroShowHint, setHeroShowHint] = useState(false);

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
                <span>PLAY YOUR COACH · CHESS.COM GAME REVIEW · 24 MASTER OPENINGS</span>
              </div>

              <h1 className="hero-title">
                Understand every move.
                <br />
                <span className="hero-highlight">Play like a master.</span>
              </h1>

              <p className="hero-subtitle">
                Play live against a Socratic Coach that catches your blunders and
                explains its plans, review any Chess.com game, and master 24 classic
                openings interactively.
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
                <span>Or jump into:</span>
                <button type="button" onClick={() => onNavigate('fundamentals')}>
                  <Sparkles size={13} /> Fundamentals
                </button>
                <button type="button" onClick={() => onNavigate('middlegame')}>
                  <Swords size={13} /> Middlegame
                </button>
                <button type="button" onClick={() => onNavigate('endgame')}>
                  <Crown size={13} /> Endgame
                </button>
              </div>
            </div>

            {/* Interactive "Try a Master Move" Hero Board Card */}
            <div className="hero-interactive-card">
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
                  <Crown size={12} /> TRY ON THE BOARD
                </span>
                <span className="hic-turn">{challenge.tag}</span>
              </div>

              <div className="hic-board-wrap">
                <ChessBoard
                  fen={heroFen}
                  orientation="w"
                  lastMove={heroLastMove}
                  classification={heroStatus === 'solved' ? 'brilliant' : heroStatus === 'retry' ? 'mistake' : null}
                  arrows={heroShowHint && heroStatus !== 'solved' ? [challenge.hintArrow] : []}
                  interactive={heroStatus !== 'solved'}
                  onUserMove={handleHeroMove}
                />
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
            </div>
          </div>
        </section>

        {/* FEATURE ENTRY CARDS */}
        <section className="home-cards-section">
          <div className="home-cards-grid">
            <motion.button
              type="button"
              className="home-feature-card"
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={() => onNavigate('play')}
            >
              <div className="hfc-badge gold">01 · PLAY YOUR COACH</div>
              <h3>Live Socratic Coaching</h3>
              <p>
                Play against a Coach that explains its moves, shares its next
                plan, and stops you when you blunder so you can spot the refutation.
              </p>
              <span className="hfc-link">
                Play Your Coach <ArrowRight size={15} />
              </span>
            </motion.button>

            <motion.button
              type="button"
              className="home-feature-card"
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={() => onNavigate('review')}
            >
              <div className="hfc-badge ink">02 · GAME REVIEW</div>
              <h3>Instant Chess.com Analysis</h3>
              <p>
                Enter any username, pick a game, and get move-by-move classifications,
                accuracy %, evaluation graphs, and spoken Coach explanations.
              </p>
              <span className="hfc-link">
                Open Game Review <ArrowRight size={15} />
              </span>
            </motion.button>

            <motion.button
              type="button"
              className="home-feature-card"
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={() => onNavigate('learn')}
            >
              <div className="hfc-badge blue">03 · 24 OPENINGS</div>
              <h3>5-Part Opening Studio</h3>
              <p>
                Learn Core Moves, Your Style variations, Traps &amp; Punishments,
                Strong &amp; Weak squares, and Middlegame plans—plus Practice drills.
              </p>
              <span className="hfc-link">
                Browse Openings <ArrowRight size={15} />
              </span>
            </motion.button>

            <motion.button
              type="button"
              className="home-feature-card"
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={() => onNavigate('fundamentals')}
            >
              <div className="hfc-badge ink">04 · ACADEMY</div>
              <h3>Fundamentals, Middlegame &amp; Endgame</h3>
              <p>
                Master center control, the Greek Gift sacrifice, knight forks,
                outposts, Lucena &amp; Philidor endgames interactively.
              </p>
              <span className="hfc-link">
                Start Learning <ArrowRight size={15} />
              </span>
            </motion.button>
          </div>

          {/* Coach Blunder-Interception Spotlight */}
          <div className="coach-spotlight-banner">
            <div className="csb-left">
              <span className="hfc-badge gold">
                <AlertTriangle size={12} style={{ marginRight: '4px' }} /> LIVE BLUNDER INTERCEPTION
              </span>
              <h3>“Hold on! Look at that move again. What can I play now?”</h3>
              <p>
                In <strong>Play Your Coach</strong>, your Coach doesn’t just silently
                punish mistakes—it pauses the game, lets you spot the tactical refutation
                on the board, and helps you find a stronger move.
              </p>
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
