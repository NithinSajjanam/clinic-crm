"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { STATUSES, countByStatus, filterLeads } from "@/lib/leads";
import type { Lead, LeadSource, LeadStatus } from "@/lib/types";
import { useLeads } from "@/lib/useLeads";
import { ChevronRight, MessageCircle, Phone, Plus, Search, Users } from "lucide-react";
import { Avatar, DueChip, EmptyState, PageHeader, SkeletonRows, SourceTag, StatusPill, cardCls, cleanName, fmtDay, inr, inputCls, labelCls } from "@/components/ui";

const SOURCES: LeadSource[] = ["WhatsApp", "Instagram", "Google", "Walk-in", "Referral", "Website"];

export default function LeadsPage() {
  const { leads, loading, addLead, updateLead } = useLeads();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<LeadStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", treatment: "", source: "WhatsApp" as LeadSource, valueInr: "" });
  const [justAdded, setJustAdded] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuery(q);
  }, []);

  const counts = countByStatus(leads);
  const visible = useMemo(() => filterLeads(leads, query, status), [leads, query, status]);
  const selected = leads.find((l) => l.id === selectedId) ?? null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.treatment.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const lead: Lead = {
      id: `lead-${Date.now()}`,
      name: form.name.trim(), phone: form.phone.trim() || "—",
      treatment: form.treatment.trim(), status: "new", source: form.source,
      createdAt: today, followUpAt: today, notes: "",
      valueInr: Number(form.valueInr) || 0,
    };
    setAdding(true);
    addLead(lead);
    setTimeout(() => setAdding(false), 600);
    setSelectedId(lead.id);
    setStatus("all"); setQuery("");
    setForm({ name: "", phone: "", treatment: "", source: "WhatsApp", valueInr: "" });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2600);
  };

  const chips: { value: LeadStatus | "all"; label: string; count: number }[] = [
    { value: "all", label: "All leads", count: leads.length },
    ...STATUSES.map((s) => ({ value: s.value as LeadStatus | "all", label: s.label, count: counts[s.value] })),
  ];

  return (
    <div>
      <PageHeader eyebrow="Pipeline" title="Leads"
        sub="Every enquiry from WhatsApp, Instagram, Google and walk-ins — one list, sorted by who needs you next. Demo data, saved in your browser."
        action={<a href="#add-lead" className="btn btn-dark !px-4 !py-2.5 !text-sm"><Plus className="h-4 w-4" /> Add lead</a>} />

      {/* Filter bar */}
      <div className="rise rise-1 mt-7 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input aria-label="Search leads" type="search" placeholder="Search name, treatment, phone, source…" value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-lav-300/70 bg-white py-2.5 pl-10 pr-4 text-sm shadow-card transition placeholder:text-ink-400 hover:border-lav-300 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/10" />
        </div>
        <p className="text-sm tabular-nums text-ink-500" aria-live="polite">Showing <b className="text-ink-900">{visible.length}</b> of {leads.length}</p>
        {justAdded && <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-100">Lead added — follow-up set for today</span>}
      </div>
      <div className="rise rise-1 mt-3.5 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {chips.map((c) => (
          <button key={c.value} onClick={() => setStatus(c.value)} aria-pressed={status === c.value}
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${status === c.value ? "bg-deep-900 text-white shadow-card" : "bg-white text-ink-700 ring-1 ring-inset ring-lav-200 hover:ring-lav-300"}`}>
            {c.label}
            <span className={`rounded-full px-1.5 text-[11px] font-bold tabular-nums ${status === c.value ? "bg-white/15 text-lilac-200" : "bg-lav-100 text-ink-500"}`}>{c.count}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid items-start gap-4 xl:grid-cols-3">
        {/* Table */}
        <div className={`${cardCls} rise rise-2 overflow-hidden xl:col-span-2`}>
          {loading ? <SkeletonRows rows={6} /> : (<div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-lav-200 bg-mist text-[11px] font-bold uppercase tracking-[0.1em] text-ink-500">
                  <th scope="col" className="px-4 py-3.5">Lead</th>
                  <th scope="col" className="px-3 py-3.5">Treatment</th>
                  <th scope="col" className="px-3 py-3.5">Status</th>
                  <th scope="col" className="px-3 py-3.5">Follow-up</th>
                  <th scope="col" className="w-8 px-2 py-3.5"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lav-100">
                {visible.map((l) => {
                  const active = selectedId === l.id;
                  return (
                    <tr key={l.id} onClick={() => setSelectedId(active ? null : l.id)} tabIndex={0}
                      onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(active ? null : l.id); }}
                      aria-selected={active}
                      className={`group cursor-pointer transition ${active ? "bg-brand-50/70 shadow-[inset_3px_0_0_#4f46e5]" : "hover:bg-mist"}`}>
                      <td className="px-4 py-3.5">
                        <span className="flex items-center gap-2.5">
                          <Avatar name={l.name} />
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink-900">{cleanName(l.name)}</span>
                            <span className="block whitespace-nowrap text-[11px] tabular-nums text-ink-400">{l.phone}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="block font-medium leading-snug text-ink-700">{l.treatment}</span>
                        <span className="mt-1 block"><SourceTag source={l.source} /></span>
                      </td>
                      <td className="px-3 py-3.5"><StatusPill status={l.status} /></td>
                      <td className="px-3 py-3.5">
                        <span className="flex flex-col items-start gap-1">
                          <span className="text-[13px] font-medium tabular-nums text-ink-700">{fmtDay(l.followUpAt)}{l.valueInr ? <span className="text-ink-400"> · {inr(l.valueInr)}</span> : null}</span>
                          <DueChip date={l.followUpAt} />
                        </span>
                      </td>
                      <td className="px-2 py-3.5"><ChevronRight className={`h-4 w-4 text-ink-400 transition group-hover:translate-x-0.5 group-hover:text-brand-700 ${active ? "rotate-90 text-brand-700" : ""}`} /></td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-14 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lav-100 text-ink-500"><Users className="h-6 w-6" /></span>
                    <p className="mt-3 font-semibold">No leads match that view</p>
                    <p className="mt-1 text-sm text-ink-500">Try a different search, or clear the status filter.</p>
                    <button onClick={() => { setQuery(""); setStatus("all"); }} className="mt-4 rounded-full border border-lav-300 bg-white px-4 py-2 text-sm font-medium transition hover:border-brand-600 hover:text-brand-700">Clear filters</button>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>)}
          <p className="border-t border-lav-100 bg-mist px-5 py-3 text-xs text-ink-500">Select a lead to update its stage and follow-up date. Changes save instantly in this browser.</p>
        </div>

        {/* Detail + add */}
        <div className="space-y-4">
          {selected ? (
            <article className={`grad-border rise overflow-hidden rounded-2xl shadow-lift`} aria-label={`Lead detail for ${cleanName(selected.name)}`}>
              <div className="bg-gradient-to-br from-[#312e81] via-[#4f46e5] to-[#7c3aed] px-5 py-5 text-white">
                <div className="flex items-center gap-3.5">
                  <Avatar name={selected.name} size="lg" />
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold tracking-tight">{cleanName(selected.name)}</h2>
                    <p className="text-[13px] leading-snug text-lilac-200/90">{selected.treatment} · via {selected.source}</p>
                  </div>
                  <span className="ml-auto shrink-0 rounded-xl bg-white/10 px-3 py-2 text-right ring-1 ring-inset ring-white/15">
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-white/50">Est. value</span>
                    <span className="whitespace-nowrap text-sm font-bold tabular-nums">{selected.valueInr ? inr(selected.valueInr) : "—"}</span>
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/templates" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-deep-950 transition hover:bg-lilac-200"><MessageCircle className="h-4 w-4" /> WhatsApp reply</Link>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[13px] font-medium text-white ring-1 ring-inset ring-white/15"><Phone className="h-4 w-4" /> {selected.phone}</span>
                </div>
              </div>

              <div className="px-5 py-5">
                <ol className="relative space-y-4 border-l border-lav-200 pl-5 text-sm" aria-label="Lead timeline">
                  <li className="relative">
                    <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-brand-50" aria-hidden="true" />
                    <p className="font-semibold">Enquiry received · {fmtDay(selected.createdAt)}</p>
                    <p className="text-[13px] text-ink-500">Came in through {selected.source} for {selected.treatment.toLowerCase()}.</p>
                  </li>
                  {selected.notes && (
                    <li className="relative">
                      <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-4 ring-amber-50" aria-hidden="true" />
                      <p className="font-semibold">Front-desk note</p>
                      <p className="text-[13px] leading-5 text-ink-500">{selected.notes}</p>
                    </li>
                  )}
                  <li className="relative">
                    <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-lav-300 ring-4 ring-lav-100" aria-hidden="true" />
                    <p className="font-semibold">Next follow-up · {fmtDay(selected.followUpAt)}</p>
                    <p className="mt-1"><DueChip date={selected.followUpAt} /></p>
                  </li>
                </ol>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="lead-status" className={labelCls}>Stage</label>
                    <select id="lead-status" value={selected.status}
                      onChange={(e) => updateLead(selected.id, { status: e.target.value as LeadStatus })} className={inputCls}>
                      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="lead-followup" className={labelCls}>Follow-up date</label>
                    <input id="lead-followup" type="date" value={selected.followUpAt ?? ""}
                      onChange={(e) => updateLead(selected.id, { followUpAt: e.target.value || null })} className={inputCls} />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-mist px-3.5 py-3 ring-1 ring-inset ring-lav-200/70">
                  <span className="text-xs font-medium text-ink-500">Current stage</span>
                  <StatusPill status={selected.status} />
                </div>
              </div>
            </article>
          ) : (
            <article className={`${cardCls} rise rise-2 px-5 py-8 text-center`}>
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100"><Users className="h-6 w-6" /></span>
              <h2 className="mt-3 font-bold tracking-tight">Select a lead</h2>
              <p className="mx-auto mt-1 max-w-[26ch] text-sm leading-6 text-ink-500">Pick any row to see its timeline, move its stage and set the next follow-up.</p>
            </article>
          )}

          <form id="add-lead" onSubmit={submit} className={`${cardCls} spotlight rise rise-3 scroll-mt-28 p-5`}>
            <h2 className="flex items-center gap-2 font-bold tracking-tight">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-deep-900 text-lilac-200"><Plus className="h-4 w-4" /></span>
              Add a lead
            </h2>
            <p className="mt-1.5 text-[13px] leading-5 text-ink-500">New enquiries start as “New” with a follow-up due today.</p>
            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="f-name" className={labelCls}>Patient name *</label>
                <input id="f-name" required placeholder="e.g. Ananya Sharma" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="f-phone" className={labelCls}>Phone</label>
                  <input id="f-phone" type="tel" placeholder="+91 …" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="f-source" className={labelCls}>Source</label>
                  <select id="f-source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value as LeadSource })} className={inputCls}>
                    {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="f-treatment" className={labelCls}>Treatment *</label>
                <input id="f-treatment" required placeholder="e.g. Dental cleaning" value={form.treatment} onChange={(e) => setForm({ ...form, treatment: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label htmlFor="f-value" className={labelCls}>Estimated value (₹)</label>
                <input id="f-value" type="number" min="0" inputMode="numeric" placeholder="Optional — helps pipeline value" value={form.valueInr} onChange={(e) => setForm({ ...form, valueInr: e.target.value })} className={inputCls} />
              </div>
              <button disabled={adding} aria-busy={adding} className="btn btn-dark w-full justify-center !py-3 !text-sm">{adding ? <><span className="spinner" aria-hidden="true" /> Adding lead…</> : "Add lead to pipeline"}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
