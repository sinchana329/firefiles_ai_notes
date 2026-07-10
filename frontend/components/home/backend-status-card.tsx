"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { checkBackendHealth } from "@/services/api";

export function BackendStatusCard() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  useEffect(() => {
    void checkBackendHealth().then(setIsConnected);
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Backend Status</CardTitle>
        <CardDescription>
          Live connection check to the FastAPI server
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isConnected === null ? (
          <Badge variant="secondary">Checking connection...</Badge>
        ) : isConnected ? (
          <Badge
            variant="secondary"
            className="gap-2 bg-emerald-50 text-emerald-700"
          >
            <CheckCircle2 className="size-4" />
            Backend Connected
          </Badge>
        ) : (
          <Badge variant="secondary" className="gap-2 bg-red-50 text-red-700">
            <XCircle className="size-4" />
            Backend Offline
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
