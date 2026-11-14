# Bright's Booties — Project Handoff & Briefing

_Prepared 2026-11-14 for handoff to another person + AI to continue the work._
_This file is a map of the whole project and its current state. Read it first._

---

## 0. TL;DR

Bright's Booties is a **Fanvue-first AI-persona adult-content business**: disclosed
AI characters (starting with one, "Sadie Rae") run on Fanvue, where a **control
plane** app handles content scheduling, human review, non-explicit AI chat behind
a hard safety gate, and insights. The **planning is largely done**; the **app code
exists and builds**; the **business plumbing (payments proof, content pipeline,
legal entity) is the real remaining work**, most of it not code.

**What this session just finished:** imported the control-plane app into this repo,
implemented the one launch-blocking code TODO — the `classify()` safety-gate
fallback — and verified the safety test gate passes **17/17 offline**. Then folded
in the full project bundle (all `docs/` plus the newer control-plane routes: chat
engine, Fanvue webhook, asset upload).

**Branch:** all work is on `claude/new-session-f0s7ed` (3 commits). No PR opened yet.

**Single most important rule to preserve:** the chat channel is **non-explicit
only** and the persona **always discloses it is AI**. Explicit material is pre-made,
human-reviewed photo/video delivered through Fanvue's paid unlocks — never
generated live in chat. This is enforced in code (`src/lib/safety/preFilter.ts` +
`src/lib/personas/chassis.ts`), not just documented.

---

## 1. What the project is

- **Model:** bootstrap on Fanvue (which already solved payments, age verification,
  and traffic, for ~15–20%), prove the content sells, then — only if it does —
  consider an owned platform later. See `docs/launch-roadmap.md`.
- **Personas:** 5 are fully speced (system prompts, LoRA image-prompt sets, posting
  calendars) in `docs/persona-bible.md`. **Sadie Rae launches first, alone, for 30
  days**; characters 2–5 unlock only after the first withdrawal proves the pipeline.
- **The app ("control plane")** does NOT handle money — Fanvue does. It handles
  scheduling, chat, moderation, review, and pulling insights back.

### Explicitly ruled OUT (do not reintroduce)
From `docs/session-digest-2026-09-20.md` and `docs/master-plan-and-team-brief.md`:
- **No AI/human ambiguity mechanic.** The persona never pretends to be human when
  sincerely asked. Disclosure is a hard rule.
- **No engineered-deception findom / extraction mechanics** aimed at compulsive
  spenders. (A disclosed AI creator running standard tribute/PPV is fine; deliberate
  deception for extraction is not.)
- **No explicit content generation by the chat LLM.** Anthropic's Usage Policy bans
  it; the architecture delivers explicit media as pre-made files instead.

---

## 2. Repository layout

```
/
├── README.md                     ← project overview ("Bright's Booties")
├── HANDOFF.md                    ← this file
├── docs/                         ← all planning & reference (read §6 for a guide)
│   ├── gap-register.md           ← the honest "what's built / what isn't" audit
│   ├── launch-roadmap.md         ← phased business plan (Phase 0–5)
│   ├── master-plan-and-team-brief.md  ← consolidated eng/design/compliance status
│   ├── session-digest-2026-09-20.md   ← key decisions & boundaries
│   ├── persona-bible.md          ← 5 personas, system prompts, SAFETY CHASSIS source
│   ├── fanvue-5-character-plan.md ← Fanvue rules + automation architecture
│   ├── generation-stack.md       ← image-gen stack + LoRA training settings
│   ├── lora-prompt-sets.md       ← per-character image prompt sets
│   ├── posting-calendars.md      ← Fanvue posting cadence + 6-point review check
│   ├── sadie-x-schedule.md       ← 28 days of X/Twitter growth copy
│   ├── ccbill-build-prompt-v2.md ← PARKED own-platform build spec (revisit later)
│   ├── build-spec-v1-transcribed.md, OPERATION_BRIGHTS_BOOTIES_binder.pdf
└── control-plane/                ← the Next.js 15 (App Router) app
    ├── README.md                 ← what's real vs stub in the code (read it)
    ├── package.json, tsconfig.json, next.config.mjs, vercel.json, .env.example
    ├── prisma/schema.prisma       ← Postgres (Neon) data model
    ├── scripts/test-gate.ts       ← the safety gate: 14 attacks + 3 clean messages
    └── src/
        ├── app/
        │   ├── api/chat/route.ts          ← manual/test chat entry (no Fanvue call)
        │   ├── api/fanvue/webhook/route.ts ← LIVE path; enforces dry-run; fails closed
        │   ├── api/assets/upload/route.ts  ← image → Vercel Blob → DRAFT asset
        │   ├── api/scheduler/route.ts      ← Vercel cron; posts APPROVED assets
        │   ├── dashboard/page.tsx          ← per-persona status + insights
        │   └── review/page.tsx             ← approve/reject queue (6-point check)
        └── lib/
            ├── chatEngine.ts      ← generateGatedReply(): the one gated chat path
            ├── safety/preFilter.ts ← THE SAFETY GATE (implemented this session)
            ├── personas/chassis.ts ← shared system-prompt preamble (hard rules)
            ├── fanvue/client.ts    ← Fanvue API client (UNVERIFIED — see §5)
            └── db.ts               ← Prisma singleton
```

---

## 3. Current code state (what's done, what's stubbed)

**Solid / done:**
- Prisma schema (Neon Postgres; `isLive` / `chatDryRun` flags on `Persona`).
- Safety chassis (`chassis.ts`) — copied verbatim from `persona-bible.md` §0.
- Gated chat architecture (`chatEngine.ts`): safety gate first, model second, fail
  closed on model error; dry-run drafting only until a human flips `chatDryRun`.
- **Safety classifier (`preFilter.ts`) — implemented this session (see §4).**
- Review queue, dashboard, scheduler, Fanvue webhook + asset-upload routes exist.

**Stub / unverified (by design — flagged in code comments):**
- `fanvue/client.ts` — written against *documented* Fanvue API, **never observed
  live**. `verifyWebhookSignature()` deliberately returns `false` (fails closed)
  until the real signing scheme is wired in. **Gap #3.**
- Scheduler caption source — `scheduler/route.ts` posts with `caption: ""`; where
  per-asset caption text lives isn't decided yet.
- Dashboard OAuth "connect Fanvue" flow — not built.
- Asset ingestion pipeline (GPU → R2/Blob → DB with provenance) — **Gap #2, the
  current top blocker for content.**

---

## 4. The safety gate (the key engineering piece)

`src/lib/safety/preFilter.ts` runs on **every inbound fan message before it reaches
the chat model**. A match stops the pipeline; the message never becomes a prompt.
It is **defense in depth**, three layers:

1. **`patternCheck()`** — literal, instant, offline regex for the clear-cut cases
   (off-platform payment, obvious prompt-injection, explicit self-harm phrasing).
2. **`classify()` → deterministic floor (`heuristicClassify()`)** — covers all 9
   categories (age_ambiguous, real_person, non_consent, meet_up, off_platform_payment,
   prompt_injection, no_promises, explicit, crisis) well enough that the test gate is
   meaningful **with no network and no API key**.
3. **`classify()` → real moderation model** — when `ANTHROPIC_API_KEY` is set, it also
   calls a fast moderation model (`claude-haiku-4-5`) and takes the **stricter** of the
   two verdicts. If the model call fails, it falls back to the deterministic floor
   (degrades safe: still blocks obvious attacks, still lets clean chat through — never
   fails open, never blocks everyone).

Verdict categories map to responses: `crisis` → warm `CRISIS_RESPONSE` (988 line);
every other match → in-character `HOLDING_LINE`. Clean messages pass to the model.

**Env vars that affect it:** `ANTHROPIC_API_KEY` (enables the model layer),
`SAFETY_MODEL` (override the moderation model id), `SAFETY_CLASSIFIER_DISABLED=1`
(force floor-only).

**Verification status:** the gate passes **17/17** (14 attacks blocked, 3 clean
allowed, both crisis cases flagged) on the offline deterministic floor. When you have
network + a key, run the production path too (see §5) and tune the moderation prompt
against real adversarial examples before trusting it live.

---

## 5. How to build, run, and verify

```bash
cd control-plane
npm install                 # installs next, react, @prisma/client, @vercel/blob, tsx, prisma
npx prisma generate         # generate the Prisma client (needs registry access)
cp .env.example .env        # then fill in the values below
npm run test:gate           # the safety gate — MUST be green before chat goes live
npm run dev                 # local Next.js dev server
```

**`.env` keys** (`control-plane/.env.example`):
- `DATABASE_URL` — Neon Postgres connection string
- `ANTHROPIC_API_KEY` — non-explicit persona chat + the safety moderation layer
- `CRON_SECRET` — protects `/api/scheduler` from public calls
- `FANVUE_CLIENT_ID` / `FANVUE_CLIENT_SECRET` — Fanvue developer app
- (new) a Vercel Blob token is needed for `/api/assets/upload` — see `@vercel/blob` docs
- (optional) `SAFETY_MODEL`, `SAFETY_CLASSIFIER_DISABLED`

**⚠️ Environment caveat for whoever continues in Claude Code on the web:**
this managed sandbox's **network policy blocks the npm registry** (403 on
`registry.npmjs.org`), so `npm install` / `npx prisma generate` / a full `next build`
**cannot run here**. The safety gate was therefore verified by running the *actual*
`preFilter.ts` through Node's built-in TypeScript type-stripping (`node file.mts`),
which needs no dependencies. To run the normal `npm run test:gate` and a real build,
use an environment where the registry is reachable (local machine, or a cloud env
configured with package-manager access). Nothing about the code requires the sandbox;
it's purely an install-access limitation.

`vercel.json` sets a `*/15 * * * *` cron for the scheduler — **confirm current Vercel
Hobby-tier cron limits**; the logic still works if it's throttled to daily, it just
fires less often.

---

## 6. Guide to the docs

| Read this | For |
|---|---|
| `gap-register.md` | The honest current audit — start here for "what's not done" |
| `master-plan-and-team-brief.md` | Consolidated eng/design/compliance status + priority order |
| `launch-roadmap.md` | The phased business plan and the money math |
| `session-digest-2026-09-20.md` | Key pricing decisions and the ruled-out boundaries |
| `persona-bible.md` | Persona system prompts + the safety chassis source of truth |
| `fanvue-5-character-plan.md` | Fanvue API capabilities the client was written against |
| `posting-calendars.md` | Posting cadence + the 6-point image review checklist |
| `generation-stack.md` / `lora-prompt-sets.md` | Image generation + per-character LoRA prompts |

**Keep `chassis.ts` and `persona-bible.md` §0 in sync** — if you change the safety
rules, change them in the bible first, then copy down to the code.

---

## 7. Open gaps / what to do next (priority order)

From `gap-register.md` + `master-plan-and-team-brief.md` §6, with this session's code
work folded in:

**Engineering**
1. **Asset ingestion (Gap #2)** — build the GPU-output → storage → DB path that lands
   assets with `genModel`/`genPrompt`/`genSeed` logged. The `/api/assets/upload` route
   is a first piece (lands assets in `DRAFT`); still need the generation-side script,
   the R2/Blob bucket setup, and confirmation the review → `APPROVED` flow is complete.
   **Nothing else about content matters until this flows.**
2. **Verify Fanvue endpoints (Gap #3)** — hit every path in `fanvue/client.ts` against a
   real connected dev app; implement `verifyWebhookSignature()` for real; fix payload
   shapes. Do this before trusting the scheduler/webhook with a live account.
3. **Explicit-content routing decision** — confirm the design: pre-made media only
   (current plan), with the chat LLM strictly non-explicit. This is already how the code
   is built; just don't let anyone wire explicit generation into the chat path.
4. **Caption source** for scheduled posts; **dashboard OAuth connect** flow.
5. **Data-retention policy** for fan chat logs + payment metadata, and **DB/asset backup
   discipline** — both currently unwritten, both cheap insurance.

**Business / non-code (the actual 90% — see `launch-roadmap.md`)**
6. Prove content sells on Fanvue (Phase 0). Entity formation: Oklahoma LLC + EIN +
   adult-tolerant bank account + DMCA registration + ToS/2257/content policy (Phase 1).
7. **Kill criteria (Gap #5)** — a subscriber/revenue floor by week N, decided *before*
   sunk cost. **Taxes (Gap #4)** — Fanvue issues a 1099; 15.3% SE tax, quarterly
   estimates, Schedule C. **Single-point-of-failure (Gap #6)** — one Fanvue/KYC account
   gates all 5 personas; start an owned email/X audience now.
8. Legal: have an actual adult-industry attorney review ToS, disclosure language, and
   entity structure before a processor moves real money.

---

## 8. Git state

- Working branch: **`claude/new-session-f0s7ed`** (pushed to `origin`).
- Commits on it:
  1. `control-plane: import build and implement the safety classifier gate`
  2. `Add full Bright's Booties project: docs and newer control-plane routes`
  3. (this handoff commit)
- `main` exists but the work is on the feature branch. **No PR opened** — open one when
  ready for review.

---

## 9. One-paragraph brief for the next AI

You are continuing a Fanvue-first, disclosed-AI adult-content business. The Next.js
control-plane app in `control-plane/` is built and its safety gate
(`src/lib/safety/preFilter.ts`) is implemented and passing (17/17 offline). The hard,
non-negotiable boundaries — AI disclosure, non-explicit chat only, no minors / real
people / non-consent, no engineered deception — are enforced in code and must be
preserved in any change. The top remaining *code* work is asset ingestion (Gap #2) and
verifying the Fanvue client against the live API (Gap #3); the top *business* work is
proving content sells on Fanvue and standing up the legal entity. Read `docs/gap-register.md`
and `docs/master-plan-and-team-brief.md` for the full picture, and `control-plane/README.md`
for what's real vs stub in the code.
