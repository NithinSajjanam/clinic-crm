"use client";
import { useEffect, useRef, useState } from "react";
/** Animated number (21st.dev-style count-up), respects reduced motion. */
export default function CountUp({ value, suffix = "", prefix = "" }: { value: number; suffix?: string; prefix?: string }) {
  const [n, setN] = useState(value);
  const first = useRef(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(value); return; }
    const from = first.current ? 0 : n; first.current = false;
    const t0 = performance.now(), dur = 900; let raf = 0;
    const tick = (t: number) => { const p = Math.min((t - t0) / dur, 1); setN(Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{prefix}{n.toLocaleString("en-IN")}{suffix}</>;
}
