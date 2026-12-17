// Compact opening book of common ECO move sequences (in SAN)
// Used to tag established theory moves as "Book" and identify openings.

export interface OpeningEntry {
  eco: string;
  name: string;
  moves: string[];
}

export const OPENING_BOOK: OpeningEntry[] = [
  // Open Games (1.e4 e5)
  { eco: 'C65', name: 'Ruy Lopez: Berlin Defense', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6'] },
  { eco: 'C78', name: 'Ruy Lopez: Morphy Defense', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7'] },
  { eco: 'C84', name: 'Ruy Lopez: Closed', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6'] },
  { eco: 'C60', name: 'Ruy Lopez', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'] },
  { eco: 'C53', name: 'Italian Game: Classical', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3'] },
  { eco: 'C55', name: 'Italian Game: Two Knights Defense', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd3', 'Bc5'] },
  { eco: 'C57', name: 'Italian Game: Fried Liver Attack', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5'] },
  { eco: 'C50', name: 'Italian Game', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'] },
  { eco: 'C45', name: 'Scotch Game', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Bc5'] },
  { eco: 'C44', name: 'Scotch Gambit', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4'] },
  { eco: 'C42', name: 'Petrov Defense', moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4'] },
  { eco: 'C41', name: 'Philidor Defense', moves: ['e4', 'e5', 'Nf3', 'd6', 'd4', 'exd4', 'Nxd4'] },
  { eco: 'C47', name: 'Four Knights Game', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6'] },
  { eco: 'C25', name: 'Vienna Game', moves: ['e4', 'e5', 'Nc3', 'Nc6', 'Bc4'] },
  { eco: 'C30', name: "King's Gambit", moves: ['e4', 'e5', 'f4', 'exf4'] },

  // Sicilian Defense (1.e4 c5)
  { eco: 'B90', name: 'Sicilian Defense: Najdorf', moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'] },
  { eco: 'B70', name: 'Sicilian Defense: Dragon', moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6'] },
  { eco: 'B60', name: 'Sicilian Defense: Classical', moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'Nc6'] },
  { eco: 'B33', name: 'Sicilian Defense: Sveshnikov', moves: ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'e5'] },
  { eco: 'B32', name: 'Sicilian Defense: Accelerated Dragon', moves: ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'g6'] },
  { eco: 'B23', name: 'Sicilian Defense: Closed', moves: ['e4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6'] },
  { eco: 'B22', name: 'Sicilian Defense: Alapin', moves: ['e4', 'c5', 'c3', 'd5', 'exd5', 'Qxd5'] },
  { eco: 'B20', name: 'Sicilian Defense', moves: ['e4', 'c5'] },

  // French, Caro-Kann, Pirc, Scandinavian
  { eco: 'C02', name: 'French Defense: Advance', moves: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6'] },
  { eco: 'C11', name: 'French Defense: Classical', moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6'] },
  { eco: 'C01', name: 'French Defense: Exchange', moves: ['e4', 'e6', 'd4', 'd5', 'exd5', 'exd5'] },
  { eco: 'C00', name: 'French Defense', moves: ['e4', 'e6', 'd4', 'd5'] },
  { eco: 'B12', name: 'Caro-Kann Defense: Advance', moves: ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5'] },
  { eco: 'B18', name: 'Caro-Kann Defense: Classical', moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'] },
  { eco: 'B13', name: 'Caro-Kann Defense: Exchange', moves: ['e4', 'c6', 'd4', 'd5', 'exd5', 'cxd5'] },
  { eco: 'B10', name: 'Caro-Kann Defense', moves: ['e4', 'c6', 'd4', 'd5'] },
  { eco: 'B01', name: 'Scandinavian Defense', moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5'] },
  { eco: 'B07', name: 'Pirc Defense', moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6'] },
  { eco: 'B06', name: 'Modern Defense', moves: ['e4', 'g6', 'd4', 'Bg7'] },
  { eco: 'B02', name: "Alekhine's Defense", moves: ['e4', 'Nf6', 'e5', 'Nd5'] },

  // Closed & Semi-Closed Games (1.d4)
  { eco: 'D37', name: "Queen's Gambit Declined", moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Nf3', 'Be7'] },
  { eco: 'D20', name: "Queen's Gambit Accepted", moves: ['d4', 'd5', 'c4', 'dxc4', 'e3', 'Nf6'] },
  { eco: 'D10', name: 'Slav Defense', moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4'] },
  { eco: 'D06', name: "Queen's Gambit", moves: ['d4', 'd5', 'c4'] },
  { eco: 'D02', name: 'London System', moves: ['d4', 'd5', 'Nf3', 'Nf6', 'Bf4', 'e6', 'e3'] },
  { eco: 'D00', name: 'London System', moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nf3'] },
  { eco: 'A45', name: 'Trompowsky Attack', moves: ['d4', 'Nf6', 'Bg5'] },
  { eco: 'E60', name: "King's Indian Defense", moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O'] },
  { eco: 'D85', name: 'Grünfeld Defense', moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'cxd5', 'Nxd5'] },
  { eco: 'E20', name: 'Nimzo-Indian Defense', moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'] },
  { eco: 'E15', name: "Queen's Indian Defense", moves: ['d4', 'Nf6', 'c4', 'e6', 'Nf3', 'b6'] },
  { eco: 'E00', name: 'Catalan Opening', moves: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2'] },
  { eco: 'A57', name: 'Benko Gambit', moves: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5'] },
  { eco: 'A80', name: 'Dutch Defense', moves: ['d4', 'f5', 'c4', 'Nf6', 'g3', 'e6'] },

  // Flank Openings
  { eco: 'A20', name: 'English Opening', moves: ['c4', 'e5', 'Nc3', 'Nf6'] },
  { eco: 'A10', name: 'English Opening', moves: ['c4', 'c5', 'Nc3', 'Nc6'] },
  { eco: 'A04', name: 'Réti Opening', moves: ['Nf3', 'd5', 'c4', 'e6'] },
  { eco: 'A06', name: 'Réti Opening', moves: ['Nf3', 'd5', 'g3', 'Nf6', 'Bg2'] },
];

export function detectOpeningFromMoves(
  sanMoves: string[],
  pgnHeaders: Record<string, string | null>
): { bookPlies: number; openingName: string; eco: string } {
  let bestMatch: OpeningEntry | null = null;
  let maxMatchedPlies = 0;

  for (const entry of OPENING_BOOK) {
    let matched = 0;
    for (let i = 0; i < entry.moves.length && i < sanMoves.length; i++) {
      if (sanMoves[i] === entry.moves[i]) {
        matched++;
      } else {
        break;
      }
    }
    if (matched === entry.moves.length && matched > maxMatchedPlies) {
      maxMatchedPlies = matched;
      bestMatch = entry;
    }
  }

  // Also check partial prefix match if no full entry matched
  if (!bestMatch && sanMoves.length >= 2) {
    for (const entry of OPENING_BOOK) {
      let matched = 0;
      for (let i = 0; i < entry.moves.length && i < sanMoves.length; i++) {
        if (sanMoves[i] === entry.moves[i]) matched++;
        else break;
      }
      if (matched >= 2 && matched > maxMatchedPlies) {
        maxMatchedPlies = matched;
        bestMatch = entry;
      }
    }
  }

  const headerEco = pgnHeaders.ECO || bestMatch?.eco || 'A00';
  let headerOpening = pgnHeaders.Opening || bestMatch?.name || 'Unknown Opening';

  // Chess.com PGNs often have ECOUrl like "https://www.chess.com/openings/Ruy-Lopez-Morphy-Defense-5.O-O"
  if (!pgnHeaders.Opening && pgnHeaders.ECOUrl) {
    const slug = pgnHeaders.ECOUrl.split('/openings/')[1];
    if (slug) {
      const words = slug
        .split('-')
        .filter((part) => !/^\d+\./.test(part) && !/^[NBRQK]?[a-h]?[1-8]?x?[a-h][1-8]/.test(part) && part !== 'O');
      if (words.length > 0) {
        headerOpening = words
          .join(' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
      }
    }
  }

  return {
    bookPlies: maxMatchedPlies,
    openingName: headerOpening,
    eco: headerEco,
  };
}
