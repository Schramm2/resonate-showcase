import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Copy, Fingerprint } from 'lucide-react';

import { PageView } from '../types';
import { useAuth } from '../contexts/AuthContext';
import {
  demoIdentity,
  demoPersonas,
  demoProfile,
  demoTransformations,
  showcaseContract,
  simulateDemoTransform,
} from '../lib/demo';

const SAMPLE_INPUT = 'We should leverage cross-functional alignment to maximize stakeholder outcomes before launch.';
const WORKING_STEPS = ['Loading identity rules…', 'Selecting memories…', 'Rewriting in your voice…'];

// Replacement targets mirror lib/demo so we can highlight the exact swaps the engine made.
const HIGHLIGHT_PAIRS: Array<[RegExp, string]> = [
  [/\bleverage\b/i, 'use'],
  [/\bsynergy\b/i, 'shared momentum'],
  [/\boptimi[sz]e\b/i, 'improve'],
  [/\bstakeholder outcomes\b/i, 'results people can actually use'],
  [/\brevolutionary\b/i, 'useful'],
  [/\bgame-changing\b/i, 'meaningful'],
  [/\bit is imperative that\b/i, 'we need to'],
  [/\butili[sz]e\b/i, 'use'],
];

interface Segment {
  text: string;
  hi: boolean;
}

interface TransformResult {
  segments: Segment[];
  output: string;
  audit: ReturnType<typeof simulateDemoTransform>['auditTrail'];
}

function buildSegments(input: string, output: string): Segment[] {
  const marks = HIGHLIGHT_PAIRS.filter(([trigger]) => trigger.test(input)).map(([, value]) => value);
  if (!marks.length) return [{ text: output, hi: false }];

  const escaped = marks.map((mark) => mark.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const splitter = new RegExp(`(${escaped.join('|')})`, 'gi');
  return output
    .split(splitter)
    .filter((part) => part.length > 0)
    .map((part) => ({ text: part, hi: marks.some((mark) => mark.toLowerCase() === part.toLowerCase()) }));
}

const DRIFT_BARS = [62, 74, 58, 80, 70, 84, 66, 78, 88, 72, 82, 76, 90, 84];
const RECENT_LABELS = ['2h ago', '18h ago', '2d ago'];

export const Dashboard: React.FC<{ onNavigate: (page: PageView) => void }> = ({ onNavigate }) => {
  const t = useTranslations('Dashboard');
  const reduceMotion = useReducedMotion();
  const { user } = useAuth();

  const [input, setInput] = useState('');
  const [result, setResult] = useState<TransformResult | null>(null);
  const [working, setWorking] = useState(false);
  const [workingLabel, setWorkingLabel] = useState(WORKING_STEPS[0]);
  const [copied, setCopied] = useState(false);
  const [persona, setPersona] = useState<'founder' | 'support'>('founder');
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const isFounder = persona === 'founder';
  const activePersona = isFounder ? demoPersonas[0] : demoPersonas[1];
  const identityName = activePersona.name;
  const firstName = (user?.user_metadata?.full_name || demoProfile.full_name || '').split(' ')[0] || t('header.fallbackName');

  const alignmentAvg = useMemo(() => {
    const scores = demoTransformations.map((row) => row.alignment_score ?? 0).filter(Boolean);
    return (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1);
  }, []);

  const runTransform = () => {
    if (!input.trim()) return;
    const compute = (): TransformResult => {
      const outcome = simulateDemoTransform(input, undefined, {
        identityName,
        identity: activePersona.identity_json as typeof demoIdentity,
      });
      return { segments: buildSegments(input, outcome.output), output: outcome.output, audit: outcome.auditTrail };
    };

    if (reduceMotion) {
      setResult(compute());
      return;
    }

    timers.current.forEach((id) => window.clearTimeout(id));
    setWorking(true);
    setResult(null);
    setWorkingLabel(WORKING_STEPS[0]);
    timers.current = [
      window.setTimeout(() => setWorkingLabel(WORKING_STEPS[1]), 450),
      window.setTimeout(() => setWorkingLabel(WORKING_STEPS[2]), 900),
      window.setTimeout(() => {
        setWorking(false);
        setResult(compute());
      }, 1400),
    ];
  };

  const copyOutput = () => {
    if (result && navigator.clipboard) navigator.clipboard.writeText(result.output).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const switchPersona = (next: 'founder' | 'support') => {
    setPersona(next);
    setResult(null);
    setInput('');
  };

  return (
    <div className="space-y-5">
      <section className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="display-type text-[30px] font-bold leading-[1.15] tracking-[-0.04em] text-ink">
            {t('header.greeting', { name: firstName })}
          </h2>
          <p className="mt-1.5 max-w-[52ch] text-[14.5px] leading-6 text-ink/50">
            Paste a draft below. It comes back in your voice, with the audit to prove it.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-xl bg-surface-recessed p-1">
          {([['founder', 'Founder / Operator'], ['support', 'Customer Support']] as const).map(([id, label]) => {
            const active = persona === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => switchPersona(id)}
                aria-pressed={active}
                className={`h-9 rounded-lg px-4 text-[13px] font-semibold transition-colors ${
                  active ? 'bg-surface-elevated text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-ink/50 hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="overflow-hidden rounded-2xl border border-ink/8 bg-surface-elevated shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between border-b border-ink/8 px-5 py-3.5">
            <span className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">Transform</span>
            <span className="font-mono text-[10.5px] text-ink/35">
              engine: {showcaseContract.engine} · {isFounder ? 'founder-v4' : 'support-v2'}
            </span>
          </div>

          {working ? (
            <div className="flex flex-col items-center gap-3.5 px-5 py-16">
              <span className="h-[26px] w-[26px] animate-spin rounded-full border-[2.5px] border-azure/15 border-t-azure" />
              <p className="text-[13px] font-semibold text-ink/50">{workingLabel}</p>
            </div>
          ) : result ? (
            <div className="p-5">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.13em] text-azure">In your voice</p>
              <p className="text-[17px] font-medium leading-[30px] text-ink">
                {result.segments.map((seg, index) =>
                  seg.hi ? (
                    <span key={index} className="rounded-[4px] bg-azure/[0.09] px-1 py-px text-azure-hover">
                      {seg.text}
                    </span>
                  ) : (
                    <span key={index}>{seg.text}</span>
                  ),
                )}
              </p>

              <div className="mt-5 flex flex-col gap-2.5 border-t border-ink/8 pt-4">
                {result.audit.map((row) => {
                  const accepted = row.decision === 'accept';
                  return (
                    <div key={row.attempt} className="route-enter flex items-start gap-3">
                      <span
                        className={`mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[7px] text-[10.5px] font-bold ${
                          accepted ? 'bg-success/10 text-success' : 'bg-highlight-light text-highlight'
                        }`}
                      >
                        {row.attempt}
                      </span>
                      <p className="text-[13px] leading-[21px] text-ink/65">
                        <span className={`font-bold ${accepted ? 'text-success' : 'text-highlight'}`}>
                          {accepted ? 'Accepted' : 'Corrective retry'} · {row.score.toFixed(1)}
                        </span>{' '}
                        — {row.findings[0]}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setInput('');
                  }}
                  className="h-9 rounded-[10px] border border-ink/8 px-3.5 text-[13px] font-semibold text-ink/60 transition-colors hover:border-ink/25 hover:text-ink"
                >
                  New rewrite
                </button>
                <button
                  type="button"
                  onClick={copyOutput}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold text-white transition-colors ${
                    copied ? 'bg-success' : 'bg-azure hover:bg-azure-hover'
                  }`}
                >
                  {copied ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={2} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          ) : (
            <div className="p-5">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Paste your raw AI draft here…"
                className="min-h-[190px] w-full resize-none bg-transparent text-base leading-7 text-ink outline-none placeholder:text-ink/35"
              />
              <div className="mt-3.5 flex items-center justify-between gap-4 border-t border-ink/8 pt-4">
                <button
                  type="button"
                  onClick={() => setInput(SAMPLE_INPUT)}
                  className="h-8 rounded-lg border border-ink/8 px-3 text-xs font-semibold text-ink/55 transition-colors hover:border-azure/40 hover:text-azure"
                >
                  Try a sample
                </button>
                <button
                  type="button"
                  onClick={runTransform}
                  disabled={!input.trim()}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-azure px-4.5 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_rgba(36,87,214,0.2)] transition-colors hover:bg-azure-hover disabled:opacity-45 disabled:shadow-none"
                >
                  Transform <ArrowRight size={15} strokeWidth={2} />
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <div className="flex items-center gap-5 rounded-2xl border border-ink/8 bg-surface-elevated px-5 py-3.5">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink/40">Alignment</p>
              <p className="mt-0.5 text-xl font-bold tracking-[-0.02em] text-success">
                {alignmentAvg}
                <span className="text-xs font-semibold text-ink/35"> avg</span>
              </p>
            </div>
            <div className="h-[34px] w-px bg-ink/8" />
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink/40">This week</p>
              <p className="mt-0.5 text-xl font-bold tracking-[-0.02em] text-ink">
                {demoProfile.transformations_usage}
                <span className="text-xs font-semibold text-ink/35"> rewrites</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-ink/8 bg-surface-elevated p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-ink/40">Active identity</p>
              <Fingerprint size={16} strokeWidth={1.75} className="text-azure" />
            </div>
            <p className="mt-3.5 text-[15px] font-bold tracking-[-0.02em] text-ink">{identityName}</p>
            <p className="mt-1 text-[13px] leading-[21px] text-ink/55">
              {activePersona.identity_json.tone} · {activePersona.identity_json.formality}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {demoIdentity.values.map((value) => (
                <span key={value} className="rounded-[7px] bg-azure/[0.07] px-2.5 py-1 text-[11.5px] font-semibold text-azure-hover">
                  {value}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2 border-t border-ink/8 pt-3.5">
              <div className="flex justify-between text-[12.5px]">
                <span className="text-ink/50">Avoid-words</span>
                <span className="font-semibold text-ink">{demoIdentity.vocabulary.avoid_words.length} active</span>
              </div>
              <div className="flex justify-between text-[12.5px]">
                <span className="text-ink/50">Memories</span>
                <span className="font-semibold text-ink">3 active</span>
              </div>
              <div className="flex justify-between text-[12.5px]">
                <span className="text-ink/50">Version</span>
                <span className="font-mono text-[11.5px] font-semibold text-ink">v{activePersona.version_number}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('editor')}
              className="mt-4 h-9 w-full rounded-[9px] border border-ink/8 text-[12.5px] font-semibold text-azure transition-colors hover:border-azure/40 hover:bg-azure/5"
            >
              Open identity editor
            </button>
          </div>

          <div className="rounded-2xl bg-gunmetal p-5 text-white">
            <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-white/45">Voice drift</p>
            <p className="mt-3 text-[15px] font-bold tracking-[-0.02em] text-success">Stable</p>
            <p className="mt-1.5 text-[12.5px] leading-5 text-white/55">No drift detected across your last 20 rewrites.</p>
            <div className="mt-3.5 flex h-[34px] items-end gap-[3px]">
              {DRIFT_BARS.map((height, index) => (
                <span
                  key={index}
                  className={`flex-1 rounded-t-[2px] ${index >= 11 ? 'bg-success' : 'bg-white/20'}`}
                  style={{ height: `${height * 0.34}px` }}
                />
              ))}
            </div>
          </div>
        </aside>
      </section>

      <section className="overflow-hidden rounded-2xl border border-ink/8 bg-surface-elevated shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between border-b border-ink/8 px-5 py-4">
          <span className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">{t('recentActivity.title')}</span>
          <button type="button" onClick={() => onNavigate('history')} className="text-[12.5px] font-semibold text-azure hover:text-azure-hover">
            {t('recentActivity.viewAll')}
          </button>
        </div>
        <div>
          {demoTransformations.map((row, index) => (
            <button
              key={row.id}
              type="button"
              onClick={() => navigator.clipboard?.writeText(row.final_output).catch(() => {})}
              className="grid w-full grid-cols-[80px_1fr_auto] items-center gap-4 border-b border-ink/8 px-5 py-3.5 text-left transition-colors last:border-b-0 hover:bg-ink/[0.02] sm:grid-cols-[92px_1fr_auto_auto] sm:gap-[18px]"
            >
              <span className="text-xs font-medium text-ink/40">{RECENT_LABELS[index] ?? `${index + 1}d ago`}</span>
              <span className="truncate text-[13.5px] font-medium leading-[22px] text-ink">{row.final_output}</span>
              <span className="hidden rounded-md bg-ink/[0.045] px-2 py-0.5 text-[11.5px] font-semibold text-ink/45 sm:inline">
                {row.audit_attempts} {row.audit_attempts === 1 ? 'attempt' : 'attempts'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                {row.alignment_score?.toFixed(1)}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
