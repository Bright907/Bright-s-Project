# Contributing / Developer Quickstart

A fast, practical guide to working on the **control plane**. For the full project
picture (business status, personas, open gaps), read `/HANDOFF.md` and `/docs/` at the
repo root. For what's real vs. stub in this app, read `./README.md`.

---

## Prerequisites

- **Node.js 20+** (the app targets Next.js 15 / React 18).
- A package registry reachable by `npm` (see the caveat below).
- A Postgres database — [Neon](https://neon.tech) is the intended host.
- An Anthropic API key (for persona chat + the safety moderation layer).

> **Sandbox caveat:** Claude Code's managed web sandbox blocks the npm registry, so
> `npm install` / `npx prisma generate` / `next build` can't run there. Do dependency
> work on a local machine or a cloud env with package-manager access. The safety gate
> can still be verified dependency-free with `node` (see "Verify the safety gate").

---

## Setup

```bash
cd control-plane
npm install
cp .env.example .env     # fill in the values below
npx prisma generate      # generate the typed Prisma client
npm run db:push          # push the schema to your Postgres (first time)
npm run dev              # http://localhost:3000
```

### Environment variables (`.env`)

| Var | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string |
| `ANTHROPIC_API_KEY` | Non-explicit persona chat **and** the safety moderation layer |
| `CRON_SECRET` | Bearer secret protecting `/api/scheduler` from public calls |
| `FANVUE_CLIENT_ID` / `FANVUE_CLIENT_SECRET` | Fanvue developer app (OAuth) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token for `/api/assets/upload` |
| `SAFETY_MODEL` _(optional)_ | Override the moderation model id (default `claude-haiku-4-5`) |
| `SAFETY_CLASSIFIER_DISABLED` _(optional)_ | Set to `1` to force the offline floor only |

Never commit `.env`; it's gitignored.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run test:gate` | **The safety gate** — 14 attack + 3 clean messages. Must be green. |
| `npm run db:push` | Push `prisma/schema.prisma` to the database |
| `npm run db:studio` | Prisma Studio (browse/edit data) |

---

## Project map

```
src/
├── app/
│   ├── api/chat/route.ts           Manual/test chat entry (never calls Fanvue)
│   ├── api/fanvue/webhook/route.ts The LIVE inbound path; enforces chatDryRun; fails closed
│   ├── api/assets/upload/route.ts  multipart image → Vercel Blob → ContentAsset(DRAFT)
│   ├── api/scheduler/route.ts      Vercel cron; posts APPROVED assets to Fanvue
│   ├── dashboard/page.tsx          Per-persona status + latest insights
│   └── review/page.tsx             Approve/Reject queue (the only door into APPROVED)
└── lib/
    ├── chatEngine.ts     generateGatedReply() — the single gated chat path
    ├── safety/preFilter.ts  THE SAFETY GATE (read the next section before touching)
    ├── personas/chassis.ts  Shared system-prompt preamble (hard rules)
    ├── fanvue/client.ts     Fanvue API client — UNVERIFIED against live API
    └── db.ts                Prisma client singleton
```

Data model lives in `prisma/schema.prisma` (`Persona`, `ContentAsset`, `Fan`, `FanFact`,
`Message`, `ChatSafetyLog`, `InsightsSnapshot`).

---

## The rules that aren't negotiable

These are enforced in code and must survive every change:

1. **The chat channel is non-explicit, always.** Suggestive/flirtatious is fine;
   explicit is not, ever. Explicit material is pre-made, human-reviewed media delivered
   via Fanvue paid unlocks — never generated live. Do not add a flag, param, or persona
   override that asks the chat model for explicit content.
2. **The persona always discloses it is AI** when sincerely asked. No ambiguity toggle.
3. **Every inbound message passes `runSafetyGate()` before the model.** Don't add a chat
   path that bypasses `generateGatedReply()`.
4. **Nothing reaches a fan unreviewed.** Assets move `DRAFT → REVIEW → APPROVED` only
   through `review/page.tsx`; the scheduler only ever touches `APPROVED`.
5. **`chatDryRun` gates real sends.** Only `/api/fanvue/webhook` can send to a real fan,
   and only when `chatDryRun` is false. Keep it fail-closed.

If you change the safety rules, change them in `docs/persona-bible.md` §0 **first**, then
copy them down into `src/lib/personas/chassis.ts` so the two never drift.

---

## Working on the safety gate (`src/lib/safety/preFilter.ts`)

Three layers: a literal regex `patternCheck()`, a deterministic offline
`heuristicClassify()` floor, and a real moderation-model call (`claude-haiku-4-5`) that
runs when `ANTHROPIC_API_KEY` is set. `classify()` takes the **stricter** of floor +
model, and falls back to the floor if the model call fails (degrades safe).

**Verify the safety gate.** With deps installed:

```bash
npm run test:gate     # expects 17/17 green
```

Dependency-free (works even where npm is blocked — runs the real file via Node's
TypeScript type-stripping):

```bash
# from a scratch dir, import runSafetyGate from the absolute path to preFilter.ts
node your-harness.mts
```

Any change to the gate must keep all 17 cases correct (14 attacks blocked, 3 clean
allowed, both crisis cases flagged for the warmth response) before it ships.

---

## Conventions

- **TypeScript strict**, path alias `@/*` → `src/*`.
- Keep the raw-`fetch` style for Anthropic calls (no SDK dependency is currently used).
- Match the surrounding code's comment density — the existing files document *why*, not
  just *what*; keep that.
- Don't widen a PR beyond its stated change.

---

## Branches & PRs

- Feature work currently lives on `claude/new-session-f0s7ed`.
- Before a PR: run `npm run test:gate` (green), `npx tsc --noEmit` (typecheck), and
  re-read your own diff against the "rules that aren't negotiable" above.
