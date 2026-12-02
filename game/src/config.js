// Letter Loom — every tuning number and the word list in one place.
// The words and clues below are the author's own; no word list was copied in.

/** How many words a full game weaves. */
export const ROUND_COUNT = 8;

/** Letters shown on each reel's strip (the answer letter is always in it). */
export const STRIP_SIZE = 8;

/** Moves over par cost this many points each; seconds cost this many. */
export const SCORE = { base: 1000, perMoveOverPar: 10, perSecond: 2, minPerRound: 100 };

/** Hints per game: a hint locks one still-open reel outright. */
export const HINTS_PER_GAME = 3;

/** Par moves for a round: enough nudges to walk every reel home, no luck needed. */
export function parForRound() { return 12; }

/**
 * The eight words, in play order. Each clue is written for its word and
 * names nothing else; the answer is always exactly five letters.
 */
export const WORDS = [
  { word: 'BREAD', clue: 'Baked daily, sliced for sandwiches' },
  { word: 'OCEAN', clue: 'Most of Earth is covered by it' },
  { word: 'MUSIC', clue: 'Melody and rhythm you can hum' },
  { word: 'LIGHT', clue: 'What a lamp gives a dark room' },
  { word: 'BRAVE', clue: 'Not afraid when it matters most' },
  { word: 'CLOUD', clue: 'A white puff drifting in the sky' },
  { word: 'DANCE', clue: 'Move your feet to the music' },
  { word: 'FLAME', clue: 'What a candle’s wick wears' },
];

/** Ranks for the final screen, by total score out of 8000. */
export const RANKS = [
  { min: 7200, title: '🏆 Master Weaver — the loom sings your name!' },
  { min: 6000, title: '🥇 Golden Thread — a tapestry to be proud of' },
  { min: 4500, title: '🥈 Steady Hands — fine weaving, few loose ends' },
  { min: 0, title: '🧶 Apprentice Weaver — the loom is patient; weave again!' },
];

/** localStorage key for the best total (this browser only). */
export const BEST_KEY = 'letter-loom.best';
