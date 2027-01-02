"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  startAuthentication,
  startRegistration,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
} from "@simplewebauthn/browser";
import { Fingerprint, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createAccountKeys, hasDeviceKey } from "@/lib/keys/account-keys";
import { RecoveryKeyScreen } from "./recovery-key-screen";
import { RestoreKeyScreen } from "./restore-key-screen";

async function postJson<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json() as Promise<T>;
}
type Screen =
  | { name: "form" }
  | { name: "recovery"; recoveryKey: string }
  | { name: "restore" };

export function SignInForm() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>({ name: "form" });
  const [busy, setBusy] = useState<"signin" | "signup" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(kind: "signin" | "signup") {
    setBusy(kind);
    setError(null);
    try {
      if (kind === "signup") {
        const options = await postJson<PublicKeyCredentialCreationOptionsJSON>(
          "/api/auth/register/options",
        );
        const credential = await startRegistration({ optionsJSON: options });
        await postJson("/api/auth/register/verify", credential);
        const { recoveryKey } = await createAccountKeys();
        setScreen({ name: "recovery", recoveryKey });
      } else {
        const options = await postJson<PublicKeyCredentialRequestOptionsJSON>(
          "/api/auth/login/options",
        );
        const credential = await startAuthentication({ optionsJSON: options });
        await postJson("/api/auth/login/verify", credential);
        if (await hasDeviceKey()) router.push("/card");
        else setScreen({ name: "restore" });
      }
    } catch (e) {
      setError(
        e instanceof Error && e.name === "NotAllowedError"
          ? "Cancelled, or no passkey was found on this device."
          : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(null);
    }
  }

  if (screen.name === "recovery") {
    return (
      <RecoveryKeyScreen
        recoveryKey={screen.recoveryKey}
        onContinue={() => router.push("/setup")}
      />
    );
  }
  if (screen.name === "restore") {
    return <RestoreKeyScreen onRestored={() => router.push("/card")} />;
  }

  return (
    // ...your existing JSX, unchanged
    <div className="space-y-4">
      <Card elevated className="space-y-5 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-container text-primary">
          <Fingerprint className="size-7" aria-hidden />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">
            Sign in or create your LifeCard
          </h1>
          <p className="text-[15px] text-on-surface-variant">
            Use Face ID, Touch ID, or your device PIN to unlock your encrypted
            medical profile.
          </p>
        </div>
        <div className="space-y-3">
          <Button
            className="w-full"
            disabled={busy !== null}
            onClick={() => run("signin")}
          >
            Sign in with passkey
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            disabled={busy !== null}
            onClick={() => run("signup")}
          >
            Create a new LifeCard account
          </Button>
        </div>
        {error && (
          <p role="alert" className="text-[13px] text-error">
            {error}
          </p>
        )}
      </Card>

      <Card className="flex gap-3">
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0 text-primary"
          aria-hidden
        />
        <div className="space-y-1">
          <p className="text-[13px] font-semibold">Why no password is needed</p>
          <p className="text-[13px] text-on-surface-variant">
            Your device creates a cryptographic passkey. There is no password to
            forget, leak, or phish.
          </p>
        </div>
      </Card>
    </div>
  );
}
