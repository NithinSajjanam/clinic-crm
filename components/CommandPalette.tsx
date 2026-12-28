"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLeads } from "@/lib/useLeads";
import { Avatar, cleanName } from "./ui";
import { Bell, Home, LayoutGrid, MessageCircle, Plus, Search, Users } from "lucide-react";

/** Cmd+K command palette (shadcn/21st.dev pattern, own implementation). */
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const router = useRouter();
  const { leads } = useLeads();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-command-palette", onOpen); };
  }, []);
  useEffect(() => { if (open) { setQ(""); setIdx(0); setTimeout(() => inputRef.current?.focus(), 30); } }, [open]);

  const pages = [
    { label: "Dashboard", hint: "Overview & charts", href: "/dashboard", icon: LayoutGrid },
    { label: "Leads pipeline", hint: "Search, filter, add", href: "/leads", icon: Users },
    { label: "Add a lead", hint: "New enquiry form", href: "/leads#add-lead", icon: Plus },
    { label: "WhatsApp templates", hint: "Reply in seconds", href: "/templates", icon: MessageCircle },
    { label: "Reminders", hint: "Follow-ups due", href: "/reminders", icon: Bell },
    { label: "Product overview", hint: "Landing page", href: "/", icon: Home },
  ];
  const needle = q.trim().toLowerCase();
  const pageHits = pages.filter((p) => !needle || p.label.toLowerCase().includes(needle));
  const leadHits = useMemo(() => leads.filter((l) => needle && `${l.name} ${l.treatment} ${l.phone} ${l.source}`.toLowerCase().includes(needle)).slice(0, 6), [leads, needle]);
  const total = pageHits.length + leadHits.length;

  const go = (href: string) => { setOpen(false); router.push(href); };
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, total - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    if (e.key === "Enter") {
      e.preventDefault();
      if (idx < pageHits.length) go(pageHits[idx].href);
      else if (leadHits[idx - pageHits.length]) go(`/leads?q=${encodeURIComponent(cleanName(leadHits[idx - pageHits.length].name))}`);
    }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-deep-950/50 p-4 pt-[12vh] backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Command palette" onClick={() => setOpen(false)}>
      <div className="popin w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-lav-200" onClick={(e) => e.stopPropagation()}>
        <div className="relative border-b border-lav-100">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
          <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }} onKeyDown={onListKey}
            placeholder="Jump to a page, or search a lead…" aria-label="Command palette search"
            className="w-full bg-transparent py-4 pl-13 pr-20 text-[15px] outline-none placeholder:text-ink-400" style={{ paddingLeft: 52 }} />
          <span className="kbd absolute right-4 top-1/2 -translate-y-1/2">esc</span>
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-2.5">
          {pageHits.length > 0 && <p className="px-3 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">Go to</p>}
          {pageHits.map((p, i) => (
            <button key={p.href} onClick={() => go(p.href)} onMouseEnter={() => setIdx(i)}
              className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${idx === i ? "bg-brand-50" : ""}`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mist text-brand-700 ring-1 ring-inset ring-lav-200/70"><p.icon className="h-4.5 w-4.5" /></span>
              <span className="flex-1"><span className="block text-sm font-semibold">{p.label}</span><span className="block text-xs text-ink-500">{p.hint}</span></span>
              {idx === i && <span className="kbd">↵</span>}
            </button>
          ))}
          {leadHits.length > 0 && <p className="px-3 pb-1.5 pt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">Leads (demo)</p>}
          {leadHits.map((l, j) => {
            const i = pageHits.length + j;
            return (
              <button key={l.id} onClick={() => go(`/leads?q=${encodeURIComponent(cleanName(l.name))}`)} onMouseEnter={() => setIdx(i)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${idx === i ? "bg-brand-50" : ""}`}>
                <Avatar name={l.name} size="sm" />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{cleanName(l.name)}</span><span className="block truncate text-xs text-ink-500">{l.treatment} · {l.source} · {l.phone}</span></span>
                {idx === i && <span className="kbd">↵</span>}
              </button>
            );
          })}
          {total === 0 && <p className="px-3 py-10 text-center text-sm text-ink-500">Nothing matches “{q}”. Try a name, treatment or page.</p>}
        </div>
        <div className="flex items-center gap-4 border-t border-lav-100 bg-mist px-5 py-3 text-[11px] font-medium text-ink-500">
          <span><span className="kbd">↑↓</span> navigate</span><span><span className="kbd">↵</span> open</span><span><span className="kbd">⌘K</span> toggle anywhere</span>
        </div>
      </div>
    </div>
  );
}
