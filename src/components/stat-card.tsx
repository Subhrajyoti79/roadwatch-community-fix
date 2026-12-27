import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const TONES = {
  navy: "bg-primary text-primary-foreground",
  brand: "bg-brand text-brand-foreground",
  success: "bg-success/15 text-success",
  info: "bg-info/12 text-info",
} as const;

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "navy",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof TONES;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-card">
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl", TONES[tone])}>
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground">
          {value}
        </p>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </div>
  );
}
