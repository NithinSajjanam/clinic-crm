/** WhatsApp helpers: wa.me deep links (works today, no API key) and
 *  WhatsApp Business Cloud API config detection (needs Meta credentials). */

/** Digits only, with country code. "+91 90000 00001" -> "919000000001" */
export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function isValidPhone(phone: string): boolean {
  const digits = normalizePhone(phone);
  return digits.length >= 10 && digits.length <= 15;
}

/** Click-to-chat link with the message prefilled. Opens WhatsApp; user taps send. */
export function waMeLink(phone: string, message: string): string {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}

export interface WhatsAppConfig {
  configured: boolean;
  missing: string[];
  token?: string;
  phoneNumberId?: string;
  webhookVerifyToken?: string;
}

export function whatsappConfig(env: Record<string, string | undefined> = process.env): WhatsAppConfig {
  const token = env.WHATSAPP_TOKEN?.trim() || undefined;
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID?.trim() || undefined;
  const webhookVerifyToken = env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim() || undefined;
  const missing: string[] = [];
  if (!token) missing.push("WHATSAPP_TOKEN");
  if (!phoneNumberId) missing.push("WHATSAPP_PHONE_NUMBER_ID");
  return { configured: missing.length === 0, missing, token, phoneNumberId, webhookVerifyToken };
}

/**
 * Send a text via the WhatsApp Business Cloud API (Meta Graph API).
 * Only called when WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID are set.
 * Note: outside the 24h customer-service window Meta requires an approved
 * template message instead of free-form text.
 */
export async function sendWhatsAppText(
  to: string,
  message: string,
  cfg: WhatsAppConfig,
  fetchFn: typeof fetch = fetch,
): Promise<{ ok: true; messageId: string | null } | { ok: false; status: number; error: string }> {
  const res = await fetchFn(
    `https://graph.facebook.com/v21.0/${cfg.phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: normalizePhone(to),
        type: "text",
        text: { preview_url: false, body: message },
      }),
    },
  );
  const data = (await res.json().catch(() => ({}))) as {
    messages?: { id?: string }[];
    error?: { message?: string };
  };
  if (!res.ok) {
    return { ok: false, status: res.status, error: data.error?.message ?? `WhatsApp API error (${res.status})` };
  }
  return { ok: true, messageId: data.messages?.[0]?.id ?? null };
}

export interface InboundWhatsAppMessage {
  from: string;
  name: string | null;
  text: string | null;
  messageId: string | null;
}

/** Extract inbound messages from a Cloud API webhook payload. */
export function extractInboundMessages(payload: unknown): InboundWhatsAppMessage[] {
  const out: InboundWhatsAppMessage[] = [];
  const entries = (payload as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries) {
    const changes = (entry as { changes?: unknown[] })?.changes ?? [];
    for (const change of changes) {
      const value = (change as { value?: Record<string, unknown> })?.value ?? {};
      const contacts = (value.contacts as { profile?: { name?: string }; wa_id?: string }[]) ?? [];
      const messages = (value.messages as Record<string, unknown>[]) ?? [];
      for (const m of messages) {
        const from = String(m.from ?? "");
        if (!from) continue;
        const contact = contacts.find((c) => c.wa_id === from);
        out.push({
          from,
          name: contact?.profile?.name ?? null,
          text: (m.text as { body?: string })?.body ?? null,
          messageId: (m.id as string) ?? null,
        });
      }
    }
  }
  return out;
}
