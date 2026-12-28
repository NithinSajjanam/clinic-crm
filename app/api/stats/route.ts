import { NextResponse } from "next/server";
import { conversionRate, countByStatus, followUpsDue, pipelineValueInr } from "@/lib/leads";
import { listLeads } from "@/lib/server/store";
import type { LeadSource } from "@/lib/types";

export const dynamic = "force-dynamic";

export function GET() {
  const leads = listLeads();
  const bySource: Partial<Record<LeadSource, number>> = {};
  for (const l of leads) bySource[l.source] = (bySource[l.source] ?? 0) + 1;
  return NextResponse.json({
    total: leads.length,
    newLeads: leads.filter((l) => l.status === "new").length,
    conversionRate: conversionRate(leads),
    pipelineValueInr: pipelineValueInr(leads),
    byStatus: countByStatus(leads),
    bySource,
    followUpsDueNow: followUpsDue(leads, new Date(), 0).length,
    followUpsNext7Days: followUpsDue(leads, new Date(), 7).length,
  });
}
