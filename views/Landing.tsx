import React, { useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Brain,
  Check,
  ChevronDown,
  Code2,
  Database,
  FileJson,
  Fingerprint,
  History,
  Menu,
  Moon,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';

import { usePathname, useRouter } from '@/src/i18n/navigation';
import { Button } from '../components/Components';
import { simulateDemoTransform, showcaseContract } from '../lib/demo';
import { PageView } from '../types';

type PreviewResult = ReturnType<typeof simulateDemoTransform>;

const SAMPLE_INPUT = 'We should leverage cross-functional alignment to maximize stakeholder outcomes before launch.';

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${inverse ? 'bg-white' : 'surface-elevated border border-ink/10'}`}>
        <Image src="/Resonate-Logo.png" alt="" width={25} height={25} className="h-6 w-6 object-contain" />
      </span>
      <span className={`text-[17px] font-bold tracking-[-0.035em] ${inverse ? 'text-white' : 'text-ink'}`}>Resonate</span>
    </span>
  );
}

function TransformationPreview() {
  const reduceMotion = useReducedMotion();
  const [input, setInput] = useState(SAMPLE_INPUT);
  const [result, setResult] = useState<PreviewResult | null>(null);

  const transform = () => setResult(simulateDemoTransform(input));

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="surface-elevated resonate-shadow relative overflow-hidden rounded-2xl border border-ink/10"
    >
      <div className="flex items-center justify-between border-b border-ink/8 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-ink">Transformation workbench</p>
          <p className="mt-0.5 text-xs text-ink/48">Deterministic local example</p>
        </div>
        <Code2 size={18} strokeWidth={1.75} className="text-azure" />
      </div>

      <div className="grid min-h-[440px] grid-cols-1 lg:grid-cols-[1fr_0.92fr]">
        <div className="flex min-h-[220px] flex-col border-b border-ink/8 p-5 lg:border-b-0 lg:border-r">
          <label htmlFor="hero-source" className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/42">
            Synthetic source
          </label>
          <textarea
            id="hero-source"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setResult(null);
            }}
            className="min-h-[142px] flex-1 resize-none bg-transparent text-[17px] leading-7 text-ink outline-none placeholder:text-ink/35"
          />
          <Button onClick={transform} disabled={!input.trim()} className="mt-5 w-full sm:w-auto">
            Run example
            <ArrowRight size={16} strokeWidth={1.75} className="ml-2" />
          </Button>
        </div>

        <div className="surface-recessed flex min-h-[220px] flex-col p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/42">Result and evidence</span>
            <span className="rounded-lg bg-azure/8 px-2 py-1 font-mono text-[10px] font-semibold text-azure">SIMULATED</span>
          </div>

          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                className="flex flex-1 flex-col"
              >
                <p className="text-[17px] font-medium leading-7 text-ink">{result.output}</p>

                <div className="mt-auto space-y-3 pt-7">
                  {result.auditTrail.map((attempt) => (
                    <div key={attempt.attempt} className="flex items-start gap-3 border-t border-ink/10 pt-3">
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${attempt.decision === 'accept' ? 'bg-mint/10 text-mint' : 'bg-highlight-light text-highlight'}`}>
                        {attempt.attempt}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-xs font-semibold text-ink">{attempt.decision === 'accept' ? 'Accepted' : 'Corrective retry'}</span>
                          <span className="font-mono text-[10px] text-ink/48">{attempt.score.toFixed(1)} synthetic score</span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-ink/58">{attempt.findings[0]}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" exit={{ opacity: 0 }} className="flex flex-1 flex-col justify-center">
                <Sparkles size={26} strokeWidth={1.5} className="mb-4 text-azure" />
                <p className="max-w-[28ch] text-sm font-semibold text-ink">Run the example to inspect the output and corrective retry.</p>
                <p className="mt-2 max-w-[34ch] text-xs leading-5 text-ink/52">No model, provider, database, or credential is used.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

const Reveal = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const Landing: React.FC<{
  onLogin: () => void;
  onSignup: () => void;
  onNavigate?: (page: PageView) => void;
}> = ({ onLogin, onNavigate }) => {
  const t = useTranslations('Landing');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const openShowcase = () => onNavigate?.('dashboard');

  const changeLanguage = (nextLocale: string) => {
    router.replace(pathname, { locale: nextLocale });
    setIsLangMenuOpen(false);
  };

  const toggleTheme = () => {
    setIsDark((current) => {
      const next = !current;
      document.documentElement.dataset.theme = next ? 'dark' : 'light';
      localStorage.setItem('resonate-theme', next ? 'dark' : 'light');
      return next;
    });
  };

  React.useEffect(() => {
    setIsDark(document.documentElement.dataset.theme === 'dark');
  }, []);

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-paper text-ink">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42 }}
        className="surface-elevated sticky top-0 z-30 border-b border-ink/8"
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => router.push('/')} aria-label="Resonate home">
            <BrandMark />
          </button>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-ink/58 md:flex" aria-label="Primary">
            <a href="#proof" className="transition-colors hover:text-ink">{t('nav.difference')}</a>
            <a href="#system" className="transition-colors hover:text-ink">{t('nav.product')}</a>
            <a href="#boundaries" className="transition-colors hover:text-ink">Boundaries</a>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsLangMenuOpen((open) => !open)}
                className="flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold uppercase text-ink/58 hover:bg-ink/5 hover:text-ink"
              >
                {locale}
                <ChevronDown size={14} strokeWidth={1.75} />
              </button>
              <AnimatePresence>
                {isLangMenuOpen && (
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="surface-elevated resonate-shadow absolute right-0 top-12 min-w-24 overflow-hidden rounded-xl border border-ink/10 p-1"
                  >
                    {['en', 'fr', 'de'].map((language) => (
                      <button
                        type="button"
                        key={language}
                        onClick={() => changeLanguage(language)}
                        className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-semibold uppercase ${locale === language ? 'bg-azure/8 text-azure' : 'text-ink/60 hover:bg-ink/5 hover:text-ink'}`}
                      >
                        {language}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button type="button" onClick={toggleTheme} aria-label={isDark ? 'Use light theme' : 'Use dark theme'} className="flex h-10 w-10 items-center justify-center rounded-xl text-ink/58 hover:bg-ink/5 hover:text-ink">
              {isDark ? <Sun size={17} strokeWidth={1.75} /> : <Moon size={17} strokeWidth={1.75} />}
            </button>
            <button type="button" onClick={onLogin} className="h-10 px-3 text-sm font-semibold text-ink/62 hover:text-ink">
              {t('nav.logIn')}
            </button>
            <Button size="sm" onClick={openShowcase}>Open showcase</Button>
          </div>

          <button type="button" onClick={() => setIsMobileMenuOpen(true)} aria-label="Open menu" className="flex h-10 w-10 items-center justify-center rounded-xl text-ink md:hidden">
            <Menu size={20} strokeWidth={1.75} />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-gunmetal/45 backdrop-blur-sm md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.aside
              initial={reduceMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="surface-elevated ml-auto flex h-full w-[min(88vw,340px)] flex-col p-5"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <BrandMark />
                <button type="button" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-xl text-ink/60 hover:bg-ink/5 hover:text-ink">
                  <X size={20} strokeWidth={1.75} />
                </button>
              </div>
              <nav className="mt-12 flex flex-col gap-1 text-lg font-semibold">
                {[['#proof', t('nav.difference')], ['#system', t('nav.product')], ['#boundaries', 'Boundaries']].map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setIsMobileMenuOpen(false)} className="rounded-xl px-3 py-3 text-ink/70 hover:bg-ink/5 hover:text-ink">{label}</a>
                ))}
              </nav>
              <div className="mt-auto space-y-2">
                <Button onClick={openShowcase} className="w-full">Open showcase</Button>
                <button type="button" onClick={onLogin} className="min-h-11 w-full rounded-xl text-sm font-semibold text-ink/60 hover:bg-ink/5 hover:text-ink">{t('nav.logIn')}</button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <section className="hero-plane border-b border-ink/8">
          <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:min-h-[calc(100dvh-72px)] lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:px-8">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl"
            >
              <p className="mb-6 text-[11px] font-bold uppercase tracking-[0.16em] text-azure">{t('hero.systemOnline')}</p>
              <h1 className="display-type text-[clamp(2.9rem,6vw,5.8rem)] font-bold leading-[0.98] text-ink">
                {t('hero.titlePart1')} <span className="text-azure">{t('hero.titlePart2')}</span>
              </h1>
              <p className="mt-6 max-w-[44ch] text-base leading-7 text-ink/62 sm:text-lg">{t('hero.description')}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" onClick={openShowcase}>
                  Open showcase
                  <ArrowRight size={17} strokeWidth={1.75} className="ml-2" />
                </Button>
                <Button size="lg" variant="secondary" onClick={() => document.getElementById('boundaries')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })}>
                  Read boundaries
                </Button>
              </div>
            </motion.div>

            <TransformationPreview />
          </div>
        </section>

        <section id="proof" className="px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-2xl">
              <h2 className="display-type text-4xl font-bold leading-[1.05] text-ink sm:text-5xl">{t('differenceSection.differenceTitle')}</h2>
              <p className="mt-5 max-w-[58ch] text-base leading-7 text-ink/60 sm:text-lg">Every change is connected to an inspectable identity rule or synthetic memory.</p>
            </Reveal>

            <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
              <Reveal className="space-y-8">
                <div className="border-l-2 border-ink/14 pl-6">
                  <p className="text-xs font-semibold text-ink/42">Before</p>
                  <p className="mt-3 text-xl leading-8 text-ink/58">“{t('differenceSection.standardOutputExample')}”</p>
                </div>
                <div className="border-l-2 border-azure pl-6">
                  <p className="text-xs font-semibold text-azure">After</p>
                  <p className="mt-3 text-xl font-semibold leading-8 text-ink">“Let’s align across teams so launch decisions are clear, useful, and ready before they become urgent.”</p>
                </div>
              </Reveal>

              <Reveal className="surface-elevated rounded-2xl border border-ink/10 p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-ink/10 pb-5">
                  <div>
                    <p className="text-sm font-semibold text-ink">Visible influences</p>
                    <p className="mt-1 text-xs text-ink/48">Founder / Operator persona</p>
                  </div>
                  <Fingerprint size={24} strokeWidth={1.5} className="text-azure" />
                </div>
                <div className="mt-2">
                  {[
                    ['Identity rule', 'Make the useful part obvious first'],
                    ['Vocabulary rule', 'Replace vague business language'],
                    ['Synthetic memory', 'Prefer practical specificity over broad claims'],
                  ].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-1 gap-1 border-b border-ink/8 py-4 last:border-b-0 sm:grid-cols-[130px_1fr] sm:gap-5">
                      <span className="text-xs font-semibold text-ink/42">{label}</span>
                      <span className="text-sm font-medium leading-6 text-ink">{value}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="system" className="surface-recessed border-y border-ink/8 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-14 lg:grid-cols-[1.06fr_0.94fr] lg:gap-20">
            <Reveal className="relative overflow-hidden rounded-2xl">
              <Image
                src="/media/identity-memory-still-life.png"
                alt="Cobalt threads connecting structured notes on a cool silver work surface"
                width={1586}
                height={992}
                className="aspect-[16/10] h-auto w-full object-cover"
                sizes="(max-width: 1024px) 100vw, 56vw"
              />
            </Reveal>

            <Reveal>
              <h2 className="display-type text-4xl font-bold leading-[1.05] text-ink sm:text-5xl">{t('architecture.architectureTitle')}</h2>
              <p className="mt-5 max-w-[52ch] text-base leading-7 text-ink/60">{t('architecture.architectureDescription')}</p>
              <div className="mt-10 space-y-1">
                {[
                  [FileJson, 'Structured identity', 'Tone, vocabulary, values, formatting, and explicit rules'],
                  [Brain, 'Synthetic memory', 'Fixed local selection, with no embeddings or vector database'],
                  [Repeat2, 'Corrective retry', 'A visible deterministic audit runs until the local acceptance rule passes'],
                  [History, 'Inspectable history', 'Synthetic transformations remain available in browser storage'],
                ].map(([Icon, title, description]) => {
                  const ItemIcon = Icon as React.ComponentType<{ size?: number; strokeWidth?: number }>;
                  return (
                    <div key={title as string} className="grid grid-cols-[42px_1fr] gap-4 border-b border-ink/8 py-4 last:border-b-0">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-azure/8 text-azure">
                        <ItemIcon size={19} strokeWidth={1.75} />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">{title as string}</p>
                        <p className="mt-1 text-sm leading-6 text-ink/56">{description as string}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </section>

        <section id="boundaries" className="px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-3xl">
              <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.16em] text-azure">Public-safe by construction</p>
              <h2 className="display-type text-4xl font-bold leading-[1.05] text-ink sm:text-5xl">The boundary is part of the product.</h2>
              <p className="mt-5 max-w-[60ch] text-base leading-7 text-ink/60">This artifact demonstrates the idea without pretending the historical provider architecture is running.</p>
            </Reveal>

            <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-[1.18fr_0.82fr]">
              <Reveal className="surface-elevated rounded-2xl border border-ink/10 p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <ShieldCheck size={26} strokeWidth={1.5} className="mt-0.5 shrink-0 text-azure" />
                  <div>
                    <h3 className="text-xl font-semibold tracking-[-0.025em] text-ink">What runs now</h3>
                    <p className="mt-2 text-sm leading-6 text-ink/58">A credential-free, browser-local deterministic simulation.</p>
                  </div>
                </div>
                <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                  {[
                    'Synthetic identities and personas',
                    'Synthetic memory and history',
                    'Deterministic transformation rules',
                    'Visible simulated audit and retry',
                    'Browser-local billing state',
                    'No environment switch to production',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <Check size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-mint" />
                      <span className="text-sm leading-6 text-ink/72">{item}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal className="rounded-2xl border border-ink/10 bg-gunmetal p-6 text-white sm:p-8">
                <Database size={25} strokeWidth={1.5} className="text-azure-light" />
                <h3 className="mt-6 text-xl font-semibold tracking-[-0.025em]">What does not run</h3>
                <div className="mt-6 space-y-4 text-sm leading-6 text-white/62">
                  <p>No LLM or embedding provider receives identity, memory, source text, or output.</p>
                  <p>No Supabase, pgvector, production authentication, Stripe checkout, or external write is reachable.</p>
                  <p>No latency, quality, privacy, or provider-support benchmark is claimed.</p>
                </div>
                <p className="mt-8 border-t border-white/12 pt-5 font-mono text-[11px] leading-5 text-white/44">{showcaseContract.engine}</p>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="surface-recessed border-t border-ink/8 px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <Reveal className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h2 className="display-type text-4xl font-bold leading-[1.05] text-ink sm:text-5xl">Inspect the system yourself.</h2>
              <p className="mt-5 max-w-[48ch] text-base leading-7 text-ink/60">Follow the complete synthetic journey without credentials, private data, provider calls, or billing.</p>
            </div>
            <Button size="lg" onClick={openShowcase}>
              Open showcase
              <ArrowRight size={17} strokeWidth={1.75} className="ml-2" />
            </Button>
          </Reveal>
        </section>
      </main>

      <footer className="surface-elevated border-t border-ink/8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <BrandMark />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-ink/48">
            <button type="button" onClick={() => onNavigate?.('privacy')} className="hover:text-ink">Privacy</button>
            <button type="button" onClick={() => onNavigate?.('terms')} className="hover:text-ink">Terms</button>
            <span>Deterministic simulation, not a live AI service.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
