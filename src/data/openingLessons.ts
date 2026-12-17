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
  playerColor: 'w' | 'b';
  tagline: string;
  introCoach: string;
  completionCoach: string;
  /** Optional setup moves before the student's first turn (in SAN) */
  setupMoves?: string[];
  steps: LessonStep[];
}

export const OPENING_LESSONS: OpeningLesson[] = [
  // ================= BEGINNER =================
  {
    id: 'beg-italian',
    level: 'beginner',
    title: 'Italian Game: Giuoco Piano',
    eco: 'C50',
    playerColor: 'w',
    tagline: 'Control the center, develop fast, and eye the weak f7 square.',
    introCoach:
      "Welcome to the Italian Game! This is one of the best openings for beginners—let's claim the center, develop our pieces toward f7, and castle early.",
    completionCoach:
      'Awesome job! You built a rock-solid Italian setup with center control, active pieces, and a safe king.',
    steps: [
      {
        studentSan: 'e4',
        prompt: 'Start by claiming the center with your king pawn.',
        successCoach:
          'Great start! e4 stakes out central space and opens lines for both your queen and bishop.',
        opponentSan: 'e5',
        opponentCoach: 'Black mirrors your move to fight for the center.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop your kingside knight and attack Black’s e5 pawn.',
        successCoach:
          'Clinical! Developing with a threat forces Black to defend while you gain a tempo.',
        opponentSan: 'Nc6',
        opponentCoach: 'Black defends e5 naturally with the knight.',
      },
      {
        studentSan: 'Bc4',
        prompt: 'Bring your bishop to c4, aiming directly at the vulnerable f7 square.',
        successCoach:
          'Spot on! f7 is only guarded by the Black king, making c4 the bishop’s dream square.',
        opponentSan: 'Bc5',
        opponentCoach: 'Black develops symmetrically to c5—this is the Giuoco Piano.',
      },
      {
        studentSan: 'c3',
        prompt: 'Prepare to build a strong pawn center with d4 by playing c3.',
        successCoach:
          'Smart preparation! c3 supports a future d4 push and gives your bishop a retreat on c2.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black develops the knight and attacks your e4 pawn.',
      },
      {
        studentSan: 'd3',
        prompt: 'Solidify your e4 pawn calmly with d3.',
        successCoach:
          'Solid move! You protect e4 and open the diagonal for your dark-squared bishop.',
        opponentSan: 'O-O',
        opponentCoach: 'Black castles to safety.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Now tuck your own king into safety by castling kingside.',
        successCoach:
          'Textbook! Your king is safe, your rook is ready for the center, and all your pieces work together.',
      },
    ],
  },
  {
    id: 'beg-london',
    level: 'beginner',
    title: 'London System',
    eco: 'D02',
    playerColor: 'w',
    tagline: 'A reliable, easy-to-learn pawn pyramid that works against almost anything.',
    introCoach:
      "Let's learn the London System! You'll build a super sturdy pawn triangle on d4, e3, and c3 while placing your dark-squared bishop on f4.",
    completionCoach:
      'Well played! You have the classic London pyramid—safe king, active bishop, and zero structural weaknesses.',
    steps: [
      {
        studentSan: 'd4',
        prompt: 'Open with the queen pawn to claim central space.',
        successCoach:
          'Strong start! d4 grabs central territory and opens the c1–h6 diagonal for your bishop.',
        opponentSan: 'd5',
        opponentCoach: 'Black responds symmetrically with d5.',
      },
      {
        studentSan: 'Bf4',
        prompt: 'Develop your dark-squared bishop to f4 before closing the pawn chain with e3.',
        successCoach:
          'Key London idea! Getting the bishop outside the pawn chain first keeps it active all game.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black develops a knight toward the center.',
      },
      {
        studentSan: 'e3',
        prompt: 'Reinforce d4 with e3, starting your pawn pyramid.',
        successCoach:
          'Clean! Now d4 is rock solid and your light-squared bishop is ready to join the game.',
        opponentSan: 'e6',
        opponentCoach: 'Black plays e6 to support d5 and free the dark-squared bishop.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop your kingside knight to its best square, f3.',
        successCoach:
          'Natural and strong—Nf3 controls e5 and prepares kingside castling.',
        opponentSan: 'c5',
        opponentCoach: 'Black challenges your d4 center with c5.',
      },
      {
        studentSan: 'c3',
        prompt: 'Complete the London pyramid by playing c3 to keep d4 firmly supported.',
        successCoach:
          'Textbook London structure! Even if Black takes on d4, you can recapture with a pawn and stay solid.',
      },
    ],
  },
  {
    id: 'beg-four-knights',
    level: 'beginner',
    title: 'Four Knights Game',
    eco: 'C47',
    playerColor: 'w',
    tagline: 'Classical, balanced development—great for mastering fundamental principles.',
    introCoach:
      "The Four Knights Game teaches pure opening discipline: bring all four knights toward the center before launching any premature attacks.",
    completionCoach:
      'Great discipline! Every minor piece is active and your king is safely castled.',
    steps: [
      {
        studentSan: 'e4',
        prompt: 'Claim the center with e4.',
        successCoach: 'Classic e4—opening lines for your pieces.',
        opponentSan: 'e5',
        opponentCoach: 'Black matches your central claim.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop your kingside knight and pressure e5.',
        successCoach: 'Good! Your knight controls d4 and e5.',
        opponentSan: 'Nc6',
        opponentCoach: 'Black defends e5.',
      },
      {
        studentSan: 'Nc3',
        prompt: 'Bring out your queenside knight to c3.',
        successCoach: 'Solid development—both knights now guard the center.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black brings out the fourth knight!',
      },
      {
        studentSan: 'Bb5',
        prompt: 'Pin the c6 knight with Bb5 (the Spanish Four Knights).',
        successCoach:
          'Sharp! Bb5 pressures Black’s defender of e5 and prepares castling.',
        opponentSan: 'Bb4',
        opponentCoach: 'Black mirrors with Bb4.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside to protect your king and activate your rook.',
        successCoach:
          'Clinical! You’re castled, developed, and ready for the middlegame.',
      },
    ],
  },
  {
    id: 'beg-scandinavian',
    level: 'beginner',
    title: 'Scandinavian Defense',
    eco: 'B01',
    playerColor: 'b',
    tagline: 'Play as Black: immediately challenge e4 and get easy, active piece play.',
    introCoach:
      "The Scandinavian Defense is super direct for Black: we strike e4 on move 1, bring the queen safely to a5, and develop rapidly!",
    completionCoach:
      'Clean and active! Your bishop is outside the pawn chain, your knight is developed, and your queen sits safely on a5.',
    setupMoves: ['e4'],
    steps: [
      {
        studentSan: 'd5',
        prompt: 'Strike White’s e4 pawn right away with d5!',
        successCoach: 'Direct and fearless—forcing White to make a decision.',
        opponentSan: 'exd5',
        opponentCoach: 'White captures on d5.',
      },
      {
        studentSan: 'Qxd5',
        prompt: 'Recapture in the center with your queen.',
        successCoach: 'Nice! Your queen is centralized, though it will soon step aside.',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3 and attacks your queen.',
      },
      {
        studentSan: 'Qa5',
        prompt: 'Tuck your queen safely onto a5, pinning the c3 knight to the king!',
        successCoach:
          'Classic Qa5! From here your queen avoids attacks and eyes the queenside.',
        opponentSan: 'd4',
        opponentCoach: 'White takes central space with d4.',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Develop your kingside knight to f6.',
        successCoach: 'Great! Controlling e4 and d5.',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'Bf5',
        prompt: 'Develop your light-squared bishop to f5 before playing e6.',
        successCoach:
          'Textbook Scandinavian! Next you’ll play c6 and e6 with a rock-solid, harmonious position.',
      },
    ],
  },
  {
    id: 'beg-petrov',
    level: 'beginner',
    title: 'Petrov Defense',
    eco: 'C42',
    playerColor: 'b',
    tagline: 'Play as Black: a solid, symmetrical counter-attack against 1.e4 e5 2.Nf3.',
    introCoach:
      "Instead of passively defending e5, the Petrov Defense counter-attacks White's e4 pawn on move 2! Just remember to kick White's knight before grabbing back.",
    completionCoach:
      'Well played! You neutralized White’s opening initiative cleanly and equalized in the center.',
    setupMoves: ['e4', 'e5', 'Nf3'],
    steps: [
      {
        studentSan: 'Nf6',
        prompt: 'Counter-attack White’s e4 pawn with Nf6!',
        successCoach: 'Bold and solid! That’s the Petrov Defense.',
        opponentSan: 'Nxe5',
        opponentCoach: 'White captures your e5 pawn.',
      },
      {
        studentSan: 'd6',
        prompt: 'Important trick! Kick White’s knight with d6 first—don’t take e4 immediately!',
        successCoach:
          'Spot on! Taking e4 right away walks into Qe2, losing material. Pushing d6 first is essential.',
        opponentSan: 'Nf3',
        opponentCoach: 'White retreats the knight to f3.',
      },
      {
        studentSan: 'Nxe4',
        prompt: 'Now safely recapture the e4 pawn with your knight.',
        successCoach: 'Clean! Material is equal and your knight sits actively on e4.',
        opponentSan: 'd4',
        opponentCoach: 'White claims the center with d4.',
      },
      {
        studentSan: 'd5',
        prompt: 'Anchor your e4 knight firmly with d5.',
        successCoach:
          'Rock-solid! Your knight is supported and you’re ready for Bd6 and O-O.',
      },
    ],
  },
  {
    id: 'beg-qgd-black',
    level: 'beginner',
    title: "Queen's Gambit Declined (Solid)",
    eco: 'D30',
    playerColor: 'b',
    tagline: 'Play as Black: defend d5 calmly and build a fortress against 1.d4.',
    introCoach:
      "When White plays 1.d4 and 2.c4, don't panic! Simply hold the center with d5 and e6, develop your pieces, and castle.",
    completionCoach:
      'Rock solid! Your king is safe, d5 is well-defended, and you avoided every early d4 trap.',
    setupMoves: ['d4'],
    steps: [
      {
        studentSan: 'd5',
        prompt: 'Stake your claim in the center with d5.',
        successCoach: 'Classic response—blocking White’s central advance.',
        opponentSan: 'c4',
        opponentCoach: 'White offers the Queen’s Gambit with c4.',
      },
      {
        studentSan: 'e6',
        prompt: 'Decline the gambit and keep d5 defended with e6.',
        successCoach:
          'Smart! If White takes on d5, you recapture with exd5 and stay strong in the center.',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3, pressuring d5.',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Add another defender to d5 by playing Nf6.',
        successCoach: 'Natural and solid!',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'Be7',
        prompt: 'Develop your dark-squared bishop to e7 to prepare castling.',
        successCoach: 'Calm and disciplined—preventing any Bg5 pin annoyance.',
        opponentSan: 'e3',
        opponentCoach: 'White plays e3.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside to complete your opening safety!',
        successCoach:
          'Great job! You’re safely castled and ready to break with ...c5 later.',
      },
    ],
  },

  // ================= INTERMEDIATE =================
  {
    id: 'int-qgd',
    level: 'intermediate',
    title: "Queen's Gambit Declined",
    eco: 'D37',
    playerColor: 'w',
    tagline: 'Use the c4 flank pawn to undermine Black’s d5 center and seize space.',
    introCoach:
      "In the Queen's Gambit, we offer the c4 pawn to deflect Black's d5 pawn from the center. Let's apply classic pressure!",
    completionCoach:
      'Masterful! You’ve reached the classic QGD setup with pressure on d5 and smooth piece harmony.',
    steps: [
      {
        studentSan: 'd4',
        prompt: 'Start with d4 to control the center.',
        successCoach: 'Strong central stake with d4.',
        opponentSan: 'd5',
        opponentCoach: 'Black blocks the center with d5.',
      },
      {
        studentSan: 'c4',
        prompt: 'Challenge Black’s d5 pawn immediately with c4!',
        successCoach:
          'That’s the Queen’s Gambit! If Black takes on c4, you’ll regain it easily with a bigger center.',
        opponentSan: 'e6',
        opponentCoach: 'Black declines the gambit, reinforcing d5 with e6.',
      },
      {
        studentSan: 'Nc3',
        prompt: 'Add more pressure to d5 and e4 by developing your knight to c3.',
        successCoach: 'Great! The knight increases tension on the central squares.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black develops and guards d5.',
      },
      {
        studentSan: 'Bg5',
        prompt: 'Pin the f6 knight to the queen with Bg5—the main threat in the QGD.',
        successCoach:
          'Clinical pin! Because the f6 knight defends d5, pinning it puts real pressure on Black’s center.',
        opponentSan: 'Be7',
        opponentCoach: 'Black breaks the pin calmly with Be7.',
      },
      {
        studentSan: 'e3',
        prompt: 'Support d4 and open the diagonal for your light-squared bishop with e3.',
        successCoach:
          'Solid and flexible—you keep the tension while preparing Nf3 and Bd3.',
        opponentSan: 'O-O',
        opponentCoach: 'Black castles.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop your kingside knight to f3 and get ready to castle.',
        successCoach:
          'Textbook QGD! You have harmonious development and rich middlegame plans.',
      },
    ],
  },
  {
    id: 'int-carokann',
    level: 'intermediate',
    title: 'Caro-Kann Defense: Classical',
    eco: 'B18',
    playerColor: 'b',
    tagline: 'Play as Black: a super-solid structure where your light-squared bishop stays active.',
    introCoach:
      "You're playing Black in the Caro-Kann! Unlike the French Defense, we'll get our light-squared bishop out to f5 for an ultra-solid middlegame.",
    completionCoach:
      'Fantastic! Your bishop is safely tucked on g6, your pawn structure is rock-solid, and you have zero weaknesses.',
    setupMoves: ['e4'],
    steps: [
      {
        studentSan: 'c6',
        prompt: 'White opened with 1.e4. Prepare ...d5 without blocking your c8 bishop by playing c6.',
        successCoach:
          'Signature Caro-Kann! c6 supports d5 while keeping the c8–h3 diagonal wide open.',
        opponentSan: 'd4',
        opponentCoach: 'White grabs the full center with d4.',
      },
      {
        studentSan: 'd5',
        prompt: 'Strike the center immediately with d5.',
        successCoach: 'Strong central challenge—White must decide how to handle the tension.',
        opponentSan: 'Nc3',
        opponentCoach: 'White defends e4 with the knight.',
      },
      {
        studentSan: 'dxe4',
        prompt: 'Capture on e4 to open lines for your pieces.',
        successCoach: 'Clean exchange! Now White’s knight has to move into the center.',
        opponentSan: 'Nxe4',
        opponentCoach: 'White recaptures with the knight.',
      },
      {
        studentSan: 'Bf5',
        prompt: 'Develop your light-squared bishop to f5, attacking White’s centralized knight!',
        successCoach:
          'The point of the Caro-Kann! You gain a tempo on the knight before playing e6.',
        opponentSan: 'Ng3',
        opponentCoach: 'White retreats the knight to g3, chasing your bishop.',
      },
      {
        studentSan: 'Bg6',
        prompt: 'Drop your bishop back to the safe g6 square, maintaining control of the b1–h7 diagonal.',
        successCoach:
          'Textbook Classical Caro-Kann! Next you’ll play Nd7, e6, and Ngf6 with a rock-solid position.',
      },
    ],
  },
  {
    id: 'int-ruylopez',
    level: 'intermediate',
    title: 'Ruy Lopez: Morphy Defense',
    eco: 'C78',
    playerColor: 'w',
    tagline: 'Apply long-term Spanish pressure to Black’s e5 pawn and queenside.',
    introCoach:
      "The Ruy Lopez is a favorite of World Champions. Instead of just attacking f7, we pressure the c6 knight that defends e5!",
    completionCoach:
      'Grandmaster-level setup! Your rook on e1 backs up e4, and your Spanish bishop eyes the Black king from b3.',
    steps: [
      {
        studentSan: 'e4',
        prompt: 'Open with e4.',
        successCoach: 'Strong start!',
        opponentSan: 'e5',
        opponentCoach: 'Black responds with e5.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop your knight and attack e5.',
        successCoach: 'Natural and forcing.',
        opponentSan: 'Nc6',
        opponentCoach: 'Black defends e5 with Nc6.',
      },
      {
        studentSan: 'Bb5',
        prompt: 'Play Bb5 to enter the Ruy Lopez, pressuring the defender of e5.',
        successCoach:
          'Classic Spanish! You aren’t threatening Bxc6 immediately, but keeping long-term pressure.',
        opponentSan: 'a6',
        opponentCoach: 'Black plays the Morphy Defense (a6), questioning your bishop.',
      },
      {
        studentSan: 'Ba4',
        prompt: 'Keep the tension by retreating your bishop to a4.',
        successCoach: 'Smart! You stay on the a4–e8 diagonal.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black counter-attacks e4 with Nf6.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside—don’t worry about e4 yet, it’s indirectly defended!',
        successCoach:
          'Confident play! If Black takes e4, Re1 wins it back with a huge lead in development.',
        opponentSan: 'Be7',
        opponentCoach: 'Black develops the bishop and prepares to castle.',
      },
      {
        studentSan: 'Re1',
        prompt: 'Bring your rook to e1 to defend e4 and threaten Bxc6 + Nxe5.',
        successCoach:
          'Text-book Ruy Lopez! Now e4 is rock solid and c3–d4 is coming next.',
      },
    ],
  },
  {
    id: 'int-scotch',
    level: 'intermediate',
    title: 'Scotch Game',
    eco: 'C45',
    playerColor: 'w',
    tagline: 'Blast open the center on move 3 to seize immediate space and open lines.',
    introCoach:
      "If you want open, tactical battles right away against 1...e5, the Scotch Game strikes with 3.d4 immediately!",
    completionCoach:
      'Sharp play! You control the center with e4 and c3 while your pieces target Black’s exposed queen.',
    steps: [
      {
        studentSan: 'e4',
        prompt: 'Claim the center with e4.',
        successCoach: 'Standard opening move.',
        opponentSan: 'e5',
        opponentCoach: 'Black mirrors with e5.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3 and attack e5.',
        successCoach: 'Good!',
        opponentSan: 'Nc6',
        opponentCoach: 'Black defends with Nc6.',
      },
      {
        studentSan: 'd4',
        prompt: 'Strike the center immediately with d4!',
        successCoach:
          'That’s the Scotch Game! Black almost has to capture on d4.',
        opponentSan: 'exd4',
        opponentCoach: 'Black captures on d4.',
      },
      {
        studentSan: 'Nxd4',
        prompt: 'Recapture in the center with your knight.',
        successCoach: 'Your knight stands proudly in the center.',
        opponentSan: 'Bc5',
        opponentCoach: 'Black attacks your d4 knight with Bc5.',
      },
      {
        studentSan: 'Be3',
        prompt: 'Defend d4 and develop a bishop at the same time with Be3!',
        successCoach:
          'Strong! You also create a discovered threat against Black’s c5 bishop.',
        opponentSan: 'Qf6',
        opponentCoach: 'Black adds pressure to d4 with Qf6.',
      },
      {
        studentSan: 'c3',
        prompt: 'Reinforce d4 solidly with c3.',
        successCoach:
          'Clean! Your center is rock-solid and your pieces are ready to surge forward.',
      },
    ],
  },
  {
    id: 'int-french',
    level: 'intermediate',
    title: 'French Defense: Classical',
    eco: 'C11',
    playerColor: 'b',
    tagline: 'Play as Black: lock the center and counter-attack White’s pawn chain with ...c5.',
    introCoach:
      "In the French Defense, we invite White to push e5, then systematically attack the base of White's pawn chain with ...c5 and ...f6!",
    completionCoach:
      'Classic French strategy! Now you’ll strike White’s d4 pawn with ...c5 and ...Nc6.',
    setupMoves: ['e4'],
    steps: [
      {
        studentSan: 'e6',
        prompt: 'Prepare ...d5 solidly with e6.',
        successCoach: 'Entering the French Defense!',
        opponentSan: 'd4',
        opponentCoach: 'White claims the full center with d4.',
      },
      {
        studentSan: 'd5',
        prompt: 'Challenge e4 immediately with d5.',
        successCoach: 'Now White must decide how to resolve the central tension.',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3.',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Attack e4 with Nf6!',
        successCoach: 'Putting pressure on e4 and d5.',
        opponentSan: 'Bg5',
        opponentCoach: 'White pins your knight with Bg5.',
      },
      {
        studentSan: 'Be7',
        prompt: 'Unpin calmly with Be7.',
        successCoach: 'Clean and solid—threatening ...Nxe4 now.',
        opponentSan: 'e5',
        opponentCoach: 'White closes the center with e5, kicking your knight.',
      },
      {
        studentSan: 'Nfd7',
        prompt: 'Drop your knight back to d7 so you can attack White’s center with ...c5!',
        successCoach:
          'Textbook French! From d7, your knight eyes c5 and supports ...f6 later.',
      },
    ],
  },
  {
    id: 'int-slav',
    level: 'intermediate',
    title: 'Slav Defense',
    eco: 'D10',
    playerColor: 'b',
    tagline: 'Play as Black: defend d5 without trapping your light-squared bishop on c8.',
    introCoach:
      "The Slav Defense (2...c6) supports d5 just like the QGD, but keeps your c8 bishop free to jump out to f5!",
    completionCoach:
      'Super clean Slav setup! Your bishop is active on f5 and your pawn structure has zero holes.',
    setupMoves: ['d4', 'd5', 'c4'],
    steps: [
      {
        studentSan: 'c6',
        prompt: 'Support d5 with c6 instead of e6, keeping the c8 bishop’s diagonal open.',
        successCoach: 'That’s the Slav Defense!',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Develop your knight to f6.',
        successCoach: 'Reinforcing d5 and controlling e4.',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3.',
      },
      {
        studentSan: 'dxc4',
        prompt: 'Capture on c4 now that White’s knight is committed to c3!',
        successCoach:
          'Sharp timing! By taking on c4 now, you prepare to develop your c8 bishop cleanly.',
        opponentSan: 'a4',
        opponentCoach: 'White plays a4 to stop you from holding c4 with ...b5.',
      },
      {
        studentSan: 'Bf5',
        prompt: 'Now bring your light-squared bishop out to its ideal square, f5!',
        successCoach:
          'Textbook Slav! Your bishop is outside the pawn chain before you play e6.',
      },
    ],
  },

  // ================= ADVANCED =================
  {
    id: 'adv-najdorf',
    level: 'advanced',
    title: 'Sicilian Defense: Najdorf',
    eco: 'B90',
    playerColor: 'b',
    tagline: 'Play as Black: fight for the d5 square and unleash razor-sharp counterplay.',
    introCoach:
      "Welcome to the Sicilian Najdorf—the sharpest battleground in chess! As Black, we trade a flank pawn for a central one and fight for every square.",
    completionCoach:
      'Impressive! You’ve reached the English Attack Najdorf tabiya—dynamic pieces, open c-file, and rich tactical counterplay ahead.',
    setupMoves: ['e4'],
    steps: [
      {
        studentSan: 'c5',
        prompt: 'Meet 1.e4 asymmetrically with c5 to fight for d4.',
        successCoach: 'Aggressive choice! The Sicilian immediately unbalances the game.',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops the knight.',
      },
      {
        studentSan: 'd6',
        prompt: 'Play d6 to control e5 and prepare ...Nf6.',
        successCoach: 'Flexible and solid—preventing e5.',
        opponentSan: 'd4',
        opponentCoach: 'White opens the center with d4.',
      },
      {
        studentSan: 'cxd4',
        prompt: 'Capture on d4 to gain a central pawn majority (two center pawns vs White’s one).',
        successCoach: 'Correct! You now have an open c-file for your rook later.',
        opponentSan: 'Nxd4',
        opponentCoach: 'White recaptures in the center.',
      },
      {
        studentSan: 'Nf6',
        prompt: 'Develop your knight with tempo, attacking White’s e4 pawn.',
        successCoach: 'Forces White to defend e4 with Nc3.',
        opponentSan: 'Nc3',
        opponentCoach: 'White defends e4 with Nc3.',
      },
      {
        studentSan: 'a6',
        prompt: 'Play the signature Najdorf move: a6! Keep White’s pieces off b5.',
        successCoach:
          'Iconic! a6 stops Bb5+ and Ndb5 while preparing queenside expansion with ...b5.',
        opponentSan: 'Be3',
        opponentCoach: 'White plays Be3—the dangerous English Attack.',
      },
      {
        studentSan: 'e5',
        prompt: 'Strike back in the center with e5, kicking the d4 knight!',
        successCoach:
          'Bold Najdorf counterplay! You accept a slight hole on d5 in exchange for fast piece activity and space.',
      },
    ],
  },
  {
    id: 'adv-kid',
    level: 'advanced',
    title: "King's Indian Defense: Classical",
    eco: 'E92',
    playerColor: 'b',
    tagline: 'Play as Black: let White build a big center, then launch a ferocious kingside ...f5 attack.',
    introCoach:
      "In the King's Indian Defense, we invite White to take the center, fianchetto our dark-squared bishop, and then counter-attack violently on the kingside!",
    completionCoach:
      'Brilliant understanding! With the center locked, your next move is ...f5 to unleash a classic King’s Indian kingside storm.',
    setupMoves: ['d4'],
    steps: [
      {
        studentSan: 'Nf6',
        prompt: 'Meet 1.d4 flexibly with Nf6, stopping e4 for now.',
        successCoach: 'Hypermodern start—controlling the center with pieces first.',
        opponentSan: 'c4',
        opponentCoach: 'White expands on the queenside with c4.',
      },
      {
        studentSan: 'g6',
        prompt: 'Prepare to fianchetto your dark-squared bishop with g6.',
        successCoach: 'Setting up the King’s Indian dragon bishop!',
        opponentSan: 'Nc3',
        opponentCoach: 'White develops Nc3, preparing e4.',
      },
      {
        studentSan: 'Bg7',
        prompt: 'Place your bishop on g7, eyeing the long h8–a1 diagonal.',
        successCoach: 'Powerful bishop! It guards your king and pressures d4.',
        opponentSan: 'e4',
        opponentCoach: 'White builds a massive pawn center with e4.',
      },
      {
        studentSan: 'd6',
        prompt: 'Play d6 to prevent e5 and prepare ...e5 yourself.',
        successCoach: 'Essential—controlling e5 before castling.',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside quickly!',
        successCoach: 'King is safe—now you’re ready to strike at White’s center.',
        opponentSan: 'Be2',
        opponentCoach: 'White plays the Classical Be2.',
      },
      {
        studentSan: 'e5',
        prompt: 'Strike the center with e5!',
        successCoach:
          'Classic KID break! If White pushes d5, you’ll close the center and storm the kingside with ...f5.',
      },
    ],
  },
  {
    id: 'adv-catalan',
    level: 'advanced',
    title: 'Catalan Opening',
    eco: 'E04',
    playerColor: 'w',
    tagline: 'Combine Queen’s Gambit pressure with a deadly g2 bishop slicing through Black’s queenside.',
    introCoach:
      "The Catalan is a Grandmaster weapon of choice—combining c4/d4 space with a laser-beam bishop on g2.",
    completionCoach:
      'Superb! You’ve reached the heart of the Open Catalan—you’ll win back c4 with huge positional pressure down the long diagonal.',
    steps: [
      {
        studentSan: 'd4',
        prompt: 'Start with d4.',
        successCoach: 'Solid central control.',
        opponentSan: 'Nf6',
        opponentCoach: 'Black responds with Nf6.',
      },
      {
        studentSan: 'c4',
        prompt: 'Expand with c4.',
        successCoach: 'Claiming queenside space.',
        opponentSan: 'e6',
        opponentCoach: 'Black plays e6, keeping options open.',
      },
      {
        studentSan: 'g3',
        prompt: 'Signal the Catalan with g3, preparing to fianchetto your light-squared bishop!',
        successCoach:
          'That’s the Catalan! Your bishop on g2 will dominate the h1–a8 diagonal.',
        opponentSan: 'd5',
        opponentCoach: 'Black anchors the center with d5.',
      },
      {
        studentSan: 'Bg2',
        prompt: 'Fianchetto the bishop to g2.',
        successCoach: 'Laser focus on d5 and the queenside!',
        opponentSan: 'dxc4',
        opponentCoach: 'Black accepts the Open Catalan by taking on c4.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3 first—don’t rush to win c4 back, prioritize development and castling.',
        successCoach:
          'High-level patience! You prevent ...b5 tricks while keeping Black under pressure.',
        opponentSan: 'Be7',
        opponentCoach: 'Black develops Be7 to castle.',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside before recapturing on c4.',
        successCoach:
          'Masterful Catalan play! Next, Qc2 or Qa4 wins c4 back with a dominating position.',
      },
    ],
  },
  {
    id: 'adv-english',
    level: 'advanced',
    title: 'English Opening: Reversed Sicilian',
    eco: 'A20',
    playerColor: 'w',
    tagline: 'Play a Sicilian Dragon setup as White—with an extra tempo!',
    introCoach:
      "The English Opening (1.c4) leads to rich positional battles. Against 1...e5, we play a Reversed Sicilian with a fianchettoed g2 bishop!",
    completionCoach:
      'Grandmaster positional control! Your g2 bishop slices across the board while you control the d5 square.',
    steps: [
      {
        studentSan: 'c4',
        prompt: 'Open on the flank with c4 to control d5.',
        successCoach: 'Flexible and hypermodern!',
        opponentSan: 'e5',
        opponentCoach: 'Black grabs central space with e5.',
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
        prompt: 'Develop Nf3, attacking e5.',
        successCoach: 'Good!',
        opponentSan: 'Nc6',
        opponentCoach: 'Black defends e5.',
      },
      {
        studentSan: 'g3',
        prompt: 'Prepare to fianchetto your light-squared bishop with g3.',
        successCoach: 'Aiming for the long a8–h1 diagonal!',
        opponentSan: 'd5',
        opponentCoach: 'Black breaks in the center with d5.',
      },
      {
        studentSan: 'cxd5',
        prompt: 'Trade your flank c-pawn for Black’s central d-pawn!',
        successCoach: 'Classic Sicilian trade—now you have an extra central pawn.',
        opponentSan: 'Nxd5',
        opponentCoach: 'Black recaptures with the knight.',
      },
      {
        studentSan: 'Bg2',
        prompt: 'Fianchetto your bishop to g2 with tempo on the d5 knight!',
        successCoach:
          'Clinical! Your bishop dominates the diagonal and pressures Black’s center.',
      },
    ],
  },
  {
    id: 'adv-vienna-gambit',
    level: 'advanced',
    title: 'Vienna Gambit',
    eco: 'C29',
    playerColor: 'w',
    tagline: 'Launch an aggressive f4 kingside gambit with deadly central and f-file pressure.',
    introCoach:
      "The Vienna Gambit is an explosive weapon against 1...e5. We delay Nf3 so we can push f4 immediately and seize the center!",
    completionCoach:
      'Explosive attacking chess! You have a huge center, an open f-file, and rapid development.',
    steps: [
      {
        studentSan: 'e4',
        prompt: 'Start with e4.',
        successCoach: 'Classic central push.',
        opponentSan: 'e5',
        opponentCoach: 'Black plays e5.',
      },
      {
        studentSan: 'Nc3',
        prompt: 'Develop Nc3 first (the Vienna Game), keeping f4 available.',
        successCoach: 'Flexible and tricky!',
        opponentSan: 'Nf6',
        opponentCoach: 'Black attacks e4 with Nf6.',
      },
      {
        studentSan: 'f4',
        prompt: 'Unleash the Vienna Gambit with f4!',
        successCoach:
          'Aggressive! Challenging e5 on the flank—and Black cannot safely take on f4 without facing e5.',
        opponentSan: 'd5',
        opponentCoach: 'Black counters in the center with d5—the main theoretical response.',
      },
      {
        studentSan: 'fxe5',
        prompt: 'Capture on e5 to attack Black’s f6 knight!',
        successCoach: 'Forcing Black’s knight to jump into e4.',
        opponentSan: 'Nxe4',
        opponentCoach: 'Black jumps into e4.',
      },
      {
        studentSan: 'Nf3',
        prompt: 'Develop Nf3 to guard h4 and control d4.',
        successCoach: 'Essential—preventing Qh4+ tricks.',
        opponentSan: 'Bc5',
        opponentCoach: 'Black develops Bc5, eyeing f2.',
      },
      {
        studentSan: 'd4',
        prompt: 'Kick the c5 bishop and seize a massive center with d4!',
        successCoach:
          'Dominant! You win tempo on the bishop and control the center.',
      },
    ],
  },
  {
    id: 'adv-nimzo',
    level: 'advanced',
    title: 'Nimzo-Indian Defense',
    eco: 'E20',
    playerColor: 'b',
    tagline: 'Play as Black: pin c3, control e4, and strike White’s center with ...d5 and ...c5.',
    introCoach:
      "The Nimzo-Indian is widely considered Black's most respected defense to 1.d4. We pin the c3 knight immediately to fight for the dark squares!",
    completionCoach:
      'Grandmaster-level Nimzo! You’ve challenged White’s center from every angle with rapid development.',
    setupMoves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3'],
    steps: [
      {
        studentSan: 'Bb4',
        prompt: 'Pin the c3 knight immediately with Bb4!',
        successCoach:
          'Signature Nimzo-Indian! Preventing e4 by pinning its defender.',
        opponentSan: 'e3',
        opponentCoach: 'White plays the Rubinstein Variation (e3).',
      },
      {
        studentSan: 'O-O',
        prompt: 'Castle kingside right away—Black’s king is safe before White even moves the f1 bishop!',
        successCoach: 'Fast and flexible.',
        opponentSan: 'Bd3',
        opponentCoach: 'White develops Bd3, eyeing e4.',
      },
      {
        studentSan: 'd5',
        prompt: 'Claim central space and stop e4 with d5.',
        successCoach: 'Strong central anchor!',
        opponentSan: 'Nf3',
        opponentCoach: 'White develops Nf3.',
      },
      {
        studentSan: 'c5',
        prompt: 'Strike White’s d4 pawn immediately with c5!',
        successCoach:
          'Textbook Nimzo counterplay! Pressuring d4 while your king is already safely castled.',
      },
    ],
  },
];
