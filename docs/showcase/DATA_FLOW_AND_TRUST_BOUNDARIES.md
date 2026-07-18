# Data flow and trust boundaries

## Current public showcase

```mermaid
flowchart LR
  V[Visitor browser] --> UI[Next.js UI]
  UI --> A[Local request adapter]
  A --> S[Browser localStorage and sessionStorage]
  A --> T[Deterministic transformer]
  T --> E[Simulated audit and retry trace]
  E --> S
```

| Data | Source | Processing | Persistence | Leaves application boundary? |
|---|---|---|---|---|
| Synthetic user/session | `lib/demo.ts` | Fixed local auth facade | Memory only | No application call |
| Identity/persona | Seeded synthetic JSON or local edits | Read by deterministic transformer | Browser `localStorage` | No application call |
| Memories | Seeded/local synthetic strings | First active memories selected by fixed rule | Browser `localStorage` | No application call |
| Source text | Visitor input; synthetic seed recommended | Local string rules | `sessionStorage`; synthetic history in `localStorage` | No application call |
| Generated text | Deterministic local output | Local rules only | `sessionStorage` and synthetic history | No application call |
| Audit/retry | Deterministic simulated scores/findings | Local rule detects configured generic terms | Transform state/history | No application call |
| History/identity versions | Synthetic seeds plus local actions | Local table facade | Browser `localStorage` | No application call |
| Authentication | Fixed synthetic user/session | No credential validation/OAuth | In memory | No |
| Billing | Synthetic tier changes | Local request handler | Browser `localStorage` | No checkout/payment/write |

The source repository proves the application behavior above. It cannot prove or control hosting-provider edge logs, CDN behavior, browser extensions, operating-system telemetry, or a visitor's device security. Browser storage is not a security/compliance guarantee; visitors must use synthetic or non-sensitive text.

## Historical production-oriented prototype

```mermaid
flowchart LR
  B[Browser] --> N[Next.js API routes]
  N --> SA[Supabase Auth]
  N --> DB[(Supabase Postgres)]
  N --> OE[OpenAI embeddings]
  OE --> V[(pgvector match_memories)]
  DB --> N
  V --> N
  N --> P[OpenAI or Gemini generation]
  P --> OA[OpenAI audit]
  OA -->|score below 8| P
  N --> DB
  N --> ST[Stripe]
```

Git history (notably commit `a26cfdb`) and the retained schema/prompt builders indicate this intended flow:

1. Supabase Auth supplied a user/session.
2. Supabase stored profiles, `identity_json`, identity versions, memories/embeddings, source text, generated text, model IDs, scores, timing fields, and history.
3. The transform route sent source text to OpenAI's embedding API and sent the resulting vector to the `match_memories` Postgres function.
4. Transformation prompts contained the full identity JSON, retrieved memory strings, source text, and contextual instructions. They were sent to the explicitly selected OpenAI or Gemini adapter.
5. Evaluation prompts contained the identity JSON, original source, contextual instructions, and generated draft. They were sent to OpenAI.
6. Below-threshold audit feedback and the current draft were sent to the generation provider for another attempt, up to the configured retry limit.
7. Final text, score, model ID, timing, source, and usage were written to Supabase. Stripe routes could create checkout/portal sessions and update subscription state.

## Provider and retention facts

- Implemented historical adapters: OpenAI and Google Gemini only, preserved in git history rather than the public runtime tree.
- Historical embedding/evaluation provider: OpenAI.
- No implemented Anthropic, Mistral, Llama, or Cohere adapter was found.
- The repository does not prove provider-side training policy, logging, geographic processing, deletion, or retention.
- The repository does not prove deployed Supabase, Stripe, Redis, RLS, backups, encryption, deletion, or retention configuration.
- Schema intent and code paths are evidence of architecture, not proof that a production deployment was secure, compliant, available, or correctly configured.
