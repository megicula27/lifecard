"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, QrCode, Settings } from "lucide-react";
import { cn } from "@/lib/cn";

const items = [
  { href: "/card", label: "My Card", icon: QrCode },
  { href: "/scans", label: "Scan Log", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export function TopNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="hidden gap-1 md:flex">
      {items.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-[15px] font-semibold transition-colors duration-120",
              active
                ? "bg-primary-container text-primary"
                : "text-on-surface-variant hover:bg-surface-container",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-outline-variant bg-surface-container-lowest md:hidden"
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[12px] font-semibold",
              active ? "text-primary" : "text-on-surface-variant",
            )}
          >
            <Icon className="size-6" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
