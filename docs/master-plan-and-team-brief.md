# Bright's Booties — Master Plan & Team Brief
_Consolidated 2026-09-20 · engineering + design + compliance, folding in this session's findings_

## Scope — what this builds on, what it doesn't

This plan sits on top of the Fanvue-first strategy already locked in: control plane built, 5 personas speced, bootstrap-on-Fanvue-then-migrate-fans-to-owned-platform. Two things explored earlier in this session are **not** part of it — the "never confirm if it's AI or a human" ambiguity toggle, and findom mechanics purpose-built to extract from compulsive spenders. Full reasoning is in the session digest already sitting in this project; not re-litigating it here, just marking the boundary so this doc doesn't read as walking it back.

Vivienne Kane's existing findom-flavored persona and pricing (persona-bible.md) stand as-is — a disclosed AI creator running standard tribute/PPV content is a normal, legitimate adult-content business model. The pivot doesn't touch that.

**Legal note:** everything in Section 4 is research and drafting, consolidated from public policy/legal sources — not a substitute for an actual adult-industry attorney reviewing your ToS, disclosure language, and entity structure before a processor starts moving real money. That's already implied in launch-roadmap.md's Phase 1; restating it here because this doc leans harder into the legal side than the others do.

---

## 1. Where things actually stand

Control plane is built (scheduler, gated chat engine, two-way moderation gate, review queue, insights dashboard) against the Fanvue API. Five personas are fully speced with system prompts, LoRA prompt sets, and posting calendars. Sadie Rae launches first, alone, for 30 days — everything debugs on one account before the withdrawal gate unlocks characters 2–5. A 27-step runbook exists to first withdrawal. This session added: corrected pricing (the $75/mo tier was ~5x market), the Anthropic API constraint below, and the Apple 0%-external-payment finding.

---

## 2. Engineering

### The Anthropic wall changes one piece of the architecture
Claude can run the persona chat engine for non-explicit interaction — banter, scheduling, in-character responses, moderation triage. It cannot generate the explicit paid tier; Anthropic's Usage Policy bans sexually explicit content generation outright, no adult opt-out. Two paths: deliver explicit content as pre-made photo/video (which the generation-stack pipeline already produces) rather than live chat, or swap a different LLM vendor in for that one piece. Either way, this is a real code change to the chat engine's routing logic — worth a dedicated Claude Code session against the control-plane repo rather than something to spec fully in a planning doc.

### Still-open from the existing gap register
- **Asset ingestion** (gap #2) — no path yet from GPU output to Fanvue with `genModel`/`genPrompt`/`genSeed` logged and state set to `APPROVED`. Still the actual current blocker, nothing's changed here since the last audit.
- **Fanvue endpoint verification** (gap #3) — `client.ts` paths were written against documented capabilities but never observed live. Verify before trusting the scheduler with a real account.

### Two things not written down anywhere yet
- **Data retention policy for fan chat logs and payment metadata.** What's stored, how long, who can access it. This matters concretely: the OnlyFans chatter class actions researched earlier this session turn substantially on exactly this — intimate conversations reaching people the fan didn't expect. A written policy is cheap insurance.
- **Backup discipline for the control-plane DB and asset library.** The LoRA versioning practice (`sadie-v1`, `sadie-v2`, never overwrite) already exists — extend the same discipline to the Postgres data and the curated asset folders, so a bad deploy or a dead drive doesn't erase the content backlog you spent weeks building.

---

## 3. Design

### AI disclosure needs a UI treatment, not just bio copy
The bios in persona-bible.md handle the "clear and prominent" disclosure requirement at the profile level. It hasn't been designed *inside* the chat window itself — a small persistent label near the character's name is a safer bet than relying on someone having read the bio once, and it's cheap to build now versus retrofitting after a platform flags it.

### The buyer funnel hasn't been wireframed
Teaser → paywall → tier selection → token top-up is described in this session's pricing discussion but nothing's been laid out visually. Worth a first pass before launch — specifically, how a fan sees *what they're about to unlock* before paying, given the 3-explicitness-tier metering decided this session (replacing the original per-body-part idea). A blur-intensity or preview-length convention tied to tier needs an actual screen, not just a policy.

---

## 4. Compliance checklist (consolidated — not legal advice)

| Item | Needed for Fanvue phase? | Status / cost |
|---|---|---|
| Oklahoma LLC | Recommended now — income should run through an entity | ~$100 filing |
| EIN | Recommended now | Free |
| Business bank account | Recommended now | $0–25/mo, must tolerate adult deposits |
| DMCA agent registration | Recommended now | $6 |
| ToS / Privacy / 2257 statement / content policy | Recommended now (Fanvue also has its own) | $0–300 |
| Payment processor (CCBill/Segpay) | Not needed — Fanvue handles this | Own-platform phase only: ~$1,000/yr + 10.8–14.5% |
| Age verification vendor | Not needed — Fanvue handles this | Own-platform phase only |
| Taxes | Applies now — Fanvue issues a 1099 | 15.3% self-employment tax on net, quarterly estimated payments, Schedule C |
| AI disclosure law compliance (NY/CA/OR/WA) | Applies to any AI-persona chat, any phase | Handled by design via disclosure, not by ambiguity |

---

## 5. New gaps this session surfaced

- **Owned-audience mitigation for gap #6 (single point of failure).** Everything currently routes through one Fanvue account tied to one KYC identity — if it's actioned, all five characters go dark at once. Concrete fix: start building an off-platform list (email capture, or lean harder on the X account as a durable channel) now, before you need it, not after an account gets flagged.
- **Kill criteria (gap #5).** Still nothing written. Best set before there's any sunk cost pulling the decision — a subscriber/revenue floor by week N, and what happens if Sadie doesn't hit it.
- **Insurance.** Worth a look — general liability or E&O coverage for a content business. Haven't researched current options for this specifically 🤷 — flagging as open, not researched yet.
- **Taxes (gap #4).** Still open, no plan written despite being flagged since the last audit.

---

## 6. Priority order, updated

1. Close asset ingestion (gap #2) — nothing else matters until content flows GPU → Fanvue
2. Verify Fanvue endpoints (gap #3) before trusting the scheduler live
3. Decide the explicit-content routing fix (pre-made media vs. alternate LLM vendor) before Sadie's chat goes live
4. Write the data retention policy and the kill criteria — both cheap, both currently blank
5. Entity formation (LLC/EIN/bank) in parallel — doesn't block launch, but income is already about to exist
