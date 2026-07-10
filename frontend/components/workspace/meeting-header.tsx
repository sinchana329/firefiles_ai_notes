"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Download,
  FileText,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { DeleteMeetingDialog } from "@/components/meetings/delete-meeting-dialog";
import { ParticipantChip } from "@/components/workspace/participant-chip";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  exportSummaryMarkdown,
  exportTranscriptTxt,
} from "@/lib/export";
import {
  formatDuration,
  formatMeetingDate,
  formatStatus,
} from "@/lib/format";
import { getErrorMessage, updateMeeting } from "@/services/api";
import type { MeetingDetail, TranscriptSegment } from "@/types/meeting";

interface MeetingHeaderProps {
  meeting: MeetingDetail;
  transcript: TranscriptSegment[];
  onRenamed: () => void;
}

export function MeetingHeader({
  meeting,
  transcript,
  onRenamed,
}: MeetingHeaderProps) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [title, setTitle] = useState(meeting.title);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(meeting.title);
  }, [meeting.title]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRename = async () => {
    if (!title.trim() || title.trim() === meeting.title) {
      setRenameOpen(false);
      return;
    }

    setSaving(true);
    try {
      await updateMeeting(meeting.id, { title: title.trim() });
      toast.success("Meeting renamed");
      setRenameOpen(false);
      onRenamed();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSuccess = () => {
    router.push("/meetings");
  };

  const menuItems = [
    {
      label: "Rename",
      icon: Pencil,
      onClick: () => {
        setMenuOpen(false);
        setRenameOpen(true);
      },
    },
    {
      label: "Delete",
      icon: Trash2,
      onClick: () => {
        setMenuOpen(false);
        setDeleteOpen(true);
      },
    },
    {
      label: "Export TXT",
      icon: Download,
      onClick: () => {
        setMenuOpen(false);
        exportTranscriptTxt(meeting, transcript);
        toast.success("Transcript exported");
      },
    },
    {
      label: "Export Markdown",
      icon: FileText,
      onClick: () => {
        setMenuOpen(false);
        if (meeting.summary) {
          exportSummaryMarkdown(meeting, meeting.summary, meeting.chapters);
          toast.success("Summary exported");
        } else {
          toast.error("No summary available to export");
        }
      },
    },
    {
      label: "Regenerate Summary",
      icon: RefreshCw,
      onClick: () => {
        setMenuOpen(false);
        toast.info("Regenerate Summary — Coming Soon");
      },
    },
  ];

  return (
    <>
      <div className="space-y-4 rounded-xl border bg-card p-4 shadow-sm md:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <Link
              href="/meetings"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <ArrowLeft className="size-4" />
              Back to meetings
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {meeting.title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary">{formatStatus(meeting.status)}</Badge>
            <div className="relative" ref={menuRef}>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label="Meeting options"
              >
                <MoreHorizontal className="size-4" />
              </Button>

              {menuOpen ? (
                <div className="absolute right-0 z-30 mt-2 w-52 rounded-xl border bg-popover p-1 shadow-lg">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={item.onClick}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"
                      >
                        <Icon className="size-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-4" />
            {formatMeetingDate(meeting.start_time)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" />
            {formatDuration(meeting.start_time, meeting.end_time)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {meeting.participants.map((participant) => (
            <ParticipantChip key={participant.id} participant={participant} />
          ))}
        </div>
      </div>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename meeting</DialogTitle>
          </DialogHeader>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Meeting title"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void handleRename()} disabled={saving}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteMeetingDialog
        meeting={meeting}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={handleDeleteSuccess}
      />
    </>
  );
}
