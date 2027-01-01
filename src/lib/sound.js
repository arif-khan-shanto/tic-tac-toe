// Short synthesised tones, so there are no audio files to download.
// Each note is [frequency in Hz, start in seconds, duration in seconds].
const SOUNDS = {
  X: [[520, 0, 0.09]],
  O: [[390, 0, 0.09]],
  win: [
    [523, 0, 0.12],
    [659, 0.12, 0.12],
    [784, 0.24, 0.25],
  ],
  lose: [
    [392, 0, 0.15],
    [311, 0.15, 0.3],
  ],
  draw: [
    [440, 0, 0.12],
    [440, 0.16, 0.2],
  ],
};

let context;

export function playSound(name) {
  // Browsers block audio until the user has interacted with the page.
  if (!window.AudioContext || navigator.userActivation?.hasBeenActive === false) {
    return;
  }
  context ??= new AudioContext();

  for (const [frequency, start, duration] of SOUNDS[name]) {
    const from = context.currentTime + start;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, from);
    gain.gain.exponentialRampToValueAtTime(0.001, from + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(from);
    oscillator.stop(from + duration);
  }
}
