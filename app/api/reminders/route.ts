import { NextResponse } from "next/server";
import { followUpsDue } from "@/lib/leads";
import { listLeads } from "@/lib/server/store";

export const dynamic = "force-dynamic";

/** GET ?withinDays=7 (default 0 = overdue + due today). ?now=YYYY-MM-DD for testing. */
export function GET(req: Request) {
  const url = new URL(req.url);
  const withinRaw = url.searchParams.get("withinDays") ?? "0";
  const withinDays = Number(withinRaw);
  if (!Number.isInteger(withinDays) || withinDays < 0 || withinDays > 365) {
    return NextResponse.json({ error: "withinDays must be an integer between 0 and 365." }, { status: 400 });
  }
  const nowParam = url.searchParams.get("now");
  let now = new Date();
  if (nowParam) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nowParam) || Number.isNaN(Date.parse(nowParam))) {
      return NextResponse.json({ error: "now must be YYYY-MM-DD." }, { status: 400 });
    }
    now = new Date(`${nowParam}T12:00:00`);
  }
  const reminders = followUpsDue(listLeads(), now, withinDays);
  const todayKey = now.toISOString().slice(0, 10);
  return NextResponse.json({
    reminders,
    count: reminders.length,
    overdue: reminders.filter((l) => (l.followUpAt as string) < todayKey).length,
    dueToday: reminders.filter((l) => l.followUpAt === todayKey).length,
    withinDays,
  });
}
