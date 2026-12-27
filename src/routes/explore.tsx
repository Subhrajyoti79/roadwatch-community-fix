import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPinOff, Plus, Search, X } from "lucide-react";
import { useMemo } from "react";
import { z } from "zod";

import { ComplaintCard } from "@/components/complaint-card";
import { IssuesMap } from "@/components/issues-map";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, getCategory, isCategoryId } from "@/lib/complaints";
import { CITY } from "@/lib/sample-data";
import { useComplaints } from "@/lib/store";

export const Route = createFileRoute("/explore")({
  validateSearch: z.object({
    q: z.string().optional(),
    category: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Explore Nearby Issues — RoadWatch" },
      {
        name: "description",
        content:
          "Browse civic complaints reported by citizens on a list and map, filter by category and support the issues that matter to you.",
      },
      { property: "og:title", content: "Explore Nearby Issues — RoadWatch" },
      {
        property: "og:description",
        content: "See what your neighbours have reported and add your support.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const complaints = useComplaints();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = search.q ?? "";
  const category = isCategoryId(search.category) ? search.category : "all";

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return complaints.filter((c) => {
      if (category !== "all" && c.category !== category) return false;
      if (!term) return true;
      return [c.location, c.description, c.id, getCategory(c.category).label]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [complaints, q, category]);

  const pinned = filtered.filter((c) => c.lat !== null && c.lng !== null).length;
  const hasFilters = q !== "" || category !== "all";

  return (
    <>
      <PageHeader
        eyebrow="Explore"
        title="Issues around you"
        description={`Browse what citizens have reported in ${CITY.name}. Support an issue to help it get attention faster.`}
      >
        <Button asChild variant="brand">
          <Link to="/report">
            <Plus aria-hidden /> Report an Issue
          </Link>
        </Button>
      </PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-card sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              aria-label="Search issues"
              placeholder="Search by area, landmark or keyword"
              className="pl-9"
              value={q}
              maxLength={80}
              onChange={(e) =>
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, q: e.target.value || undefined }),
                  replace: true,
                })
              }
            />
          </div>
          <Select
            value={category}
            onValueChange={(value) =>
              void navigate({
                to: ".",
                search: (prev) => ({ ...prev, category: value === "all" ? undefined : value }),
                replace: true,
              })
            }
          >
            <SelectTrigger className="w-full sm:w-64" aria-label="Filter by category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasFilters ? (
            <Button variant="ghost" onClick={() => void navigate({ to: ".", search: {}, replace: true })}>
              <X aria-hidden /> Clear
            </Button>
          ) : null}
        </div>

        <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
          Showing <span className="font-semibold text-foreground">{filtered.length}</span> of{" "}
          {complaints.length} issues · {pinned} on the map
        </p>

        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="order-2 lg:order-1">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
                <MapPinOff className="mx-auto size-10 text-muted-foreground" aria-hidden />
                <h2 className="mt-3 text-lg font-bold">No issues match your search</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different keyword or category, or be the first to report it.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <Button variant="outline" onClick={() => void navigate({ to: ".", search: {}, replace: true })}>
                    Clear filters
                  </Button>
                  <Button asChild variant="brand">
                    <Link to="/report">Report an Issue</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {filtered.map((complaint) => (
                  <ComplaintCard key={complaint.id} complaint={complaint} />
                ))}
              </div>
            )}
          </div>

          <aside className="order-1 lg:order-2">
            <div className="lg:sticky lg:top-20">
              <IssuesMap complaints={filtered} className="h-72 lg:h-[560px]" />
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {[
                  ["Submitted", "rw-pin-submitted"],
                  ["Under Review", "rw-pin-under-review"],
                  ["In Progress", "rw-pin-in-progress"],
                  ["Resolved", "rw-pin-resolved"],
                ].map(([label, cls]) => (
                  <li key={label} className="inline-flex items-center gap-1.5">
                    <span className={`rw-pin ${cls} !size-3 !border-2`} aria-hidden /> {label}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                Reports without a pinned location appear in the list only.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
