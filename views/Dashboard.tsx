import React, { useCallback, useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, Button, Chip, TextArea } from '../components/Components';
import { ArrowRight, Sparkles, History, Copy, X, RefreshCw, AlertCircle, Check, Fingerprint } from 'lucide-react';
import { PageView } from '../types';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface IdentityProfile {
  tone: string;
  formality: string;
  directness: string;
  values: string[];
  vocabulary: {
    frequent_words: string[];
    avoid_words: string[];
  };
  sentence_structure?: {
    typical_length: string;
    patterns: string[];
  };
  formatting_preferences?: {
    default: string;
    structure: string;
  };
  rules?: {
    always: string[];
    never: string[];
  };
}

interface TransformationLog {
  id: string;
  input_text: string;
  final_output: string;
  alignment_score: number | null;
  created_at: string;
}

export const Dashboard: React.FC<{ onNavigate: (page: PageView) => void }> = ({ onNavigate }) => {
  const t = useTranslations('Dashboard');
  const { user, loading: authLoading } = useAuth();
  const [quickInput, setQuickInput] = useState('');
  const [quickOutput, setQuickOutput] = useState('');
  const [isTransforming, setIsTransforming] = useState(false);
  const [identity, setIdentity] = useState<IdentityProfile | null>(null);
  const [loadingIdentity, setLoadingIdentity] = useState(true);
  const [transformations, setTransformations] = useState<TransformationLog[]>([]);
  const [loadingTransformations, setLoadingTransformations] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [userName, setUserName] = useState('');

  // Fetch identity and transformation history on mount
  const fetchData = useCallback(async () => {
    // If auth is still loading, don't do anything yet. Keep initial loading state.
    if (authLoading) return;

    if (!user) {
      setLoadingIdentity(false);
      setLoadingTransformations(false);
      return;
    }

    // Ensure loading skeletons are shown when we start fetching
    setLoadingIdentity(true);
    setLoadingTransformations(true);

    // Set initial name from metadata while loading
    if (user.user_metadata?.full_name) {
      setUserName(user.user_metadata.full_name);
    }

    setError(null);
    try {
      // Parallel Fetching for Speed
      const profilePromise = supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      const identityPromise = supabase
        .from('identities')
        .select('identity_json')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      const transformationsPromise = supabase
        .from('transformations')
        .select('id, input_text, final_output, alignment_score, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      const [
        { data: profile },
        { data: idData, error: idError },
        { data: transData, error: transError }
      ] = await Promise.all([profilePromise, identityPromise, transformationsPromise]);

      // 0. Set Name
      if (profile?.full_name) {
        setUserName(profile.full_name);
      }

      // 1. Set Identity
      if (idData && !idError) {
        setIdentity(idData.identity_json as IdentityProfile);
      } else if (idError && idError.code !== 'PGRST116') {
        throw new Error(t('error.failedToLoadIdentity'));
      }

      // 2. Set Transformations
      if (transData && !transError) {
        setTransformations(transData as TransformationLog[]);
      } else if (transError) {
        throw new Error(t('error.failedToLoadHistory'));
      }
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      setError(error.message || t('error.failedToLoadData'));
    } finally {
      setLoadingIdentity(false);
      setLoadingTransformations(false);
      setIsRefreshing(false);
    }
  }, [authLoading, user, t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refresh transformations after a successful transformation
  const refreshTransformations = async () => {
    if (!user) return;

    try {
      const { data: transData, error: transError } = await supabase
        .from('transformations')
        .select('id, input_text, final_output, alignment_score, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      if (transData && !transError) {
        setTransformations(transData as TransformationLog[]);
      }
    } catch (error) {
      console.error('Error refreshing transformations:', error);
    }
  };

  // Manual refresh function
  const handleRefresh = async () => {
    setIsRefreshing(true);
    setLoadingIdentity(true);
    setLoadingTransformations(true);
    await fetchData();
  };

  // Copy to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(quickOutput);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleQuickTransform = async () => {
    if (!quickInput.trim() || !user || !identity) return;

    setIsTransforming(true);
    setError(null);
    try {
      // Get the session token for authentication
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError(t('error.notLoggedIn'));
        setIsTransforming(false);
        return;
      }

      const res = await fetch('/api/transform', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ inputText: quickInput })
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setQuickOutput(data.output);
      // Clear input after successful transformation
      setQuickInput('');
      // Refresh transformation history
      await refreshTransformations();
    } catch (err: any) {
      setError(t('error.transformationFailed', { error: err.message || t('error.unknownError') }));
      console.error(err);
    } finally {
      setIsTransforming(false);
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t('recentActivity.time.justNow');
    if (diffMins < 60) return t('recentActivity.time.minutesAgo', { minutes: diffMins });
    if (diffHours < 24) return t('recentActivity.time.hoursAgo', { hours: diffHours });
    if (diffDays < 7) return t('recentActivity.time.daysAgo', { days: diffDays });
    return date.toLocaleDateString();
  };

  // Get preview text from input
  const getPreview = (text: string, maxLength: number = 50) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-8">
      {/* Error Banner */}
      {error && (
        <div className="flex items-start justify-between rounded-xl border border-highlight/20 bg-highlight-light p-4">
          <div className="flex items-start gap-3 flex-1">
            <AlertCircle className="text-highlight flex-shrink-0 mt-0.5" size={20} />
            <div className="flex-1">
              <p className="mb-1 text-sm font-semibold text-highlight-dark">{t('error.title')}</p>
              <p className="text-sm text-ink/80">{error}</p>
            </div>
          </div>
          <div className="flex gap-2 ml-4">
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>
              <X size={16} />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleRefresh}>
              {t('error.retry')}
            </Button>
          </div>
        </div>
      )}

      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <h2 className="display-type text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {t('header.greeting', { name: userName ? userName.split(' ')[0] : t('header.fallbackName') })}
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink/55">{t('header.subtitle')}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleRefresh} isLoading={isRefreshing}>
          <RefreshCw size={15} strokeWidth={1.75} className="mr-2" />
          Refresh demo state
        </Button>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-ink/8 px-6 py-5">
            <div>
              <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">Quick transform</h3>
              <p className="mt-1 text-xs text-ink/45">Uses the deterministic showcase engine</p>
            </div>
            <Sparkles size={20} strokeWidth={1.5} className="text-azure" />
          </div>
          <CardContent className="p-6 sm:p-8">
          {quickOutput ? (
            <div className="route-enter relative">
              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h4 className="text-sm font-semibold text-azure">{t('workbench.resonatedOutput')}</h4>
                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost" onClick={() => setQuickOutput('')} className="text-ink/60 hover:text-ink">
                    {t('workbench.newRewrite')}
                  </Button>
                  <Button onClick={handleCopy} className={`min-w-[100px] ${copySuccess ? 'bg-mint text-white' : ''}`}>
                    {copySuccess ? <><Check size={16} className="mr-2" /> {t('workbench.copied')}</> : <><Copy size={16} className="mr-2" /> {t('workbench.copyText')}</>}
                  </Button>
                </div>
              </div>

              <div className="surface-recessed min-h-[220px] rounded-xl border border-ink/8 p-6 text-[17px] leading-8 text-ink">
                {quickOutput}
              </div>
            </div>
          ) : (
            <div>
              <TextArea
                placeholder={t('workbench.placeholder')}
                className="min-h-[250px] w-full resize-none border-0 bg-transparent p-0 text-[17px] leading-8 text-ink placeholder:text-ink/30 focus:ring-0"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                disabled={isTransforming}
                autoFocus
              />

              <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-ink/8 pt-5 sm:flex-row sm:items-center">
                <p className="max-w-md text-xs leading-5 text-ink/42">Synthetic text only. Results are simulated and recorded in browser-local history.</p>
                <Button
                  onClick={handleQuickTransform}
                  isLoading={isTransforming}
                  disabled={isTransforming || !quickInput.trim() || !identity}
                >
                  {isTransforming ? t('workbench.resonating') : <>{t('workbench.resonateText')} <ArrowRight size={18} className="ml-2" /></>}
                </Button>
              </div>
            </div>
          )}
          </CardContent>
        </Card>

        <aside className="surface-elevated rounded-2xl border border-ink/10 p-6">
          {loadingIdentity ? (
            <div className="space-y-4">
              <div className="skeleton h-10 w-10 rounded-xl" />
              <div className="skeleton h-5 w-3/4 rounded-lg" />
              <div className="skeleton h-4 w-full rounded-lg" />
              <div className="skeleton h-4 w-5/6 rounded-lg" />
            </div>
          ) : identity ? (
            <>
              <Fingerprint size={24} strokeWidth={1.5} className="text-azure" />
              <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-ink">Active identity</h3>
              <p className="mt-1 text-sm font-medium leading-6 text-ink">{identity.tone || t('identityHud.activeFallback')}</p>
              <div className="mt-6 space-y-5 border-t border-ink/8 pt-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/38">Style</p>
                  <p className="mt-2 text-sm leading-6 text-ink/58">{identity.formality} · {identity.directness}</p>
                </div>
                {identity.values?.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/38">Values</p>
                    <div className="mt-2 flex flex-wrap gap-2">{identity.values.slice(0, 4).map((value) => <Chip key={value} label={value} />)}</div>
                  </div>
                )}
              </div>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('editor')} className="mt-6 -ml-3 text-azure">{t('identityHud.editProfile')}</Button>
            </>
          ) : (
            <div>
              <Fingerprint size={24} strokeWidth={1.5} className="text-azure" />
              <p className="mt-4 text-sm leading-6 text-ink/55">No synthetic identity is active.</p>
              <Button onClick={() => onNavigate('onboarding')} size="sm" className="mt-5">
                <Sparkles size={14} className="mr-2" /> {t('identityHud.createIdentity')}
              </Button>
            </div>
          )}
        </aside>
      </section>

      <section className="surface-elevated overflow-hidden rounded-2xl border border-ink/10">
        <div className="flex items-center justify-between border-b border-ink/8 px-6 py-5">
          <div>
            <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">{t('recentActivity.title')}</h3>
            <p className="mt-1 text-xs text-ink/45">Synthetic browser-local history</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('history')}
            className="text-azure hover:text-azure-hover"
          >
            {t('recentActivity.viewAll')}
          </Button>
        </div>

        {loadingTransformations ? (
          <div className="space-y-0 p-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 border-b border-ink/8 p-4 last:border-b-0">
                <div className="skeleton h-10 w-10 rounded-xl" />
                <div className="flex-1 space-y-2"><div className="skeleton h-4 w-3/4 rounded" /><div className="skeleton h-3 w-1/2 rounded" /></div>
              </div>
            ))}
          </div>
        ) : transformations.length > 0 ? (
          <div>
            {transformations.map((item) => (
              <button
                key={item.id}
                type="button"
                className="group grid w-full grid-cols-1 gap-3 border-b border-ink/8 px-6 py-5 text-left transition-colors last:border-b-0 hover:bg-ink/[0.025] sm:grid-cols-[120px_1fr_auto] sm:items-center"
                onClick={() => {
                  navigator.clipboard.writeText(item.final_output);
                }}
              >
                <span className="text-xs font-medium text-ink/42">{formatDate(item.created_at)}</span>
                <span className="line-clamp-2 text-sm font-medium leading-6 text-ink">{getPreview(item.final_output, 140)}</span>
                <span className="flex items-center gap-3">
                  {item.alignment_score !== null && <span className="font-mono text-[10px] font-semibold text-mint">{item.alignment_score.toFixed(1)} synthetic</span>}
                  <Copy size={14} strokeWidth={1.75} className="text-ink/25 transition-colors group-hover:text-azure" />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <History size={24} strokeWidth={1.5} className="mx-auto text-azure/50" />
            <p className="mt-3 text-sm text-ink/45">{t('recentActivity.empty')}</p>
          </div>
        )}
      </section>
    </div>
  );
};
