import { MapPin } from "lucide-react";

import { cn } from "@/lib/utils";

export function Logo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-brand-foreground shadow-sm">
        <MapPin className="size-5" strokeWidth={2.5} aria-hidden />
      </span>
      <span
        className={cn(
          "font-display text-lg font-extrabold tracking-tight",
          onDark ? "text-navy-foreground" : "text-foreground",
        )}
      >
        Road<span className="text-brand">Watch</span>
      </span>
    </span>
  );
}
