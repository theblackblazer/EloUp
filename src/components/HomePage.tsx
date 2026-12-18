import React, { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Crown,
  GraduationCap,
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
  const [activeChapterIdx, setActiveChapterIdx] = useState(2); // Start on 24. Rxd4!!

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
    // Subtle scroll-driven chapter switching if user scrolls past chapters
    const onScroll = () => {
      const els = document.querySelectorAll('[data-story-idx]');
      let bestIdx = -1;
      let bestDist = Infinity;
      const mid = window.innerHeight * 0.45;
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top + rect.height / 2 - mid);
        if (dist < bestDist && rect.top < window.innerHeight && rect.bottom > 0) {
          bestDist = dist;
          bestIdx = Number(el.getAttribute('data-story-idx'));
        }
      });
      if (bestIdx >= 0 && bestIdx !== activeChapterIdx) {
        setActiveChapterIdx(bestIdx);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeChapterIdx]);

  return (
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
            <button
              type="button"
              className="hero-btn-gold"
              onClick={() => onNavigate('play')}
            >
              <Bot size={18} />
              Play Your Coach
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="hero-btn-ink"
              onClick={() => onNavigate('review')}
            >
              <BarChart3 size={18} />
              Review Your Games
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="hero-btn-outline"
              onClick={() => onNavigate('learn')}
            >
              <GraduationCap size={18} />
              24 Openings
            </button>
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

        {/* Editorial Towering King Illustration */}
        <div className="hero-piece-showcase" aria-hidden="true">
          <svg
            viewBox="0 0 360 340"
            className="hero-king-illustration"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="heroHalftone"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="2" cy="2" r="1.2" fill="#141413" opacity="0.28" />
              </pattern>
              <linearGradient id="sunGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FACC15" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#FDE047" stopOpacity="0.35" />
              </linearGradient>
            </defs>

            {/* Golden Sun Behind King */}
            <circle cx="215" cy="115" r="92" fill="url(#sunGlow)" />
            <circle cx="215" cy="115" r="92" stroke="#141413" strokeWidth="2.5" strokeDasharray="6 6" opacity="0.35" />

            {/* Perspective Chessboard Horizon */}
            <path d="M20 296 L340 296 L305 246 L55 246 Z" fill="#F3EFE4" stroke="#141413" strokeWidth="2.5" />
            <path d="M55 246 L118 246 L102 296 L20 296 Z" fill="url(#heroHalftone)" />
            <path d="M180 246 L242 246 L258 296 L180 296 Z" fill="url(#heroHalftone)" />
            <line x1="38" y1="270" x2="322" y2="270" stroke="#141413" strokeWidth="1.8" opacity="0.45" />

            {/* Cast Shadow */}
            <ellipse cx="182" cy="272" rx="76" ry="13" fill="#141413" opacity="0.18" />

            {/* King Crown Cross */}
            <rect x="172" y="22" width="16" height="44" rx="3" fill="#141413" />
            <rect x="158" y="34" width="44" height="15" rx="3" fill="#141413" />
            <rect x="175" y="25" width="5" height="38" rx="1.5" fill="#FACC15" />

            {/* King Finial & Crown */}
            <path
              d="M150 76 C150 64 210 64 210 76 L202 104 H158 Z"
              fill="#FFFFFF"
              stroke="#141413"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M180 67 C198 67 210 71 210 76 L202 104 H180 Z" fill="url(#heroHalftone)" />

            {/* Collar Rings */}
            <rect x="142" y="103" width="76" height="12" rx="6" fill="#FACC15" stroke="#141413" strokeWidth="3" />
            <rect x="148" y="115" width="64" height="9" rx="4.5" fill="#FFFFFF" stroke="#141413" strokeWidth="3" />

            {/* Towering Fluted Stem */}
            <path
              d="M152 124 C146 168 134 202 122 232 H238 C226 202 214 168 208 124 Z"
              fill="#FFFFFF"
              stroke="#141413"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Halftone shading on right half of stem */}
            <path
              d="M180 124 H208 C214 168 226 202 238 232 H180 Z"
              fill="url(#heroHalftone)"
            />
            {/* Vertical editorial highlight */}
            <path d="M161 134 C157 170 148 198 139 222" stroke="#141413" strokeWidth="2.2" strokeLinecap="round" opacity="0.35" />

            {/* King Base */}
            <rect x="114" y="232" width="132" height="15" rx="6" fill="#FFFFFF" stroke="#141413" strokeWidth="3.5" />
            <rect x="104" y="247" width="152" height="22" rx="7" fill="#141413" />
            <line x1="120" y1="256" x2="240" y2="256" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      </section>

      {/* FEATURE ENTRY CARDS */}
      <section className="home-cards-section">
        <div className="home-cards-grid">
          <button
            type="button"
            className="home-feature-card"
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
          </button>

          <button
            type="button"
            className="home-feature-card"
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
          </button>

          <button
            type="button"
            className="home-feature-card"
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
          </button>

          <button
            type="button"
            className="home-feature-card"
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
          </button>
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
          <button
            type="button"
            className="hero-btn-ink"
            onClick={() => onNavigate('play')}
          >
            Try Play Your Coach <ArrowRight size={16} />
          </button>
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
            Click any moment or scroll through the chapters to see how a master
            plan unfolds move by move.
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
  );
};
