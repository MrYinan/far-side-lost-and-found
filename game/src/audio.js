// Tiny synthesized sound effects: no audio files, everything is Web Audio.

let context = null;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = value;
}

export function soundEnabled() {
  return enabled;
}

function tone(frequency, start, duration, type = "sine", gain = 0.12) {
  if (!enabled) return;
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume();
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(gain, context.currentTime + start);
  volume.gain.exponentialRampToValueAtTime(0.001, context.currentTime + start + duration);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(context.currentTime + start);
  oscillator.stop(context.currentTime + start + duration);
}

export function playFind(combo) {
  const base = 660 + Math.min(combo, 8) * 40;
  tone(base, 0, 0.16);
  tone(base * 1.5, 0.08, 0.22);
}

export function playMiss() {
  tone(160, 0, 0.2, "triangle", 0.1);
}

export function playHint() {
  tone(880, 0, 0.14);
  tone(1174, 0.1, 0.18);
}

export function playChapterComplete() {
  [523, 659, 784, 1046].forEach((note, i) => tone(note, i * 0.13, 0.3));
}

export function playGameOver() {
  [392, 330, 262].forEach((note, i) => tone(note, i * 0.18, 0.34, "triangle"));
}
