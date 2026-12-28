"use client";
import { useState } from "react";
import { TEMPLATES, renderTemplate } from "@/lib/leads";
import { waMeLink } from "@/lib/whatsapp";
import { useLeads } from "@/lib/useLeads";
import { Check, Clock, Copy, MessageCircle, Zap } from "lucide-react";
import { Avatar, PageHeader, SkeletonRows, StatusPill, cardCls, cleanName, inputCls, labelCls } from "@/components/ui";

const META: Record<string, { use: string; when: string }> = {
  "first-reply": { use: "After-hours enquiry", when: "Send within 5 minutes" },
  price: { use: "Price question", when: "Before quoting a number" },
  reminder: { use: "Appointment reminder", when: "Day before the visit" },
  "follow-up": { use: "No-reply nudge", when: "24–48h of silence" },
};

function Ticks() {
  return (
    <svg className="h-3.5 w-5 text-[#53bdeb]" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m1 6.5 3.5 3.5L11 3.5" /><path d="m8 10 1 1L15.5 4" opacity="0" /><path d="m9.5 10 1 1L17 4.5" />
    </svg>
  );
}

export default function TemplatesPage() {
  const { leads, loading } = useLeads();
  const [leadId, setLeadId] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyingId, setCopyingId] = useState<string | null>(null);
  const lead = leads.find((l) => l.id === leadId) ?? leads[0];

  const copy = async (id: string, text: string) => {
    setCopyingId(id);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch { setCopiedId(null); } finally { setCopyingId(null); }
  };

  return (
    <div>
      <PageHeader eyebrow="Reply faster" title="WhatsApp reply templates"
        sub="Pick a lead and every message is personalised with their name and treatment. Open in WhatsApp with the message prefilled, or copy it — the hour-long reply becomes ten seconds. Demo leads use fictional numbers." />

      <section className={`${cardCls} rise rise-1 mt-7 flex flex-wrap items-center gap-5 p-5`}>
        {lead && (
          <div className="flex items-center gap-3.5">
            <Avatar name={lead.name} size="lg" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">Personalising for</p>
              <p className="mt-0.5 font-bold tracking-tight">{cleanName(lead.name)} <span className="font-medium text-ink-500">· {lead.treatment}</span></p>
              <p className="mt-1"><StatusPill status={lead.status} /></p>
            </div>
          </div>
        )}
        <div className="w-full max-w-sm sm:ml-auto">
          <label htmlFor="template-lead" className={labelCls}>Choose a lead</label>
          <select id="template-lead" value={lead?.id ?? ""} onChange={(e) => setLeadId(e.target.value)} className={inputCls}>
            {leads.map((l) => <option key={l.id} value={l.id}>{cleanName(l.name)} — {l.treatment}</option>)}
          </select>
        </div>
        <p className="flex items-center gap-2 rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs font-medium leading-5 text-brand-700 ring-1 ring-inset ring-brand-100">
          <Zap className="h-4 w-4 shrink-0" /> Clinics that reply within 5 minutes book far more consults than those that reply next morning.
        </p>
      </section>

      {loading && <div className={`${cardCls} mt-4`}><SkeletonRows rows={4} label="Loading templates" /></div>}
      <section className="mt-4 grid gap-4 lg:grid-cols-2" aria-label="Templates">
        {TEMPLATES.map((t, i) => {
          const text = lead ? renderTemplate(t.body, lead) : t.body;
          const copied = copiedId === t.id;
          return (
            <article key={t.id} className={`${cardCls} spotlight rise rise-${Math.min(i + 1, 3)} flex flex-col overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-lift`}>
              <header className="flex items-start gap-3.5 px-5 pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100"><MessageCircle className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <h2 className="font-bold tracking-tight">{t.title}</h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-500">
                    <span className="font-semibold text-ink-700">{META[t.id]?.use}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{META[t.id]?.when}</span>
                  </p>
                </div>
                <span className="ml-auto rounded-full bg-lav-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-ink-500">{text.length} chars</span>
              </header>

              <div className="mx-5 mt-4 flex-1 rounded-2xl bg-[#ece5dd] p-4 [background-image:radial-gradient(rgb(49_46_129/0.055)_1px,transparent_1px)] [background-size:14px_14px]">
                <p className="mb-3 text-center"><span className="rounded-lg bg-white/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500 shadow-sm">Today</span></p>
                <div className="relative ml-auto max-w-[92%] rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2.5 shadow-[0_1px_1px_rgb(49_46_129/0.14)]">
                  <span aria-hidden="true" className="absolute -right-1.5 top-0 h-3 w-3 bg-[#d9fdd3] [clip-path:polygon(0_0,100%_0,0_100%)]" />
                  <p className="text-sm leading-6 text-[#111b21]">{text}</p>
                  <p className="mt-1 flex items-center justify-end gap-1 text-[11px] tabular-nums text-[#667781]">9:41 AM <Ticks /></p>
                </div>
              </div>

              <footer className="flex items-center gap-3 px-5 py-4">
                <button onClick={() => copy(t.id, text)} disabled={copyingId === t.id} aria-busy={copyingId === t.id} aria-live="polite"
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-card transition active:scale-[0.98] ${copied ? "bg-emerald-600 text-white" : "bg-[#4f46e5] text-white hover:bg-[#7c3aed]"}`}>
                  {copyingId === t.id ? <><span className="spinner" aria-hidden="true" /> Copying…</> : copied ? <><Check className="h-4 w-4" /> Copied — paste in WhatsApp</> : <><Copy className="h-4 w-4" /> Copy message</>}
                </button>
                {lead && (
                  <a href={waMeLink(lead.phone, text)} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-4 py-2.5 text-sm font-semibold text-[#06351b] shadow-card transition hover:bg-[#1eb856] active:scale-[0.98]">
                    <MessageCircle className="h-4 w-4" /> Open in WhatsApp
                  </a>
                )}
              </footer>
            </article>
          );
        })}
      </section>
    </div>
  );
}
