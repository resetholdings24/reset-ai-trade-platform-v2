# Decision log

| # | Decision | Reason | Status |
|---|---|---|---|
| D1 | Keep the current repo as a validation prototype; keep the data model portable | A rewrite now would stall learning | Open: confirm with development partner and funders |
| D2 | AI provider behind one interface | Cost and availability will change | Proposed |
| D3 | Rules first, AI optional | Auditability, cost control, explainability | In force |
| D4 | One capability spine, many configurations | Avoid building seven engines | Proposed |
| D5 | Start with Skills Development as the first pathway, after the BSC evaluation work | Broadest audience, concrete spec | Proposed |
| D6 | Every server function uses `authMiddleware`; every query is scoped by the verified user id | Protects personal data | In force |
| D7 | `getConnectorReadiness` stays public | Returns only a yes/no about server config | In force |
| D8 | Do not ship a feature that the UI promises until it is tested signed in | Honesty | In force |
| D9 | Common capability levels 1 to 4, with BSC labels mapped on | One scale across domains | Confirmed |
| D10 | First cohort: BSC Bankability Pilot Cohort 1 (about 20 to 25 SMEs) and their staff. Devices: smartphones, tablets, laptops, desktops | Already defined in BSC v2.0; exercises two pathways | Confirmed |
| D11 | Certification needs a composite of 3.0 or higher | Matches Procurement Tier 3 requirement | Confirmed |
| D12 | Financial Capability must be at least 3 | Lenders weigh it most | Confirmed |
| D13 | No other domain below 2 | One failing area must not hide behind a high average | Confirmed |
| D14 | Build adults first; youth mode only after safeguards are designed and legally reviewed | Children need stricter rules | Proposed |
| D15 | Rules must be explainable, auditable and verifiable so lenders want to adopt the credential | Trust is what makes the certificate valuable | Principle |
| D16 | Product name: RESET Sustainable Small Business Support (shown as "RESET" with the full name beneath). Trade is one pathway of several. Home screen is "Today"; chat moved to /ask | Chat-first home is intimidating; progress should be the first thing seen | Confirmed |
| D17 | Procurement tier: weights from the specification (15/20/20/20/15/10). Score cut-offs of 40, 60 and 80 for Tiers 2, 3 and 4 are proposals. Gates: Tier 2 needs registration and a tax certificate; Tier 3 needs BSC level 3 or more and 2 contracts; Tier 4 needs the full BSC certification rule and 5 contracts. Tier is the lower of score tier and gate tier | The specification gives weights and progression requirements but no cut-offs | Proposed: confirm or change |
| D18 | Procurement inputs are self-declared and not checked against any registry | No registry integration exists | In force; shown on the page |
| D19 | Export readiness: the existing five-dimension assessment keeps its Green/Amber/Red rating. A common level 1 to 4 is derived from it: 35, 50 and 75 are score cut-offs (proposals). Export-Ready also needs Financial Readiness of at least 3 and no dimension below 2 | The specification defines four ratings; the prototype had three and no gate | Proposed: confirm or change |
| D20 | Advisor chat limited to 20 live AI questions per signed-in user per day (Jamaica time), counted atomically in Neon, configurable with AI_DAILY_LIMIT. Requests are validated before reaching the model. Built-in answers and structured tools are never counted | Protects credits and the platform from abuse before any users are invited | In force |

## Score bands (BSC v2.0 ratings on the 1 to 5 domain average)
Below 2.0 Not Ready (level 1). 2.0 to 2.99 Developing (level 2). 3.0 to 3.99 Bankable (level 3). 4.0 and above Strong (level 4). The code scores 0 to 100 (average times 20) with cuts at 40, 60 and 80, which is the same thing.

## Open questions
- Domain weights for the composite: currently equal. Calibrate on Cohort 1.
- App specification says certificate at 4.0 or higher; this project uses 3.0 (D11). Update the App specification.
- BSC v2.0 places first certificates in months 9 to 12; the App specification places the wallet in Phase 1.
- Component 7 is the RESET App; confirm numbering across all specifications.
- Specification figures (tariffs, treaties, carbon values, funding) are drafts; verify before they appear as guidance.