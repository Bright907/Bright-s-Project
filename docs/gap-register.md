# Gap Register — what's built, what isn't
_2026-09-12. Honest audit. Update as things close._

## Built and usable

| Piece | Where | State |
|---|---|---|
| Original spec + critique | `build-spec-v1-transcribed.md` | done |
| Own-platform build prompt (CCBill) | `ccbill-build-prompt-v2.md` | **parked** — revisit after Fanvue revenue |
| Phased business roadmap | `launch-roadmap.md` | done |
| Fanvue rules + automation architecture | `fanvue-5-character-plan.md` | done |
| 5 personas + LLM system prompts + safety chassis | `persona-bible.md` | done |
| LoRA prompt sets | `lora-prompt-sets.md` | done |
| Generation stack + training settings | `generation-stack.md` | done |
| Fanvue posting cadence | `posting-calendars.md` | done |
| X growth schedule, 28 days of copy | `sadie-x-schedule.md` | done |
| Control plane app | `control-plane.zip` | code done, **endpoints unverified** |
| 28-step execution checklist | "Zero to First Withdrawal" artifact | done |

---

## Blocking gaps — these stop the operation

### ~~1. The image generation stack~~ — CLOSED 2026-09-12
See `generation-stack.md`. SDXL-family checkpoint (FLUX.1 dev is non-commercial), A5000 pod, ComfyUI + kohya_ss, full training hyperparameters, ~$4 per character.

### 2. Asset ingestion — no path from GPU to Fanvue
The control plane assumes assets already sit in R2 with `genModel`, `genPrompt` and `genSeed` logged and `state = APPROVED`. Nothing does that. Missing: an upload script, a review UI that actually approves (the dashboard only *shows* flags), and the R2 bucket setup.

400 images have to get from a pod to a database somehow. Right now that's manual and unbuilt.

### 3. Fanvue endpoint verification
`src/lib/fanvue/client.ts` paths follow Fanvue's documented capabilities but were never observed against the live API — their full reference sits behind the developer portal. Flagged in the README; still outstanding. Verify every path before trusting the scheduler.

---

## Decision gaps — these cost money or judgment

### 4. Taxes
Fanvue issues a 1099. Self-employment tax is 15.3% on net, quarterly estimated payments apply, Schedule C filing. Nothing written.

### 5. Kill criteria
No rule for when Sadie has failed. Without a number agreed in advance, week 10 becomes sunk-cost grinding on a dead character. Needs: a subscriber and revenue floor by week N, and what happens if it isn't met — pivot archetype, change channel, or stop.

### 6. Single point of failure
Everything routes through one Fanvue account tied to one KYC identity. If that account is actioned, all five characters die at once. No contingency written.

---

## Content gaps — quality, not blocking

7. **Mass-message copy** — cadence specified (welcome / re-engage / PPV / win-back), actual messages not written, for any of the five.
8. **PPV pricing ladder** — sub prices set, but the per-set pricing logic and tip ladder aren't laid out.
9. **Reddit** — named as the #2 free channel, zero specifics. Which subs, their rules, what gets you banned.
10. **Characters 2–5 launch assets** — X schedules and LoRA seed plans exist only for Sadie.

---

## Closing order

**2 is now the only thing blocking content.** 3 before the scheduler is trusted with a live account. 4 and 5 before the first dollar, not after.
