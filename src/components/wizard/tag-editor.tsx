"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";

type Item<S extends string> = { name: string; severity: S };

type Props<S extends string> = {
  label: string;
  placeholder: string;
  severities: readonly S[];
  items: Item<S>[];
  onChange: (items: Item<S>[]) => void;
};

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function TagEditor<S extends string>({
  label,
  placeholder,
  severities,
  items,
  onChange,
}: Props<S>) {
  const [name, setName] = useState("");
  const [severity, setSeverity] = useState<S>(severities[0]);

  function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onChange([...items, { name: trimmed, severity }]);
    setName("");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Input
            label={label}
            placeholder={placeholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
          />
        </div>
        <Button onClick={add}>Add</Button>
      </div>

      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label={`${label} severity`}
      >
        <span className="text-[13px] text-on-surface-variant">Severity:</span>
        {severities.map((s) => (
          <Chip
            key={s}
            selected={severity === s}
            onClick={() => setSeverity(s)}
            className="min-h-9 min-w-0 px-3 text-[13px]"
          >
            {cap(s)}
          </Chip>
        ))}
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.map((item, i) => (
            <Badge
              key={`${item.name}-${i}`}
              tone={item.severity === severities[0] ? "emergency" : "neutral"}
              onRemove={() => onChange(items.filter((_, j) => j !== i))}
            >
              {item.name} · {cap(item.severity)}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
