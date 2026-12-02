// Letter Loom — deterministic scenes for the screenshots (?shot=…&seed=…).
// These run only when the page is opened with ?shot=; normal play never calls them.
import { centreLetter } from './reels.js';

/** Put `letter` in a reel's centre cell by walking its strip to it. */
function centreOn(reel, letter) {
  const at = reel.strip.indexOf(letter);
  if (at !== -1) reel.pos = at;
}

/**
 * Stage one of the four screenshot scenes. `hooks` is what main.js hands over:
 * getReels, repaint, startGame, solveRound, finish, and the game object.
 */
export function applyShot(shot, hooks) {
  const { game } = hooks;
  if (shot === 'start') return; // the title screen is already showing.
  if (shot === 'play') {
    hooks.startGame();
    const reels = hooks.getReels();
    // Two letters already locked in gold, two more warm, one cold:
    // B R locked; A and D in the word but misplaced; X nowhere in it.
    const centres = ['B', 'R', 'A', 'X', 'D'];
    reels.forEach((reel, i) => centreOn(reel, centres[i]));
    reels[0].locked = true;
    reels[1].locked = true;
    game.roundMoves = 7;
    game.roundStartMs = Date.now() - 47000;
    hooks.repaint();
    return;
  }
  if (shot === 'solved') {
    hooks.startGame();
    const reels = hooks.getReels();
    const answer = 'BREAD';
    reels.forEach((reel, i) => { centreOn(reel, answer[i]); reel.locked = true; });
    game.roundMoves = 9;
    game.roundStartMs = Date.now() - 38000;
    hooks.repaint();
    hooks.solveRound();
    return;
  }
  if (shot === 'end') {
    // A finished game: eight woven words, one line each, and a total.
    const words = ['BREAD', 'OCEAN', 'MUSIC', 'LIGHT', 'BRAVE', 'CLOUD', 'DANCE', 'FLAME'];
    const moves = [9, 11, 8, 14, 10, 12, 7, 13];
    const seconds = [38, 52, 41, 66, 47, 58, 35, 61];
    game.history = words.map((word, i) => ({
      word,
      moves: moves[i],
      seconds: seconds[i],
      points: 1000 - Math.max(0, moves[i] - 12) * 10 - seconds[i] * 2,
    }));
    game.totalScore = game.history.reduce((s, h) => s + h.points, 0);
    game.totalSeconds = seconds.reduce((s, v) => s + v, 0);
    game.roundsSolved = 8;
    game.roundIndex = 8;
    hooks.finish();
  }
}
