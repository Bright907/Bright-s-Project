import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateGatedReply } from "@/lib/chatEngine";

// Manual/test entry point — call this directly to see what a persona would
// say, without touching Fanvue at all. The real, live path is
// /api/fanvue/webhook, which uses the same generateGatedReply() underneath
// and additionally decides whether to actually send based on chatDryRun.
export async function POST(req: NextRequest) {
  const { fanvueFanId, personaSlug, message } = await req.json();

  if (!fanvueFanId || !personaSlug || !message) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  const persona = await db.persona.findUnique({ where: { slug: personaSlug } });
  if (!persona) return NextResponse.json({ error: "unknown persona" }, { status: 404 });

  const result = await generateGatedReply(persona, fanvueFanId, message);

  return NextResponse.json({ ...result, dryRun: persona.chatDryRun });
}
