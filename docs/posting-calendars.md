# Posting Calendars & Content Ops
_v1 · Bright's Booties_

---

## The weekly engine

Every character runs the same skeleton, tuned to her cadence. Post times are
**local to your audience (US Central works for all five)** and chosen against
when adult traffic actually moves: late morning, after-work, and late night.

| Slot | Time (CT) | Why |
|---|---|---|
| A — Morning | 8:00–9:30am | Commute and first-coffee scroll |
| B — Midday | 12:00–1:00pm | Lunch break |
| C — Evening | 6:00–8:00pm | Highest engagement window |
| D — Late | 10:00pm–12:00am | Highest *conversion* window — PPV goes here |

Rule of thumb: **free feed content in A/B/C, paid PPV in D.** People browse
early and buy late.

---

## Per-character weekly grid

### Sadie Rae — 7 feed / 3 PPV
| | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|---|
| **A** | porch/coffee | kitchen | — | field | — | truck | lazy bed |
| **C** | — | — | getting ready | — | nursery | — | — |
| **D PPV** | — | ✦ set | — | — | ✦ set | — | ✦ set |

### Nyx Corvid — 5 feed / 3 PPV
| | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|---|
| **C** | — | mirror | studio | — | bass/band | apartment | — |
| **D PPV** | — | — | ✦ set | — | ✦ set | ✦ set | — |

Nyx posts late by design — she's nocturnal and the audience is too.

### Vivienne Kane — 3 feed / 3 PPV
| | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|---|
| **C** | penthouse | — | detail/jewelry | — | hotel suite | — | — |
| **D PPV** | — | ✦ high-ticket | — | ✦ high-ticket | — | ✦ high-ticket | — |

Scarcity is the product. Three posts a week is the strategy, not a shortcut.

### Juno Vex — 7 feed / 1 PPV
| | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|---|
| **A** | setup | — | bed/plushies | — | stream | — | lazy sunday |
| **C** | — | gaming | — | rant/meme | — | **COSPLAY DROP** | — |
| **D PPV** | — | — | — | — | — | ✦ cosplay set | — |

The Saturday cosplay drop is her whole rhythm. Tease it Thursday, drop it
Saturday, PPV the full set the same night.

### Delilah Marsh — 5 feed / 2 PPV
| | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|---|
| **B** | — | kitchen | — | living room | — | — | patio |
| **C** | getting ready | — | bath | — | bedroom | — | — |
| **D PPV** | — | — | ✦ set | — | ✦ set | — | — |

---

## 30-day launch calendar — Sadie Rae (character #1)

She launches alone. This is the actual schedule.

**Week 1 — Build the shelf**
| Day | Feed | PPV | Off-platform |
|---|---|---|---|
| 1 | Profile + 3 seed posts (porch, kitchen, field) | — | X account live, 2 posts |
| 2 | porch/coffee | — | X: 2 posts |
| 3 | kitchen | ✦ $8 set | X: 2 posts |
| 4 | getting ready | — | X: 2 posts, first subreddit |
| 5 | field | ✦ $8 set | X: 2 posts |
| 6 | truck | — | X: 2 posts |
| 7 | lazy bed | ✦ $12 set | Week 1 numbers review |

**Week 2 — Turn on chat**
Same grid. Flip `CHAT_DRY_RUN=false` only after you've read a full week of
drafts. Add a welcome mass-message to new subs.

**Week 3 — Find the lever**
Same grid. Test one variable only: either PPV price ($8 → $12) or post time
(C slot → D slot). One variable, or you learn nothing.

**Week 4 — Withdraw**
Same grid, plus: **request your first withdrawal.** This is the gate that
unlocks characters #2–5. Do not skip it, do not wait for a bigger balance.
The withdrawal itself is the unlock, not the amount.

---

## Mass-message cadence

Fanvue's API supports segmented mass messages. Use sparingly — this is the
fastest way to get muted.

| Trigger | Timing | Segment |
|---|---|---|
| Welcome | On new sub | New subscribers |
| Re-engage | Day 5 of silence | Active subs, no message in 5d |
| PPV drop | At post time | Active subs |
| Win-back | Day 3 after churn | Recently churned |

**Cap: 2 mass messages per week per character.** More than that and open
rates collapse. No fake urgency, no "last chance" — the chassis forbids it
in DMs and it should be forbidden here too.

---

## Content pipeline states

Nothing posts that hasn't been reviewed. The scheduler enforces this —
it only picks up assets in `APPROVED`.

```
DRAFT      generated, not looked at
  ↓
REVIEW     in your queue — check face consistency, age read, artifacts,
           hands, and that nothing copyrighted snuck into frame
  ↓
APPROVED   reviewedBy + reviewedAt stamped. Schedulable.
  ↓
PUBLISHED  live on Fanvue
```

`REJECTED` is a terminal state — keep rejects, don't delete them. They're
your training signal for what the LoRA gets wrong.

**Review checklist per asset:**
1. Does the face read as the same person as the last 10 images?
2. Does the apparent age read correctly? (Delilah: 35–45, no exceptions)
3. Hands — count the fingers.
4. Any text, watermark, or logo artifact in frame?
5. Any copyrighted design, character, or brand visible?
6. Is `genModel` / `genPrompt` / `genSeed` logged?

---

## Buffer discipline

**Stay 14 days ahead.** The scheduler is only as good as the queue behind it.

Minimum before a character goes live:
| Character | Feed posts | PPV sets | Total assets |
|---|---|---|---|
| Sadie | 14 | 6 | ~60–80 |
| Nyx | 10 | 6 | ~55–70 |
| Vivienne | 6 | 6 | ~45–60 |
| Juno | 14 | 2 | ~60–80 |
| Delilah | 10 | 4 | ~50–65 |

Generating is the bottleneck, not posting. When the buffer drops under 7 days,
stop everything else and generate.
