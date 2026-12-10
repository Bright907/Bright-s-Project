import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { schedulePost } from "@/lib/fanvue/client";

// Triggered by Vercel Cron every 15 minutes — see vercel.json.
// Only ever touches assets in state = APPROVED. Nothing unreviewed can
// reach a fan; that's enforced here in code, not left to discipline.
export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const due = await db.contentAsset.findMany({
    where: {
      state: "APPROVED",
      scheduledFor: { lte: new Date() },
      publishedAt: null,
    },
    include: { persona: true },
    take: 25,
  });

  const results = [];

  for (const asset of due) {
    if (!asset.persona.isLive) {
      results.push({ id: asset.id, skipped: "persona not live" });
      continue;
    }
    if (!asset.persona.fanvueAccessToken) {
      results.push({ id: asset.id, skipped: "no fanvue connection" });
      continue;
    }

    try {
      const posted = await schedulePost(
        {
          accessToken: asset.persona.fanvueAccessToken,
          refreshToken: asset.persona.fanvueRefreshToken ?? "",
        },
        {
          mediaKey: asset.storageKey,
          caption: "", // TODO: caption source — posting-calendars.md doesn't
                       // specify per-asset captions yet; wire this to
                       // whatever field ends up holding them.
          scheduledFor: new Date(),
          isPPV: asset.isPPV,
          priceCents: asset.priceCents ?? undefined,
        }
      );

      await db.contentAsset.update({
        where: { id: asset.id },
        data: {
          state: "PUBLISHED",
          publishedAt: new Date(),
          fanvuePostId: (posted as { id?: string })?.id,
        },
      });
      results.push({ id: asset.id, published: true });
    } catch (err) {
      // Leave it APPROVED, not PUBLISHED, on failure — it'll be picked up
      // again next run rather than silently lost.
      results.push({ id: asset.id, error: String(err) });
    }
  }

  return NextResponse.json({ processed: results.length, results });
}
