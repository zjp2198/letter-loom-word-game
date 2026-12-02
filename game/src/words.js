// Letter Loom — rounds, scoring and the game clock.
import { ROUND_COUNT, SCORE, WORDS, parForRound } from './config.js';

/** A fresh game: round 0, full score, hints untouched, clock at zero. */
export function newGame() {
  return {
    roundIndex: 0,
    totalScore: 0,
    hintsLeft: 3,
    roundsSolved: 0,
    movesUsed: 0,
    roundMoves: 0,
    roundStartMs: 0,
    totalSeconds: 0,
    history: [],
  };
}

/** The word and clue for the current round. */
export function currentWord(game) { return WORDS[game.roundIndex]; }

/** True when the last round has been solved. */
export function gameDone(game) { return game.roundIndex >= ROUND_COUNT; }

/** Start the clock for a round; returns the par for it. */
export function beginRound(game, nowMs) {
  game.roundMoves = 0;
  game.roundStartMs = nowMs;
  return parForRound();
}

/** Seconds elapsed in the current round. */
export function roundSeconds(game, nowMs) {
  return Math.max(0, Math.floor((nowMs - game.roundStartMs) / 1000));
}

/**
 * Points for solving a round: base, minus over-par moves and seconds.
 * Never below the per-round floor.
 */
export function pointsForRound(par, moves, seconds) {
  const over = Math.max(0, moves - par);
  return Math.max(
    SCORE.minPerRound,
    SCORE.base - over * SCORE.perMoveOverPar - seconds * SCORE.perSecond,
  );
}

/** Record a solved round in the history and add its points to the total. */
export function recordSolved(game, points, seconds) {
  const entry = {
    word: currentWord(game).word,
    moves: game.roundMoves,
    seconds,
    points,
  };
  game.history.push(entry);
  game.totalScore += points;
  game.roundsSolved++;
  return entry;
}

/** Move on to the next round. */
export function advanceRound(game) { game.roundIndex++; }

/** Format seconds as m:ss for the HUD. */
export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
