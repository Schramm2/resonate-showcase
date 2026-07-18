#!/usr/bin/env node

import { cp, mkdir, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destinationArg = process.argv[2];

if (!destinationArg) {
  throw new Error('Usage: npm run export:showcase -- /absolute/path/to/resonate-showcase');
}

const destination = path.resolve(destinationArg);
if (destination === sourceRoot || destination.startsWith(`${sourceRoot}${path.sep}`)) {
  throw new Error('Export destination must be outside the source repository.');
}

try {
  await stat(destination);
  throw new Error(`Refusing to overwrite existing destination: ${destination}`);
} catch (error) {
  if (error?.code !== 'ENOENT') throw error;
}

const deniedRoots = new Set([
  '.git',
  '.next',
  '.code-review-graph',
  'node_modules',
  'coverage',
  'out',
  'assets',
  'supabase',
  'docs/ai-logic',
  'docs/api',
  'docs/architecture',
  'docs/planning',
  'lib/llm',
  'utils/supabase',
]);

const deniedFiles = new Set(['.DS_Store', 'next-env.d.ts', 'Your Data, Your Control.png']);

function shouldCopy(sourcePath) {
  const relative = path.relative(sourceRoot, sourcePath).split(path.sep).join('/');
  if (!relative) return true;
  if (deniedFiles.has(path.basename(relative))) return false;
  if (/^\.env(\.|$)/.test(path.basename(relative)) && relative !== '.env.example') return false;
  return ![...deniedRoots].some((root) => relative === root || relative.startsWith(`${root}/`));
}

await mkdir(destination, { recursive: false });
await cp(sourceRoot, destination, { recursive: true, filter: shouldCopy });

const textExtensions = new Set(['.js', '.json', '.md', '.mjs', '.ts', '.tsx', '.sql', '.txt', '.yml', '.yaml']);
const forbiddenPatterns = [
  { label: 'private machine path', pattern: /\/Users\// },
  { label: 'Stripe secret', pattern: /\bsk_(?:live|test)_[A-Za-z0-9]{8,}/ },
  { label: 'Stripe webhook secret', pattern: /\bwhsec_[A-Za-z0-9]{8,}/ },
  { label: 'GitHub token', pattern: /\bgh[pousr]_[A-Za-z0-9]{20,}/ },
  { label: 'OpenAI-style secret', pattern: /\bsk-[A-Za-z0-9_-]{20,}/ },
  { label: 'AWS access key', pattern: /\bAKIA[A-Z0-9]{16}\b/ },
  { label: 'Google API key', pattern: /\bAIza[A-Za-z0-9_-]{30,}\b/ },
  { label: 'JWT-like credential', pattern: /\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\b/ },
  { label: 'private key material', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

async function scan(directory) {
  const findings = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      findings.push(...await scan(fullPath));
    } else if (textExtensions.has(path.extname(entry.name)) || entry.name.startsWith('.env')) {
      const contents = await readFile(fullPath, 'utf8');
      for (const { label, pattern } of forbiddenPatterns) {
        if (pattern.test(contents)) findings.push(`${label}: ${path.relative(destination, fullPath)}`);
      }
    }
  }
  return findings;
}

const findings = await scan(destination);
if (findings.length > 0) {
  throw new Error(`Export safety scan failed:\n${findings.join('\n')}`);
}

console.log(`Showcase export created at ${destination}`);
console.log('No git repository, deployment, remote, or publication action was created.');
