# Reproducible evidence capture

Use a fresh browser profile or clear site data first. Run `npm ci` and `npm run dev`, then open `/en`.

## Shot list

1. **Boundary / landing:** hero plus the explicit “No credentials / Browser-local demo state / No provider calls” badges.
2. **Structured identity:** Identity Editor showing the synthetic Founder / Operator tone, avoid-words, and always/never rules.
3. **Before/after:** Transform page before running the seeded generic source text.
4. **Audit retry:** transformed output with the insights drawer open, capturing attempt 1 “retry,” attempt 2 “accept,” the simulation notice, active persona, rules, and memory titles.
5. **Memory inspection:** Memory & Context page showing only the seeded synthetic memories.
6. **History:** newest local transformation row showing `deterministic-showcase-v1`; do not show or claim latency.
7. **Persona effect:** Personas page after switching to Customer Support, followed by a transform whose output begins “Thanks for raising this.”
8. **Billing boundary:** Plans or Settings billing view with the simulation banner and a synthetic state change.
9. **Architecture boundary:** Architecture page showing current showcase behavior versus historical prototype evidence.

## Canonical before/after

**Synthetic input**  
`We should leverage cross-functional synergy to maximize stakeholder outcomes before launch.`

**Deterministic showcase output (Founder / Operator)**  
`Let’s use cross-functional shared momentum to maximize results people can actually use before launch.`

The output is reproducible from `simulateDemoTransform`; it is not provider output. Capture the accompanying audit trace so the screenshot cannot be mistaken for live AI evaluation.

## Capture acceptance

- Browser address and demo labels are visible where useful.
- No private tabs, credentials, console tokens, local paths, or production data appear.
- Captions say “deterministic simulation,” not “AI generated.”
- Screenshots are current after the authorized deployment, not reused from the prior marketing page.

## Captured evidence

The checked-in images under [`media/`](media/) were captured from the local showcase on July 18, 2026. They show deterministic browser-local behavior; none is provider output or production data.

- `01-structured-identity.png`: configured always/never rules.
- `02-transformation-retry.png`: before/after surface with deterministic simulator label.
- `03-synthetic-memory.png`: browser-local seeded context.
- `04-synthetic-history.png`: persisted local results labeled `deterministic-showcase-v1`.
- `05-persona-influence.png`: Customer Support selected as the active browser-local persona; pair it with the transform capture when presenting persona influence.
- `06-synthetic-billing.png`: local plan-state change and explicit no-checkout message.
