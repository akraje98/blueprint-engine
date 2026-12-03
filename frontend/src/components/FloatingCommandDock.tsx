import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  HelpCircle,
} from 'lucide-react';
import type { AuditReport } from '../types/blueprint';

interface FloatingCommandDockProps {
  onSendMessage: (message: string) => Promise<void>;
  isLoading: boolean;
  assistantReply: string;
  discoveryQuestions: string[];
  auditReport: AuditReport | null;
}

export const FloatingCommandDock: React.FC<FloatingCommandDockProps> = ({
  onSendMessage,
  isLoading,
  assistantReply,
  discoveryQuestions,
  auditReport,
}) => {
  const [input, setInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const hasConflict = Boolean(auditReport?.has_conflict);
  const hasFeedback = Boolean(assistantReply || discoveryQuestions.length > 0 || hasConflict);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    setInput('');
    setIsExpanded(true);
    await onSendMessage(text);
  };

  return (
    <div className="fixed inset-x-0 bottom-5 z-40 mx-auto max-w-2xl px-4">
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-xl backdrop-blur-md">
        {/* Expandable Agent Response / Conflict Alert / FAQ Tray */}
        {isExpanded && hasFeedback && (
          <div className="max-h-72 overflow-y-auto border-b border-slate-100 p-4 text-sm">
            {hasConflict && (
              <div className="mb-3 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-rose-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                    Schedule / Buffer Conflict Blocked by Neo4j
                  </p>
                  <p className="mt-0.5 text-xs">{auditReport?.reason}</p>
                </div>
              </div>
            )}

            {assistantReply && (
              <div className="flex items-start gap-2.5 text-slate-700">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <p className="leading-relaxed">{assistantReply}</p>
              </div>
            )}

            {discoveryQuestions.length > 0 && (
              <div className="mt-3 space-y-1.5 rounded-xl bg-indigo-50/70 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Follow-up Questions:</span>
                </div>
                <ul className="list-inside list-disc space-y-1 text-xs text-slate-700">
                  {discoveryQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Bottom Input Pill */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 px-4 py-2.5">
          <Sparkles className="h-5 w-5 shrink-0 text-indigo-600" />
          <input
            type="text"
            value={input}
            onFocus={() => hasFeedback && setIsExpanded(true)}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask BluePrint to add an event, check conflicts, or update your plan..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />

          {hasFeedback && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              title={isExpanded ? 'Collapse agent tray' : 'Expand agent tray'}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
          )}

          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-40"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
