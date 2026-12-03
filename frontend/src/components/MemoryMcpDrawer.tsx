import React, { useState } from 'react';
import {
  X,
  FolderSync,
  Sparkles,
  CheckCircle2,
  FileText,
  Loader2,
  BrainCircuit,
} from 'lucide-react';
import type { McpSyncResponse } from '../types/blueprint';

interface MemoryMcpDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceLabel: string;
  preferences: string[];
  onSyncMcpFiles: () => Promise<McpSyncResponse>;
}

export const MemoryMcpDrawer: React.FC<MemoryMcpDrawerProps> = ({
  isOpen,
  onClose,
  workspaceLabel,
  preferences,
  onSyncMcpFiles,
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<McpSyncResponse | null>(null);

  if (!isOpen) return null;

  const handleSyncClick = async () => {
    setIsSyncing(true);
    try {
      const res = await onSyncMcpFiles();
      setSyncResult(res);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">MCP & Valkey Memory</h2>
            <p className="text-xs text-slate-500">{workspaceLabel}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Section 1: MCP Local File Auto-Sync */}
          <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FolderSync className="h-4 w-4 text-indigo-600" />
              <span>MCP Local Receipt Inbox</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Scans <code className="rounded bg-slate-200/70 px-1 py-0.5">~/blueprint_ingest</code>{' '}
              via MCP v2 stdio, matches downloaded tickets/invoices to pending items, and logs INR
              costs automatically.
            </p>

            <button
              onClick={handleSyncClick}
              disabled={isSyncing}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {isSyncing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Scanning ~/blueprint_ingest...</span>
                </>
              ) : (
                <>
                  <FolderSync className="h-4 w-4" />
                  <span>Sync Local Receipts Now</span>
                </>
              )}
            </button>

            {/* Sync Results Feedback */}
            {syncResult && (
              <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-xs">
                <p className="font-semibold text-slate-700">
                  Files Scanned:{' '}
                  {syncResult.files_scanned && syncResult.files_scanned.length > 0
                    ? syncResult.files_scanned.join(', ')
                    : 'None found'}
                </p>

                {syncResult.auto_completed.length > 0 ? (
                  <div className="space-y-2 pt-1">
                    {syncResult.auto_completed.map((entry, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-emerald-950"
                      >
                        <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Auto-Completed: {entry.item.title}</span>
                        </div>
                        <p className="mt-1 text-emerald-700">
                          <FileText className="mr-1 inline h-3 w-3" />
                          {entry.file} • Paid ₹{entry.item.actual_cost.toLocaleString('en-IN')}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500">
                    {syncResult.message || 'No new pending items matched the scanned files.'}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Section 2: Valkey Semantic Preferences */}
          <section className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <BrainCircuit className="h-4 w-4 text-indigo-600" />
              <span>Valkey Vector Preferences</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Qualitative human preferences embedded (1536-dim) in Valkey Search to pad leisure
              buffers and tailor recommendations.
            </p>

            {preferences.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {preferences.map((pref, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-white p-3 text-xs font-medium text-slate-800 shadow-2xs"
                  >
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    <span>{pref}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-indigo-200 bg-white/70 p-3 text-xs text-slate-500">
                No preferences saved for this workspace yet. Try telling the AI{' '}
                <em>“Remember I hate rushed mornings”</em> in the Command Dock!
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
