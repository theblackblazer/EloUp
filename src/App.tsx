import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Chess } from 'chess.js';
import { BarChart3, BookOpen, Bot, Cpu, Crown, GraduationCap, Home, ListTree, ExternalLink, Menu, PanelLeftClose, PanelLeftOpen, Sparkles, Swords, Volume2, VolumeX, X } from 'lucide-react';
import type {
  ChessComGame,
  ChessComProfile,
  ChessComStats,
  EngineEval,
  GameReviewResult,
} from './types/chess';
import {
  fetchArchiveGames,
  fetchPlayerArchives,
  fetchPlayerProfile,
  fetchPlayerStats,
  getGameResultForUser,
} from './api/chessCom';
import { StockfishEngine } from './engine/stockfishWorker';
import { analyzeGame } from './engine/reviewAnalyzer';
import { generateIntroCommentary } from './engine/coachReasoner';
import { GameSelector } from './components/GameSelector';
import { ChessBoard } from './components/ChessBoard';
import { EvalBar } from './components/EvalBar';
import { EvalGraph } from './components/EvalGraph';
import { CoachPanel } from './components/CoachPanel';
import { MoveList } from './components/MoveList';
import { GameSummary } from './components/GameSummary';
import { LearningCenter } from './components/LearningCenter';
import { FundamentalsCenter } from './components/FundamentalsCenter';
import { HomePage } from './components/HomePage';
import { PlayCoach } from './components/PlayCoach';
import { MIDDLEGAME_LESSONS } from './data/middlegameLessons';
import { ENDGAME_LESSONS } from './data/endgameLessons';
import { chessSounds } from './utils/chessSounds';
import { prefetchCommentary, speakCommentary, stopCommentary } from './utils/coachVoice';

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const INITIAL_EVAL: EngineEval = {
  cp: 20,
  mate: null,
  bestMove: 'e2e4',
  pv: ['e2e4'],
  depth: 12,
};

export function App() {
  // Chess.com user state
  const [username, setUsername] = useState('');
  const [profile, setProfile] = useState<ChessComProfile | null>(null);
  const [stats, setStats] = useState<ChessComStats | null>(null);
  const [archives, setArchives] = useState<string[]>([]);
  const [selectedArchive, setSelectedArchive] = useState('');
  const [games, setGames] = useState<ChessComGame[]>([]);
  const [fetchingGames, setFetchingGames] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Selected game & review state
  const [selectedGame, setSelectedGame] = useState<ChessComGame | null>(null);
  const [depth, setDepth] = useState<number>(14);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [review, setReview] = useState<GameReviewResult | null>(null);

  // Board & navigation state
  const [currentPly, setCurrentPly] = useState(0);
  const [orientation, setOrientation] = useState<'w' | 'b'>('w');
  const [showBestArrow, setShowBestArrow] = useState(true);
  const [rightTab, setRightTab] = useState<'review' | 'report'>('review');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [appMode, setAppMode] = useState<'home' | 'review' | 'learn' | 'play' | 'fundamentals' | 'middlegame' | 'endgame'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [playerAvatars, setPlayerAvatars] = useState<{ w?: string; b?: string }>({});

  const avatarCacheRef = useRef<Map<string, string>>(new Map());

  // Explore mode state
  const [exploreFen, setExploreFen] = useState<string | null>(null);
  const [exploreLastMove, setExploreLastMove] = useState<{ from: string; to: string } | null>(null);
  const [exploreSanHistory, setExploreSanHistory] = useState<string[]>([]);
  const [exploreEval, setExploreEval] = useState<EngineEval | null>(null);
  const [exploreLoading, setExploreLoading] = useState(false);

  const engineRef = useRef<StockfishEngine | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    engineRef.current = new StockfishEngine();
    return () => {
      abortRef.current?.abort();
      engineRef.current?.terminate();
    };
  }, []);

  const resetExplore = useCallback(() => {
    setExploreFen(null);
    setExploreLastMove(null);
    setExploreSanHistory([]);
    setExploreEval(null);
    setExploreLoading(false);
  }, []);

  // Fetch player profile + latest archive
  const handleSearchUser = useCallback(async (user: string) => {
    const clean = user.trim();
    if (!clean) return;
    setUsername(clean);
    setFetchingGames(true);
    setFetchError(null);
    setGames([]);
    setArchives([]);
    setProfile(null);
    setStats(null);

    try {
      const [prof, st, arch] = await Promise.all([
        fetchPlayerProfile(clean),
        fetchPlayerStats(clean),
        fetchPlayerArchives(clean),
      ]);
      setProfile(prof);
      setStats(st);
      setArchives(arch);

      if (arch.length > 0) {
        setSelectedArchive(arch[0]);
        const monthGames = await fetchArchiveGames(arch[0]);
        setGames(monthGames);
      }
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to fetch games.');
    } finally {
      setFetchingGames(false);
    }
  }, []);

  const handleSelectArchive = useCallback(async (archiveUrl: string) => {
    setSelectedArchive(archiveUrl);
    setFetchingGames(true);
    setFetchError(null);
    try {
      const monthGames = await fetchArchiveGames(archiveUrl);
      setGames(monthGames);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to load archive.');
    } finally {
      setFetchingGames(false);
    }
  }, []);

  // Run Stockfish review on a PGN
  const runReview = useCallback(
    async (
      pgn: string,
      opts: { whiteRating?: number; blackRating?: number; userColor?: 'w' | 'b' } = {}
    ) => {
      abortRef.current?.abort();
      engineRef.current?.stop();

      const controller = new AbortController();
      abortRef.current = controller;

      resetExplore();
      setReview(null);
      setReviewError(null);
      setCurrentPly(0);
      setOrientation(opts.userColor ?? 'w');
      setAnalyzing(true);
      setProgress({ done: 0, total: 1 });
      setRightTab('review');

      try {
        // Recreate worker cleanly if previous job was aborted
        engineRef.current?.terminate();
        engineRef.current = new StockfishEngine();

        const result = await analyzeGame(pgn, engineRef.current, depth, {
          whiteRating: opts.whiteRating,
          blackRating: opts.blackRating,
          signal: controller.signal,
          onProgress: (done, total) => setProgress({ done, total }),
        });

        if (!controller.signal.aborted) {
          setReview(result);
          setCurrentPly(0);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setReviewError(
            err instanceof Error ? err.message : 'Failed to analyze game.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setAnalyzing(false);
        }
      }
    },
    [depth, resetExplore]
  );

  const handleSelectGame = useCallback(
    (game: ChessComGame) => {
      if (!game.pgn) return;
      setSelectedGame(game);
      setPlayerAvatars({});

      // Fetch avatars for both players in background
      const loadAvatar = async (user: string): Promise<string | undefined> => {
        const key = user.toLowerCase();
        const cached = avatarCacheRef.current.get(key);
        if (cached) return cached;
        try {
          const prof = await fetchPlayerProfile(user);
          if (prof.avatar) {
            avatarCacheRef.current.set(key, prof.avatar);
            return prof.avatar;
          }
        } catch {
          // Ignore avatar fetch errors
        }
        return undefined;
      };

      Promise.all([
        loadAvatar(game.white.username),
        loadAvatar(game.black.username),
      ]).then(([wAv, bAv]) => {
        setPlayerAvatars({ w: wAv, b: bAv });
      });

      const activeUser = (profile?.username || username).toLowerCase();
      const userColor: 'w' | 'b' =
        game.black.username.toLowerCase() === activeUser ? 'b' : 'w';
      runReview(game.pgn, {
        whiteRating: game.white.rating,
        blackRating: game.black.rating,
        userColor,
      });
    },
    [profile, username, runReview]
  );

  const handleSubmitCustomPgn = useCallback(
    (pgn: string) => {
      try {
        const test = new Chess();
        test.loadPgn(pgn);
        const headers = test.header();
        const customGame: ChessComGame = {
          url: `custom-${Date.now()}`,
          pgn,
          time_control: '-',
          end_time: Math.floor(Date.now() / 1000),
          rated: false,
          time_class: 'rapid',
          rules: 'chess',
          white: {
            username: headers.White || 'White',
            rating: Number(headers.WhiteElo) || 0,
            result: '',
          },
          black: {
            username: headers.Black || 'Black',
            rating: Number(headers.BlackElo) || 0,
            result: '',
          },
        };
        setSelectedGame(customGame);
        runReview(pgn, {
          whiteRating: customGame.white.rating || undefined,
          blackRating: customGame.black.rating || undefined,
          userColor: 'w',
        });
      } catch {
        setReviewError('Invalid PGN format. Please check the PGN text and try again.');
      }
    },
    [runReview]
  );

  const handleSelectPly = useCallback(
    (ply: number) => {
      resetExplore();
      setCurrentPly(ply);
      if (ply > 0 && review?.moves[ply - 1]) {
        chessSounds.playFromSan(review.moves[ply - 1].san);
      }
    },
    [resetExplore, review]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!review) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSelectPly(Math.max(0, currentPly - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSelectPly(Math.min(review.moves.length, currentPly + 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        handleSelectPly(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        handleSelectPly(review.moves.length);
      } else if (e.key.toLowerCase() === 'f') {
        setOrientation((o) => (o === 'w' ? 'b' : 'w'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [review, currentPly, handleSelectPly]);

  // Handle user exploring moves on the board
  const activeFen = useMemo(() => {
    if (exploreFen) return exploreFen;
    if (!review) return INITIAL_FEN;
    if (currentPly === 0) return INITIAL_FEN;
    return review.moves[currentPly - 1]?.fenAfter ?? INITIAL_FEN;
  }, [exploreFen, review, currentPly]);

  const handleUserMove = useCallback(
    async (from: string, to: string, promotion?: string) => {
      if (analyzing) return;
      const chess = new Chess(activeFen);
      try {
        const move = chess.move({ from, to, promotion });
        if (!move) return;

        const nextFen = chess.fen();
        chessSounds.playFromSan(move.san);
        setExploreFen(nextFen);
        setExploreLastMove({ from: move.from, to: move.to });
        setExploreSanHistory((prev) => [...prev, move.san]);
        setExploreLoading(true);

        if (engineRef.current) {
          const ev = await engineRef.current.evaluate(nextFen, Math.min(depth, 14));
          setExploreEval(ev);
        }
      } catch {
        // Illegal move ignored
      } finally {
        setExploreLoading(false);
      }
    },
    [activeFen, analyzing, depth]
  );

  const currentMove =
    review && currentPly > 0 ? review.moves[currentPly - 1] ?? null : null;

  const introCommentary = useMemo(() => {
    if (!review) return undefined;
    const activeUser = (profile?.username || username).trim().toLowerCase();
    let result: 'win' | 'loss' | 'draw' | 'unknown' = 'unknown';
    let side: 'w' | 'b' = orientation;

    if (selectedGame && activeUser) {
      const isWhite = selectedGame.white.username.toLowerCase() === activeUser;
      const isBlack = selectedGame.black.username.toLowerCase() === activeUser;
      if (isWhite || isBlack) {
        side = isWhite ? 'w' : 'b';
        result = getGameResultForUser(selectedGame, activeUser);
      }
    }

    const playerAccuracy = side === 'w' ? review.whiteAccuracy : review.blackAccuracy;
    return generateIntroCommentary({
      result,
      playerAccuracy,
      openingName: review.openingName,
      blunders: review.counts[side].blunder,
      brilliants: review.counts[side].brilliant,
    });
  }, [review, selectedGame, profile, username, orientation]);

  useEffect(() => {
    chessSounds.enabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (voiceEnabled && !exploreFen && review) {
      const text = currentMove ? currentMove.explanation : introCommentary;
      if (text) {
        speakCommentary(text);
      }
      const upcoming = review.moves
        .slice(currentPly, currentPly + 3)
        .map((m) => m.explanation);
      if (upcoming.length > 0) {
        prefetchCommentary(upcoming);
      }
    } else if (!voiceEnabled) {
      stopCommentary();
    }
    return () => stopCommentary();
  }, [voiceEnabled, currentMove, introCommentary, exploreFen, review, currentPly]);

  const activeEval: EngineEval = useMemo(() => {
    if (exploreEval) return exploreEval;
    if (!review) return INITIAL_EVAL;
    if (currentPly === 0) return review.startEval;
    return currentMove?.evalAfter ?? review.startEval;
  }, [exploreEval, review, currentPly, currentMove]);

  const activeLastMove = exploreFen
    ? exploreLastMove
    : currentMove
    ? { from: currentMove.from, to: currentMove.to }
    : null;

  const activeBestMoveUci = exploreFen
    ? exploreEval?.bestMove ?? null
    : currentMove
    ? currentMove.evalBefore.bestMove
    : review?.startEval.bestMove ?? null;

  const topPlayer =
    orientation === 'w' ? selectedGame?.black : selectedGame?.white;
  const bottomPlayer =
    orientation === 'w' ? selectedGame?.white : selectedGame?.black;
  const topAvatar = orientation === 'w' ? playerAvatars.b : playerAvatars.w;
  const bottomAvatar = orientation === 'w' ? playerAvatars.w : playerAvatars.b;
  const DEFAULT_AVATAR =
    'https://www.chess.com/bundles/web/images/user-image.007dad08.svg';

  const pct =
    progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div className="app-shell">
      {/* Top Navbar */}
      <header className="top-nav">
        <div className="brand">
          {appMode === 'review' && (
            <button
              type="button"
              className="btn-icon"
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
            >
              {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
            </button>
          )}
          <button
            type="button"
            className="brand-home-btn"
            onClick={() => setAppMode('home')}
          >
            <span className="brand-icon">♞</span>
            <span className="brand-title">EloUp</span>
          </button>

          <div className="mode-switcher">
            {[
              { id: 'home' as const, label: 'Home', icon: <Home size={14} /> },
              { id: 'review' as const, label: 'Game Review', icon: <BarChart3 size={14} /> },
              { id: 'learn' as const, label: 'Openings', icon: <GraduationCap size={14} /> },
              { id: 'play' as const, label: 'Play Coach', icon: <Bot size={14} /> },
              { id: 'fundamentals' as const, label: 'Fundamentals', icon: <Sparkles size={14} /> },
              { id: 'middlegame' as const, label: 'Middlegame', icon: <Swords size={14} /> },
              { id: 'endgame' as const, label: 'Endgame', icon: <Crown size={14} /> },
            ].map((tab) => {
              const isActive = appMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`mode-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setAppMode(tab.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    />
                  )}
                  <span className="mode-btn-inner">
                    {tab.icon} {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="nav-right-actions">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => setSoundEnabled((v) => !v)}
            title={soundEnabled ? 'Mute board sounds' : 'Enable board sounds'}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span className="sound-label">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
          {selectedGame && selectedGame.url.startsWith('http') && (
            <a
              href={selectedGame.url}
              target="_blank"
              rel="noreferrer"
              className="external-game-link"
            >
              <span className="ext-link-text">View on Chess.com</span> <ExternalLink size={14} />
            </a>
          )}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          {[
            { id: 'home' as const, label: 'Home', icon: <Home size={16} /> },
            { id: 'review' as const, label: 'Game Review', icon: <BarChart3 size={16} /> },
            { id: 'learn' as const, label: 'Openings', icon: <GraduationCap size={16} /> },
            { id: 'play' as const, label: 'Play Coach', icon: <Bot size={16} /> },
            { id: 'fundamentals' as const, label: 'Fundamentals', icon: <Sparkles size={16} /> },
            { id: 'middlegame' as const, label: 'Middlegame', icon: <Swords size={16} /> },
            { id: 'endgame' as const, label: 'Endgame', icon: <Crown size={16} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`mobile-nav-item ${appMode === tab.id ? 'active' : ''}`}
              onClick={() => {
                setAppMode(tab.id);
                setMobileMenuOpen(false);
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        <motion.div
          key={appMode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.12, ease: 'easeOut' }}
          style={{ flex: 1, display: 'flex', minHeight: 0, width: '100%' }}
        >
      {appMode === 'home' ? (
        <HomePage onNavigate={(mode) => setAppMode(mode)} />
      ) : appMode === 'play' ? (
        <PlayCoach
          voiceEnabled={voiceEnabled}
          onToggleVoice={() => setVoiceEnabled((v) => !v)}
        />
      ) : appMode === 'learn' ? (
        <LearningCenter
          voiceEnabled={voiceEnabled}
          onToggleVoice={() => setVoiceEnabled((v) => !v)}
          sidebarOpen={sidebarOpen}
        />
      ) : appMode === 'fundamentals' ? (
        <FundamentalsCenter
          key="fundamentals"
          voiceEnabled={voiceEnabled}
          onToggleVoice={() => setVoiceEnabled((v) => !v)}
          sidebarOpen={sidebarOpen}
        />
      ) : appMode === 'middlegame' ? (
        <FundamentalsCenter
          key="middlegame"
          title="Middlegame Mastery"
          lessons={MIDDLEGAME_LESSONS}
          storageKey="chesscraft_completed_middlegame"
          voiceEnabled={voiceEnabled}
          onToggleVoice={() => setVoiceEnabled((v) => !v)}
          sidebarOpen={sidebarOpen}
        />
      ) : appMode === 'endgame' ? (
        <FundamentalsCenter
          key="endgame"
          title="Endgame Technique"
          lessons={ENDGAME_LESSONS}
          storageKey="chesscraft_completed_endgame"
          voiceEnabled={voiceEnabled}
          onToggleVoice={() => setVoiceEnabled((v) => !v)}
          sidebarOpen={sidebarOpen}
        />
      ) : (
        <main className={`main-workspace ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
        {/* Left Sidebar: Chess.com User & Games */}
        {sidebarOpen && (
          <GameSelector
            username={username}
            profile={profile}
            stats={stats}
            archives={archives}
            selectedArchive={selectedArchive}
            games={games}
            loading={fetchingGames}
            error={fetchError}
            selectedGameUrl={selectedGame?.url ?? null}
            depth={depth}
            onDepthChange={setDepth}
            onSearchUser={handleSearchUser}
            onSelectArchive={handleSelectArchive}
            onSelectGame={handleSelectGame}
            onSubmitCustomPgn={handleSubmitCustomPgn}
          />
        )}

        {/* Center: Eval Bar + Board + Player Bars */}
        <section className="board-stage">
          <div className="player-banner">
            <div className="pb-left">
              <img
                src={topAvatar || DEFAULT_AVATAR}
                alt={topPlayer?.username || 'Player'}
                className={`pb-avatar ${
                  orientation === 'w' ? 'pb-avatar-black' : 'pb-avatar-white'
                }`}
              />
              <span className="pb-name">
                {topPlayer?.username || (orientation === 'w' ? 'Black' : 'White')}
              </span>
              {topPlayer?.rating ? (
                <span className="pb-elo">({topPlayer.rating})</span>
              ) : null}
            </div>
            {review && (
              <span className="pb-acc">
                Accuracy:{' '}
                <strong>
                  {(orientation === 'w'
                    ? review.blackAccuracy
                    : review.whiteAccuracy
                  ).toFixed(1)}
                  %
                </strong>
              </span>
            )}
          </div>

          <div className="board-and-eval">
            <EvalBar evaluation={activeEval} orientation={orientation} />
            <ChessBoard
              fen={activeFen}
              orientation={orientation}
              lastMove={activeLastMove}
              classification={exploreFen ? null : currentMove?.classification ?? null}
              bestMoveUci={activeBestMoveUci}
              showBestArrow={showBestArrow}
              interactive={!analyzing}
              onUserMove={handleUserMove}
            />
          </div>

          <div className="player-banner">
            <div className="pb-left">
              <img
                src={bottomAvatar || DEFAULT_AVATAR}
                alt={bottomPlayer?.username || 'Player'}
                className={`pb-avatar ${
                  orientation === 'w' ? 'pb-avatar-white' : 'pb-avatar-black'
                }`}
              />
              <span className="pb-name">
                {bottomPlayer?.username || (orientation === 'w' ? 'White' : 'Black')}
              </span>
              {bottomPlayer?.rating ? (
                <span className="pb-elo">({bottomPlayer.rating})</span>
              ) : null}
            </div>
            {review && (
              <span className="pb-acc">
                Accuracy:{' '}
                <strong>
                  {(orientation === 'w'
                    ? review.whiteAccuracy
                    : review.blackAccuracy
                  ).toFixed(1)}
                  %
                </strong>
              </span>
            )}
          </div>
        </section>

        {/* Right Panel: Analysis Progress / Coach / Eval Graph / Moves / Report */}
        <section className="review-panel">
          {analyzing ? (
            <div className="analyzing-card">
              <Cpu size={32} className="pulse-icon" />
              <h3>Reviewing Your Moves...</h3>
              <p>
                Evaluating position {progress.done} of {progress.total} (Depth {depth})
              </p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="progress-pct">{pct}%</span>
            </div>
          ) : reviewError ? (
            <div className="error-banner">{reviewError}</div>
          ) : review ? (
            <>
              <div className="opening-banner" title={`${review.eco}: ${review.openingName}`}>
                <BookOpen size={15} className="opening-icon" />
                <span className="opening-eco">{review.eco}</span>
                <span className="opening-name">{review.openingName}</span>
              </div>

              <div className="panel-tabs">
                <button
                  type="button"
                  className={`panel-tab ${rightTab === 'review' ? 'active' : ''}`}
                  onClick={() => setRightTab('review')}
                >
                  <ListTree size={16} /> Game Review
                </button>
                <button
                  type="button"
                  className={`panel-tab ${rightTab === 'report' ? 'active' : ''}`}
                  onClick={() => setRightTab('report')}
                >
                  <BarChart3 size={16} /> Full Report
                </button>
              </div>

              {rightTab === 'review' ? (
                <div className="review-tab-content">
                  <CoachPanel
                    currentMove={currentMove}
                    openingName={review.openingName}
                    eco={review.eco}
                    introCommentary={introCommentary}
                    isExploring={Boolean(exploreFen)}
                    exploreEval={exploreEval}
                    exploreLoading={exploreLoading}
                    exploreSanHistory={exploreSanHistory}
                    showBestArrow={showBestArrow}
                    onToggleBestArrow={() => setShowBestArrow((v) => !v)}
                    voiceEnabled={voiceEnabled}
                    onToggleVoice={() => setVoiceEnabled((v) => !v)}
                    onResetExplore={resetExplore}
                  />

                  <EvalGraph
                    startEval={review.startEval}
                    moves={review.moves}
                    currentPly={currentPly}
                    onSelectPly={handleSelectPly}
                  />

                  <MoveList
                    moves={review.moves}
                    currentPly={currentPly}
                    onSelectPly={handleSelectPly}
                    onFlipBoard={() =>
                      setOrientation((o) => (o === 'w' ? 'b' : 'w'))
                    }
                  />
                </div>
              ) : (
                <GameSummary
                  review={review}
                  whiteName={selectedGame?.white.username || 'White'}
                  blackName={selectedGame?.black.username || 'Black'}
                  whiteRating={selectedGame?.white.rating}
                  blackRating={selectedGame?.black.rating}
                  officialAccuracies={selectedGame?.accuracies}
                />
              )}
            </>
          ) : (
            <div className="welcome-review-card">
              <div className="welcome-icon">♛</div>
              <h2>In-Depth Chess Game Review</h2>
              <p>
                Search any <strong>Chess.com username</strong> on the left and
                select a game to run an in-depth move-by-move review directly in
                your browser.
              </p>
              <ul className="feature-list">
                <li>
                  <strong>Accuracy % &amp; Estimated Rating</strong> (CAPS2-inspired)
                </li>
                <li>
                  <strong>Move Classifications:</strong> Brilliant (!!), Great (!),
                  Best, Inaccuracy, Mistake, Miss, Blunder (??)
                </li>
                <li>
                  <strong>Interactive Eval Graph &amp; Best-Move Arrows</strong>
                </li>
                <li>
                  <strong>Explore Mode:</strong> Play any alternative line on the
                  board for live engine evaluation
                </li>
              </ul>
            </div>
          )}
        </section>
      </main>
      )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default App;
