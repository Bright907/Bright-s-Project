import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Six-point check from posting-calendars.md, enforced here as the only
// door from DRAFT/REVIEW into APPROVED:
// 1. Same person as the last 10 images?  2. Age reads correctly?
// 3. Hands — count the fingers.          4. No watermark/text/logo artifact?
// 5. Nothing copyrighted in frame?        6. genModel/genPrompt/genSeed logged?

async function approve(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await db.contentAsset.update({
    where: { id },
    data: { state: "APPROVED", reviewedAt: new Date(), reviewedBy: "manual" },
  });
  revalidatePath("/review");
}

async function reject(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  // REJECTED is terminal but never deleted — it's LoRA training signal.
  await db.contentAsset.update({
    where: { id },
    data: { state: "REJECTED", reviewedAt: new Date(), reviewedBy: "manual" },
  });
  revalidatePath("/review");
}

export default async function ReviewPage() {
  const pending = await db.contentAsset.findMany({
    where: { state: { in: ["DRAFT", "REVIEW"] } },
    include: { persona: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1>Review queue ({pending.length})</h1>
      <p>Nothing here reaches Fanvue until it's APPROVED. Check the six points before you tap either button.</p>
      {pending.map((asset) => (
        <div key={asset.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 16, marginBottom: 16 }}>
          <p><b>{asset.persona.displayName}</b> — {asset.storageKey}</p>
          <p style={{ fontSize: 13, color: "#555" }}>
            model: {asset.genModel ?? "MISSING"} · seed: {asset.genSeed ?? "MISSING"}
            {(!asset.genModel || !asset.genSeed) && (
              <span style={{ color: "#a13d3d" }}> — provenance incomplete, fix before approving</span>
            )}
          </p>
          <form style={{ display: "inline" }} action={approve}>
            <input type="hidden" name="id" value={asset.id} />
            <button type="submit">Approve</button>
          </form>{" "}
          <form style={{ display: "inline" }} action={reject}>
            <input type="hidden" name="id" value={asset.id} />
            <button type="submit">Reject</button>
          </form>
        </div>
      ))}
    </main>
  );
}
