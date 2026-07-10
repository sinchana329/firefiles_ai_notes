"use client";

import { Calendar, SlidersHorizontal, User, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MeetingFiltersProps {
  participant: string;
  onParticipantChange: (value: string) => void;
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  sortOrder: "newest";
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function MeetingFiltersBar({
  participant,
  onParticipantChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  sortOrder,
  hasActiveFilters,
  onClearFilters,
}: MeetingFiltersProps) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium">
        <SlidersHorizontal className="size-4 text-muted-foreground" />
        Filters
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="participant-filter" className="flex items-center gap-1.5">
            <User className="size-3.5" />
            Participant
          </Label>
          <Input
            id="participant-filter"
            value={participant}
            onChange={(event) => onParticipantChange(event.target.value)}
            placeholder="Name or email"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="date-from" className="flex items-center gap-1.5">
            <Calendar className="size-3.5" />
            From date
          </Label>
          <Input
            id="date-from"
            type="date"
            value={dateFrom}
            onChange={(event) => onDateFromChange(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="date-to" className="flex items-center gap-1.5">
            <Calendar className="size-3.5" />
            To date
          </Label>
          <Input
            id="date-to"
            type="date"
            value={dateTo}
            onChange={(event) => onDateToChange(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Sort</Label>
          <Select value={sortOrder} disabled>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasActiveFilters ? (
        <div className="mt-4 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClearFilters}>
            <X className="size-3.5" />
            Clear filters
          </Button>
        </div>
      ) : null}
    </div>
  );
}
