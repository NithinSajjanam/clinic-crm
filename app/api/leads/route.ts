import { NextResponse } from "next/server";
import { filterLeads } from "@/lib/leads";
import { createLead, listLeads } from "@/lib/server/store";
import type { LeadStatus } from "@/lib/types";
import { LEAD_STATUSES, validateNewLead } from "@/lib/validation";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") ?? "";
  const statusParam = url.searchParams.get("status") ?? "all";
  if (statusParam !== "all" && !LEAD_STATUSES.includes(statusParam as LeadStatus)) {
    return NextResponse.json(
      { error: `status must be "all" or one of: ${LEAD_STATUSES.join(", ")}.` },
      { status: 400 },
    );
  }
  const leads = filterLeads(listLeads(), q, statusParam as LeadStatus | "all");
  return NextResponse.json({ leads, count: leads.length });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const result = validateNewLead(body);
  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 400 });
  const lead = createLead(result.value);
  return NextResponse.json({ lead }, { status: 201 });
}
