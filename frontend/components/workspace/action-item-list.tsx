"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { ActionItemRow } from "@/components/workspace/action-item-row";
import { WorkspaceEmptyState } from "@/components/workspace/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionItem } from "@/types/meeting";

interface ActionItemListProps {
  items: ActionItem[];
  onAdd: (description: string) => Promise<void>;
  onToggle: (id: number, completed: boolean) => Promise<void>;
  onEdit: (id: number, description: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function ActionItemList({
  items,
  onAdd,
  onToggle,
  onEdit,
  onDelete,
}: ActionItemListProps) {
  const [newItem, setNewItem] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!newItem.trim()) {
      return;
    }

    setAdding(true);
    try {
      await onAdd(newItem.trim());
      setNewItem("");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Action Items</h3>
        <span className="text-xs text-muted-foreground">
          {items.filter((item) => item.is_completed).length}/{items.length} done
        </span>
      </div>

      <div className="flex gap-2">
        <Input
          value={newItem}
          onChange={(event) => setNewItem(event.target.value)}
          placeholder="Add a new action item..."
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              void handleAdd();
            }
          }}
        />
        <Button onClick={() => void handleAdd()} disabled={adding || !newItem.trim()}>
          <Plus className="size-4" />
          Add
        </Button>
      </div>

      {items.length === 0 ? (
        <WorkspaceEmptyState
          title="No action items"
          description="Create action items to track follow-ups from this meeting."
        />
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <ActionItemRow
              key={item.id}
              item={item}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
