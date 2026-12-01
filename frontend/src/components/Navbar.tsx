import React from 'react';
import {
  Compass,
  Plus,
  FolderSync,
  Sparkles,
} from 'lucide-react';

interface NavbarProps {
  workspaces: string[];
  activeWorkspace: string;
  onSelectWorkspace: (ws: string) => void;
  onNewWorkspace: () => void;
  isBackendOnline: boolean;
  onOpenDrawer: () => void;
  preferencesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  onNewWorkspace,
  isBackendOnline,
  onOpenDrawer,
  preferencesCount,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        
        {/* Left: Brand Logo + Workspace Switcher + "+ New Plan" Button */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              BluePrint
            </span>
          </div>

          <div className="h-5 w-px bg-slate-200" />

          {/* Dropdown listing saved workspaces */}
          <select
            value={activeWorkspace}
            onChange={(e) => onSelectWorkspace(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 focus:border-indigo-500 focus:outline-none"
          >
            {workspaces.map((ws) => (
              <option key={ws} value={ws}>
                {ws}
              </option>
            ))}
          </select>

          <button
            onClick={onNewWorkspace}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
          >
            <Plus className="h-4 w-4" />
            <span>New Plan</span>
          </button>
        </div>

        {/* Right: System Health Pills + MCP Drawer Trigger */}
        <div className="flex items-center gap-2.5">
          {/* Live Health Indicators for Neo4j, Valkey, and MCP */}
          <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 px-3 py-1 text-xs font-medium text-slate-600 md:flex">
            <span className="flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  isBackendOnline ? 'animate-pulse bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              Neo4j
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  isBackendOnline ? 'animate-pulse bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              Valkey
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  isBackendOnline ? 'animate-pulse bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              MCP
            </span>
          </div>

          {/* Button to open the Slide-Over MCP & Valkey Memory Drawer */}
          <button
            onClick={onOpenDrawer}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-xs transition hover:border-indigo-300 hover:text-indigo-700"
          >
            <FolderSync className="h-4 w-4 text-indigo-600" />
            <span>MCP & Memory</span>
            {preferencesCount > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3 w-3" />
                {preferencesCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
