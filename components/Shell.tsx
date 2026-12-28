"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { followUpsDue } from "@/lib/leads";
import { useLeads } from "@/lib/useLeads";
import CommandPalette from "./CommandPalette";
import { BarChart3, Bell, ChevronDown, Home, LayoutGrid, MessageCircle, Plus, Search, Users } from "lucide-react";
import LogoMark from "./LogoMark";
import { useState } from "react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/templates", label: "WhatsApp templates", icon: MessageCircle },
  { href: "/reminders", label: "Reminders", icon: Bell },
];

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Clinic Lead CRM home">
      <LogoMark className="h-9 w-9 shrink-0 rounded-[10px] shadow-lift ring-1 ring-white/20" />
      <span className="leading-tight">
        <span className={`block whitespace-nowrap text-[15px] font-bold tracking-tight ${dark ? "text-white" : "text-ink-900"}`}>Clinic Lead CRM</span>
        <span className={`hidden whitespace-nowrap text-[11px] font-medium min-[420px]:block ${dark ? "text-lilac-200/70" : "text-ink-500"}`}>Every enquiry, answered</span>
      </span>
    </Link>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  // Spotlight-card pointer tracking (21st.dev bento pattern)
  if (typeof window !== "undefined" && !(window as unknown as {__spot?:boolean}).__spot) {
    (window as unknown as {__spot?:boolean}).__spot = true;
    window.addEventListener("pointermove", (e) => {
      const el = (e.target as HTMLElement).closest?.(".spotlight") as HTMLElement | null;
      if (el) { const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX-r.left}px`); el.style.setProperty("--my", `${e.clientY-r.top}px`); }
    }, { passive: true });
  }
  const pathname = usePathname();
  const [mega, setMega] = useState(false);
  const { leads } = useLeads();
  const dueCount = followUpsDue(leads, new Date()).length;

  if (pathname === "/") {
    return (
      <div className="min-h-screen"><CommandPalette />
        <header className="scrim sticky top-0 z-40 border-b border-lav-200/80 shadow-[0_8px_30px_-18px_rgb(49_46_129/.35)]">
          <div className="wrap flex h-16 items-center gap-6">
            <Logo />
            <nav className="relative ml-4 hidden items-center gap-1 text-sm font-medium text-ink-700 md:flex" aria-label="Product"
              onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
              <button type="button" aria-expanded={mega} aria-haspopup="true" onClick={() => setMega((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition hover:bg-lav-100 hover:text-ink-900">
                Product <ChevronDown className={`h-4 w-4 transition ${mega ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              <Link href="/dashboard" className="rounded-full px-3 py-1.5 transition hover:bg-lav-100 hover:text-ink-900">Live demo</Link>
              {mega && (
                <div className="popin absolute left-0 top-full z-50 mt-2 grid w-[560px] grid-cols-2 gap-1 rounded-3xl border border-lav-200 bg-white p-3 shadow-lift" role="menu" aria-label="Product menu">
                  {[
                    { href: "/dashboard", icon: BarChart3, title: "Realtime dashboard", body: "KPIs, trends, pipeline board" },
                    { href: "/leads", icon: Users, title: "Lead pipeline", body: "Every enquiry, one list" },
                    { href: "/templates", icon: MessageCircle, title: "WhatsApp templates", body: "Reply in seconds, personalised" },
                    { href: "/reminders", icon: Bell, title: "Follow-up reminders", body: "Overdue first, nothing goes cold" },
                  ].map((m) => (
                    <Link key={m.href} href={m.href} role="menuitem" onClick={() => setMega(false)}
                      className="flex gap-3 rounded-2xl p-3 transition hover:bg-brand-50">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100"><m.icon className="h-5 w-5" aria-hidden="true" /></span>
                      <span><span className="block font-semibold text-ink-900">{m.title}</span>
                      <span className="block text-[13px] leading-5 text-ink-500">{m.body}</span></span>
                    </Link>
                  ))}
                </div>
              )}
            </nav>
            <div className="ml-auto flex items-center gap-3">
              <button onClick={() => window.dispatchEvent(new Event("open-command-palette"))} className="hidden items-center gap-2 rounded-full border border-lav-300/70 bg-white px-3 py-1.5 text-xs font-medium text-ink-500 shadow-card transition hover:text-brand-700 md:inline-flex"><Search className="h-3.5 w-3.5" /> Search <span className="kbd">⌘K</span></button>
              <span className="hidden rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200 sm:inline">Demo data</span>
              <Link href="/dashboard" className="btn btn-dark shrink-0 whitespace-nowrap !px-4 !py-2 !text-sm">Open dashboard</Link>
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-lav-200/70 bg-mist">
          <div className="wrap flex flex-wrap items-center gap-3 py-8 text-xs text-ink-500">
            <Logo />
            <p className="ml-auto max-w-md text-right leading-5">Portfolio demo by Sajjanam Nityanandh. All leads shown are fictional demo data — no real patient information.</p>
          </div>
        </footer>
      </div>
    );
  }

  const badge = (href: string) => href === "/leads" ? leads.length : href === "/reminders" ? dueCount : null;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]"><CommandPalette />
      {/* Sidebar */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-b from-[#312e81] via-[#3730a3] to-[#4c1d95] text-white lg:flex lg:flex-col">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-16 h-72 w-72 rounded-full bg-lilac-300/10 blur-3xl" />
        <div className="relative px-5 pb-2 pt-6"><Logo dark /></div>

        <div className="relative mx-4 mt-5 glass rounded-2xl p-4 ring-1 ring-inset ring-white/10">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-lilac-200/80">Workspace</p>
          <p className="mt-1.5 text-sm font-semibold">Demo Clinic</p>
          <p className="text-xs text-white/60">Dental · Skin · Hair — Hyderabad</p>
          <div className="mt-3 flex items-center gap-2 text-[11px] font-medium text-lilac-200">
            <span className="relative flex h-2 w-2"><span className="absolute h-full w-full animate-ping rounded-full bg-lilac-300 opacity-60" /><span className="h-2 w-2 rounded-full bg-lilac-300" /></span>
            {dueCount} follow-up{dueCount === 1 ? "" : "s"} need attention
          </div>
        </div>

        <nav className="relative mt-6 flex-1 px-3" aria-label="App">
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/40">Pipeline</p>
          <ul className="space-y-1">
            {NAV.map((n) => {
              const active = pathname === n.href;
              const b = badge(n.href);
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? "page" : undefined}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-white text-deep-950 shadow-lift" : "text-white/75 hover:bg-white/[0.07] hover:text-white"}`}>
                    <n.icon className={`h-[18px] w-[18px] ${active ? "text-brand-700" : "text-lilac-200/70 group-hover:text-lilac-200"}`} />
                    {n.label}
                    {b !== null && b > 0 && (
                      <span className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${active ? "bg-brand-50 text-brand-700" : n.href === "/reminders" ? "bg-red-400/20 text-red-200" : "bg-white/10 text-white/80"}`}>{b}</span>
                    )}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href="/" className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 transition hover:bg-white/[0.07] hover:text-white">
                <Home className="h-[18px] w-[18px] text-lilac-200/70 group-hover:text-lilac-200" /> Product overview
              </Link>
            </li>
          </ul>
        </nav>

        <div className="relative m-4 flex items-center gap-3 glass rounded-2xl p-3.5 ring-1 ring-inset ring-white/10">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c4b5fd] to-[#7c3aed] text-xs font-bold text-white">SN</span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold">Sajjanam Nityanandh</span>
            <span className="block text-xs text-white/55">Front desk · Demo account</span>
          </span>
        </div>
      </aside>

      {/* Content column */}
      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="scrim sticky top-0 z-40 border-b border-lav-200/80">
          <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <div className="lg:hidden"><Logo /></div>
            <form action="/leads" method="get" className="relative hidden w-full max-w-md md:block" role="search">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input name="q" type="search" aria-label="Search leads" placeholder="Search leads, treatments, phone…"
                className="w-full rounded-full border border-lav-300/70 bg-white py-2 pl-10 pr-16 text-sm shadow-card transition placeholder:text-ink-400 hover:border-lav-300 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/10" />
            <button type="button" onClick={() => window.dispatchEvent(new Event("open-command-palette"))} aria-label="Open command palette" className="kbd absolute right-2.5 top-1/2 -translate-y-1/2">⌘K</button></form>
            <div className="ml-auto flex items-center gap-2.5">
              <span className="hidden rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200 sm:inline">Demo data</span>
              <Link href="/reminders" aria-label={`Reminders, ${dueCount} due`} className="relative flex h-10 w-10 items-center justify-center rounded-full border border-lav-300/70 bg-white text-ink-700 shadow-card transition hover:text-brand-700">
                <Bell className="h-5 w-5" />
                {dueCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-paper">{dueCount}</span>}
              </Link>
              <Link href="/leads#add-lead" className="btn btn-dark !px-4 !py-2.5 !text-sm">
                <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Add lead</span><span className="sm:hidden">Add</span>
              </Link>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-4 pb-3 lg:hidden" aria-label="App">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${pathname === n.href ? "bg-deep-900 text-white" : "bg-white text-ink-700 ring-1 ring-inset ring-lav-200"}`}>{n.label}</Link>
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-9">{children}</main>
        <footer className="mx-auto w-full max-w-[1240px] px-4 pb-8 text-xs leading-5 text-ink-400 sm:px-6 lg:px-8">
          Portfolio demo by Sajjanam Nityanandh · Fictional demo data only — no real patient information · Saved locally in your browser
        </footer>
      </div>
    </div>
  );
}
