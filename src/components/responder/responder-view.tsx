"use client";

import { useEffect, useState } from "react";
import { decryptSummary, parseCardUrl } from "@/lib/crypto/card";

type State =
  | { status: "loading" }
  | { status: "bad-link" }
  | { status: "not-found" }
  | { status: "error" }
  | { status: "ready"; profile: unknown };

export function ResponderView() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const set = (s: State) => {
      if (!cancelled) setState(s);
    };

    async function load() {
      let parsed: ReturnType<typeof parseCardUrl> | null = null;
      try {
        parsed = parseCardUrl(window.location.href);
      } catch {
        parsed = null;
      }
      if (!parsed) return set({ status: "bad-link" });

      const response = await fetch(`/api/e/${parsed.cardId}`, {
        cache: "no-store",
      });
      if (response.status === 404) return set({ status: "not-found" });
      if (!response.ok) return set({ status: "error" });
      const data = (await response.json()) as {
        summary: { iv: string; ct: string };
      };

      try {
        const profile = await decryptSummary(
          parsed.cardKey,
          parsed.cardId,
          data.summary,
        );
        set({ status: "ready", profile });
      } catch {
        set({ status: "bad-link" }); // wrong or damaged key
      }
    }

    load().catch(() => set({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-4">
      <header className="rounded-lg bg-emergency p-4 text-center font-bold text-white">
        Emergency medical information
      </header>
      {state.status === "loading" && <p className="text-center">Decrypting…</p>}
      {state.status === "bad-link" && (
        <p role="alert">
          This link is incomplete or damaged. Scan the QR code again.
        </p>
      )}
      {state.status === "not-found" && (
        <p role="alert">This card doesn&apos;t exist or is no longer active.</p>
      )}
      {state.status === "error" && (
        <p role="alert">
          Could not load the card. Check the connection and reload.
        </p>
      )}
      {state.status === "ready" && (
        // Temporary: raw data, to prove the scan works end to end. Real layout comes next.
        <pre className="overflow-x-auto rounded-lg bg-surface-container p-4 text-[13px]">
          {JSON.stringify(state.profile, null, 2)}
        </pre>
      )}
    </div>
  );
}
