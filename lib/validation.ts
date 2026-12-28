import type { Lead, LeadSource, LeadStatus } from "./types";
import { isValidPhone } from "./whatsapp";

export const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "appointment", "visited", "converted", "lost"];
export const LEAD_SOURCES: LeadSource[] = ["WhatsApp", "Instagram", "Google", "Walk-in", "Referral", "Website"];

export type Validation<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface NewLeadInput {
  name: string;
  phone: string;
  treatment: string;
  status: LeadStatus;
  source: LeadSource;
  followUpAt: string | null;
  notes: string;
  valueInr: number;
}

export function validateNewLead(body: unknown): Validation<NewLeadInput> {
  if (!isRecord(body)) return { ok: false, errors: ["Request body must be a JSON object."] };
  const errors: string[] = [];
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const treatment = typeof body.treatment === "string" ? body.treatment.trim() : "";
  if (!name) errors.push("name is required.");
  if (!phone) errors.push("phone is required.");
  else if (!isValidPhone(phone)) errors.push("phone must be 10-15 digits including country code.");
  if (!treatment) errors.push("treatment is required.");

  const status = body.status === undefined ? "new" : body.status;
  if (!LEAD_STATUSES.includes(status as LeadStatus)) errors.push(`status must be one of: ${LEAD_STATUSES.join(", ")}.`);
  const source = body.source === undefined ? "WhatsApp" : body.source;
  if (!LEAD_SOURCES.includes(source as LeadSource)) errors.push(`source must be one of: ${LEAD_SOURCES.join(", ")}.`);

  let followUpAt: string | null = null;
  if (body.followUpAt !== undefined && body.followUpAt !== null && body.followUpAt !== "") {
    if (typeof body.followUpAt !== "string" || !DATE_RE.test(body.followUpAt)) errors.push("followUpAt must be YYYY-MM-DD or null.");
    else followUpAt = body.followUpAt;
  }

  let valueInr = 0;
  if (body.valueInr !== undefined) {
    if (typeof body.valueInr !== "number" || !Number.isFinite(body.valueInr) || body.valueInr < 0)
      errors.push("valueInr must be a non-negative number.");
    else valueInr = Math.round(body.valueInr);
  }

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name, phone, treatment,
      status: status as LeadStatus, source: source as LeadSource,
      followUpAt,
      notes: typeof body.notes === "string" ? body.notes.trim() : "",
      valueInr,
    },
  };
}

export function validateLeadPatch(body: unknown): Validation<Partial<Lead>> {
  if (!isRecord(body)) return { ok: false, errors: ["Request body must be a JSON object."] };
  const errors: string[] = [];
  const patch: Partial<Lead> = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) errors.push("name must be a non-empty string.");
    else patch.name = body.name.trim();
  }
  if (body.phone !== undefined) {
    if (typeof body.phone !== "string" || !isValidPhone(body.phone)) errors.push("phone must be 10-15 digits including country code.");
    else patch.phone = body.phone.trim();
  }
  if (body.treatment !== undefined) {
    if (typeof body.treatment !== "string" || !body.treatment.trim()) errors.push("treatment must be a non-empty string.");
    else patch.treatment = body.treatment.trim();
  }
  if (body.status !== undefined) {
    if (!LEAD_STATUSES.includes(body.status as LeadStatus)) errors.push(`status must be one of: ${LEAD_STATUSES.join(", ")}.`);
    else patch.status = body.status as LeadStatus;
  }
  if (body.source !== undefined) {
    if (!LEAD_SOURCES.includes(body.source as LeadSource)) errors.push(`source must be one of: ${LEAD_SOURCES.join(", ")}.`);
    else patch.source = body.source as LeadSource;
  }
  if (body.followUpAt !== undefined) {
    if (body.followUpAt === null || body.followUpAt === "") patch.followUpAt = null;
    else if (typeof body.followUpAt !== "string" || !DATE_RE.test(body.followUpAt)) errors.push("followUpAt must be YYYY-MM-DD or null.");
    else patch.followUpAt = body.followUpAt;
  }
  if (body.notes !== undefined) {
    if (typeof body.notes !== "string") errors.push("notes must be a string.");
    else patch.notes = body.notes;
  }
  if (body.valueInr !== undefined) {
    if (typeof body.valueInr !== "number" || !Number.isFinite(body.valueInr) || body.valueInr < 0)
      errors.push("valueInr must be a non-negative number.");
    else patch.valueInr = Math.round(body.valueInr);
  }
  if (!errors.length && Object.keys(patch).length === 0)
    errors.push("No updatable fields provided (name, phone, treatment, status, source, followUpAt, notes, valueInr).");
  return errors.length ? { ok: false, errors } : { ok: true, value: patch };
}
