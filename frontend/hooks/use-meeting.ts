"use client";

import { useCallback, useEffect, useState } from "react";

import { getErrorMessage, getMeeting } from "@/services/api";
import type { MeetingDetail } from "@/types/meeting";

interface UseMeetingResult {
  meeting: MeetingDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useMeeting(id: number): UseMeetingResult {
  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getMeeting(id);
      setMeeting(data);
    } catch (err) {
      setError(getErrorMessage(err));
      setMeeting(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { meeting, loading, error, refetch };
}
