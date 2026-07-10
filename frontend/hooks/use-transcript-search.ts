"use client";

import { useMemo, useState } from "react";

export interface TranscriptSearchMatch {
  segmentId: number;
  index: number;
}

export function useTranscriptSearch(
  segments: { id: number; content: string }[],
  query: string
) {
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);

  const matches = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return [] as TranscriptSearchMatch[];
    }

    const found: TranscriptSearchMatch[] = [];
    segments.forEach((segment) => {
      const content = segment.content.toLowerCase();
      let startIndex = 0;

      while (startIndex < content.length) {
        const index = content.indexOf(trimmed, startIndex);
        if (index === -1) {
          break;
        }
        found.push({ segmentId: segment.id, index });
        startIndex = index + trimmed.length;
      }
    });

    return found;
  }, [query, segments]);

  const currentMatch = matches[activeMatchIndex] ?? null;

  const goToNext = () => {
    if (matches.length === 0) {
      return;
    }
    setActiveMatchIndex((prev) => (prev + 1) % matches.length);
  };

  const goToPrevious = () => {
    if (matches.length === 0) {
      return;
    }
    setActiveMatchIndex((prev) => (prev - 1 + matches.length) % matches.length);
  };

  const resetIndex = () => setActiveMatchIndex(0);

  return {
    matches,
    currentMatch,
    activeMatchIndex,
    goToNext,
    goToPrevious,
    resetIndex,
  };
}
