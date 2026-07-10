import { Sparkles } from "lucide-react";

import { ActionItemList } from "@/components/workspace/action-item-list";
import { ChapterList } from "@/components/workspace/chapter-list";
import { KeywordChip } from "@/components/workspace/keyword-chip";
import { WorkspaceEmptyState } from "@/components/workspace/empty-state";
import { extractKeywords } from "@/lib/keywords";
import type { ActionItem, Chapter, Summary } from "@/types/meeting";

interface SummaryPanelProps {
  summary: Summary | null;
  chapters: Chapter[];
  actionItems: ActionItem[];
  onSeek?: (time: number) => void;
  onAddActionItem: (description: string) => Promise<void>;
  onToggleActionItem: (id: number, completed: boolean) => Promise<void>;
  onEditActionItem: (id: number, description: string) => Promise<void>;
  onDeleteActionItem: (id: number) => Promise<void>;
}

export function SummaryPanel({
  summary,
  chapters,
  actionItems,
  onSeek,
  onAddActionItem,
  onToggleActionItem,
  onEditActionItem,
  onDeleteActionItem,
}: SummaryPanelProps) {
  if (!summary) {
    return (
      <WorkspaceEmptyState
        title="No AI notes yet"
        description="Summary will appear here once generated for this meeting."
      />
    );
  }

  const keywords = extractKeywords(
    `${summary.overview} ${summary.key_points}`
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Sparkles className="size-4 text-violet-600" />
        <h2 className="text-base font-semibold">AI Notes</h2>
      </div>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Overview</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {summary.overview}
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Key Points</h3>
        <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {summary.key_points}
        </p>
      </section>

      {keywords.length > 0 ? (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {keywords.map((keyword) => (
              <KeywordChip key={keyword} keyword={keyword} />
            ))}
          </div>
        </section>
      ) : null}

      <ChapterList chapters={chapters} onSeek={onSeek} />

      <ActionItemList
        items={actionItems}
        onAdd={onAddActionItem}
        onToggle={onToggleActionItem}
        onEdit={onEditActionItem}
        onDelete={onDeleteActionItem}
      />
    </div>
  );
}
