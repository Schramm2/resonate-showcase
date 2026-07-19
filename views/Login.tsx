import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AlertCircle, ArrowLeft, ArrowRight, Github, Lock, Mail, ShieldCheck } from 'lucide-react';

import { Button } from '../components/Components';
import { useAuth } from '../contexts/AuthContext';
import { PageView } from '../types';

interface LoginProps {
  onLogin: () => void;
  onNavigateToSignup: () => void;
  onBack: () => void;
  onNavigate: (page: PageView) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onNavigateToSignup, onBack, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const { signIn, signInWithGoogle, signInWithGithub, resetPassword } = useAuth();

  useEffect(() => {
    const remembered = localStorage.getItem('resonate_user_email');
    if (remembered) {
      setEmail(remembered);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    const { error: signInError } = await signIn(email, password);

    if (signInError) {
      setError(signInError.message);
      setIsLoading(false);
      return;
    }

    if (rememberMe) localStorage.setItem('resonate_user_email', email);
    else localStorage.removeItem('resonate_user_email');
    setIsLoading(false);
    onLogin();
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    const { error: providerError } = await signInWithGoogle();
    if (providerError) setError(providerError.message);
    else onLogin();
  };

  const handleGithubSignIn = async () => {
    setError(null);
    const { error: providerError } = await signInWithGithub();
    if (providerError) setError(providerError.message);
    else onLogin();
  };

  const handleResetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);
    const { error: resetError } = await resetPassword(resetEmail);

    if (resetError) {
      setError(resetError.message);
      setIsLoading(false);
      return;
    }

    setResetSuccess(true);
    setIsLoading(false);
  };

  return (
    <div className="grid min-h-[100dvh] grid-cols-1 bg-paper lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative hidden min-h-[100dvh] overflow-hidden bg-gunmetal lg:flex lg:flex-col">
        <Image
          src="/media/identity-memory-still-life.png"
          alt="Cobalt threads connecting structured notes on a cool silver work surface"
          fill
          priority
          className="object-cover opacity-70 mix-blend-luminosity"
          sizes="42vw"
        />
        <div className="absolute inset-0 bg-gunmetal/52" />
        <div className="relative flex h-full flex-1 flex-col justify-between p-10 xl:p-14">
          <button type="button" onClick={onBack} className="flex w-fit items-center gap-3 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
              <Image src="/Resonate-Logo.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
            </span>
            <span className="text-lg font-bold tracking-[-0.035em]">Resonate</span>
          </button>
          <div className="max-w-lg pb-4">
            <ShieldCheck size={30} strokeWidth={1.5} className="text-azure-light" />
            <h1 className="display-type mt-6 text-5xl font-bold leading-[1.02] text-white">Enter the public showcase.</h1>
            <p className="mt-5 max-w-[42ch] text-base leading-7 text-white/62">Synthetic credentials open a fixed local session. No identity provider receives what you enter.</p>
          </div>
        </div>
      </section>

      <main className="surface-elevated flex min-h-[100dvh] flex-col px-5 py-6 sm:px-8 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between lg:hidden">
          <button type="button" onClick={onBack} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink/10">
              <Image src="/Resonate-Logo.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" />
            </span>
            <span className="font-bold tracking-[-0.03em]">Resonate</span>
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center py-12">
          <button type="button" onClick={onBack} className="mb-10 hidden w-fit items-center gap-2 text-sm font-semibold text-ink/48 hover:text-ink lg:flex">
            <ArrowLeft size={16} strokeWidth={1.75} />
            Back to home
          </button>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-azure">Deterministic demo access</p>
            <h2 className="display-type mt-4 text-4xl font-bold leading-tight text-ink">{showResetPassword ? 'Simulate recovery' : 'Welcome back'}</h2>
            <p className="mt-3 text-sm leading-6 text-ink/55">
              {showResetPassword
                ? 'No email is sent. The recovery result stays inside the browser.'
                : 'Use synthetic values. Nothing is validated against an external account.'}
            </p>
          </div>

          <div className="mt-7 rounded-xl border border-azure/15 bg-azure/6 p-4 text-sm leading-6 text-ink/62">
            <span className="font-semibold text-azure">Demo boundary:</span> the entered password stays in form state. “Remember me” stores only the entered email in browser storage.
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/7 p-4 text-sm text-red-700">
              <AlertCircle size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {showResetPassword ? (
            <form onSubmit={handleResetPassword} className="mt-8 space-y-6">
              {resetSuccess ? (
                <div className="rounded-xl border border-success/20 bg-success/8 p-5">
                  <p className="font-semibold text-success">Recovery simulation complete</p>
                  <p className="mt-2 text-sm leading-6 text-ink/55">No inbox, identity provider, or email service was contacted.</p>
                  <Button type="button" variant="secondary" onClick={() => {
                    setShowResetPassword(false);
                    setResetSuccess(false);
                    setResetEmail('');
                  }} className="mt-5">Return to sign in</Button>
                </div>
              ) : (
                <>
                  <div>
                    <label htmlFor="reset-email" className="text-sm font-semibold text-ink">Synthetic email</label>
                    <div className="relative mt-2">
                      <Mail size={17} strokeWidth={1.75} className="absolute left-3.5 top-3.5 text-ink/35" />
                      <input id="reset-email" type="email" value={resetEmail} onChange={(event) => setResetEmail(event.target.value)} required placeholder="demo@resonate.local" className="surface-recessed h-12 w-full rounded-xl border border-ink/10 pl-11 pr-4 text-sm text-ink outline-none placeholder:text-ink/35 focus:border-azure focus:ring-4 focus:ring-azure/10" />
                    </div>
                  </div>
                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <Button type="button" variant="secondary" onClick={() => {
                      setShowResetPassword(false);
                      setResetEmail('');
                      setError(null);
                    }} className="flex-1">Cancel</Button>
                    <Button type="submit" isLoading={isLoading} className="flex-1">Run simulation</Button>
                  </div>
                </>
              )}
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="text-sm font-semibold text-ink">Synthetic email</label>
                <div className="relative mt-2">
                  <Mail size={17} strokeWidth={1.75} className="absolute left-3.5 top-3.5 text-ink/35" />
                  <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="demo@resonate.local" className="surface-recessed h-12 w-full rounded-xl border border-ink/10 pl-11 pr-4 text-sm text-ink outline-none placeholder:text-ink/35 focus:border-azure focus:ring-4 focus:ring-azure/10" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="password" className="text-sm font-semibold text-ink">Synthetic password</label>
                  <button type="button" onClick={() => setShowResetPassword(true)} className="text-xs font-semibold text-azure hover:text-azure-hover">Simulate recovery</button>
                </div>
                <div className="relative mt-2">
                  <Lock size={17} strokeWidth={1.75} className="absolute left-3.5 top-3.5 text-ink/35" />
                  <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Any synthetic value" className="surface-recessed h-12 w-full rounded-xl border border-ink/10 pl-11 pr-4 text-sm text-ink outline-none placeholder:text-ink/35 focus:border-azure focus:ring-4 focus:ring-azure/10" />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-ink/58">
                <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="h-4 w-4 rounded border-ink/20 text-azure focus:ring-azure" />
                Remember synthetic email in this browser
              </label>

              <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
                Enter showcase
                {!isLoading && <ArrowRight size={17} strokeWidth={1.75} className="ml-2" />}
              </Button>

              <div className="flex items-center gap-3 py-1 text-xs text-ink/35 before:h-px before:flex-1 before:bg-ink/10 after:h-px after:flex-1 after:bg-ink/10">or simulate</div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Button type="button" variant="secondary" onClick={handleGoogleSignIn}>
                  <Mail size={16} strokeWidth={1.75} className="mr-2" />
                  Google access
                </Button>
                <Button type="button" variant="secondary" onClick={handleGithubSignIn}>
                  <Github size={16} strokeWidth={1.75} className="mr-2" />
                  GitHub access
                </Button>
              </div>

              <p className="pt-2 text-center text-sm text-ink/48">
                Need a synthetic profile?{' '}
                <button type="button" onClick={onNavigateToSignup} className="font-semibold text-azure hover:text-azure-hover">Create one</button>
              </p>
            </form>
          )}
        </div>

        <footer className="mx-auto flex w-full max-w-[480px] flex-wrap gap-5 border-t border-ink/8 pt-5 text-xs font-medium text-ink/38">
          <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-ink">Privacy</button>
          <button type="button" onClick={() => onNavigate('terms')} className="hover:text-ink">Terms</button>
          <span>No external authentication</span>
        </footer>
      </main>
    </div>
  );
};
