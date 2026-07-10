"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Flame, Video } from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import { BackendStatusCard } from "@/components/home/backend-status-card";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMeetingFilters } from "@/hooks/use-meeting-filters";
import { cn } from "@/lib/utils";

export function HomeDashboard() {
  const router = useRouter();
  const { search, setSearch } = useMeetingFilters();

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (search.trim()) {
      router.push(`/meetings?search=${encodeURIComponent(search.trim())}`);
      return;
    }
    router.push("/meetings");
  };

  return (
    <AppLayout search={search} onSearchChange={setSearch}>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Flame className="size-7 text-orange-500" />
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, Dummy User
            </h1>
          </div>
          <p className="text-muted-foreground">
            Your Fireflies workspace is ready. Review meetings, transcripts, and
            action items from one place.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="size-4" />
                Meetings Dashboard
              </CardTitle>
              <CardDescription>
                Browse recorded meetings, search by title, and filter by
                participant or date.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/meetings" className={buttonVariants()}>
                Open meetings
                <ArrowRight className="size-4" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick search</CardTitle>
              <CardDescription>
                Jump straight to meetings matching your query.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search meetings..."
                  className={cn(
                    "h-8 flex-1 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  )}
                />
                <Button type="submit" variant="outline">
                  Search
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <BackendStatusCard />
      </div>
    </AppLayout>
  );
}
