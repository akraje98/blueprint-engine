import React from 'react';
import { IndianRupee, Network, CalendarDays, CheckCircle2 } from 'lucide-react';

// Describes each Day pill passed from App.tsx (e.g., Day 1 • Dec 20)
export interface DayTab {
  dateKey: string; // "2026-12-20"
  label: string;   // "Dec 20"
  dayNumber: number; // 1
}

interface BudgetHeaderProps {
  workspaceLabel: string;
  dayTabs: DayTab[];
  activeView: string; // 'ALL' | 'MAP' | or a specific dateKey like '2026-12-20'
  onSelectView: (view: string) => void;
  progress: { completed: number; total: number };
  expenditure: {
    estimated_total: number;
    actual_spent: number;
    remaining_estimated: number;
  };
}

export const BudgetHeader: React.FC<BudgetHeaderProps> = ({
  workspaceLabel,
  dayTabs,
  activeView,
  onSelectView,
  progress,
  expenditure,
}) => {
  // Calculate percentage for the visual progress bar (capped at 100%)
  const budgetPct =
    expenditure.estimated_total > 0
      ? Math.min(100, Math.round((expenditure.actual_spent / expenditure.estimated_total) * 100))
      : 0;

  // Formats 25000 -> "25,000" using Indian Rupee comma grouping
  const formatInr = (amount: number) =>
    new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="mb-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        
        {/* Left: Workspace Title & Day Filter Pills */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Active Workspace Blueprint</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold capitalize tracking-tight text-slate-900 sm:text-3xl">
            {workspaceLabel}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {dayTabs.length > 0
              ? `${dayTabs.length} Scheduled Day${dayTabs.length > 1 ? 's' : ''} • Multi-agent verified timeline`
              : 'Your itinerary & checklist items'}
          </p>

          {/* Sticky Day Filter & Neo4j Map Buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
              onClick={() => onSelectView('ALL')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeView === 'ALL'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              All Items ({progress.total})
            </button>


            {dayTabs.map((tab) => (
              <button
                key={tab.dateKey}
                onClick={() => onSelectView(tab.dateKey)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeView === tab.dateKey
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                Day {tab.dayNumber} • {tab.label}
              </button>
            ))}

            <button
              onClick={() => onSelectView('MAP')}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                activeView === 'MAP'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Neo4j Dependency Map</span>
            </button>
          </div>
        </div>

        {/* Right: Live INR Expenditure & Progress Card */}
        <div className="w-full rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 lg:w-88">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <IndianRupee className="h-3.5 w-3.5 text-indigo-600" />
              Trip Expenditure (INR)
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" />
              {progress.completed}/{progress.total} Done
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              ₹{formatInr(expenditure.actual_spent)}
            </span>
            <span className="text-xs font-medium text-slate-500">
              spent of ₹{formatInr(expenditure.estimated_total)} est.
            </span>
          </div>

          {/* Animated Visual Progress Bar */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${budgetPct}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>{budgetPct}% of estimate booked</span>
            <span>Remaining Est: ₹{formatInr(expenditure.remaining_estimated)}</span>
          </div>
        </div>

      </div>
    </div>
  );
};
