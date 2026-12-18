// Tiny WebAudio market sounds — no audio files, everything synthesised offline.
let ctx = null;
export let soundOn = true;
export function toggleSound() { soundOn = !soundOn; return soundOn; }
function tone(freq, dur = 0.12, type = 'triangle', gain = 0.12, when = 0) {
  if (!soundOn) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch { /* audio is decoration, never break the game */ }
}
export const sfx = {
  play: () => tone(520, 0.09, 'triangle', 0.1),
  trump: () => { tone(392, 0.12); tone(587, 0.16, 'triangle', 0.12, 0.09); },
  coins: () => { tone(988, 0.1, 'sine', 0.14); tone(1319, 0.18, 'sine', 0.14, 0.08); },
  lose: () => tone(220, 0.25, 'sawtooth', 0.05),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'triangle', 0.11, i * 0.16)),
};
