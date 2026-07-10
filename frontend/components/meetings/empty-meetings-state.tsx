"use client";

import { Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface EmptyMeetingsStateProps {
  onCreate: () => void;
}

export function EmptyMeetingsState({ onCreate }: EmptyMeetingsStateProps) {
  return (
    <Card className="mx-auto max-w-lg border-dashed">
      <CardHeader className="items-center text-center">
        <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-muted">
          <Video className="size-6 text-muted-foreground" />
        </div>
        <CardTitle>No meetings found</CardTitle>
        <CardDescription>
          Try adjusting your search or filters, or create a new meeting to get
          started.
        </CardDescription>
        <Button className="mt-2" onClick={onCreate}>
          Create meeting
        </Button>
      </CardHeader>
    </Card>
  );
}
