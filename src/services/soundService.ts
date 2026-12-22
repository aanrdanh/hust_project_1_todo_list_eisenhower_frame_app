let audioCtx: AudioContext | null = null;

export function playCompleteSound(): void {
  if (typeof window === 'undefined') return;

  try {
    const AudioCtx = window.AudioContext;
    if (!AudioCtx) return;

    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    const notes: Array<{ frequency: number; start: number; duration: number }> = [
      { frequency: 1046.5, start: now, duration: 0.09 },
      { frequency: 1318.5, start: now + 0.055, duration: 0.13 },
    ];

    for (const note of notes) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.frequency, note.start);

      gain.gain.setValueAtTime(0.001, note.start);
      gain.gain.linearRampToValueAtTime(0.07, note.start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, note.start + note.duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(note.start);
      osc.stop(note.start + note.duration);
    }
  } catch {
    // Ignore audio failures in restricted browsers or headless environments.
  }
}
