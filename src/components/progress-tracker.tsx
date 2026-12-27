import { Check } from "lucide-react";

import { STATUSES, type Status } from "@/lib/complaints";
import { cn } from "@/lib/utils";

const HINTS: Record<Status, string> = {
  Submitted: "We've received the report.",
  "Under Review": "The ward office is verifying it.",
  "In Progress": "Repair work has been scheduled or started.",
  Resolved: "The issue has been fixed.",
};

export function ProgressTracker({ status }: { status: Status }) {
  const current = STATUSES.indexOf(status);

  return (
    <ol className="grid gap-4 sm:grid-cols-4 sm:gap-0" aria-label="Report progress">
      {STATUSES.map((step, index) => {
        const done = index < current || status === "Resolved";
        const active = index === current && !done;
        return (
          <li
            key={step}
            aria-current={index === current ? "step" : undefined}
            className="relative flex gap-3 sm:flex-col sm:items-center sm:gap-2 sm:text-center"
          >
            {index > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "absolute hidden h-1 rounded-full sm:block sm:top-4 sm:right-1/2 sm:left-[-50%] sm:mx-5",
                  index <= current ? "bg-brand" : "bg-border",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-colors",
                done && "border-success bg-success text-primary-foreground",
                active && "border-brand bg-brand text-brand-foreground ring-4 ring-brand/20",
                !done && !active && "border-border bg-card text-muted-foreground",
              )}
            >
              {done ? <Check className="size-4" aria-hidden /> : index + 1}
            </span>
            <span className="min-w-0">
              <span
                className={cn(
                  "block text-sm font-semibold",
                  done || active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {step}
              </span>
              <span className="block text-xs text-muted-foreground">{HINTS[step]}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
