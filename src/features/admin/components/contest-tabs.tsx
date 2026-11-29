"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  Info,
  LayoutDashboard,
  ListChecks,
  Trophy,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { path: "", label: "Điều hành", icon: LayoutDashboard },
  { path: "/info", label: "Thông tin", icon: Info },
  { path: "/exercises", label: "Đề thi", icon: ListChecks },
  { path: "/schedule", label: "Lịch thi", icon: CalendarClock },
  { path: "/participants", label: "Thí sinh", icon: Users },
  { path: "/results", label: "Kết quả", icon: Trophy },
];

export function ContestAdminTabs({ slug }: { slug: string }) {
  const pathname = usePathname();
  const base = `/admin/contests/${slug}`;
  return (
    <nav
      aria-label="Quản lý cuộc thi"
      className="flex gap-1 overflow-x-auto rounded-2xl border bg-muted/50 p-1"
    >
      {TABS.map(({ path, label, icon: Icon }) => {
        const href = base + path;
        const active = path
          ? pathname === href || pathname.startsWith(`${href}/`)
          : pathname === base;
        return (
          <Link
            key={path}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              active
                ? "bg-background text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
