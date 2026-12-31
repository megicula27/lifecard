import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
};

export function Chip({ selected, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "min-h-11 min-w-14 rounded-full border px-4 text-[15px] font-semibold transition-colors duration-[120ms]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        selected
          ? "border-primary bg-primary text-on-primary"
          : "border-outline-variant bg-surface-container-lowest text-primary hover:bg-surface-container",
        className,
      )}
      {...props}
    />
  );
}

type Tone = "neutral" | "emergency" | "success";

const tones: Record<Tone, string> = {
  neutral: "bg-secondary-container text-on-secondary-container",
  emergency: "bg-emergency-container text-on-emergency-container",
  success: "bg-success-container text-on-success-container",
};

export function Badge({
  tone = "neutral",
  onRemove,
  children,
}: {
  tone?: Tone;
  onRemove?: () => void;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold",
        tones[tone],
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove"
          className="-mr-1 rounded-full px-1 leading-none hover:bg-black/10"
        >
          ×
        </button>
      )}
    </span>
  );
}
