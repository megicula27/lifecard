"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { restoreAccountKeys } from "@/lib/keys/account-keys";

export function RestoreKeyScreen({ onRestored }: { onRestored: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function restore() {
    setBusy(true);
    setError(null);
    try {
      await restoreAccountKeys(value);
      onRestored();
    } catch {
      setError("That recovery key doesn't match this account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card elevated className="space-y-5">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Restore on this device</h1>
        <p className="text-[15px] text-on-surface-variant">
          This device doesn&apos;t have your encryption key yet. Enter the
          recovery key you saved when you created your account.
        </p>
      </div>
      <Input
        label="Recovery key"
        placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        error={error ?? undefined}
      />
      <Button
        className="w-full"
        disabled={busy || value.trim() === ""}
        onClick={restore}
      >
        Restore on this device
      </Button>
    </Card>
  );
}
