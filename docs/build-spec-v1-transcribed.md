# Build Spec v1 — transcribed from Gemini screen recording

_Captured 2026-09-11 from a 29-second screen recording of Gemini (Flash-Lite Extended). Transcribed visually, frame by frame._

## The prompt as written

```
Act as an expert full-stack engineer. Build a complete Next.js (App Router, TypeScript,
Tailwind CSS) application for a character-based digital media platform featuring
instant-gratification content bundles, secure media gating, Stripe payment integration,
and a persistent AI character chat engine.

Please implement the following architecture and core features step by step:

1. DATABASE SCHEMA (Prisma & PostgreSQL):
- Set up `prisma/schema.prisma` with the following models:
  - User: id, email, stripeCustomerId, relations to Purchases and Messages.
  - Character: id, name, bio, personality, avatarUrl, relations to Packages and Messages.
  - Package: id, characterId, title, theme, size (Int: 5, 10, 15, or 25 items), price,
    previewUrl (1 teaser preview item).
  - PackageItem: id, packageId, mediaUrl, isTeaser (Boolean).
  - Purchase: id, userId, packageId, stripeSessionId (unique).
  - Message: id, userId, characterId, sender ("user" or "character"), content,
    customRequest (Boolean), createdAt.

2. PAYMENT & INSTANT UNLOCK SYSTEM (Stripe):
- Create a Next.js API route `/api/checkout` that initiates a Stripe checkout session for
  a selected package, passing metadata (`packageId`, `userId`).
- Create a webhook endpoint `/api/webhook` to listen for `checkout.session.completed`.
  Upon a successful payment, automatically record the transaction in the `Purchase` table
  to instantly unlock the content for the user.

3. SECURE MEDIA GATING & LOCKER:
- Build a user content locker page (`/locker`) that queries the `Purchase` table and
  displays all fully unlocked media bundles.
- Implement a component for character profiles (`/character/[id]`) that showcases public
  teaser media (blurred or preview-locked until purchased) and selectable package tiers
  (5, 10, 15, or 25 items).

4. AI CHARACTER CHAT & CUSTOM REQUEST ENGINE:
- Create a chat interface (`/chat/[characterId]`) and backend API route `/api/chat`.
- The chat backend must fetch recent conversation history, load the character's persona
  and backstory, and interact with an LLM to maintain persistent, context-aware
  conversational memory.
- Support custom content requests where users can ask for specific scenarios in chat,
  which the character acknowledges and funnels into the content fulfillment workflow.

Please start by creating the `prisma/schema.prisma` file and setting up the core
directory structure, followed by the API routes and frontend components.
```

## Stack as specified

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma ORM + PostgreSQL
- Stripe Checkout + webhooks for unlock
- Unnamed LLM for character chat

## Known gaps in the spec (as of v1)

These are not in the prompt and need to be decided:

1. **Payment processor.** Stripe's Prohibited Businesses list explicitly bars "pornography and other mature audience content … designed for the purpose of sexual gratification," "adult live-chat features," and "any artificial-intelligence generated content that meets the above criteria." An adult build on Stripe gets terminated with a rolling reserve on funds. Adult-industry processors (CCBill, Epoch, Segpay, Verotel, CURO) are the standard route. This is a foundational choice — the `Purchase`/`stripeSessionId` schema is processor-coupled and should be abstracted before it's written.
2. **Age verification.** Post *FSC v. Paxton* (SCOTUS, June 2025), roughly two dozen US states require age assurance for sites with a material share of adult content; the UK Online Safety Act has its own regime. Needs a provider integration (e.g. Yoti, AgeChecked, VerifyMy) and geo-routing, plus a decision on which states/countries to serve.
3. **2257 record-keeping.** 18 U.S.C. § 2257 attaches to depictions of actual human performers. Wholly synthetic content sits in a gray zone; anything trained on or derived from a real person does not. Needs a documented content-provenance policy.
4. **Media storage and gating.** The schema stores `mediaUrl` as a plain field. A raw public URL is not gating — needs signed, short-lived URLs (S3/R2 presigned or Mux signed playback) plus hotlink and download protection, otherwise the paywall is cosmetic.
5. **Chargeback / refund posture.** Digital instant-unlock has the industry's worst chargeback profile. Needs descriptor strategy, a purchase-receipt trail, and a refund policy written before launch.
6. **Chat safety layer.** The "custom request" flow lets users type arbitrary scenarios that get funneled into fulfillment. Needs a hard refusal filter at intake (minors, non-consent, real identifiable people) that is logged and auditable — both for the LLM provider's ToS and for the processor's underwriting.
7. **Character IP provenance.** Where do the characters come from? Affects both the 2257 answer and the LLM provider's terms.

## Schema notes

- `Package.size` is a bare `Int` with four legal values (5/10/15/25) — should be an enum or constrained.
- `Purchase` has no timestamp, no amount-paid, and no status field. Refunds and disputes cannot be represented.
- `Message` has no index hinted on `(userId, characterId, createdAt)` — that's the hot query for chat history and will need one.
- No `Media`/asset table separate from `PackageItem` — the same asset cannot appear in two packages without duplication.
- No age-verification status on `User`.
