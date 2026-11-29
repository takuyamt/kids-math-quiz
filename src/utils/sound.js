let audioCtx = null;
let muted = false;
let lastFanfareTime = 0;

export const setSoundMuted = (isMuted) => {
  muted = Boolean(isMuted);
};

export const isSoundMuted = () => muted;

const initAudio = () => {
  if (typeof window === 'undefined') return null;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  try {
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
};

// Helper utility to play a tone safely
const playTone = (freq, type, duration, startTime = 0) => {
  if (muted) return;

  const ctx = initAudio();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);

    gain.gain.setValueAtTime(0.1, ctx.currentTime + startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + startTime);
    osc.stop(ctx.currentTime + startTime + duration);
  } catch {
    // 再生不可環境では静かに無視する
  }
};

export const playCorrect = () => {
  // Ding! High pitch sine waves
  playTone(880, 'sine', 0.1, 0); // A5
  playTone(1760, 'sine', 0.4, 0.1); // A6
};

export const playWrong = () => {
  // Buzz... Low sawtooth
  playTone(150, 'sawtooth', 0.3, 0);
  playTone(100, 'sawtooth', 0.4, 0.1);
};

export const playFanfare = () => {
  // React StrictMode 等での極短時間の二重再生を防ぐ
  const nowMs = Date.now();
  if (nowMs - lastFanfareTime < 300) return;
  lastFanfareTime = nowMs;

  const now = 0;
  const speed = 0.1;
  const type = 'triangle';

  playTone(523.25, type, 0.2, now); // C5
  playTone(659.25, type, 0.2, now + speed); // E5
  playTone(783.99, type, 0.2, now + speed * 2); // G5
  playTone(1046.5, type, 0.6, now + speed * 3); // C6
};
