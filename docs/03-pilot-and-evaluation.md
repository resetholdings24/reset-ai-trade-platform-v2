# Pilot and evaluation

## Cohort 1
BSC Bankability Pilot Cohort 1, about 20 to 25 SMEs: 5 seed SMEs, 10 to 15 self-selected, 5 PO-finance SMEs. Sectors: manufacturing, construction, services, agriculture, logistics. Owners go through evaluation and bankability; staff go through Skills Development and Digital Fluency. BSC v2.0 says to run manual evaluations while the digital tool is built, so real data exists from the start.

To confirm: which financial institution anchors the pilot, and what data-sharing terms apply.

## Six evaluation domains (each scored 1 to 5)
Keys in code: technology, management, human_resources, organisational_systems, financial, market_potential. Questions and anchors are in `src/lib/trade/bsc-evaluation.ts`. Unanswered domains currently default to 3; certification must not rely on that default.

## Certification rule (single source: `assessCapability`)
- Composite average of 3.0 or higher.
- Financial Capability at least 3.
- No other domain below 2.
Every failure returns a plain-language reason that is shown to the person.

## Orientation questions (draft, plain language, one at a time, always allow "not sure")
1. Where are you right now? Studying, working, looking for work, getting back after a break, running or starting a business, just exploring.
2. What would you like to move toward? Up to three: learn a skill, get a certificate, find a job, get a better job, start a business, grow my business, understand my options.
3. What do you already have? Experience, certificates, a business idea (all optional).
4. What does your week look like? Hours available, the device you use, how reliable your connection is.
5. How do you like to learn? Short videos, reading, with a person, on WhatsApp.
Output: a short "here is where you are and three good next steps, and why" screen. No scores shown at this stage.

## Digital Fluency (proposed domain)
Measured from behaviour, not hours: completes a task unaided, returns regularly, helps someone else. Uses the common 1 to 4 levels. Thresholds to calibrate with Cohort 1.

## Skills Development pathway (proposed first build after the evaluation work)
1. Course catalog as typed data (SkillsHub World 1 and World 2).
2. A rules function turning three answers (goal, what you know, how you like to learn) into an ordered path with a reason per step.
3. Completion saved per user as evidence.
4. A progress view. No AI calls, so no credits needed.