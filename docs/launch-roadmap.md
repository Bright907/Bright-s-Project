# Bright's Booties — Launch Roadmap

_Written 2026-09-11. Answers: what does it actually take to get this up, running, and making money._

## The reframe

The app is about 10% of this. Claude Code can build the whole thing in a weekend. The other 90% is payment approval, content supply, age verification, and traffic — and none of it is code.

Build the app first and you own a vending machine with nothing in it, no coin slot, and no foot traffic.

Order of operations below is the order that stops you spending money on the wrong thing.

---

## Phase 0 — Prove it sells before you build it

**Cost: ~$0. Time: 60 days. Do this first.**

Run one or two characters on a platform that already solved payments, age verification, and traffic — Fanvue, Loyalfans, ManyVids. They take roughly 15–20%. You pay nothing up front.

You are buying one piece of information: **does this content move?**

If you can't sell on a site that already has buyers walking past, you will not sell on a site with zero traffic. If it does move, you now have revenue, a real content library, and a track record — which is also what a processor's underwriting department wants to see.

> You don't build a restaurant to find out whether people like your cooking. You sell at the farmers market first, and you build the restaurant with the money and the regulars you got there.

Owning the whole stack is what you do to stop paying a 20% cut on revenue that already exists. It is not the on-ramp.

---

## Phase 1 — Business skeleton

**Cost: ~$150–400. Time: 2–4 weeks. Runs parallel to Phase 0.**

| Item | Cost | Why |
|---|---|---|
| Oklahoma LLC | ~$100 filing | Liability shield; processors are cold on sole proprietors in adult |
| EIN | Free | Needed for the bank account |
| Business bank account | $0–25/mo | Must be a bank that tolerates adult deposits — call and ask before applying |
| DMCA agent registration | $6 | Copyright Office. Cheap safe harbor |
| ToS, Privacy Policy, 2257 statement, content policy | $0–300 | Adult-specific. Processors ask for these |

**Write your content-provenance policy down and keep it.** Where every asset came from, documented. 100% synthetic, no real-person likenesses, no ambiguous ages, ever. This is not paperwork for its own sake — it is the difference between a business and a criminal exposure, and it is the first thing underwriting asks about.

---

## Phase 2 — Payments

**Cost: $1,000/yr + 10.8–14.5% per transaction. Time: 4–8 weeks. Start early.**

Apply to **CCBill and Segpay at the same time.** Approval is not guaranteed and single-threading this can cost you two months.

The cost reality, and it's the single biggest number in this plan:

| | Stripe (unavailable to you) | CCBill |
|---|---|---|
| Per transaction | 2.9% + 30¢ | **10.8% – 14.5%** |
| Annual fee | $0 | **$1,000** (adult entertainment accounts) |
| Setup / monthly | $0 | $0 |
| On termination | — | Reserve + balance held 6 months |

That ~11-point spread is the price of admission to this industry. Build it into your pricing from day one, don't discover it later. 🛑 Rates are from a third-party review, ~78% confidence — get CCBill to confirm your rate and your reserve percentage in writing before you sign.

**Fallback while you wait:** crypto (NOWPayments, CoinPayments). No underwriting, works immediately, but realistically only 1–3% of buyers will use it. It is a bridge, not a plan.

---

## Phase 3 — Content supply

**This is the actual business. Everything else is plumbing.**

The v1 spec builds the store. It says nothing about inventory. You need a library before you have a product.

- **Generation stack:** every major commercial image/video model prohibits NSFW in its terms. That means open weights on your own or rented GPU — RunPod or Vast.ai, roughly $0.30–0.50/hr for a 4090-class card. 🛑 ~70% confidence on current pricing, check live.
- **Character consistency is the hard problem.** A character nobody recognises from one image to the next has no fanbase. That means a trained LoRA per character. This is the craft, and it's where the time goes.
- **Minimum viable catalog:** 3 characters × 4 tiers, up to 25 items each ≈ 200–300 curated assets before you open the doors. Budget weeks, not days.
- Everything gets a provenance record as it's made, not retroactively.

---

## Phase 4 — The app

**Cost: $0–25/mo. Time: a weekend with Claude Code, once Phases 1–3 exist.**

The rewritten build prompt (CCBill + all schema fixes) is in this project as `claude/ccbill-build-prompt-v2.md`.

Infrastructure, all with usable free tiers at launch scale:

- **Vercel** — Next.js hosting
- **Neon** or **Supabase** — Postgres
- **Cloudflare R2** — media storage, signed URLs, no egress fees (this matters a lot when you're serving video)

---

## Phase 5 — Traffic

**The forever job, and the part that actually decides whether this works.**

You are locked out of every cheap advertising channel: Google Ads, Meta, TikTok, most of Reddit's promo surface. That is not a workaround problem, it's a structural fact of the industry.

What's left:

- **X / Twitter** — still permits adult accounts, still the main organic channel
- **Reddit NSFW subs** — read each sub's rules, most ban promo outright, a few don't
- **Adult ad networks** — TrafficJunky, ExoClick. Paid, and you'll burn money learning
- **Affiliates** — CCBill has an affiliate system built in. They take 50–60%, but they deliver buyers, not browsers. For a solo operator with no ad budget this is usually the highest-leverage channel
- **SEO** on long-tail character and niche terms — slow, compounding, free

---

## The money math, honestly

At $15 average order and 2% conversion (generous for cold adult traffic):

```
10,000 visitors  →  200 sales  →  $3,000 gross
  less ~12% processing                 -$360
  less age-verification checks       -$100–300   🛑 estimate
  less GPU + hosting                  -$50–150
  less chargebacks (adult runs high)    -$100+
  less the $1,000/yr fee, amortized      -$85
                                     ─────────
                             net  ≈  $2,000–2,300
```

And 10,000 targeted adult visitors a month is not free and not easy. Most solo AI-companion sites never clear $500/month. That is the base rate you are betting against — plan like it, and let the numbers surprise you upward instead of the other way.

---

## The one change I'd push hardest

**Your v1 spec sells one-time bundles only. Switch to membership-first.**

One-time sales are a treadmill: every dollar next month requires a brand new sale. You wake up on the 1st at zero, every month, forever.

CCBill's entire infrastructure is built around rebills — that's what the platform is *for*. Recurring revenue is what makes adult sites survivable.

- **Monthly membership** — chat access plus a steady drip of new content
- **À la carte bundles** — on top, for the whales

Same codebase. The v2 prompt already includes a `Subscription` model for exactly this. The business changes from "sell 200 things every month, forever" to "keep 200 people subscribed" — and those are not remotely the same difficulty.

---

## Blunt version

Capital is your scarce resource, so spend it last and in the right order.

1. Phase 0 and Phase 1 now — costs almost nothing, tells you almost everything
2. Do **not** spend $1,000 on CCBill registration or weeks of GPU time until content has proven it sells somewhere that already has buyers
3. The platform build is the reward for proven demand, not the way in
4. Go membership-first, not bundle-first

The code is the easy part, and it's the part you already have handled.
