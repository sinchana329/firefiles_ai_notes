"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseMediaPlayerOptions {
  durationSeconds: number;
  onTimeUpdate?: (time: number) => void;
}

export function useMediaPlayer({
  durationSeconds,
  onTimeUpdate,
}: UseMediaPlayerOptions) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const duration = Math.max(durationSeconds, 1);

  const stopTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const seek = useCallback(
    (time: number) => {
      const clamped = Math.min(Math.max(time, 0), duration);
      setCurrentTime(clamped);
      onTimeUpdate?.(clamped);
    },
    [duration, onTimeUpdate]
  );

  const play = useCallback(() => setIsPlaying(true), []);
  const pause = useCallback(() => setIsPlaying(false), []);
  const toggle = useCallback(() => setIsPlaying((value) => !value), []);

  useEffect(() => {
    if (!isPlaying) {
      stopTimer();
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.5;
        if (next >= duration) {
          setIsPlaying(false);
          onTimeUpdate?.(duration);
          return duration;
        }
        onTimeUpdate?.(next);
        return next;
      });
    }, 500);

    return stopTimer;
  }, [duration, isPlaying, onTimeUpdate, stopTimer]);

  useEffect(() => () => stopTimer(), [stopTimer]);

  return {
    currentTime,
    duration,
    isPlaying,
    play,
    pause,
    toggle,
    seek,
  };
}
