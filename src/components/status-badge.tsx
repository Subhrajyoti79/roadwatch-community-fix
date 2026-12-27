import { CheckCircle2, CircleDot, Hammer, Search } from "lucide-react";

import type { Status } from "@/lib/complaints";
import { cn } from "@/lib/utils";

const STYLES: Record<Status, { className: string; icon: typeof CircleDot }> = {
  Submitted: { className: "bg-brand/12 text-warning border-brand/30", icon: CircleDot },
  "Under Review": { className: "bg-warning/12 text-warning border-warning/30", icon: Search },
  "In Progress": { className: "bg-info/10 text-info border-info/25", icon: Hammer },
  Resolved: { className: "bg-success/12 text-success border-success/25", icon: CheckCircle2 },
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const style = STYLES[status];
  const Icon = style.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        style.className,
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {status}
    </span>
  );
}

export function SampleBadge({ className }: { className?: string }) {
  return (
    <span
      title="Demo record, not a real public complaint"
      className={cn(
        "inline-flex items-center rounded-full border border-dashed border-muted-foreground/50 bg-card/90 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground",
        className,
      )}
    >
      Sample
    </span>
  );
}
