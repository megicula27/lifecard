"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge, Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { useToday } from "@/lib/use-today";
import {
  ALLERGY_SEVERITIES,
  BLOOD_TYPES,
  CONDITION_SEVERITIES,
  LANGUAGES,
  type Draft,
  type Errors,
} from "@/lib/profile/schema";
import { TagEditor } from "./tag-editor";

type StepProps = {
  draft: Draft;
  onChange: (patch: Partial<Draft>) => void;
  errors: Errors;
};

export function StepBasics({ draft, onChange, errors }: StepProps) {
  const today = useToday();

  return (
    <div className="space-y-5">
      <Input
        label="Full name"
        autoComplete="name"
        value={draft.name}
        onChange={(e) => onChange({ name: e.target.value })}
        error={errors.name}
      />
      <Input
        label="Date of birth"
        type="date"
        max={today}
        value={draft.dob}
        onChange={(e) => onChange({ dob: e.target.value })}
        error={errors.dob}
      />
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-on-surface">Blood type</p>
        <div className="flex flex-wrap gap-2">
          {BLOOD_TYPES.map((type) => (
            <Chip
              key={type}
              selected={draft.bloodType === type}
              onClick={() => onChange({ bloodType: type })}
            >
              {type}
            </Chip>
          ))}
        </div>
        {errors.bloodType && (
          <p className="text-[13px] text-error">{errors.bloodType}</p>
        )}
      </div>
    </div>
  );
}

export function StepHistory({ draft, onChange }: StepProps) {
  return (
    <div className="space-y-4">
      <Card>
        <TagEditor
          label="Allergies"
          placeholder="e.g. Penicillin"
          severities={ALLERGY_SEVERITIES}
          items={draft.allergies}
          onChange={(allergies) => onChange({ allergies })}
        />
      </Card>
      <Card>
        <TagEditor
          label="Medical conditions"
          placeholder="e.g. Type 1 Diabetes"
          severities={CONDITION_SEVERITIES}
          items={draft.conditions}
          onChange={(conditions) => onChange({ conditions })}
        />
      </Card>
      <p className="text-[13px] text-on-surface-variant">
        Nothing to add? You can continue with empty lists.
      </p>
    </div>
  );
}

export function StepMedications({ draft, onChange, errors }: StepProps) {
  type Med = Draft["medications"][number];
  const update = (i: number, patch: Partial<Med>) =>
    onChange({
      medications: draft.medications.map((m, j) =>
        j === i ? { ...m, ...patch } : m,
      ),
    });

  return (
    <div className="space-y-4">
      {draft.medications.map((med, i) => (
        <Card key={i} className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold uppercase text-on-surface-variant">
              Medication {i + 1}
            </p>
            <Button
              variant="ghost"
              className="min-h-10 px-3"
              onClick={() =>
                onChange({
                  medications: draft.medications.filter((_, j) => j !== i),
                })
              }
            >
              Remove
            </Button>
          </div>
          <Input
            label="Medication name"
            value={med.name}
            onChange={(e) => update(i, { name: e.target.value })}
            error={errors[`medications.${i}.name`]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Dose"
              placeholder="10 units"
              value={med.dose}
              onChange={(e) => update(i, { dose: e.target.value })}
              error={errors[`medications.${i}.dose`]}
            />
            <Input
              label="Frequency"
              placeholder="Before meals"
              value={med.frequency}
              onChange={(e) => update(i, { frequency: e.target.value })}
              error={errors[`medications.${i}.frequency`]}
            />
          </div>
        </Card>
      ))}
      <Button
        variant="secondary"
        className="w-full"
        onClick={() =>
          onChange({
            medications: [
              ...draft.medications,
              { name: "", dose: "", frequency: "" },
            ],
          })
        }
      >
        Add medication
      </Button>
      {draft.medications.length === 0 && (
        <p className="text-[13px] text-on-surface-variant">
          No regular medication? Skip this step.
        </p>
      )}
    </div>
  );
}

export function StepContacts({ draft, onChange, errors }: StepProps) {
  type Contact = Draft["contacts"][number];
  const update = (i: number, patch: Partial<Contact>) =>
    onChange({
      contacts: draft.contacts.map((c, j) =>
        j === i ? { ...c, ...patch } : c,
      ),
    });

  return (
    <div className="space-y-4">
      {draft.contacts.map((contact, i) => (
        <Card key={i} className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold uppercase text-on-surface-variant">
              {i === 0 ? "Primary contact" : `Contact ${i + 1}`}
            </p>
            {i > 0 && (
              <Button
                variant="ghost"
                className="min-h-10 px-3"
                onClick={() =>
                  onChange({
                    contacts: draft.contacts.filter((_, j) => j !== i),
                  })
                }
              >
                Remove
              </Button>
            )}
          </div>
          <Input
            label="Contact name"
            value={contact.name}
            onChange={(e) => update(i, { name: e.target.value })}
            error={errors[`contacts.${i}.name`]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Relation"
              placeholder="Spouse"
              value={contact.relation}
              onChange={(e) => update(i, { relation: e.target.value })}
              error={errors[`contacts.${i}.relation`]}
            />
            <Input
              label="Phone"
              type="tel"
              placeholder="+49 170 1234567"
              value={contact.phone}
              onChange={(e) => update(i, { phone: e.target.value })}
              error={errors[`contacts.${i}.phone`]}
            />
          </div>
        </Card>
      ))}
      {errors.contacts && (
        <p className="text-[13px] text-error">{errors.contacts}</p>
      )}
      {draft.contacts.length < 3 && (
        <Button
          variant="secondary"
          className="w-full"
          onClick={() =>
            onChange({
              contacts: [
                ...draft.contacts,
                { name: "", relation: "", phone: "" },
              ],
            })
          }
        >
          Add another contact
        </Button>
      )}
      <Card className="space-y-3">
        <div>
          <p className="text-[15px] font-semibold">Language for responders</p>
          <p className="text-[13px] text-on-surface-variant">
            Shown first when your QR code is scanned.
          </p>
        </div>
        <div className="flex gap-2">
          {LANGUAGES.map((lang) => (
            <Chip
              key={lang}
              selected={draft.language === lang}
              onClick={() => onChange({ language: lang })}
            >
              {lang === "en" ? "English (EN)" : "Deutsch (DE)"}
            </Chip>
          ))}
        </div>
      </Card>
    </div>
  );
}

function ReviewCard({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <Card className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold uppercase text-on-surface-variant">
          {title}
        </p>
        <Button variant="ghost" className="min-h-10 px-3" onClick={onEdit}>
          Edit
        </Button>
      </div>
      {children}
    </Card>
  );
}

const none = <p className="text-[13px] text-on-surface-variant">None</p>;

export function StepReview({
  draft,
  goTo,
}: {
  draft: Draft;
  goTo: (step: number) => void;
}) {
  return (
    <div className="space-y-4">
      <ReviewCard title="Basics" onEdit={() => goTo(0)}>
        <p className="text-[17px] font-semibold">{draft.name}</p>
        <p className="text-[13px] text-on-surface-variant">
          Born {draft.dob} · Blood type {draft.bloodType}
        </p>
      </ReviewCard>

      <ReviewCard title="Allergies and conditions" onEdit={() => goTo(1)}>
        {draft.allergies.length + draft.conditions.length === 0 ? (
          none
        ) : (
          <div className="flex flex-wrap gap-2">
            {draft.allergies.map((a, i) => (
              <Badge
                key={`a${i}`}
                tone={a.severity === "severe" ? "emergency" : "neutral"}
              >
                {a.name} · {a.severity}
              </Badge>
            ))}
            {draft.conditions.map((c, i) => (
              <Badge
                key={`c${i}`}
                tone={c.severity === "critical" ? "emergency" : "neutral"}
              >
                {c.name} · {c.severity}
              </Badge>
            ))}
          </div>
        )}
      </ReviewCard>

      <ReviewCard title="Medications" onEdit={() => goTo(2)}>
        {draft.medications.length === 0
          ? none
          : draft.medications.map((m, i) => (
              <p key={i} className="text-[15px]">
                <span className="font-semibold">{m.name}</span> · {m.dose} ·{" "}
                {m.frequency}
              </p>
            ))}
      </ReviewCard>

      <ReviewCard title="Contacts and language" onEdit={() => goTo(3)}>
        {draft.contacts.map((c, i) => (
          <p key={i} className="text-[15px]">
            <span className="font-semibold">
              {c.name} ({c.relation})
            </span>{" "}
            · {c.phone}
          </p>
        ))}
        <p className="text-[13px] text-on-surface-variant">
          Responder language: {draft.language === "en" ? "English" : "Deutsch"}
        </p>
      </ReviewCard>

      <p className="text-[13px] text-on-surface-variant">
        Encrypted in your browser before your QR code is generated.
      </p>
    </div>
  );
}
