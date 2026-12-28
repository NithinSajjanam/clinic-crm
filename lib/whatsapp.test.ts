import { describe, expect, it, vi } from "vitest";
import {
  extractInboundMessages, isValidPhone, normalizePhone,
  sendWhatsAppText, waMeLink, whatsappConfig,
} from "./whatsapp";

describe("normalizePhone / isValidPhone", () => {
  it("strips formatting to digits with country code", () => {
    expect(normalizePhone("+91 90000 00001")).toBe("919000000001");
    expect(normalizePhone("+1 (415) 555-0132")).toBe("14155550132");
  });
  it("validates 10-15 digits", () => {
    expect(isValidPhone("+91 90000 00001")).toBe(true);
    expect(isValidPhone("12345")).toBe(false);
    expect(isValidPhone("not a phone")).toBe(false);
    expect(isValidPhone("+91 90000 00001 23456")).toBe(false);
  });
});

describe("waMeLink", () => {
  it("builds a click-to-chat link with URL-encoded message", () => {
    const link = waMeLink("+91 90000 00001", "Hi Asha, is morning or evening better? ₹500 & more");
    expect(link.startsWith("https://wa.me/919000000001?text=")).toBe(true);
    const text = decodeURIComponent(link.split("?text=")[1]);
    expect(text).toBe("Hi Asha, is morning or evening better? ₹500 & more");
    expect(link).not.toContain(" ");
    expect(link).not.toContain("& more");
  });
});

describe("whatsappConfig", () => {
  it("reports missing env vars honestly", () => {
    const cfg = whatsappConfig({});
    expect(cfg.configured).toBe(false);
    expect(cfg.missing).toEqual(["WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID"]);
  });
  it("is configured only when both vars are set", () => {
    expect(whatsappConfig({ WHATSAPP_TOKEN: "t" }).configured).toBe(false);
    const cfg = whatsappConfig({ WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_NUMBER_ID: "123" });
    expect(cfg.configured).toBe(true);
    expect(cfg.missing).toEqual([]);
  });
});

describe("sendWhatsAppText (Cloud API, mocked fetch)", () => {
  it("posts to the Graph API with bearer auth and returns message id", async () => {
    const fetchFn = vi.fn(async () => new Response(
      JSON.stringify({ messages: [{ id: "wamid.TEST" }] }), { status: 200 },
    )) as unknown as typeof fetch;
    const cfg = whatsappConfig({ WHATSAPP_TOKEN: "tok", WHATSAPP_PHONE_NUMBER_ID: "555" });
    const result = await sendWhatsAppText("+91 90000 00001", "Hello", cfg, fetchFn);
    expect(result).toEqual({ ok: true, messageId: "wamid.TEST" });
    const [url, init] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("https://graph.facebook.com/v21.0/555/messages");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(JSON.parse(init.body).to).toBe("919000000001");
  });
  it("surfaces Meta errors instead of faking success", async () => {
    const fetchFn = vi.fn(async () => new Response(
      JSON.stringify({ error: { message: "Invalid OAuth token" } }), { status: 401 },
    )) as unknown as typeof fetch;
    const cfg = whatsappConfig({ WHATSAPP_TOKEN: "bad", WHATSAPP_PHONE_NUMBER_ID: "555" });
    const result = await sendWhatsAppText("+919000000001", "Hello", cfg, fetchFn);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("Invalid OAuth token");
  });
});

describe("extractInboundMessages", () => {
  it("parses a Cloud API webhook payload", () => {
    const payload = {
      entry: [{ changes: [{ value: {
        contacts: [{ profile: { name: "Test User" }, wa_id: "919876543210" }],
        messages: [{ from: "919876543210", id: "wamid.1", text: { body: "Price for cleaning?" } }],
      } }] }],
    };
    expect(extractInboundMessages(payload)).toEqual([
      { from: "919876543210", name: "Test User", text: "Price for cleaning?", messageId: "wamid.1" },
    ]);
  });
  it("returns empty for status-only / malformed payloads", () => {
    expect(extractInboundMessages({ entry: [{ changes: [{ value: { statuses: [] } }] }] })).toEqual([]);
    expect(extractInboundMessages(null)).toEqual([]);
    expect(extractInboundMessages({})).toEqual([]);
  });
});
