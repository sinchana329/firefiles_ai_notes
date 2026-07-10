import { CheckCircle2, Flame, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { checkBackendHealth } from "@/lib/api";

export async function BackendStatus() {
  const isConnected = await checkBackendHealth();

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Backend Status</CardTitle>
        <CardDescription>
          Live connection check to the FastAPI server
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isConnected ? (
          <Badge
            variant="secondary"
            className="gap-2 bg-emerald-50 text-emerald-700"
          >
            <CheckCircle2 className="size-4" />
            Backend Connected
          </Badge>
        ) : (
          <Badge
            variant="secondary"
            className="gap-2 bg-red-50 text-red-700"
          >
            <XCircle className="size-4" />
            Backend Offline
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}

export function AppHeader() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="flex items-center gap-2">
        <Flame className="size-8 text-orange-500" />
        <h1 className="text-3xl font-bold tracking-tight">Fireflies.ai Clone</h1>
      </div>
      <p className="text-muted-foreground max-w-lg">
        Production-quality meeting intelligence platform — Part 1 foundation
      </p>
    </div>
  );
}
