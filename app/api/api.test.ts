import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetStore } from "@/lib/server/store";
import { GET as health } from "./health/route";
import { GET as listLeadsRoute, POST as createLeadRoute } from "./leads/route";
import { GET as getLeadRoute, PATCH as patchLeadRoute } from "./leads/[id]/route";
import { GET as templatesRoute } from "./templates/route";
import { POST as renderRoute } from "./templates/render/route";
import { GET as remindersRoute } from "./reminders/route";
import { GET as statsRoute } from "./stats/route";
import { POST as whatsappSendRoute } from "./whatsapp/send/route";
import { GET as webhookGet, POST as webhookPost } from "./whatsapp/webhook/route";

const req = (url: string, body?: unknown) =>
  new Request(url, body === undefined ? undefined : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  resetStore();
  delete process.env.WHATSAPP_TOKEN;
  delete process.env.WHATSAPP_PHONE_NUMBER_ID;
  delete process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
});
afterEach(() => vi.unstubAllGlobals());

describe("GET /api/health", () => {
  it("reports ok, seeded leads and honest WhatsApp status", async () => {
    const res = health();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.leads).toBe(10);
    expect(data.whatsapp.configured).toBe(false);
    expect(data.whatsapp.missing).toContain("WHATSAPP_TOKEN");
  });
});

describe("leads CRUD", () => {
  it("lists seeded leads and filters by status/search", async () => {
    const all = await (await listLeadsRoute(req("http://x/api/leads"))).json();
    expect(all.count).toBe(10);
    const fresh = await (await listLeadsRoute(req("http://x/api/leads?status=new"))).json();
    expect(fresh.count).toBe(2);
    const search = await (await listLeadsRoute(req("http://x/api/leads?q=dental"))).json();
    expect(search.count).toBe(2);
  });
  it("rejects an invalid status filter with 400", async () => {
    const res = listLeadsRoute(req("http://x/api/leads?status=bogus"));
    expect(res.status).toBe(400);
  });
  it("creates a lead (201) and it appears in list + stats", async () => {
    const res = await createLeadRoute(req("http://x/api/leads", {
      name: "New Patient", phone: "+91 98765 43210", treatment: "Dental cleaning", valueInr: 2000,
    }));
    expect(res.status).toBe(201);
    const { lead } = await res.json();
    expect(lead.id).toBeTruthy();
    expect(lead.status).toBe("new");
    const stats = await (await statsRoute()).json();
    expect(stats.total).toBe(11);
    expect(stats.newLeads).toBe(3);
  });
  it("rejects invalid create payloads with 400 + errors", async () => {
    const res = await createLeadRoute(req("http://x/api/leads", { name: "Only Name" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.errors.length).toBeGreaterThan(0);
    const badJson = await createLeadRoute(new Request("http://x/api/leads", { method: "POST", body: "nope" }));
    expect(badJson.status).toBe(400);
  });
  it("gets one lead and 404s for unknown id", async () => {
    const ok = await getLeadRoute(req("http://x"), ctx("demo-1"));
    expect(ok.status).toBe(200);
    expect((await ok.json()).lead.name).toContain("Asha");
    const missing = await getLeadRoute(req("http://x"), ctx("nope"));
    expect(missing.status).toBe(404);
  });
  it("patches status/follow-up, validates, and 404s", async () => {
    const res = await patchLeadRoute(req("http://x", { status: "appointment", followUpAt: "2026-12-30" }), ctx("demo-1"));
    expect(res.status).toBe(200);
    expect((await res.json()).lead.status).toBe("appointment");
    const bad = await patchLeadRoute(req("http://x", { status: "bogus" }), ctx("demo-1"));
    expect(bad.status).toBe(400);
    const missing = await patchLeadRoute(req("http://x", { status: "lost" }), ctx("nope"));
    expect(missing.status).toBe(404);
  });
});

describe("templates", () => {
  it("lists 4 templates", async () => {
    const data = await (await templatesRoute()).json();
    expect(data.count).toBe(4);
  });
  it("renders a template for a lead with a wa.me link", async () => {
    const res = await renderRoute(req("http://x", { templateId: "first-reply", leadId: "demo-1" }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.message).toContain("Hi Asha,");
    expect(data.message).toContain("Dental cleaning");
    expect(data.whatsappLink).toContain("https://wa.me/919000000001?text=");
    expect(decodeURIComponent(data.whatsappLink.split("?text=")[1])).toBe(data.message);
  });
  it("renders from raw name/treatment and errors properly", async () => {
    const ok = await renderRoute(req("http://x", { body: "Hi {name}", name: "Zoya", treatment: "Facial" }));
    expect((await ok.json()).message).toBe("Hi Zoya");
    expect((await renderRoute(req("http://x", { templateId: "nope", leadId: "demo-1" }))).status).toBe(404);
    expect((await renderRoute(req("http://x", { templateId: "price" }))).status).toBe(400);
    expect((await renderRoute(req("http://x", {}))).status).toBe(400);
  });
});

describe("reminders + stats", () => {
  it("returns overdue/due-today for a fixed date", async () => {
    const res = remindersRoute(req("http://x/api/reminders?now=2026-12-29"));
    const data = await res.json();
    expect(data.count).toBe(5);
    expect(data.overdue).toBe(2);
    expect(data.dueToday).toBe(3);
  });
  it("looks ahead 7 days and validates params", async () => {
    const data = await (await remindersRoute(req("http://x/api/reminders?now=2026-12-29&withinDays=7"))).json();
    expect(data.count).toBe(8);
    expect(remindersRoute(req("http://x/api/reminders?withinDays=-1")).status).toBe(400);
    expect(remindersRoute(req("http://x/api/reminders?now=29-12-2026")).status).toBe(400);
  });
  it("stats aggregate the seeded pipeline", async () => {
    const data = await (await statsRoute()).json();
    expect(data.total).toBe(10);
    expect(data.conversionRate).toBe(10);
    expect(data.byStatus).toEqual({ new: 2, contacted: 2, appointment: 2, visited: 2, converted: 1, lost: 1 });
    expect(data.pipelineValueInr).toBeGreaterThan(0);
    expect(data.bySource.WhatsApp).toBe(3);
  });
});

describe("POST /api/whatsapp/send", () => {
  it("returns 501 not-configured with wa.me fallback, never fakes a send", async () => {
    const res = await whatsappSendRoute(req("http://x", { leadId: "demo-1", templateId: "first-reply" }));
    expect(res.status).toBe(501);
    const data = await res.json();
    expect(data.sent).toBe(false);
    expect(data.configured).toBe(false);
    expect(data.missing).toEqual(["WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID"]);
    expect(data.whatsappLink).toContain("https://wa.me/919000000001?text=");
  });
  it("validates input before checking config", async () => {
    expect((await whatsappSendRoute(req("http://x", {}))).status).toBe(400);
    expect((await whatsappSendRoute(req("http://x", { to: "123", message: "hi" }))).status).toBe(400);
    expect((await whatsappSendRoute(req("http://x", { leadId: "nope", templateId: "price" }))).status).toBe(404);
  });
  it("sends via Cloud API when configured (fetch mocked)", async () => {
    process.env.WHATSAPP_TOKEN = "tok";
    process.env.WHATSAPP_PHONE_NUMBER_ID = "555";
    vi.stubGlobal("fetch", vi.fn(async () => new Response(
      JSON.stringify({ messages: [{ id: "wamid.OK" }] }), { status: 200 },
    )));
    const res = await whatsappSendRoute(req("http://x", { to: "+91 98765 43210", message: "Hello" }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.sent).toBe(true);
    expect(data.messageId).toBe("wamid.OK");
  });
  it("returns 502 when Meta rejects", async () => {
    process.env.WHATSAPP_TOKEN = "bad";
    process.env.WHATSAPP_PHONE_NUMBER_ID = "555";
    vi.stubGlobal("fetch", vi.fn(async () => new Response(
      JSON.stringify({ error: { message: "bad token" } }), { status: 401 },
    )));
    const res = await whatsappSendRoute(req("http://x", { to: "+919876543210", message: "Hello" }));
    expect(res.status).toBe(502);
    expect((await res.json()).sent).toBe(false);
  });
});

describe("WhatsApp webhook", () => {
  it("501s when verify token env is not set", async () => {
    const res = webhookGet(req("http://x/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=x&hub.challenge=123"));
    expect(res.status).toBe(501);
  });
  it("echoes hub.challenge on correct verify token, 403 on wrong", async () => {
    process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN = "secret-token";
    const ok = webhookGet(req("http://x/?hub.mode=subscribe&hub.verify_token=secret-token&hub.challenge=CH42"));
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe("CH42");
    const bad = webhookGet(req("http://x/?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=CH42"));
    expect(bad.status).toBe(403);
  });
  it("creates a lead from an inbound message, dedupes repeat sender", async () => {
    const payload = {
      entry: [{ changes: [{ value: {
        contacts: [{ profile: { name: "Inbound User" }, wa_id: "919876500000" }],
        messages: [{ from: "919876500000", id: "wamid.9", text: { body: "Hair PRP price?" } }],
      } }] }],
    };
    const first = await (await webhookPost(req("http://x", payload))).json();
    expect(first).toEqual({ received: true, messages: 1, leadsCreated: 1 });
    const second = await (await webhookPost(req("http://x", payload))).json();
    expect(second.leadsCreated).toBe(0);
    const stats = await (await statsRoute()).json();
    expect(stats.total).toBe(11);
  });
  it("acks malformed payloads with 200 and zero messages", async () => {
    const res = await webhookPost(new Request("http://x", { method: "POST", body: "not json" }));
    expect(res.status).toBe(200);
    expect((await res.json()).messages).toBe(0);
  });
});
