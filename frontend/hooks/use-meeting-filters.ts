"use client";

import { useMemo, useState } from "react";

import { useDebounce } from "@/hooks/use-debounce";
import { toDateFilterEnd, toDateFilterStart } from "@/lib/meetings";
import type { MeetingFilters } from "@/types/meeting";

export function useMeetingFilters() {
  const [search, setSearch] = useState("");
  const [participant, setParticipant] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortOrder] = useState<"newest">("newest");

  const debouncedSearch = useDebounce(search, 300);
  const debouncedParticipant = useDebounce(participant, 300);

  const apiFilters: MeetingFilters = useMemo(() => {
    const filters: MeetingFilters = {};

    if (debouncedSearch.trim()) {
      filters.search = debouncedSearch.trim();
    }

    if (debouncedParticipant.trim()) {
      filters.participant = debouncedParticipant.trim();
    }

    if (dateFrom) {
      filters.date_from = toDateFilterStart(dateFrom);
    }

    if (dateTo) {
      filters.date_to = toDateFilterEnd(dateTo);
    }

    return filters;
  }, [debouncedSearch, debouncedParticipant, dateFrom, dateTo]);

  const clearFilters = () => {
    setSearch("");
    setParticipant("");
    setDateFrom("");
    setDateTo("");
  };

  const hasActiveFilters = Boolean(
    search || participant || dateFrom || dateTo
  );

  return {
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
  };
}
