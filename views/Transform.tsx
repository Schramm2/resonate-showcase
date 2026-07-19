import React, { useState, useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';
import { useTranslations } from 'next-intl';
import { Copy, RefreshCw, Sliders, Zap, Sidebar, ArrowRight, X, Check, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/Components';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { AlertCircle } from 'lucide-react';
import { showcaseContract } from '../lib/demo';

interface AuditStep {
  attempt: number;
  score: number;
  decision: 'retry' | 'accept';
  findings: string[];
}

interface TransformInfluences {
  identity: string;
  rules: string[];
  memories: string[];
}

export const Transform: React.FC = () => {
  const t = useTranslations('Transform');
  const { user } = useAuth();
  const { settings } = useSettings();
  const [showDiff, setShowDiff] = useState(false);
  const [showParams, setShowParams] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Initialize state from sessionStorage if available
  const [inputText, setInputText] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('transform_inputText') || 'We should leverage cross-functional alignment to maximize stakeholder outcomes before launch.';
    }
    return '';
  });

  const [outputText, setOutputText] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('transform_outputText') || '';
    }
    return '';
  });

  const [alignmentScore, setAlignmentScore] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('transform_alignmentScore');
      return saved ? parseFloat(saved) : null;
    }
    return null;
  });

  const [reasoning, setReasoning] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('transform_reasoning');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [temperature, setTemperature] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('transform_temperature');
      return saved ? parseFloat(saved) : 0.7;
    }
    return 0.7;
  });

  const [evaluation, setEvaluation] = useState<{ score: number; reasoning: string; suggestions?: string } | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('transform_evaluation');
      return saved ? JSON.parse(saved) : null;
    }
    return null;
  });

  const [instructions, setInstructions] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('transform_instructions') || '';
    }
    return '';
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [auditTrail, setAuditTrail] = useState<AuditStep[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = sessionStorage.getItem('transform_auditTrail');
    return saved ? JSON.parse(saved) : [];
  });
  const [influences, setInfluences] = useState<TransformInfluences | null>(() => {
    if (typeof window === 'undefined') return null;
    const saved = sessionStorage.getItem('transform_influences');
    return saved ? JSON.parse(saved) : null;
  });

  const [showRefine, setShowRefine] = useState(false);

  // Persist state
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('transform_inputText', inputText);
      sessionStorage.setItem('transform_outputText', outputText);
      alignmentScore !== null ? sessionStorage.setItem('transform_alignmentScore', alignmentScore.toString()) : sessionStorage.removeItem('transform_alignmentScore');
      sessionStorage.setItem('transform_reasoning', JSON.stringify(reasoning));
      sessionStorage.setItem('transform_temperature', temperature.toString());
      evaluation !== null ? sessionStorage.setItem('transform_evaluation', JSON.stringify(evaluation)) : sessionStorage.removeItem('transform_evaluation');
      sessionStorage.setItem('transform_instructions', instructions);
      sessionStorage.setItem('transform_auditTrail', JSON.stringify(auditTrail));
      influences !== null
        ? sessionStorage.setItem('transform_influences', JSON.stringify(influences))
        : sessionStorage.removeItem('transform_influences');
    }
  }, [inputText, outputText, alignmentScore, reasoning, temperature, evaluation, instructions, auditTrail, influences]);

  const diffWords = (a: string, b: string) => {
    const aWords = a.trim().split(/\s+/).filter(Boolean);
    const bWords = b.trim().split(/\s+/).filter(Boolean);
    const m = aWords.length;
    const n = bWords.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = aWords[i - 1] === bWords[j - 1]
          ? dp[i - 1][j - 1] + 1
          : Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }

    const segments: { type: 'same' | 'added' | 'removed'; text: string }[] = [];
    let i = m, j = n;
    while (i > 0 && j > 0) {
      if (aWords[i - 1] === bWords[j - 1]) {
        segments.push({ type: 'same', text: aWords[i - 1] });
        i--; j--;
      } else if (dp[i - 1][j] >= dp[i][j - 1]) {
        segments.push({ type: 'removed', text: aWords[i - 1] });
        i--;
      } else {
        segments.push({ type: 'added', text: bWords[j - 1] });
        j--;
      }
    }
    while (i > 0) { segments.push({ type: 'removed', text: aWords[i - 1] }); i--; }
    while (j > 0) { segments.push({ type: 'added', text: bWords[j - 1] }); j--; }

    return segments.reverse();
  };

  const handleTransform = async () => {
    if (!inputText.trim() || !user) return;

    const sanitizedTemperature = Math.min(1.5, Math.max(0, temperature));
    setIsProcessing(true);
    setErrorMessage(null);
    // Do not clear output immediately to keep context if needed, but here we likely want to show progress
    // setOutputText(''); // Keeping old output might be confusing if diff logic runs on old vs new
    // But for a "Live Editor", clearing it is cleaner visually during the "thinking" usage
    setAlignmentScore(null);
    setReasoning([]);
    setEvaluation(null);
    setAuditTrail([]);
    setInfluences(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t('authError'));

      const res = await fetch('/api/transform', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ inputText, temperature: sanitizedTemperature, instructions })
      });

      if (!res.ok) throw new Error(await res.text());

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setOutputText(data.output);
      setReasoning(Array.isArray(data.reasoning) ? data.reasoning : []);
      setAuditTrail(Array.isArray(data.auditTrail) ? data.auditTrail : []);
      setInfluences(data.influences || null);
      if (data.evaluation) {
        setEvaluation(data.evaluation);
        if (typeof data.evaluation.score === 'number') {
          setAlignmentScore(data.evaluation.score);
        }
      }

      // Auto-open insights after successful transform
      setShowInsights(true);
      // Auto-show diffs if it's a rewrite
      setShowDiff(true);

      if (settings?.autoCopy) {
        navigator.clipboard.writeText(data.output).catch(console.error);
        setToastMessage(t('copiedToClipboard') || 'Copied to clipboard!');
      }

      if (settings?.clearInput) {
        setInputText('');
      }

    } catch (err: any) {
      setErrorMessage(t('transformationFailed', { error: err?.message || t('unknownError') }));
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setReasoning([]);
    setAlignmentScore(null);
    setEvaluation(null);
    setAuditTrail([]);
    setInfluences(null);
    setInstructions('');
    setErrorMessage(null);
    if (typeof window !== 'undefined') {
      sessionStorage.clear(); // Or specific keys
    }
  };

  return (
    <div className="flex min-h-[calc(100dvh-136px)] flex-col gap-5 text-ink">
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="display-type text-3xl font-bold leading-tight text-ink sm:text-4xl">Rewrite with visible evidence</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/55">Transform synthetic source text, then inspect every rule, memory, audit decision, and corrective retry.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-azure/15 bg-azure/7 px-2.5 py-2 font-mono text-[10px] font-semibold text-azure">
            {showcaseContract.engine} · SIMULATED
          </span>
          <Button variant="ghost" size="sm" onClick={() => setShowRefine(!showRefine)} className={showRefine ? 'bg-ink/5 text-ink' : ''}>
            <Zap size={15} strokeWidth={1.75} className="mr-2" />
            {t('refine')}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowParams(!showParams)} className={showParams ? 'bg-ink/5 text-ink' : ''}>
            <Sliders size={15} strokeWidth={1.75} className="mr-2" />
            {t('parameters')}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowInsights(!showInsights)} className={showInsights ? 'bg-ink/5 text-ink' : ''}>
            <Sidebar size={15} strokeWidth={1.75} className="mr-2" />
            {t('insights')}
          </Button>
        </div>
      </section>

      {errorMessage && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-red-500/20 bg-red-500/8 p-4 text-sm text-red-700">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button type="button" onClick={() => setErrorMessage(null)} aria-label="Dismiss error" className="rounded-lg p-1 hover:bg-red-500/10">
            <X size={16} />
          </button>
        </div>
      )}

      {(showRefine || showParams) && (
        <section className="surface-elevated grid grid-cols-1 gap-6 rounded-2xl border border-ink/10 p-5 lg:grid-cols-[1fr_0.78fr]">
          {showRefine && (
            <div>
              <label htmlFor="transform-instructions" className="text-sm font-semibold text-ink">{t('refinePanel.contextualRefinements')}</label>
              <p className="mt-1 text-xs leading-5 text-ink/48">Instructions are applied by local rules. Try “Email” or “Slack” to verify the channel prefix.</p>
              <textarea
                id="transform-instructions"
                className="surface-recessed mt-3 h-24 w-full resize-none rounded-xl border border-ink/10 p-3 text-sm text-ink outline-none placeholder:text-ink/38 focus:border-azure focus:ring-4 focus:ring-azure/10"
                placeholder={t('refinePanel.placeholder')}
                value={instructions}
                onChange={(event) => setInstructions(event.target.value)}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {['Brief', 'Professional', 'Empathetic', 'Slack', 'Email', 'Linkedin'].map((chip) => (
                  <button
                    type="button"
                    key={chip}
                    onClick={() => setInstructions((current) => current ? `${current}, ${chip}` : chip)}
                    className="min-h-9 rounded-lg border border-ink/10 px-3 text-xs font-semibold text-ink/58 hover:border-azure/30 hover:bg-azure/5 hover:text-azure"
                  >
                    {t(`refinePanel.chips.${chip}`)}
                  </button>
                ))}
              </div>
            </div>
          )}
          {showParams && (
            <div className={showRefine ? 'border-t border-ink/8 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0' : ''}>
              <label htmlFor="temperature" className="text-sm font-semibold text-ink">{t('parametersPanel.temperature')}</label>
              <p className="mt-1 text-xs leading-5 text-ink/48">Legacy display control. The deterministic showcase ignores this value.</p>
              <div className="mt-5 flex items-center gap-4">
                <input
                  id="temperature"
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.1"
                  value={temperature}
                  onChange={(event) => setTemperature(parseFloat(event.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-azure"
                />
                <span className="rounded-lg bg-ink/5 px-2.5 py-1.5 font-mono text-xs font-semibold text-ink">{temperature.toFixed(1)}</span>
              </div>
            </div>
          )}
        </section>
      )}

      <section className={`grid min-h-[460px] flex-1 grid-cols-1 gap-4 ${showInsights ? 'xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_360px]' : 'lg:grid-cols-2'}`}>
        <div className="surface-elevated flex min-h-[360px] flex-col overflow-hidden rounded-2xl border border-ink/10">
          <div className="flex min-h-14 items-center justify-between border-b border-ink/8 px-5">
            <div>
              <p className="text-sm font-semibold text-ink">Source text</p>
              <p className="text-[11px] text-ink/42">Synthetic input</p>
            </div>
            <button type="button" onClick={handleClear} className="flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-ink/45 hover:bg-ink/5 hover:text-ink">
              <RefreshCw size={14} strokeWidth={1.75} />
              {t('editor.clear')}
            </button>
          </div>
          <textarea
            className="min-h-[260px] flex-1 resize-none bg-transparent p-6 text-[17px] leading-8 text-ink outline-none placeholder:text-ink/32 sm:p-8"
            placeholder={t('editor.inputPlaceholder')}
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
          />
          <div className="flex flex-col gap-3 border-t border-ink/8 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-ink/45">Private or production text does not belong in a public deployment.</p>
            <Button onClick={handleTransform} disabled={!inputText.trim() || isProcessing} isLoading={isProcessing}>
              {isProcessing ? 'Applying rules' : 'Transform text'}
              {!isProcessing && <ArrowRight size={16} strokeWidth={1.75} className="ml-2" />}
            </Button>
          </div>
        </div>

        <div className="surface-elevated flex min-h-[360px] flex-col overflow-hidden rounded-2xl border border-ink/10">
          <div className="flex min-h-14 items-center justify-between gap-3 border-b border-ink/8 px-5">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">Transformed result</p>
                <p className="text-[11px] text-ink/42">Deterministic output</p>
              </div>
              {alignmentScore !== null && (
                <button type="button" aria-label={`${alignmentScore.toFixed(1)} synthetic showcase score`} title="Synthetic showcase score" onClick={() => setShowInsights(true)} className="whitespace-nowrap rounded-lg bg-success/10 px-2 py-1 font-mono text-[10px] font-semibold text-success">
                  {alignmentScore.toFixed(1)}<span className="hidden 2xl:inline"> synthetic</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setShowDiff((current) => !current)} disabled={!outputText} className="flex h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-ink/48 hover:bg-ink/5 hover:text-ink disabled:opacity-30">
                {showDiff ? <EyeOff size={14} strokeWidth={1.75} /> : <Eye size={14} strokeWidth={1.75} />}
                {showDiff ? t('clean') : t('diffView')}
              </button>
              <button type="button" onClick={() => navigator.clipboard.writeText(outputText)} disabled={!outputText} className="flex h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-ink/48 hover:bg-ink/5 hover:text-ink disabled:opacity-30">
                <Copy size={14} strokeWidth={1.75} />
                {t('output.copy')}
              </button>
            </div>
          </div>
          {isProcessing ? (
            <div className="flex-1 space-y-4 p-8">
              <div className="skeleton h-5 w-11/12 rounded-lg" />
              <div className="skeleton h-5 w-9/12 rounded-lg" />
              <div className="skeleton h-5 w-10/12 rounded-lg" />
            </div>
          ) : outputText ? (
            <div className="flex-1 overflow-y-auto p-6 text-[17px] leading-8 sm:p-8">
              {showDiff ? (
                <div className="whitespace-pre-wrap">
                  {diffWords(inputText, outputText).map((segment, index) => (
                    <span
                      key={`${segment.text}-${index}`}
                      className={segment.type === 'added'
                        ? 'mx-0.5 rounded bg-azure/10 px-1 text-ink'
                        : segment.type === 'removed'
                          ? 'mx-0.5 text-red-500/70 line-through decoration-red-500/40'
                          : 'text-ink'}
                    >
                      {segment.text}{' '}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="whitespace-pre-wrap text-ink">{outputText}</p>
              )}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <ArrowRight size={28} strokeWidth={1.5} className="mb-4 text-azure/45" />
              <p className="text-sm font-semibold text-ink/55">{t('editor.readyToResonate')}</p>
              <p className="mt-2 max-w-[34ch] text-xs leading-5 text-ink/40">The result appears here with its visible evidence trace.</p>
            </div>
          )}
        </div>

        {showInsights && (
          <aside className="surface-elevated flex min-h-[420px] flex-col overflow-hidden rounded-2xl border border-ink/10">
            <div className="flex min-h-14 items-center justify-between border-b border-ink/8 px-5">
              <div>
                <p className="text-sm font-semibold text-ink">Evidence trace</p>
                <p className="text-[11px] text-ink/42">Why the output changed</p>
              </div>
              <button type="button" onClick={() => setShowInsights(false)} aria-label="Close evidence trace" className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 hover:bg-ink/5 hover:text-ink">
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>
            <div className="flex-1 space-y-7 overflow-y-auto p-5">
              {evaluation ? (
                <>
                  <div className="rounded-xl border border-highlight/20 bg-highlight-light p-3 text-xs leading-5 text-highlight-dark">
                    Scores and decisions are fixed showcase data, not live evaluation or measured quality.
                  </div>

                  <section>
                    <h3 className="text-xs font-semibold text-ink/48">Corrective retry</h3>
                    <div className="mt-3 space-y-3">
                      {auditTrail.map((step) => (
                        <div key={step.attempt} className="border-l-2 border-ink/12 pl-4">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-ink">Attempt {step.attempt}: {step.decision === 'retry' ? 'retry' : 'accept'}</span>
                            <span className={`font-mono text-[10px] font-semibold ${step.decision === 'retry' ? 'text-highlight' : 'text-success'}`}>{step.score.toFixed(1)}</span>
                          </div>
                          <p className="mt-1 text-xs leading-5 text-ink/52">{step.findings.join(' ')}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {influences && (
                    <section>
                      <h3 className="text-xs font-semibold text-ink/48">Visible influences</h3>
                      <div className="mt-3 space-y-4">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/38">Persona</p>
                          <p className="mt-1 text-sm font-medium text-ink">{influences.identity}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/38">Identity rules</p>
                          <div className="mt-2 space-y-2">{influences.rules.map((rule) => <p key={rule} className="text-xs leading-5 text-ink/58">{rule}</p>)}</div>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/38">Synthetic memories</p>
                          <div className="mt-2 space-y-2">{influences.memories.map((memory) => <p key={memory} className="text-xs leading-5 text-ink/58">{memory}</p>)}</div>
                        </div>
                      </div>
                    </section>
                  )}

                  <section>
                    <div className="flex items-end justify-between border-b border-ink/8 pb-3">
                      <span className="text-xs font-semibold text-ink/48">Synthetic score</span>
                      <span className="font-mono text-2xl font-semibold text-ink">{evaluation.score.toFixed(1)}<span className="text-xs text-ink/38"> / 10</span></span>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-ink/55">{evaluation.reasoning}</p>
                  </section>
                </>
              ) : (
                <div className="flex min-h-40 flex-col justify-center">
                  <p className="text-sm font-semibold text-ink/55">{t('insightsPanel.generateToSee')}</p>
                  <p className="mt-2 text-xs leading-5 text-ink/40">Transform the seeded text to reveal the corrective retry and its influences.</p>
                </div>
              )}

              {reasoning.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold text-ink/48">{t('insightsPanel.transformLogic')}</h3>
                  <div className="mt-3 space-y-3">
                    {reasoning.map((item) => (
                      <div key={item} className="flex items-start gap-3 text-xs leading-5 text-ink/55">
                        <Check size={14} strokeWidth={2} className="mt-0.5 shrink-0 text-azure" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </aside>
        )}
      </section>

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl bg-gunmetal px-4 py-3 text-white shadow-xl">
          <Check size={17} strokeWidth={2} className="text-azure-light" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
