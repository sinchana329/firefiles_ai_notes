import {
  Bot,
  Calendar,
  Mic,
  Share2,
  Video,
  Workflow,
} from "lucide-react";

const placeholders = [
  { label: "Live Meeting Bot", icon: Bot },
  { label: "Voice Agent", icon: Mic },
  { label: "Calendar Integration", icon: Calendar },
  { label: "Zoom Integration", icon: Video },
  { label: "Google Meet Integration", icon: Video },
  { label: "CRM Integration", icon: Workflow },
  { label: "Sharing / Team", icon: Share2 },
];

export function IntegrationPlaceholders() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {placeholders.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-lg border border-dashed bg-muted/20 px-3 py-2"
          >
            <div className="flex items-center gap-2 text-sm">
              <Icon className="size-4 text-muted-foreground" />
              <span>{item.label}</span>
            </div>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              Coming Soon
            </span>
          </div>
        );
      })}
    </div>
  );
}
