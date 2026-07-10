"use client";

import { useEffect, useMemo, useRef } from "react";

import { TranscriptItem } from "@/components/workspace/transcript-item";
import { WorkspaceEmptyState } from "@/components/workspace/empty-state";
import { SearchBox } from "@/components/workspace/search-box";
import { useTranscriptSearch } from "@/hooks/use-transcript-search";
import type { TranscriptSegment } from "@/types/meeting";

interface TranscriptListProps {
  segments: TranscriptSegment[];
  currentTime: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSeek: (time: number) => void;
}

export function TranscriptList({
  segments,
  currentTime,
  searchQuery,
  onSearchChange,
  onSeek,
}: TranscriptListProps) {
  const itemRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const { matches, currentMatch, activeMatchIndex, goToNext, goToPrevious, resetIndex } =
    useTranscriptSearch(segments, searchQuery);

  const activeSegmentId = useMemo(() => {
    const active = segments.find(
      (segment) =>
        currentTime >= segment.start_time_seconds &&
        currentTime < segment.end_time_seconds
    );
    return active?.id ?? null;
  }, [currentTime, segments]);

  useEffect(() => {
    resetIndex();
  }, [searchQuery, resetIndex]);

  useEffect(() => {
    if (currentMatch) {
      const segment = segments.find((item) => item.id === currentMatch.segmentId);
      if (segment) {
        onSeek(segment.start_time_seconds);
      }
    }
  }, [currentMatch, onSeek, segments]);

  useEffect(() => {
    const targetId = currentMatch?.segmentId ?? activeSegmentId;
    if (!targetId) {
      return;
    }

    itemRefs.current[targetId]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [activeSegmentId, currentMatch?.segmentId]);

  return (
    <div className="flex h-full flex-col gap-4">
      <SearchBox
        value={searchQuery}
        onChange={onSearchChange}
        placeholder="Search transcript..."
        matchCount={matches.length}
        activeMatch={activeMatchIndex}
        onNext={goToNext}
        onPrevious={goToPrevious}
      />

      {segments.length === 0 ? (
        <WorkspaceEmptyState
          title="No transcript available"
          description="This meeting does not have transcript segments yet."
        />
      ) : (
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {segments.map((segment) => (
            <TranscriptItem
              key={segment.id}
              ref={(node) => {
                itemRefs.current[segment.id] = node;
              }}
              segment={segment}
              isActive={segment.id === activeSegmentId}
              searchQuery={searchQuery}
              isCurrentMatch={
                currentMatch?.segmentId === segment.id &&
                currentMatch.index >= 0
              }
              onClick={() => onSeek(segment.start_time_seconds)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
