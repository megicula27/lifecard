"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
};

export function Toggle({ checked, onChange, label, description }: ToggleProps) {
  const labelId = useId();

  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p id={labelId} className="text-[15px] font-semibold text-on-surface">
          {label}
        </p>
        {description && (
          <p className="text-[13px] text-on-surface-variant">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-8 w-14 shrink-0 rounded-full transition-colors duration-[120ms]",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          checked ? "bg-primary" : "bg-outline-variant",
        )}
      >
        <span
          className={cn(
            "absolute left-1 top-1 size-6 rounded-full bg-white transition-transform duration-[120ms]",
            checked && "translate-x-6",
          )}
        />
      </button>
    </div>
  );
}
