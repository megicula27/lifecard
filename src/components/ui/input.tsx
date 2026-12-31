import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Input({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-msg`;
  const message = error ?? hint;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-[13px] font-semibold text-on-surface"
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          "min-h-12 w-full rounded-md border bg-surface-container-lowest px-4 text-[15px] text-on-surface placeholder:text-outline",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          error ? "border-error" : "border-outline-variant",
          className,
        )}
        {...props}
      />
      {message && (
        <p
          id={messageId}
          className={cn(
            "text-[13px]",
            error ? "text-error" : "text-on-surface-variant",
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}
