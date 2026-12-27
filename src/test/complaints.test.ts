import { describe, expect, it } from "vitest";

import {
  createComplaint,
  findComplaint,
  generateReportId,
  setComplaintStatus,
  supportComplaint,
  type Complaint,
  type NewComplaintInput,
} from "@/lib/complaints";

const input: NewComplaintInput = {
  name: "Test Citizen",
  category: "roads",
  description: "A pothole near the market gate.",
  location: "Market Road",
  photo: null,
  lat: null,
  lng: null,
};

function seed(): Complaint[] {
  return createComplaint([], input).list;
}

describe("report IDs", () => {
  it("never reuses an ID that already exists", () => {
    // First six draws spell an ID that is taken, the next six a free one.
    const draws = [0, 0, 0, 0, 0, 0, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99];
    let i = 0;
    const id = generateReportId(["RW-AAAAAA"], () => draws[i++] ?? 0.5);
    expect(id).toBe("RW-999999");
  });

  it("gives a new report a unique ID and the Submitted status", () => {
    const first = createComplaint([], input);
    const second = createComplaint(first.list, input);
    expect(second.complaint.id).not.toBe(first.complaint.id);
    expect(second.complaint.status).toBe("Submitted");
    expect(second.list).toHaveLength(2);
  });
});

describe("supporting a complaint", () => {
  it("raises the support count by one", () => {
    const list = seed();
    const id = list[0]!.id;
    const result = supportComplaint(list, [], id);
    expect(result.added).toBe(true);
    expect(result.list[0]!.supports).toBe(1);
  });

  it("does not count a second support from the same session", () => {
    const list = seed();
    const id = list[0]!.id;
    const once = supportComplaint(list, [], id);
    const twice = supportComplaint(once.list, once.supportedIds, id);
    expect(twice.added).toBe(false);
    expect(twice.list[0]!.supports).toBe(1);
  });
});

describe("tracking", () => {
  it("shows the status an admin set when the report is looked up by ID", () => {
    const list = seed();
    const id = list[0]!.id;
    const updated = setComplaintStatus(list, id, "In Progress");
    expect(findComplaint(updated, `  ${id.toLowerCase()} `)?.status).toBe("In Progress");
  });
});
