import React, { useState } from 'react';
import {
  Plane, Hotel, Car, Utensils, Briefcase,
  CheckCircle2, Circle, Lock, ExternalLink, Clock, IndianRupee,
} from 'lucide-react';
import type { ChecklistItem } from '../types/blueprint';

interface TimelineCardProps {
  item: ChecklistItem;
  isReadOnly: boolean;
  onToggleComplete: (item: ChecklistItem, actualCost?: number) => Promise<void>;
}

export const TimelineCard: React.FC<TimelineCardProps> = ({
  item,
  isReadOnly,
  onToggleComplete,
}) => {
  const [isLoggingCost, setIsLoggingCost] = useState(false);
  const [costInput, setCostInput] = useState<string>(
    item.estimated_cost > 0 ? String(item.estimated_cost) : ''
  );
  const [isSaving, setIsSaving] = useState(false);

  const isCompleted = item.status === 'COMPLETED';
  const isWorkEvent = item.category === 'work';

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const getCategoryBadge = () => {
    switch (item.category) {
      case 'flight':
        return { icon: <Plane className="h-4 w-4" />, bg: 'bg-sky-50 text-sky-700 border-sky-200' };
      case 'hotel':
        return { icon: <Hotel className="h-4 w-4" />, bg: 'bg-violet-50 text-violet-700 border-violet-200' };
      case 'cab':
        return { icon: <Car className="h-4 w-4" />, bg: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'food':
        return { icon: <Utensils className="h-4 w-4" />, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'work':
        return { icon: <Briefcase className="h-4 w-4" />, bg: 'bg-slate-100 text-slate-700 border-slate-300' };
      default:
        return { icon: <Clock className="h-4 w-4" />, bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    }
  };

  const badge = getCategoryBadge();

  const handleCheckboxClick = async () => {
    if (isReadOnly || isSaving) return;
    if (isCompleted) {
      setIsSaving(true);
      await onToggleComplete(item, 0);
      setIsSaving(false);
      return;
    }
    if (isWorkEvent) {
      setIsSaving(true);
      await onToggleComplete(item, 0);
      setIsSaving(false);
    } else {
      setIsLoggingCost(true);
    }
  };

  const handleSavePaidCost = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await onToggleComplete(item, parseFloat(costInput) || 0);
    setIsLoggingCost(false);
    setIsSaving(false);
  };

  return (
    <div
      className={`rounded-2xl border p-4 transition-all ${
        isReadOnly
          ? 'border-slate-200/70 bg-slate-100/70 opacity-75'
          : isCompleted
          ? 'border-emerald-200/80 bg-white shadow-2xs'
          : 'border-slate-200 bg-white shadow-xs hover:border-indigo-300'
      }`}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <button
            type="button"
            disabled={isReadOnly || isSaving}
            onClick={handleCheckboxClick}
            className={`mt-0.5 shrink-0 transition ${
              isReadOnly
                ? 'cursor-not-allowed text-slate-400'
                : isCompleted
                ? 'text-emerald-600 hover:text-emerald-700'
                : 'text-slate-300 hover:text-indigo-600'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="h-6 w-6" /> : <Circle className="h-6 w-6" />}
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-medium capitalize ${badge.bg}`}>
                {badge.icon}
                {item.category}
              </span>
              <h3 className={`text-base font-semibold ${isCompleted ? 'text-slate-700' : 'text-slate-900'}`}>
                {item.title}
              </h3>
              {isReadOnly && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/90 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  <Lock className="h-3 w-3" />
                  Past Event • Read-Only
                </span>
              )}
            </div>

            {(item.buffer_start_time || item.start_time) && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                {item.buffer_start_time && item.start_time && item.buffer_start_time !== item.start_time && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                    Prep / Buffer: {formatTime(item.buffer_start_time)} → {formatTime(item.start_time)}
                  </span>
                )}
                {item.start_time && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-800">
                    Event: {formatTime(item.start_time)}
                    {item.end_time ? ` – ${formatTime(item.end_time)}` : ''}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {!isWorkEvent && (
            <div>
              {isCompleted ? (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <IndianRupee className="h-3.5 w-3.5" />
                  {item.actual_cost.toLocaleString('en-IN')} Paid
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  Est. ₹{item.estimated_cost.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          )}

          {!isReadOnly && !isCompleted && item.booking_url && (
            <a
              href={item.booking_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <span>Book Now</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          {!isReadOnly && !isCompleted && !isWorkEvent && !isLoggingCost && (
            <button
              type="button"
              onClick={() => setIsLoggingCost(true)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
            >
              ✓ Log Paid
            </button>
          )}
        </div>
      </div>

      {isLoggingCost && !isReadOnly && (
        <form onSubmit={handleSavePaidCost} className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <label className="text-xs font-medium text-slate-600">Actual Amount Paid (₹):</label>
          <input
            type="number"
            min="0"
            step="1"
            value={costInput}
            onChange={(e) => setCostInput(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            autoFocus
          />
          <button type="submit" disabled={isSaving} className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700">
            {isSaving ? 'Saving...' : 'Confirm Paid'}
          </button>
          <button type="button" onClick={() => setIsLoggingCost(false)} className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-700">
            Cancel
          </button>
        </form>
      )}
    </div>
  );
};
