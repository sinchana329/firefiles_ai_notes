"use client";

import { useCallback, useEffect, useState } from "react";

import { getErrorMessage, getMeetings } from "@/services/api";
import type { MeetingFilters, MeetingListItem } from "@/types/meeting";

interface UseMeetingsResult {
  meetings: MeetingListItem[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useMeetings(filters: MeetingFilters): UseMeetingsResult {
  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getMeetings(filters);
      setMeetings(data);
    } catch (err) {
      setError(getErrorMessage(err));
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  }, [filters.search, filters.participant, filters.date_from, filters.date_to]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { meetings, loading, error, refetch };
}
