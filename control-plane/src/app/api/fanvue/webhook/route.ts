import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateGatedReply } from "@/lib/chatEngine";
import { sendChatReply, verifyWebhookSignature } from "@/lib/fanvue/client";

// This is the route that was missing — the folder existed, this file
// didn't. It matters specifically because THIS is where chatDryRun actually
// gets enforced. /api/chat/route.ts (manual testing) never calls Fanvue at
// all, dry-run or not — it just drafts and returns. This route is the only
// place in the whole app that can put a message in front of a real fan, so
// it is deliberately the most conservative file here: signature check first,
// dry-run check second, and it fails closed at every step.
//
// PAYLOAD SHAPE IS UNVERIFIED — same caveat as the rest of fanvue/client.ts.
// The field names below (persona_id, fan_id, content) are a reasonable
// guess, not a confirmed contract. Adjust to match Fanvue's real webhook
// payload once you can see one.

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-fanvue-signature");

  // Fails closed right now on purpose: verifyWebhookSignature() is still a
  // stub that always returns false (see fanvue/client.ts), so every webhook
  // call is currently rejected here. That is correct until the real signing
  // scheme is wired in — an unverifiable webhook should never be trusted,
  // not "trusted until proven otherwise."
  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "unverified webhook signature" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody);
  const { persona_id: fanvueAccountId, fan_id: fanvueFanId, content: message } = payload;

  const persona = await db.persona.findFirst({ where: { fanvueAccountId } });
  if (!persona) {
    return NextResponse.json({ error: "no persona for this fanvue account" }, { status: 404 });
  }

  if (!persona.isLive) {
    // Staged persona receiving webhooks it shouldn't be wired to yet.
    return NextResponse.json({ skipped: "persona not live" });
  }

  const result = await generateGatedReply(persona, fanvueFanId, message);

  // The actual dry-run enforcement: this is the only branch in the entire
  // app that can make a real Fanvue API call to send something to a fan.
  if (!persona.chatDryRun && persona.fanvueAccessToken) {
    await sendChatReply(
      { accessToken: persona.fanvueAccessToken, refreshToken: persona.fanvueRefreshToken ?? "" },
      fanvueFanId,
      result.reply
    );
  }

  return NextResponse.json({ ...result, sent: !persona.chatDryRun });
}
