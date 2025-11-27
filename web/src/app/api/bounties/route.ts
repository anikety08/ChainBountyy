import { NextResponse } from "next/server";
import { listBounties } from "@/lib/services/bounty-service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? 25);

  try {
    const items = await listBounties(limit);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error("[api/bounties] error", error);
    return NextResponse.json(
      { error: "Unable to load bounties" },
      { status: 500 }
    );
  }
}

