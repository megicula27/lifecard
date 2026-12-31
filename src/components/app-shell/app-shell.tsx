import Link from "next/link";
import type { ReactNode } from "react";
import { BriefcaseMedical, ChevronDown } from "lucide-react";
import { BottomNav, TopNav } from "./nav-links";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto flex h-16 w-full max-w-280 items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-6">
            <Link
              href="/card"
              className="flex items-center gap-2 text-[17px] font-bold"
            >
              <span className="flex size-8 items-center justify-center rounded-md bg-emergency text-on-emergency">
                <BriefcaseMedical className="size-5" aria-hidden />
              </span>
              LifeCard
            </Link>
            <TopNav />
          </div>
          {/* Placeholder: becomes the profile switcher in M8 */}
          <button
            type="button"
            className="flex min-h-10 items-center gap-1 rounded-full border border-outline-variant px-3 text-[13px] font-semibold"
          >
            Clara · O-
            <ChevronDown className="size-4" aria-hidden />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-280 flex-1 px-4 py-6 pb-24 md:pb-8">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
