"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { AppLayout } from "@/components/layout/app-layout";
import { ErrorState } from "@/components/shared/error-state";
import { AIChatPanel } from "@/components/workspace/ai-chat-panel";
import { IntegrationPlaceholders } from "@/components/workspace/integration-placeholders";
import { MeetingHeader } from "@/components/workspace/meeting-header";
import { MeetingTabs } from "@/components/workspace/meeting-tabs";
import { MediaPlayer } from "@/components/workspace/media-player";
import { WorkspaceSkeleton } from "@/components/workspace/loading-skeleton";
import { SummaryPanel } from "@/components/workspace/summary-panel";
import { TranscriptList } from "@/components/workspace/transcript-list";
import { useActionItems } from "@/hooks/use-action-items";
import { useMediaPlayer } from "@/hooks/use-media-player";
import { useMeeting } from "@/hooks/use-meeting";
import { useTranscript } from "@/hooks/use-transcript";
import { cn } from "@/lib/utils";
import type { WorkspaceTab } from "@/types/meeting";

interface MeetingWorkspaceProps {
  meetingId: number;
}

export function MeetingWorkspace({ meetingId }: MeetingWorkspaceProps) {
  const { meeting, loading, error, refetch } = useMeeting(meetingId);
  const {
    segments,
    loading: transcriptLoading,
    error: transcriptError,
    refetch: refetchTranscript,
  } = useTranscript(meetingId);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("notes");
  const [transcriptSearch, setTranscriptSearch] = useState("");

  const durationSeconds = useMemo(() => {
    if (segments.length > 0) {
      return Math.ceil(
        Math.max(...segments.map((segment) => segment.end_time_seconds))
      );
    }

    if (meeting?.start_time && meeting?.end_time) {
      const start = new Date(meeting.start_time).getTime();
      const end = new Date(meeting.end_time).getTime();
      return Math.max(60, Math.round((end - start) / 1000));
    }

    return 3600;
  }, [meeting, segments]);

  const player = useMediaPlayer({ durationSeconds });

  const actionItems = useActionItems(meetingId, meeting?.action_items ?? []);

  useEffect(() => {
    if (meeting?.action_items) {
      actionItems.syncItems(meeting.action_items);
    }
  }, [meeting?.action_items, actionItems.syncItems]);

  const handleSeek = useCallback(
    (time: number) => {
      player.seek(time);
      if (window.matchMedia("(max-width: 1023px)").matches) {
        setActiveTab("transcript");
      }
    },
    [player]
  );

  const isLoading = loading || transcriptLoading;
  const loadError = error ?? transcriptError;

  const retryAll = async () => {
    await Promise.all([refetch(), refetchTranscript()]);
  };

  const notesPane = meeting ? (
    <SummaryPanel
      summary={meeting.summary}
      chapters={meeting.chapters}
      actionItems={actionItems.items}
      onSeek={handleSeek}
      onAddActionItem={async (description) => {
        await actionItems.addItem({ description, is_completed: false });
      }}
      onToggleActionItem={actionItems.toggleComplete}
      onEditActionItem={async (id, description) => {
        await actionItems.editItem(id, { description });
      }}
      onDeleteActionItem={actionItems.removeItem}
    />
  ) : null;

  const transcriptPane = (
    <div className="flex h-full min-h-[420px] flex-col gap-4">
      <MediaPlayer
        currentTime={player.currentTime}
        duration={player.duration}
        isPlaying={player.isPlaying}
        onToggle={player.toggle}
        onSeek={handleSeek}
      />
      <TranscriptList
        segments={segments}
        currentTime={player.currentTime}
        searchQuery={transcriptSearch}
        onSearchChange={setTranscriptSearch}
        onSeek={handleSeek}
      />
    </div>
  );

  return (
    <AppLayout showSearch={false}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        {isLoading ? (
          <WorkspaceSkeleton />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={retryAll} />
        ) : meeting ? (
          <>
            <MeetingHeader
              meeting={{ ...meeting, action_items: actionItems.items }}
              transcript={segments}
              onRenamed={refetch}
            />

            <MeetingTabs activeTab={activeTab} onTabChange={setActiveTab} />

            <div className="grid gap-6 lg:grid-cols-3">
              <section
                className={cn(
                  "rounded-xl border bg-card p-4 md:p-5",
                  activeTab !== "notes" && "hidden lg:block"
                )}
              >
                {notesPane}
              </section>

              <section
                className={cn(
                  "rounded-xl border bg-card p-4 md:p-5",
                  activeTab !== "transcript" && "hidden lg:block"
                )}
              >
                {transcriptPane}
              </section>

              <section
                className={cn(
                  "rounded-xl border bg-card p-4 md:p-5",
                  activeTab !== "chat" && "hidden lg:block"
                )}
              >
                <AIChatPanel meetingTitle={meeting?.title || "Meeting"} />
              </section>
            </div>

            <section className="rounded-xl border bg-card p-4 md:p-5">
              <h2 className="mb-3 text-sm font-semibold">Integrations</h2>
              <IntegrationPlaceholders />
            </section>
          </>
        ) : null}
      </div>
    </AppLayout>
  );
}
