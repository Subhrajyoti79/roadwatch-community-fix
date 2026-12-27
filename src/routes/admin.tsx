import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Inbox,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { ComplaintPhoto } from "@/components/complaint-card";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { SampleBadge, StatusBadge } from "@/components/status-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CATEGORIES,
  STATUSES,
  computeStats,
  formatDate,
  getCategory,
  isCategoryId,
  isStatus,
  type Complaint,
} from "@/lib/complaints";
import {
  resetDemoData,
  setAdminAccess,
  updateComplaintStatus,
  useComplaints,
  useIsAdmin,
} from "@/lib/store";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({
    category: z.string().optional(),
    status: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Admin Dashboard — RoadWatch" },
      {
        name: "description",
        content: "Demo admin dashboard to review civic complaints and update their status.",
      },
      { property: "og:title", content: "Admin Dashboard — RoadWatch" },
      {
        property: "og:description",
        content: "Review, filter and update civic complaints reported on RoadWatch.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function StatusSelect({ complaint }: { complaint: Complaint }) {
  return (
    <Select
      value={complaint.status}
      onValueChange={(value) => {
        if (!isStatus(value)) return;
        if (updateComplaintStatus(complaint.id, value)) {
          toast.success(`${complaint.id} marked as ${value}.`);
        } else {
          toast.error("The status couldn't be saved. Please try again.");
        }
      }}
    >
      <SelectTrigger className="h-9 w-40" aria-label={`Status for ${complaint.id}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((status) => (
          <SelectItem key={status} value={status}>
            {status}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function AdminGate() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-card">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <ShieldCheck className="size-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This prototype uses demo access instead of a real login. Anyone can enter, so it should
          not be used with real data.
        </p>
        <Button
          variant="brand"
          size="lg"
          className="mt-6 w-full"
          onClick={() => {
            setAdminAccess(true);
            toast.success("You're in as the demo admin.");
          }}
        >
          Enter as Demo Admin
        </Button>
      </div>
    </div>
  );
}

function AdminPage() {
  const isAdmin = useIsAdmin();
  const complaints = useComplaints();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [viewingId, setViewingId] = useState<string | null>(null);

  if (!isAdmin) return <AdminGate />;

  const category = isCategoryId(search.category) ? search.category : "all";
  const status = isStatus(search.status) ? search.status : "all";
  const stats = computeStats(complaints);
  const filtered = complaints.filter(
    (c) => (category === "all" || c.category === category) && (status === "all" || c.status === status),
  );
  const viewing = viewingId ? complaints.find((c) => c.id === viewingId) : undefined;

  return (
    <>
      <PageHeader
        eyebrow="Admin · Demo access"
        title="Complaint management"
        description="Review every report, open its details and photo, and update its status. Changes show up instantly on the tracking page."
      >
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="onDark">
              <RotateCcw aria-hidden /> Reset demo data
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
              <AlertDialogDescription>
                This deletes every report submitted in this browser and restores the sample records
                to their original status and support counts.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (resetDemoData()) toast.success("Demo data has been reset.");
                  else toast.error("The demo data couldn't be reset.");
                }}
              >
                Reset
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button variant="onDark" onClick={() => setAdminAccess(false)}>
          <LogOut aria-hidden /> Exit admin
        </Button>
      </PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total complaints" value={stats.total} icon={ClipboardList} tone="navy" />
          <StatCard label="Pending" value={stats.pending} icon={Clock} tone="brand" />
          <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="success" />
          <StatCard label="Community support" value={stats.supports} icon={Users} tone="info" />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-extrabold">
            All complaints{" "}
            <span className="text-sm font-medium text-muted-foreground">
              ({filtered.length} of {complaints.length})
            </span>
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row">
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
              <SelectTrigger className="w-full sm:w-56" aria-label="Filter by category">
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
            <Select
              value={status}
              onValueChange={(value) =>
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, status: value === "all" ? undefined : value }),
                  replace: true,
                })
              }
            >
              <SelectTrigger className="w-full sm:w-44" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          {filtered.length === 0 ? (
            <div className="p-10 text-center">
              <Inbox className="mx-auto size-10 text-muted-foreground" aria-hidden />
              <p className="mt-3 font-semibold">No complaints match these filters</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => void navigate({ to: ".", search: {}, replace: true })}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/60 hover:bg-secondary/60">
                  <TableHead>Report</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="min-w-56">Location</TableHead>
                  <TableHead>Reported</TableHead>
                  <TableHead className="text-right">Support</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((complaint) => (
                  <TableRow key={complaint.id}>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1">
                        <span className="font-mono text-xs font-semibold">{complaint.id}</span>
                        {complaint.isSample ? (
                          <SampleBadge />
                        ) : (
                          <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-foreground">
                            Citizen report
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {getCategory(complaint.category).short}
                    </TableCell>
                    <TableCell className="max-w-72 whitespace-normal break-words">
                      {complaint.location}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(complaint.createdAt)}
                    </TableCell>
                    <TableCell className="text-right font-semibold">{complaint.supports}</TableCell>
                    <TableCell>
                      <StatusSelect complaint={complaint} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`View ${complaint.id}`}
                        onClick={() => setViewingId(complaint.id)}
                      >
                        <Eye aria-hidden /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      <Dialog open={Boolean(viewing)} onOpenChange={(open) => !open && setViewingId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {viewing ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-2">
                  {getCategory(viewing.category).label}
                  {viewing.isSample ? <SampleBadge /> : null}
                </DialogTitle>
                <DialogDescription className="font-mono">{viewing.id}</DialogDescription>
              </DialogHeader>
              <ComplaintPhoto complaint={viewing} className="aspect-[16/10] w-full rounded-xl" />
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Description</dt>
                  <dd className="break-words">{viewing.description}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Location</dt>
                  <dd className="break-words font-medium">{viewing.location}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Reported by</dt>
                  <dd className="break-words font-medium">{viewing.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Reported on</dt>
                  <dd className="font-medium">{formatDate(viewing.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Supporters</dt>
                  <dd className="font-medium">{viewing.supports}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Current status</dt>
                  <dd className="mt-1">
                    <StatusBadge status={viewing.status} />
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <span className="text-sm font-semibold">Update status</span>
                <StatusSelect complaint={viewing} />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
