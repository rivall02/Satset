import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

// Webhook subscription verification endpoint (GET)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = env.STRAVA_VERIFY_TOKEN;

  if (expectedToken && mode === "subscribe" && token === expectedToken && challenge) {
    logger.info("Strava webhook verified successfully");
    return NextResponse.json({ "hub.challenge": challenge }, { status: 200 });
  } else {
    logger.warn("Strava webhook verification failed", { mode });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}

// Strava does not sign webhook POST bodies. A notification cannot authorize a data or XP write.
export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body?.object_type !== "activity" || !["create", "update", "delete"].includes(body.aspect_type)) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }
    logger.info("Strava activity notification received", { aspectType: body.aspect_type });
    return NextResponse.json({ message: "EVENT_RECEIVED" }, { status: 200 });
  } catch (e) {
    logger.warn("Invalid Strava webhook payload");
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }
}
