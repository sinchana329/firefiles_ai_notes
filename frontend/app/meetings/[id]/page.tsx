import { MeetingWorkspace } from "@/components/workspace/meeting-workspace";

interface MeetingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function MeetingDetailPage({
  params,
}: MeetingDetailPageProps) {
  const { id } = await params;
  const meetingId = Number(id);

  return <MeetingWorkspace meetingId={meetingId} />;
}
