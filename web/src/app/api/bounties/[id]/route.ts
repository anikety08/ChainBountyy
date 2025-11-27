import { NextResponse } from "next/server";
import { buildBountyView } from "@/lib/services/bounty-service";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, context: Params) {
  try {
    const { id } = await context.params;
    const bountyId = BigInt(id);
    const bounty = await buildBountyView(bountyId);
    return NextResponse.json({ bounty });
  } catch (error) {
    console.error("[api/bounties/:id] error", error);
    return NextResponse.json(
      { error: "Unable to load bounty" },
      { status: 500 }
    );
  }
}

