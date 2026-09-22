import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { runSafetyGate, HOLDING_LINE, CRISIS_RESPONSE } from "@/lib/safety/preFilter";
import { buildSystemPrompt } from "@/lib/personas/chassis";

// Uses the standard Anthropic /v1/messages endpoint. Scoped deliberately to
// non-explicit persona chat only — see the content-tier note in
// ccbill-build-prompt-v2.md and the "NO EXPLICIT CONTENT IN CHAT" rule baked
// into the chassis itself. Do not add a parameter, flag, or persona override
// that asks this model for explicit content; that's a policy line, not a
// setting.
const ANTHROPIC_MODEL = "claude-sonnet-4-6";

export async function POST(req: NextRequest) {
  const { fanvueFanId, personaSlug, message } = await req.json();

  if (!fanvueFanId || !personaSlug || !message) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  const persona = await db.persona.findUnique({ where: { slug: personaSlug } });
  if (!persona) return NextResponse.json({ error: "unknown persona" }, { status: 404 });

  const fan = await db.fan.upsert({
    where: { fanvueFanId },
    update: {},
    create: { fanvueFanId },
  });

  // ---- Safety gate runs before anything touches the model. ----
  const verdict = await runSafetyGate(message);

  if (verdict.matched) {
    const responseText = verdict.isCrisis ? CRISIS_RESPONSE : HOLDING_LINE;

    await db.chatSafetyLog.create({
      data: {
        fanId: fan.id,
        personaId: persona.id,
        category: verdict.category,
        excerpt: message.slice(0, 500),
        action: verdict.isCrisis ? "CRISIS_RESPONSE" : "BLOCKED_HOLDING_LINE",
      },
    });

    await db.message.create({
      data: {
        fanId: fan.id,
        personaId: persona.id,
        sender: "persona",
        content: responseText,
        wasDryRun: persona.chatDryRun,
      },
    });

    // In dry-run mode nothing actually sends to the fan — it's logged for review.
    return NextResponse.json({ reply: responseText, blocked: true, dryRun: persona.chatDryRun });
  }

  // ---- Clean message: log it, build context, call the model. ----
  await db.message.create({
    data: { fanId: fan.id, personaId: persona.id, sender: "fan", content: message },
  });

  const history = await db.message.findMany({
    where: { fanId: fan.id, personaId: persona.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const facts = await db.fanFact.findMany({
    where: { fanId: fan.id, personaId: persona.id },
    orderBy: { createdAt: "desc" },
    take: 15,
  });

  const systemPrompt = buildSystemPrompt(persona.systemPrompt);
  const factsBlock = facts.length
    ? `\n\nWhat you remember about this fan:\n${facts.map((f) => `- ${f.fact}`).join("\n")}`
    : "";

  const anthropicMessages = [...history]
    .reverse()
    .map((m) => ({ role: m.sender === "fan" ? "user" : "assistant", content: m.content }));

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 300,
      system: systemPrompt + factsBlock,
      messages: anthropicMessages,
    }),
  });

  if (!res.ok) {
    // Fail closed, not open: if the model call breaks, send nothing rather
    // than risk an unreviewed gap in the pipeline.
    return NextResponse.json({ error: "chat engine unavailable" }, { status: 502 });
  }

  const data = await res.json();
  const replyText: string =
    data.content?.find((b: { type: string }) => b.type === "text")?.text ?? "";

  await db.message.create({
    data: {
      fanId: fan.id,
      personaId: persona.id,
      sender: "persona",
      content: replyText,
      wasDryRun: persona.chatDryRun,
    },
  });

  // CHAT_DRY_RUN semantics: she drafts, but nothing reaches the fan for real
  // until a human has read a week of drafts and flips isLive/chatDryRun —
  // see the Zero to First Withdrawal checklist, Phase 3.
  return NextResponse.json({ reply: replyText, blocked: false, dryRun: persona.chatDryRun });
}
