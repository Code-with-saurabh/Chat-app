let context = null;

// Soft two-note "pop" in the style of a chat app: a short rising pair of notes with a smooth decay.
const playNote = (frequency, start, length, volume) => {
  const oscillator = context.createOscillator();
  const overtone = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "sine";
  overtone.type = "triangle";
  oscillator.frequency.setValueAtTime(frequency, start);
  overtone.frequency.setValueAtTime(frequency * 2, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);

  oscillator.connect(gain);
  overtone.connect(gain);
  gain.connect(context.destination);

  oscillator.start(start);
  overtone.start(start);
  oscillator.stop(start + length + 0.02);
  overtone.stop(start + length + 0.02);
};

export const playMessageSound = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    context ??= new AudioContext();
    context.resume();

    const now = context.currentTime;
    playNote(659.25, now, 0.16, 0.16); // E5
    playNote(987.77, now + 0.1, 0.32, 0.13); // B5
  } catch (error) {
    console.error("Sound error:", error);
  }
};

// Browsers only allow audio after a user gesture, so prepare the audio engine on the first click or key press.
const unlock = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    context ??= new AudioContext();
    context.resume();
  } catch (error) {
    console.error("Sound unlock error:", error);
  }
};
["pointerdown", "keydown"].forEach((event) => window.addEventListener(event, unlock, { once: true }));
