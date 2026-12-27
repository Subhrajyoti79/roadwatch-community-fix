import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, FileSearch, MapPin, Search, User, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

import { ComplaintPhoto } from "@/components/complaint-card";
import { PageHeader } from "@/components/page-header";
import { ProgressTracker } from "@/components/progress-tracker";
import { SampleBadge, StatusBadge } from "@/components/status-badge";
import { SupportButton } from "@/components/support-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { findComplaint, formatDate, getCategory } from "@/lib/complaints";
import { useComplaints } from "@/lib/store";

export const Route = createFileRoute("/track")({
  validateSearch: z.object({ id: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Track Your Report — RoadWatch" },
      {
        name: "description",
        content: "Enter your Report ID to see the current status and progress of your civic complaint.",
      },
      { property: "og:title", content: "Track Your Report — RoadWatch" },
      {
        property: "og:description",
        content: "Follow your complaint from submission to resolution with your Report ID.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  const complaints = useComplaints();
  const { id } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [value, setValue] = useState(id ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    setValue(id ?? "");
  }, [id]);

  const query = (id ?? "").trim();
  const complaint = query ? findComplaint(complaints, query) : undefined;
  const sampleId = complaints.find((c) => c.isSample)?.id;

  const lookUp = (raw: string) => {
    const next = raw.trim().toUpperCase();
    if (!next) {
      setError("Please enter a Report ID.");
      return;
    }
    setError("");
    void navigate({ to: ".", search: { id: next.slice(0, 40) } });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    lookUp(value);
  };

  return (
    <>
      <PageHeader
        eyebrow="Track your report"
        title="Where does your report stand?"
        description="Enter the Report ID you received after submitting to see its details and live status."
      />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <form
          onSubmit={onSubmit}
          noValidate
          className="rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5"
        >
          <label htmlFor="report-id" className="text-sm font-semibold">
            Report ID
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Input
              id="report-id"
              value={value}
              maxLength={40}
              placeholder="e.g. RW-7K2M9Q"
              autoComplete="off"
              className="h-11 font-mono uppercase"
              aria-invalid={Boolean(error)}
              onChange={(e) => setValue(e.target.value)}
            />
            <Button type="submit" variant="brand" className="h-11 px-6">
              <Search aria-hidden /> Track Report
            </Button>
          </div>
          {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
          {sampleId ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Just exploring?{" "}
              <button
                type="button"
                className="font-semibold text-foreground underline underline-offset-2"
                onClick={() => lookUp(sampleId)}
              >
                Try the sample ID {sampleId}
              </button>
            </p>
          ) : null}
        </form>

        {query && !complaint ? (
          <div role="alert" className="mt-6 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <FileSearch className="mx-auto size-10 text-muted-foreground" aria-hidden />
            <h2 className="mt-3 text-lg font-bold">No report found for “{query}”</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Check the ID and try again. Reports are saved in the browser they were submitted from.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link to="/report">Report a new issue</Link>
            </Button>
          </div>
        ) : null}

        {complaint ? (
          <article className="fade-up mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-card">
            <div className="border-b border-border p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold text-muted-foreground">
                  {complaint.id}
                </span>
                <StatusBadge status={complaint.status} />
                {complaint.isSample ? <SampleBadge /> : null}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold">{getCategory(complaint.category).label}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Last updated {formatDate(complaint.updatedAt)}
              </p>
              <div className="mt-6">
                <ProgressTracker status={complaint.status} />
              </div>
            </div>

            <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[220px_minmax(0,1fr)]">
              <ComplaintPhoto complaint={complaint} className="aspect-[4/3] w-full rounded-2xl" />
              <div className="min-w-0 space-y-4">
                <p className="break-words text-sm leading-relaxed">{complaint.description}</p>
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                    <div className="min-w-0">
                      <dt className="text-xs text-muted-foreground">Location</dt>
                      <dd className="break-words font-medium">{complaint.location}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <User className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                    <div className="min-w-0">
                      <dt className="text-xs text-muted-foreground">Reported by</dt>
                      <dd className="break-words font-medium">{complaint.name}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                    <div>
                      <dt className="text-xs text-muted-foreground">Reported on</dt>
                      <dd className="font-medium">{formatDate(complaint.createdAt)}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                    <div>
                      <dt className="text-xs text-muted-foreground">Community support</dt>
                      <dd className="font-medium">
                        {complaint.supports} {complaint.supports === 1 ? "supporter" : "supporters"}
                      </dd>
                    </div>
                  </div>
                </dl>
                <SupportButton id={complaint.id} size="default" />
              </div>
            </div>
          </article>
        ) : null}
      </div>
    </>
  );
}
