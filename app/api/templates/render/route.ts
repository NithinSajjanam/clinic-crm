import { NextResponse } from "next/server";
import { CLINIC_NAME, TEMPLATES, renderTemplate } from "@/lib/leads";
import { getLead } from "@/lib/server/store";
import { isValidPhone, waMeLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

/**
 * POST { templateId } or { body }, plus { leadId } or { name, treatment, phone? }
 * Returns the personalised message and, when a phone is known, a wa.me link.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ errors: ["Request body must be a JSON object."] }, { status: 400 });

  let templateBody: string | null = null;
  if (typeof body.templateId === "string") {
    const t = TEMPLATES.find((x) => x.id === body.templateId);
    if (!t) return NextResponse.json({ error: `Template ${body.templateId} not found.` }, { status: 404 });
    templateBody = t.body;
  } else if (typeof body.body === "string" && body.body.trim()) {
    templateBody = body.body;
  } else {
    return NextResponse.json({ errors: ["Provide templateId or body."] }, { status: 400 });
  }

  let name = typeof body.name === "string" ? body.name.trim() : "";
  let treatment = typeof body.treatment === "string" ? body.treatment.trim() : "";
  let phone = typeof body.phone === "string" ? body.phone.trim() : "";
  if (typeof body.leadId === "string") {
    const lead = getLead(body.leadId);
    if (!lead) return NextResponse.json({ error: `Lead ${body.leadId} not found.` }, { status: 404 });
    name = lead.name; treatment = lead.treatment; phone = lead.phone;
  }
  if (!name || !treatment) {
    return NextResponse.json({ errors: ["Provide leadId, or both name and treatment."] }, { status: 400 });
  }

  const clinic = typeof body.clinic === "string" && body.clinic.trim() ? body.clinic.trim() : CLINIC_NAME;
  const message = renderTemplate(templateBody, { name, treatment }, clinic);
  return NextResponse.json({
    message,
    whatsappLink: phone && isValidPhone(phone) ? waMeLink(phone, message) : null,
  });
}
