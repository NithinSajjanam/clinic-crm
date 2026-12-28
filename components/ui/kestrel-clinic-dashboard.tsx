"use client";
/**
 * Kestrel-style realtime clinic overview, adapted for Clinic Lead CRM.
 * Design patterns (KPI strip, trends explorer, leads inbox, source rail,
 * light/dark + accent) adapted from Kestrel — Marketing Analytics
 * Dashboard by @codeandchill, a free piece on 21st.dev:
 * https://21st.dev/@codeandchill/components/kestrel-marketing-dashboard
 * All numbers are computed from real clinic lead records (demo-labelled);
 * no marketing metrics are shown. Lives in components/ui per the shadcn
 * project structure the original component expects.
 */
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowDownRight, ArrowUpRight, Bell, CalendarCheck2, CheckCircle2, IndianRupee,
  Inbox, MessageCircle, Moon, PhoneCall, Sun, TrendingUp, Users,
} from "lucide-react";
import type { Lead } from "@/lib/types";
import { conversionRate, countByStatus, followUpsDue, pipelineValueInr } from "@/lib/leads";
import { buildTrendSeries, leadQuality, leadScore, repliedCount, sourceBreakdown } from "@/lib/kestrel";
import CountUp from "@/components/CountUp";
import { Avatar, DueChip, SourceTag, StatusPill, cleanName, fmtDay, inr } from "@/components/ui";

type SeriesKey = "enquiries" | "replied" | "booked";
const SERIES: { key: SeriesKey; label: string; color: string }[] = [
  { key: "enquiries", label: "Enquiries", color: "#4f46e5" },
  { key: "replied", label: "Replied", color: "#7c3aed" },
  { key: "booked", label: "Booked / visited", color: "#a855f7" },
];
const QUALITY_STYLE = {
  priority: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  review: "bg-amber-50 text-amber-800 ring-amber-200",
  standard: "bg-stone-100 text-stone-600 ring-stone-200",
} as const;

export default function KestrelClinicDashboard({ leads, resetDemo }: { leads: Lead[]; resetDemo: () => void }) {
  const [dark, setDark] = useState(false);
  const [range, setRange] = useState<7 | 30>(7);
  const [active, setActive] = useState<Record<SeriesKey, boolean>>({ enquiries: true, replied: true, booked: true });
  const [hover, setHover] = useState<number | null>(null);
  const [bellOpen, setBellOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const counts = countByStatus(leads);
  const due = followUpsDue(leads, new Date());
  const overdue = due.filter((l) => (l.followUpAt ?? "") < new Date().toISOString().slice(0, 10)).length;
  const trend = useMemo(() => buildTrendSeries(leads, range), [leads, range]);
  const sources = useMemo(() => sourceBreakdown(leads), [leads]);
  const inbox = useMemo(
    () => [...leads].filter((l) => l.status !== "lost")
      .map((l) => ({ lead: l, score: leadScore(l) }))
      .sort((a, b) => b.score - a.score).slice(0, 6),
    [leads],
  );
  const recent = leads.filter((l) => l.createdAt >= "2026-12-26").length;

  const kpis = [
    { label: "Total leads", value: leads.length, prefix: "", suffix: "", delta: `+${recent} in last 3 days`, up: true, icon: Users },
    { label: "New leads", value: counts.new, prefix: "", suffix: "", delta: counts.new ? "Reply within the hour" : "Inbox zero", up: counts.new === 0, icon: Inbox },
    { label: "Replied", value: repliedCount(leads), prefix: "", suffix: "", delta: `${leads.length ? Math.round((repliedCount(leads) / leads.length) * 100) : 0}% of enquiries`, up: true, icon: MessageCircle },
    { label: "Conversion", value: conversionRate(leads), prefix: "", suffix: "%", delta: `${counts.converted} converted of ${leads.length}`, up: true, icon: TrendingUp },
    { label: "Pipeline value", value: pipelineValueInr(leads), prefix: "₹", suffix: "", delta: `${leads.length - counts.converted - counts.lost} leads still open`, up: true, icon: IndianRupee },
    { label: "Follow-ups due", value: due.length, prefix: "", suffix: "", delta: overdue ? `${overdue} overdue` : "None overdue", up: overdue === 0, icon: PhoneCall },
  ];

  const card = dark
    ? "rounded-2xl border border-white/10 bg-white/[0.04] shadow-card"
    : "rounded-2xl border border-lav-200/80 bg-white shadow-card";
  const muted = dark ? "text-indigo-100/70" : "text-ink-500";
  const heading = dark ? "text-white" : "text-ink-900";

  const W = 640, H = 220, PAD = 34;
  const maxY = Math.max(1, ...trend.flatMap((p) => SERIES.filter((s) => active[s.key]).map((s) => p[s.key])));
  const x = (i: number) => PAD + (i * (W - PAD * 2)) / Math.max(trend.length - 1, 1);
  const y = (v: number) => H - 30 - (v / maxY) * (H - 62);
  const pathFor = (key: SeriesKey) => trend.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");

  const onChartMove = (e: React.PointerEvent) => {
    const rect = chartRef.current?.getBoundingClientRect();
    if (!rect || !trend.length) return;
    const ratio = (e.clientX - rect.left) / rect.width;
    const idx = Math.round(((ratio * W - PAD) / (W - PAD * 2)) * (trend.length - 1));
    setHover(Math.max(0, Math.min(trend.length - 1, idx)));
  };

  const notify = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(null), 3200); };

  return (
    <MotionConfig reducedMotion="user">
      <section className={`relative overflow-hidden rounded-3xl p-5 transition-colors duration-500 sm:p-7 ${dark ? "bg-gradient-to-br from-[#312e81] via-[#3730a3] to-[#4c1d95] text-white" : "bg-gradient-to-br from-white via-mist to-brand-50/60 ring-1 ring-lav-200/80"}`} aria-label="Realtime clinic overview">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" aria-hidden="true" />
        {/* Header: live pulse, notifications, theme */}
        <div className="relative flex flex-wrap items-center gap-3">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <div className="min-w-0">
            <h2 className={`text-lg font-bold tracking-tight ${heading}`}>Realtime overview</h2>
            <p className={`text-xs ${muted}`}>Kestrel-style dashboard · every number from your lead records · demo data labelled</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button onClick={() => setBellOpen((v) => !v)} aria-label={`Follow-up notifications, ${due.length} due`} aria-expanded={bellOpen}
                className={`relative rounded-full p-2.5 ring-1 ring-inset transition ${dark ? "bg-white/5 ring-white/15 hover:bg-white/10" : "bg-white ring-lav-200 hover:ring-brand-600"}`}>
                <Bell className="h-4.5 w-4.5" size={18} />
                {due.length > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{due.length}</span>}
              </button>
              <AnimatePresence>
                {bellOpen && (
                  <motion.div initial={{ opacity: 0, y: 6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    className="absolute right-0 z-30 mt-2 w-80 max-w-[86vw] rounded-2xl border border-lav-200 bg-white p-3 text-ink-900 shadow-lift">
                    <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-ink-500">Follow-ups due now</p>
                    {due.length === 0 ? <p className="px-2 pb-2 text-sm text-ink-500">Inbox zero — nothing due.</p> : (
                      <ul className="max-h-72 space-y-1 overflow-auto">
                        {due.map((l) => (
                          <li key={l.id}><Link href="/reminders" onClick={() => setBellOpen(false)} className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition hover:bg-mist">
                            <Avatar name={l.name} size="sm" />
                            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{cleanName(l.name)}</span>
                            <span className="block truncate text-xs text-ink-500">{l.treatment}</span></span>
                            <DueChip date={l.followUpAt} />
                          </Link></li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button onClick={() => { setDark((v) => !v); notify(dark ? "Light theme on" : "Dark theme on"); }}
              aria-label={dark ? "Switch dashboard to light theme" : "Switch dashboard to dark theme"}
              className={`rounded-full p-2.5 ring-1 ring-inset transition ${dark ? "bg-white/5 ring-white/15 hover:bg-white/10" : "bg-white ring-lav-200 hover:ring-brand-600"}`}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={() => { resetDemo(); notify("Demo data reset"); }}
              className={`rounded-full px-4 py-2.5 text-sm font-medium ring-1 ring-inset transition ${dark ? "bg-white/5 ring-white/15 hover:bg-white/10" : "bg-white ring-lav-200 hover:ring-brand-600"}`}>
              Reset demo data
            </button>
          </div>
        </div>

        {/* KPI strip */}
        <div className="relative mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {kpis.map((k, i) => (
            <motion.article key={k.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.45 }}
              className={`${card} spotlight p-4 transition hover:-translate-y-0.5`}>
              <div className="flex items-center justify-between gap-2">
                <p className={`text-[11px] font-bold uppercase tracking-[0.12em] ${muted}`}>{k.label}</p>
                <k.icon size={16} className="text-brand-600" aria-hidden="true" />
              </div>
              <p className={`mt-2 text-[28px] font-bold leading-none tracking-tight tabular-nums ${heading}`}>
                <CountUp value={k.value} prefix={k.prefix} suffix={k.suffix} />
              </p>
              <p className={`mt-2 flex items-center gap-1 text-xs font-medium ${k.up ? "text-emerald-600" : "text-red-600"}`}>
                {k.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{k.delta}
              </p>
            </motion.article>
          ))}
        </div>

        {/* Trends explorer */}
        <article className={`${card} relative mt-4 p-5 sm:p-6`}>
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h3 className={`text-[15px] font-bold tracking-tight ${heading}`}>Trends explorer</h3>
              <p className={`mt-0.5 text-xs ${muted}`}>Enquiries, replies and bookings derived from lead dates · demo data</p>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {SERIES.map((s) => (
                <button key={s.key} onClick={() => setActive((a) => ({ ...a, [s.key]: !a[s.key] }))}
                  aria-pressed={active[s.key]}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset transition ${active[s.key] ? (dark ? "bg-white/10 ring-white/25 text-white" : "bg-white ring-lav-300 text-ink-900") : (dark ? "ring-white/10 text-indigo-100/50" : "ring-lav-200 text-ink-400")}`}>
                  <span className="h-2 w-2 rounded-full" style={{ background: s.color, opacity: active[s.key] ? 1 : 0.3 }} />{s.label}
                </button>
              ))}
              <div className={`flex rounded-full p-1 ring-1 ring-inset ${dark ? "bg-white/5 ring-white/15" : "bg-mist ring-lav-200"}`} role="group" aria-label="Trend range">
                {([7, 30] as const).map((r) => (
                  <button key={r} onClick={() => setRange(r)} aria-pressed={range === r}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${range === r ? "bg-brand-600 text-white" : muted}`}>{r}d</button>
                ))}
              </div>
            </div>
          </div>
          <div ref={chartRef} className="relative mt-4" onPointerMove={onChartMove} onPointerLeave={() => setHover(null)}>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Lead trends over last ${range} days`}>
              {Array.from({ length: maxY }, (_, i) => i + 1).map((v) => (
                <g key={v}>
                  <line x1={PAD} x2={W - PAD} y1={y(v)} y2={y(v)} stroke={dark ? "rgba(255,255,255,0.12)" : "#ddd9f2"} strokeDasharray="3 5" />
                  <text x={PAD - 8} y={y(v) + 4} textAnchor="end" fontSize="10" fill={dark ? "#c7d2fe" : "#6d6890"}>{v}</text>
                </g>
              ))}
              {SERIES.filter((s) => active[s.key]).map((s) => (
                <g key={s.key}>
                  <path d={`${pathFor(s.key)} L${x(trend.length - 1)},${H - 30} L${x(0)},${H - 30} Z`} fill={s.color} opacity="0.08" />
                  <motion.path d={pathFor(s.key)} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: "easeOut" }} />
                </g>
              ))}
              {hover !== null && trend[hover] && (
                <g>
                  <line x1={x(hover)} x2={x(hover)} y1={18} y2={H - 30} stroke={dark ? "rgba(255,255,255,0.35)" : "#c7c2e6"} strokeDasharray="3 4" />
                  {SERIES.filter((s) => active[s.key]).map((s) => (
                    <circle key={s.key} cx={x(hover)} cy={y(trend[hover][s.key])} r="4.5" fill="#fff" stroke={s.color} strokeWidth="2.5" />
                  ))}
                </g>
              )}
              {trend.filter((_, i) => range === 7 || i % 5 === 0 || i === trend.length - 1).map((p) => {
                const i = trend.indexOf(p);
                return <text key={p.day} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill={dark ? "#c7d2fe" : "#6d6890"}>{fmtDay(p.day)}</text>;
              })}
            </svg>
            <AnimatePresence>
              {hover !== null && trend[hover] && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-xl border border-lav-200 bg-white px-3.5 py-2.5 text-ink-900 shadow-lift"
                  style={{ left: `${Math.min(88, Math.max(12, (x(hover) / W) * 100))}%` }}>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">{fmtDay(trend[hover].day)}</p>
                  {SERIES.filter((s) => active[s.key]).map((s) => (
                    <p key={s.key} className="mt-1 flex items-center gap-2 text-[13px] font-medium">
                      <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}
                      <b className="ml-auto pl-4 tabular-nums">{trend[hover][s.key]}</b>
                    </p>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </article>

        {/* Leads inbox + source rail */}
        <div className="relative mt-4 grid gap-4 xl:grid-cols-3">
          <article className={`${card} overflow-hidden xl:col-span-2`}>
            <div className="flex items-center gap-3 px-5 pt-5 sm:px-6">
              <div>
                <h3 className={`text-[15px] font-bold tracking-tight ${heading}`}>Leads inbox</h3>
                <p className={`mt-0.5 text-xs ${muted}`}>Highest score first — stage, value and follow-up urgency</p>
              </div>
              <Link href="/leads" className="ml-auto rounded-full bg-[#4f46e5] px-3.5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#7c3aed]">Open pipeline</Link>
            </div>
            <ul className={`mt-3 divide-y ${dark ? "divide-white/10" : "divide-lav-100"}`}>
              {inbox.map(({ lead: l, score }, i) => {
                const q = leadQuality(score);
                return (
                  <motion.li key={l.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                    <Link href={`/leads?q=${encodeURIComponent(cleanName(l.name))}`} className={`flex items-center gap-3.5 px-5 py-3.5 transition sm:px-6 ${dark ? "hover:bg-white/5" : "hover:bg-mist"}`}>
                      <Avatar name={l.name} />
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm font-semibold ${heading}`}>{cleanName(l.name)} <span className={`font-normal ${muted}`}>· {l.treatment}</span></span>
                        <span className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset ${QUALITY_STYLE[q]}`}>
                            {q === "priority" ? "Priority" : q === "review" ? "Review" : "Standard"} · {score}
                          </span>
                          <SourceTag source={l.source} />
                          <span className="hidden sm:inline-flex"><StatusPill status={l.status} /></span>
                        </span>
                      </span>
                      <span className="text-right">
                        <span className={`block text-sm font-bold tabular-nums ${heading}`}>{inr(l.valueInr)}</span>
                        <span className={`mt-1 block`}><DueChip date={l.followUpAt} /></span>
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          </article>

          <article className={`${card} p-5 sm:p-6`}>
            <h3 className={`text-[15px] font-bold tracking-tight ${heading}`}>Lead sources</h3>
            <p className={`mt-0.5 text-xs ${muted}`}>Where enquiries come from · demo data</p>
            <ul className="mt-5 space-y-4">
              {sources.map((s, i) => (
                <li key={s.source}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px]">
                    <span className={`font-semibold ${heading}`}>{s.source}</span>
                    <span className={`tabular-nums ${muted}`}><b className={heading}>{s.count}</b> · {s.sharePct}% · {inr(s.pipelineInr)} open</span>
                  </div>
                  <div className={`h-2.5 overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-lav-100"}`} role="img" aria-label={`${s.source}: ${s.count} leads`}>
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-[#4f46e5] to-[#a855f7]"
                      initial={{ width: 0 }} animate={{ width: `${s.count ? Math.max(s.sharePct, 6) : 0}%` }}
                      transition={{ delay: i * 0.07, duration: 0.7, ease: "easeOut" }} />
                  </div>
                </li>
              ))}
            </ul>
            <p className={`mt-5 flex gap-2 rounded-xl px-3.5 py-3 text-xs leading-5 ring-1 ring-inset ${dark ? "bg-white/5 text-indigo-100/85 ring-white/10" : "bg-brand-50 text-brand-700 ring-brand-100"}`}>
              <CalendarCheck2 size={16} className="mt-0.5 shrink-0" />
              WhatsApp is the fastest channel to convert — templates reply in about ten seconds, even at 2 AM.
            </p>
          </article>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
              className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#312e81] px-4 py-2.5 text-sm font-medium text-white shadow-lift" role="status">
              <CheckCircle2 size={16} className="text-lilac-300" />{toast}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
