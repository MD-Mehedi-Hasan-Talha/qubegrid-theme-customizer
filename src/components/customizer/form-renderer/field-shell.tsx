import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldShellProps {
  id: string;
  label: string;
  description?: string;
  hint?: string;
  error?: string | null;
  /** Shown at the right of the label row, e.g. a character counter. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Label, help text and inline error around a control, wired up with ARIA ids. */
export function FieldShell({
  id,
  label,
  description,
  hint,
  error,
  aside,
  children,
  className,
}: FieldShellProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      {children}
      {description && (
        <p id={`${id}-description`} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
      {hint && (
        <p className="text-xs text-amber-700" role="status">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** `aria-describedby` value matching the ids FieldShell renders. */
export function describedBy(
  id: string,
  { description, error }: { description?: string; error?: string | null },
): string | undefined {
  const ids = [
    description && `${id}-description`,
    error && `${id}-error`,
  ].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export function CharCount({ value, max }: { value: string; max?: number }) {
  if (max === undefined) return null;
  return (
    <span
      className={cn(
        "text-xs text-muted-foreground tabular-nums",
        value.length >= max && "text-amber-700",
      )}
      aria-hidden
    >
      {value.length}/{max}
    </span>
  );
}
