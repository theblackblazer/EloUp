export type LessonLevel = 'beginner' | 'intermediate' | 'advanced';

export interface LessonStep {
  /** Move in SAN for the student to play */
  studentSan: string;
  /** Coach explanation shown BEFORE the student plays (or as the prompt) */
  prompt: string;
  /** Coach praise & tactical/positional explanation AFTER the student plays the right move */
  successCoach: string;
  /** Optional opponent reply in SAN after the student's move */
  opponentSan?: string;
  /** Coach note explaining the opponent's reply */
  opponentCoach?: string;
}

export interface OpeningLesson {
  id: string;
  level: LessonLevel;
  title: string;
  eco: string;
  masterGames: number;
  playerColor: 'w' | 'b';
  tagline: string;
  introCoach: string;
  completionCoach: string;
  /** Optional setup moves before the student's first turn (in SAN) */
  setupMoves?: string[];
  steps: LessonStep[];
}

export const OPENING_LESSONS: OpeningLesson[] = [
  // 1. Sicilian Defense — 71,308 games
  {
    id: 'sicilian-defense',
    level: 'advanced',
    title: 'Sicilian Defense',
    eco: 'B20',
    masterGames: 71308,
    playerColor: 'b',
    tagline: '1.e4 c5 — The #1 fighting defense against 1.e4, creating immediate asymmetry.',
    introCoach:
      "The Sicilian Defense is the most popular and combative response to 1.e4. Instead of mirroring e5, you fight for d4 from the flank!",
    completionCoach:
      'Strong Sicilian setup! You have an open c-file, active minor pieces, and dynamic counterplay.',
    setupMoves: ['e4'],
    steps: [
      {
        studentSan: 'c5',
        prompt: 'Meet 1.e4 asymmetrically with c5 to control d4.',
        successCoach: 'Signature Sicilian! You trade a flank pawn for a central one if White plays d4.',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops the knight toward the center.',
      },
      {
        studentSan: 'd6',
        prompt: 'Play d6 to guard e5 and open the c8 bishop.',
        successCoach: 'Flexible and solid—keeping options open for Najdorf or Dragon.',
        opponentSan: 'd4',
        opponentCoach: 'White opens the center with d4.',
      },
      {
        studentSan: 'cxd4',
        prompt: 'Capture on d4 to open the c-file!',
        successCoach: 'Clean! You gain two central pawns vs White’s one.',
        opponentSan: 'Nxd4',
        opponentCoach: 'White recaptures in the center.',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Develop your knight with tempo, attacking e4.',
        successCoach: 'Forces White to defend e4 with Nc3.',
        opponentSan: 'Nc3',
        opponentCoach: 'White defends e4 with Nc3.',
      },
      {
        studentSan: 'a6',
        prompt: 'Play a6 (the Najdorf) to stop Bb5+ and Ndb5.',
        successCoach: 'Textbook! Preparing ...e5 or ...e6 and queenside expansion.',
      },
    ],
  },

  // 2. Ruy Lopez — 34,999 games
  {
    id: 'ruy-lopez',
    level: 'intermediate',
    title: 'Ruy Lopez',
    eco: 'C60',
    masterGames: 34999,
    playerColor: 'w',
    tagline: '1.e4 e5 2.Nf3 Nc6 3.Bb5 — Classical Spanish pressure on Black’s center.',
    introCoach:
      "The Ruy Lopez is a favorite of World Champions. You pressure the c6 knight that defends e5 and build a lasting central initiative.",
    completionCoach:
      'Masterful Spanish setup! Your rook on e1 backs up e4 while your bishop eyes Black’s king.',
    steps: [
      {
        studentSan: 'e4',
        prompt: 'Claim the center with e4.',
        successCoach: 'Strong central stake.',
        opponentSan: 'e5',
        opponentCoach: 'Black mirrors with e5.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3 and attack e5.',
        successCoach: 'Forcing Black to defend.',
        opponentSan: 'Nc6',
        opponentCoach: 'Black defends e5 with Nc6.',
      },
      {
        studentSan: 'Bb5',
        prompt: 'Play Bb5 to enter the Ruy Lopez!',
        successCoach: 'Classic Spanish—pressuring the defender of e5.',
        opponentSan: 'a6',
        opponentCoach: 'Black plays the Morphy Defense (a6).',
      },
      {
        studentSan: 'Ba4',
        prompt: 'Retreat to a4, keeping pressure on the diagonal.',
        successCoach: 'Smart! You stay on the a4–e8 diagonal.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black counter-attacks e4.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside—e4 is indirectly defended by Re1 tactics!',
        successCoach: 'Confident and principled.',
        opponentSan: 'Be7',
        opponentCoach: 'Black develops Be7.',
      },
      {
        studentSan: 'Re1',
        prompt: 'Bring your rook to e1 to back up e4.',
        successCoach: 'Textbook Ruy Lopez! Now c3 and d4 are coming next.',
      },
    ],
  },

  // 3. English Opening — 34,489 games
  {
    id: 'english-opening',
    level: 'advanced',
    title: 'English Opening',
    eco: 'A10',
    masterGames: 34489,
    playerColor: 'w',
    tagline: '1.c4 — Flexible flank opening controlling d5 from the side.',
    introCoach:
      "The English Opening starts with 1.c4, fighting for the d5 square while keeping your central pawns flexible.",
    completionCoach:
      'Grandmaster control! Your g2 bishop dominates the long diagonal.',
    steps: [
      {
        studentSan: 'c4',
        prompt: 'Open on the flank with c4.',
        successCoach: 'Clamping down on d5 immediately.',
        opponentSan: 'e5',
        opponentCoach: 'Black takes central space with e5.',
      },
      {
        studentSan: 'Nc3',
        prompt: 'Add more control over d5 with Nc3.',
        successCoach: 'Tightening your grip on the dark squares.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black develops Nf6.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3 and attack e5.',
        successCoach: 'Good!',
        opponentSan: 'Nc6',
        opponentCoach: 'Black defends e5.',
      },
      {
        studentSan: 'g3',
        prompt: 'Prepare to fianchetto your bishop with g3.',
        successCoach: 'Aiming for the h1–a8 diagonal.',
        opponentSan: 'd5',
        opponentCoach: 'Black breaks in the center with d5.',
      },
      {
        studentSan: 'cxd5',
        prompt: 'Trade your c-pawn for Black’s central d-pawn.',
        successCoach: 'Now you have an extra central pawn.',
        opponentSan: 'Nxd5',
        opponentCoach: 'Black recaptures with the knight.',
      },
      {
        studentSan: 'Bg2',
        prompt: 'Fianchetto to g2 with tempo on d5!',
        successCoach: 'Clinical! Your bishop rules the diagonal.',
      },
    ],
  },

  // 4. Queen's Gambit Declined — 27,163 games
  {
    id: 'queens-gambit-declined',
    level: 'intermediate',
    title: "Queen's Gambit Declined",
    eco: 'D30',
    masterGames: 27163,
    playerColor: 'w',
    tagline: '1.d4 d5 2.c4 e6 — Classical battle for central space and the d5 pawn.',
    introCoach:
      "In the Queen's Gambit Declined, White challenges Black's d5 pawn with c4 and pins the f6 defender with Bg5.",
    completionCoach:
      'Textbook QGD! Harmonious development with lasting central pressure.',
    steps: [
      {
        studentSan: 'd4',
        prompt: 'Open with d4.',
        successCoach: 'Strong central stake.',
        opponentSan: 'd5',
        opponentCoach: 'Black responds with d5.',
      },
      {
        studentSan: 'c4',
        prompt: 'Challenge d5 immediately with c4!',
        successCoach: 'The Queen’s Gambit!',
        opponentSan: 'e6',
        opponentCoach: 'Black declines with e6.',
      },
      {
        studentSan: 'Nc3',
        prompt: 'Add pressure to d5 with Nc3.',
        successCoach: 'Increasing central tension.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black guards d5 with Nf6.',
      },
      {
        studentSan: 'Bg5',
        prompt: 'Pin the f6 knight with Bg5!',
        successCoach: 'Clinical pin on the defender of d5.',
        opponentSan: 'Be7',
        opponentCoach: 'Black unpins with Be7.',
      },
      {
        studentSan: 'e3',
        prompt: 'Support d4 and free your light-squared bishop with e3.',
        successCoach: 'Solid and flexible.',
        opponentSan: 'O-O',
        opponentCoach: 'Black castles.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3 and prepare to castle.',
        successCoach: 'Clean QGD development!',
      },
    ],
  },

  // 5. King's Indian Defense — 19,896 games
  {
    id: 'kings-indian-defense',
    level: 'advanced',
    title: "King's Indian Defense",
    eco: 'E60',
    masterGames: 19896,
    playerColor: 'b',
    tagline: '1.d4 Nf6 2.c4 g6 3.Nc3 — Let White build a center, then unleash a kingside storm.',
    introCoach:
      "The King's Indian is a dynamic counter-attacking defense. You fianchetto on g7, castle, and strike back with ...e5 and ...f5!",
    completionCoach:
      'Classic KID setup! Next you’ll push ...f5 for a roaring kingside attack.',
    setupMoves: ['d4'],
    steps: [
      {
        studentSan: 'Nf6',
        prompt: 'Meet 1.d4 flexibly with Nf6.',
        successCoach: 'Hypermodern control of e4 and d5.',
        opponentSan: 'c4',
        opponentCoach: 'White expands with c4.',
      },
      {
        studentSan: 'g6',
        prompt: 'Prepare to fianchetto your dark-squared bishop with g6.',
        successCoach: 'Setting up the dragon bishop!',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3.',
      },
      {
        studentSan: 'Bg7',
        prompt: 'Place your bishop on g7.',
        successCoach: 'Slicing through the h8–a1 diagonal!',
        opponentSan: 'e4',
        opponentCoach: 'White builds a massive pawn center.',
      },
      {
        studentSan: 'd6',
        prompt: 'Play d6 to stop e5 and prepare ...e5 yourself.',
        successCoach: 'Essential central control.',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside!',
        successCoach: 'King is safe—ready to strike.',
        opponentSan: 'Be2',
        opponentCoach: 'White plays Be2.',
      },
      {
        studentSan: 'e5',
        prompt: 'Strike the center with e5!',
        successCoach: 'Classic KID break!',
      },
    ],
  },

  // 6. French Defense — 19,883 games
  {
    id: 'french-defense',
    level: 'intermediate',
    title: 'French Defense',
    eco: 'C00',
    masterGames: 19883,
    playerColor: 'b',
    tagline: '1.e4 e6 — Tough pawn chain that counter-attacks White’s center with ...c5.',
    introCoach:
      "In the French Defense, you challenge e4 with ...d5 and systematically attack the base of White's pawn chain with ...c5!",
    completionCoach:
      'Classic French strategy! Now strike d4 with ...c5 and ...Nc6.',
    setupMoves: ['e4'],
    steps: [
      {
        studentSan: 'e6',
        prompt: 'Prepare ...d5 solidly with e6.',
        successCoach: 'Entering the French Defense!',
        opponentSan: 'd4',
        opponentCoach: 'White claims the full center.',
      },
      {
        studentSan: 'd5',
        prompt: 'Challenge e4 immediately with d5.',
        successCoach: 'Forcing White to commit in the center.',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3.',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Attack e4 with Nf6!',
        successCoach: 'Pressuring e4 and d5.',
        opponentSan: 'Bg5',
        opponentCoach: 'White pins your knight.',
      },
      {
        studentSan: 'Be7',
        prompt: 'Break the pin calmly with Be7.',
        successCoach: 'Solid and clean.',
        opponentSan: 'e5',
        opponentCoach: 'White pushes e5, kicking your knight.',
      },
      {
        studentSan: 'Nfd7',
        prompt: 'Retreat to d7 to prepare the ...c5 pawn break!',
        successCoach: 'Textbook French maneuver!',
      },
    ],
  },

  // 7. Nimzo-Indian Defense — 18,623 games
  {
    id: 'nimzo-indian-defense',
    level: 'advanced',
    title: 'Nimzo-Indian Defense',
    eco: 'E20',
    masterGames: 18623,
    playerColor: 'b',
    tagline: '1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 — Pin c3 immediately to fight for the dark squares.',
    introCoach:
      "The Nimzo-Indian is one of Black's highest-scoring defenses to 1.d4. Pin the c3 knight right away to control e4!",
    completionCoach:
      'Grandmaster Nimzo setup! You have fast castling and strong pressure on d4.',
    setupMoves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3'],
    steps: [
      {
        studentSan: 'Bb4',
        prompt: 'Pin the c3 knight immediately with Bb4!',
        successCoach: 'Signature Nimzo-Indian—preventing e4.',
        opponentSan: 'e3',
        opponentCoach: 'White plays the Rubinstein e3.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside right away!',
        successCoach: 'Fast king safety.',
        opponentSan: 'Bd3',
        opponentCoach: 'White develops Bd3.',
      },
      {
        studentSan: 'd5',
        prompt: 'Stake central space with d5.',
        successCoach: 'Strong central anchor.',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'c5',
        prompt: 'Challenge d4 immediately with c5!',
        successCoach: 'Textbook Nimzo counterplay!',
      },
    ],
  },

  // 8. Caro-Kann Defense — 17,008 games
  {
    id: 'caro-kann-defense',
    level: 'intermediate',
    title: 'Caro-Kann Defense',
    eco: 'B10',
    masterGames: 17008,
    playerColor: 'b',
    tagline: '1.e4 c6 — Ultra-solid defense keeping your light-squared bishop free.',
    introCoach:
      "In the Caro-Kann, you support ...d5 with c6 so your c8 bishop can escape to f5 before you play ...e6!",
    completionCoach:
      'Rock-solid Caro-Kann! Your bishop is safely tucked on g6 with zero weaknesses.',
    setupMoves: ['e4'],
    steps: [
      {
        studentSan: 'c6',
        prompt: 'Prepare ...d5 without blocking your c8 bishop by playing c6.',
        successCoach: 'Signature Caro-Kann!',
        opponentSan: 'd4',
        opponentCoach: 'White grabs the center.',
      },
      {
        studentSan: 'd5',
        prompt: 'Strike the center with d5.',
        successCoach: 'Strong central challenge.',
        opponentSan: 'Nc3',
        opponentCoach: 'White defends e4.',
      },
      {
        studentSan: 'dxe4',
        prompt: 'Capture on e4.',
        successCoach: 'Opening lines for your pieces.',
        opponentSan: 'Nxe4',
        opponentCoach: 'White recaptures.',
      },
      {
        studentSan: 'Bf5',
        prompt: 'Develop your bishop to f5 with tempo on the knight!',
        successCoach: 'The point of the Caro-Kann!',
        opponentSan: 'Ng3',
        opponentCoach: 'White chases your bishop.',
      },
      {
        studentSan: 'Bg6',
        prompt: 'Tuck your bishop safely on g6.',
        successCoach: 'Textbook Classical Caro-Kann!',
      },
    ],
  },

  // 9. Slav Defense — 16,835 games
  {
    id: 'slav-defense',
    level: 'intermediate',
    title: 'Slav Defense',
    eco: 'D10',
    masterGames: 16835,
    playerColor: 'b',
    tagline: '1.d4 d5 2.c4 c6 — Defend d5 solidly while keeping the c8 bishop active.',
    introCoach:
      "The Slav Defense supports d5 with c6 so your light-squared bishop can jump out to f5!",
    completionCoach:
      'Super clean Slav! Your bishop is active on f5 and your structure is rock-solid.',
    setupMoves: ['d4', 'd5', 'c4'],
    steps: [
      {
        studentSan: 'c6',
        prompt: 'Support d5 with c6.',
        successCoach: 'Entering the Slav Defense!',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Develop Nf6.',
        successCoach: 'Reinforcing d5 and e4.',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3.',
      },
      {
        studentSan: 'dxc4',
        prompt: 'Capture on c4 now that Nc3 is committed!',
        successCoach: 'Sharp timing!',
        opponentSan: 'a4',
        opponentCoach: 'White stops ...b5 with a4.',
      },
      {
        studentSan: 'Bf5',
        prompt: 'Bring your bishop out to f5!',
        successCoach: 'Textbook Slav!',
      },
    ],
  },

  // 10. Indian Defense — 15,150 games
  {
    id: 'indian-defense',
    level: 'beginner',
    title: 'Indian Defense',
    eco: 'A50',
    masterGames: 15150,
    playerColor: 'b',
    tagline: '1.d4 Nf6 — Hypermodern response stopping 2.e4 and keeping all plans open.',
    introCoach:
      "By meeting 1.d4 with 1...Nf6, you prevent White from playing 2.e4 immediately and keep flexible options like the King's Indian, Nimzo, or Queen's Indian.",
    completionCoach:
      'Flexible and solid! You’re ready to transpose into your favorite Indian system.',
    setupMoves: ['d4'],
    steps: [
      {
        studentSan: 'Nf6',
        prompt: 'Stop 2.e4 by developing your knight to f6!',
        successCoach: 'Hypermodern control of e4 and d5.',
        opponentSan: 'c4',
        opponentCoach: 'White expands with c4.',
      },
      {
        studentSan: 'e6',
        prompt: 'Play e6 to open your dark-squared bishop and control d5.',
        successCoach: 'Solid and flexible.',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'b6',
        prompt: 'Prepare to fianchetto your queenside bishop to b7!',
        successCoach: 'Aiming down the long a8–h1 diagonal!',
      },
    ],
  },

  // 11. Italian Game — 12,374 games
  {
    id: 'italian-game',
    level: 'beginner',
    title: 'Italian Game',
    eco: 'C50',
    masterGames: 12374,
    playerColor: 'w',
    tagline: '1.e4 e5 2.Nf3 Nc6 3.Bc4 — Rapid development targeting the weak f7 square.',
    introCoach:
      "The Italian Game is the gold standard for learning chess principles: control the center, aim at f7, and castle early!",
    completionCoach:
      'Awesome job! Rock-solid center, active bishop, and a safe king.',
    steps: [
      {
        studentSan: 'e4',
        prompt: 'Claim the center with e4.',
        successCoach: 'Great start!',
        opponentSan: 'e5',
        opponentCoach: 'Black mirrors e5.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3 and attack e5.',
        successCoach: 'Developing with tempo!',
        opponentSan: 'Nc6',
        opponentCoach: 'Black defends e5.',
      },
      {
        studentSan: 'Bc4',
        prompt: 'Aim your bishop at f7 with Bc4!',
        successCoach: 'Spot on—eyeing the weakest point in Black’s camp.',
        opponentSan: 'Bc5',
        opponentCoach: 'Black plays Bc5 (Giuoco Piano).',
      },
      {
        studentSan: 'c3',
        prompt: 'Prepare d4 with c3.',
        successCoach: 'Smart preparation!',
        opponentSan: 'Nf6',
        opponentCoach: 'Black attacks e4.',
      },
      {
        studentSan: 'd3',
        prompt: 'Defend e4 calmly with d3.',
        successCoach: 'Solid and clean.',
        opponentSan: 'O-O',
        opponentCoach: 'Black castles.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside to complete your opening!',
        successCoach: 'Textbook Italian Game!',
      },
    ],
  },

  // 12. Queen's Indian Defense — 11,942 games
  {
    id: 'queens-indian-defense',
    level: 'intermediate',
    title: "Queen's Indian Defense",
    eco: 'E15',
    masterGames: 11942,
    playerColor: 'b',
    tagline: '1.d4 Nf6 2.c4 e6 3.Nf3 b6 — Control e4 from afar with a b7 fianchetto.',
    introCoach:
      "When White avoids Nc3 with 3.Nf3, you can't pin with ...Bb4. Instead, fianchetto your bishop on b7 to dominate e4!",
    completionCoach:
      'Clean Queen’s Indian! Your b7 bishop controls the center from a distance.',
    setupMoves: ['d4', 'Nf6', 'c4', 'e6', 'Nf3'],
    steps: [
      {
        studentSan: 'b6',
        prompt: 'Prepare ...Bb7 by playing b6.',
        successCoach: 'Classic Queen’s Indian!',
        opponentSan: 'g3',
        opponentCoach: 'White also prepares to fianchetto with g3.',
      },
      {
        studentSan: 'Bb7',
        prompt: 'Place your bishop on b7, slicing across the board.',
        successCoach: 'Dominating the a8–h1 diagonal!',
        opponentSan: 'Bg2',
        opponentCoach: 'White fianchettoes on g2.',
      },
      {
        studentSan: 'Be7',
        prompt: 'Develop Be7 to prepare castling.',
        successCoach: 'Harmonious development.',
        opponentSan: 'O-O',
        opponentCoach: 'White castles.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside!',
        successCoach: 'Solid and balanced!',
      },
    ],
  },

  // 13. Semi-Slav Defense — 11,063 games
  {
    id: 'semi-slav-defense',
    level: 'advanced',
    title: 'Semi-Slav Defense',
    eco: 'D43',
    masterGames: 11063,
    playerColor: 'b',
    tagline: '1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 — Combines Slav and QGD for rich tactical fights.',
    introCoach:
      "The Semi-Slav builds an iron triangle (c6–d5–e6) while preparing explosive queenside counterplay with ...dxc4 and ...b5!",
    completionCoach:
      'Sharp Semi-Slav setup! Ready for dynamic battles.',
    setupMoves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3'],
    steps: [
      {
        studentSan: 'e6',
        prompt: 'Complete the Semi-Slav triangle with e6!',
        successCoach: 'Rock-solid center, ready to unleash ...dxc4 and ...b5.',
        opponentSan: 'e3',
        opponentCoach: 'White plays the solid Meran e3.',
      },
      {
        studentSan: 'Nbd7',
        prompt: 'Develop your knight to d7, supporting ...e5 or ...c5.',
        successCoach: 'Flexible and strong!',
        opponentSan: 'Bd3',
        opponentCoach: 'White develops Bd3.',
      },
      {
        studentSan: 'dxc4',
        prompt: 'Capture on c4 to win a tempo on White’s bishop!',
        successCoach: 'Classic Meran timing!',
        opponentSan: 'Bxc4',
        opponentCoach: 'White recaptures.',
      },
      {
        studentSan: 'b5',
        prompt: 'Expand on the queenside with b5, kicking the bishop!',
        successCoach: 'Textbook Meran Semi-Slav!',
      },
    ],
  },

  // 14. Queen's Pawn Game — 9,813 games
  {
    id: 'queens-pawn-game',
    level: 'beginner',
    title: "Queen's Pawn Game",
    eco: 'D00',
    masterGames: 9813,
    playerColor: 'w',
    tagline: '1.d4 — Solid, strategic central opening leading to rich positional play.',
    introCoach:
      "1.d4 immediately claims the center with a protected pawn (already guarded by your Queen!) and avoids early sharp gambits.",
    completionCoach:
      'Clean and principled! You have a strong center and natural development.',
    steps: [
      {
        studentSan: 'd4',
        prompt: 'Open with d4 to claim the center.',
        successCoach: 'Solid start—d4 is already defended by your Queen.',
        opponentSan: 'd5',
        opponentCoach: 'Black responds with d5.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop your kingside knight to f3.',
        successCoach: 'Controlling e5 and preparing castling.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black develops Nf6.',
      },
      {
        studentSan: 'e3',
        prompt: 'Support d4 and open your light-squared bishop with e3.',
        successCoach: 'Keeping a solid pawn structure.',
        opponentSan: 'e6',
        opponentCoach: 'Black plays e6.',
      },
      {
        studentSan: 'Bd3',
        prompt: 'Place your bishop on the active d3 diagonal!',
        successCoach: 'Eyeing the kingside cleanly.',
      },
    ],
  },

  // 15. Catalan Opening — 9,003 games
  {
    id: 'catalan-opening',
    level: 'advanced',
    title: 'Catalan Opening',
    eco: 'E04',
    masterGames: 9003,
    playerColor: 'w',
    tagline: '1.d4 Nf6 2.c4 e6 3.g3 — Combine Queen’s Gambit space with a laser bishop on g2.',
    introCoach:
      "The Catalan is a Grandmaster favorite—pairing c4/d4 space with a fianchettoed g2 bishop that pressures Black's queenside all game.",
    completionCoach:
      'Superb Catalan! You’ll regain c4 with huge positional pressure.',
    steps: [
      {
        studentSan: 'd4',
        prompt: 'Start with d4.',
        successCoach: 'Central control.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black plays Nf6.',
      },
      {
        studentSan: 'c4',
        prompt: 'Expand with c4.',
        successCoach: 'Claiming space.',
        opponentSan: 'e6',
        opponentCoach: 'Black plays e6.',
      },
      {
        studentSan: 'g3',
        prompt: 'Signal the Catalan with g3!',
        successCoach: 'Preparing Bg2.',
        opponentSan: 'd5',
        opponentCoach: 'Black anchors d5.',
      },
      {
        studentSan: 'Bg2',
        prompt: 'Fianchetto to g2.',
        successCoach: 'Laser focus on d5 and b7!',
        opponentSan: 'dxc4',
        opponentCoach: 'Black takes on c4.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3 before rushing to recapture c4.',
        successCoach: 'High-level patience!',
        opponentSan: 'Be7',
        opponentCoach: 'Black plays Be7.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside!',
        successCoach: 'Masterful Open Catalan!',
      },
    ],
  },

  // 16. Grünfeld Defense — 8,810 games
  {
    id: 'grunfeld-defense',
    level: 'advanced',
    title: 'Grünfeld Defense',
    eco: 'D85',
    masterGames: 8810,
    playerColor: 'b',
    tagline: '1.d4 Nf6 2.c4 g6 3.Nc3 d5 — Let White build a center, then destroy it with ...c5 and ...Bg7!',
    introCoach:
      "The Grünfeld is hyper-dynamic: you give White a big pawn center, then immediately attack d4 with ...Bg7, ...c5, and ...Nc6!",
    completionCoach:
      'Explosive Grünfeld! Your g7 bishop and c5 break put massive pressure on d4.',
    setupMoves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3'],
    steps: [
      {
        studentSan: 'd5',
        prompt: 'Strike the center immediately with d5!',
        successCoach: 'That’s the Grünfeld Defense!',
        opponentSan: 'cxd5',
        opponentCoach: 'White trades on d5.',
      },
      {
        studentSan: 'Nxd5',
        prompt: 'Recapture with your knight.',
        successCoach: 'Inviting e4 so you can counter-attack!',
        opponentSan: 'e4',
        opponentCoach: 'White builds a huge center with e4.',
      },
      {
        studentSan: 'Nxc3',
        prompt: 'Trade knights on c3 to weaken White’s center.',
        successCoach: 'Clean!',
        opponentSan: 'bxc3',
        opponentCoach: 'White recaptures.',
      },
      {
        studentSan: 'Bg7',
        prompt: 'Fianchetto to g7, aiming straight at White’s d4/c3 center!',
        successCoach: 'Classic Grünfeld pressure!',
      },
    ],
  },

  // 17. King's Indian Attack — 8,734 games
  {
    id: 'kings-indian-attack',
    level: 'intermediate',
    title: "King's Indian Attack",
    eco: 'A07',
    masterGames: 8734,
    playerColor: 'w',
    tagline: '1.Nf3 d5 2.g3 — Flexible system for White with Bg2, O-O, d3, and e4.',
    introCoach:
      "The King's Indian Attack is a universal system for White: fianchetto on g2, castle, play d3 and e4, and launch a kingside attack!",
    completionCoach:
      'Clean KIA setup! Now prepare e4 and a kingside push.',
    steps: [
      {
        studentSan: 'Nf3',
        prompt: 'Start flexibly with Nf3.',
        successCoach: 'Controlling e5 and d4.',
        opponentSan: 'd5',
        opponentCoach: 'Black occupies d5.',
      },
      {
        studentSan: 'g3',
        prompt: 'Prepare to fianchetto with g3.',
        successCoach: 'Signaling the King’s Indian Attack!',
        opponentSan: 'Nf6',
        opponentCoach: 'Black develops Nf6.',
      },
      {
        studentSan: 'Bg2',
        prompt: 'Place your bishop on g2.',
        successCoach: 'Aiming down the long diagonal.',
        opponentSan: 'c6',
        opponentCoach: 'Black reinforces d5.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside early!',
        successCoach: 'King is safe—ready for d3 and Nbd2.',
      },
    ],
  },

  // 18. Queen's Gambit Accepted — 7,925 games
  {
    id: 'queens-gambit-accepted',
    level: 'intermediate',
    title: "Queen's Gambit Accepted",
    eco: 'D20',
    masterGames: 7925,
    playerColor: 'b',
    tagline: '1.d4 d5 2.c4 dxc4 — Accept the pawn, give it back cleanly, and strike with ...c5!',
    introCoach:
      "In the QGA, you capture on c4 to open the center, don't try to cling to the pawn greedily, and counter-attack White's center with ...c5!",
    completionCoach:
      'Active QGA play! Easy piece development and a clear queenside plan.',
    setupMoves: ['d4', 'd5', 'c4'],
    steps: [
      {
        studentSan: 'dxc4',
        prompt: 'Accept the Queen’s Gambit by taking on c4!',
        successCoach: 'Opening lines immediately.',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3 (stopping ...e5).',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Develop Nf6 to control e4.',
        successCoach: 'Solid and active.',
        opponentSan: 'e3',
        opponentCoach: 'White prepares Bxc4.',
      },
      {
        studentSan: 'e6',
        prompt: 'Play e6—don’t cling to c4 with ...b5.',
        successCoach: 'Smart! You focus on development.',
        opponentSan: 'Bxc4',
        opponentCoach: 'White wins the pawn back.',
      },
      {
        studentSan: 'c5',
        prompt: 'Challenge White’s d4 pawn immediately with c5!',
        successCoach: 'Textbook QGA counterplay!',
      },
    ],
  },

  // 19. Modern Defense — 6,593 games
  {
    id: 'modern-defense',
    level: 'intermediate',
    title: 'Modern Defense',
    eco: 'B06',
    masterGames: 6593,
    playerColor: 'b',
    tagline: '1.e4 g6 2.d4 Bg7 — Hypermodern fianchetto inviting White to overextend.',
    introCoach:
      "The Modern Defense lets White build a broad center while you target d4 with ...Bg7, ...d6, and ...c5!",
    completionCoach:
      'Sharp Modern setup! Your g7 bishop eyes d4 and White’s queenside.',
    setupMoves: ['e4'],
    steps: [
      {
        studentSan: 'g6',
        prompt: 'Meet 1.e4 hypermodernly with g6!',
        successCoach: 'Preparing to fianchetto on g7.',
        opponentSan: 'd4',
        opponentCoach: 'White grabs central space with d4.',
      },
      {
        studentSan: 'Bg7',
        prompt: 'Place your bishop on g7, eyeing d4.',
        successCoach: 'Active diagonal!',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3.',
      },
      {
        studentSan: 'd6',
        prompt: 'Play d6 to control e5 and prepare ...c5 or ...e5.',
        successCoach: 'Flexible Modern structure!',
      },
    ],
  },

  // 20. Petrov's Defense — 6,248 games
  {
    id: 'petrovs-defense',
    level: 'beginner',
    title: "Petrov's Defense",
    eco: 'C42',
    masterGames: 6248,
    playerColor: 'b',
    tagline: '1.e4 e5 2.Nf3 Nf6 — Solid counter-attack against White’s e4 pawn.',
    introCoach:
      "Instead of defending e5 passively, counter-attack e4 with 2...Nf6! Remember: kick White's knight with ...d6 before taking e4.",
    completionCoach:
      'Clean equalization! Solid structure and active pieces.',
    setupMoves: ['e4', 'e5', 'Nf3'],
    steps: [
      {
        studentSan: 'Nf6',
        prompt: 'Counter-attack e4 with Nf6!',
        successCoach: 'Bold and solid!',
        opponentSan: 'Nxe5',
        opponentCoach: 'White takes e5.',
      },
      {
        studentSan: 'd6',
        prompt: 'Kick White’s knight with d6 first—never take e4 right away!',
        successCoach: 'Spot on! Avoids Qe2 tricks.',
        opponentSan: 'Nf3',
        opponentCoach: 'White retreats to f3.',
      },
      {
        studentSan: 'Nxe4',
        prompt: 'Now safely recapture e4.',
        successCoach: 'Equal material and active knight!',
        opponentSan: 'd4',
        opponentCoach: 'White plays d4.',
      },
      {
        studentSan: 'd5',
        prompt: 'Anchor your e4 knight with d5!',
        successCoach: 'Rock-solid Petrov!',
      },
    ],
  },

  // 21. Zukertort Opening — 6,197 games
  {
    id: 'zukertort-opening',
    level: 'beginner',
    title: 'Zukertort Opening',
    eco: 'A04',
    masterGames: 6197,
    playerColor: 'w',
    tagline: '1.Nf3 — Universal, flexible opening controlling e5 and d4 without committing pawns.',
    introCoach:
      "1.Nf3 is one of the smartest ways to open: you develop a knight toward the center first and keep all pawn structures open.",
    completionCoach:
      'Clean Zukertort! Ready to transition into a Catalan, Réti, or Queen’s Gambit.',
    steps: [
      {
        studentSan: 'Nf3',
        prompt: 'Develop your kingside knight first with Nf3.',
        successCoach: 'Controlling d4 and e5!',
        opponentSan: 'd5',
        opponentCoach: 'Black claims d5.',
      },
      {
        studentSan: 'c4',
        prompt: 'Challenge d5 from the flank with c4 (the Réti)!',
        successCoach: 'Hypermodern pressure on d5.',
        opponentSan: 'e6',
        opponentCoach: 'Black supports d5.',
      },
      {
        studentSan: 'g3',
        prompt: 'Fianchetto with g3 to aim at d5 and the queenside.',
        successCoach: 'Harmonious and flexible!',
      },
    ],
  },

  // 22. Bogo-Indian Defense — 5,423 games
  {
    id: 'bogo-indian-defense',
    level: 'intermediate',
    title: 'Bogo-Indian Defense',
    eco: 'E11',
    masterGames: 5423,
    playerColor: 'b',
    tagline: '1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+ — Check White’s king immediately for fast castling.',
    introCoach:
      "When White plays 3.Nf3, you can check with 3...Bb4+! It speeds up your kingside castling and fights for the e4 square.",
    completionCoach:
      'Clean Bogo-Indian! Safe king and smooth piece coordination.',
    setupMoves: ['d4', 'Nf6', 'c4', 'e6', 'Nf3'],
    steps: [
      {
        studentSan: 'Bb4+',
        prompt: 'Deliver check on b4!',
        successCoach: 'That’s the Bogo-Indian Defense!',
        opponentSan: 'Bd2',
        opponentCoach: 'White blocks with Bd2.',
      },
      {
        studentSan: 'Qe7',
        prompt: 'Defend your b4 bishop and eye e4 with Qe7.',
        successCoach: 'Flexible and solid—no need to rush ...Bxd2+.',
        opponentSan: 'g3',
        opponentCoach: 'White prepares Bg2.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside!',
        successCoach: 'Safe king and harmonious setup!',
      },
    ],
  },

  // 23. London System — 5,418 games
  {
    id: 'london-system',
    level: 'beginner',
    title: 'London System',
    eco: 'D02',
    masterGames: 5418,
    playerColor: 'w',
    tagline: '1.d4 d5 2.Nf3 Nf6 3.Bf4 — Reliable pyramid system with an active dark-squared bishop.',
    introCoach:
      "The London System builds a rock-solid d4–e3–c3 pyramid while placing your dark-squared bishop outside the pawn chain on f4.",
    completionCoach:
      'Textbook London System! Solid structure, active pieces, and easy plans.',
    steps: [
      {
        studentSan: 'd4',
        prompt: 'Open with d4.',
        successCoach: 'Central control.',
        opponentSan: 'd5',
        opponentCoach: 'Black responds with d5.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3.',
        successCoach: 'Controlling e5.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black plays Nf6.',
      },
      {
        studentSan: 'Bf4',
        prompt: 'Bring your dark-squared bishop to f4 before playing e3!',
        successCoach: 'Key London idea—keep the bishop outside the pawn chain!',
        opponentSan: 'e6',
        opponentCoach: 'Black plays e6.',
      },
      {
        studentSan: 'e3',
        prompt: 'Reinforce d4 with e3.',
        successCoach: 'Solidifying the center.',
        opponentSan: 'c5',
        opponentCoach: 'Black challenges d4 with c5.',
      },
      {
        studentSan: 'c3',
        prompt: 'Complete the London pyramid with c3!',
        successCoach: 'Rock-solid structure!',
      },
    ],
  },

  // 24. Benoni Defense — 4,747 games
  {
    id: 'benoni-defense',
    level: 'advanced',
    title: 'Benoni Defense',
    eco: 'A60',
    masterGames: 4747,
    playerColor: 'b',
    tagline: '1.d4 Nf6 2.c4 c5 — Asymmetric counter-attack creating a queenside pawn majority.',
    introCoach:
      "The Modern Benoni unbalances the game on move 2! You trade on d5 to open the e-file and unleash your g7 bishop and queenside majority.",
    completionCoach:
      'Sharp Benoni setup! Ready to expand on the queenside with ...a6 and ...b5.',
    setupMoves: ['d4', 'Nf6', 'c4'],
    steps: [
      {
        studentSan: 'c5',
        prompt: 'Challenge White’s d4 pawn immediately with c5!',
        successCoach: 'Entering the Benoni!',
        opponentSan: 'd5',
        opponentCoach: 'White pushes past to d5, gaining space.',
      },
      {
        studentSan: 'e6',
        prompt: 'Attack d5 immediately with e6!',
        successCoach: 'Forcing White to keep tension or trade.',
        opponentSan: 'Nc3',
        opponentCoach: 'White defends d5.',
      },
      {
        studentSan: 'exd5',
        prompt: 'Capture on d5 to create an asymmetric pawn structure!',
        successCoach: 'You gain a queenside majority and an open e-file.',
        opponentSan: 'cxd5',
        opponentCoach: 'White recaptures.',
      },
      {
        studentSan: 'd6',
        prompt: 'Play d6 to stop e5 and prepare ...g6 and ...Bg7!',
        successCoach: 'Classic Modern Benoni!',
      },
    ],
  },
];
