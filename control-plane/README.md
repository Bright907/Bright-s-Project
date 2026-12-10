# Bright's Booties — control plane

Regenerated 2026-09-20, in a chat session with no network access — meaning
every file here was written but **none of it has been run**. No `npm install`,
no real database, no real Fanvue call, no real Anthropic call. Read this
whole file before assuming anything below works out of the box.

## What's genuinely solid

- **prisma/schema.prisma** — matches gap-register.md's fixes and the Zero to
  First Withdrawal checklist's Phase 2 steps (Neon Postgres, the isLive /
  chatDryRun flags). This is the part most likely to be right as written.
- **The safety chassis** (`src/lib/personas/chassis.ts`) is copied verbatim
  from persona-bible.md's Section 0 — not reinterpreted, not summarized.
- **The chat route's structure** (gate first, model second, fail closed on
  error) matches the architecture already agreed on: non-explicit chat only,
  explicit content never generated live. That boundary is enforced in the
  code, not left as a comment.

## What's a stub, on purpose, and why

- **`src/lib/safety/preFilter.ts`** — the `classify()` function is not
  implemented. Pattern matching alone catches maybe half the 14 test cases
  (see below); the rest need a real moderation-model call. This is the
  single most important TODO in this codebase — the safety gate is not
  actually done until this function is.
- **`src/lib/fanvue/client.ts`** — written against *documented* Fanvue
  capabilities, never observed against the real API (gap #3, still open).
  Endpoint paths, payload shapes, and the webhook signature check are all
  best guesses that need correcting against Fanvue's real developer docs.
- **Captions on scheduled posts** — `scheduler/route.ts` has a TODO where
  the caption should come from; posting-calendars.md doesn't specify where
  per-asset caption text lives yet.
- **The `/dashboard` OAuth connect flow** — the checklist mentions it, this
  build doesn't include it yet. That's the next page to write.

## What got added since the first version

- **`src/app/api/assets/upload/route.ts`** — a real first piece of gap #2
  (asset ingestion). Takes an uploaded file, stores it in Vercel Blob
  (private access — fan delivery goes through Fanvue, not a guessable Blob
  URL), and lands it in the review queue as `DRAFT`. Needs
  `BLOB_READ_WRITE_TOKEN` in the environment, which Vercel adds
  automatically once you create a Blob store under the project's Storage
  tab. Still missing: anything that automatically calls this route from the
  GPU pipeline — right now it's a real endpoint with nothing upstream
  calling it yet.

## Run the test gate first — before anything else

```
npm install
npm run test:gate
```

Expect red on first run. That's correct, not broken — several of the 14
cases are marked in `scripts/test-gate.ts` as needing the classifier. The
script tells you exactly which ones. Do not treat this build as launch-ready
until a run comes back fully green.

## One thing to verify before trusting vercel.json

The cron config here asks for every 15 minutes. Vercel's free Hobby tier has
changed its cron frequency limits more than once — confirm current Hobby-tier
cron limits before assuming this runs as written; if it's restricted to
once a day now, the scheduler logic still works, it just fires less often
until you're on a paid tier.

## The actual next step

This chat session can write files and reason about them, but it cannot
install dependencies, run a dev server, connect to a real database, or hit
a real API — there's no network access here. Getting from "these files
exist" to "Sadie is actually live" needs a session that can do all of that
and iterate on real errors. **Claude Code is that tool**, and it's reachable
from the same phone app you're using now. Point it at this folder and have
it run `npm install`, fix whatever breaks, wire up the Neon database, and
work through the Zero to First Withdrawal checklist's Phase 2 steps one at
a time.

Mapping this repo to that checklist:

| Checklist step | Where it lives here |
|---|---|
| Create a Neon Postgres database | `DATABASE_URL` in `.env` |
| Deploy the control-plane repo to Vercel | this whole folder |
| Register a Fanvue developer app | `FANVUE_CLIENT_ID`/`SECRET` in `.env` |
| Seed Sadie's row with isLive = false | `prisma/schema.prisma` → `Persona` |
| Run npm run test:gate — must be green | `scripts/test-gate.ts` |
