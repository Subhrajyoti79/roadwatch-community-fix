import { useSyncExternalStore } from "react";

import {
  createComplaint,
  setComplaintStatus,
  supportComplaint,
  type Complaint,
  type NewComplaintInput,
  type Status,
} from "./complaints";
import { SAMPLE_COMPLAINTS } from "./sample-data";

/**
 * Browser-storage stores shared by every page, so submitting, exploring, tracking
 * and admin updates always read and write the same complaints.
 */
function createStore<T>(key: string, kind: "local" | "session", initial: T, isValid: (v: unknown) => boolean) {
  let value = initial;
  let loaded = false;
  let listening = false;
  const listeners = new Set<() => void>();
  const storage = () => (kind === "local" ? window.localStorage : window.sessionStorage);
  const notify = () => listeners.forEach((listener) => listener());

  const read = () => {
    try {
      const raw = storage().getItem(key);
      if (raw === null) return initial;
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? (parsed as T) : initial;
    } catch {
      return initial;
    }
  };

  const get = () => {
    if (!loaded) {
      loaded = true;
      value = read();
    }
    return value;
  };

  const set = (next: T): boolean => {
    try {
      storage().setItem(key, JSON.stringify(next));
    } catch {
      return false;
    }
    loaded = true;
    value = next;
    notify();
    return true;
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    if (!listening) {
      listening = true;
      // Keep other open tabs in step.
      window.addEventListener("storage", (event) => {
        if (event.key === key || event.key === null) {
          value = read();
          notify();
        }
      });
    }
    return () => {
      listeners.delete(listener);
    };
  };

  return { get, set, subscribe, initial };
}

const NO_IDS: string[] = [];

const complaintsStore = createStore<Complaint[]>(
  "roadwatch.complaints.v1",
  "local",
  SAMPLE_COMPLAINTS,
  Array.isArray,
);
const supportedStore = createStore<string[]>("roadwatch.supported.v1", "session", NO_IDS, Array.isArray);
const adminStore = createStore<boolean>(
  "roadwatch.admin.v1",
  "session",
  false,
  (v) => typeof v === "boolean",
);

export function useComplaints(): Complaint[] {
  return useSyncExternalStore(complaintsStore.subscribe, complaintsStore.get, () => complaintsStore.initial);
}

/** IDs this browser session has already supported. */
export function useSupportedIds(): string[] {
  return useSyncExternalStore(supportedStore.subscribe, supportedStore.get, () => supportedStore.initial);
}

export function useIsAdmin(): boolean {
  return useSyncExternalStore(adminStore.subscribe, adminStore.get, () => adminStore.initial);
}

/** Saves a new report. Returns null when the browser could not store it (storage full or blocked). */
export function submitComplaint(input: NewComplaintInput): Complaint | null {
  const { list, complaint } = createComplaint(complaintsStore.get(), input);
  return complaintsStore.set(list) ? complaint : null;
}

export function supportIssue(id: string): "added" | "already" | "error" {
  const result = supportComplaint(complaintsStore.get(), supportedStore.get(), id);
  if (!result.added) return "already";
  if (!complaintsStore.set(result.list)) return "error";
  supportedStore.set(result.supportedIds);
  return "added";
}

export function updateComplaintStatus(id: string, status: Status): boolean {
  return complaintsStore.set(setComplaintStatus(complaintsStore.get(), id, status));
}

/** Removes citizen reports and restores the sample records to their original state. */
export function resetDemoData(): boolean {
  supportedStore.set(NO_IDS);
  return complaintsStore.set(SAMPLE_COMPLAINTS);
}

export function setAdminAccess(on: boolean): void {
  adminStore.set(on);
}
