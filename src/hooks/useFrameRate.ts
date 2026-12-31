import { useEffect, useState } from "react";

export function useFrameRate(enabled: boolean) {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    let frame = 0;
    let frames = 0;
    let startedAt = 0;
    let lastUpdate = 0;
    const sample = (time: number) => {
      if (startedAt === 0) startedAt = time;
      frames += 1;
      if (time - lastUpdate >= 1000) {
        setFps(Math.round((frames * 1000) / Math.max(1, time - startedAt)));
        frames = 0;
        startedAt = time;
        lastUpdate = time;
      }
      frame = requestAnimationFrame(sample);
    };
    frame = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(frame);
  }, [enabled]);

  return enabled ? fps : 0;
}
