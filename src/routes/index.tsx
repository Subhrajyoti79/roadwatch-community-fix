import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  MapPin,
  Plus,
  Search,
  ThumbsUp,
  Users,
} from "lucide-react";

import { ComplaintCard, ComplaintPhoto } from "@/components/complaint-card";
import { StatCard } from "@/components/stat-card";
import { SampleBadge, StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { computeStats, getCategory } from "@/lib/complaints";
import { useComplaints } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RoadWatch — Your City. Your Voice. Better Living." },
      {
        name: "description",
        content:
          "Report potholes, garbage, broken streetlights and other civic problems in minutes, support issues near you and track them to resolution.",
      },
      { property: "og:title", content: "RoadWatch — Your City. Your Voice. Better Living." },
      {
        property: "og:description",
        content: "A citizen-driven platform to report, support and track everyday civic problems.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = [
  {
    icon: Camera,
    title: "Report",
    text: "Snap a photo, pick a category and add the location. It takes under a minute.",
  },
  {
    icon: ThumbsUp,
    title: "Support",
    text: "Neighbours back the issue so the most pressing problems rise to the top.",
  },
  {
    icon: Search,
    title: "Track",
    text: "Use your Report ID to follow every step, from review to repair.",
  },
  {
    icon: CheckCircle2,
    title: "Resolved",
    text: "Authorities update the status and the community sees the result.",
  },
];

function Index() {
  const complaints = useComplaints();
  const stats = computeStats(complaints);
  const recent = complaints.slice(0, 6);
  const featured = complaints.find((c) => c.photo && c.status === "In Progress") ?? complaints[0];

  return (
    <>
      <section className="hero-surface text-navy-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/15 bg-navy-foreground/5 px-3 py-1 text-xs font-semibold tracking-wide text-navy-foreground/85">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden />
              Citizen-driven civic reporting
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">
              Your City. Your Voice. <span className="text-brand">Better Living.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-navy-foreground/75 sm:text-lg">
              RoadWatch makes it simple to report potholes, garbage, broken streetlights and
              waterlogging in your neighbourhood, rally support from people nearby and track every
              report until it's fixed.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="brand" size="lg" className="h-12 px-6 text-base">
                <Link to="/report">
                  <Plus aria-hidden /> Report an Issue
                </Link>
              </Button>
              <Button asChild variant="onDark" size="lg" className="h-12 px-6 text-base">
                <Link to="/explore">
                  <Compass aria-hidden /> Explore Issues
                </Link>
              </Button>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-navy-foreground/10 pt-6">
              {[
                { label: "Reports", value: stats.total },
                { label: "Resolved", value: stats.resolved },
                { label: "Supporters", value: stats.supports },
              ].map((item) => (
                <div key={item.label}>
                  <dd className="font-display text-2xl font-extrabold">{item.value}</dd>
                  <dt className="text-xs text-navy-foreground/65">{item.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          {featured ? (
            <div className="fade-up relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="overflow-hidden rounded-3xl border border-navy-foreground/10 bg-card text-card-foreground shadow-lift">
                <ComplaintPhoto complaint={featured} eager className="aspect-[4/3] w-full" />
                <div className="space-y-2 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={featured.status} />
                    {featured.isSample ? <SampleBadge /> : null}
                  </div>
                  <p className="font-display text-lg font-bold">
                    {getCategory(featured.category).label}
                  </p>
                  <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                    {featured.location}
                  </p>
                </div>
              </div>
              <div className="absolute -top-5 -left-5 hidden items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-card-foreground shadow-lift sm:flex">
                <span className="grid size-10 place-items-center rounded-xl bg-brand text-brand-foreground">
                  <Users className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-display text-lg font-extrabold leading-none">
                    {featured.supports}
                  </p>
                  <p className="text-xs text-muted-foreground">neighbours support this</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section aria-label="Platform statistics" className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total reports" value={stats.total} icon={ClipboardList} tone="navy" />
          <StatCard
            label="Resolved reports"
            value={stats.resolved}
            icon={CheckCircle2}
            tone="success"
            hint={`${stats.resolutionRate}% resolution rate`}
          />
          <StatCard label="Pending reports" value={stats.pending} icon={Clock} tone="brand" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Recently reported</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The latest civic problems raised by citizens. Add your support to push them forward.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/explore">
              View all issues <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((complaint) => (
            <ComplaintCard key={complaint.id} complaint={complaint} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <h2 className="text-2xl font-extrabold sm:text-3xl">How RoadWatch works</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Four simple steps from spotting a problem to seeing it fixed.
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <step.icon className="size-5" aria-hidden />
                </span>
                <span className="font-display text-3xl font-extrabold text-brand/40">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="hero-surface flex flex-col items-start justify-between gap-5 rounded-3xl px-6 py-8 text-navy-foreground sm:flex-row sm:items-center sm:px-10">
          <div>
            <h2 className="text-2xl font-extrabold">Spotted a problem on your street?</h2>
            <p className="mt-1 text-sm text-navy-foreground/75">
              Report it now and get a Report ID to track it.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="brand" size="lg">
              <Link to="/report">Report an Issue</Link>
            </Button>
            <Button asChild variant="onDark" size="lg">
              <Link to="/track">Track a Report</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
