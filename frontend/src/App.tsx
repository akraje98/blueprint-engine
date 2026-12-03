import { useState, useEffect, useCallback } from 'react';
import { blueprintService } from './services/blueprintService';
import type {
  WorkspacePlanResponse,
  WorkspaceMeta,
  ChecklistItem,
  AuditReport,
} from './types/blueprint';
import { Navbar } from './components/Navbar';
import { OnboardingHero } from './components/OnboardingHero';
import { BudgetHeader, type DayTab } from './components/BudgetHeader';
import { DailyStatusBanner } from './components/DailyStatusBanner';
import { TimelineCard } from './components/TimelineCard';
import { DependencyGraphView } from './components/DependencyGraphView';
import { FloatingCommandDock } from './components/FloatingCommandDock';
import { MemoryMcpDrawer } from './components/MemoryMcpDrawer';

export function App() {
  const [workspaces, setWorkspaces] = useState<WorkspaceMeta[]>([
    { id: 'kashmir_test_2026', label: 'Kashmir Trip 2026' },
  ]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('kashmir_test_2026');
  const [activeView, setActiveView] = useState<string>('ALL');

  const [isBackendOnline, setIsBackendOnline] = useState<boolean>(false);
  const [plan, setPlan] = useState<WorkspacePlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [assistantReply, setAssistantReply] = useState<string>('');
  const [discoveryQuestions, setDiscoveryQuestions] = useState<string[]>([]);
  const [auditReport, setAuditReport] = useState<AuditReport | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const activeWorkspaceObj = workspaces.find((w) => w.id === activeWorkspaceId) || {
    id: activeWorkspaceId,
    label: activeWorkspaceId,
  };

  const loadWorkspaceData = useCallback(async (wsId: string) => {
    setIsLoading(true);
    setPlan(null);
    const healthy = await blueprintService.checkHealth();
    setIsBackendOnline(healthy);

    if (healthy) {
      try {
        const dbWorkspaces = await blueprintService.getWorkspaces();
        setWorkspaces((prev) => {
          const merged = new Map<string, WorkspaceMeta>();
          prev.forEach((w) => merged.set(w.id, w));
          dbWorkspaces.forEach((w) => merged.set(w.id, w));
          if (!merged.has(wsId)) merged.set(wsId, { id: wsId, label: wsId });
          return Array.from(merged.values());
        });

        const data = await blueprintService.getMasterPlan(wsId);
        setPlan(data);
      } catch (err) {
        console.error('Error loading workspace plan:', err);
        setPlan(null);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadWorkspaceData(activeWorkspaceId);
  }, [activeWorkspaceId, loadWorkspaceData]);

  const handleNewWorkspace = () => {
    const uniqueSuffix = Date.now().toString().slice(-4);
    const newId = `plan_${uniqueSuffix}`;
    setWorkspaces((prev) => [{ id: newId, label: 'New Plan' }, ...prev]);
    setPlan(null);
    setAssistantReply('');
    setDiscoveryQuestions([]);
    setAuditReport(null);
    setActiveView('ALL');
    setActiveWorkspaceId(newId);
  };

  const handleSendChat = async (message: string) => {
    setIsLoading(true);
    try {
      const res = await blueprintService.sendChat(message, activeWorkspaceId);
      setAssistantReply(res.assistant_reply || '');
      setAuditReport(res.audit_report || null);

      const cleanTitle =
        res.workspace_title?.trim() ||
        (message.length > 30 ? message.slice(0, 30).trim() + '...' : message);

      setWorkspaces((prev) =>
        prev.map((w) => (w.id === activeWorkspaceId ? { ...w, label: cleanTitle } : w))
      );

      if (res.intent === 'DISCOVERY_FAQ' && res.discovery_questions?.length > 0) {
        setDiscoveryQuestions(res.discovery_questions);
      } else {
        setDiscoveryQuestions([]);
        await loadWorkspaceData(activeWorkspaceId);
      }
    } catch (err) {
      console.error('Chat failed:', err);
      alert('Could not reach FastAPI on Port 8000.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleComplete = async (item: ChecklistItem, actualCost?: number) => {
    const nextStatus = item.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    await blueprintService.updateChecklistItem(item.event_id, nextStatus, actualCost);
    await loadWorkspaceData(activeWorkspaceId);
  };

  const handleSyncMcpFiles = async () => {
    const res = await blueprintService.syncLocalFiles(activeWorkspaceId);
    if (res.auto_completed && res.auto_completed.length > 0) {
      await loadWorkspaceData(activeWorkspaceId);
    }
    return res;
  };

  const items =
    plan && plan.workspace_id === activeWorkspaceId ? plan.checklist_and_timeline : [];

  const uniqueDates = Array.from(
    new Set(
      items
        .map((item) => (item.start_time ? item.start_time.slice(0, 10) : ''))
        .filter(Boolean)
    )
  ).sort();

  const dayTabs: DayTab[] = uniqueDates.map((dateKey, idx) => {
    const d = new Date(dateKey + 'T00:00:00');
    const label = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    return { dateKey, label, dayNumber: idx + 1 };
  });

  const now = new Date();
  const isItemReadOnly = (item: ChecklistItem) => {
    if (!item.end_time) return false;
    const end = new Date(item.end_time);
    return !isNaN(end.getTime()) && end < now;
  };

  const visibleDays =
    activeView === 'ALL'
      ? dayTabs
      : dayTabs.filter((t) => t.dateKey === activeView);

  return (
    <div className="min-h-screen bg-slate-50 pb-28 text-slate-900">
      <Navbar
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onSelectWorkspace={(wsId) => {
          setPlan(null);
          setDiscoveryQuestions([]);
          setAuditReport(null);
          setAssistantReply('');
          setActiveView('ALL');
          setActiveWorkspaceId(wsId);
        }}
        onNewWorkspace={handleNewWorkspace}
        isBackendOnline={isBackendOnline}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        preferencesCount={plan?.preferences?.length || 0}
      />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {items.length === 0 ? (
          <OnboardingHero
            workspaceId={activeWorkspaceId}
            workspaceLabel={activeWorkspaceObj.label}
            onSubmitPrompt={handleSendChat}
            isLoading={isLoading}
            assistantReply={assistantReply}
            discoveryQuestions={discoveryQuestions}
          />
        ) : (
          <div>
            <BudgetHeader
              workspaceLabel={activeWorkspaceObj.label}
              dayTabs={dayTabs}
              activeView={activeView}
              onSelectView={setActiveView}
              progress={plan?.progress || { completed: 0, total: 0 }}
              expenditure={
                plan?.expenditure_inr || {
                  estimated_total: 0,
                  actual_spent: 0,
                  remaining_estimated: 0,
                }
              }
            />

            {activeView === 'MAP' ? (
              <DependencyGraphView items={items} />
            ) : (
              <div className="space-y-8">
                {visibleDays.map((day) => {
                  const dayItems = items
                    .filter((it) => (it.start_time || '').startsWith(day.dateKey))
                    .sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''));

                  return (
                    <section key={day.dateKey}>
                      <div className="mb-3 flex items-center gap-3">
                        <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
                          DAY {day.dayNumber}
                        </span>
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600">
                          {new Date(day.dateKey + 'T00:00:00').toLocaleDateString('en-IN', {
                            weekday: 'long',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </h2>
                        <div className="h-px flex-1 bg-slate-200" />
                      </div>

                      <DailyStatusBanner
                        dateKey={day.dateKey}
                        dayNumber={day.dayNumber}
                        allItems={items}
                        onQuickCheck={(stay) => handleToggleComplete(stay, stay.estimated_cost)}
                      />

                      <div className="space-y-3">
                        {dayItems.map((item) => (
                          <TimelineCard
                            key={item.event_id}
                            item={item}
                            isReadOnly={isItemReadOnly(item)}
                            onToggleComplete={handleToggleComplete}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Floating AI Command Dock (Shown whenever an active itinerary exists) */}
      {items.length > 0 && (
        <FloatingCommandDock
          onSendMessage={handleSendChat}
          isLoading={isLoading}
          assistantReply={assistantReply}
          discoveryQuestions={discoveryQuestions}
          auditReport={auditReport}
        />
      )}

      {/* Slide-Over MCP Receipt Sync & Valkey Memory Drawer */}
      <MemoryMcpDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        workspaceLabel={activeWorkspaceObj.label}
        preferences={plan?.preferences || []}
        onSyncMcpFiles={handleSyncMcpFiles}
      />
    </div>
  );
}

export default App;
