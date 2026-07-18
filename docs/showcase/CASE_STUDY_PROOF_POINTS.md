# Qualified case-study proof points

## 1. Environment-proof safety boundary

**Claim:** The public showcase cannot be switched into production mode with environment variables.  
**Verify:** Run `npm test -- --run lib/__tests__/showcase-boundary.test.ts`; inspect `showcaseContract`, the unconditional demo client, and demo-only high-risk API routes.  
**Limitation:** This proves application code behavior, not hosting-edge logging or a visitor's device security.

## 2. Inspectable identity/memory influence and corrective retry

**Claim:** The seeded generic input produces a deterministic two-attempt trace that shows the active persona, applied rules, selected synthetic memories, retry reason, and accepted output.  
**Verify:** Follow steps 1–4 in `EVIDENCE_CAPTURE.md` or run `npm test -- --run lib/__tests__/showcase-journey.test.ts`.  
**Limitation:** Scores, selection, and retry are simulated demonstration logic—not model evaluation, vector retrieval, measured quality, or proof of voice fidelity.

## 3. Persona-dependent output with local history

**Claim:** Switching from Founder / Operator to Customer Support changes the deterministic output and records a browser-local history entry tied to the simulator.  
**Verify:** Switch persona, transform the canonical input, inspect the support prefix and newest history row; the journey test asserts both.  
**Limitation:** The behavior demonstrates state flow and explainability, not production multi-user persistence or a learned persona.

## 4. Historical architecture is preserved without being marketed as current

**Claim:** The repository retains inspectable schema and provider-abstraction evidence while the public runtime excludes provider calls and remote writes.  
**Verify:** Compare `supabase/schema.sql`, `lib/ai.ts`, and `git show a26cfdb:lib/llm/LLMFactory.ts` with the authoritative product definition and safety tests.  
**Limitation:** Historical code is not evidence of a deployed, secure, performant, or privacy-compliant production system.
