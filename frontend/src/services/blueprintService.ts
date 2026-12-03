import type {
    ChatResponse,
    ChecklistItem,
    McpSyncResponse,
    WorkspacePlanResponse,
    WorkspaceMeta,
  } from '../types/blueprint';
  
  const API_BASE_URL = 'http://localhost:8000';
  
  export const blueprintService = {
    // 1. Pings GET /health to light up the green Neo4j / Valkey / MCP dots in the top bar
    async checkHealth(): Promise<boolean> {
      try {
        const res = await fetch(`${API_BASE_URL}/health`);
        return res.ok;
      } catch {
        return false;
      }
    },
  
    // 2. Calls POST /chat to send a user prompt or FAQ answer to LangGraph
    async sendChat(message: string, workspaceId: string): Promise<ChatResponse> {
      const res = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, workspace_id: workspaceId }),
      });
      if (!res.ok) {
        throw new Error(`Chat API error: ${res.statusText}`);
      }
      return res.json();
    },
  
    // 3. Calls GET /workspace/{id}/plan to load the full itinerary, preferences & INR totals
    async getMasterPlan(workspaceId: string): Promise<WorkspacePlanResponse> {
      const res = await fetch(
        `${API_BASE_URL}/workspace/${encodeURIComponent(workspaceId)}/plan`
      );
      if (!res.ok) {
        throw new Error(`Failed to fetch plan: ${res.statusText}`);
      }
      return res.json();
    },
  
    // 4. Calls PATCH /checklist/{event_id} when a user manually checks/unchecks an item or logs INR paid
    async updateChecklistItem(
      eventId: string,
      status: 'PENDING' | 'COMPLETED',
      actualCost?: number
    ): Promise<{ status: string; item: ChecklistItem }> {
      const res = await fetch(
        `${API_BASE_URL}/checklist/${encodeURIComponent(eventId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, actual_cost: actualCost }),
        }
      );
      if (!res.ok) {
        throw new Error(`Failed to update item: ${res.statusText}`);
      }
      return res.json();
    },
  
    // 5. Calls POST /workspace/{id}/sync-files to trigger MCP receipt scanning in ~/blueprint_ingest
    async syncLocalFiles(workspaceId: string): Promise<McpSyncResponse> {
      const res = await fetch(
        `${API_BASE_URL}/workspace/${encodeURIComponent(workspaceId)}/sync-files`,
        { method: 'POST' }
      );
      if (!res.ok) {
        throw new Error(`MCP sync failed: ${res.statusText}`);
      }
      return res.json();
    },

    async getWorkspaces(): Promise<WorkspaceMeta[]> {
        const res = await fetch(`${API_BASE_URL}/workspaces`);
        if (!res.ok) return [];
        const data = await res.json();
        return data.workspaces || [];
    }
};