import { Suspense } from "react";

import { MeetingsDashboard } from "@/components/meetings/meetings-dashboard";
import { MeetingsGridSkeleton } from "@/components/meetings/meeting-card-skeleton";

export default function MeetingsPage() {
  return (
    <Suspense fallback={<MeetingsGridSkeleton />}>
      <MeetingsDashboard />
    </Suspense>
  );
}
