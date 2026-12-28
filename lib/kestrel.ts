import type { Lead, LeadSource } from "./types";

/**
 * Pure derivations for the Kestrel-style clinic dashboard.
 * Design patterns adapted from Kestrel — Marketing Analytics Dashboard
 * by @codeandchill (https://21st.dev/@codeandchill/components/kestrel-marketing-dashboard),
 * a free 21st.dev piece. All values here are computed from real clinic
 * lead records — no marketing metrics, no invented series.
 */

export type LeadQuality = "priority" | "review" | "standard";

const STATUS_POINTS: Record<Lead["status"], number> = {
  new: 22, contacted: 38, appointment: 62, visited: 74, converted: 92, lost: 4,
};

/** 0–100 lead score from stage, estimated value and follow-up urgency. */
export function leadScore(lead: Lead, today = new Date()): number {
  let score = STATUS_POINTS[lead.status];
  if (lead.valueInr >= 30000) score += 10;
  else if (lead.valueInr >= 10000) score += 6;
  else if (lead.valueInr >= 4000) score += 3;
  if (lead.followUpAt && lead.status !== "converted" && lead.status !== "lost") {
    const due = lead.followUpAt;
    const todayKey = today.toISOString().slice(0, 10);
    if (due < todayKey) score += 8; // overdue needs action now
    else if (due === todayKey) score += 5;
  }
  return Math.max(0, Math.min(100, score));
}

export function leadQuality(score: number): LeadQuality {
  if (score >= 65) return "priority";
  if (score >= 35) return "review";
  return "standard";
}

export interface TrendPoint { day: string; enquiries: number; replied: number; booked: number }

/**
 * Daily trend buckets derived from lead records, anchored on the most
 * recent enquiry date so demo data always renders. "Replied" = leads
 * created that day who have moved past `new`; "booked" = appointment,
 * visited or converted. Labelled as derived/demo in the UI.
 */
export function buildTrendSeries(leads: Lead[], days: 7 | 30): TrendPoint[] {
  if (!leads.length) return [];
  const anchor = leads.map((l) => l.createdAt).sort().at(-1) as string;
  const end = new Date(anchor + "T00:00:00Z");
  const points: TrendPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCDate(d.getUTCDate() - i);
    const day = d.toISOString().slice(0, 10);
    const created = leads.filter((l) => l.createdAt === day);
    points.push({
      day,
      enquiries: created.length,
      replied: created.filter((l) => l.status !== "new" && l.status !== "lost").length,
      booked: created.filter((l) => ["appointment", "visited", "converted"].includes(l.status)).length,
    });
  }
  return points;
}

export interface SourceStat { source: LeadSource; count: number; sharePct: number; pipelineInr: number }

export function sourceBreakdown(leads: Lead[]): SourceStat[] {
  const sources: LeadSource[] = ["WhatsApp", "Google", "Instagram", "Referral", "Website", "Walk-in"];
  return sources
    .map((source) => {
      const rows = leads.filter((l) => l.source === source);
      return {
        source,
        count: rows.length,
        sharePct: leads.length ? Math.round((rows.length / leads.length) * 100) : 0,
        pipelineInr: rows.filter((l) => l.status !== "converted" && l.status !== "lost")
          .reduce((s, l) => s + l.valueInr, 0),
      };
    })
    .sort((a, b) => b.count - a.count);
}

/** Leads that have received a reply (moved past the `new` stage). */
export function repliedCount(leads: Lead[]): number {
  return leads.filter((l) => ["contacted", "appointment", "visited", "converted"].includes(l.status)).length;
}
