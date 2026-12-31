"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge, Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function ComponentsDemo() {
  const [blood, setBlood] = useState("O-");
  const [notify, setNotify] = useState(true);

  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">Components</h1>

      <Card className="space-y-3">
        <div className="flex flex-wrap gap-3">
          <Button>Create my LifeCard</Button>
          <Button variant="secondary">Sign in with passkey</Button>
          <Button variant="emergency">Revoke and regenerate code</Button>
          <Button variant="ghost">Cancel</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Card>

      <Card elevated className="space-y-4">
        <Input label="Full name" placeholder="Clara Lindqvist" />
        <Input
          label="Phone"
          defaultValue="12"
          error="Enter a valid phone number"
        />
        <div className="flex flex-wrap gap-2">
          {bloodTypes.map((b) => (
            <Chip key={b} selected={blood === b} onClick={() => setBlood(b)}>
              {b}
            </Chip>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge tone="success">Encrypted, active</Badge>
          <Badge tone="emergency">Penicillin · Severe</Badge>
          <Badge onRemove={() => {}}>Latex · Moderate</Badge>
        </div>
        <Toggle
          checked={notify}
          onChange={setNotify}
          label="Notify me on scan"
          description="Send an instant alert when your QR code is scanned."
        />
      </Card>
    </main>
  );
}
