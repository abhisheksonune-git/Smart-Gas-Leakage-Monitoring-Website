let audioCtx: AudioContext | null = null;
let alarmInterval: ReturnType<typeof setInterval> | null = null;
let isPlaying = false;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return audioCtx;
}

function playBeep(ctx: AudioContext, frequency: number, duration: number, startTime: number, type: OscillatorType = 'square') {
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);

  gainNode.gain.setValueAtTime(0.3, startTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

function playAlarmPattern(ctx: AudioContext) {
  const now = ctx.currentTime;
  playBeep(ctx, 880, 0.15, now, 'square');
  playBeep(ctx, 1100, 0.15, now + 0.2, 'square');
  playBeep(ctx, 880, 0.15, now + 0.4, 'square');
  playBeep(ctx, 1100, 0.15, now + 0.6, 'square');
}

export function startAlarm() {
  if (isPlaying) return;
  isPlaying = true;
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    playAlarmPattern(ctx);
    alarmInterval = setInterval(() => {
      const c = getAudioContext();
      playAlarmPattern(c);
    }, 1200);
  } catch {
    // Audio not supported
  }
}

export function stopAlarm() {
  if (!isPlaying) return;
  isPlaying = false;
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
}

export function playWarningBeep() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    playBeep(ctx, 660, 0.2, now, 'sine');
    playBeep(ctx, 660, 0.2, now + 0.3, 'sine');
  } catch {
    // Audio not supported
  }
}

export function isAlarmPlaying() {
  return isPlaying;
}
