import { NextResponse } from "next/server";

import { getPoliciesForOwner } from "@/lib/registry-service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const owner = searchParams.get("owner");

  if (!owner) {
    return NextResponse.json({ error: "owner query parameter is required" }, { status: 400 });
  }

  try {
    const policies = await getPoliciesForOwner(owner as `0x${string}`);
    return NextResponse.json({
      count: policies.length,
      owner,
      policies,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load policies",
      },
      { status: 500 }
    );
  }
}
