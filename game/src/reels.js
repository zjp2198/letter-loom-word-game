// Letter Loom — the five reels: strips of letters, nudges, spins and locks.
import { STRIP_SIZE } from './config.js';
import { shuffled } from './random.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Build one reel's strip: the answer letter plus STRIP_SIZE-1 other letters,
 * shuffled, with the strip starting on a random (non-answer) letter so the
 * player always has something to weave.
 */
export function buildStrip(answerLetter, rng) {
  const others = shuffled(ALPHABET.split('').filter((c) => c !== answerLetter), rng);
  const strip = shuffled([answerLetter, ...others.slice(0, STRIP_SIZE - 1)], rng);
  let start = Math.floor(rng() * strip.length);
  if (strip[start] === answerLetter) start = (start + 1) % strip.length;
  return { strip, pos: start, locked: false };
}

/** The letter a reel shows in its centre cell. */
export function centreLetter(reel) { return reel.strip[reel.pos]; }

/** Move a reel one step; dir +1 walks down the strip, -1 walks up. */
export function nudgeReel(reel, dir) {
  if (reel.locked) return false;
  reel.pos = (reel.pos + dir + reel.strip.length) % reel.strip.length;
  return true;
}

/** Spin a reel to a random letter on its strip. */
export function spinReel(reel, rng) {
  if (reel.locked) return false;
  let next = Math.floor(rng() * reel.strip.length);
  if (next === reel.pos) next = (next + 1) % reel.strip.length;
  reel.pos = next;
  return true;
}

/**
 * Lock every reel whose centre letter matches the answer at that position.
 * Returns the positions that locked on this call.
 */
export function lockMatches(reels, answer) {
  const fresh = [];
  reels.forEach((reel, i) => {
    if (!reel.locked && centreLetter(reel) === answer[i]) {
      reel.locked = true;
      fresh.push(i);
    }
  });
  return fresh;
}

/** How many reels are locked. */
export function lockedCount(reels) { return reels.filter((r) => r.locked).length; }

/**
 * Warmth: how many centre letters appear anywhere in the answer,
 * counting each answer letter at most once (so duplicates cannot inflate it).
 */
export function warmthCount(reels, answer) {
  const remaining = answer.split('');
  let warm = 0;
  for (const reel of reels) {
    const letter = centreLetter(reel);
    const at = remaining.indexOf(letter);
    if (at !== -1) { warm++; remaining.splice(at, 1); }
  }
  return warm;
}

/** True when every reel is locked: the word is woven. */
export function allLocked(reels) { return reels.every((r) => r.locked); }
