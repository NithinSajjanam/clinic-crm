import type { Lead, LeadStatus, MessageTemplate } from "./types";

export const STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "appointment", label: "Appointment booked" },
  { value: "visited", label: "Visited" },
  { value: "converted", label: "Converted" },
  { value: "lost", label: "Lost" },
];

export const CLINIC_NAME = "Demo Clinic";

/**
 * Seed data. Every record here is fictional demo data so the app can be
 * explored with no database and no real patient information.
 */
export const DEMO_LEADS: Lead[] = [
  { id: "demo-1", name: "Asha (demo)", phone: "+91 90000 00001", treatment: "Dental cleaning", status: "new", source: "WhatsApp", createdAt: "2026-12-28", followUpAt: "2026-12-29", notes: "Asked for price at 2 AM.", valueInr: 1500 },
  { id: "demo-2", name: "Ravi (demo)", phone: "+91 90000 00002", treatment: "Hair transplant consult", status: "contacted", source: "Instagram", createdAt: "2026-12-27", followUpAt: "2026-12-29", notes: "Sent before/after photos.", valueInr: 45000 },
  { id: "demo-3", name: "Meena (demo)", phone: "+91 90000 00003", treatment: "Skin facial", status: "appointment", source: "Google", createdAt: "2026-12-26", followUpAt: "2026-12-30", notes: "Appointment confirmed.", valueInr: 3000 },
  { id: "demo-4", name: "Kiran (demo)", phone: "+91 90000 00004", treatment: "Laser hair removal", status: "visited", source: "Referral", createdAt: "2026-12-24", followUpAt: "2026-12-31", notes: "Comparing package prices.", valueInr: 18000 },
  { id: "demo-5", name: "Divya (demo)", phone: "+91 90000 00005", treatment: "Braces consult", status: "converted", source: "WhatsApp", createdAt: "2026-12-22", followUpAt: null, notes: "Started treatment.", valueInr: 32000 },
  { id: "demo-6", name: "Arun (demo)", phone: "+91 90000 00006", treatment: "Dental implant", status: "new", source: "Website", createdAt: "2026-12-28", followUpAt: "2026-12-28", notes: "Website form, no reply yet.", valueInr: 28000 },
  { id: "demo-7", name: "Sana (demo)", phone: "+91 90000 00007", treatment: "PRP therapy", status: "contacted", source: "Instagram", createdAt: "2026-12-25", followUpAt: "2026-12-27", notes: "Follow-up overdue in demo data.", valueInr: 12000 },
  { id: "demo-8", name: "Vikram (demo)", phone: "+91 90000 00008", treatment: "Teeth whitening", status: "lost", source: "Walk-in", createdAt: "2026-12-20", followUpAt: null, notes: "Chose another clinic.", valueInr: 8000 },
  { id: "demo-9", name: "Priya (demo)", phone: "+91 90000 00009", treatment: "HydraFacial", status: "appointment", source: "WhatsApp", createdAt: "2026-12-27", followUpAt: "2026-12-29", notes: "Weekend slot preferred.", valueInr: 4500 },
  { id: "demo-10", name: "Rahul (demo)", phone: "+91 90000 00010", treatment: "Root canal", status: "visited", source: "Google", createdAt: "2026-12-23", followUpAt: "2026-12-30", notes: "Second sitting pending.", valueInr: 9000 },
];

export const TEMPLATES: MessageTemplate[] = [
  { id: "first-reply", title: "First reply (after-hours lead)", body: "Hi {name}, thanks for messaging {clinic}. We received your enquiry about {treatment}. Our team will confirm a slot shortly — is morning or evening better for you?" },
  { id: "price", title: "Price enquiry", body: "Hi {name}, {treatment} at {clinic} starts after a quick consultation so we quote the exact price for your case. Shall I book a free consult?" },
  { id: "reminder", title: "Appointment reminder", body: "Hi {name}, a gentle reminder from {clinic} about your {treatment} appointment. Please reply YES to confirm or tell us a better time." },
  { id: "follow-up", title: "No-reply follow-up", body: "Hi {name}, just checking in from {clinic} about {treatment}. Slots this week are filling — want me to hold one for you?" },
];

/** Case-insensitive search across name/treatment/phone, plus optional status filter. */
export function filterLeads(leads: Lead[], query: string, status: LeadStatus | "all"): Lead[] {
  const q = query.trim().toLowerCase();
  return leads.filter((lead) => {
    if (status !== "all" && lead.status !== status) return false;
    if (!q) return true;
    return [lead.name, lead.treatment, lead.phone, lead.source]
      .some((field) => field.toLowerCase().includes(q));
  });
}

export function countByStatus(leads: Lead[]): Record<LeadStatus, number> {
  const counts: Record<LeadStatus, number> = {
    new: 0, contacted: 0, appointment: 0, visited: 0, converted: 0, lost: 0,
  };
  for (const lead of leads) counts[lead.status] += 1;
  return counts;
}

/** Converted share of all leads, as a percentage rounded to 1 decimal. 0 for an empty list. */
export function conversionRate(leads: Lead[]): number {
  if (leads.length === 0) return 0;
  const converted = leads.filter((l) => l.status === "converted").length;
  return Math.round((converted / leads.length) * 1000) / 10;
}

/** Total estimated value of leads still in the pipeline (not converted, not lost). */
export function pipelineValueInr(leads: Lead[]): number {
  return leads
    .filter((l) => l.status !== "converted" && l.status !== "lost")
    .reduce((sum, l) => sum + l.valueInr, 0);
}

/**
 * Leads whose follow-up is due on or before `now + withinDays`,
 * excluding converted/lost leads. Sorted by follow-up date, oldest first,
 * so overdue follow-ups surface at the top.
 */
export function followUpsDue(leads: Lead[], now: Date, withinDays = 0): Lead[] {
  const limit = new Date(now);
  limit.setDate(limit.getDate() + withinDays);
  const limitKey = limit.toISOString().slice(0, 10);
  return leads
    .filter((l) => l.followUpAt !== null && l.status !== "converted" && l.status !== "lost")
    .filter((l) => (l.followUpAt as string) <= limitKey)
    .sort((a, b) => (a.followUpAt as string).localeCompare(b.followUpAt as string));
}

/** Replace {name}, {treatment} and {clinic} placeholders. Unknown placeholders are left as-is. */
export function renderTemplate(template: string, lead: Pick<Lead, "name" | "treatment">, clinic = CLINIC_NAME): string {
  return template
    .replaceAll("{name}", lead.name.replace(/\s*\(demo\)\s*/i, ""))
    .replaceAll("{treatment}", lead.treatment)
    .replaceAll("{clinic}", clinic);
}
