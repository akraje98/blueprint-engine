# 🎯 BluePrint Engine — 10-Minute Pre-Interview Cheatsheet

## 1. The 60-Second Elevator Pitch
> **"BluePrint Engine is a full-stack Agentic AI milestone and itinerary planner that turns a vague goal into an actionable, conflict-free schedule.**
>
> **When a user gives a broad request like *'Plan a 4-day trip to Kashmir,'* the agent doesn't guess—it asks targeted Discovery FAQs (origin, dates, group composition, stay needs). Once answered, LangGraph builds a day-by-day checklist and timeline with direct booking links, smart prep buffers, and INR budget tracking.**
>
> **Under the hood, it uses Hybrid RAG: Neo4j enforces strict timeline ordering and interval-overlap checks so bookings never clash, while Valkey Vector Search stores qualitative human preferences—like *'avoid rushed mornings'*—to automatically pad buffer windows. Finally, an MCP v2 server watches a local receipts folder (`~/blueprint_ingest`) so dropping a ticket confirmation auto-completes the task and updates actual INR spent."**

---

## 2. Tech Stack & "Why This Tool?"
* **Frontend (`frontend/`):** **React + TypeScript + Tailwind CSS v4** — TypeScript mirrors FastAPI Pydantic schemas (`blueprint.ts`) to catch API mismatches at compile time.
* **Backend (`app/main.py`):** **Python FastAPI (Async)** — Non-blocking `async/await` across OpenAI, Neo4j, Valkey, and MCP stdio calls; `lifespan` manages database connection pools.
* **Graph DB (`app/services/graph_service.py`):** **Neo4j (5.12)** — Stores `TimelineEvent` & `WorkspaceMeta` nodes; excels at deterministic interval-overlap math (`buffer_start < new_end AND end > new_buffer_start`).
* **Vector DB (`app/services/vector_service.py`):** **Valkey Bundle** — Embeds qualitative human preferences (`text-embedding-3-small`, 1536-dim) in an HNSW index (`blueprint_preferences_idx`), scoped by `workspace_id`.
* **Agent Orchestration (`app/agents/`):** **LangGraph** — Stateful graph (`BlueprintAgentState`) with conditional branching (`route_after_audit`) and strict Pydantic `.with_structured_output()`.
* **Tool Protocol (`mcp_server/server.py`):** **MCP v2 (`stdio`)** — Sandboxes local file access (`list_ingest_files`, `read_ingest_file`) strictly to `~/blueprint_ingest`.

---

## 3. File-by-File Quick Map (7 Core Files)

| File | Role | Key Technical Detail to Mention |
| :--- | :--- | :--- |
| **`app/main.py`** | FastAPI Gateway | `lifespan` connection pooling, CORS for `:5173`, `POST /chat`, `GET /plan`, `PATCH /checklist`, and `POST /sync-files` (matches receipts against `PENDING` Neo4j items via `ReceiptMatch`). |
| **`app/agents/graph.py`** | LangGraph Wiring | Connects `parsing_router` → `conflict_auditor` → conditional `route_after_audit` → `persistence` (or `END` if a conflict is blocked). |
| **`app/agents/nodes.py`** | Graph Nodes | **1) `parsing_router`:** Reads Valkey rules, pads `+60m` buffer if user hates rushed mornings, routes `DISCOVERY_FAQ` vs `GENERATE_CHECKLIST`, names workspace `<Event> - <City> - <Start Date>`.<br>**2) `conflict_auditor`:** Deterministic Neo4j overlap check.<br>**3) `persistence`:** Writes `uuid4()` nodes to Neo4j & embeddings to Valkey. |
| **`app/services/graph_service.py`** | Neo4j Cypher CRUD | Parameterized Cypher queries; checks interval overlap across the **entire buffer-to-end window** (`buffer_start_time` to `end_time`). |
| **`app/services/vector_service.py`** | Valkey Vector Store | Creates HNSW index on startup; stores 1536-dim preference vectors tagged by `workspace_id`. |
| **`mcp_server/server.py`** | MCP v2 File Server | Exposes `list_ingest_files` & `read_ingest_file` over `stdio` with path-traversal protection (`os.path.realpath` check). |
| **`frontend/src/App.tsx`** | React Coordinator | `useState` + `useEffect` state machine; enforces workspace isolation, real-clock read-only lockout (`end_time < new Date()`), multi-day stay banners without double-counting INR cost, and `PATCH` updates. |

---

## 4. Top 5 Tough Interview Questions & Crisp Answers

1. **"Is this a multi-agent system?"**
   * *Honest Answer:* "No—it's a **single stateful Agentic AI workflow** in LangGraph, not a multi-agent swarm. Only the Planner/Router and Receipt Matcher call `gpt-4o` (with Pydantic structured outputs), while conflict auditing and database persistence are **deterministic Python + Neo4j nodes** so the LLM can never hallucinate overlapping schedules."
2. **"How does the LLM get the INR flight/hotel prices?"**
   * "In v1, `gpt-4o` provides ballpark INR estimates from pre-trained knowledge (`estimated_cost`), while `actual_cost` tracks real spending once booked or synced via MCP. In production, I would bind a live flight/hotel search tool (e.g., Amadeus) to the Planner node."
3. **"Why use two databases (Neo4j + Valkey) instead of one?"**
   * "Hybrid RAG: Vector DBs can't reliably enforce strict temporal boundary math (`buffer_start < end`), and Graph DBs aren't built for semantic similarity over fuzzy human preferences. Pairing both separates deterministic constraints from semantic context."
4. **"How do you prevent data from leaking across trips/users?"**
   * "Strict multi-tenancy via `workspace_id`—enforced in Neo4j Cypher `WHERE` clauses, Valkey `TagField('workspace_id')` filters, and React state isolation checks."
5. **"What would you improve for production scale?"**
   * "1) Add PDF/image OCR parsing (`pypdf` / GPT-4o Vision) to the MCP server; 2) Stream LLM tokens via SSE for lower perceived latency; 3) Upgrade Valkey queries to full KNN cosine similarity; 4) Add Human-in-the-Loop approval interrupts."
