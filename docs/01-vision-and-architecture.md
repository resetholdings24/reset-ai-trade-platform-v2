# Vision and architecture

## North star
Build Capability. Restore Agency. Expand Possibility.

## Vision
An everyday companion that makes digital technology second nature, for this generation and the next. People meet the platform inside daily life (a message, a voice note, a two-minute task), not as a destination to learn. Whichever RESET component someone enters through, it feels the same: friendly, unhurried, in their language, and never a test they can fail.

## Design principles
1. Welcoming first. Plain language, no labels that feel like a verdict.
2. The person owns their story: view, correct, export, delete.
3. Explainable: every recommendation says why ("because you did X").
4. Rules before AI. Scores, levels, pathways and action plans are deterministic rules. AI is an optional layer for conversation and drafting.
5. Evidence over claims. Progress is recorded as evidence with a stated strength.
6. Honest about limits. Opportunity features appear only where a real partner or integration exists.
7. Avatar-first interface, humans for standards, review and exceptions.

## The spine
- Capability graph (proposed): links goals, capabilities, resources, activities, credentials and opportunities.
- Evidence ledger (proposed): append-only per-user records (assessed, completed, produced, verified, placed) with source and strength.
- Rules engine (built for one domain): `assessCapability` in `src/lib/trade/capability-level.ts`.

## Five layers as views on the spine
1. Orientation: where am I, what do I want, what do I have.
2. Intelligence: goals to capabilities, resources and next steps.
3. Specialised pathways: Skills, Business, Jobs and Talent, Research and Policy.
4. Opportunity: evidence to portfolio, credential, finance, job, enterprise (needs partners).
5. Living intelligence: recommendations, conversation, insights, feedback loops, always grounded in actual activity.

## Avatar personas (one engine, several faces)
- Guide: orientation and daily check-ins.
- Lecturer: teaching in four languages (SkillsHub).
- Coach: career, interview practice, FIT-style assessment (Jobs Board).
- Advisor: business planning, bankability, procurement, trade.
- Analyst: sector briefs, climate risk, plain-language intelligence.
Rules: always disclose it is AI; always provide a route to a human for low confidence or distress; every interaction has an audio-only and text fallback; the avatar vendor stays swappable.

## Humans stay in the loop for
Standards and credential policy, content accuracy review (tariffs, legal, financial), escalation, and consequential decisions about people (hiring, lending).

## Common capability levels
Each domain keeps its native score. The common level is derived and always shows its evidence.

| Level | Label | Procurement | Climate | BSC RAG | Export Readiness |
|---|---|---|---|---|---|
| 1 | Not Ready | Tier 1 Emerging | Tier 1 Aware | Red | Pre-Export Foundation |
| 2 | Developing | Tier 2 Developing | Tier 2 Assessing | Red/Amber | Developing |
| 3 | Bankable | Tier 3 Established | Tier 3 Acting | Amber/Green | Near-Ready |
| 4 | Strong | Tier 4 Procurement-Ready | Tier 4 Climate Smart | Green | Export-Ready |

The mapping to other domains is a proposal to test with real data.

## Components (from the specifications)
1 BSC Platform, 2 SkillsHub, 3 Jobs Board and Career Agency, 4 Research and Policy Institute, 5 Procurement Engine, 6 Trade Intelligence, 7 RESET App (unified front door), 8 Climate Smart Engine. The App specification currently unifies five of the eight; Trade Intelligence and Climate Smart still need to be added to its dashboard model.

## Technology
- Prototype (this repo): TanStack Start, React 19, Tailwind v4, Neon Postgres, Better Auth. Validates the experience and data model.
- Specifications recommend: Flutter apps, Next.js PWA, FastAPI, AWS, Claude API. The prototype is not the production app; keep the data model portable.
- AI provider sits behind one interface so it is a configuration choice.