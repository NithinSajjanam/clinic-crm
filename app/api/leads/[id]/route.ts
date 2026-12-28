import { NextResponse } from "next/server";
import { getLead, updateLead } from "@/lib/server/store";
import { validateLeadPatch } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const lead = getLead(id);
  if (!lead) return NextResponse.json({ error: `Lead ${id} not found.` }, { status: 404 });
  return NextResponse.json({ lead });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!getLead(id)) return NextResponse.json({ error: `Lead ${id} not found.` }, { status: 404 });
  const body = await req.json().catch(() => null);
  const result = validateLeadPatch(body);
  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 400 });
  const lead = updateLead(id, result.value);
  return NextResponse.json({ lead });
}
