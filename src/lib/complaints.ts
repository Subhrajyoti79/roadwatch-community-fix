import type { LucideIcon } from "lucide-react";
import { Construction, Droplets, Landmark, Lightbulb, MoreHorizontal, Trash2 } from "lucide-react";

export const CATEGORIES = [
  { id: "roads", label: "Road Damage / Potholes", short: "Roads", icon: Construction },
  { id: "sanitation", label: "Garbage / Sanitation", short: "Sanitation", icon: Trash2 },
  { id: "streetlights", label: "Broken Streetlights", short: "Streetlights", icon: Lightbulb },
  { id: "drainage", label: "Waterlogging / Drainage", short: "Drainage", icon: Droplets },
  { id: "infrastructure", label: "Public Infrastructure", short: "Infrastructure", icon: Landmark },
  { id: "other", label: "Other", short: "Other", icon: MoreHorizontal },
] as const satisfies readonly { id: string; label: string; short: string; icon: LucideIcon }[];

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const STATUSES = ["Submitted", "Under Review", "In Progress", "Resolved"] as const;
export type Status = (typeof STATUSES)[number];

export interface Complaint {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  location: string;
  /** Data URL (citizen upload) or image URL (sample), null when no photo was added. */
  photo: string | null;
  lat: number | null;
  lng: number | null;
  supports: number;
  status: Status;
  createdAt: string;
  updatedAt: string;
  /** True for the demo records that ship with the prototype. */
  isSample: boolean;
}

export interface NewComplaintInput {
  name: string;
  category: CategoryId;
  description: string;
  location: string;
  photo: string | null;
  lat: number | null;
  lng: number | null;
}

export function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}

export function isStatus(value: unknown): value is Status {
  return STATUSES.some((s) => s === value);
}

export function getCategory(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]!;
}

const ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Builds a Report ID such as RW-7K2M9Q that no existing complaint uses. */
export function generateReportId(
  existingIds: readonly string[],
  random: () => number = Math.random,
): string {
  const taken = new Set(existingIds);
  for (;;) {
    let code = "";
    for (let i = 0; i < 6; i += 1) {
      code += ID_ALPHABET.charAt(Math.floor(random() * ID_ALPHABET.length) % ID_ALPHABET.length);
    }
    const id = `RW-${code}`;
    if (!taken.has(id)) return id;
  }
}

export function createComplaint(
  list: readonly Complaint[],
  input: NewComplaintInput,
  now: Date = new Date(),
): { list: Complaint[]; complaint: Complaint } {
  const stamp = now.toISOString();
  const complaint: Complaint = {
    ...input,
    id: generateReportId(list.map((c) => c.id)),
    supports: 0,
    status: "Submitted",
    createdAt: stamp,
    updatedAt: stamp,
    isSample: false,
  };
  return { list: [complaint, ...list], complaint };
}

/** Adds one support unless this browser session already supported the complaint. */
export function supportComplaint(
  list: readonly Complaint[],
  supportedIds: readonly string[],
  id: string,
): { list: Complaint[]; supportedIds: string[]; added: boolean } {
  const exists = list.some((c) => c.id === id);
  if (!exists || supportedIds.includes(id)) {
    return { list: [...list], supportedIds: [...supportedIds], added: false };
  }
  return {
    list: list.map((c) => (c.id === id ? { ...c, supports: c.supports + 1 } : c)),
    supportedIds: [...supportedIds, id],
    added: true,
  };
}

export function setComplaintStatus(
  list: readonly Complaint[],
  id: string,
  status: Status,
  now: Date = new Date(),
): Complaint[] {
  return list.map((c) =>
    c.id === id && c.status !== status ? { ...c, status, updatedAt: now.toISOString() } : c,
  );
}

export function findComplaint(list: readonly Complaint[], rawId: string): Complaint | undefined {
  const id = rawId.trim().toUpperCase();
  if (!id) return undefined;
  return list.find((c) => c.id.toUpperCase() === id);
}

export function computeStats(list: readonly Complaint[]) {
  const resolved = list.filter((c) => c.status === "Resolved").length;
  return {
    total: list.length,
    resolved,
    pending: list.length - resolved,
    supports: list.reduce((sum, c) => sum + c.supports, 0),
    resolutionRate: list.length === 0 ? 0 : Math.round((resolved / list.length) * 100),
  };
}

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}
