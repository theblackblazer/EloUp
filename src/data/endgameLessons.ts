import type { FundamentalLesson } from './fundamentalLessons';

export const ENDGAME_LESSONS: FundamentalLesson[] = [
  {
    id: 'end-queen-mate',
    category: 'Basic Checkmates',
    title: '1. King + Queen vs King (Box Method)',
    tagline: 'Shrink the enemy King’s box step by step, then bring your King in—never stalemate!',
    initialFen: '8/8/8/4k3/8/8/1Q6/4K3 w - - 0 1',
    playerColor: 'w',
    keyTakeaway: 'Use your Queen a Knight’s jump away from the enemy King to shrink the box, then bring your own King.',
    introCoach:
      "Checking endlessly with the Queen won't checkmate! Instead, use your Queen to trap the enemy King in a smaller and smaller box, then walk your King over.",
    completionCoach:
      'Clean technique! Always watch out for stalemate when the enemy King is trapped on the edge.',
    steps: [
      {
        studentSan: 'Qc3',
        prompt: 'Place your Queen a knight’s jump away from Black’s King (Qc3) to cut off the 3rd rank and c-file!',
        successCoach:
          'Textbook! Black’s King is now trapped in the upper-right box.',
        opponentSan: 'Kd5',
        opponentCoach: 'Black tries to stay near the center with Kd5.',
      },
      {
        studentSan: 'Ke2',
        prompt: 'Now bring your own King toward the action with Ke2!',
        successCoach:
          'Great! Remember: your Queen cannot checkmate alone—your King must join the fight.',
      },
    ],
  },
  {
    id: 'end-rook-cutoff',
    category: 'Basic Checkmates',
    title: '2. King + Rook vs King (The Cutoff)',
    tagline: 'Cut off the enemy King along a rank or file with your Rook, then march your King up.',
    initialFen: '8/8/8/3k4/8/8/1R6/3K4 w - - 0 1',
    playerColor: 'w',
    keyTakeaway: 'Cut the King off first, then use your King + Rook together to drive them to the edge.',
    introCoach:
      "King + Rook vs King is a must-know endgame! First, use your Rook to build a wall that cuts Black's King off from half the board.",
    completionCoach:
      'Textbook Rook endgame! Keeping the enemy King cut off makes checkmate effortless.',
    steps: [
      {
        studentSan: 'Rb4',
        prompt: 'Build a wall on the 4th rank with Rb4, cutting Black’s King off!',
        successCoach:
          'Clinical! Black’s King can no longer cross the 4th rank.',
        opponentSan: 'Kc5',
        opponentCoach: 'Black attacks your Rook with Kc5.',
      },
      {
        studentSan: 'Rg4',
        prompt: 'Slide your Rook safely along the SAME 4th rank to g4—keeping the wall intact!',
        successCoach:
          'Smart! You kept Black’s King trapped above the 4th rank while staying completely safe.',
      },
    ],
  },
  {
    id: 'end-opposition',
    category: 'Pawn Endgames',
    title: '3. Pawn Endgame: Direct Opposition',
    tagline: 'Whoever has to move loses the opposition—force the enemy King to step aside!',
    initialFen: '8/8/3k4/8/3P4/3K4/8/8 w - - 0 1',
    playerColor: 'w',
    keyTakeaway: 'Kings facing each other with 1 square between them = Opposition. The player NOT to move has it!',
    introCoach:
      "In King + Pawn endgames, the side that seizes 'Opposition' (Kings facing each other with one square between them, opponent to move) wins!",
    completionCoach:
      'Endgame mastery! By taking the opposition, you force Black’s King to give way so your pawn can march.',
    steps: [
      {
        studentSan: 'Kc4',
        prompt: 'Outflank and take the diagonal/direct opposition—step to Kc4!',
        successCoach:
          'Strong! You advance ahead of your pawn and challenge Black’s King.',
        opponentSan: 'Kc6',
        opponentCoach: 'Black steps directly in front of your King (Kc6) to take opposition.',
      },
      {
        studentSan: 'd5+',
        prompt: 'Use your pawn tempo! Push d5+ with check to force Black’s King back!',
        successCoach:
          'Clinical! That spare pawn move flips the opposition right back in your favor.',
      },
    ],
  },
  {
    id: 'end-lucena',
    category: 'Rook Endgames',
    title: '4. The Lucena Position (Build the Bridge)',
    tagline: 'The #1 winning technique in Rook endgames: shield your King from checks with your Rook!',
    initialFen: '1K1k4/1P6/8/8/8/8/r7/3R4 w - - 0 1',
    playerColor: 'w',
    keyTakeaway: 'Push your Rook to the 4th rank first, then step your King out and block checks by “building a bridge”.',
    introCoach:
      "This is the famous Lucena Position! Your pawn is on b7 and your King is blocking it on b8. How do you get your King out without getting checked forever?",
    completionCoach:
      'Grandmaster technique! Once your Rook reaches d4, it will block Black’s vertical checks so b8=Q wins.',
    steps: [
      {
        studentSan: 'Rd4',
        prompt: 'Lift your Rook to the 4th rank (Rd4) so it can shield your King later!',
        successCoach:
          'That’s “building the bridge”! Rd4 prepares to block Black’s checks on the b-file.',
        opponentSan: 'Ra1',
        opponentCoach: 'Black drops the Rook to a1 to wait and check from behind.',
      },
      {
        studentSan: 'Ka7',
        prompt: 'Now step your King out to a7 (or c7) to clear b8 for your pawn!',
        successCoach:
          'Textbook Lucena! If Black checks with Ra7+, you play Kb6 and then Rb4 blocks all checks.',
      },
    ],
  },
  {
    id: 'end-philidor',
    category: 'Rook Endgames',
    title: '5. The Philidor Position (Easy Draw)',
    tagline: 'The #1 drawing technique in Rook endgames: hold the 6th rank, then check from behind!',
    initialFen: '4k3/8/4P3/4K3/8/8/8/r4R2 b - - 0 1',
    playerColor: 'b',
    keyTakeaway: 'Keep your Rook on the 3rd/6th rank until the pawn pushes—then drop to the back rank and check from behind!',
    introCoach:
      "You're down a pawn as Black in a Rook endgame—don't resign! Use the Philidor Position: guard your 3rd rank (a6/r6) until White pushes the pawn, then check from behind.",
    completionCoach:
      'Saved the half point! Because White’s King has nowhere to hide from behind checks, it’s a forced draw.',
    steps: [
      {
        studentSan: 'Ra6',
        prompt: 'Place your Rook on the 6th rank (Ra6) to stop White’s King from advancing to f6 or d6!',
        successCoach:
          'Textbook Philidor! White’s King cannot step past the 5th rank, so White must push the pawn.',
        opponentSan: 'e7',
        opponentCoach: 'White pushes e7, trying to promote.',
      },
      {
        studentSan: 'Ra1',
        prompt: 'Now that the pawn has advanced, drop your Rook to the back rank (Ra1) to check from behind!',
        successCoach:
          'Drawn! White’s King has nowhere to hide from endless checks from behind.',
      },
    ],
  },
  {
    id: 'end-breakthrough',
    category: 'Pawn Endgames',
    title: '6. Pawn Breakthrough Sacrifice',
    tagline: 'In a locked pawn race, sacrifice one pawn to create an unstoppable passed pawn!',
    initialFen: '8/ppp5/8/PPP5/8/8/4K3/4k3 w - - 0 1',
    playerColor: 'w',
    keyTakeaway: 'When facing 3 pawns vs 3 pawns, pushing the middle pawn (b6!) often forces a breakthrough.',
    introCoach:
      "Both sides have 3 pawns facing each other on a5/b5/c5 vs a7/b7/c7! Can you sacrifice a pawn to break through and promote?",
    completionCoach:
      'Pure endgame magic! Sacrificing two pawns clears the way for your remaining pawn to promote unstoppably.',
    steps: [
      {
        studentSan: 'b6',
        prompt: 'Push the middle pawn (b6!) to shatter Black’s pawn wall!',
        successCoach:
          'Brilliant breakthrough! Whether Black takes with axb6 or cxb6, your other pawns will push through.',
        opponentSan: 'axb6',
        opponentCoach: 'Black captures with axb6.',
      },
      {
        studentSan: 'c6',
        prompt: 'Now sacrifice the c-pawn too with c6! Force Black to open the a-file or b-file.',
        successCoach:
          'Unstoppable! After bxc6, a6 promotes straight to a Queen!',
      },
    ],
  },
];
