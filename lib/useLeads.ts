"use client";
import { useEffect, useState } from "react";
import { DEMO_LEADS } from "./leads";
import type { Lead } from "./types";

const STORAGE_KEY = "clinic-lead-crm:leads:v1";

/**
 * Leads data hook. Primary source is the backend API (/api/leads) so the
 * dashboard, reminders and stats share one server-side store. If the API is
 * unreachable it falls back to localStorage, then the labelled demo seed —
 * the UI never breaks. Writes are optimistic and synced to the API.
 */
export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>(DEMO_LEADS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/leads", { cache: "no-store" });
        if (!res.ok) throw new Error("API " + res.status);
        const data = (await res.json()) as { leads: Lead[] };
        if (!cancelled && Array.isArray(data.leads) && data.leads.length) setLeads(data.leads);
        if (!cancelled) setLoading(false);
        return;
      } catch { /* fall through to localStorage/demo */ }
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (!cancelled && saved) setLeads(JSON.parse(saved) as Lead[]);
      } catch { /* keep demo seed */ }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(leads)); } catch { /* in-memory only */ }
  }, [leads]);

  const addLead = (lead: Lead) => {
    setLeads((prev) => [lead, ...prev]);
    void (async () => {
      try {
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(lead),
        });
        if (res.ok) {
          const data = (await res.json()) as { lead: Lead };
          setLeads((prev) => prev.map((l) => (l.id === lead.id ? data.lead : l)));
        }
      } catch { /* offline: local copy remains */ }
    })();
  };

  const updateLead = (id: string, patch: Partial<Lead>) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    void fetch("/api/leads/" + encodeURIComponent(id), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }).catch(() => { /* offline: local copy remains */ });
  };

  const resetDemo = () => setLeads(DEMO_LEADS);
  return { leads, loading, addLead, updateLead, resetDemo };
}
