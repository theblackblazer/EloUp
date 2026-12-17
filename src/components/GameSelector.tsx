import React, { useState } from 'react';
import {
  Search,
  Zap,
  Clock,
  Flame,
  Calendar,
  Trophy,
  FileText,
  Loader2,
} from 'lucide-react';
import type {
  ChessComGame,
  ChessComProfile,
  ChessComStats,
} from '../types/chess';
import {
  formatArchiveLabel,
  getGameResultForUser,
} from '../api/chessCom';

interface GameSelectorProps {
  username: string;
  profile: ChessComProfile | null;
  stats: ChessComStats | null;
  archives: string[];
  selectedArchive: string;
  games: ChessComGame[];
  loading: boolean;
  error: string | null;
  selectedGameUrl: string | null;
  depth: number;
  onDepthChange: (depth: number) => void;
  onSearchUser: (username: string) => void;
  onSelectArchive: (archiveUrl: string) => void;
  onSelectGame: (game: ChessComGame) => void;
  onSubmitCustomPgn: (pgn: string) => void;
}

const PRESETS = ['Hikaru', 'MagnusCarlsen', 'GothamChess', 'DanielNaroditsky'];

export const GameSelector: React.FC<GameSelectorProps> = ({
  username,
  profile,
  stats,
  archives,
  selectedArchive,
  games,
  loading,
  error,
  selectedGameUrl,
  depth,
  onDepthChange,
  onSearchUser,
  onSelectArchive,
  onSelectGame,
  onSubmitCustomPgn,
}) => {
  const [inputUser, setInputUser] = useState(username);
  const [timeFilter, setTimeFilter] = useState<string>('all');
  const [resultFilter, setResultFilter] = useState<string>('all');
  const [showPgnInput, setShowPgnInput] = useState(false);
  const [pgnText, setPgnText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUser.trim()) return;
    onSearchUser(inputUser.trim());
  };

  const filteredGames = games.filter((g) => {
    if (timeFilter !== 'all' && g.time_class !== timeFilter) return false;
    if (resultFilter !== 'all' && profile) {
      const res = getGameResultForUser(g, profile.username);
      if (res !== resultFilter) return false;
    }
    return true;
  });

  const renderTimeIcon = (tc: ChessComGame['time_class']) => {
    switch (tc) {
      case 'bullet':
        return <Flame size={14} className="tc-bullet" />;
      case 'blitz':
        return <Zap size={14} className="tc-blitz" />;
      case 'rapid':
        return <Clock size={14} className="tc-rapid" />;
      default:
        return <Calendar size={14} className="tc-daily" />;
    }
  };

  return (
    <aside className="sidebar-panel">
      {/* Search Box */}
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            value={inputUser}
            onChange={(e) => setInputUser(e.target.value)}
            placeholder="Enter Chess.com username..."
            className="search-input"
          />
        </div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <Loader2 size={16} className="spin" /> : 'Fetch'}
        </button>
      </form>

      {/* Quick Presets + PGN toggle */}
      <div className="presets-row">
        <span className="presets-label">Try:</span>
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            className="preset-chip"
            onClick={() => {
              setInputUser(p);
              onSearchUser(p);
            }}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          className={`preset-chip pgn-chip ${showPgnInput ? 'active' : ''}`}
          onClick={() => setShowPgnInput((v) => !v)}
          title="Paste custom PGN"
        >
          <FileText size={12} /> PGN
        </button>
      </div>

      {/* Custom PGN Box */}
      {showPgnInput && (
        <div className="pgn-box">
          <textarea
            value={pgnText}
            onChange={(e) => setPgnText(e.target.value)}
            placeholder="Paste any PGN here..."
            rows={4}
            className="pgn-textarea"
          />
          <button
            type="button"
            className="btn-primary btn-sm"
            disabled={!pgnText.trim()}
            onClick={() => {
              onSubmitCustomPgn(pgnText);
              setShowPgnInput(false);
            }}
          >
            Review PGN
          </button>
        </div>
      )}

      {/* Engine Depth Selector */}
      <div className="depth-bar">
        <span className="depth-label">Review Depth:</span>
        <div className="depth-pills">
          {[
            { label: 'Fast (D10)', value: 10 },
            { label: 'Standard (D14)', value: 14 },
            { label: 'Deep (D17)', value: 17 },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`depth-pill ${depth === opt.value ? 'active' : ''}`}
              onClick={() => onDepthChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Player Profile Card */}
      {profile && (
        <div className="profile-card">
          <img
            src={
              profile.avatar ||
              'https://www.chess.com/bundles/web/images/user-image.007dad08.svg'
            }
            alt={profile.username}
            className="profile-avatar"
          />
          <div className="profile-info">
            <div className="profile-name-line">
              {profile.title && <span className="gm-title">{profile.title}</span>}
              <span className="profile-username">{profile.username}</span>
            </div>
            <div className="profile-ratings">
              {stats?.chess_rapid?.last.rating && (
                <span title="Rapid Rating">
                  <Clock size={12} /> {stats.chess_rapid.last.rating}
                </span>
              )}
              {stats?.chess_blitz?.last.rating && (
                <span title="Blitz Rating">
                  <Zap size={12} /> {stats.chess_blitz.last.rating}
                </span>
              )}
              {stats?.chess_bullet?.last.rating && (
                <span title="Bullet Rating">
                  <Flame size={12} /> {stats.chess_bullet.last.rating}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Archive Month & Filters */}
      {archives.length > 0 && (
        <div className="filters-bar">
          <select
            value={selectedArchive}
            onChange={(e) => onSelectArchive(e.target.value)}
            className="filter-select"
            aria-label="Select Month"
          >
            {archives.slice(0, 24).map((url) => (
              <option key={url} value={url}>
                {formatArchiveLabel(url)}
              </option>
            ))}
          </select>

          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="filter-select"
            aria-label="Filter by time control"
          >
            <option value="all">All Speeds</option>
            <option value="rapid">Rapid</option>
            <option value="blitz">Blitz</option>
            <option value="bullet">Bullet</option>
            <option value="daily">Daily</option>
          </select>

          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="filter-select"
            aria-label="Filter by result"
          >
            <option value="all">All Results</option>
            <option value="win">Wins</option>
            <option value="loss">Losses</option>
            <option value="draw">Draws</option>
          </select>
        </div>
      )}

      {/* Games List */}
      <div className="games-list">
        {loading && games.length === 0 ? (
          <div className="empty-state">
            <Loader2 size={24} className="spin" />
            <span>Loading games from Chess.com...</span>
          </div>
        ) : filteredGames.length === 0 ? (
          <div className="empty-state">
            <Trophy size={24} className="muted-icon" />
            <span>
              {profile
                ? 'No matching games found in this month.'
                : 'Enter a Chess.com username above to load games.'}
            </span>
          </div>
        ) : (
          filteredGames.map((game) => {
            const activeUser = profile?.username || username;
            const res = getGameResultForUser(game, activeUser);
            const isSelected = selectedGameUrl === game.url;
            const dateStr = new Date(game.end_time * 1000).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });

            return (
              <button
                key={game.url}
                type="button"
                className={`game-item ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectGame(game)}
              >
                <div className="game-item-left">
                  <span className={`result-pill res-${res}`}>
                    {res === 'win' ? 'W' : res === 'loss' ? 'L' : 'D'}
                  </span>
                  <div className="game-players">
                    <div className="game-player-row">
                      <span className="mini-sq white-sq" />
                      <span className="gp-name">{game.white.username}</span>
                      <span className="gp-elo">{game.white.rating}</span>
                    </div>
                    <div className="game-player-row">
                      <span className="mini-sq black-sq" />
                      <span className="gp-name">{game.black.username}</span>
                      <span className="gp-elo">{game.black.rating}</span>
                    </div>
                  </div>
                </div>
                <div className="game-item-right">
                  <span className="game-tc">
                    {renderTimeIcon(game.time_class)}
                    <span>{game.time_class}</span>
                  </span>
                  <span className="game-date">{dateStr}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};
