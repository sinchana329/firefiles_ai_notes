import { FileText, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import type { WorkspaceTab } from "@/types/meeting";

interface MeetingTabsProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
}

const tabs: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "notes", label: "Notes", icon: Sparkles },
  { id: "transcript", label: "Transcript", icon: FileText },
];

export function MeetingTabs({ activeTab, onTabChange }: MeetingTabsProps) {
  return (
    <div className="flex rounded-xl border bg-muted/40 p-1 lg:hidden">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="size-4" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
