"use client";

import { Pause, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MediaPlayerProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onToggle: () => void;
  onSeek: (time: number) => void;
}

export function MediaPlayer({
  currentTime,
  duration,
  isPlaying,
  onToggle,
  onSeek,
}: MediaPlayerProps) {
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>Meeting recording</span>
        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-700 dark:bg-violet-950 dark:text-violet-300">
          Sample audio
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={onToggle}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
        </Button>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <input
            type="range"
            min={0}
            max={duration}
            step={0.5}
            value={currentTime}
            onChange={(event) => onSeek(Number(event.target.value))}
            className={cn(
              "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-violet-600"
            )}
            aria-label="Seek playback position"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{formatTimestamp(currentTime)}</span>
            <span>{formatTimestamp(duration)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
