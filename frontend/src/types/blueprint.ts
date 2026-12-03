// 1. Represents ONE single card/item stored as a TimelineEvent node in Neo4j
export interface ChecklistItem {
    event_id: string;
    workspace_id: string;
    title: string;
    category: 'flight' | 'hotel' | 'cab' | 'food' | 'activity' | 'work' | 'general' | string;
    buffer_start_time: string;
    start_time: string;
    end_time: string;
    booking_url: string;
    estimated_cost: number;
    actual_cost: number;
    status: 'PENDING' | 'COMPLETED';
    created_at?: number; // The '?' means this field is optional
  }
  
  // 2. Represents the Conflict Auditor's result from LangGraph
  export interface AuditReport {
    has_conflict: boolean;
    reason: string;
  }
  
  // 3. Matches the exact JSON returned by POST /chat
  export interface ChatResponse {
    status: string;
    intent: 'DISCOVERY_FAQ' | 'GENERATE_CHECKLIST' | 'CREATE_EVENT' | 'SEARCH_PREFERENCE' | 'UNKNOWN' | string;
    workspace_title?: string;
    assistant_reply: string;
    discovery_questions: string[];
    checklist_items: ChecklistItem[];
    extracted_preferences: string[];
    audit_report: AuditReport;
  }
  
  // 4. Matches the exact JSON returned by GET /workspace/{workspace_id}/plan
  export interface WorkspacePlanResponse {
    workspace_id: string;
    progress: {
      completed: number;
      total: number;
    };
    expenditure_inr: {
      estimated_total: number;
      actual_spent: number;
      remaining_estimated: number;
    };
    preferences: string[];
    checklist_and_timeline: ChecklistItem[];
  }
  
  // 5. Matches the exact JSON returned by POST /workspace/{workspace_id}/sync-files
  export interface McpAutoCompletedItem {
    file: string;
    summary: string;
    item: ChecklistItem;
  }
  
  export interface McpSyncResponse {
    status: string;
    message?: string;
    files_scanned?: string[];
    auto_completed: McpAutoCompletedItem[];
  }

  // 6. Separates the technical Neo4j/Valkey workspace_id from the friendly UI title
  export interface WorkspaceMeta {
    id: string;
    label: string;
  }
  
  