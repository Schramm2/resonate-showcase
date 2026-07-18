# Showcase verification receipt

Date: July 18, 2026

## Clean exported artifact

The final working tree was exported with `npm run export:showcase -- <fresh-directory>`. The export safety scan passed, and the destination contained no `.git`, `.next`, `node_modules`, Supabase infrastructure, production-oriented historical docs, non-example environment files, private machine paths, or recognized secret patterns.

From that fresh export:

| Command | Result |
|---|---|
| `npm ci` | Passed; 641 packages installed from the lockfile |
| `npm test -- --run` | Passed; 5 files, 26 tests |
| `npm run lint` | Passed; zero ESLint findings |
| `npm run build:demo` | Passed; optimized Next.js build, TypeScript, page-data collection, and 10/10 static pages |
| `npm audit --omit=dev` | Passed; zero production dependency vulnerabilities |
| `npm audit` | Passed; zero dependency vulnerabilities |

The final build emitted a maintenance notice that `caniuse-lite` browser data is stale. It does not fail lint or build, but remains a dependency-data freshness follow-up.

## Browser journey

The running local app was exercised in a fresh in-app browser session with no credentials:

1. Started the demo from the landing page.
2. Inspected the seeded Founder / Operator identity and explicit rules.
3. Transformed the seeded generic source text with `deterministic-showcase-v1`.
4. Inspected the two-attempt simulated audit: retry at 6.4, accept at 9.2.
5. Verified visible persona, rule, and synthetic-memory influences.
6. Inspected the seeded memories.
7. Verified the new transformation in browser-local History after fixing exact-count query parity.
8. Switched to Customer Support and verified the output prefix and influence label changed.
9. Selected a synthetic Pro plan state; the page did not navigate and reported that no checkout session was created.
10. Confirmed the browser console contained no warnings or errors.

Screenshots from that run are indexed in [`media/README.md`](media/README.md).

## Safety regression scope

`showcase-boundary.test.ts` poisons provider, database, and billing environment variables and proves the hard-coded showcase contract remains local. It also calls the direct server transformation, billing, and webhook routes with `fetch` stubbed to fail on network access, checks that billing payloads contain no redirect URL, and checks that production provider SDKs are absent.

`showcase-journey.test.ts` proves identity inspection, deterministic retry evidence, local history query visibility, memory inspection, persona switching, simulated billing, and zero fallback network calls.

This receipt verifies the local public artifact. It does not verify a live deployment, hosting logs, browser/vendor retention, legal privacy compliance, or historical production behavior.
