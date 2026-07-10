"use client";

import { useEffect, useState } from "react";
import { Loader2, Video, Zap } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createMeeting, getErrorMessage, updateMeeting } from "@/services/api";
import { fromDateTimeLocalValue, toDateTimeLocalValue } from "@/lib/format";
import type {
  MeetingCreatePayload,
  MeetingListItem,
  Participant,
} from "@/types/meeting";

interface MeetingFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  meeting?: MeetingListItem | null;
  knownParticipants: Participant[];
  onSuccess: () => void;
}

const STATUS_OPTIONS = ["scheduled", "completed", "in_progress"] as const;

export function MeetingFormDialog({
  open,
  onOpenChange,
  meeting,
  knownParticipants,
  onSuccess,
}: MeetingFormDialogProps) {
  const isEditing = Boolean(meeting);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [status, setStatus] = useState<string>("scheduled");
  const [integration, setIntegration] = useState<string | null>("none");
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<number[]>(
    []
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (meeting) {
      setTitle(meeting.title);
      setDescription(meeting.description ?? "");
      setStartTime(toDateTimeLocalValue(meeting.start_time));
      setEndTime(toDateTimeLocalValue(meeting.end_time ?? undefined));
      setStatus(meeting.status);
      setSelectedParticipantIds(meeting.participants.map((p) => p.id));
      return;
    }

    setTitle("");
    setDescription("");
    setMeetingLink("");
    setStartTime(toDateTimeLocalValue(new Date().toISOString()));
    setEndTime("");
    setStatus("scheduled");
    setIntegration("none");
    setSelectedParticipantIds([]);
  }, [open, meeting]);

  const toggleParticipant = (participantId: number) => {
    setSelectedParticipantIds((current) =>
      current.includes(participantId)
        ? current.filter((id) => id !== participantId)
        : [...current, participantId]
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!title.trim() || !startTime) {
      toast.error("Title and start time are required.");
      return;
    }

    const payload: MeetingCreatePayload = {
      title: title.trim(),
      description: description.trim() || null,
      start_time: fromDateTimeLocalValue(startTime),
      end_time: endTime ? fromDateTimeLocalValue(endTime) : null,
      status,
      participant_ids: selectedParticipantIds,
    };

    setSubmitting(true);

    try {
      if (isEditing && meeting) {
        await updateMeeting(meeting.id, payload);
        toast.success("Meeting updated");
      } else {
        await createMeeting(payload);
        toast.success("Meeting created");
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Meeting" : "Create Meeting"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update meeting details and save changes."
              : "Add a new meeting to your workspace."}
          </DialogDescription>
        </DialogHeader>

        {!isEditing && (
          <Button
            type="button"
            variant="default"
            className="w-full"
            onClick={() => toast.success("Live meeting started! (Demo)")}
          >
            <Zap className="mr-2 size-4" />
            Start Live Meeting
          </Button>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="meeting-title">Title</Label>
            <Input
              id="meeting-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Weekly product sync"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="meeting-description">Description</Label>
            <Textarea
              id="meeting-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional meeting notes"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="meeting-link">Meeting Link</Label>
            <div className="relative">
              <Video className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="meeting-link"
                value={meetingLink}
                onChange={(event) => setMeetingLink(event.target.value)}
                placeholder="https://zoom.us/j/123456789"
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="integration">Integration</Label>
            <Select value={integration} onValueChange={setIntegration}>
              <SelectTrigger id="integration">
                <SelectValue placeholder="Select integration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="zoom">Zoom</SelectItem>
                <SelectItem value="google-meet">Google Meet</SelectItem>
                <SelectItem value="teams">Microsoft Teams</SelectItem>
                <SelectItem value="webex">Webex</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="meeting-start">Start time</Label>
              <Input
                id="meeting-start"
                type="datetime-local"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meeting-end">End time</Label>
              <Input
                id="meeting-end"
                type="datetime-local"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(value) => setStatus(value ?? "scheduled")}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option.replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {knownParticipants.length > 0 ? (
            <div className="space-y-2">
              <Label>Participants</Label>
              <div className="max-h-36 space-y-2 overflow-y-auto rounded-lg border p-3">
                {knownParticipants.map((participant) => (
                  <label
                    key={participant.id}
                    className="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedParticipantIds.includes(participant.id)}
                      onChange={() => toggleParticipant(participant.id)}
                      className="size-4 rounded border-input"
                    />
                    <span>{participant.name}</span>
                    <span className="text-muted-foreground">{participant.email}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : isEditing ? (
                "Save changes"
              ) : (
                "Create meeting"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
