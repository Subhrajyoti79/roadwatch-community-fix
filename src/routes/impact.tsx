import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ClipboardList, Clock, HeartHandshake, MapPin, Trophy, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { SampleBadge, StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CATEGORIES, STATUSES, computeStats, getCategory } from "@/lib/complaints";
import { useComplaints } from "@/lib/store";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "Community Impact — RoadWatch" },
      {
        name: "description",
        content:
          "See how citizens are improving their city: complaints raised, issues resolved and community support, broken down by category.",
      },
      { property: "og:title", content: "Community Impact — RoadWatch" },
      {
        property: "og:description",
        content: "Complaints, resolutions and community support on RoadWatch at a glance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ImpactPage,
});

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];
const STATUS_COLORS = ["var(--chart-1)", "var(--chart-5)", "var(--chart-3)", "var(--success)"];

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--foreground)",
  fontSize: 12,
};

function ChartFallback() {
  return <div className="h-full animate-pulse rounded-xl bg-secondary" />;
}

function ImpactPage() {
  const complaints = useComplaints();
  const stats = computeStats(complaints);

  const byCategory = CATEGORIES.map((c) => ({
    name: c.short,
    count: complaints.filter((x) => x.category === c.id).length,
  }));
  const byStatus = STATUSES.map((s) => ({
    name: s,
    count: complaints.filter((x) => x.status === s).length,
  }));
  const topSupported = [...complaints].sort((a, b) => b.supports - a.supports).slice(0, 4);
  const resolved = complaints.filter((c) => c.status === "Resolved");
  const empty = complaints.length === 0;

  return (
    <>
      <PageHeader
        eyebrow="Community impact"
        title="What citizens are changing together"
        description="Live numbers from every report on RoadWatch, including the sample records in this prototype."
      >
        <Button asChild variant="brand">
          <Link to="/report">Report an Issue</Link>
        </Button>
      </PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total complaints" value={stats.total} icon={ClipboardList} tone="navy" />
          <StatCard label="Resolved complaints" value={stats.resolved} icon={CheckCircle2} tone="success" />
          <StatCard label="Pending complaints" value={stats.pending} icon={Clock} tone="brand" />
          <StatCard label="Community support" value={stats.supports} icon={Users} tone="info" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <h2 className="text-lg font-bold">Complaints by category</h2>
            <p className="text-sm text-muted-foreground">Where citizens are seeing the most problems.</p>
            <div className="mt-4 h-72">
              {empty ? (
                <p className="grid h-full place-items-center text-sm text-muted-foreground">
                  No complaints yet.
                </p>
              ) : (
                <ClientOnly fallback={<ChartFallback />}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byCategory} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="var(--border)" />
                      <XAxis
                        dataKey="name"
                        tickLine={false}
                        axisLine={false}
                        interval={0}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      />
                      <Tooltip cursor={{ fill: "var(--accent)" }} contentStyle={tooltipStyle} />
                      <Bar isAnimationActive={false} dataKey="count" name="Complaints" radius={[8, 8, 0, 0]} maxBarSize={56}>
                        {byCategory.map((entry, index) => (
                          <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length] ?? "var(--chart-1)"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ClientOnly>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <h2 className="text-lg font-bold">Status breakdown</h2>
            <p className="text-sm text-muted-foreground">How far along reports are.</p>
            <div className="mt-2 h-52">
              {empty ? (
                <p className="grid h-full place-items-center text-sm text-muted-foreground">
                  No complaints yet.
                </p>
              ) : (
                <ClientOnly fallback={<ChartFallback />}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={byStatus}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                        stroke="var(--card)"
                      >
                        {byStatus.map((entry, index) => (
                          <Cell key={entry.name} fill={STATUS_COLORS[index] ?? "var(--chart-6)"} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </ClientOnly>
              )}
            </div>
            <ul className="mt-2 grid grid-cols-2 gap-2 text-sm">
              {byStatus.map((entry, index) => (
                <li key={entry.name} className="flex items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: STATUS_COLORS[index] ?? "var(--chart-6)" }}
                    aria-hidden
                  />
                  <span className="text-muted-foreground">{entry.name}</span>
                  <span className="ml-auto font-semibold">{entry.count}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="hero-surface rounded-2xl p-6 text-navy-foreground">
            <HeartHandshake className="size-8 text-brand" aria-hidden />
            <h2 className="mt-3 text-xl font-extrabold">Community impact</h2>
            <p className="mt-1 text-sm text-navy-foreground/75">
              Every report and every tap of support helps the right problems get fixed first.
            </p>
            <p className="mt-6 font-display text-5xl font-extrabold">{stats.resolutionRate}%</p>
            <p className="text-sm text-navy-foreground/75">of reported issues resolved</p>
            <Progress
              value={stats.resolutionRate}
              aria-label="Resolution rate"
              className="mt-3 h-2 bg-navy-foreground/15 [&>div]:bg-brand"
            />
            <p className="mt-4 text-sm text-navy-foreground/75">
              {stats.total === 0
                ? "No reports yet."
                : `On average ${Math.round(stats.supports / stats.total)} neighbours back each report.`}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Trophy className="size-5 text-brand" aria-hidden /> Most supported issues
            </h2>
            {topSupported.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">No complaints yet.</p>
            ) : (
              <ol className="mt-3 divide-y divide-border">
                {topSupported.map((c) => (
                  <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                    <div className="min-w-0">
                      <Link
                        to="/track"
                        search={{ id: c.id }}
                        className="block truncate text-sm font-semibold hover:underline"
                      >
                        {getCategory(c.category).label}
                      </Link>
                      <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                        <MapPin className="size-3 shrink-0" aria-hidden />
                        <span className="truncate">{c.location}</span>
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand-foreground">
                      {c.supports}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <CheckCircle2 className="size-5 text-success" aria-hidden /> Recently resolved
            </h2>
            {resolved.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Nothing has been resolved yet. Resolved reports will be celebrated here.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {resolved.slice(0, 4).map((c) => (
                  <li key={c.id} className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={c.status} />
                      {c.isSample ? <SampleBadge /> : null}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold">{getCategory(c.category).label}</p>
                    <p className="truncate text-xs text-muted-foreground">{c.location}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
