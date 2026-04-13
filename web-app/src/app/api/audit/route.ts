import { NextResponse } from "next/server";

import { getAuditTrail } from "@/lib/registry-service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const agentWallet = searchParams.get("agentWallet") || undefined;
  const limit = Number(searchParams.get("limit") || "20");

  try {
    const events = await getAuditTrail(agentWallet as `0x${string}` | undefined, Number.isFinite(limit) ? limit : 20);
    return NextResponse.json({
      count: events.length,
      events,
    });
  } catch (error) {
    return NextResponse.json({
      count: 0,
      events: [],
      warning: error instanceof Error ? error.message : "Audit data is temporarily unavailable",
    });
  }
}
