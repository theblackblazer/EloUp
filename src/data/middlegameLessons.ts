import type { FundamentalLesson } from './fundamentalLessons';

export const MIDDLEGAME_LESSONS: FundamentalLesson[] = [
  {
    id: 'mid-outpost',
    category: 'Positional Play',
    title: '1. Dominating Outposts (The d5 Knight)',
    tagline: 'Plant a Knight on a hole in the opponent’s camp where no pawn can ever kick it away.',
    initialFen: 'r2q1rk1/pp2bppp/2np1n2/4p3/4P3/1NN1B3/PPP1BPPP/R2Q1RK1 w - - 0 10',
    playerColor: 'w',
    keyTakeaway: 'An outpost on d5 (or d4/e5) supported by a pawn turns a Knight into a monster.',
    introCoach:
      "Look at the d5 square—Black has played ...d6 and ...e5, so NO Black pawn can ever attack d5! Let's plant our Knight on that permanent outpost.",
    completionCoach:
      'Masterful positional chess! Your d5 Knight radiates power across the entire board and paralyzes Black’s position.',
    steps: [
      {
        studentSan: 'Nd5',
        prompt: 'Leap your c3 Knight onto the permanent d5 outpost!',
        successCoach:
          'Clinical! From d5, your knight attacks e7 and c7 and cannot be chased by any pawn.',
        opponentSan: 'Nxd5',
        opponentCoach: 'Black trades off the monster knight on d5.',
      },
      {
        studentSan: 'exd5',
        prompt: 'Recapture with the e-pawn to clamp down on c6 and open the e-file!',
        successCoach:
          'Smart! Now Black’s c6 knight is kicked backward and you control huge central space.',
      },
    ],
  },
  {
    id: 'mid-central-break',
    category: 'Dynamic Breaks',
    title: '2. Central Pawn Breaks When Ahead',
    tagline: 'When you lead in development, open the center immediately to punish an uncastled King.',
    initialFen: 'r1bqk2r/pp3ppp/2n1pn2/3p4/1bPP4/2N2N2/PP2BPPP/R1BQ1RK1 w kq - 2 8',
    playerColor: 'w',
    keyTakeaway: 'If your King is castled and your opponent’s King is stuck in the center, open files right away!',
    introCoach:
      "Your King is safely castled, while Black's King is still on e8. Let's open the center before Black can castle!",
    completionCoach:
      'Dynamic play! Opening the center exposes Black’s uncastled King and activates your Bishops and Rooks.',
    steps: [
      {
        studentSan: 'cxd5',
        prompt: 'Trade on d5 to start opening central lines!',
        successCoach: 'Right idea—creating open files toward e8.',
        opponentSan: 'exd5',
        opponentCoach: 'Black recaptures with the e-pawn, opening the e-file!',
      },
      {
        studentSan: 'Bg5',
        prompt: 'Pin Black’s f6 knight and seize the initiative!',
        successCoach:
          'Clinical! Your Rooks are ready for e1 and c1 while Black’s King is still exposed.',
      },
    ],
  },
  {
    id: 'mid-kingside-storm',
    category: 'Attacking Chess',
    title: '3. Opposite-Side Castling Pawn Storm',
    tagline: 'When Kings castle on opposite wings, throw your pawns forward to rip open the enemy King.',
    initialFen: 'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R w - - 2 10',
    playerColor: 'w',
    keyTakeaway: 'In opposite-side castling, speed is everything—push h4–h5 to open the h-file!',
    introCoach:
      "You castled queenside and Black castled kingside into a fianchetto! That's a race: let's launch our h-pawn to crack open Black's g6 hook.",
    completionCoach:
      'Fearless attacking chess! With the h-file ready to open, your Queen and Rook will swarm Black’s King.',
    steps: [
      {
        studentSan: 'h4',
        prompt: 'Launch the kingside pawn storm with h4!',
        successCoach:
          'Aggressive! Because Black has a pawn on g6, h4–h5 will force open the h-file.',
        opponentSan: 'a6',
        opponentCoach: 'Black tries to start a counter-attack on the queenside with a6.',
      },
      {
        studentSan: 'h5',
        prompt: 'Keep pushing! Play h5 to challenge Black’s g6 pawn right away.',
        successCoach:
          'Textbook pawn storm! If Black takes on h5, your Rook and Queen crash in.',
      },
    ],
  },
  {
    id: 'mid-good-vs-bad-bishop',
    category: 'Positional Play',
    title: '4. Trading the Bad Bishop',
    tagline: 'Identify your passive “bad” bishop (blocked by your own pawns) and trade it off.',
    initialFen: 'r2q1rk1/pp1nbppp/2p1pn2/3p4/2PP4/1P2PN2/PB1NBPPP/R2Q1RK1 w - - 0 10',
    playerColor: 'w',
    keyTakeaway: 'A Bishop blocked by your own pawns on the same color squares is “bad”—trade it or open diagonals!',
    introCoach:
      "Look at your b2 Bishop—your own pawns on c4 and d4 are on dark squares, blocking it! Let's activate your pieces and open lines.",
    completionCoach:
      'Clean positional sense! Activating your minor pieces and fighting for open diagonals turns passive pieces into attackers.',
    steps: [
      {
        studentSan: 'Bd3',
        prompt: 'Place your light-squared bishop on d3, aiming at Black’s kingside.',
        successCoach: 'Strong diagonal—eyeing h7!',
        opponentSan: 'b6',
        opponentCoach: 'Black prepares ...Bb7.',
      },
      {
        studentSan: 'Qe2',
        prompt: 'Connect your rooks and support e4 with Qe2.',
        successCoach:
          'Harmonious! Next you can push e4 to blast open the center for your Bishops.',
      },
    ],
  },
  {
    id: 'mid-battery-attack',
    category: 'Attacking Chess',
    title: '5. Building a Queen & Bishop Battery',
    tagline: 'Line up your Queen behind a Bishop on the same diagonal to create unstoppable mating threats.',
    initialFen: 'r1bq1rk1/ppp2ppp/2n5/3p4/3P4/3B1N2/PPP2PPP/R1BQR1K1 w - - 0 10',
    playerColor: 'w',
    keyTakeaway: 'A Queen + Bishop battery aimed at h7 is one of the strongest attacking formations in the middlegame.',
    introCoach:
      "Your Bishop on d3 already eyes h7! Let's team it up with your Queen to build a deadly battery.",
    completionCoach:
      'Deadly coordination! Your Queen + Bishop battery forces Black to weaken their kingside pawns.',
    steps: [
      {
        studentSan: 'c3',
        prompt: 'First secure d4 with c3 so your d3 Bishop can stay on the attacking diagonal.',
        successCoach: 'Solid foundation!',
        opponentSan: 'Re8',
        opponentCoach: 'Black contests the e-file with Re8.',
      },
      {
        studentSan: 'Qc2',
        prompt: 'Line up your Queen behind the Bishop on c2—forming a battery aimed at h7!',
        successCoach:
          'Clinical! Now Bxh7+ or Bg5 is in the air, forcing Black into awkward defense.',
      },
    ],
  },
  {
    id: 'mid-counterplay',
    category: 'Dynamic Breaks',
    title: '6. Active Defense & Counterplay',
    tagline: 'When under attack on one wing, strike back in the center instead of defending passively.',
    initialFen: 'r2q1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2PBPN2/PP1N1PPP/R2Q1RK1 b - - 0 9',
    playerColor: 'b',
    keyTakeaway: 'Counter-attacking in the center is often the best defense against a flank attack.',
    introCoach:
      "As Black, White is preparing a kingside attack with Ne5. Instead of waiting passively, let's strike back in the center!",
    completionCoach:
      'Great counterplay! By challenging White’s center and opening the c-file, you neutralize White’s attack.',
    steps: [
      {
        studentSan: 'cxd4',
        prompt: 'Open the c-file immediately by capturing on d4!',
        successCoach: 'Sharp! Now your Rook on a8 will have an open highway.',
        opponentSan: 'exd4',
        opponentCoach: 'White recaptures with the e-pawn.',
      },
      {
        studentSan: 'Nh5',
        prompt: 'Attack White’s strong f4 bishop immediately with Nh5!',
        successCoach:
          'Active defense! You harass White’s best minor piece and prepare ...f5 or ...g6.',
      },
    ],
  },
];
