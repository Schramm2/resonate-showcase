# Resonate Showcase

Resonate is a deterministic portfolio showcase of one product idea: represent a communication style as structured identity data, combine it with synthetic memories, and make the resulting text transformation and corrective audit trace inspectable.

This repository does **not** expose a live AI service, public developer API, real authentication, production database, vector search, provider integration, or billing system. The runnable artifact is permanently locked to synthetic demo behavior in code; environment variables cannot enable production mode.

## Frozen product definition

The current public product is a credential-free, browser-local simulation that demonstrates:

- structured identity JSON with tone, vocabulary, values, formatting, and explicit rules;
- synthetic memories selected by a fixed local rule, not embeddings;
- deterministic before/after text transformation;
- a simulated audit score and visible corrective retry when configured terms are detected;
- persona switching, identity versions, transformation history, and synthetic analytics;
- simulated account and billing states with no external action.

All people, identities, memories, source text, outputs, scores, timestamps, plans, and histories in the seeded journey are synthetic. Deterministic results are labeled as simulation, not live model output.

## Run locally

Requirements: a current Node.js LTS release and npm.

```bash
cd resonate
npm ci
npm run dev
```

Open [http://localhost:3000/en](http://localhost:3000/en) and select **Start Demo**. No `.env` file or credential is required. `npm run dev:demo` is an equivalent compatibility alias.

Suggested journey:

1. Open **Identity Editor** and inspect the synthetic Founder / Operator identity.
2. Open **Transform Text** and run the seeded source text.
3. Inspect **Visible influences** and the two-step **Corrective retry trace**.
4. Open **Memory & Context** and **History** to inspect synthetic supporting state.
5. Switch to **Customer Support** in **Personas**, then transform again and compare the prefix and recorded persona.
6. Open **Plans** or **Settings → Billing** to inspect explicitly simulated billing state.

## Safety contract

The public runtime contract is exported from `lib/demo.ts` and covered by regression tests.

| Boundary | Showcase behavior |
|---|---|
| Identity, memory, history, personas | Synthetic browser `localStorage`; transform editor state also uses `sessionStorage` |
| Text transformation | Deterministic local rules (`deterministic-showcase-v1`) |
| Audit and retry | Deterministic simulated trace; not model evaluation or measured quality |
| Authentication | Fixed synthetic user/session |
| Billing | Browser-local synthetic state; no checkout, subscription, webhook, or payment |
| Providers and embeddings | No calls |
| Remote application writes | None |
| Environment variables | Ignored for mode selection; cannot activate production behavior |

The repository cannot prove what a hosting platform records at its network edge. Do not enter private or production data into a public deployment.

## Historical prototype architecture

The repository retains production-oriented schema and prompt-building evidence, while git history preserves removed provider and remote-service paths. None is reachable from the showcase or represented as deployed, verified production behavior.

That historical path was designed to:

- store profiles, identities, identity versions, memories, and transformation history in Supabase/Postgres;
- generate OpenAI embeddings for source or memory text and query a pgvector function;
- send the identity JSON, retrieved memories, source text, and instructions to OpenAI or Gemini for transformation;
- send the identity JSON, source text, instructions, and generated draft to OpenAI for evaluation and corrective retry;
- use Supabase Auth and Stripe routes for account and billing flows.

Only OpenAI and Gemini adapters existed in the historical implementation (see commit `a26cfdb`). No Anthropic, Mistral, Llama, or Cohere adapter or public token-management API was implemented.

## Claims intentionally rejected

The showcase does not claim that production `identity.json` stayed only on-device, that production identity data was never sent to a provider, that injection added less than 15 ms, that token re-ranking was real-time or zero-latency, that a public developer API existed, or that five model providers were integrated. The repository contains no measurement or implementation evidence for those statements, and some contradict the historical data flow above.

## Verification

```bash
npm test -- --run
npm run lint
npm run build:demo
```

Focused tests cover the unconditional safety boundary and the critical synthetic journey. See [`docs/showcase/README.md`](docs/showcase/README.md) for the claim matrix, data flow, evidence capture plan, case-study proof points, live-copy handoff, and standalone export plan.

## Documentation status

`docs/showcase/` is authoritative for the current public artifact. Older architecture, API, schema, AI-logic, and planning documents describe a historical or aspirational prototype unless a page explicitly says otherwise.

## License

MIT. See [`LICENSE`](LICENSE).
