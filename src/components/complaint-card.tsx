import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, Users } from "lucide-react";

import { SampleBadge, StatusBadge } from "@/components/status-badge";
import { SupportButton } from "@/components/support-button";
import { formatDate, getCategory, type Complaint } from "@/lib/complaints";
import { cn } from "@/lib/utils";

export function ComplaintPhoto({
  complaint,
  className,
  eager = false,
}: {
  complaint: Complaint;
  className?: string;
  eager?: boolean;
}) {
  const category = getCategory(complaint.category);
  if (!complaint.photo) {
    const Icon = category.icon;
    return (
      <div className={cn("grid place-items-center bg-secondary text-muted-foreground", className)}>
        <div className="flex flex-col items-center gap-2 text-xs font-medium">
          <Icon className="size-8" aria-hidden />
          No photo added
        </div>
      </div>
    );
  }
  return (
    <img
      src={complaint.photo}
      alt={`${category.label} at ${complaint.location}`}
      loading={eager ? "eager" : "lazy"}
      className={cn("object-cover", className)}
    />
  );
}

export function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const category = getCategory(complaint.category);
  const Icon = category.icon;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-lift">
      <div className="relative">
        <ComplaintPhoto complaint={complaint} className="aspect-[16/10] w-full" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <StatusBadge status={complaint.status} className="bg-card" />
          {complaint.isSample ? <SampleBadge /> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-brand-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-2.5 py-1">
            <Icon className="size-3.5" aria-hidden />
            {category.label}
          </span>
          <span className="ml-auto font-normal text-muted-foreground">
            {formatDate(complaint.createdAt)}
          </span>
        </div>

        <p className="flex items-start gap-1.5 text-sm font-semibold leading-snug text-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
          <span className="min-w-0 break-words">{complaint.location}</span>
        </p>
        <p className="line-clamp-3 text-sm text-muted-foreground">{complaint.description}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Users className="size-4 text-muted-foreground" aria-hidden />
            <span data-testid="support-count">{complaint.supports}</span>
            <span className="font-normal text-muted-foreground">
              {complaint.supports === 1 ? "supporter" : "supporters"}
            </span>
          </span>
          <SupportButton id={complaint.id} />
        </div>
        <Link
          to="/track"
          search={{ id: complaint.id }}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          {complaint.id} · Track progress <ArrowUpRight className="size-3" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
