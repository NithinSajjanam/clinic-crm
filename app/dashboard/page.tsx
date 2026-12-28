"use client";
import Link from "next/link";
import { STATUSES, countByStatus } from "@/lib/leads";
import { useLeads } from "@/lib/useLeads";
import KestrelClinicDashboard from "@/components/ui/kestrel-clinic-dashboard";
import { Avatar, PageHeader, STATUS_META, SkeletonRows, cardCls, cleanName, inr } from "@/components/ui";

export default function DashboardPage() {
  const { leads, loading, resetDemo } = useLeads();
  const counts = countByStatus(leads);
  return (
    <div>
      <PageHeader eyebrow="Overview" title="Good evening, front desk"
        sub="Here's where every enquiry stands — who replied, who booked, and who needs a nudge before they go cold." />
      <div className="mt-7">
        {loading ? <div className={`${cardCls}`}><SkeletonRows rows={5} label="Loading dashboard" /></div> : <KestrelClinicDashboard leads={leads} resetDemo={resetDemo} />}
      </div>

      {/* Pipeline board below the Kestrel overview */}
      <section className={`${cardCls} rise rise-2 mt-4 p-6`} aria-label="Pipeline board">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="text-[15px] font-bold tracking-tight">Pipeline board</h2>
          <p className="mt-0.5 text-xs text-ink-500">Every stage at a glance · click a lead to open the pipeline</p></div>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 ring-1 ring-inset ring-brand-100">{leads.length} demo leads</span>
        </div>
        <div className="mt-5 grid gap-3 overflow-x-auto pb-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {STATUSES.map((st) => (
            <div key={st.value} className="min-w-[180px] rounded-2xl bg-mist p-3 ring-1 ring-inset ring-lav-200/60">
              <div className="flex items-center gap-2 px-1 pb-2.5">
                <span className={`h-2 w-2 rounded-full ${STATUS_META[st.value].bar}`} />
                <p className="text-xs font-bold tracking-tight">{st.label}</p>
                <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums ring-1 ring-inset ring-lav-200">{counts[st.value]}</span>
              </div>
              <ul className="space-y-2">
                {leads.filter((l) => l.status === st.value).slice(0, 3).map((l) => (
                  <li key={l.id}><Link href={`/leads?q=${encodeURIComponent(cleanName(l.name))}`} className="block rounded-xl bg-white p-3 shadow-card ring-1 ring-lav-200/60 transition hover:-translate-y-0.5 hover:shadow-lift">
                    <span className="flex items-center gap-2"><Avatar name={l.name} size="sm" /><span className="min-w-0"><span className="block truncate text-[13px] font-semibold">{cleanName(l.name)}</span><span className="block truncate text-[11px] text-ink-500">{l.treatment}</span></span></span>
                    <span className="mt-2 flex items-center justify-between text-[11px] font-medium text-ink-500"><span>{l.source}</span><span className="font-bold text-ink-900">{inr(l.valueInr)}</span></span>
                  </Link></li>
                ))}
                {counts[st.value] === 0 && <li className="rounded-xl border border-dashed border-lav-300 px-3 py-4 text-center text-[11px] font-medium text-ink-400">No leads here yet</li>}
                {counts[st.value] > 3 && <li className="px-1 text-[11px] font-semibold text-brand-700">+{counts[st.value] - 3} more in pipeline →</li>}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
