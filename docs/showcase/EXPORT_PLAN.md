# Standalone `resonate-showcase` export plan

The export must preserve the current working tree without copying `.git` history, local caches, ignored environment files, production schema/infrastructure, or historical provider implementations.

## Reviewable export

```bash
npm run export:showcase -- /tmp/resonate-showcase
cd /tmp/resonate-showcase
npm ci
npm test -- --run
npm run lint
npm run build:demo
```

`scripts/export-showcase.mjs` refuses to overwrite an existing destination, copies the working tree through an explicit deny filter, removes infrastructure/history paths, and scans exported text for credential patterns and machine-local private paths.

## Excluded from the standalone artifact

- `.git`, `.next`, `node_modules`, coverage, logs, caches, and local environment files;
- `supabase/`, `lib/supabase-admin.ts`, `utils/supabase/`, `lib/ratelimit.ts`;
- historical provider implementations (already removed from the runtime tree and retained only in git history);
- production-oriented architecture/API/schema/planning documents outside `docs/showcase/`;
- duplicate source artwork and the unused shield/lock privacy illustration;
- deployment metadata and any untracked secrets.

The source repository may retain historical evidence with explicit status labels. The export is the one-commit candidate, but this plan does not initialize git, create a remote, publish, deploy, or mutate GitHub metadata. Those actions require explicit authorization.
