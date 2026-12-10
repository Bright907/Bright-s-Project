import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { db } from "@/lib/db";

// This is gap #2 from gap-register.md, or at least the first real piece of
// it: a path from a generated image to somewhere Fanvue-postable. Uses
// Vercel Blob, since that's the storage already set up in this project —
// same account as everything else, one less separate service.
//
// Expects multipart/form-data: file, personaId, genModel, genPrompt, genSeed.
// Lands the asset in state = DRAFT, same as posting-calendars.md's pipeline
// says it should — nothing here skips the review queue.

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file") as File | null;
  const personaId = form.get("personaId") as string | null;
  const genModel = form.get("genModel") as string | null;
  const genPrompt = form.get("genPrompt") as string | null;
  const genSeed = form.get("genSeed") as string | null;
  const isPPV = form.get("isPPV") === "true";

  if (!file || !personaId) {
    return NextResponse.json({ error: "file and personaId are required" }, { status: 400 });
  }

  const persona = await db.persona.findUnique({ where: { id: personaId } });
  if (!persona) {
    return NextResponse.json({ error: "unknown persona" }, { status: 404 });
  }

  // Private: fan-facing delivery goes through the Fanvue post itself, not a
  // guessable public Blob URL. Public access defeats the whole point of
  // gating content behind a subscription.
  const blob = await put(`${persona.slug}/${Date.now()}-${file.name}`, file, {
    access: "private",
  });

  const asset = await db.contentAsset.create({
    data: {
      personaId,
      storageKey: blob.url,
      state: "DRAFT",
      isPPV,
      genModel: genModel ?? undefined,
      genPrompt: genPrompt ?? undefined,
      genSeed: genSeed ?? undefined,
    },
  });

  if (!genModel || !genPrompt || !genSeed) {
    // Not blocked — landing in DRAFT either way — but the review queue
    // already surfaces this loudly (see review/page.tsx), and it's worth
    // saying here too: incomplete provenance is a 2257/compliance gap,
    // not just a nice-to-have field.
    return NextResponse.json({
      asset,
      warning: "uploaded without full genModel/genPrompt/genSeed — fix before approving",
    });
  }

  return NextResponse.json({ asset });
}
