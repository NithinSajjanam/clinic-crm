import { describe, expect, it } from "vitest";
import { DEMO_LEADS } from "./leads";
import { buildTrendSeries, leadQuality, leadScore, repliedCount, sourceBreakdown } from "./kestrel";

describe("kestrel clinic derivations", () => {
  it("scores converted high-value leads above lost leads", () => {
    const converted = DEMO_LEADS.find((l) => l.status === "converted")!;
    const lost = DEMO_LEADS.find((l) => l.status === "lost")!;
    expect(leadScore(converted)).toBeGreaterThan(leadScore(lost));
    expect(leadScore(converted)).toBeLessThanOrEqual(100);
    expect(leadQuality(leadScore(converted))).toBe("priority");
    expect(leadQuality(leadScore(lost))).toBe("standard");
  });

  it("boosts overdue follow-ups", () => {
    const overdue = DEMO_LEADS.find((l) => l.id === "demo-7")!;
    const before = leadScore(overdue, new Date("2026-12-20T00:00:00Z"));
    const after = leadScore(overdue, new Date("2026-12-28T00:00:00Z"));
    expect(after).toBeGreaterThan(before);
  });

  it("builds 7d and 30d trend buckets anchored on latest enquiry", () => {
    const week = buildTrendSeries(DEMO_LEADS, 7);
    expect(week).toHaveLength(7);
    expect(week.at(-1)?.day).toBe("2026-12-28");
    expect(week.reduce((s, p) => s + p.enquiries, 0)).toBeGreaterThan(0);
    expect(week.every((p) => p.booked <= p.replied && p.replied <= p.enquiries)).toBe(true);
    expect(buildTrendSeries(DEMO_LEADS, 30)).toHaveLength(30);
    expect(buildTrendSeries([], 7)).toEqual([]);
  });

  it("breaks down sources with shares summing near 100", () => {
    const rows = sourceBreakdown(DEMO_LEADS);
    expect(rows[0].source).toBe("WhatsApp");
    expect(rows.reduce((s, r) => s + r.count, 0)).toBe(DEMO_LEADS.length);
    expect(Math.abs(rows.reduce((s, r) => s + r.sharePct, 0) - 100)).toBeLessThanOrEqual(3);
  });

  it("counts replied leads past the new stage", () => {
    expect(repliedCount(DEMO_LEADS)).toBe(
      DEMO_LEADS.filter((l) => !["new", "lost"].includes(l.status)).length,
    );
  });
});
