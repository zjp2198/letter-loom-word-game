// Letter Loom — everything the player sees, built as plain DOM.
import { centreLetter } from './reels.js';
import { formatTime } from './words.js';

const $ = (id) => document.getElementById(id);

/** Show exactly one screen; the others hide. */
export function showScreen(name) {
  for (const id of ['screen-title', 'screen-play', 'screen-solved', 'screen-end']) {
    $(id).classList.toggle('hidden', id !== `screen-${name}`);
  }
}

/** Build the five reel columns once, with their buttons wired to `onAction`. */
export function buildReels(onAction) {
  const holder = $('reels');
  holder.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const reel = document.createElement('div');
    reel.className = 'reel';
    reel.dataset.index = String(i);
    reel.innerHTML =
      '<button class="nudge" data-act="up" aria-label="Nudge reel up">▲</button>' +
      '<div class="cell">·</div><div class="cell center">·</div><div class="cell">·</div>' +
      '<button class="nudge" data-act="down" aria-label="Nudge reel down">▼</button>' +
      '<button class="spin">SPIN 🎲</button>';
    reel.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button');
      if (!btn) return;
      if (btn.classList.contains('spin')) onAction('spin', i);
      else onAction(btn.dataset.act === 'up' ? 'up' : 'down', i);
    });
    holder.appendChild(reel);
  }
}

/** Paint every reel's letters from its strip and lock state. */
export function paintReels(reels, selected) {
  const holder = $('reels');
  [...holder.children].forEach((el, i) => {
    const reel = reels[i];
    const cells = el.querySelectorAll('.cell');
    const n = reel.strip.length;
    cells[0].textContent = reel.strip[(reel.pos - 1 + n) % n];
    cells[1].textContent = centreLetter(reel);
    cells[2].textContent = reel.strip[(reel.pos + 1) % n];
    el.classList.toggle('locked', reel.locked);
    el.classList.toggle('selected', selected === i);
  });
}

/** Paint the HUD: round, score, moves, clue, warmth, locks, par and clock. */
export function paintHud(game, reels, warmth, locks, par, seconds) {
  $('stat-round').textContent = `ROUND ${Math.min(game.roundIndex + 1, 8)} / 8`;
  $('stat-score').textContent = `SCORE ${game.totalScore}`;
  $('stat-moves').textContent = `MOVES ${game.roundMoves}`;
  $('warmth-count').textContent = String(warmth);
  $('lock-count').textContent = String(locks);
  $('par-moves').textContent = String(par);
  $('timer').textContent = formatTime(seconds);
  $('hints-left').textContent = `(${game.hintsLeft})`;
}

/** Set the clue line for the round. */
export function paintClue(word) { $('clue-text').textContent = word.clue; }

/** The one-line feedback under the reels. */
export function setMessage(text) { $('message').textContent = text; }

/** Fill the round-solved screen. */
export function paintSolved(word, moves, seconds, points, note) {
  $('solved-word').textContent = word;
  $('solved-moves').textContent = String(moves);
  $('solved-time').textContent = formatTime(seconds);
  $('solved-points').textContent = `+${points} points`;
  $('solved-note').textContent = note;
}

/** Fill the final screen with the per-round table, total and rank. */
export function paintFinal(game, best, rankTitle) {
  const rows = game.history.map((h, i) =>
    `<div class="row"><span>Round ${i + 1} · ${h.word}</span><span>${h.moves} moves · ${formatTime(h.seconds)} · +${h.points}</span></div>`,
  ).join('');
  $('final-stats').innerHTML =
    rows +
    `<div class="row"><span><b>TOTAL SCORE</b></span><span><b>${game.totalScore}</b> / 8000</span></div>` +
    `<div class="row"><span>Best total (this browser)</span><span>${best}</span></div>` +
    `<div class="row"><span>Time at the loom</span><span>${formatTime(game.totalSeconds)}</span></div>`;
  $('final-rank').textContent = rankTitle;
}

/** Write the headless self-test verdict where a harness can read it. */
export function paintSelfTest(text) { $('selftest').textContent = text; }
