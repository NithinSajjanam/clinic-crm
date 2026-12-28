import { NextResponse } from "next/server";
import { createLead, listLeads } from "@/lib/server/store";
import { extractInboundMessages, normalizePhone } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

/**
 * Meta webhook verification handshake.
 * In Meta App Dashboard set the callback URL to
 * https://<your-domain>/api/whatsapp/webhook and the verify token to the
 * same value as WHATSAPP_WEBHOOK_VERIFY_TOKEN.
 */
export function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim();

  if (!expected) {
    return NextResponse.json(
      { error: "WHATSAPP_WEBHOOK_VERIFY_TOKEN is not set on this deployment." },
      { status: 501 },
    );
  }
  if (mode === "subscribe" && token === expected && challenge) {
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return NextResponse.json({ error: "Webhook verification failed." }, { status: 403 });
}

/**
 * Inbound message events. Each new sender becomes a lead (source: WhatsApp)
 * if no open lead with that phone exists. Always acks 200 so Meta does not
 * retry-storm; malformed payloads are counted, not crashed on.
 */
export async function POST(req: Request) {
  const payload = await req.json().catch(() => null);
  const inbound = extractInboundMessages(payload);
  let leadsCreated = 0;
  for (const msg of inbound) {
    const phoneKey = normalizePhone(msg.from);
    const exists = listLeads().some(
      (l) => normalizePhone(l.phone) === phoneKey && l.status !== "converted" && l.status !== "lost",
    );
    if (exists) continue;
    createLead({
      name: msg.name?.trim() || "WhatsApp enquiry",
      phone: `+${phoneKey}`,
      treatment: "General enquiry",
      status: "new",
      source: "WhatsApp",
      followUpAt: new Date().toISOString().slice(0, 10),
      notes: msg.text ? `Inbound WhatsApp: ${msg.text}` : "Inbound WhatsApp message.",
      valueInr: 0,
    });
    leadsCreated += 1;
  }
  return NextResponse.json({ received: true, messages: inbound.length, leadsCreated });
}
