import { db } from "@/lib/db";
import { runSafetyGate, HOLDING_LINE, CRISIS_RESPONSE } from "@/lib/safety/preFilter";
import { buildSystemPrompt } from "@/lib/personas/chassis";
import type { Persona } from "@prisma/client";

const ANTHROPIC_MODEL = "claude-sonnet-4-6";

export type EngineResult = { reply: string; blocked: boolean };

/**
 * The one path every fan message goes through, no matter what triggers it —
 * a manual call to /api/chat for testing, or the real Fanvue webhook.
 * Whether the reply actually reaches the fan is decided by the CALLER based
 * on persona.chatDryRun — this function only ever drafts and logs.
 */
export async function generateGatedReply(
  persona: Persona,
  fanvueFanId: string,
  message: string
): Promise<EngineResult> {
  const fan = await db.fan.upsert({
    where: { fanvueFanId },
    update: {},
    create: { fanvueFanId },
  });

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

    return { reply: responseText, blocked: true };
  }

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
    // Fail closed: no reply generated rather than risk something unreviewed.
    throw new Error(`chat engine unavailable: ${res.status}`);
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

  return { reply: replyText, blocked: false };
}
