import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/app-shell/app-shell";
import { AuthGate } from "@/components/auth/auth-gate";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell>
      <Suspense fallback={<p className="text-on-surface-variant">Loading…</p>}>
        <AuthGate>{children}</AuthGate>
      </Suspense>
    </AppShell>
  );
}
