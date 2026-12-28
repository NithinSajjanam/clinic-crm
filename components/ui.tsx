import type { Lead, LeadStatus } from "@/lib/types";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { STATUSES } from "@/lib/leads";

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export const cleanName = (n: string) => n.replace(/\s*\(demo\)\s*/i, "");

const AVATAR_BG = ["bg-[#e0e7ff] text-[#3730a3]", "bg-[#ede9fe] text-[#5b21b6]", "bg-[#e3e7fb] text-[#35449e]", "bg-[#f3e8ff] text-[#6b21a8]", "bg-[#eef2ff] text-[#4338ca]", "bg-[#fae8ff] text-[#86198f]"];
export function initials(name: string) {
  return cleanName(name).split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}
export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const hash = [...cleanName(name)].reduce((a, c) => a + c.charCodeAt(0), 0);
  const dims = size === "sm" ? "h-8 w-8 text-[11px]" : size === "lg" ? "h-12 w-12 text-sm" : "h-10 w-10 text-xs";
  return <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ring-inset ring-black/5 ${dims} ${AVATAR_BG[hash % AVATAR_BG.length]}`}>{initials(name)}</span>;
}

export const STATUS_META: Record<LeadStatus, { pill: string; dot: string; bar: string; hex: string }> = {
  new:         { pill: "bg-indigo-50 text-indigo-800 ring-indigo-200", dot: "bg-indigo-500",  bar: "bg-indigo-500",  hex: "#6366f1" },
  contacted:   { pill: "bg-violet-50 text-violet-800 ring-violet-200", dot: "bg-violet-500",  bar: "bg-violet-500",  hex: "#7c3aed" },
  appointment: { pill: "bg-amber-50 text-amber-800 ring-amber-200",    dot: "bg-amber-500",   bar: "bg-amber-500",   hex: "#f59e0b" },
  visited:     { pill: "bg-purple-50 text-purple-800 ring-purple-200", dot: "bg-purple-500",  bar: "bg-purple-500",  hex: "#a855f7" },
  converted:   { pill: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-500", bar: "bg-emerald-500", hex: "#10b981" },
  lost:        { pill: "bg-stone-100 text-stone-600 ring-stone-200",   dot: "bg-stone-400",   bar: "bg-stone-300",   hex: "#a8a29e" },
};
export function StatusPill({ status }: { status: LeadStatus }) {
  const m = STATUS_META[status];
  const label = STATUSES.find((s) => s.value === status)?.label ?? status;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${m.pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} aria-hidden="true" />{label}
    </span>
  );
}

const SOURCE_STYLE: Record<string, string> = {
  WhatsApp: "bg-[#e7f6ec] text-[#146c43] ring-[#bfe6cc]",
  Instagram: "bg-[#f5f3ff] text-[#6d28d9] ring-[#ddd6fe]",
  Google: "bg-[#eef2ff] text-[#3730a3] ring-[#c7d2fe]",
  "Walk-in": "bg-[#f4f4f8] text-[#4b4568] ring-[#ddd9f2]",
  Referral: "bg-[#f3e8ff] text-[#6b21a8] ring-[#e9d5ff]",
  Website: "bg-[#e0e7ff] text-[#4338ca] ring-[#c7d2fe]",
};
export function SourceTag({ source }: { source: Lead["source"] }) {
  return <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${SOURCE_STYLE[source] ?? "bg-stone-100 text-stone-600 ring-stone-200"}`}>{source}</span>;
}

export function parseDay(s: string) { const [y, m, d] = s.split("-").map(Number); return new Date(y, (m ?? 1) - 1, d ?? 1); }
export function todayKey() { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; }
export function fmtDay(s: string | null) {
  if (!s) return "—";
  return parseDay(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
export function dueInfo(s: string | null): { label: string; tone: "overdue" | "today" | "soon" | "later" | "none" } {
  if (!s) return { label: "Not scheduled", tone: "none" };
  const diff = Math.round((parseDay(s).getTime() - parseDay(todayKey()).getTime()) / 86400000);
  if (diff < 0) return { label: diff === -1 ? "Overdue 1d" : `Overdue ${-diff}d`, tone: "overdue" };
  if (diff === 0) return { label: "Due today", tone: "today" };
  if (diff === 1) return { label: "Tomorrow", tone: "soon" };
  if (diff <= 7) return { label: `In ${diff} days`, tone: "soon" };
  return { label: fmtDay(s), tone: "later" };
}
export function DueChip({ date }: { date: string | null }) {
  const d = dueInfo(date);
  const cls = { overdue: "bg-red-50 text-red-700 ring-red-200", today: "bg-amber-50 text-amber-800 ring-amber-200", soon: "bg-brand-50 text-brand-700 ring-brand-100", later: "bg-stone-50 text-stone-600 ring-stone-200", none: "bg-stone-50 text-stone-500 ring-stone-200" }[d.tone];
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${cls}`}>{d.label}</span>;
}

export function Breadcrumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3">
      <ol className="flex flex-wrap items-center gap-1 text-[13px] font-medium text-ink-500">
        <li><Link href="/" className="rounded px-1 py-0.5 transition hover:text-brand-700">Home</Link></li>
        {trail.map((c) => (
          <li key={c.label} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
            {c.href ? <Link href={c.href} className="rounded px-1 py-0.5 transition hover:text-brand-700">{c.label}</Link>
              : <span aria-current="page" className="px-1 py-0.5 font-semibold text-ink-900">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function SkeletonRows({ rows = 5, label = "Loading leads" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3 p-5">
      <span className="sr-only">{label}…</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} aria-hidden="true" className="flex items-center gap-3">
          <span className="skeleton h-10 w-10 shrink-0 !rounded-full" />
          <span className="flex-1 space-y-2"><span className="skeleton block h-3.5 w-2/5" /><span className="skeleton block h-3 w-3/5" /></span>
          <span className="skeleton hidden h-6 w-20 !rounded-full sm:block" />
        </div>
      ))}
    </div>
  );
}
export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="px-5 py-12 text-center">
      <p className="font-semibold text-ink-900">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-ink-500">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export function PageHeader({ eyebrow, title, sub, action }: { eyebrow: string; title: string; sub: string; action?: React.ReactNode }) {
  return (
    <div className="rise">
      <Breadcrumbs trail={[{ label: eyebrow }, { label: title }]} />
      <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">{eyebrow}</p>
        <h1 className="mt-1.5 font-bold leading-tight tracking-tight text-ink-900" style={{fontSize:"clamp(1.6rem,3vw,2rem)"}}>{title}</h1>
        <p className="mt-1 max-w-xl text-sm leading-6 text-ink-500">{sub}</p>
      </div>
      {action}
      </div>
    </div>
  );
}
export const cardCls = "rounded-2xl border border-lav-200/80 bg-white shadow-card";
export const inputCls = "w-full rounded-xl border border-lav-300/70 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 shadow-[inset_0_1px_2px_rgb(49_46_129/0.04)] transition hover:border-lav-300 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/10";
export const labelCls = "mb-1.5 block text-xs font-semibold text-ink-700";
