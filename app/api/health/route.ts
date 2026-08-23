import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  const startedAt = Date.now();
  try {
    await db.$runCommandRaw({ ping: 1 });
    return NextResponse.json({ status: "ok", database: "connected", responseTimeMs: Date.now() - startedAt });
  } catch {
    return NextResponse.json({ status: "degraded", database: "unavailable", responseTimeMs: Date.now() - startedAt }, { status: 503 });
  }
}
