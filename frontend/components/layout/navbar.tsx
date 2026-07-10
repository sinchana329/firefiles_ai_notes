"use client";

import { Bell, Search } from "lucide-react";

import { MobileSidebar } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

interface NavbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  showSearch?: boolean;
}

export function Navbar({
  search = "",
  onSearchChange,
  showSearch = true,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-6">
      <MobileSidebar />

      {showSearch ? (
        <div className="relative min-w-0 flex-1 max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder="Search meetings by title..."
            className="pl-9"
          />
        </div>
      ) : (
        <div className="min-w-0 flex-1" />
      )}

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />

        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
        </button>

        <div className="hidden items-center gap-2 sm:flex">
          <Avatar>
            <AvatarFallback className="bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              SI
            </AvatarFallback>
          </Avatar>
          <div className="hidden lg:block">
            <p className="text-sm font-medium leading-none">Sinchana</p>
            <p className="text-xs text-muted-foreground">sinchana.cs23@bmsce.ac.in</p>
          </div>
        </div>
      </div>
    </header>
  );
}
