import { NextResponse } from "next/server";
import { TEMPLATES } from "@/lib/leads";

export function GET() {
  return NextResponse.json({ templates: TEMPLATES, count: TEMPLATES.length });
}
