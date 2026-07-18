import React from 'react';
import { ArrowLeft, Shield } from 'lucide-react';

export const PrivacyPolicy: React.FC<{ onBack: () => void }> = ({ onBack }) => (
    <div className="min-h-screen bg-white text-slate-900">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
            <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
                <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600">
                    <ArrowLeft size={18} /> <span className="hidden sm:inline">Back</span>
                </button>
                <div className="h-6 w-px bg-slate-200 hidden sm:block" />
                <div className="flex items-center gap-2">
                    <Shield size={20} className="text-blue-600" />
                    <h1 className="text-xl font-bold">Showcase Data Notice</h1>
                </div>
            </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
            <article className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900">
                <p className="text-slate-500 text-sm mb-8">Updated July 18, 2026</p>

                <h2>What this page covers</h2>
                <p>
                    This is a portfolio showcase, not a production service or legal privacy policy. The runnable demo uses synthetic people, identities, memories, transformations, personas, history, and billing states.
                </p>

                <h2>What the showcase stores</h2>
                <p>
                    Demo state is stored in browser <code>localStorage</code> and <code>sessionStorage</code>. It can include text a visitor types, deterministic output, selected personas, synthetic memories, and synthetic history. Clearing site data removes browser-persisted demo state.
                </p>

                <h2>What the showcase does not do</h2>
                <p>
                    Showcase code does not send identity data, memories, source text, generated text, or audit results to an LLM, embedding provider, Supabase, Stripe, or an application database. It does not create real accounts, paid sessions, subscriptions, or external writes. Environment variables cannot enable those paths.
                </p>

                <h2>Hosting boundary</h2>
                <p>
                    The repository cannot prove what a hosting platform records at its network edge, such as standard request logs. Do not enter private, confidential, regulated, or production data into a public showcase deployment.
                </p>

                <h2>Historical prototype</h2>
                <p>
                    Historical production-oriented code used Supabase for auth and storage, OpenAI for embeddings and evaluation, OpenAI or Gemini for transformation, and Stripe for billing. Those designs do not support claims that production identity data stayed only on-device or never reached an LLM provider.
                </p>
            </article>
        </main>
    </div>
);
