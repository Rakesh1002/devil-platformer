// Simple Web Audio API sound generator
// No external files needed - generates sounds programmatically

let ctx = null;
let enabled = true;

export function initAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return ctx;
}

export function toggleAudio() {
  enabled = !enabled;
  return enabled;
}

export function isAudioEnabled() {
  return enabled;
}

function ensureCtx() {
  if (!ctx) initAudio();
  if (ctx.state === 'suspended') ctx.resume();
}

function now() {
  return ctx ? ctx.currentTime : 0;
}

// ---- Sound generators ----

export function playJump() {
  if (!enabled) return;
  ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(200, now());
  osc.frequency.exponentialRampToValueAtTime(500, now() + 0.08);
  gain.gain.setValueAtTime(0.08, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.12);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now());
  osc.stop(now() + 0.12);
}

export function playLand() {
  if (!enabled) return;
  ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(120, now());
  osc.frequency.exponentialRampToValueAtTime(60, now() + 0.06);
  gain.gain.setValueAtTime(0.06, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.08);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now());
  osc.stop(now() + 0.08);
}

export function playDeath() {
  if (!enabled) return;
  ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(300, now());
  osc.frequency.exponentialRampToValueAtTime(60, now() + 0.25);
  gain.gain.setValueAtTime(0.12, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.3);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now());
  osc.stop(now() + 0.3);
}

export function playWin() {
  if (!enabled) return;
  ensureCtx();
  const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now() + i * 0.1);
    gain.gain.setValueAtTime(0, now() + i * 0.1);
    gain.gain.linearRampToValueAtTime(0.1, now() + i * 0.1 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now() + i * 0.1 + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now() + i * 0.1);
    osc.stop(now() + i * 0.1 + 0.4);
  });
}

export function playCrumble() {
  if (!enabled) return;
  ensureCtx();
  const bufferSize = ctx.sampleRate * 0.2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.max(0, 1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, now());
  source.buffer = buffer;
  gain.gain.setValueAtTime(0.15, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.2);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now());
}

export function playSpikeExtend() {
  if (!enabled) return;
  ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(800, now());
  osc.frequency.exponentialRampToValueAtTime(150, now() + 0.15);
  gain.gain.setValueAtTime(0.1, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.18);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now());
  osc.stop(now() + 0.18);
}

export function playCheckpoint() {
  if (!enabled) return;
  ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now());
  osc.frequency.exponentialRampToValueAtTime(1320, now() + 0.15);
  gain.gain.setValueAtTime(0.1, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.2);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now());
  osc.stop(now() + 0.2);
}

export function playMenuClick() {
  if (!enabled) return;
  ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, now());
  gain.gain.setValueAtTime(0.06, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now());
  osc.stop(now() + 0.06);
}

export function playMenuBack() {
  if (!enabled) return;
  ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(400, now());
  gain.gain.setValueAtTime(0.06, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now());
  osc.stop(now() + 0.06);
}

export function playFalling() {
  if (!enabled) return;
  ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(100, now());
  osc.frequency.exponentialRampToValueAtTime(20, now() + 0.3);
  gain.gain.setValueAtTime(0.08, now());
  gain.gain.exponentialRampToValueAtTime(0.001, now() + 0.35);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now());
  osc.stop(now() + 0.35);
}
