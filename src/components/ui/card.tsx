import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type CardProps = HTMLAttributes<HTMLDivElement> & { elevated?: boolean };

export function Card({ elevated, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "border border-outline-variant bg-surface-container-lowest p-5",
        elevated ? "rounded-xl shadow-lg shadow-primary/5" : "rounded-lg",
        className,
      )}
      {...props}
    />
  );
}
