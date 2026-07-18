import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';

export const TermsOfService: React.FC<{ onBack: () => void }> = ({ onBack }) => (
    <div className="min-h-screen bg-white text-slate-900">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
            <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
                <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600">
                    <ArrowLeft size={18} /> <span className="hidden sm:inline">Back</span>
                </button>
                <div className="h-6 w-px bg-slate-200 hidden sm:block" />
                <div className="flex items-center gap-2">
                    <FileText size={20} className="text-blue-600" />
                    <h1 className="text-xl font-bold">Showcase Use Notice</h1>
                </div>
            </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
            <article className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900">
                <p className="text-slate-500 text-sm mb-8">Updated July 18, 2026</p>
                <h2>Portfolio artifact</h2>
                <p>Resonate Showcase demonstrates product and engineering concepts. It is not offered as a production AI, authentication, storage, developer API, or billing service.</p>
                <h2>Synthetic behavior</h2>
                <p>Transformations, evaluation scores, corrective retries, provider labels, usage, and billing states are simulated. They must not be interpreted as live model output, measured quality, measured latency, or an active subscription.</p>
                <h2>Safe use</h2>
                <p>Use synthetic or non-sensitive text only. Browser-local storage is convenient for the demo but is not a security or compliance control.</p>
                <h2>Evidence boundary</h2>
                <p>The repository documents the implemented showcase separately from historical production-oriented architecture and future aspirations. Only claims linked to current code, tests, or reproducible demo steps should be treated as implemented.</p>
            </article>
        </main>
    </div>
);
