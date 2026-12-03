import React from 'react';
import { ArrowDown, CheckCircle2, Circle, Database, Clock } from 'lucide-react';
import type { ChecklistItem } from '../types/blueprint';

interface DependencyGraphViewProps {
  items: ChecklistItem[];
}

export const DependencyGraphView: React.FC<DependencyGraphViewProps> = ({ items }) => {
  const sortedItems = [...items].sort((a, b) =>
    (a.start_time || '').localeCompare(b.start_time || '')
  );

  const formatDateTime = (iso?: string) => {
    if (!iso) return 'Unscheduled';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Neo4j TimelineEvent Dependency Graph
            </h2>
            <p className="text-xs text-slate-500">
              Visualizing chronological node sequence & buffer boundaries stored in Neo4j
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {sortedItems.length} Graph Nodes
        </span>
      </div>

      <div className="mx-auto flex max-w-xl flex-col items-center">
        {sortedItems.map((node, index) => {
          const isDone = node.status === 'COMPLETED';
          return (
            <React.Fragment key={node.event_id}>
              {/* Graph Node Card */}
              <div
                className={`w-full rounded-2xl border-2 p-4 transition ${
                  isDone
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-indigo-200 bg-slate-50/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-indigo-500" />
                    )}
                    <span className="text-sm font-bold text-slate-900">{node.title}</span>
                  </div>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-slate-500 shadow-2xs">
                    {node.event_id.slice(0, 12)}...
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-indigo-500" />
                    {formatDateTime(node.start_time)}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {isDone
                      ? `Paid: ₹${node.actual_cost.toLocaleString('en-IN')}`
                      : `Est: ₹${node.estimated_cost.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>

              {/* Directional Edge Arrow to Next Node */}
              {index < sortedItems.length - 1 && (
                <div className="my-1.5 flex flex-col items-center text-slate-400">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-indigo-500">
                    NEXT_WINDOW
                  </span>
                  <ArrowDown className="h-4 w-4 text-indigo-400" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
