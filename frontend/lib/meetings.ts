import type { MeetingListItem, Participant } from "@/types/meeting";

export function getUniqueParticipants(
  meetings: MeetingListItem[]
): Participant[] {
  const map = new Map<number, Participant>();

  for (const meeting of meetings) {
    for (const participant of meeting.participants) {
      map.set(participant.id, participant);
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export function toDateFilterStart(date: string): string {
  return new Date(`${date}T00:00:00`).toISOString();
}

export function toDateFilterEnd(date: string): string {
  return new Date(`${date}T23:59:59.999`).toISOString();
}
