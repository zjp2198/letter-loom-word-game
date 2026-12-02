// Letter Loom — the game itself: screens, rounds, moves and scoring.
import { BEST_KEY, HINTS_PER_GAME, RANKS, ROUND_COUNT } from './config.js';
import { makeRng } from './random.js';
import { ensureAudio, sfx } from './audio.js';
import { allLocked, buildStrip, centreLetter, lockMatches, lockedCount, nudgeReel, spinReel, warmthCount } from './reels.js';
import { advanceRound, beginRound, currentWord, formatTime, gameDone, newGame, pointsForRound, recordSolved, roundSeconds } from './words.js';
import { buildReels, paintClue, paintFinal, paintHud, paintReels, paintSelfTest, paintSolved, setMessage, showScreen } from './render.js';
import { wireKeyboard } from './input.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '20261202');
const rng = makeRng(seed);

const game = newGame();
let screen = 'title';
let reels = [];
let par = 12;
let selected = 0;
let clockTimer = null;

const $ = (id) => document.getElementById(id);

function tickClock() {
  if (screen !== 'play') return;
  paintHud(game, reels, warmthCount(reels, currentWord(game).word), lockedCount(reels), par, roundSeconds(game, Date.now()));
}

/** Start a round: fresh strips for its word, clock running, HUD painted. */
function startRound() {
  const answer = currentWord(game).word;
  reels = answer.split('').map((letter) => buildStrip(letter, rng));
  par = beginRound(game, Date.now());
  selected = 0;
  buildReels(onReelAction);
  paintClue(currentWord(game));
  paintReels(reels, selected);
  tickClock();
  setMessage('Spin a reel or nudge it into place.');
  showScreen('play');
  screen = 'play';
  if (clockTimer) clearInterval(clockTimer);
  clockTimer = setInterval(tickClock, 500);
}

/** After any move: lock matches, refresh the HUD, solve the round if done. */
function afterMove(note) {
  const answer = currentWord(game).word;
  const fresh = lockMatches(reels, answer);
  if (fresh.length > 0) {
    sfx.lock();
    setMessage(fresh.length === 1 ? '🔒 A letter locked in gold!' : `🔒 ${fresh.length} letters locked in gold!`);
  } else if (note) setMessage(note);
  paintReels(reels, selected);
  tickClock();
  if (allLocked(reels)) solveRound();
}

/** One reel action from a click: up/down nudge or spin. Costs one move. */
function onReelAction(act, index) {
  if (screen !== 'play') return;
  ensureAudio();
  selected = index;
  const reel = reels[index];
  if (reel.locked) { setMessage('That reel is locked in gold — it stays.'); return; }
  let moved = false;
  if (act === 'up') { moved = nudgeReel(reel, -1); sfx.nudge(); }
  else if (act === 'down') { moved = nudgeReel(reel, 1); sfx.nudge(); }
  else if (act === 'spin') { moved = spinReel(reel, rng); sfx.spin(); }
  if (!moved) return;
  game.roundMoves++;
  game.movesUsed++;
  afterMove(act === 'spin' ? `Reel ${index + 1} spun to ${centreLetter(reel)}.` : null);
}

/** Spin every unlocked reel at once. Costs one move per reel spun. */
function spinAll() {
  if (screen !== 'play') return;
  ensureAudio();
  let spun = 0;
  reels.forEach((reel) => { if (spinReel(reel, rng)) spun++; });
  if (spun === 0) { setMessage('Every reel is already locked.'); return; }
  sfx.spin();
  game.roundMoves += spun;
  game.movesUsed += spun;
  afterMove(`Spun ${spun} reel${spun === 1 ? '' : 's'} at once.`);
}

/** A hint locks the first still-open reel outright. */
function useHint() {
  if (screen !== 'play') return;
  if (game.hintsLeft <= 0) { setMessage('No hints left — the loom trusts you.'); sfx.bad(); return; }
  const open = reels.findIndex((r) => !r.locked);
  if (open === -1) return;
  game.hintsLeft--;
  game.roundMoves++;
  game.movesUsed++;
  const reel = reels[open];
  while (centreLetter(reel) !== currentWord(game).word[open]) nudgeReel(reel, 1);
  sfx.hint();
  afterMove(`💡 Hint: reel ${open + 1} is ${currentWord(game).word[open]}.`);
}

/** The round is solved: score it, show the solved screen. */
function solveRound() {
  if (clockTimer) clearInterval(clockTimer);
  const seconds = roundSeconds(game, Date.now());
  const points = pointsForRound(par, game.roundMoves, seconds);
  recordSolved(game, points, seconds);
  game.totalSeconds += seconds;
  paintHud(game, reels, 5, 5, par, seconds);
  sfx.solved();
  const over = Math.max(0, game.roundMoves - par);
  const note = over === 0
    ? 'Woven at par or better — a clean tapestry!'
    : `Par was ${par} moves; you used ${game.roundMoves}.`;
  paintSolved(currentWord(game).word, game.roundMoves, seconds, points, note);
  showScreen('solved');
  screen = 'solved';
}

/** Advance: next round, or the final screen when the last word is woven. */
function nextRound() {
  advanceRound(game);
  if (gameDone(game)) {
    finishGame();
    return;
  }
  startRound();
}

/** Final screen: rank, best total, and the per-round table. */
function finishGame() {
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY) || '0'); } catch { best = 0; }
  if (game.totalScore > best) {
    best = game.totalScore;
    try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* private mode */ }
  }
  const rank = RANKS.find((r) => game.totalScore >= r.min) || RANKS[RANKS.length - 1];
  paintHud(game, reels, 5, 5, par, game.totalSeconds);
  paintFinal(game, best, rank.title);
  showScreen('end');
  screen = 'end';
}

/** Start a brand-new game from the title screen. */
function startGame() {
  ensureAudio();
  Object.assign(game, newGame());
  game.hintsLeft = HINTS_PER_GAME;
  startRound();
}

/** Restart just the current round, keeping the score so far. */
function restartRound() {
  if (screen !== 'play') return;
  game.roundMoves = 0;
  startRound();
}

// ---- buttons ---------------------------------------------------------------
$('btn-start').addEventListener('click', startGame);
$('btn-next').addEventListener('click', nextRound);
$('btn-again').addEventListener('click', startGame);
$('btn-spin-all').addEventListener('click', spinAll);
$('btn-hint').addEventListener('click', useHint);
$('btn-restart-round').addEventListener('click', restartRound);

// ---- keyboard --------------------------------------------------------------
wireKeyboard({
  screen: () => screen,
  selected: () => selected,
  select: (i) => { selected = i; paintReels(reels, selected); },
  nudge: (dir) => onReelAction(dir === -1 ? 'up' : 'down', selected),
  spin: (i) => onReelAction('spin', i),
  spinAll,
  hint: useHint,
  next: nextRound,
  start: startGame,
  again: startGame,
});

// ---- deterministic screenshot scenes ---------------------------------------
if (params.get('shot')) {
  applyShot(params.get('shot'), {
    game,
    startGame,
    solveRound,
    finish: finishGame,
    getReels: () => reels,
    repaint: () => {
      paintReels(reels, selected);
      tickClock();
    },
  });
  screen = params.get('shot') === 'start' ? 'title' : params.get('shot') === 'end' ? 'end' : params.get('shot') === 'solved' ? 'solved' : 'play';
}

// ---- headless self-test ----------------------------------------------------
if (params.get('selftest') === '1') {
  try {
    const errors = [];
    window.addEventListener('error', (ev) => errors.push(String(ev.message || ev.error)));
    const t = newGame();
    if (currentWord(t).word.length !== 5) errors.push('round word is not 5 letters');
    if (pointsForRound(12, 12, 0) !== 1000) errors.push('par scoring wrong');
    if (pointsForRound(12, 40, 0) !== 720) errors.push('over-par scoring wrong');
    if (formatTime(65) !== '1:05') errors.push('time format wrong');
    const strip = buildStrip('A', makeRng(7));
    if (!strip.strip.includes('A')) errors.push('strip misses its answer letter');
    if (strip.strip.length !== 8) errors.push('strip size wrong');
    const testReels = 'BREAD'.split('').map((c) => buildStrip(c, makeRng(9)));
    if (warmthCount(testReels, 'BREAD') < 0 || warmthCount(testReels, 'BREAD') > 5) errors.push('warmth out of range');
    if (ROUND_COUNT !== 8) errors.push('round count wrong');
    paintSelfTest(errors.length === 0 ? 'SELFTEST PASS' : `SELFTEST FAIL: ${errors.join('; ')}`);
  } catch (err) {
    paintSelfTest(`SELFTEST FAIL: ${String(err && err.message ? err.message : err)}`);
  }
}
