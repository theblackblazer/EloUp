export type FundamentalCategory = string;

export interface FundamentalStep {
  studentSan: string;
  prompt: string;
  successCoach: string;
  opponentSan?: string;
  opponentCoach?: string;
}

export interface FundamentalLesson {
  id: string;
  category: FundamentalCategory;
  title: string;
  tagline: string;
  initialFen: string;
  playerColor: 'w' | 'b';
  keyTakeaway: string;
  introCoach: string;
  completionCoach: string;
  steps: FundamentalStep[];
}

export const FUNDAMENTAL_LESSONS: FundamentalLesson[] = [
  {
    id: 'fund-center-control',
    category: 'Opening Principles',
    title: '1. Control the Center',
    tagline: 'Why putting pawns and pieces in the center gives you maximum power.',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    playerColor: 'w',
    keyTakeaway: 'A piece in the center controls up to twice as many squares as one on the edge.',
    introCoach:
      "Rule #1 of Chess: Control the four central squares (e4, d4, e5, d5)! Let's see how central pawns give your pieces room to breathe.",
    completionCoach:
      'Awesome! With e4 and d4 in the center, your bishops and knights have wide-open highways while Black is cramped.',
    steps: [
      {
        studentSan: 'e4',
        prompt: 'Claim the center immediately with your king pawn (e4).',
        successCoach:
          'Great! e4 controls d5 and f5 while opening diagonals for both your queen and bishop.',
        opponentSan: 'a6',
        opponentCoach: 'Black wastes time on the edge with a6—ignoring the center!',
      },
      {
        studentSan: 'd4',
        prompt: 'Since Black didn’t challenge the center, grab even more space with d4!',
        successCoach:
          'Clinical! You now own the full center (e4 + d4), controlling c5, d5, e5, and f5.',
        opponentSan: 'h6',
        opponentCoach: 'Black plays another passive edge pawn move (h6).',
      },
      {
        studentSan: 'Nc3',
        prompt: 'Now develop your knight toward the center with Nc3.',
        successCoach:
          'Spot on! Knights belong near the center—never on the rim unless forced.',
      },
    ],
  },
  {
    id: 'fund-develop-pieces',
    category: 'Opening Principles',
    title: '2. Develop Knights & Bishops Fast',
    tagline: 'Bring out minor pieces before moving the same piece twice or bringing out the Queen.',
    initialFen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    playerColor: 'w',
    keyTakeaway: 'Develop every minor piece once before launching an attack.',
    introCoach:
      "You've already played e4 and Nf3. Remember: don't bring your Queen out too early, and develop a new piece on every turn!",
    completionCoach:
      'Textbook development! Three minor pieces are active, your king is castled, and you are ready to fight.',
    steps: [
      {
        studentSan: 'Bc4',
        prompt: 'Develop your light-squared bishop to an active square targeting f7.',
        successCoach:
          'Great! Bishops love open diagonals, and c4 eyes Black’s weakest pawn on f7.',
        opponentSan: 'Bc5',
        opponentCoach: 'Black also develops a bishop to c5.',
      },
      {
        studentSan: 'Nc3',
        prompt: 'Bring out your queenside knight to c3—keep developing new pieces!',
        successCoach:
          'Solid! Both knights and your bishop are now working together.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black develops Nf6.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Now castle kingside to protect your king and activate your h1 rook.',
        successCoach:
          'Perfect! You followed all three golden opening rules: center, development, and king safety.',
      },
    ],
  },
  {
    id: 'fund-greek-gift',
    category: 'Tactics & Sacrifices',
    title: '3. When Is a Sacrifice Good? (Greek Gift)',
    tagline: 'Learn the 3 conditions that make sacrificing a Bishop on h7 a winning attack.',
    // Classic Greek Gift position: White has Bd3, Nf3, Qd1, e5 pawn; Black castled with ...Be7, ...Nf8/c6, no f6 defender!
    initialFen: 'r1bq1rk1/pppn1ppp/4p3/3pP3/3P4/3B1N2/PPP2PPP/R1BQK2R w KQ - 0 8',
    playerColor: 'w',
    keyTakeaway:
      'A sacrifice is good when: (1) Black has no Knight on f6, (2) your Knight can jump to g5+, and (3) your Queen can join on h5!',
    introCoach:
      "When is a sacrifice good? Look at Black's castled king—there is NO knight on f6 to guard h7, and your knight + queen are ready to swarm! Let's unleash the famous Greek Gift Sacrifice.",
    completionCoach:
      'Pure magic! That is why the Greek Gift works: Black had no f6 defender, and your Bishop, Knight, and Queen teamed up for an unstoppable checkmate.',
    steps: [
      {
        studentSan: 'Bxh7+',
        prompt: 'Sacrifice your bishop on h7 with check to rip open Black’s king!',
        successCoach:
          'Brilliant sacrifice! Black’s king is forced out into the open.',
        opponentSan: 'Kxh7',
        opponentCoach: 'Black accepts the bishop sacrifice.',
      },
      {
        studentSan: 'Ng5+',
        prompt: 'Bring in your second attacker! Jump your knight to g5 with check.',
        successCoach:
          'Key follow-up! You never sacrifice unless your other pieces can immediately join the attack.',
        opponentSan: 'Kg8',
        opponentCoach: 'Black retreats the king to g8.',
      },
      {
        studentSan: 'Qh5',
        prompt: 'Now bring your Queen to h5—threatening Qh7# checkmate!',
        successCoach:
          'Clinical! Black cannot stop Qh7# without giving up huge material. Notice how all 3 attackers (B, N, Q) worked together!',
      },
    ],
  },
  {
    id: 'fund-knight-fork',
    category: 'Tactics & Sacrifices',
    title: '4. The Royal Knight Fork',
    tagline: 'Attack two valuable pieces at once so your opponent can only save one.',
    // White Knight on e5, Black King on e8, Black Queen on d8, Rook on h8; White plays Nxf7? Wait: if Black Rook on h8 and Queen on d8, Nxf7 forks Queen AND Rook!
    initialFen: 'r2qk2r/ppp2ppp/2n5/4N3/2B5/8/PPP2PPP/R1BQK2R w KQkq - 0 9',
    playerColor: 'w',
    keyTakeaway: 'Knights are the deadliest forking pieces because no other piece can block their jump.',
    introCoach:
      "A Fork is when one piece attacks two high-value targets at the same time. Look at f7—if your Knight lands on f7, it attacks BOTH the Queen on d8 and the Rook on h8!",
    completionCoach:
      'Boom! Black had to save the Queen, and you won a full Rook on h8 for free!',
    steps: [
      {
        studentSan: 'Nxf7',
        prompt: 'Jump your knight to f7 to fork Black’s Queen and Rook!',
        successCoach:
          'Clinical fork! Your knight attacks both the d8 Queen and the h8 Rook simultaneously.',
        opponentSan: 'Qe7',
        opponentCoach: 'Black moves the Queen out of danger to e7.',
      },
      {
        studentSan: 'Nxh8',
        prompt: 'Now collect your prize—capture the trapped Rook on h8!',
        successCoach:
          'Clean! You just won a full Rook using a classic Knight Fork.',
      },
    ],
  },
  {
    id: 'fund-pin-tactic',
    category: 'Tactics & Sacrifices',
    title: '5. The Deadly Pin',
    tagline: 'Freeze an opponent’s piece in place by pinning it to their King or Queen.',
    initialFen: 'r1bqk2r/ppp2ppp/2n2n2/3p4/1b1P4/2N2N2/PPP1BPPP/R1BQK2R w KQkq - 0 6',
    playerColor: 'w',
    keyTakeaway: '“PP on the PP” — Put Pressure on the Pinned Piece!',
    introCoach:
      "A Pin stops a piece from moving because a more valuable piece (like the King or Queen) sits behind it. Let's pin Black's knight and pile up on it!",
    completionCoach:
      'Great understanding! Pins paralyze the opponent’s defense and often win material when you pile up attackers.',
    steps: [
      {
        studentSan: 'Bg5',
        prompt: 'Pin Black’s f6 knight to their Queen on d8 with Bg5!',
        successCoach:
          'Clinical pin! Now Black’s knight cannot move without losing the Queen.',
        opponentSan: 'O-O',
        opponentCoach: 'Black castles.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside to keep your own king safe while maintaining the pin.',
        successCoach:
          'Smart! Never forget king safety even while attacking.',
      },
    ],
  },
  {
    id: 'fund-rooks-open-file',
    category: 'Strategy & Endgame',
    title: '6. Open Files & Rooks on the 7th Rank',
    tagline: 'Place your Rooks on open files (with no pawns) and invade the opponent’s 7th rank.',
    initialFen: '3r2k1/pp3ppp/8/8/8/8/PP3PPP/2R3K1 w - - 0 22',
    playerColor: 'w',
    keyTakeaway: 'Rooks belong on open files! Getting a Rook to the 7th rank attacks pawns and traps the enemy King.',
    introCoach:
      "Look at the c-file—there are NO pawns on it! That makes it an Open File. Let's seize it with our Rook and invade Black's 7th rank.",
    completionCoach:
      'Textbook Rook mastery! Your Rook on c7 paralyzes Black’s pawns and dominates the endgame.',
    steps: [
      {
        studentSan: 'Rc7',
        prompt: 'Invade the 7th rank immediately along the open c-file with Rc7!',
        successCoach:
          'Powerful! Your Rook on c7 attacks b7 and cuts off Black’s King on the 8th rank.',
        opponentSan: 'Rb8',
        opponentCoach: 'Black is forced into passive defense with Rb8 to guard b7.',
      },
      {
        studentSan: 'Kf1',
        prompt: 'Now bring your King toward the center with Kf1 to help in the endgame.',
        successCoach:
          'Great! White’s Rook dominates while Black’s Rook is stuck babysitting the b7 pawn.',
      },
    ],
  },
  {
    id: 'fund-passed-pawn',
    category: 'Strategy & Endgame',
    title: '7. Endgame: Passed Pawns & Active King',
    tagline: 'In the endgame, your King becomes a fighting piece—escort your passed pawn to Queen!',
    initialFen: '8/8/8/3k4/3P4/3K4/8/8 w - - 0 45',
    playerColor: 'w',
    keyTakeaway: 'In pawn endgames, keep your King IN FRONT of your passed pawn to clear the path.',
    introCoach:
      "In the endgame, your King is a strong attacker! Let's use our King to outflank Black's King and clear the road for our d4 pawn.",
    completionCoach:
      'Endgame mastery! By leading with your King instead of rushing the pawn, you guarantee promotion.',
    steps: [
      {
        studentSan: 'Kc3',
        prompt: 'Outflank Black’s king by stepping to c3!',
        successCoach:
          'Smart! You prepare to advance to c4 or b4 depending on Black’s move.',
        opponentSan: 'Kc6',
        opponentCoach: 'Black steps to c6.',
      },
      {
        studentSan: 'Kc4',
        prompt: 'Advance your King to c4, staying in front of your d4 pawn!',
        successCoach:
          'Textbook! Your King leads the way, and soon d5–d6–d7–d8=Q will win effortlessly.',
      },
    ],
  },
];
