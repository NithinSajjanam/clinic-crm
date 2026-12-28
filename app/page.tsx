import Link from "next/link";
import { DEMO_LEADS, conversionRate, countByStatus, pipelineValueInr } from "@/lib/leads";
import { ArrowRight, BarChart3, Bell, Check, MessageCircle, ShieldCheck, Zap } from "lucide-react";
import { Avatar, DueChip, StatusPill, cleanName, inr } from "@/components/ui";

const counts = countByStatus(DEMO_LEADS);

function ProductMock() {
  const rows = DEMO_LEADS.slice(0, 4);
  const bars = [34, 48, 42, 62, 58, 78, 92];
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute -inset-6 rounded-[36px] bg-gradient-to-br from-lilac-200/60 via-brand-100/40 to-transparent blur-2xl" />
      <div className="relative overflow-hidden rounded-3xl border border-lav-200 bg-white shadow-lift">
        <div className="flex items-center gap-2 border-b border-lav-100 bg-mist px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f26d6d]" /><span className="h-2.5 w-2.5 rounded-full bg-[#f5c04e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#4cc38a]" />
          <span className="ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-[11px] font-medium text-ink-500 ring-1 ring-inset ring-lav-200">clinic-lead-crm · dashboard</span>
          <span className="rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200">Demo</span>
        </div>
        <div className="grid grid-cols-[52px_1fr] sm:grid-cols-[150px_1fr]">
          <div className="bg-gradient-to-b from-[#312e81] to-[#4f46e5] px-2.5 py-4 text-white sm:px-3.5">
            <p className="hidden text-[10px] font-bold uppercase tracking-[0.14em] text-white/40 sm:block">Pipeline</p>
            {["Dashboard", "Leads", "Templates", "Reminders"].map((n, i) => (
              <p key={n} className={`mt-1.5 truncate rounded-lg px-2 py-1.5 text-[11px] font-medium ${i === 0 ? "bg-white text-deep-950" : "text-white/70"}`}>
                <span className="sm:hidden">{n[0]}</span><span className="hidden sm:inline">{n}</span>
              </p>
            ))}
            <p className="mt-5 hidden rounded-xl bg-white/[0.07] p-2.5 text-[10px] leading-4 text-lilac-200 ring-1 ring-inset ring-white/10 sm:block">3 follow-ups need attention today</p>
          </div>
          <div className="min-w-0 p-4 sm:p-5">
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: "Total leads", value: String(DEMO_LEADS.length) },
                { label: "Conversion", value: `${conversionRate(DEMO_LEADS)}%` },
                { label: "Pipeline", value: inr(pipelineValueInr(DEMO_LEADS)) },
              ].map((k) => (
                <div key={k.label} className="rounded-xl border border-lav-200/80 bg-mist px-3 py-2.5">
                  <p className="truncate text-[9px] font-bold uppercase tracking-wider text-ink-500">{k.label}</p>
                  <p className="mt-0.5 truncate text-[15px] font-bold tabular-nums tracking-tight">{k.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex h-24 items-end gap-2 rounded-xl border border-lav-200/80 bg-white px-3.5 pb-3 pt-4" role="img" aria-label="Demo enquiry growth chart">
              {bars.map((b, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <div className={`growbar w-full rounded-t-md ${i === bars.length - 1 ? "bg-brand-600" : "bg-brand-100"}`} style={{ height: `${b}%`, animationDelay: `${i * 70}ms` }} title={`Day ${i + 1}: ${b}% of peak enquiries (demo)`} />
                </div>
              ))}
            </div>
            <ul className="mt-3 divide-y divide-lav-100">
              {rows.map((l) => (
                <li key={l.id} className="flex items-center gap-2.5 py-2">
                  <Avatar name={l.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold">{cleanName(l.name)}</span>
                    <span className="block truncate text-[11px] text-ink-500">{l.treatment}</span>
                  </span>
                  <span className="hidden sm:block"><StatusPill status={l.status} /></span>
                  <DueChip date={l.followUpAt} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="floaty absolute -bottom-5 -left-3 flex items-center gap-2.5 rounded-2xl border border-lav-200 bg-white px-3.5 py-2.5 shadow-lift sm:-left-6">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-700"><MessageCircle className="h-4 w-4" /></span>
        <span className="text-xs leading-tight"><b className="block">Replied in 38 seconds</b><span className="text-ink-500">2 AM WhatsApp enquiry · demo</span></span>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Zap, title: "Never lose a 2 AM lead", body: "WhatsApp, Instagram, Google and website enquiries land in one pipeline with stage, source and estimated value — nothing sits unread in a chat thread.", span: "lg:col-span-2", tint: "bg-brand-50 text-brand-700 ring-brand-100" },
  { icon: MessageCircle, title: "Reply in seconds", body: "Personalised WhatsApp templates for first reply, price, reminder and no-reply follow-up.", span: "", tint: "bg-brand-50 text-brand-700 ring-brand-100" },
  { icon: Bell, title: "Follow-ups that surface", body: "Overdue reminders sort oldest-first, so no enquiry quietly goes cold while the front desk is busy.", span: "", tint: "bg-brand-50 text-brand-700 ring-brand-100" },
  { icon: BarChart3, title: "See what converts", body: "Status mix, conversion funnel and open pipeline value — computed from typed domain logic covered by unit tests, not hard-coded numbers.", span: "lg:col-span-2", tint: "bg-brand-50 text-brand-700 ring-brand-100" },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative">
        <div aria-hidden="true" className="aurora pointer-events-none absolute -top-32 right-[8%] h-96 w-96 rounded-full bg-lilac-300/25 blur-3xl" /><div aria-hidden="true" className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(79_70_229/0.10)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="relative wrap grid items-center gap-12 pb-20 pt-12 sm:pt-16 lg:grid-cols-2 lg:pt-20">
          <div className="rise">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-card ring-1 ring-inset ring-lav-200">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" /> For dental, skin, hair &amp; aesthetic clinics
            </p>
            <h1 className="fluid-h1 mt-6 font-bold text-ink-900">
              Reply to every clinic enquiry <span className="text-brand-700">in under a minute</span> — and never miss a follow-up.
            </h1>
            <p className="fluid-lead mt-5 max-w-lg text-ink-500">
              One pipeline for every lead, WhatsApp reply templates, follow-up reminders and a conversion
              dashboard — so the 2 AM enquiry gets answered before a competitor wakes up.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard" className="btn btn-dark">
                Open live demo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/leads" className="btn btn-ghost">
                Browse the pipeline
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-ink-500">
              {["No sign-up to explore", "Demo data, clearly labelled", "Runs database-free"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-brand-600" />{t}</li>
              ))}
            </ul>
            <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-lav-200 border-y border-lav-200 py-5">
              {[
                { k: `${DEMO_LEADS.length}`, v: "demo leads tracked" },
                { k: `${counts.appointment + counts.converted}`, v: "booked or converted" },
                { k: inr(pipelineValueInr(DEMO_LEADS)), v: "open pipeline (demo)" },
              ].map((s) => (
                <div key={s.v} className="flex flex-col px-4 first:pl-0">
                  <dd className="order-1 text-xl font-bold tabular-nums tracking-tight">{s.k}</dd>
                  <dt className="order-2 mt-1 text-[11px] font-medium leading-4 text-ink-500">{s.v}</dt>
                </div>
              ))}
            </dl>
          </div>
          <div className="rise rise-2 parallax pb-6"><ProductMock /></div>
        </div>
      </section>

      {/* Source marquee (honest: channels the pipeline captures) */}
      <section aria-label="Lead sources captured" className="border-y border-lav-200/80 bg-mist py-5 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <div className="marquee flex w-max items-center gap-10 pr-10">
          {[0,1].map((dup) => (
            <div key={dup} aria-hidden={dup===1} className="flex items-center gap-10">
              {["WhatsApp enquiries","Instagram DMs","Google profile","Website forms","Referrals","Walk-ins","2 AM messages","Missed-call follow-ups"].map((t) => (
                <span key={t} className="flex items-center gap-10 whitespace-nowrap text-sm font-semibold tracking-tight text-ink-500">{t}<span className="h-1.5 w-1.5 rounded-full bg-brand-500" /></span>
              ))}
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] font-medium text-ink-400">Every channel lands in one pipeline — demo data, no real patients</p>
      </section>

      {/* Features bento */}
      <section className="wrap pb-20">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600">Why it works</p>
          <h2 className="fluid-h2 mt-2 font-bold">Built around the front desk&apos;s actual day</h2>
          <p className="mt-3 leading-7 text-ink-500">Not another generic CRM with a clinic logo. Every screen answers one question: who needs a reply, a reminder, or a slot — right now?</p>
        </div>
        <div className="snap-row -mx-5 mt-9 flex gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3 [&>*]:w-[82vw] [&>*]:shrink-0 md:[&>*]:w-auto">
          {FEATURES.map((f) => (
            <article key={f.title} className={`spotlight group rounded-3xl border border-lav-200/80 bg-white p-7 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift ${f.span}`}>
              <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-inset ${f.tint}`}><f.icon className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-bold tracking-tight">{f.title}</h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-ink-500">{f.body}</p>
            </article>
          ))}
          <article className="rounded-3xl bg-gradient-to-br from-[#312e81] to-[#7c3aed] p-7 text-white shadow-lift transition duration-300 hover:-translate-y-1">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lilac-200 ring-1 ring-inset ring-white/15"><ShieldCheck className="h-5 w-5" /></span>
            <h3 className="mt-4 text-lg font-bold tracking-tight">Honest by design</h3>
            <p className="mt-2 text-sm leading-6 text-white/70">Every record in this demo is fictional and labelled. The PostgreSQL schema is ready for real data — with consent and access control — when a clinic adopts it.</p>
          </article>
        </div>
      </section>

      {/* How it works + stack */}
      <section className="border-y border-lav-200/80 bg-mist">
        <div className="wrap grid gap-12 py-16 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600">How it works</p>
            <h2 className="fluid-h2 mt-2 font-bold">Enquiry to appointment, in three moves</h2>
            <ol className="mt-8 space-y-6">
              {[
                { n: "01", t: "Capture", d: "The enquiry lands in the pipeline with source, treatment and estimated value — WhatsApp, Instagram, Google or walk-in." },
                { n: "02", t: "Reply", d: "One tap copies a personalised WhatsApp message. Morning or evening slot? The patient answers, the stage moves." },
                { n: "03", t: "Follow up", d: "No reply in 24 hours? The reminder list surfaces them first, before they book with the clinic down the road." },
              ].map((s) => (
                <li key={s.n} className="flex gap-5">
                  <span className="text-sm font-bold tabular-nums text-brand-600">{s.n}</span>
                  <span className="border-l border-lav-200 pl-5">
                    <b className="block tracking-tight">{s.t}</b>
                    <span className="mt-1 block max-w-md text-sm leading-6 text-ink-500">{s.d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-3xl border border-lav-200/80 bg-white p-7 shadow-card">
            <h2 className="font-bold tracking-tight">Under the hood</h2>
            <p className="mt-1.5 text-sm leading-6 text-ink-500">A portfolio build that shows production habits, not just screens.</p>
            <ul className="mt-5 divide-y divide-lav-100 text-sm">
              {[
                ["Next.js 15 · App Router", "Server + client components, static routes"],
                ["TypeScript (strict)", "Typed lead model and domain logic"],
                ["Tailwind CSS 4", "Design tokens, consistent spacing scale"],
                ["Vitest", "53 tests: domain logic, API routes, WhatsApp"],
                ["Prisma + PostgreSQL", "Neon-ready schema; demo runs database-free"],
                ["Accessibility", "Labels, focus rings, contrast, keyboard rows"],
              ].map(([a, b]) => (
                <li key={a} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                  <span className="font-semibold">{a}</span>
                  <span className="text-[13px] text-ink-500">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="wrap py-20">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#312e81] via-[#4f46e5] to-[#7c3aed] px-7 py-14 text-center text-white shadow-lift sm:px-12">
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-10 h-72 w-72 rounded-full bg-lilac-300/15 blur-3xl" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">See tonight&apos;s enquiries before they go cold</h2>
            <p className="mx-auto mt-3 max-w-xl leading-7 text-white/70">Open the dashboard, work the follow-up list, copy a reply. Two minutes, no sign-up, demo data only.</p>
            <Link href="/dashboard" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-deep-950 shadow-lift transition hover:bg-lilac-200">
              Open the demo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
