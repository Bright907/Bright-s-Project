# Fanvue — 5 Automated Characters: Plan & Build Sheet

_2026-09-11. Verified against Fanvue's own help centre, legal pages, and API docs._

---

## 1. The thing that changes the plan

**You cannot open five accounts at once.** Fanvue's own rule:

> Verified AI creators may operate up to **15 accounts** (human creators get 2). Additional accounts are created from Settings without re-verification — but only once **you have made at least one withdrawal from your original account**, have no active warnings, and are under the cap.

So the gate is a completed withdrawal, not a decision. Chained against their payout terms:

| Step | Time |
|---|---|
| KYC (gov ID + selfie, your real identity, one time) | 1–3 days |
| Account #1 live, first sale | your speed |
| Pending period before funds clear | **7 days min, up to 28** |
| Withdrawal processing | up to **10 business days** |
| **Accounts #2–5 unlock** | **~3–6 weeks after first sale** |

That's the real calendar. Build all five on paper now, launch one, get paid once, then clone the machine four times. The platform is forcing the sequencing I'd have argued for anyway — it means character #1 debugs the whole pipeline while the cost of being wrong is 1x instead of 5x.

**Commission:** Fanvue keeps 20%, you keep 80% (promo rates sometimes better for new creators). Better than OnlyFans' 20% with none of the AI ban.

---

## 2. Hard compliance rules — these end accounts

- **AI disclosure is mandatory and must be "clear and prominent"** — bio, captions, or watermark. Not buried.
- **No AI depictions of real people** other than the account owner. No celebrity faces, no face-swaps of anyone who hasn't verified.
- **Nothing resembling a minor.** Every character below is specified as an adult, and every generation prompt must reinforce it.
- **No content lifted from other creators or sites.**
- Moderation is the **"Reasonable Person's Test"**, judged by 3+ moderators. Penalties escalate: warning → removal → earnings deduction → suspension → permanent ban.
- A warning on any linked account **blocks you from creating new ones.** One sloppy post on character #1 freezes the whole roadmap.

---

## 3. The five characters

Built as five **non-overlapping demand pools** — different audiences, different price points, different traffic sources. Five variations on the same 22-year-old blonde is one character with five content bills.

### #1 — "Girl Next Door" — LAUNCH THIS ONE FIRST
- **Audience:** broadest. The default funnel.
- **Aesthetic:** warm, natural light, small-town, minimal makeup, denim and sundresses, golden hour.
- **Voice:** friendly, a little shy, remembers what you told her. Low intensity, high warmth.
- **Sub price:** $9.99/mo — volume play, lowest barrier.
- **Cadence:** 1 feed post/day, 3 PPV/week.
- **Traffic:** X, mainstream-adjacent Reddit, TikTok-style SFW teasers pointing off-platform.
- **Why first:** widest audience, cheapest content to produce, most forgiving of early mistakes. You are debugging the pipeline here, not chasing whales.

### #2 — "Alt / Goth"
- **Audience:** alt scene. Small, rabid, underserved, spends hard.
- **Aesthetic:** black, tattoos, piercings, dark studio lighting, neon accents, band-shirt energy.
- **Voice:** dry, sardonic, teasing. Doesn't chase. Rewards effort.
- **Sub price:** $14.99/mo
- **Cadence:** 5 feed posts/week, 3 PPV/week.
- **Traffic:** alt-scene subreddits, X goth community, Discord.
- **Why:** loyalty per subscriber is the highest of the five. This is your retention anchor.

### #3 — "Luxury / Femme Fatale"
- **Audience:** whales. Few subscribers, large individual spend.
- **Aesthetic:** high fashion, penthouse, silk, jewelry, expensive and cold.
- **Voice:** aloof, commanding, selective. Attention is earned, not given.
- **Sub price:** $24.99/mo + aggressive PPV and tip ladder.
- **Cadence:** 3 feed posts/week, high-ticket PPV, personalised DMs.
- **Traffic:** X, findom/luxury-adjacent communities.
- **Why:** carries revenue on low volume. One whale here outearns 40 subs on character #1.

### #4 — "Gamer / Cosplay"
- **Audience:** enormous and crossover-friendly. Strongest organic reach of the five.
- **Aesthetic:** RGB-lit bedroom, headset, costumes, anime-adjacent, streamer framing.
- **Voice:** bubbly, chaotic, meme-fluent, genuinely into the games.
- **Sub price:** $12.99/mo
- **Cadence:** 1/day, cosplay sets weekly as PPV.
- **Traffic:** best free organic of the bunch — gaming X, cosplay tags, Discord. SFW cosplay travels where nothing else here can.
- **Why:** cheapest customer acquisition. Costume variety also gives you the most content angles per LoRA.

### #5 — "Mature / Confident"
- **Audience:** 35–45 aesthetic. Consistently high-converting and badly underserved — nearly every AI creator defaults to 22.
- **Aesthetic:** grown, expensive-casual, real home, confident posture, warm tones.
- **Voice:** direct, knowing, unhurried, zero games.
- **Sub price:** $17.99/mo
- **Cadence:** 5/week, 2 PPV/week.
- **Traffic:** X, the relevant subreddits, mature-niche affiliates.
- **Why:** the biggest gap between demand and AI-creator supply. Least competition per dollar of the five.

---

## 4. Automation stack — what the API actually gives you

Fanvue's API is first-party and explicitly supports this. **OAuth 2.0**, **100 requests / 60 seconds**, creator account + KYC required to get credentials.

Documented capabilities:
- Create, schedule and pin posts; upload media
- Read unread chats and send replies (they publish an **"Building an Auto-Reply Chatbot"** tutorial)
- Mass messages to fan segments with media
- Webhooks: subscription activation / renewal / deactivation, and payments
- Insights: gross vs net, payment sources, reversals
- Tracking links with custom metadata for per-channel attribution
- Multi-account management from one integration — built for exactly this

### Architecture

```
                  ┌──────────────────────────┐
                  │   Control plane (yours)  │
                  │  Next.js + Postgres      │
                  │  OAuth tokens × 5        │
                  └───────────┬──────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   CONTENT QUEUE         CHAT ENGINE          INSIGHTS
   generate → curate     webhook: new msg     pull earnings
   → tag → schedule      → load persona       → one dashboard
   → POST to Fanvue      → + chat history     → per-character
                         → LLM draft          → P&L
                         → moderation gate
                         → send or escalate
                              │
                      ┌───────┴────────┐
                      │ HUMAN REVIEW   │
                      │ anything flagged│
                      └────────────────┘
```

**Build order:** scheduler first (safest, highest leverage), insights second, chat last. Chat is where a bug talks to a customer in your name.

### The part that must stay human

Do not run all five on unattended autopilot. Fanvue penalties escalate to earnings deductions and permanent bans, and a warning on any linked account **blocks new account creation** — so one runaway bot can freeze the entire roadmap.

Automate: scheduling, posting, first-draft replies, mass-message campaigns, analytics.
Escalate to you: anything the moderation gate flags, any custom request, any complaint, anything mentioning age, real people, or meeting up.

---

## 5. The bottleneck nobody likes hearing

The API isn't the hard part. **Content is.** Five characters is 5× the generation, 5× the LoRA training, 5× the curation.

Per character, minimum viable launch: ~60–80 curated assets (30 feed, 30+ PPV, plus teasers). Five characters ≈ **300–400 assets before you're fully live.**

Which is the second reason to launch one first: you find out what a character actually costs you in GPU hours and editing time before you commit to five of them.

---

## 6. What happens next

**You have to do (I can't touch your accounts):**
1. Fanvue creator account + KYC — your real gov ID and selfie. One time, one identity, all five accounts hang off it.
2. Register a developer app in Fanvue settings → OAuth credentials.
3. Decide which character launches first (recommend Girl Next Door, or Gamer if you want max free traffic).

**I can build once you say go:**
- Full persona documents per character — bio, backstory, speech patterns, boundaries, the LLM system prompt
- The control-plane app against the real API — scheduler, chat engine, moderation gate, insights dashboard
- LoRA training prompt sets and the generation pipeline spec
- Posting calendar and PPV pricing ladder per character
- Bios with compliant AI disclosure baked in
