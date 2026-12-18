export interface OpeningVariation {
  name: string;
  styleTag: string;
  moves: string[];
  coachNote: string;
}

export interface OpeningTrapOrAnswer {
  title: string;
  moves: string[];
  coachNote: string;
}

export interface StrongWeakInfo {
  strongSquares: string[];
  weakSquares: string[];
  strongNote: string;
  weakNote: string;
}

export interface MiddlegamePlanInfo {
  whitePlan: string;
  blackPlan: string;
  keyBreaks: string[];
}

export interface LessonEnrichment {
  variations: OpeningVariation[];
  traps: OpeningTrapOrAnswer[];
  strongWeak: StrongWeakInfo;
  middlegame: MiddlegamePlanInfo;
}

export const OPENING_ENRICHMENT: Record<string, LessonEnrichment> = {
  'italian-game': {
    variations: [
      {
        name: 'Giuoco Piano (Mainline)',
        styleTag: 'Balanced & Strategic',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'O-O'],
        coachNote: 'Slow, maneuvering Italian where White prepares d4 or Nbd2–f1–g3.',
      },
      {
        name: 'Evans Gambit',
        styleTag: 'Aggressive Sacrifice',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Ba5', 'd4'],
        coachNote: 'White sacrifices the b4 pawn to gain rapid central development and open lines.',
      },
      {
        name: 'Fried Liver Attack',
        styleTag: 'Tactical Attack',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7'],
        coachNote: 'Targets f7 immediately—White sacrifices a knight on f7 to drag Black’s king out!',
      },
    ],
    traps: [
      {
        title: 'Punishing 3...Nd4? (Blackburne Shilling Trap)',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4', 'Nxd4', 'exd4', 'O-O'],
        coachNote: 'Don’t fall for 4.Nxe5?? Qg5! Simply take 4.Nxd4 and enjoy a huge lead in development.',
      },
    ],
    strongWeak: {
      strongSquares: ['c4', 'd4', 'f5'],
      weakSquares: ['f7', 'd5'],
      strongNote: 'Your c4 bishop and future d4/f5 outposts control key central and kingside diagonals.',
      weakNote: 'Black’s f7 square is only guarded by the King early—your main tactical target.',
    },
    middlegame: {
      whitePlan: 'Maneuver Nbd2–f1–g3 (or e4–d4) and launch a kingside attack against Black’s castled king.',
      blackPlan: 'Challenge the center with ...d5 or ...a5–Ba7 to keep the dark-squared bishop active.',
      keyBreaks: ['d3–d4', 'b2–b4', 'd6–d5'],
    },
  },
  'london-system': {
    variations: [
      {
        name: 'Classical Pyramid',
        styleTag: 'Ultra-Solid',
        moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nf3', 'c5', 'c3', 'Nc6', 'Nbd2'],
        coachNote: 'The rock-solid d4–e3–c3 triangle handles almost any Black setup.',
      },
      {
        name: 'Jobava London (Nc3)',
        styleTag: 'Aggressive',
        moves: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'e6', 'Nb5', 'Na6', 'e3'],
        coachNote: 'Puts immediate pressure on c7 with Nb5 instead of playing c3.',
      },
    ],
    traps: [
      {
        title: 'Answering Early ...Qb6!',
        moves: ['d4', 'd5', 'Bf4', 'c5', 'e3', 'Nc6', 'c3', 'Qb6', 'Qb3', 'c4', 'Qc2'],
        coachNote: 'When Black attacks b2 with ...Qb6, calmly meet it with Qb3 (never panic or push b3 prematurely).',
      },
    ],
    strongWeak: {
      strongSquares: ['e5', 'f4', 'd4'],
      weakSquares: ['b2', 'c4'],
      strongNote: 'The e5 square is a dream outpost for your f3 Knight, backed by d4 and f4.',
      weakNote: 'Watch b2 when your dark-squared bishop leaves c1 early.',
    },
    middlegame: {
      whitePlan: 'Plant a Knight on e5, support it with f4, and attack on the kingside with Qf3/Qh3.',
      blackPlan: 'Trade off White’s strong f4 bishop with ...Bd6 and break on the queenside with ...c5–c4.',
      keyBreaks: ['e3–e4', 'f2–f4', 'c5–c4'],
    },
  },
  'beg-four-knights': {
    variations: [
      {
        name: 'Spanish Four Knights',
        styleTag: 'Classical',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Bb5', 'Bb4', 'O-O', 'O-O', 'd3'],
        coachNote: 'Balanced, principled play focusing on central control and piece harmony.',
      },
      {
        name: 'Scotch Four Knights',
        styleTag: 'Open & Tactical',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'd4', 'exd4', 'Nxd4', 'Bb4'],
        coachNote: 'Opens the center right away for fast piece play.',
      },
    ],
    traps: [
      {
        title: 'Avoid Copying Too Long (Symmetry Trap)',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Bb5', 'Bb4', 'O-O', 'O-O', 'd3', 'd6', 'Bg5'],
        coachNote: 'Once White plays Bg5, copying with ...Bg4 runs into Nd5! Break symmetry with ...Bxc3.',
      },
    ],
    strongWeak: {
      strongSquares: ['d5', 'f5', 'b5'],
      weakSquares: ['c6', 'e5'],
      strongNote: 'Your b5 bishop and d5 square give you lasting central pressure.',
      weakNote: 'Black’s c6 knight is pinned/tied down to defending e5.',
    },
    middlegame: {
      whitePlan: 'Use Bg5 + Nd5 to pressure f6 and create doubled pawns.',
      blackPlan: 'Play ...Bxc3 and ...Qe7–Nd8–Ne6 to reroute knights toward f4.',
      keyBreaks: ['d3–d4', 'f2–f4', 'd6–d5'],
    },
  },
  'beg-scandinavian': {
    variations: [
      {
        name: 'Mainline 3...Qa5',
        styleTag: 'Solid & Active',
        moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6', 'Nf3', 'Bf5'],
        coachNote: 'Keeps the queen safe on a5 while pinning c3 and developing c8 bishop cleanly.',
      },
      {
        name: 'Modern 2...Nf6',
        styleTag: 'Gambit Style',
        moves: ['e4', 'd5', 'exd5', 'Nf6', 'd4', 'Nxd5', 'c4', 'Nb6'],
        coachNote: 'Avoids moving the queen early by recapturing with the knight.',
      },
    ],
    traps: [
      {
        title: 'Developing ...Bf5 Before ...e6',
        moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6', 'Nf3', 'Bf5', 'Bc4', 'e6'],
        coachNote: 'Always get your light-squared bishop out to f5 or g4 BEFORE playing ...e6!',
      },
    ],
    strongWeak: {
      strongSquares: ['f5', 'c6', 'd5'],
      weakSquares: ['b7', 'c7'],
      strongNote: 'Your f5 bishop and c6–e6 pawn chain form a super-sturdy Caro-Kann-like fortress.',
      weakNote: 'Watch out for White’s Ne5 or Bb5+ ideas targeting c6/b7.',
    },
    middlegame: {
      whitePlan: 'Gain space with Ne5, Bd2, and target Black’s queen on a5.',
      blackPlan: 'Play ...c6, ...e6, ...Nbd7, castle (either side!), and strike with ...c5 or ...e5.',
      keyBreaks: ['c6–c5', 'e6–e5', 'd4–d5'],
    },
  },
  'petrovs-defense': {
    variations: [
      {
        name: 'Classical Petrov',
        styleTag: 'Ultra-Solid',
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4', 'd4', 'd5', 'Bd3'],
        coachNote: 'Clean equalization with an open e-file and symmetrical structure.',
      },
      {
        name: 'Stafford Gambit (Trick)',
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6'],
        styleTag: 'Tricky Gambit',
        coachNote: 'Sacrifices a pawn for fast development and sneaky mating traps.',
      },
    ],
    traps: [
      {
        title: 'Never Play 3...Nxe4?? Immediately!',
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nxe4', 'Qe2', 'Nf6', 'Nc6+'],
        coachNote: 'If you take e4 before kicking the knight with ...d6, Qe2 wins your Queen or Knight!',
      },
    ],
    strongWeak: {
      strongSquares: ['e4', 'd5', 'f5'],
      weakSquares: ['e5', 'c6'],
      strongNote: 'Your centralized e4 knight backed by d5 is tough to dislodge without concessions.',
      weakNote: 'Don’t let White’s Re1 pin your knight if your king is still on e8.',
    },
    middlegame: {
      whitePlan: 'Challenge the e4 knight with c4, Nc3, and Re1.',
      blackPlan: 'Support e4 with ...Bd6, ...O-O, ...Re8, and ...Bf5.',
      keyBreaks: ['c2–c4', 'c7–c5'],
    },
  },
  'beg-qgd-black': {
    variations: [
      {
        name: 'Orthodox QGD',
        styleTag: 'Rock-Solid',
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Nf3', 'Be7', 'e3', 'O-O'],
        coachNote: 'Classical defense that prioritizes king safety and central stability.',
      },
      {
        name: 'Tarrasch Defense (...c5)',
        styleTag: 'Active & Dynamic',
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'c5', 'cxd5', 'exd5'],
        coachNote: 'Immediately fights for space with ...c5, accepting an isolated d5 pawn for piece activity.',
      },
    ],
    traps: [
      {
        title: 'Winning a Free Pawn After 4.Bg5 Nbd7 5.cxd5 exd5 6.Nxd5??',
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Nbd7', 'cxd5', 'exd5', 'Nxd5', 'Nxd5', 'Bxd8', 'Bb4+'],
        coachNote: 'The famous Elephant Trap! After Nxd5, ...Nxd5 Bxd8 Bb4+ wins White’s Queen back and leaves you up a piece!',
      },
    ],
    strongWeak: {
      strongSquares: ['d5', 'e4', 'c5'],
      weakSquares: ['c8', 'c6'],
      strongNote: 'Your d5 anchor keeps White’s central pawns locked down.',
      weakNote: 'Your c8 bishop starts locked behind e6—free it later with ...b6–Bb7 or ...c5.',
    },
    middlegame: {
      whitePlan: 'Prepare the e3–e4 central break or minority attack with b4–b5 on the queenside.',
      blackPlan: 'Break free with ...c5 or ...e5 after castling and playing ...Nbd7.',
      keyBreaks: ['c7–c5', 'e6–e5', 'b2–b4'],
    },
  },
  'queens-gambit-declined': {
    variations: [
      {
        name: 'Mainline Bg5',
        styleTag: 'Classical Pressure',
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3'],
        coachNote: 'Pins f6 and maintains maximum tension on Black’s center.',
      },
      {
        name: 'Exchange Variation (cxd5)',
        styleTag: 'Minority Attack',
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'cxd5', 'exd5', 'Bg5', 'c6', 'e3'],
        coachNote: 'Fixes the pawn structure so White can push b4–b5 against Black’s queenside.',
      },
    ],
    traps: [
      {
        title: 'Watch Out for the Elephant Trap!',
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Nbd7', 'e3'],
        coachNote: 'Never play cxd5 exd5 Nxd5?? because ...Nxd5 Bxd8 Bb4+ loses a piece!',
      },
    ],
    strongWeak: {
      strongSquares: ['c5', 'e5', 'd4'],
      weakSquares: ['c6', 'd5'],
      strongNote: 'Your c4/d4 space and Bg5 pin give you lasting initiative.',
      weakNote: 'Black aims for ...c5 to challenge your d4 pawn.',
    },
    middlegame: {
      whitePlan: 'Either push b4–b5 (minority attack) or prepare e3–e4 in the center.',
      blackPlan: 'Play ...Nbd7, ...c6, and time the ...c5 or ...e5 break.',
      keyBreaks: ['e3–e4', 'b2–b4–b5', 'c7–c5'],
    },
  },
  'caro-kann-defense': {
    variations: [
      {
        name: 'Classical (4...Bf5)',
        styleTag: 'Mainline Solid',
        moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6'],
        coachNote: 'Gets the light-squared bishop outside the pawn chain before playing ...e6.',
      },
      {
        name: 'Advance Variation (3.e5 Bf5)',
        styleTag: 'Counter-Attack',
        moves: ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6', 'Be2', 'c5'],
        coachNote: 'Attacks White’s d4–e5 pawn chain with ...c5 right away.',
      },
    ],
    traps: [
      {
        title: 'Smothered Mate Trap (4...Nd7!)',
        moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nd7', 'Qe2', 'Ngf6', 'Nd6#'],
        coachNote: 'In the 4...Nd7 line, never play ...Ngf6?? against Qe2—it allows Nd6# smothered mate!',
      },
    ],
    strongWeak: {
      strongSquares: ['d5', 'f5', 'g6'],
      weakSquares: ['e5', 'h5'],
      strongNote: 'Your g6 bishop controls the b1–h7 diagonal and keeps your structure rock-solid.',
      weakNote: 'Watch out for h4–h5 by White chasing your g6 bishop!',
    },
    middlegame: {
      whitePlan: 'Push h4–h5 to trap or trade the g6 bishop and attack on the kingside.',
      blackPlan: 'Play ...Nd7, ...e6, ...Ngf6, and break with ...c5 to attack White’s center.',
      keyBreaks: ['c6–c5', 'h2–h4–h5'],
    },
  },
  'ruy-lopez': {
    variations: [
      {
        name: 'Morphy Defense (Closed)',
        styleTag: 'Strategic Masterpiece',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3'],
        coachNote: 'White builds c3–d4 slowly while keeping long-term pressure on e5.',
      },
      {
        name: 'Berlin Defense (3...Nf6)',
        styleTag: 'Endgame Fortress',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O', 'Nxe4', 'd4', 'Nd6'],
        coachNote: 'World Champion favorite—leads to a queenless endgame where Black holds solidly.',
      },
    ],
    traps: [
      {
        title: 'Noah’s Ark Trap (Watch Your Bishop!)',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'd6', 'd4', 'b5', 'Bb3', 'Nxd4', 'Nxd4', 'exd4', 'Qxd4', 'c5', 'Qd5', 'Be6', 'Qc6+', 'Bd7', 'Qd5', 'c4'],
        coachNote: 'Always play c3 before d4 if Black can push ...c5–c4 and trap your Bb3!',
      },
    ],
    strongWeak: {
      strongSquares: ['b3', 'd4', 'f5'],
      weakSquares: ['e4', 'c5'],
      strongNote: 'Your b3 bishop slices straight toward f7; a knight on f5 is devastating.',
      weakNote: 'Keep e4 defended with Re1 and watch Black’s ...b5–c5 queenside expansion.',
    },
    middlegame: {
      whitePlan: 'Play c3, d4, and maneuver Nbd2–f1–g3/e3 toward the kingside.',
      blackPlan: 'Hold e5 with ...d6, ...Be7, ...Na5, and counter-attack on the queenside with ...c5.',
      keyBreaks: ['c2–c3 & d2–d4', 'c7–c5', 'd6–d5'],
    },
  },
  'int-scotch': {
    variations: [
      {
        name: 'Classical Scotch (4...Bc5)',
        styleTag: 'Sharp & Open',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Bc5', 'Be3', 'Qf6', 'c3'],
        coachNote: 'Direct central tension with open lines for all pieces.',
      },
      {
        name: 'Schmidt Variation (4...Nf6)',
        styleTag: 'Dynamic',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6', 'Nxc6', 'bxc6', 'e5'],
        coachNote: 'White pushes e5 to kick the knight and gain kingside space.',
      },
    ],
    traps: [
      {
        title: 'Discovering on c5 (5.Nxc6)',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Bc5', 'Nxc6', 'Qf6', 'Qd2'],
        coachNote: 'Don’t forget Qf6 threatens Qxf2#—defend f2 with Qd2 or Qf3!',
      },
    ],
    strongWeak: {
      strongSquares: ['d4', 'e3', 'c4'],
      weakSquares: ['f2', 'd4'],
      strongNote: 'Your extra central space gives you easy piece activity.',
      weakNote: 'Watch f2 against Black’s ...Bc5 + ...Qf6 battery.',
    },
    middlegame: {
      whitePlan: 'Play Bc4 or Be2, castle, and push f4 to attack on the kingside.',
      blackPlan: 'Target White’s d4/e4 center with ...Nge7 and ...d5.',
      keyBreaks: ['f2–f4', 'd7–d5'],
    },
  },
  'french-defense': {
    variations: [
      {
        name: 'Classical (3...Nf6 4.Bg5 Be7)',
        styleTag: 'Counter-Attack',
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e5', 'Nfd7'],
        coachNote: 'Solid setup preparing ...c5 and ...f6 to dismantle White’s center.',
      },
      {
        name: 'Winawer (3...Bb4)',
        styleTag: 'Hyper-Sharp',
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Bb4', 'e5', 'c5', 'a3', 'Bxc3+'],
        coachNote: 'Shatters White’s queenside pawns immediately in exchange for the dark-squared bishop.',
      },
    ],
    traps: [
      {
        title: 'Greek Gift Warning in French!',
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'e5', 'Nfd7', 'Bd3', 'c5', 'Nf3', 'Nc6', 'O-O'],
        coachNote: 'If you castle kingside without a knight on f6, always watch out for White’s Bxh7+!',
      },
    ],
    strongWeak: {
      strongSquares: ['d5', 'c5', 'f6'],
      weakSquares: ['d6', 'g7'],
      strongNote: 'Your d5–e6 chain is super tough; attacking d4 with ...c5 is your #1 weapon.',
      weakNote: 'Your c8 bishop starts cramped—activate it via ...b6–Ba6 or ...Bd7.',
    },
    middlegame: {
      whitePlan: 'Keep e5 supported and attack Black’s kingside with Qg4, h4, or f4–f5.',
      blackPlan: 'Pile up on d4 with ...c5, ...Nc6, ...Qb6, and undermine e5 with ...f6.',
      keyBreaks: ['c7–c5', 'f7–f6', 'f2–f4–f5'],
    },
  },
  'slav-defense': {
    variations: [
      {
        name: 'Mainline Slav (4...dxc4 5.a4 Bf5)',
        styleTag: 'Balanced & Active',
        moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'a4', 'Bf5'],
        coachNote: 'Active bishop on f5 with rock-solid pawn structure.',
      },
      {
        name: 'Semi-Slav (4...e6)',
        styleTag: 'Tactical & Complex',
        moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'e6', 'e3', 'Nbd7'],
        coachNote: 'Combines Slav and QGD ideas, leading to sharp ...dxc4 + ...b5 battles.',
      },
    ],
    traps: [
      {
        title: 'Don’t Hold c4 Greedily Without ...a5!',
        moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'a4', 'b5', 'axb5', 'cxb5', 'Nxb5'],
        coachNote: 'After 5.a4, you can’t hold c4 with ...b5 because axb5 cxb5 Nxb5! Play 5...Bf5 instead.',
      },
    ],
    strongWeak: {
      strongSquares: ['f5', 'd5', 'b4'],
      weakSquares: ['b7', 'e5'],
      strongNote: 'Your f5 bishop controls e4 and keeps your queenside dark squares safe.',
      weakNote: 'After ...Bf5, watch b7 if White plays Qb3.',
    },
    middlegame: {
      whitePlan: 'Push e2–e4 to build a big center or attack b7 with Qb3.',
      blackPlan: 'Play ...e6, ...Bb4, ...O-O, and break with ...c5 or ...e5.',
      keyBreaks: ['c6–c5', 'e6–e5', 'e2–e4'],
    },
  },
  'sicilian-defense': {
    variations: [
      {
        name: 'English Attack (6.Be3 e5)',
        styleTag: 'Sharp Counterplay',
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e5'],
        coachNote: 'Dynamic fight where Black accepts a hole on d5 to gain fast queenside activity.',
      },
      {
        name: '6.Bg5 e6 (Poisoned Pawn)',
        styleTag: 'Hyper-Tactical',
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Bg5', 'e6', 'f4', 'Qb6'],
        coachNote: 'Ultra-sharp line attacking b2 immediately with the Queen.',
      },
    ],
    traps: [
      {
        title: 'Watch Out for 6.Bc4 e6 7.Bb3 b5 (Piece Activity)',
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Bc4', 'e6', 'Bb3', 'b5'],
        coachNote: 'Against 6.Bc4, always play ...e6 first (blocking f7) before expanding with ...b5!',
      },
    ],
    strongWeak: {
      strongSquares: ['c4', 'e6', 'b5'],
      weakSquares: ['d5', 'd6'],
      strongNote: 'Your open c-file and ...b5–Bb7 queenside expansion generate ferocious counterplay.',
      weakNote: 'After ...e5, d5 is a hole—control it with ...Be6 and ...Nbd7.',
    },
    middlegame: {
      whitePlan: 'Castle queenside and storm Black’s king with g4–g5 and h4–h5.',
      blackPlan: 'Attack on the queenside with ...b5–b4, ...Rc8, and ...Nxd5 or ...d5 breaks.',
      keyBreaks: ['d6–d5', 'b7–b5–b4', 'g2–g4–g5'],
    },
  },
  'kings-indian-defense': {
    variations: [
      {
        name: 'Classical Mar del Plata',
        styleTag: 'Kingside Attack',
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'O-O', 'Nc6', 'd5', 'Ne7'],
        coachNote: 'Closed center race: White attacks on the queenside while Black storms with ...f5–f4.',
      },
      {
        name: 'Sämisch Variation (5.f3)',
        styleTag: 'Sharp',
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'f3', 'O-O', 'Be3', 'c5'],
        coachNote: 'White reinforces e4 with f3—Black often counters with ...c5 or ...e5.',
      },
    ],
    traps: [
      {
        title: 'Don’t Allow White to Win a Pawn on e5!',
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'dxe5', 'dxe5', 'Qxd8', 'Rxd8', 'Nxe5', 'Nxe4'],
        coachNote: 'If White trades queens on d8 and grabs e5, ...Nxe4 wins the pawn right back with a tactic!',
      },
    ],
    strongWeak: {
      strongSquares: ['g7', 'f4', 'e5'],
      weakSquares: ['c7', 'd6'],
      strongNote: 'Your g7 bishop and future ...f5–f4 pawn storm create devastating mating attacks.',
      weakNote: 'While you attack the kingside, White will push c4–c5 on the queenside.',
    },
    middlegame: {
      whitePlan: 'Break on the queenside with b4 and c5, attacking c7 and d6.',
      blackPlan: 'Move ...Ne8/Nd7, push ...f5, ...f4, ...g5–g4, and sacrifice on h3/g2.',
      keyBreaks: ['f7–f5–f4', 'c4–c5'],
    },
  },
  'catalan-opening': {
    variations: [
      {
        name: 'Open Catalan (4...dxc4)',
        styleTag: 'Positional Squeeze',
        moves: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'dxc4', 'Nf3', 'Be7', 'O-O', 'O-O', 'Qc2'],
        coachNote: 'White regains c4 cleanly while enjoying a monster bishop on g2.',
      },
      {
        name: 'Closed Catalan (4...Be7)',
        styleTag: 'Strategic',
        moves: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'Be7', 'Nf3', 'O-O', 'O-O', 'c6'],
        coachNote: 'Black holds d5 solidly; White maneuvers for e4 or pressure down the c-file.',
      },
    ],
    traps: [
      {
        title: 'Punishing 5...b5? in the Open Catalan',
        moves: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'dxc4', 'Nf3', 'b5', 'Ne5', 'Nd5', 'a4'],
        coachNote: 'If Black tries to cling to c4 with ...b5?, Ne5! immediately exposes the a8–h1 diagonal!',
      },
    ],
    strongWeak: {
      strongSquares: ['g2', 'e5', 'c4'],
      weakSquares: ['b7', 'c6'],
      strongNote: 'Your g2 bishop is the soul of the Catalan, pressuring b7 and d5 all game.',
      weakNote: 'Don’t rush to grab c4 if it lets Black activate the c8 bishop for free.',
    },
    middlegame: {
      whitePlan: 'Recapture c4 with Qc2/Qa4, plant pieces on e5 and c4, and squeeze Black’s queenside.',
      blackPlan: 'Activate the c8 bishop via ...c5 or ...b6–Bb7 and trade off the g2 bishop.',
      keyBreaks: ['e2–e4', 'a2–a4', 'c6–c5'],
    },
  },
  'english-opening': {
    variations: [
      {
        name: 'Reversed Sicilian (g3 + Bg2)',
        styleTag: 'Positional Control',
        moves: ['c4', 'e5', 'Nc3', 'Nf6', 'Nf3', 'Nc6', 'g3', 'd5', 'cxd5', 'Nxd5', 'Bg2'],
        coachNote: 'Plays like a Sicilian Dragon with an extra tempo for White.',
      },
      {
        name: 'Botvinnik System (e4 + g3 + d3)',
        styleTag: 'Strategic Clamp',
        moves: ['c4', 'e5', 'Nc3', 'Nc6', 'g3', 'g6', 'Bg2', 'Bg7', 'e4', 'd6', 'Nge2'],
        coachNote: 'Locks down d5 completely and prepares f4 on the kingside.',
      },
    ],
    traps: [
      {
        title: 'Tempo Trap on d5 (6.Bg2 Nb6 7.O-O)',
        moves: ['c4', 'e5', 'Nc3', 'Nf6', 'Nf3', 'Nc6', 'g3', 'd5', 'cxd5', 'Nxd5', 'Bg2', 'Nb6', 'O-O'],
        coachNote: 'Don’t rush d4 if Black’s knight jumps to b6—castle first and prepare d3/b4.',
      },
    ],
    strongWeak: {
      strongSquares: ['g2', 'd5', 'c4'],
      weakSquares: ['d4', 'c5'],
      strongNote: 'Your g2 bishop and extra central pawn give you long-term queenside pressure.',
      weakNote: 'After e5, watch d4 if Black plants a piece there.',
    },
    middlegame: {
      whitePlan: 'Expand on the queenside with a3–b4 and pressure c6/b7 down the c-file.',
      blackPlan: 'Play ...Be6, ...Be7, ...O-O, and target White’s kingside with ...f5 or ...Qd7–Bh3.',
      keyBreaks: ['b2–b4', 'd2–d4', 'f7–f5'],
    },
  },
  'adv-vienna-gambit': {
    variations: [
      {
        name: 'Mainline 3...d5 4.fxe5 Nxe4',
        styleTag: 'Sharp & Tactical',
        moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4', 'Nf3', 'Bc5', 'd4'],
        coachNote: 'White seizes a massive center and open f-file.',
      },
      {
        name: 'Accepted 3...exf4?? 4.e5!',
        styleTag: 'Punishing Mistake',
        moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'exf4', 'e5', 'Qe7', 'Qe2', 'Ng8', 'Nf3'],
        coachNote: 'If Black accepts with ...exf4, 4.e5! chases the knight all the way back!',
      },
    ],
    traps: [
      {
        title: 'Punishing 3...exf4? With 4.e5!',
        moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'exf4', 'e5', 'Ng8', 'Nf3'],
        coachNote: 'Black loses huge time if they take on f4—push e5 immediately!',
      },
    ],
    strongWeak: {
      strongSquares: ['d4', 'e5', 'f4'],
      weakSquares: ['f2', 'h4'],
      strongNote: 'Your open f-file and d4–e5 pawns give you a roaring kingside attack.',
      weakNote: 'Always play Nf3 before Qh4+ can hurt your king!',
    },
    middlegame: {
      whitePlan: 'Castle kingside, put a Rook on the open f-file, and attack f7.',
      blackPlan: 'Target White’s d4/e5 center with ...c5 and ...Nc6.',
      keyBreaks: ['d4–d5', 'c7–c5'],
    },
  },
  'nimzo-indian-defense': {
    variations: [
      {
        name: 'Rubinstein (4.e3 O-O 5.Bd3 d5)',
        styleTag: 'Classical Solid',
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'e3', 'O-O', 'Bd3', 'd5', 'Nf3', 'c5'],
        coachNote: 'Balanced strategic battle for central dark squares.',
      },
      {
        name: 'Sämisch (4.a3 Bxc3+ 5.bxc3)',
        styleTag: 'Structural Attack',
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'a3', 'Bxc3+', 'bxc3', 'c5', 'e3', 'Nc6'],
        coachNote: 'Doubles White’s c-pawns permanently so Black can blockade and attack c4!',
      },
    ],
    traps: [
      {
        title: 'Winning the c4 Pawn Against Greedy Play',
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'a3', 'Bxc3+', 'bxc3', 'c5', 'e3', 'Nc6', 'Bd3', 'b6', 'Ne2', 'Ba6'],
        coachNote: 'Follow ...c5 + ...Nc6 + ...b6 + ...Ba6 + ...Na5 to pile up on White’s weak c4 pawn!',
      },
    ],
    strongWeak: {
      strongSquares: ['e4', 'c4', 'a5'],
      weakSquares: ['c3', 'c4'],
      strongNote: 'Your dark-squared control over e4 and c4 defines the Nimzo-Indian.',
      weakNote: 'Once you trade on c3, White gets the bishop pair—keep the center closed or blockade c4!',
    },
    middlegame: {
      whitePlan: 'Push f3–e4 to build a massive center with the bishop pair.',
      blackPlan: 'Attack White’s doubled c-pawns with ...Ba6, ...Na5, and ...Rc8.',
      keyBreaks: ['c7–c5', 'd7–d5', 'e3–e4'],
    },
  },
};

export function getLessonEnrichment(lessonId: string): LessonEnrichment {
  return (
    OPENING_ENRICHMENT[lessonId] ?? {
      variations: [],
      traps: [],
      strongWeak: {
        strongSquares: ['d4', 'e4', 'd5', 'e5'],
        weakSquares: [],
        strongNote: 'Control the center squares and keep your pieces coordinated.',
        weakNote: 'Watch for undefended pawns and king safety.',
      },
      middlegame: {
        whitePlan: 'Complete development, castle, and look for central pawn breaks.',
        blackPlan: 'Challenge the center and activate your minor pieces.',
        keyBreaks: ['d4–d5', 'c7–c5', 'e4–e5'],
      },
    }
  );
}
