"use client";

import { useState } from "react";
import { AlertTriangle, Copy, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function RecoveryKeyScreen({
  recoveryKey,
  onContinue,
}: {
  recoveryKey: string;
  onContinue: () => void;
}) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const groups = recoveryKey.split("-");
  const lines = [groups.slice(0, 3).join("-"), groups.slice(3).join("-")];

  async function copy() {
    await navigator.clipboard.writeText(recoveryKey);
    setCopied(true);
  }

  return (
    <div className="space-y-4">
      <Card elevated className="space-y-5">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Save your recovery key</h1>
          <p className="text-[15px] text-on-surface-variant">
            Use this 24-character key to restore your encrypted LifeCard if you
            lose your phone or passkey.
          </p>
        </div>
        <div
          aria-label="Recovery key"
          className="rounded-lg bg-surface-container p-4 text-center font-mono text-[17px] font-semibold leading-8"
        >
          {lines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 print:hidden">
          <Button variant="secondary" onClick={copy}>
            <Copy className="size-4" aria-hidden />
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="size-4" aria-hidden />
            Print
          </Button>
        </div>
      </Card>

      <div className="flex gap-3 rounded-lg border border-error bg-error-container p-4 text-on-error-container print:hidden">
        <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div className="space-y-1">
          <p className="text-[13px] font-semibold">
            Cannot be recovered if lost
          </p>
          <p className="text-[13px]">
            We can&apos;t read your data or reset this key. Without it, your
            medical profile cannot be recovered if your device is lost.
          </p>
        </div>
      </div>

      <label className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-4 print:hidden">
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={saved}
          onChange={(e) => setSaved(e.target.checked)}
        />
        <span className="text-[15px]">I saved it somewhere safe</span>
      </label>

      <Button
        className="w-full print:hidden"
        disabled={!saved}
        onClick={onContinue}
      >
        Continue to my LifeCard
      </Button>
    </div>
  );
}
