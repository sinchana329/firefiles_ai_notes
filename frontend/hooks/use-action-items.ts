"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
  createActionItem,
  deleteActionItem,
  getErrorMessage,
  updateActionItem,
} from "@/services/api";
import type {
  ActionItem,
  ActionItemCreatePayload,
  ActionItemUpdatePayload,
} from "@/types/meeting";

export function useActionItems(
  meetingId: number,
  initialItems: ActionItem[] = []
) {
  const [items, setItems] = useState<ActionItem[]>(initialItems);

  const syncItems = useCallback((next: ActionItem[]) => {
    setItems(next);
  }, []);

  const addItem = useCallback(
    async (payload: ActionItemCreatePayload) => {
      try {
        const created = await createActionItem(meetingId, payload);
        setItems((current) => [...current, created]);
        toast.success("Action item created");
        return created;
      } catch (error) {
        toast.error(getErrorMessage(error));
        throw error;
      }
    },
    [meetingId]
  );

  const editItem = useCallback(
    async (id: number, payload: ActionItemUpdatePayload) => {
      try {
        const updated = await updateActionItem(id, payload);
        setItems((current) =>
          current.map((item) => (item.id === id ? updated : item))
        );
        toast.success("Action item updated");
        return updated;
      } catch (error) {
        toast.error(getErrorMessage(error));
        throw error;
      }
    },
    []
  );

  const removeItem = useCallback(async (id: number) => {
    try {
      await deleteActionItem(id);
      setItems((current) => current.filter((item) => item.id !== id));
      toast.success("Action item deleted");
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }, []);

  const toggleComplete = useCallback(
    async (id: number, isCompleted: boolean) => {
      await editItem(id, { is_completed: isCompleted });
    },
    [editItem]
  );

  return {
    items,
    syncItems,
    addItem,
    editItem,
    removeItem,
    toggleComplete,
  };
}
