# Frozen product definition

**Status:** Current and authoritative  
**Frozen:** July 18, 2026

Resonate Showcase is a deterministic, credential-free, browser-local simulation of structured identity and synthetic memory guiding text transformation. It makes its simulated evaluation and corrective retry trace visible. It is not a live AI service, production identity store, public developer API, provider integration, authentication service, or billing product.

## Status vocabulary

- **Implemented and verified:** exists in the current showcase and has current test or reproducible journey evidence.
- **Measured:** supported by a documented measurement method and result. No performance or quality claim currently has this status.
- **Demo-only:** implemented using synthetic data or deterministic simulation and labeled accordingly.
- **Historical:** present in production-oriented prototype code or docs but not reachable current showcase behavior.
- **Aspirational:** a future concept with no current implementation commitment.
- **Unsupported:** no sufficient repository or measurement evidence.
- **Contradictory:** conflicts with implemented data flow or another public statement.

## Current capabilities

The showcase uses a fixed synthetic user and seeded synthetic identities, memories, history, settings, analytics, and billing state. Browser requests are handled by the local adapter in `lib/fetchMock.ts`; table-like state is handled by the unconditional demo client in `lib/supabase.ts`; and transformation is performed by `simulateDemoTransform` in `lib/demo.ts`.

Generic configured terms trigger a two-attempt deterministic trace: a simulated below-threshold audit, followed by a correction and simulated acceptance. The score is illustrative demo data, not a model-quality measurement.

## Explicit non-capabilities

The current showcase does not call LLMs, generate embeddings, query pgvector, authenticate a real user, persist to Supabase, create Stripe sessions, accept webhooks, expose access tokens, provide a public API, or route among providers. It makes no latency, model-quality, security-grade, privacy-compliance, retention, or training-use guarantee beyond the inspectable current code boundary.
