"use client";
import Link from "next/link";
import { useState } from "react";
import { followUpsDue } from "@/lib/leads";
import type { Lead } from "@/lib/types";
import { useLeads } from "@/lib/useLeads";
import { AlarmClockPlus, Bell, Calendar, Check, Clock, MessageCircle } from "lucide-react";
import { Avatar, DueChip, EmptyState, PageHeader, SkeletonRows, StatusPill, cardCls, cleanName, fmtDay, inr, todayKey } from "@/components/ui";

export default function RemindersPage() {
  const { leads, loading, updateLead } = useLeads();
  const [snoozingId, setSnoozingId] = useState<string | null>(null);
  const today = new Date();
  const key = todayKey();
  const dueNow = followUpsDue(leads, today);
  const overdue = dueNow.filter((l) => (l.followUpAt ?? "") < key);
  const dueToday = dueNow.filter((l) => l.followUpAt === key);
  const upcoming = followUpsDue(leads, today, 7).filter((l) => !dueNow.some((d) => d.id === l.id));

  const snooze = (id: string) => {
    setSnoozingId(id);
    setTimeout(() => setSnoozingId(null), 600);
    const d = new Date();
    d.setDate(d.getDate() + 1);
    updateLead(id, { followUpAt: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` });
  };

  const groups: { title: string; hint: string; items: Lead[]; tone: "red" | "amber" | "brand"; empty: string }[] = [
    { title: "Overdue", hint: "Most likely to go cold — call or message these first", items: overdue, tone: "red", empty: "Nothing overdue. Every enquiry is on schedule." },
    { title: "Due today", hint: "Today's follow-up list for the front desk", items: dueToday, tone: "amber", empty: "Nothing due today." },
    { title: "Next 7 days", hint: "Coming up — plan slots before the week fills", items: upcoming, tone: "brand", empty: "Nothing scheduled this week." },
  ];
  const toneCls = {
    red: { dot: "bg-red-500 ring-red-100", badge: "bg-red-50 text-red-700 ring-red-200", rail: "border-red-200" },
    amber: { dot: "bg-amber-500 ring-amber-100", badge: "bg-amber-50 text-amber-800 ring-amber-200", rail: "border-amber-200" },
    brand: { dot: "bg-brand-600 ring-brand-100", badge: "bg-brand-50 text-brand-700 ring-brand-100", rail: "border-lav-200" },
  };

  return (
    <div>
      <PageHeader eyebrow="Stay on top of it" title="Follow-up reminders"
        sub="Overdue first — the leads most likely to book elsewhere. Converted and lost leads never appear here. Demo data." />

      {loading && <div className={`${cardCls} mt-7`}><SkeletonRows rows={4} label="Loading reminders" /></div>}
      <section className="mt-7 grid gap-4 sm:grid-cols-3" aria-label="Reminder summary">
        {[
          { icon: Bell, label: "Overdue", value: overdue.length, cls: "bg-red-50 text-red-600 ring-red-100" },
          { icon: Clock, label: "Due today", value: dueToday.length, cls: "bg-amber-50 text-amber-600 ring-amber-100" },
          { icon: Calendar, label: "Next 7 days", value: upcoming.length, cls: "bg-brand-50 text-brand-700 ring-brand-100" },
        ].map((s, i) => (
          <article key={s.label} className={`${cardCls} spotlight rise rise-${i + 1} flex items-center gap-4 p-5`}>
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-inset ${s.cls}`}><s.icon className="h-5 w-5" /></span>
            <span>
              <span className="block text-2xl font-bold leading-none tabular-nums tracking-tight">{s.value}</span>
              <span className="mt-1 block text-xs font-semibold uppercase tracking-wider text-ink-500">{s.label}</span>
            </span>
          </article>
        ))}
      </section>

      {groups.map((g) => (
        <section key={g.title} className="rise rise-2 mt-9" aria-label={g.title}>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
              <span className={`h-2.5 w-2.5 rounded-full ring-4 ${toneCls[g.tone].dot}`} aria-hidden="true" />
              {g.title}
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ring-1 ring-inset ${toneCls[g.tone].badge}`}>{g.items.length}</span>
            </h2>
            <p className="text-[13px] text-ink-500">{g.hint}</p>
          </div>

          {g.items.length === 0 ? (
            <div className={`${cardCls} mt-4 flex items-center gap-3.5 px-5 py-5`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100"><Check className="h-5 w-5" /></span>
              <p className="text-sm text-ink-700"><b>All clear.</b> <span className="text-ink-500">{g.empty}</span></p>
            </div>
          ) : (
            <ol className={`relative ml-[5px] mt-4 space-y-3 border-l-2 ${toneCls[g.tone].rail} pl-6`}>
              {g.items.map((l) => (
                <li key={l.id} className="relative">
                  <span className={`absolute -left-[31px] top-6 h-2.5 w-2.5 rounded-full ring-4 ${toneCls[g.tone].dot}`} aria-hidden="true" />
                  <article className={`${cardCls} spotlight flex flex-wrap items-center gap-4 p-4 transition duration-300 hover:-translate-y-px hover:shadow-lift sm:px-5`}>
                    <Avatar name={l.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{cleanName(l.name)} <span className="font-normal text-ink-400">· {l.source}</span></p>
                      <p className="truncate text-[13px] text-ink-500">{l.treatment} · est. {inr(l.valueInr)} · enquired {fmtDay(l.createdAt)}</p>
                    </div>
                    <span className="hidden md:block"><StatusPill status={l.status} /></span>
                    <span className="flex flex-col items-end gap-1">
                      <span className="text-[13px] font-semibold tabular-nums">{fmtDay(l.followUpAt)}</span>
                      <DueChip date={l.followUpAt} />
                    </span>
                    <span className="flex gap-2">
                      <Link href="/templates" className="btn btn-dark !px-3.5 !py-2 !text-[13px]">
                        <MessageCircle className="h-4 w-4" /> Reply
                      </Link>
                      <button onClick={() => snooze(l.id)} disabled={snoozingId === l.id} aria-busy={snoozingId === l.id} className="btn btn-ghost !px-3.5 !py-2 !text-[13px]">
                        {snoozingId === l.id ? <><span className="spinner !border-lav-300 !border-t-brand-700" aria-hidden="true" /> Snoozing…</> : <><AlarmClockPlus className="h-4 w-4" /> Snooze 1 day</>}
                      </button>
                    </span>
                  </article>
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
    </div>
  );
}
