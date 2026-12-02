// Letter Loom — keyboard play: pick a reel, nudge it, spin it.

/**
 * Wire the keyboard. `api` is the small set of actions main.js exposes:
 * select(i), nudge(dir), spin(i), spinAll(), next(), start(), again().
 * Returns a detach function (unused by the game, kept for tests).
 */
export function wireKeyboard(api) {
  function onKey(ev) {
    if (api.screen() === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault(); api.start(); return;
    }
    if (api.screen() === 'solved' && ev.key === 'Enter') { api.next(); return; }
    if (api.screen() === 'end' && ev.key === 'Enter') { api.again(); return; }
    if (api.screen() !== 'play') return;
    const sel = api.selected();
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); api.select((sel + 4) % 5); }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); api.select((sel + 1) % 5); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); api.nudge(-1); }
    else if (ev.key === 'ArrowDown') { ev.preventDefault(); api.nudge(1); }
    else if (ev.key === ' ' || ev.key.toLowerCase() === 's') { ev.preventDefault(); api.spin(sel); }
    else if (ev.key.toLowerCase() === 'a') { api.spinAll(); }
    else if (ev.key.toLowerCase() === 'h') { api.hint(); }
    else if (ev.key >= '1' && ev.key <= '5') { api.select(Number(ev.key) - 1); }
  }
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}
