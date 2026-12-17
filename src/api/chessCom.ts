import type {
  ChessComGame,
  ChessComProfile,
  ChessComStats,
} from '../types/chess';

const BASE_URL = 'https://api.chess.com/pub';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });
  if (res.status === 404) {
    throw new Error('NOT_FOUND');
  }
  if (res.status === 429) {
    throw new Error('Chess.com API rate limit reached. Please wait a moment and try again.');
  }
  if (!res.ok) {
    throw new Error(`Chess.com API error (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function fetchPlayerProfile(username: string): Promise<ChessComProfile> {
  const clean = encodeURIComponent(username.trim().toLowerCase());
  try {
    return await fetchJson<ChessComProfile>(`${BASE_URL}/player/${clean}`);
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      throw new Error(`Player "${username.trim()}" was not found on Chess.com.`);
    }
    throw err;
  }
}

export async function fetchPlayerStats(username: string): Promise<ChessComStats> {
  const clean = encodeURIComponent(username.trim().toLowerCase());
  try {
    return await fetchJson<ChessComStats>(`${BASE_URL}/player/${clean}/stats`);
  } catch {
    return {};
  }
}

export async function fetchPlayerArchives(username: string): Promise<string[]> {
  const clean = encodeURIComponent(username.trim().toLowerCase());
  try {
    const data = await fetchJson<{ archives: string[] }>(
      `${BASE_URL}/player/${clean}/games/archives`
    );
    return (data.archives ?? []).slice().reverse(); // Newest first
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      throw new Error(`No game archives found for "${username.trim()}".`);
    }
    throw err;
  }
}

export async function fetchArchiveGames(archiveUrl: string): Promise<ChessComGame[]> {
  const data = await fetchJson<{ games: ChessComGame[] }>(archiveUrl);
  return (data.games ?? [])
    .filter((g) => g.rules === 'chess' && Boolean(g.pgn))
    .sort((a, b) => b.end_time - a.end_time);
}

export function formatArchiveLabel(archiveUrl: string): string {
  const parts = archiveUrl.split('/');
  const year = parts[parts.length - 2];
  const month = parts[parts.length - 1];
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function getGameResultForUser(
  game: ChessComGame,
  username: string
): 'win' | 'loss' | 'draw' {
  const lower = username.trim().toLowerCase();
  const isWhite = game.white.username.toLowerCase() === lower;
  const side = isWhite ? game.white : game.black;
  if (side.result === 'win') return 'win';
  if (
    ['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'].includes(
      side.result
    )
  ) {
    return 'draw';
  }
  return 'loss';
}
