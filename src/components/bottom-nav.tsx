"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumnBig, Clock3, PlusCircle } from "lucide-react";

import { cn } from "@/lib/utils";

const items: Array<{
  href: Route;
  label: string;
  icon: typeof ChartColumnBig;
}> = [
  { href: "/dashboard", label: "Home", icon: ChartColumnBig },
  { href: "/log", label: "Log", icon: PlusCircle },
  { href: "/history", label: "History", icon: Clock3 },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-4">
      <nav className="pointer-events-auto flex w-full max-w-md items-center justify-between rounded-[28px] border border-white/75 bg-white/92 px-4 py-3 shadow-[0_24px_60px_rgba(16,58,48,0.18)] backdrop-blur">
        {items.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-w-[88px] flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs font-semibold transition",
                isActive
                  ? "bg-[color:var(--accent-soft)] text-[color:var(--accent)]"
                  : "text-slate-500 hover:bg-[color:var(--surface-muted)]",
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
