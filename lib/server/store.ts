import { DEMO_LEADS } from "../leads";
import type { Lead } from "../types";
import type { NewLeadInput } from "../validation";

/**
 * Server-side lead store.
 *
 * Honest scope: this is an in-memory store seeded with labelled demo leads.
 * It is real backend state shared by every API route (create a lead via
 * POST /api/leads and GET /api/stats reflects it), but it resets when the
 * server restarts / redeploys, and on serverless each instance has its own
 * copy. For durable multi-user data, swap this module for Prisma + Neon
 * using prisma/schema.prisma (set DATABASE_URL) — route handlers only call
 * the functions below, so nothing else changes.
 */
interface Store { leads: Lead[]; seq: number }

const globalStore = globalThis as unknown as { __clinicCrmStore?: Store };

function store(): Store {
  if (!globalStore.__clinicCrmStore) {
    globalStore.__clinicCrmStore = {
      leads: DEMO_LEADS.map((l) => ({ ...l })),
      seq: 0,
    };
  }
  return globalStore.__clinicCrmStore;
}

export function listLeads(): Lead[] {
  return store().leads.map((l) => ({ ...l }));
}

export function getLead(id: string): Lead | null {
  const lead = store().leads.find((l) => l.id === id);
  return lead ? { ...lead } : null;
}

export function createLead(input: NewLeadInput): Lead {
  const s = store();
  s.seq += 1;
  const lead: Lead = {
    id: `lead-${Date.now().toString(36)}-${s.seq}`,
    ...input,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  s.leads = [lead, ...s.leads];
  return { ...lead };
}

export function updateLead(id: string, patch: Partial<Lead>): Lead | null {
  const s = store();
  const idx = s.leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  s.leads[idx] = { ...s.leads[idx], ...patch, id };
  return { ...s.leads[idx] };
}

/** Test helper: restore the labelled demo seed. */
export function resetStore(): void {
  globalStore.__clinicCrmStore = { leads: DEMO_LEADS.map((l) => ({ ...l })), seq: 0 };
}
