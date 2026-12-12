// PAPER HARBOR sound: tiny WebAudio paper-and-sea blips, synthesized live.
// Nothing loads, nothing autoplays — the context is created on the first
// click or keypress, and the speaker button in the HUD mutes it.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function rustle(dur = 0.12, gain = 0.05, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  play() { rustle(0.14, 0.06); tone(520, 0.12, 'triangle', 0.05, 760); },
  hit() { rustle(0.08, 0.09); tone(180, 0.16, 'square', 0.045, 90); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.05, 110); rustle(0.2, 0.05); },
  block() { tone(340, 0.14, 'triangle', 0.06, 300); rustle(0.08, 0.03); },
  draw() { rustle(0.1, 0.035); },
  turn() { tone(392, 0.14, 'triangle', 0.05); tone(587, 0.18, 'triangle', 0.05, null, 0.09); },
  coin() { tone(988, 0.1, 'sine', 0.06); tone(1319, 0.16, 'sine', 0.06, null, 0.07); },
  charm() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.055, null, i * 0.09)); },
  bell() { tone(196, 1.1, 'sine', 0.12); tone(294, 0.9, 'sine', 0.06, null, 0.02); tone(392, 0.6, 'sine', 0.04, null, 0.04); },
  win() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, null, i * 0.12)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.06, null, i * 0.16)); },
  sail() { rustle(0.3, 0.04); tone(262, 0.3, 'sine', 0.04, 392); },
};
