import { NextResponse } from "next/server";
import { listLeads } from "@/lib/server/store";
import { whatsappConfig } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export function GET() {
  const wa = whatsappConfig();
  return NextResponse.json({
    ok: true,
    service: "clinic-lead-crm",
    time: new Date().toISOString(),
    storage: "in-memory-seeded (demo; swap lib/server/store.ts for Prisma+Neon for durability)",
    leads: listLeads().length,
    whatsapp: { configured: wa.configured, missing: wa.missing, waMeLinks: true },
  });
}
