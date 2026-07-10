"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  Download,
  Flame,
  Home,
  LayoutGrid,
  Menu,
  Radio,
  Settings,
  Upload,
  Users,
  Video,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/meetings", label: "Meetings", icon: Video },
  { href: "#", label: "Channels", icon: Radio, comingSoon: true },
  { href: "#", label: "Analytics", icon: BarChart3, comingSoon: true },
  { href: "#", label: "Integrations", icon: Zap, comingSoon: true },
  { href: "#", label: "Team", icon: Users, comingSoon: true },
  { href: "#", label: "AI Skills", icon: Bot, comingSoon: true },
  { href: "#", label: "Apps", icon: LayoutGrid, comingSoon: true },
  { href: "#", label: "Settings", icon: Settings, comingSoon: true },
];

function NavLink({
  href,
  label,
  icon: Icon,
  comingSoon,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  comingSoon?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isActive =
    !comingSoon &&
    (href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`));

  const content = (
    <>
      <Icon className="size-4 shrink-0" />
      <span className="flex-1">{label}</span>
      {comingSoon ? (
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          Soon
        </span>
      ) : null}
    </>
  );

  const className = cn(
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
    comingSoon && "cursor-not-allowed opacity-70 hover:bg-transparent"
  );

  if (comingSoon) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link href={href} className={className} onClick={onNavigate}>
      {content}
    </Link>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b px-4 py-5">
        <Flame className="size-6 text-orange-500" />
        <div>
          <p className="text-sm font-semibold">Fireflies</p>
          <p className="text-xs text-muted-foreground">Meeting Intelligence</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map((item) => (
          <NavLink key={item.label} {...item} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="border-t p-3">
        <div className="rounded-lg bg-muted p-3">
          <p className="mb-2 text-xs font-semibold">Download App</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Download className="mr-1 size-3" />
              iOS
            </Button>
            <Button variant="outline" size="sm" className="flex-1">
              <Download className="mr-1 size-3" />
              Android
            </Button>
          </div>
          <Button variant="outline" size="sm" className="mt-2 w-full">
            <Download className="mr-1 size-3" />
            Desktop
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden h-full w-64 shrink-0 border-r bg-sidebar md:flex">
      <SidebarContent />
    </aside>
  );
}

export function MobileSidebar() {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="size-5" />
            <span className="sr-only">Open menu</span>
          </Button>
        }
      />
      <SheetContent side="left" className="w-64 p-0">
        <SidebarContent />
      </SheetContent>
    </Sheet>
  );
}
