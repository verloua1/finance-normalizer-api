import { NextRequest, NextResponse } from "next/server";
import { getSessionApiKey } from "@/lib/redis";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  try {
    const apiKey = await getSessionApiKey(sessionId);
    if (!apiKey) {
      return NextResponse.json(
        { error: "Session expired or already claimed. Contact support if you paid." },
        { status: 404 }
      );
    }
    return NextResponse.json({ api_key: apiKey });
  } catch (e) {
    console.error("Success API error:", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
