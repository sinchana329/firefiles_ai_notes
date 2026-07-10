"use client";

import { useCallback, useEffect, useState } from "react";

import { getErrorMessage, getTranscript } from "@/services/api";
import type { TranscriptSegment } from "@/types/meeting";

export function useTranscript(meetingId: number) {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getTranscript(meetingId);
      setSegments(data);
    } catch (err) {
      setError(getErrorMessage(err));
      setSegments([]);
    } finally {
      setLoading(false);
    }
  }, [meetingId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { segments, loading, error, refetch };
}
