// Audio, Speech & Haptic Vibration Service for Mobile Phone Workout Guidance

export function vibratePhone(pattern: number[] = [200, 100, 200, 100, 400]) {
  try {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // Vibration not supported or denied
  }
}

export function playRestCompleteAlert(exerciseName?: string) {
  // 1. Double tactile vibration
  vibratePhone([300, 150, 300, 150, 500]);

  // 2. High-clarity pleasant audio chime
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, now); // A5
      osc1.frequency.exponentialRampToValueAtTime(1760, now + 0.25); // A6

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1108.73, now); // C#6

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.5);
      osc2.stop(now + 0.5);
    }
  } catch (e) {}

  // 3. Voice Coach spoken announcement
  speakVoiceCue(
    exerciseName
      ? `Rest complete! Next set of ${exerciseName}. Let's go!`
      : "Rest complete! Time for your next set."
  );
}

export function playPRCelebrationAlert(exerciseName: string, weightKg: number) {
  vibratePhone([150, 80, 150, 80, 250, 100, 500]);

  // Fanfare ascending tones
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startTime = ctx.currentTime + idx * 0.12;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.25, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.3);
      });
    }
  } catch (e) {}

  speakVoiceCue(`New personal record! ${weightKg} kilograms on ${exerciseName}! Outstanding work!`);
}

export function speakVoiceCue(text: string) {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.volume = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  } catch (e) {}
}
