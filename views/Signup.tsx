import React, { useState } from 'react';
import Image from 'next/image';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Fingerprint, Github, Lock, Mail, User } from 'lucide-react';

import { Button } from '../components/Components';
import { useAuth } from '../contexts/AuthContext';
import { PageView } from '../types';

interface SignupProps {
  onSignup: () => void;
  onNavigateToLogin: () => void;
  onBack: () => void;
  onNavigateToCheckEmail: (email: string) => void;
  onNavigate: (page: PageView) => void;
}

export const Signup: React.FC<SignupProps> = ({
  onSignup,
  onNavigateToLogin,
  onBack,
  onNavigateToCheckEmail,
  onNavigate,
}) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signUp, signInWithGoogle, signInWithGithub } = useAuth();

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('The synthetic passwords do not match.');
      return;
    }

    const hasLength = formData.password.length >= 8;
    const hasUpper = /[A-Z]/.test(formData.password);
    const hasNumber = /\d/.test(formData.password);
    if (!hasLength || !hasUpper || !hasNumber) {
      setError('Use at least 8 characters, one uppercase letter, and one number.');
      return;
    }

    setIsLoading(true);
    const { error: signUpError, session } = await signUp(formData.email, formData.password, formData.name);
    setIsLoading(false);

    if (signUpError) {
      setError(signUpError.message);
    } else if (session) {
      onSignup();
    } else {
      onNavigateToCheckEmail(formData.email);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    const { error: providerError } = await signInWithGoogle();
    if (providerError) setError(providerError.message);
    else onSignup();
  };

  const handleGithubSignUp = async () => {
    setError(null);
    const { error: providerError } = await signInWithGithub();
    if (providerError) setError(providerError.message);
    else onSignup();
  };

  const requirements = [
    { label: '8+ characters', met: formData.password.length >= 8 },
    { label: 'Uppercase', met: /[A-Z]/.test(formData.password) },
    { label: 'Number', met: /\d/.test(formData.password) },
  ];

  const fieldClass = 'surface-recessed h-12 w-full rounded-xl border border-ink/10 pl-11 pr-4 text-sm text-ink outline-none placeholder:text-ink/35 focus:border-azure focus:ring-4 focus:ring-azure/10';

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
            <Fingerprint size={30} strokeWidth={1.5} className="text-azure-light" />
            <h1 className="display-type mt-6 text-5xl font-bold leading-[1.02] text-white">Create a synthetic identity.</h1>
            <p className="mt-5 max-w-[43ch] text-base leading-7 text-white/62">This setup opens the same fixed demo session. It does not create a production account.</p>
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

        <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center py-12">
          <button type="button" onClick={onBack} className="mb-9 hidden w-fit items-center gap-2 text-sm font-semibold text-ink/48 hover:text-ink lg:flex">
            <ArrowLeft size={16} strokeWidth={1.75} />
            Back to home
          </button>

          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-azure">Browser-local setup</p>
          <h2 className="display-type mt-4 text-4xl font-bold leading-tight text-ink">Start with a synthetic profile</h2>
          <p className="mt-3 text-sm leading-6 text-ink/55">Use invented values only. The showcase does not create or verify an external account.</p>

          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/7 p-4 text-sm text-red-700">
              <AlertCircle size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="text-sm font-semibold text-ink">Synthetic name</label>
                <div className="relative mt-2">
                  <User size={17} strokeWidth={1.75} className="absolute left-3.5 top-3.5 text-ink/35" />
                  <input id="name" value={formData.name} onChange={(event) => handleChange('name', event.target.value)} required placeholder="Alex Morgan" className={fieldClass} />
                </div>
              </div>
              <div>
                <label htmlFor="email" className="text-sm font-semibold text-ink">Synthetic email</label>
                <div className="relative mt-2">
                  <Mail size={17} strokeWidth={1.75} className="absolute left-3.5 top-3.5 text-ink/35" />
                  <input id="email" type="email" value={formData.email} onChange={(event) => handleChange('email', event.target.value)} required placeholder="demo@resonate.local" className={fieldClass} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="text-sm font-semibold text-ink">Synthetic password</label>
                <div className="relative mt-2">
                  <Lock size={17} strokeWidth={1.75} className="absolute left-3.5 top-3.5 text-ink/35" />
                  <input id="password" type="password" value={formData.password} onChange={(event) => handleChange('password', event.target.value)} required placeholder="Example123" className={fieldClass} />
                </div>
              </div>
              <div>
                <label htmlFor="confirm-password" className="text-sm font-semibold text-ink">Confirm password</label>
                <div className="relative mt-2">
                  <Lock size={17} strokeWidth={1.75} className="absolute left-3.5 top-3.5 text-ink/35" />
                  <input id="confirm-password" type="password" value={formData.confirmPassword} onChange={(event) => handleChange('confirmPassword', event.target.value)} required placeholder="Example123" className={fieldClass} />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {requirements.map((requirement) => (
                <span key={requirement.label} className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${requirement.met ? 'border-success/20 bg-success/8 text-success' : 'border-ink/10 text-ink/38'}`}>
                  <Check size={12} strokeWidth={2} />
                  {requirement.label}
                </span>
              ))}
            </div>

            <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
              Create synthetic profile
              {!isLoading && <ArrowRight size={17} strokeWidth={1.75} className="ml-2" />}
            </Button>

            <div className="flex items-center gap-3 py-1 text-xs text-ink/35 before:h-px before:flex-1 before:bg-ink/10 after:h-px after:flex-1 after:bg-ink/10">or simulate</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button type="button" variant="secondary" onClick={handleGoogleSignUp}>
                <Mail size={16} strokeWidth={1.75} className="mr-2" />
                Google access
              </Button>
              <Button type="button" variant="secondary" onClick={handleGithubSignUp}>
                <Github size={16} strokeWidth={1.75} className="mr-2" />
                GitHub access
              </Button>
            </div>

            <p className="text-center text-sm text-ink/48">
              Already have a synthetic session?{' '}
              <button type="button" onClick={onNavigateToLogin} className="font-semibold text-azure hover:text-azure-hover">Sign in</button>
            </p>
          </form>
        </div>

        <footer className="mx-auto flex w-full max-w-[520px] flex-wrap gap-5 border-t border-ink/8 pt-5 text-xs font-medium text-ink/38">
          <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-ink">Privacy</button>
          <button type="button" onClick={() => onNavigate('terms')} className="hover:text-ink">Terms</button>
          <span>No external account is created</span>
        </footer>
      </main>
    </div>
  );
};
