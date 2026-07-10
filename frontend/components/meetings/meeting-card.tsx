"use client";

import { Calendar, Clock, MoreHorizontal, Pencil, Trash2, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDuration, formatMeetingDate, formatStatus } from "@/lib/format";
import type { MeetingListItem } from "@/types/meeting";

interface MeetingCardProps {
  meeting: MeetingListItem;
  onEdit: (meeting: MeetingListItem) => void;
  onDelete: (meeting: MeetingListItem) => void;
}

function statusVariant(status: string): "default" | "secondary" | "outline" {
  if (status === "completed") return "secondary";
  if (status === "scheduled") return "outline";
  return "default";
}

export function MeetingCard({ meeting, onEdit, onDelete }: MeetingCardProps) {
  const participantNames = meeting.participants
    .slice(0, 3)
    .map((participant) => participant.name.split(" ")[0])
    .join(", ");

  return (
    <Card className="group transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="truncate">
              <Link
                href={`/meetings/${meeting.id}`}
                className="hover:text-primary hover:underline"
              >
                {meeting.title}
              </Link>
            </CardTitle>
            <CardDescription className="mt-1 flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              {formatMeetingDate(meeting.start_time)}
            </CardDescription>
          </div>
          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(meeting)}
              aria-label={`Edit ${meeting.title}`}
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(meeting)}
              aria-label={`Delete ${meeting.title}`}
            >
              <Trash2 className="size-3.5 text-destructive" />
            </Button>
            <Link
              href={`/meetings/${meeting.id}`}
              aria-label="View meeting"
              className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
            >
              <MoreHorizontal className="size-3.5" />
            </Link>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={statusVariant(meeting.status)}>
            {formatStatus(meeting.status)}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3.5" />
            {formatDuration(meeting.start_time, meeting.end_time)}
          </span>
        </div>

        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <Users className="mt-0.5 size-4 shrink-0" />
          <p className="line-clamp-2">
            {meeting.participants.length > 0
              ? `${participantNames}${
                  meeting.participants.length > 3
                    ? ` +${meeting.participants.length - 3} more`
                    : ""
                }`
              : "No participants"}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
