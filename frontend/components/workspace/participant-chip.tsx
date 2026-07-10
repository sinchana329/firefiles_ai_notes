import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/format";
import type { Participant } from "@/types/meeting";

interface ParticipantChipProps {
  participant: Participant;
}

export function ParticipantChip({ participant }: ParticipantChipProps) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border bg-card px-2.5 py-1 text-xs">
      <Avatar className="size-6">
        <AvatarFallback className="bg-violet-100 text-[10px] text-violet-700 dark:bg-violet-950 dark:text-violet-300">
          {getInitials(participant.name)}
        </AvatarFallback>
      </Avatar>
      <span className="font-medium">{participant.name}</span>
    </div>
  );
}
