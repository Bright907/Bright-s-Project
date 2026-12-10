# Bright's Booties

Everything to push into a fresh repo and hand to Claude Code.

## Structure

- **`control-plane/`** — the actual app. Start here. Its own `README.md`
  explains exactly what's real vs. stub, and what to fix first (read that
  one before writing any new code).
- **`docs/`** — every planning/reference document behind the decisions in
  the code. Start with `docs/gap-register.md` for current known gaps, and
  `docs/persona-bible.md` for the full character specs the chat system
  prompts are built from.

## For whoever (Claude Code) picks this up

1. Read `control-plane/README.md` first — it lists what's untested and why,
   and the one thing to run before anything else (`npm run test:gate`).
2. `docs/gap-register.md` and `docs/master-plan-and-team-brief.md` have the
   current honest status of the whole project, not just the code.
3. The safety system in `control-plane/src/lib/safety/preFilter.ts` has a
   `classify()` stub that needs a real moderation-model call wired in —
   that's the single highest-priority TODO in this repo. Don't treat
   `npm run test:gate` coming back green as meaningful until that's filled in
   for real, since several test cases are designed to fail until it is.
4. `control-plane/src/lib/fanvue/client.ts` and the webhook route are
   written against Fanvue's *documented* capabilities, never verified
   against the live API — confirm real endpoint paths and payload shapes
   against a real connected account before trusting either.
