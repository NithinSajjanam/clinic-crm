import { describe, expect, it } from "vitest";
import {
  DEMO_LEADS, TEMPLATES, conversionRate, countByStatus, filterLeads,
  followUpsDue, pipelineValueInr, renderTemplate,
} from "./leads";
import type { Lead } from "./types";

const lead = (over: Partial<Lead>): Lead => ({
  id: "x", name: "Test (demo)", phone: "+91 90000 00000", treatment: "Cleaning",
  status: "new", source: "WhatsApp", createdAt: "2026-12-28",
  followUpAt: null, notes: "", valueInr: 1000, ...over,
});

describe("filterLeads", () => {
  it("filters by status", () => {
    expect(filterLeads(DEMO_LEADS, "", "new")).toHaveLength(2);
  });
  it("searches name, treatment and source case-insensitively", () => {
    expect(filterLeads(DEMO_LEADS, "dental", "all").map((l) => l.id)).toEqual(["demo-1", "demo-6"]);
    expect(filterLeads(DEMO_LEADS, "INSTAGRAM", "all")).toHaveLength(2);
  });
  it("combines search and status", () => {
    expect(filterLeads(DEMO_LEADS, "demo", "converted")).toHaveLength(1);
    expect(filterLeads(DEMO_LEADS, "no-such-lead", "all")).toHaveLength(0);
  });
});

describe("countByStatus / conversionRate / pipelineValueInr", () => {
  it("counts every status, including zeroes", () => {
    expect(countByStatus(DEMO_LEADS)).toEqual({
      new: 2, contacted: 2, appointment: 2, visited: 2, converted: 1, lost: 1,
    });
    expect(countByStatus([]).new).toBe(0);
  });
  it("computes conversion rate and handles empty input", () => {
    expect(conversionRate(DEMO_LEADS)).toBe(10);
    expect(conversionRate([])).toBe(0);
  });
  it("sums only open pipeline value", () => {
    const leads = [lead({ valueInr: 500 }), lead({ status: "converted", valueInr: 900 }), lead({ status: "lost", valueInr: 700 })];
    expect(pipelineValueInr(leads)).toBe(500);
  });
});

describe("followUpsDue", () => {
  const now = new Date("2026-12-29T10:00:00");
  it("returns overdue and due-today leads, oldest first, excluding closed leads", () => {
    const due = followUpsDue(DEMO_LEADS, now);
    expect(due.map((l) => l.id)).toEqual(["demo-7", "demo-6", "demo-1", "demo-2", "demo-9"]);
  });
  it("looks ahead when withinDays is given", () => {
    expect(followUpsDue(DEMO_LEADS, now, 2).map((l) => l.id)).toContain("demo-4");
  });
  it("ignores leads with no follow-up date", () => {
    expect(followUpsDue([lead({ followUpAt: null })], now)).toHaveLength(0);
  });
});

describe("renderTemplate", () => {
  it("fills name, treatment and clinic, stripping the demo label", () => {
    const out = renderTemplate(TEMPLATES[0].body, DEMO_LEADS[0]);
    expect(out).toContain("Hi Asha,");
    expect(out).toContain("Dental cleaning");
    expect(out).toContain("Demo Clinic");
    expect(out).not.toContain("{");
  });
  it("leaves unknown placeholders untouched", () => {
    expect(renderTemplate("Hi {name}, code {code}", DEMO_LEADS[0])).toContain("{code}");
  });
});
