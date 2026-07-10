"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Video } from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import { DeleteMeetingDialog } from "@/components/meetings/delete-meeting-dialog";
import { EmptyMeetingsState } from "@/components/meetings/empty-meetings-state";
import { MeetingCard } from "@/components/meetings/meeting-card";
import { MeetingFiltersBar } from "@/components/meetings/meeting-filters";
import { MeetingFormDialog } from "@/components/meetings/meeting-form-dialog";
import { MeetingsGridSkeleton } from "@/components/meetings/meeting-card-skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { useMeetingFilters } from "@/hooks/use-meeting-filters";
import { useMeetings } from "@/hooks/use-meetings";
import { getUniqueParticipants } from "@/lib/meetings";
import type { MeetingListItem } from "@/types/meeting";

export function MeetingsDashboard() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";

  const {
    search,
    setSearch,
    participant,
    setParticipant,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    sortOrder,
    apiFilters,
    clearFilters,
    hasActiveFilters,
  } = useMeetingFilters();

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
    }
  }, [initialSearch, setSearch]);

  const { meetings, loading, error, refetch } = useMeetings(apiFilters);
  const knownParticipants = useMemo(
    () => getUniqueParticipants(meetings),
    [meetings]
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<MeetingListItem | null>(
    null
  );
  const [deletingMeeting, setDeletingMeeting] = useState<MeetingListItem | null>(
    null
  );
  const [deleteOpen, setDeleteOpen] = useState(false);

  const openCreate = () => {
    setEditingMeeting(null);
    setFormOpen(true);
  };

  const openEdit = (meeting: MeetingListItem) => {
    setEditingMeeting(meeting);
    setFormOpen(true);
  };

  const openDelete = (meeting: MeetingListItem) => {
    setDeletingMeeting(meeting);
    setDeleteOpen(true);
  };

  return (
    <AppLayout search={search} onSearchChange={setSearch}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Meetings</h1>
            <p className="text-sm text-muted-foreground">
              Browse, search, and manage your recorded meetings.
            </p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Create meeting
          </Button>
        </div>

        <MeetingFiltersBar
          participant={participant}
          onParticipantChange={setParticipant}
          dateFrom={dateFrom}
          onDateFromChange={setDateFrom}
          dateTo={dateTo}
          onDateToChange={setDateTo}
          sortOrder={sortOrder}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />

        {loading ? (
          <MeetingsGridSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : meetings.length === 0 ? (
          <EmptyMeetingsState onCreate={openCreate} />
        ) : (
          <>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Video className="size-4" />
              {meetings.length} meeting{meetings.length === 1 ? "" : "s"} found
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {meetings.map((meeting) => (
                <MeetingCard
                  key={meeting.id}
                  meeting={meeting}
                  onEdit={openEdit}
                  onDelete={openDelete}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <MeetingFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        meeting={editingMeeting}
        knownParticipants={knownParticipants}
        onSuccess={refetch}
      />

      <DeleteMeetingDialog
        meeting={deletingMeeting}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={refetch}
      />
    </AppLayout>
  );
}
