# Privacy and consent (draft; needs legal review)

The specifications say data is "anonymised" before it reaches research. In small Caribbean cohorts anonymisation is easy to defeat, so treat it as a design problem.

## Principles
- Layered consent, plain language, revocable: (1) personalise my own experience, (2) share my progress with my partner organisation or lender, (3) contribute to research.
- Minimum group size: nothing is reported at group level below a set number of people (start at 10; confirm with a data protection adviser). Small groups are suppressed or merged.
- No sensitive data by default (health, disability, immigration) unless a feature truly needs it.
- Learner controls: view, correct, export and delete my data; see why a recommendation was made.
- Partners (for example HEART/NSTA or a lender) see only what was consented to, and do not deliver the experience.
- AI transparency: say when AI drafted something; never send personal data to a model provider without consent and covered provider terms.
- Children: parental or guardian consent, no profiling or advertising, minimal data, no open-ended avatar chat without strict controls and human review. Build adults first.
- Legal check: counsel to confirm obligations under Jamaica's Data Protection Act and the laws of every other territory served.

## Engineering rules already in force
- Every server function uses `authMiddleware`; queries are scoped by the verified user id, never a client-sent id.
- `.env` is git-ignored. Never paste its values into chats, commits or logs.
- No diagnostic logging of cookie values or tokens.