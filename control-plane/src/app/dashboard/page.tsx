import { db } from "@/lib/db";

export default async function Dashboard() {
  const personas = await db.persona.findMany({
    include: { snapshots: { orderBy: { capturedAt: "desc" }, take: 1 } },
  });

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1>Bright&apos;s Booties — control plane</h1>
      {personas.map((p) => {
        const latest = p.snapshots[0];
        return (
          <div key={p.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 16, marginBottom: 16 }}>
            <h2>{p.displayName}</h2>
            <p>
              Live: {p.isLive ? "yes" : "no"} · Chat dry-run: {p.chatDryRun ? "yes (drafting only)" : "no (sending)"} ·{" "}
              Fanvue connected: {p.fanvueAccessToken ? "yes" : "no — run the OAuth connect flow"}
            </p>
            {latest ? (
              <p>
                Last snapshot ({latest.capturedAt.toDateString()}): gross ${(latest.grossCents / 100).toFixed(2)},
                net ${(latest.netCents / 100).toFixed(2)}, {latest.newSubs} new subs, {latest.churnedSubs} churned.
              </p>
            ) : (
              <p>No insights snapshot yet.</p>
            )}
          </div>
        );
      })}
      {personas.length === 0 && (
        <p>No personas seeded yet. Insert one with isLive = false to start (see Zero to First Withdrawal, Phase 2).</p>
      )}
    </main>
  );
}
