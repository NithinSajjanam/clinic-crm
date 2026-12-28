import { NextResponse } from "next/server";
import { TEMPLATES, renderTemplate } from "@/lib/leads";
import { getLead } from "@/lib/server/store";
import { isValidPhone, sendWhatsAppText, waMeLink, whatsappConfig } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

/**
 * POST { leadId, templateId } or { to, message }
 * With WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID set, sends via the WhatsApp
 * Business Cloud API. Without them, returns 501 not-configured plus a wa.me
 * click-to-chat fallback link — it never pretends a message was sent.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ errors: ["Request body must be a JSON object."] }, { status: 400 });

  let to = typeof body.to === "string" ? body.to.trim() : "";
  let message = typeof body.message === "string" ? body.message.trim() : "";

  if (typeof body.leadId === "string") {
    const lead = getLead(body.leadId);
    if (!lead) return NextResponse.json({ error: `Lead ${body.leadId} not found.` }, { status: 404 });
    to = lead.phone;
    if (!message && typeof body.templateId === "string") {
      const t = TEMPLATES.find((x) => x.id === body.templateId);
      if (!t) return NextResponse.json({ error: `Template ${body.templateId} not found.` }, { status: 404 });
      message = renderTemplate(t.body, lead);
    }
  }

  const errors: string[] = [];
  if (!to) errors.push("Provide to (phone with country code) or leadId.");
  else if (!isValidPhone(to)) errors.push("to must be 10-15 digits including country code.");
  if (!message) errors.push("Provide message, or leadId + templateId.");
  if (errors.length) return NextResponse.json({ errors }, { status: 400 });

  const cfg = whatsappConfig();
  if (!cfg.configured) {
    return NextResponse.json(
      {
        sent: false,
        configured: false,
        missing: cfg.missing,
        error: "WhatsApp Business API is not configured on this deployment. Set WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID (see README) to send from the server, or use the wa.me fallback link.",
        whatsappLink: waMeLink(to, message),
      },
      { status: 501 },
    );
  }

  try {
    const result = await sendWhatsAppText(to, message, cfg);
    if (!result.ok) {
      return NextResponse.json({ sent: false, configured: true, error: result.error }, { status: 502 });
    }
    return NextResponse.json({ sent: true, configured: true, messageId: result.messageId });
  } catch (err) {
    return NextResponse.json(
      { sent: false, configured: true, error: err instanceof Error ? err.message : "WhatsApp API request failed." },
      { status: 502 },
    );
  }
}
