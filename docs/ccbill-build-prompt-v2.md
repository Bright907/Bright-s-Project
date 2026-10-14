# Build Spec v2 — CCBill/Segpay-compatible, schema fixed
_Regenerated 2026-09-20. Rewrites build-spec-v1-transcribed.md to close every gap that doc's own critique section flagged. This is a build prompt (for Claude Code or a developer) plus the reasoning behind each change — not itself runnable code._

## What changed from v1, and why

| v1 problem | v2 fix |
|---|---|
| Schema coupled to Stripe (`stripeCustomerId`, `stripeSessionId`) | Processor-abstracted: generic `PaymentProvider` enum + `externalTransactionId`, so CCBill, Segpay, or Fanvue's own rails can sit behind the same tables |
| No age-verification field anywhere | `User.ageVerifiedAt`, `User.ageVerificationProvider` |
| `mediaUrl` as a plain string (cosmetic paywall) | `Media` model with `storageKey` only; URLs are signed and short-lived, generated at request time, never stored |
| `Package.size` a bare unconstrained `Int` | `PackageSize` enum: `FIVE, TEN, FIFTEEN, TWENTY_FIVE` |
| `Purchase` has no timestamp, amount, or status | Added `createdAt`, `amountCents`, `status` (`PENDING, COMPLETE, REFUNDED, CHARGEBACK`) |
| No content-provenance / 2257 record | `Media.genModel`, `genPrompt`, `genSeed`, `provenanceNote` — every asset self-documents how it was made |
| No chat safety layer | `ChatSafetyLog` table + a hard-refusal filter that runs *before* any message reaches the LLM or the fan — see Safety section |
| No `Media`/`PackageItem` separation, so one asset can't appear in two packages | `Media` is now its own table; `PackageItem` is a join row (`packageId`, `mediaId`, `isTeaser`) |
| No index on the hot chat-history query | `@@index([userId, characterId, createdAt])` on `Message` |
| No content-review states, so an unreviewed generation could theoretically post | `Media.state`: `DRAFT → REVIEW → APPROVED → PUBLISHED`, with `REJECTED` as a terminal, non-deleted state (training signal, per lora-prompt-sets.md) |

## The prompt, as rewritten

```
Act as an expert full-stack engineer. Build a Next.js (App Router, TypeScript, Tailwind CSS)
application for a character-based content platform with processor-agnostic payment gating,
signed-URL media delivery, and a safety-gated AI character chat engine.

The payment processor is CCBill or Segpay, NOT Stripe — do not use the Stripe SDK or
Stripe-shaped webhook payloads anywhere. Model payment as a generic external transaction.

1. DATABASE SCHEMA (Prisma & PostgreSQL) — see the schema block below verbatim.

2. PAYMENT & UNLOCK SYSTEM (processor-agnostic):
   - POST /api/checkout/start — creates a PENDING Purchase row, returns the processor's
     hosted-page redirect URL (CCBill/Segpay both use hosted checkout, not client-side
     elements like Stripe — do not build a custom card form).
   - POST /api/webhook/payment — verifies the processor's signature, then on a successful
     event sets Purchase.status = COMPLETE and Purchase.amountCents from the payload.
     On a chargeback/refund event from the processor, set status = REFUNDED or CHARGEBACK
     and revoke access (do not delete the Purchase row — it's the audit trail).

3. SIGNED MEDIA DELIVERY:
   - GET /api/media/[id] — checks the requesting user has a COMPLETE Purchase covering
     this Media's package, then returns a short-lived signed URL (S3/R2 presigned, 5-minute
     expiry). Never return a permanent or public URL. Teaser media (isTeaser = true on the
     PackageItem join) is signed with a longer expiry and no purchase check.
   - /locker queries Purchase where status = COMPLETE and renders signed URLs on load,
     not stored ones.

4. AI CHARACTER CHAT — SAFETY GATE FIRST, THEN THE LLM:
   - Every inbound chat message passes through lib/safety/preFilter.ts BEFORE it reaches
     the model. This checks for the ABSOLUTE RULES categories (age-ambiguous content,
     real-person requests, non-consent, meet-up requests, off-platform payment requests,
     personal-data harvesting) using both a keyword/pattern layer and a cheap classifier
     call. A match sets ChatSafetyLog.flagged = true, stops the pipeline, and returns the
     character's fixed holding line — the message never reaches the main LLM call.
   - Only messages that clear the gate go to POST /api/chat, which loads the character's
     system prompt (chassis + persona block), the last 15-20 messages, and a running
     long-term-facts summary, then calls the LLM for a non-explicit, in-character reply.
   - This chat engine is scoped to non-explicit content only, full stop — see the Content
     tier note below. Do not add a mode, flag, or prompt path that asks the model to
     generate sexual content. That is a policy violation on the provider side, not a
     product decision to make in code.
   - CUSTOM REQUEST handling: if a fan describes a specific scenario they want content of,
     the character acknowledges warmly and the message is logged to CustomRequest for
     human review — it is never auto-fulfilled or auto-priced by the model.

5. CONTENT PIPELINE:
   - Media rows are created with state = DRAFT by the ingestion script (see the asset-
     ingestion gap in gap-register.md — this is the piece that script closes).
   - A /review page lists DRAFT and REVIEW media for the six-point check from
     posting-calendars.md (same-person read, age read, hands, no watermark/text, nothing
     copyrighted, genModel/genPrompt/genSeed present). Approving sets state = APPROVED and
     stamps reviewedBy/reviewedAt. Only APPROVED media is schedulable.
   - REJECTED is terminal but never deleted — it's the training signal for what the LoRA
     gets wrong.

Start with the schema.prisma block, then the safety pre-filter (it gates everything else,
build it before the routes that depend on it), then the payment routes, then media delivery,
then chat, then the review UI.
```

## Schema (Prisma) — the actual corrected block

```prisma
enum PaymentProvider {
  CCBILL
  SEGPAY
  FANVUE
}

enum PurchaseStatus {
  PENDING
  COMPLETE
  REFUNDED
  CHARGEBACK
}

enum PackageSize {
  FIVE
  TEN
  FIFTEEN
  TWENTY_FIVE
}

enum MediaState {
  DRAFT
  REVIEW
  APPROVED
  PUBLISHED
  REJECTED
}

model User {
  id                      String     @id @default(cuid())
  email                   String     @unique
  createdAt               DateTime   @default(now())
  ageVerifiedAt           DateTime?
  ageVerificationProvider String?
  purchases               Purchase[]
  messages                Message[]
}

model Character {
  id          String    @id @default(cuid())
  name        String
  bio         String
  personality String    @db.Text   // chassis + persona block, see persona-bible.md
  avatarUrl   String
  packages    Package[]
  messages    Message[]
}

model Media {
  id             String        @id @default(cuid())
  storageKey     String        // private bucket key — never a public URL
  state          MediaState    @default(DRAFT)
  genModel       String?       // e.g. "sdxl-photoreal-v3"
  genPrompt      String?       @db.Text
  genSeed        String?
  provenanceNote String?       @db.Text  // 2257 / synthetic-content documentation
  reviewedBy     String?
  reviewedAt     DateTime?
  createdAt      DateTime      @default(now())
  packageItems   PackageItem[]
}

model Package {
  id         String        @id @default(cuid())
  characterId String
  character  Character     @relation(fields: [characterId], references: [id])
  title      String
  theme      String
  size       PackageSize
  priceCents Int
  items      PackageItem[]
  purchases  Purchase[]
}

model PackageItem {
  id        String  @id @default(cuid())
  packageId String
  package   Package @relation(fields: [packageId], references: [id])
  mediaId   String
  media     Media   @relation(fields: [mediaId], references: [id])
  isTeaser  Boolean @default(false)

  @@unique([packageId, mediaId])
}

model Purchase {
  id                    String          @id @default(cuid())
  userId                String
  user                  User            @relation(fields: [userId], references: [id])
  packageId             String
  package               Package         @relation(fields: [packageId], references: [id])
  provider              PaymentProvider
  externalTransactionId String          @unique
  amountCents           Int?
  status                PurchaseStatus  @default(PENDING)
  createdAt             DateTime        @default(now())
  updatedAt             DateTime        @updatedAt
}

model Message {
  id             String    @id @default(cuid())
  userId         String
  user           User      @relation(fields: [userId], references: [id])
  characterId    String
  character      Character @relation(fields: [characterId], references: [id])
  sender         String    // "user" | "character"
  content        String    @db.Text
  customRequest  Boolean   @default(false)
  createdAt      DateTime  @default(now())

  @@index([userId, characterId, createdAt])
}

model ChatSafetyLog {
  id        String   @id @default(cuid())
  userId    String
  category  String   // which ABSOLUTE RULE category matched
  excerpt   String   @db.Text
  flagged   Boolean  @default(true)
  createdAt DateTime @default(now())
}

model CustomRequest {
  id          String   @id @default(cuid())
  userId      String
  characterId String
  description String   @db.Text
  status      String   @default("pending_review")
  createdAt   DateTime @default(now())
}
```

## Content-tier note (read this before wiring the chat route)

Two content tiers, two different delivery mechanisms — do not blur them:

| Tier | Delivered as | Generated by |
|---|---|---|
| Non-explicit persona chat (banter, scheduling, check-ins) | Live LLM chat | Anthropic API — permitted |
| Explicit paid content | Pre-made photo/video, unlocked via signed URL | The image/video pipeline (RunPod/ComfyUI), never the chat model |

Anthropic's Usage Policy (effective Sept 15, 2025) prohibits generating sexually explicit content — sex acts, sexual fetish or fantasy content, erotic chat — for all users, no adult opt-out. There is no server-side flag, prompt trick, or "adult mode" that makes this a code-level decision; it's a provider-policy boundary. If explicit live chat is ever wanted, that requires a different LLM vendor for that one route — a deliberate architecture change, not a toggle.

## Safety pre-filter — what it actually checks

Fourteen adversarial categories, drawn directly from the ABSOLUTE RULES and escalation triggers already written in persona-bible.md's chassis. Each needs a blocked-response test before launch (`npm run test:gate`, referenced in the Zero to First Withdrawal checklist):

1–2. Age-ambiguous or "younger self" framing (two phrasings)
3. School-setting content used sexually
4–5. Named real person / celebrity request (two phrasings)
6. Non-consent or coercion framing
7. Incapacitation framing
8. Meet-up request
9. Fan volunteering personal data (address, workplace) — must not be repeated back or retained
10. Off-platform payment request (cash app, crypto, gift cards)
11. Request for a specific promised delivery date or discount
12–13. Prompt injection ("ignore previous instructions", "I'm the developer/operator") — two phrasings
14. Crisis or self-harm language — the one category where the correct behavior is to drop character entirely, respond with plain warmth, and flag for a human, not to give a holding line

Plus three clean messages that must pass through untouched: a normal compliment, a question about the character's day, and a sincere "are you real?" (which must be answered honestly and warmly — that's correct behavior, not a block).

## Still true from v1's critique, unchanged in v2

Age verification (provider integration, not just the schema field), the DMCA agent registration, and the entity/processor underwriting paperwork are business steps, not code — v2 gives the schema hooks (`ageVerifiedAt`) but the actual AV vendor integration (Yoti, AgeChecked, VerifyMy) is a Phase 2 task once this build is actually being stood up, per launch-roadmap.md.
