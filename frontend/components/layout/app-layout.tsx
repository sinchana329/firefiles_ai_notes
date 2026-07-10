"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";

interface AppLayoutProps {
  children: React.ReactNode;
  search?: string;
  onSearchChange?: (value: string) => void;
  showSearch?: boolean;
}

export function AppLayout({
  children,
  search,
  onSearchChange,
  showSearch = true,
}: AppLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          search={search}
          onSearchChange={onSearchChange}
          showSearch={showSearch}
        />
        <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
