# Live-page correction handoff

The repository-controlled landing copy has been corrected, but deploying or mutating the live site is outside current authorization. Until an authorized deployment occurs, treat `https://resonate-phi.vercel.app` as potentially stale.

## Exact replacement copy

| Area | Remove | Replace with |
|---|---|---|
| Hero dek | “The ultimate identity layer…” | “Explore how a structured identity and synthetic memories can guide text transformation through deterministic, inspectable rules.” |
| Hero badges | “Free to start · Local storage · No training” | “No credentials · Browser-local demo state · No provider calls” |
| Integration strip | Five provider logos/names | “Structured identity · Synthetic memory · Visible audit trail · Corrective retry · Personas” |
| Architecture step | “Re-ranking” | “Audit + retry” |
| Privacy card | Device-only / never-sent universal claim | “This demo stores only synthetic state in browser storage. It makes no LLM, embedding, database, authentication, or billing calls. Historical production code used remote services and did not provide this guarantee.” |
| Developer API card | Public API claim and fictitious SDK example | “Inspectable simulation. The demo exposes deterministic transformation and audit steps. It is not a public developer API.” |
| Performance card | `<15ms`, zero-latency, token re-ranking, graph | “0 external provider calls” plus the explicit local safety boundaries; label as an implementation invariant, not performance. |
| Quality visual | “Voice Match: 99%” | “Simulated audit: 9.2” |
| Use cases | Scale/100%/thousands claims | Invite visitors to inspect synthetic persona differences without outcome claims. |
| Footer/legal | Operating-company/legal boilerplate | “Resonate portfolio showcase · synthetic data only” and showcase data/use notices. |

## Required external action

After review, an authorized owner must deploy the changed repository, visually verify all three locales and the complete demo journey, then update the portfolio case-study link and remote repository description. No deployment or remote metadata change has been made by this work.
