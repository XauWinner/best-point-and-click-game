// The Last Light of Gull Rock — tiny sounds, made not fetched.
// Every sound is a few oscillators through one WebAudio graph, so the game
// ships no audio files and makes no network request. Sound starts only
// after the player's first click, as browsers require.

let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, low = 1200) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = low;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

/** The sound each game moment makes. */
export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  hover() { tone(880, 0.03, 'sine', 0.03); },
  pickup() { tone(523, 0.09, 'sine', 0.12); tone(784, 0.14, 'sine', 0.12, 0.08); },
  drawer() { tone(180, 0.35, 'sawtooth', 0.05, 0, 90); noiseBurst(0.2, 0.04, 500); },
  key() { tone(392, 0.08, 'square', 0.06); tone(587, 0.12, 'square', 0.06, 0.07); },
  door() { tone(140, 0.5, 'sawtooth', 0.06, 0, 70); tone(98, 0.5, 'triangle', 0.05, 0.1, 60); },
  talk() { tone(440, 0.07, 'sine', 0.06); tone(554, 0.07, 'sine', 0.05, 0.06); },
  flint() { noiseBurst(0.12, 0.16, 2500); tone(1200, 0.05, 'square', 0.04); },
  lamp() {
    tone(262, 0.9, 'sine', 0.09);
    tone(330, 0.9, 'sine', 0.07, 0.05);
    tone(392, 1.2, 'sine', 0.08, 0.1);
    tone(523, 1.4, 'sine', 0.06, 0.2);
  },
  wrong() { tone(220, 0.12, 'triangle', 0.06, 0, 180); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.1, i * 0.12));
  },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
