import { formatTimestamp } from "@/lib/format";
import type { Chapter } from "@/types/meeting";

interface ChapterListProps {
  chapters: Chapter[];
  onSeek?: (time: number) => void;
}

export function ChapterList({ chapters, onSeek }: ChapterListProps) {
  if (chapters.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">Chapters</h3>
      <div className="space-y-2">
        {chapters.map((chapter) => (
          <button
            key={chapter.id}
            type="button"
            onClick={() => onSeek?.(chapter.start_time_seconds)}
            className="flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/50"
          >
            <span className="shrink-0 rounded-md bg-violet-100 px-2 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              {formatTimestamp(chapter.start_time_seconds)}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{chapter.title}</p>
              {chapter.summary ? (
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {chapter.summary}
                </p>
              ) : null}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
