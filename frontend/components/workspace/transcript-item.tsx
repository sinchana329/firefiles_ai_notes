"use client";

import { forwardRef } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatTimestamp, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TranscriptSegment } from "@/types/meeting";

interface TranscriptItemProps {
  segment: TranscriptSegment;
  isActive: boolean;
  searchQuery?: string;
  isCurrentMatch?: boolean;
  onClick: () => void;
}

function highlightText(content: string, query: string, isCurrentMatch: boolean) {
  if (!query.trim()) {
    return content;
  }

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = content.split(regex);

  return parts.map((part, index) => {
    if (part.toLowerCase() === query.toLowerCase()) {
      return (
        <mark
          key={index}
          className={cn(
            "rounded bg-yellow-200 px-0.5 text-foreground dark:bg-yellow-900/60",
            isCurrentMatch && "ring-2 ring-yellow-500"
          )}
        >
          {part}
        </mark>
      );
    }
    return part;
  });
}

export const TranscriptItem = forwardRef<HTMLButtonElement, TranscriptItemProps>(
  function TranscriptItem(
    { segment, isActive, searchQuery = "", isCurrentMatch = false, onClick },
    ref
  ) {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={cn(
          "flex w-full gap-3 rounded-xl border p-3 text-left transition-colors hover:bg-muted/50",
          isActive && "border-violet-300 bg-violet-50 dark:border-violet-800 dark:bg-violet-950/30"
        )}
      >
        <Avatar className="size-9 shrink-0">
          <AvatarFallback className="bg-muted text-xs">
            {getInitials(segment.speaker_name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{segment.speaker_name}</span>
            <span className="text-xs text-muted-foreground">
              {formatTimestamp(segment.start_time_seconds)}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-foreground/90">
            {highlightText(segment.content, searchQuery, isCurrentMatch)}
          </p>
        </div>
      </button>
    );
  }
);
