"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import {
  buildCardUrl,
  encryptSummary,
  newCardId,
  newCardKey,
} from "@/lib/crypto/card";
import {
  basicsSchema,
  contactsSchema,
  emptyDraft,
  getErrors,
  historySchema,
  medicationsSchema,
  profileSchema,
  type Draft,
  type Errors,
} from "@/lib/profile/schema";
import {
  StepBasics,
  StepContacts,
  StepHistory,
  StepMedications,
  StepReview,
} from "./steps";
import { wrapCardKey } from "@/lib/crypto/card";
import { loadMasterKey } from "@/lib/keys/device-store";

const STEPS = [
  {
    title: "Basics",
    heading: "Basic identity",
    hint: "Shown at the top when a responder scans your code.",
    schema: basicsSchema,
  },
  {
    title: "Allergies & conditions",
    heading: "Allergies & conditions",
    hint: "Severe items are highlighted in red for paramedics.",
    schema: historySchema,
  },
  {
    title: "Medications",
    heading: "Current medications",
    hint: "Include dose and frequency to prevent drug interactions.",
    schema: medicationsSchema,
  },
  {
    title: "Contacts & language",
    heading: "Emergency contacts",
    hint: "Responders can tap to call directly from your card.",
    schema: contactsSchema,
  },
  {
    title: "Review & create",
    heading: "Review and create",
    hint: "Check everything before it is encrypted.",
    schema: profileSchema,
  },
] as const;

const LAST = STEPS.length - 1;

export function ProfileWizard() {
  const [step, setStep] = useState(0);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ url: string; size: number } | null>(
    null,
  );

  const update = (patch: Partial<Draft>) =>
    setDraft((d) => ({ ...d, ...patch }));

  function goTo(target: number) {
    setErrors({});
    setStep(target);
  }

  function next() {
    const found = getErrors(STEPS[step].schema, draft);
    setErrors(found);
    if (Object.keys(found).length === 0) goTo(step + 1);
  }

  async function create() {
    const parsed = profileSchema.safeParse(draft);
    if (!parsed.success) return;
    setBusy(true);
    setSaveError(null);
    try {
      const master = await loadMasterKey();
      if (!master) {
        setSaveError(
          "This device has no encryption key yet. Sign out, sign in again and enter your recovery key.",
        );
        return;
      }
      const cardId = newCardId();
      const cardKey = newCardKey();
      const sealed = await encryptSummary(cardKey, cardId, parsed.data);
      const wrappedCardKey = await wrapCardKey(master, cardId, cardKey);
      const response = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cardId, summary: sealed, wrappedCardKey }),
      });
      if (response.status === 401) {
        setSaveError("You are signed out. Please sign in again.");
        return;
      }
      if (!response.ok) {
        setSaveError("Could not save your card. Please try again.");
        return;
      }
      setResult({
        url: buildCardUrl(window.location.origin, cardId, cardKey),
        size: sealed.ct.length,
      });
    } catch {
      setSaveError(
        "Could not save your card. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <div className="p-4">
        <Card elevated className="space-y-4">
          <h1 className="text-2xl font-bold">Your LifeCard is ready</h1>
          <p className="text-[15px] text-on-surface-variant">
            Local demo: nothing is stored yet. Saving comes in the next
            milestone.
          </p>
          <div className="space-y-1">
            <p className="text-[13px] font-semibold">Your QR link</p>
            <p className="break-all rounded-md bg-surface-container p-3 font-mono text-[13px]">
              {result.url}
            </p>
          </div>
          <p className="text-[13px] text-on-surface-variant">
            Encrypted summary: {result.size} characters. The part after # is the
            key, and it never leaves your browser.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              setResult(null);
              setDraft(emptyDraft);
              setStep(0);
            }}
          >
            Start over
          </Button>
        </Card>
      </div>
    );
  }

  const current = STEPS[step];
  const isReview = step === LAST;
  const backButton =
    "flex size-10 items-center justify-center rounded-full hover:bg-surface-container";

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-outline-variant bg-surface-container-lowest px-4 pb-3 pt-4">
        <div className="flex items-center gap-3">
          {step === 0 ? (
            <Link href="/" aria-label="Back to home" className={backButton}>
              <ArrowLeft className="size-5" aria-hidden />
            </Link>
          ) : (
            <button
              type="button"
              aria-label="Previous step"
              className={backButton}
              onClick={() => goTo(step - 1)}
            >
              <ArrowLeft className="size-5" aria-hidden />
            </button>
          )}
          <div className="flex-1 text-center">
            <p className="text-[17px] font-semibold">Create LifeCard</p>
            <p className="text-[12px] text-on-surface-variant">
              {isReview
                ? "Final check before encryption"
                : `Step ${step + 1} of 4 · ${current.title}`}
            </p>
          </div>
          <span className="size-10" aria-hidden />
        </div>
        <div className="mt-3 flex gap-1" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full",
                i <= step ? "bg-primary" : "bg-outline-variant",
              )}
            />
          ))}
        </div>
      </header>

      <main className="flex-1 px-4 py-6">
        <h1 className="text-2xl font-bold">{current.heading}</h1>
        <p className="mb-6 mt-1 text-[15px] text-on-surface-variant">
          {current.hint}
        </p>

        {step === 0 && (
          <StepBasics draft={draft} onChange={update} errors={errors} />
        )}
        {step === 1 && (
          <StepHistory draft={draft} onChange={update} errors={errors} />
        )}
        {step === 2 && (
          <StepMedications draft={draft} onChange={update} errors={errors} />
        )}
        {step === 3 && (
          <StepContacts draft={draft} onChange={update} errors={errors} />
        )}
        {isReview && <StepReview draft={draft} goTo={goTo} />}
      </main>
      {saveError && (
        <p role="alert" className="px-4 pb-2 text-[13px] text-error">
          {saveError}
        </p>
      )}
      <footer className="sticky bottom-0 flex gap-3 border-t border-outline-variant bg-surface-container-lowest p-4">
        <Button
          variant="secondary"
          disabled={step === 0}
          onClick={() => goTo(step - 1)}
        >
          Back
        </Button>
        {isReview ? (
          <Button className="flex-1" onClick={create} disabled={busy}>
            Create my LifeCard
          </Button>
        ) : (
          <Button className="flex-1" onClick={next}>
            Next: {STEPS[step + 1].title}
          </Button>
        )}
      </footer>
    </div>
  );
}
