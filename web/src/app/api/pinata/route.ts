import { NextResponse } from "next/server";

const PINATA_ENDPOINT = "https://api.pinata.cloud/pinning/pinJSONToIPFS";

export async function POST(request: Request) {
  const token = process.env.PINATA_JWT;
  if (!token) {
    return NextResponse.json(
      { error: "PINATA_JWT missing on server" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const res = await fetch(PINATA_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text);
    }

    const json = await res.json();
    return NextResponse.json(
      { cid: json.IpfsHash, pinataResponse: json },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/pinata]", error);
    return NextResponse.json({ error: "Pinata upload failed" }, { status: 500 });
  }
}

