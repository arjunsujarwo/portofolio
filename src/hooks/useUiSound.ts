import { useCallback, useEffect, useRef } from "react";

export type SoundKind = "hover" | "click" | "jump" | "coin" | "shoot" | "hit" | "hurt" | "gameover";

interface Note {
  start: number;
  end: number;
  offset: number;
  duration: number;
  type: OscillatorType;
  volume: number;
}

const SOUND_PATTERNS: Record<SoundKind, Note[]> = {
  hover: [{ start: 640, end: 480, offset: 0, duration: 0.045, type: "sine", volume: 0.009 }],
  click: [{ start: 920, end: 620, offset: 0, duration: 0.055, type: "square", volume: 0.015 }],
  jump: [{ start: 340, end: 760, offset: 0, duration: 0.12, type: "square", volume: 0.02 }],
  coin: [
    { start: 988, end: 988, offset: 0, duration: 0.06, type: "square", volume: 0.022 },
    { start: 1319, end: 1568, offset: 0.06, duration: 0.12, type: "square", volume: 0.022 },
  ],
  shoot: [{ start: 780, end: 260, offset: 0, duration: 0.09, type: "sawtooth", volume: 0.018 }],
  hit: [
    { start: 520, end: 880, offset: 0, duration: 0.06, type: "square", volume: 0.022 },
    { start: 880, end: 1240, offset: 0.05, duration: 0.08, type: "square", volume: 0.02 },
  ],
  hurt: [
    { start: 280, end: 120, offset: 0, duration: 0.18, type: "sawtooth", volume: 0.026 },
  ],
  gameover: [
    { start: 440, end: 392, offset: 0, duration: 0.14, type: "square", volume: 0.024 },
    { start: 349, end: 311, offset: 0.15, duration: 0.14, type: "square", volume: 0.024 },
    { start: 261, end: 196, offset: 0.3, duration: 0.28, type: "sawtooth", volume: 0.024 },
  ],
};

export function useUiSound(enabled: boolean) {
  const soundContext = useRef<AudioContext | null>(null);

  useEffect(
    () => () => {
      if (soundContext.current && soundContext.current.state !== "closed") {
        void soundContext.current.close().catch(() => {});
      }
    },
    [],
  );

  return useCallback(
    (kind: SoundKind) => {
      if (!enabled) return;
      try {
        const context = soundContext.current ?? new AudioContext();
        soundContext.current = context;
        if (context.state === "suspended") {
          void context.resume().catch(() => {});
        }
        const notes = SOUND_PATTERNS[kind];
        for (const note of notes) {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const startedAt = context.currentTime + note.offset;
          oscillator.type = note.type;
          oscillator.frequency.setValueAtTime(note.start, startedAt);
          oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, note.end), startedAt + note.duration);
          gain.gain.setValueAtTime(0.0001, startedAt);
          gain.gain.exponentialRampToValueAtTime(note.volume, startedAt + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, startedAt + note.duration);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(startedAt);
          oscillator.stop(startedAt + note.duration + 0.01);
        }
      } catch {
        // Ignore AudioContext restrictions on unsupported browsers
      }
    },
    [enabled],
  );
}
