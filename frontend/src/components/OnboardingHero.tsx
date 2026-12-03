import React, { useState } from 'react';
import { Sparkles, ArrowRight, HelpCircle, Loader2 } from 'lucide-react';

interface OnboardingHeroProps {
  workspaceId: string;
  workspaceLabel?: string;
  onSubmitPrompt: (message: string) => Promise<void>;
  isLoading: boolean;
  assistantReply?: string;
  discoveryQuestions: string[];
}

export const OnboardingHero: React.FC<OnboardingHeroProps> = ({
  workspaceId,
  onSubmitPrompt,
  isLoading,
  assistantReply,
  discoveryQuestions,
  workspaceLabel,
}) => {
  const [input, setInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    setInput('');
    await onSubmitPrompt(text);
  };

  const starterExamples = [
    'Plan a 4-day trip to Kashmir',
    'Organize a weekend getaway to Goa',
    'Plan a 2-day tech offsite in Bengaluru',
  ];

  return (
    <div className="mx-auto flex min-h-[72vh] max-w-2xl flex-col items-center justify-center px-4 py-12">
      <div className="w-full rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Workspace: {workspaceLabel || workspaceId}</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {discoveryQuestions.length > 0
            ? 'A few quick details before we build your plan'
            : 'What are we planning today?'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {discoveryQuestions.length > 0
            ? assistantReply ||
              'Answer any of the questions below in plain English, and I will generate your checklist, buffer windows, and INR budget.'
            : 'Describe your trip or event in plain English. BluePrint will ask quick discovery FAQs, check your Valkey preferences, and build a conflict-free checklist.'}
        </p>

        {/* Discovery FAQ Cards when AI returns DISCOVERY_FAQ */}
        {discoveryQuestions.length > 0 && (
          <div className="mt-6 space-y-2.5 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              <HelpCircle className="h-4 w-4" />
              <span>Discovery FAQs</span>
            </div>
            <ul className="space-y-2">
              {discoveryQuestions.map((q, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-indigo-100 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-2xs"
                >
                  {q}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Main Input Box */}
        <form onSubmit={handleSubmit} className="mt-6">
          <textarea
            rows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              discoveryQuestions.length > 0
                ? 'e.g., 2 adults flying from Hyderabad on Dec 20, 2026 at 10 AM for 4 days. Include flights, houseboat stay, and vegetarian food. Remember I hate rushed mornings.'
                : 'e.g., Plan a trip to Kashmir...'
            }
            className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            {discoveryQuestions.length === 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {starterExamples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setInput(ex)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-400">
                Tip: Include any personal rules (like “I hate rushed mornings”) to save them in Valkey.
              </span>
            )}

            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="ml-auto inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Thinking...</span>
                </>
              ) : (
                <>
                  <span>
                    {discoveryQuestions.length > 0 ? 'Generate Master Plan' : 'Start Planning'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
