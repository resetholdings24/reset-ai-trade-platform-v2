# Status (update at the end of every session)

Last updated: 12 December 2026. Latest commit when written: a40858d.

## Verified (checked and working)
- Email/password sign-in on Neon Postgres (TanStack Start app).
- `askGrok` server function requires sign-in; signed-out visitors see a sign-in message.
- Per-user saving and loading: table `user_app_state`, server functions `loadUserState` and `saveUserState`, hook `useSavedProgress`. Confirmed by database rows and a reload test.
- Common capability level (1 to 4) and certification rule in `src/lib/trade/capability-level.ts`, with 9 passing tests.
- Capability card on the evaluation result, and the Bankability Pathway Phase 4, both driven by that one rule (confirmed on screen for both pass and fail cases).
-The Procurement Tier Engine
-8 Tests
-/procurement page.
-`askGrok` has per-user rate limit and runtime input validation.

## Unverified or open
- 13 scaffold tests fail because they assert template defaults (auth off, page-title metadata). Expected drift, not app bugs. Not yet updated.
- "Best next focus" shows the first domain when all domains tie. Cosmetic.
- Wording under the "Bankable" rating should now read "on average. The capability level below shows what formal certification still requires." Not yet confirmed on screen.
- `askGrok` has no per-user rate limit and no runtime input validation.

## Blocked on external things
- Live AI replies: the xAI team has no credits (billing, not code). The app works without them.
- Everything in the Opportunity layer (lender partnership, credential verification, job matching) needs partners and agreements.

## Not built yet
- Dashboard hero card, Orientation flow, Skills Development pathway, Digital Fluency, Jobs and Talent, Research and Policy view, avatars, WhatsApp, partner (lender) read-only view.

## Next session (in order)
1. Rate limit and validation on `askGrok`, before any AI credits are added.
2. Check the six-domain questions and scoring against Cohort 1's manual evaluation data.
3. Dashboard hero card: level, evidence, next step.
4. Skills Development pathway and Digital Fluency for staff.
5. Update the 13 scaffold tests, or mark them as known.