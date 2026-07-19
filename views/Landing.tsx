import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLocale } from 'next-intl';

import { usePathname, useRouter } from '@/src/i18n/navigation';
import { PageView } from '../types';

const EASE = [0.16, 1, 0.3, 1] as const;

const WIRE_TOKENS = [
  { b: 'We should', a: 'Let’s', swap: true },
  { b: 'leverage', a: 'use', swap: true },
  { b: 'cross-functional alignment to', a: 'cross-functional alignment to', swap: false },
  { b: 'maximize stakeholder outcomes', a: 'ship results people can actually use', swap: true },
  { b: 'before launch.', a: 'before launch.', swap: false },
];

const HERO_CHIPS = [
  {
    text: 'identity: Founder / Operator · v4',
    className: 'bg-ink/5 text-ink/60',
    caption: 'raw AI draft, before transformation',
    mono: 'engine: resonate-transform',
  },
  {
    text: 'audit 6.4 — corrective retry',
    className: 'bg-highlight-light text-highlight',
    caption: 'vocabulary rules flagged 3 phrases',
    mono: 'audit: attempt 1 of 2',
  },
  {
    text: 'audit 9.2 — accepted',
    className: 'bg-success/10 text-success',
    caption: 'rewritten in your voice, trace saved to history',
    mono: 'audit: attempt 2 of 2',
  },
];

const PERSONAS = {
  founder: {
    output:
      'Quick heads-up on Q3: we need the team aligned on goals now so we ship by October. Keep the process lean.',
    influences: [
      { kind: 'identity rule', text: 'Make the useful part obvious first' },
      { kind: 'vocabulary', text: 'Replaced "leverage", "optimize" with concrete verbs' },
      { kind: 'memory', text: 'Prefers lean process; direct with leadership' },
    ],
  },
  support: {
    output:
      'Thanks for flagging this. Here’s where Q3 goals stand, what’s already decided, and the one thing we still need from your team to stay on track for October.',
    influences: [
      { kind: 'identity rule', text: 'Acknowledge, then answer, then next step' },
      { kind: 'tone', text: 'Reassuring, friendly professional' },
      { kind: 'memory', text: 'Always state what is needed from the customer' },
    ],
  },
};

const STEPS = [
  {
    num: '01',
    title: 'The interview',
    body:
      'A short conversation captures how you actually communicate — tone, formality, the words you reach for, and the ones you never would.',
  },
  {
    num: '02',
    title: 'A structured identity',
    body: 'Your style compiles into a portable, versioned file — readable by you, not locked inside a model.',
  },
  {
    num: '03',
    title: 'Transform, audit, retry',
    body:
      'Every rewrite is scored against your identity. Fall below the threshold and a corrective pass runs — visibly, with the reason attached.',
  },
];

function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <Image src="/Resonate-Logo.png" alt="" width={size} height={size} className="object-contain" style={{ height: size, width: size }} />
      <span className="text-base font-bold tracking-[-0.03em] text-ink">Resonate</span>
    </span>
  );
}

const Reveal = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

function HeroCard() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState(reduceMotion ? 2 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => setPhase((current) => (current + 1) % 3), 2400);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const chip = HERO_CHIPS[phase];

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.36 }}
      className="mx-auto mt-[72px] max-w-[880px] overflow-hidden rounded-[18px] border border-ink/8 bg-surface-elevated text-left shadow-[0_1px_2px_rgba(0,0,0,0.05),0_32px_80px_-24px_rgba(0,0,0,0.18)]"
    >
      <div className="flex items-center justify-between border-b border-ink/8 px-[22px] py-3.5">
        <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">
          <span className="h-[7px] w-[7px] animate-pulse rounded-full bg-azure" />
          Live transform
        </span>
        <span className="font-mono text-[11px] text-ink/40">{chip.mono}</span>
      </div>
      <div className="min-h-[130px] px-[34px] pb-7 pt-[34px]">
        <p className="text-[clamp(19px,2.6vw,26px)] font-medium leading-[1.55] tracking-[-0.015em]">
          {WIRE_TOKENS.map((token, index) => {
            let className = 'text-ink/80';
            let text = token.b;
            if (token.swap) {
              if (phase === 1) className = 'text-highlight underline decoration-highlight/50 decoration-2 underline-offset-4';
              if (phase === 2) {
                className = 'text-azure';
                text = token.a;
              }
            }
            return (
              <span key={index} className={`transition-colors duration-500 ${className}`}>
                {text}{' '}
              </span>
            );
          })}
        </p>
      </div>
      <div className="flex items-center gap-2.5 px-[34px] pb-[26px]">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-500 ${chip.className}`}>
          {chip.text}
        </span>
        <span className="text-xs text-ink/40">{chip.caption}</span>
      </div>
    </motion.div>
  );
}

function PersonaShowcase() {
  const [persona, setPersona] = useState<'founder' | 'support'>('founder');
  const active = PERSONAS[persona];

  return (
    <Reveal className="mt-14 overflow-hidden rounded-[18px] border border-ink/8 bg-surface-elevated shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between gap-4 border-b border-ink/8 px-[26px] py-[18px]">
        <span className="text-[13px] font-semibold text-ink/50">Active persona</span>
        <div className="flex gap-1.5 rounded-[11px] bg-surface-recessed p-1">
          {([['founder', 'Founder / Operator'], ['support', 'Customer Support']] as const).map(([id, label]) => {
            const isActive = persona === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPersona(id)}
                aria-pressed={isActive}
                className={`h-[34px] rounded-lg px-4 text-[13px] font-semibold transition-all ${
                  isActive ? 'bg-surface-elevated text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-ink/50 hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="border-b border-ink/8 p-[34px] md:border-b-0 md:border-r">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/38">Raw AI draft</p>
          <p className="mt-[18px] text-[17px] leading-[30px] text-ink/50">
            “It is imperative that the team aligns on the strategic objectives for the third quarter. We must leverage
            cross-functional collaboration and optimize our workflows for efficiency.”
          </p>
        </div>
        <div className="bg-[linear-gradient(180deg,rgb(var(--azure)/0.035),transparent_70%)] p-[34px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-azure">In your voice</p>
          <p className="mt-[18px] text-[17px] font-medium leading-[30px] text-ink">“{active.output}”</p>
          <div className="mt-[26px] flex flex-col gap-2.5 border-t border-ink/8 pt-5">
            {active.influences.map((influence) => (
              <div key={influence.kind} className="grid grid-cols-[118px_1fr] items-baseline gap-3.5">
                <span className="font-mono text-[10.5px] text-ink/40">{influence.kind}</span>
                <span className="text-[13px] font-medium text-ink/75">{influence.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function StepCard({ index, className = '', style }: { index: number; className?: string; style?: React.CSSProperties }) {
  const base = `box-border rounded-[18px] p-8 ${className}`;
  if (index === 0) {
    return (
      <div className={`${base} border border-ink/8 bg-surface-elevated shadow-[0_24px_60px_-20px_rgba(0,0,0,0.15)]`} style={style}>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/40">Identity interview</p>
        <div className="mt-7 flex flex-col gap-4">
          <div className="max-w-[85%] self-start rounded-[14px_14px_14px_4px] bg-surface-recessed px-[18px] py-3.5 text-[14.5px] leading-6 text-ink/70">
            When you disagree with someone senior, how do you say it?
          </div>
          <div className="max-w-[85%] self-end rounded-[14px_14px_4px_14px] bg-azure/[0.08] px-[18px] py-3.5 text-[14.5px] leading-6 text-ink">
            Directly, but I lead with what I agree with first. No hedging language.
          </div>
          <div className="max-w-[85%] self-start rounded-[14px_14px_14px_4px] bg-surface-recessed px-[18px] py-3.5 text-[14.5px] leading-6 text-ink/70">
            Any words you&apos;d never use?
          </div>
          <div className="max-w-[85%] self-end rounded-[14px_14px_4px_14px] bg-azure/[0.08] px-[18px] py-3.5 text-[14.5px] leading-6 text-ink">
            “Synergy”. “Leverage”. Anything that sounds like a press release.
          </div>
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className={`${base} overflow-hidden border border-white/10 bg-gunmetal shadow-[0_24px_60px_-20px_rgba(0,0,0,0.3)]`} style={style}>
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs text-white/55">identity.json</p>
          <span className="font-mono text-[10.5px] text-white/35">v4 · versioned</span>
        </div>
        <pre className="mt-6 whitespace-pre-wrap font-mono text-[13px] leading-[22px] text-white/75">
{`{
  `}<span className="text-azure-light">&quot;tone&quot;</span>: <span className="text-white/70">&quot;Calm, direct, strategically warm&quot;</span>,{`
  `}<span className="text-azure-light">&quot;directness&quot;</span>: <span className="text-white/70">&quot;High&quot;</span>,{`
  `}<span className="text-azure-light">&quot;values&quot;</span>: [<span className="text-white/70">&quot;clarity&quot;</span>, <span className="text-white/70">&quot;craft&quot;</span>, <span className="text-white/70">&quot;trust&quot;</span>],{`
  `}<span className="text-azure-light">&quot;avoid_words&quot;</span>: [<span className="text-white/70">&quot;synergy&quot;</span>, <span className="text-white/70">&quot;leverage&quot;</span>],{`
  `}<span className="text-azure-light">&quot;rules&quot;</span>: {`{`}{`
    `}<span className="text-azure-light">&quot;always&quot;</span>: [<span className="text-white/70">&quot;Make the useful part obvious first&quot;</span>]{`
  }
}`}
        </pre>
      </div>
    );
  }
  return (
    <div className={`${base} border border-ink/8 bg-surface-elevated shadow-[0_24px_60px_-20px_rgba(0,0,0,0.15)]`} style={style}>
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/40">Audit trail</p>
      <div className="mt-7 flex flex-col">
        <div className="relative grid grid-cols-[30px_1fr] gap-4 pb-6">
          <span className="absolute bottom-0 left-[14px] top-[30px] w-0.5 bg-ink/8" />
          <span className="z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-highlight-light text-xs font-bold text-highlight">1</span>
          <div>
            <p className="mt-0.5 text-[14.5px] font-semibold text-ink">Attempt scored 6.4 — below threshold</p>
            <p className="mt-1.5 text-[13.5px] leading-[22px] text-ink/55">Flagged “leverage” against your vocabulary rules. A corrective pass was triggered.</p>
          </div>
        </div>
        <div className="relative grid grid-cols-[30px_1fr] gap-4 pb-6">
          <span className="absolute bottom-0 left-[14px] top-[30px] w-0.5 bg-ink/8" />
          <span className="z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-azure/10 text-xs font-bold text-azure">2</span>
          <div>
            <p className="mt-0.5 text-[14.5px] font-semibold text-ink">Corrective rewrite</p>
            <p className="mt-1.5 text-[13.5px] leading-[22px] text-ink/55">Replaced flagged terms, preserved meaning, re-applied sentence rules.</p>
          </div>
        </div>
        <div className="grid grid-cols-[30px_1fr] gap-4">
          <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-success/10 text-[13px] font-bold text-success">✓</span>
          <div>
            <p className="mt-0.5 text-[14.5px] font-semibold text-success">Accepted at 9.2</p>
            <p className="mt-1.5 text-[13.5px] leading-[22px] text-ink/55">Aligned with your identity. The full trace stays inspectable in History.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-step'));
            if (!Number.isNaN(index)) setActiveStep(index);
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' },
    );
    stepRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-[72px] grid grid-cols-1 items-start gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-[72px]">
      <div className="flex flex-col">
        {STEPS.map((step, index) => {
          const isActive = activeStep === index;
          return (
            <div
              key={step.num}
              data-step={index}
              ref={(node) => {
                stepRefs.current[index] = node;
              }}
              className="border-t border-ink/10 py-10"
            >
              <span className={`font-mono text-xs transition-colors ${isActive ? 'text-azure' : 'text-ink/35'}`}>{step.num}</span>
              <h3 className={`mt-3 text-2xl font-bold tracking-[-0.03em] transition-colors ${isActive ? 'text-ink' : 'text-ink/40'}`}>
                {step.title}
              </h3>
              <p className="mt-3 max-w-[42ch] text-[15.5px] leading-[26px] text-ink/55">{step.body}</p>
              <div className="mt-6 lg:hidden">
                <StepCard index={index} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="sticky top-[120px] hidden h-[480px] lg:block">
        {[0, 1, 2].map((index) => (
          <StepCard
            key={index}
            index={index}
            className="absolute inset-0 h-full transition-[opacity,transform] duration-500"
            style={{
              opacity: activeStep === index ? 1 : 0,
              transform: `translateY(${activeStep === index ? '0px' : index < activeStep ? '-14px' : '14px'})`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export const Landing: React.FC<{
  onLogin: () => void;
  onSignup: () => void;
  onNavigate?: (page: PageView) => void;
}> = ({ onLogin, onSignup, onNavigate }) => {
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

  useEffect(() => {
    setIsDark(document.documentElement.dataset.theme === 'dark');
  }, []);

  const NAV_LINKS: Array<[string, string]> = [
    ['#difference', 'Product'],
    ['#how', 'How it works'],
    ['#trust', 'Trust'],
  ];

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/8 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
          <button type="button" onClick={() => router.push('/')} aria-label="Resonate home">
            <BrandMark />
          </button>

          <nav className="hidden items-center gap-7 text-[13.5px] font-semibold text-ink/60 md:flex" aria-label="Primary">
            {NAV_LINKS.map(([href, label]) => (
              <a key={href} href={href} className="transition-colors hover:text-ink">
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Use light theme' : 'Use dark theme'}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink/55 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {isDark ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsLangMenuOpen((open) => !open)}
                className="flex h-9 items-center gap-1 rounded-[10px] px-2.5 text-xs font-semibold uppercase text-ink/55 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                {locale}
                <ChevronDown size={13} strokeWidth={1.75} />
              </button>
              <AnimatePresence>
                {isLangMenuOpen && (
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute right-0 top-11 min-w-24 overflow-hidden rounded-xl border border-ink/8 bg-surface-elevated p-1 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.2)]"
                  >
                    {['en', 'fr', 'de'].map((language) => (
                      <button
                        type="button"
                        key={language}
                        onClick={() => changeLanguage(language)}
                        className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-semibold uppercase ${
                          locale === language ? 'bg-azure/[0.08] text-azure' : 'text-ink/60 hover:bg-ink/5 hover:text-ink'
                        }`}
                      >
                        {language}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button type="button" onClick={onLogin} className="h-9 rounded-[10px] px-3.5 text-[13.5px] font-semibold text-ink/65 transition-colors hover:bg-ink/5 hover:text-ink">
              Log in
            </button>
            <button
              type="button"
              onClick={onSignup}
              className="inline-flex h-9 items-center rounded-[10px] bg-azure px-4 text-[13.5px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.12),0_8px_20px_rgba(36,87,214,0.18)] transition-colors hover:bg-azure-hover"
            >
              Start free
            </button>
          </div>

          <button type="button" onClick={() => setIsMobileMenuOpen(true)} aria-label="Open menu" className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink md:hidden">
            <Menu size={20} strokeWidth={1.75} />
          </button>
        </div>
      </header>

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
              transition={{ duration: 0.3, ease: EASE }}
              className="ml-auto flex h-full w-[min(88vw,340px)] flex-col bg-surface-elevated p-5"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <BrandMark />
                <button type="button" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu" className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink/55 hover:bg-ink/5 hover:text-ink">
                  <X size={20} strokeWidth={1.75} />
                </button>
              </div>
              <nav className="mt-10 flex flex-col gap-1 text-lg font-semibold">
                {NAV_LINKS.map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setIsMobileMenuOpen(false)} className="rounded-xl px-3 py-3 text-ink/70 hover:bg-ink/5 hover:text-ink">
                    {label}
                  </a>
                ))}
              </nav>
              <div className="mt-auto space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onSignup();
                  }}
                  className="h-11 w-full rounded-xl bg-azure text-sm font-semibold text-white"
                >
                  Start free
                </button>
                <button type="button" onClick={onLogin} className="h-11 w-full rounded-xl text-sm font-semibold text-ink/60 hover:bg-ink/5 hover:text-ink">
                  Log in
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <section className="border-b border-ink/8 bg-[radial-gradient(120%_90%_at_50%_-20%,rgb(var(--azure)/0.07),transparent_60%)]">
          <div className="mx-auto max-w-[1040px] px-6 pb-24 pt-[108px] text-center">
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="text-xs font-bold uppercase tracking-[0.18em] text-azure"
            >
              Your voice, structured
            </motion.p>
            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
              className="mx-auto mt-[22px] max-w-[15ch] text-balance text-[clamp(3rem,7vw,5.6rem)] font-bold leading-[1.0] tracking-[-0.045em] text-ink"
            >
              AI drafts it. You still sound like <em className="not-italic text-azure">you</em>.
            </motion.h1>
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.16 }}
              className="mx-auto mt-[26px] max-w-[58ch] text-pretty text-lg leading-[30px] text-ink/58"
            >
              Resonate compiles the way you write into a portable, versioned identity, then rewrites any AI draft to match
              it. Every change is scored, audited, and traceable to a rule you set.
            </motion.p>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.24 }}
              className="mt-[34px] flex flex-wrap justify-center gap-3"
            >
              <button
                type="button"
                onClick={openShowcase}
                className="inline-flex h-[46px] items-center gap-2 rounded-xl bg-azure px-6 text-[15px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.12),0_12px_28px_rgba(36,87,214,0.22)] transition-colors hover:bg-azure-hover"
              >
                Open the live demo <span aria-hidden="true">→</span>
              </button>
              <a
                href="#how"
                className="inline-flex h-[46px] items-center rounded-xl border border-ink/10 bg-surface-elevated px-6 text-[15px] font-semibold text-ink transition-colors hover:border-ink/25"
              >
                How it works
              </a>
            </motion.div>

            <HeroCard />
          </div>
        </section>

        <section id="difference" className="border-b border-ink/8 px-6 py-32">
          <div className="mx-auto max-w-[1200px]">
            <Reveal>
              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-2 lg:gap-12">
                <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-ink">
                  One draft. Two very different people.
                </h2>
                <p className="max-w-[46ch] text-pretty text-[16.5px] leading-[27px] text-ink/58">
                  Switch the active persona and watch the same input take on a different voice — because the identity
                  underneath it changed, not the prompt.
                </p>
              </div>
            </Reveal>
            <PersonaShowcase />
          </div>
        </section>

        <section id="how" className="border-b border-ink/8 bg-surface-recessed px-6 py-32">
          <div className="mx-auto max-w-[1200px]">
            <Reveal className="max-w-[640px]">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-azure">How it works</p>
              <h2 className="mt-[18px] text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-ink">
                From interview to identity to every draft you ship.
              </h2>
            </Reveal>
            <HowItWorks />
          </div>
        </section>

        <section id="trust" className="bg-gunmetal px-6 py-32">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-azure-light">Built to be inspected</p>
              <h2 className="mt-[18px] text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.04em] text-white">
                Every rewrite shows its work.
              </h2>
              <p className="mt-[22px] max-w-[48ch] text-pretty text-[16.5px] leading-7 text-white/55">
                No black box. Your identity is a file you can read, your memories are entries you can toggle, and every
                transformation carries the score, the attempts, and the exact rules that shaped it.
              </p>
              <div className="mt-10 flex flex-col">
                {[
                  'A readable identity file, not a fine-tuned model',
                  'A visible audit score and corrective retry on every draft',
                  'Versioned history you can diff, roll back, and export',
                ].map((line, index, all) => (
                  <div
                    key={line}
                    className={`flex items-baseline gap-[18px] border-t border-white/10 py-[18px] ${index === all.length - 1 ? 'border-b' : ''}`}
                  >
                    <span className="w-6 font-mono text-xs text-white/35">0{index + 1}</span>
                    <span className="text-[15.5px] font-medium text-white/85">{line}</span>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal className="box-border rounded-[18px] border border-white/[0.09] bg-white/[0.04] p-[30px]">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-white/75">Transformation record</span>
                <span className="font-mono text-[10.5px] text-white/35">tr_01J8 · 2 attempts</span>
              </div>
              <div className="mt-6 rounded-xl bg-black/35 p-[22px] font-mono text-[12.5px] leading-[22px]">
                <p className="text-white/40">input ····· &quot;…we must leverage cross-functional…&quot;</p>
                <p className="mt-2.5 text-highlight-dark">audit(1) → 6.4 · vocabulary breach: &quot;leverage&quot;</p>
                <p className="mt-2.5 text-azure-light">retry(2) → rewrite with rules [always.1, vocab.4]</p>
                <p className="mt-2.5 text-success">audit(2) → 9.2 · accepted</p>
                <p className="mt-2.5 text-white/40">output ···· &quot;Let&apos;s align across teams so launch…&quot;</p>
              </div>
              <div className="mt-[22px] flex flex-wrap gap-2.5">
                {['Inspectable', 'Versioned', 'Exportable'].map((tag) => (
                  <span key={tag} className="rounded-full border border-white/15 px-3 py-1.5 text-[11.5px] font-semibold text-white/60">
                    {tag}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="border-b border-ink/8 px-6 py-28">
          <Reveal className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Personas', 'One identity per context — founder voice for the board, support voice for the queue.'],
              ['Memory', 'Facts, constraints, and context that quietly shape every rewrite.'],
              ['History', 'Every transformation and identity version, searchable and restorable.'],
              ['Analytics', 'Alignment trends and drift detection across everything you write.'],
            ].map(([title, body]) => (
              <div key={title} className="border-t-2 border-ink pt-[22px]">
                <h3 className="text-[17px] font-bold tracking-[-0.02em] text-ink">{title}</h3>
                <p className="mt-2.5 text-sm leading-[23px] text-ink/55">{body}</p>
              </div>
            ))}
          </Reveal>
        </section>

        <section className="px-6 py-32 text-center">
          <Reveal className="mx-auto max-w-[760px]">
            <h2 className="text-balance text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[1.04] tracking-[-0.045em] text-ink">
              Stop sounding like everyone else&apos;s AI.
            </h2>
            <p className="mx-auto mt-[22px] max-w-[44ch] text-[17px] leading-7 text-ink/58">
              Set up your identity in minutes. Every draft after that sounds like it came from you — because,
              structurally, it did.
            </p>
            <button
              type="button"
              onClick={openShowcase}
              className="mt-[34px] inline-flex h-12 items-center gap-2 rounded-xl bg-azure px-7 text-[15.5px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.12),0_12px_28px_rgba(36,87,214,0.22)] transition-colors hover:bg-azure-hover"
            >
              Open the live demo <span aria-hidden="true">→</span>
            </button>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-ink/8 px-6 py-9">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <BrandMark size={22} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] font-medium text-ink/45">
            <button type="button" onClick={() => onNavigate?.('privacy')} className="hover:text-ink">
              Privacy
            </button>
            <button type="button" onClick={() => onNavigate?.('terms')} className="hover:text-ink">
              Terms
            </button>
            <span>© 2026 Resonate</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
