// Letter Loom — all sound is synthesized with WebAudio; no audio files.

let ctx = null;
let muted = false;

/** Lazily create the audio context on first user gesture. */
export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

/** Play one short sine blip at `freq` Hz for `dur` seconds. */
function blip(freq, dur, gainValue, when = 0) {
  const ac = ensureAudio();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  nudge() { blip(520, 0.07, 0.12); },
  spin() { blip(300, 0.09, 0.12); blip(420, 0.09, 0.10, 0.06); },
  lock() { blip(660, 0.12, 0.16); blip(880, 0.16, 0.16, 0.08); },
  solved() { [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.22, 0.16, i * 0.11)); },
  hint() { blip(740, 0.14, 0.14); },
  bad() { blip(180, 0.15, 0.10); },
};
