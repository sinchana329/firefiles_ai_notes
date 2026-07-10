"use client";

import { useState } from "react";
import { Loader2, Pencil, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionItem } from "@/types/meeting";

interface ActionItemRowProps {
  item: ActionItem;
  onToggle: (id: number, completed: boolean) => Promise<void>;
  onEdit: (id: number, description: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function ActionItemRow({
  item,
  onToggle,
  onEdit,
  onDelete,
}: ActionItemRowProps) {
  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [value, setValue] = useState(item.description);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const saveEdit = async () => {
    if (!value.trim() || value.trim() === item.description) {
      setEditing(false);
      setValue(item.description);
      return;
    }

    setLoading(true);
    try {
      await onEdit(item.id, value.trim());
      setEditing(false);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(item.id);
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="flex items-start gap-3 rounded-lg border p-3">
        <input
          type="checkbox"
          checked={item.is_completed}
          onChange={(event) => void onToggle(item.id, event.target.checked)}
          className="mt-1 size-4 rounded border-input"
          aria-label={`Mark ${item.description} as complete`}
        />

        <div className="min-w-0 flex-1">
          {editing ? (
            <div className="flex gap-2">
              <Input
                value={value}
                onChange={(event) => setValue(event.target.value)}
                className="h-8"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    void saveEdit();
                  }
                }}
              />
              <Button size="sm" onClick={() => void saveEdit()} disabled={loading}>
                {loading ? <Loader2 className="size-3 animate-spin" /> : "Save"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  setValue(item.description);
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <>
              <p
                className={
                  item.is_completed
                    ? "text-sm text-muted-foreground line-through"
                    : "text-sm"
                }
              >
                {item.description}
              </p>
              {item.assignee ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  Assigned to {item.assignee}
                </p>
              ) : null}
            </>
          )}
        </div>

        {!editing ? (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setEditing(true)}
              aria-label="Edit action item"
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setDeleteOpen(true)}
              aria-label="Delete action item"
            >
              <Trash2 className="size-3.5 text-destructive" />
            </Button>
          </div>
        ) : null}
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete action item?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &ldquo;{item.description}&rdquo; from
              this meeting.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => void confirmDelete()}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
