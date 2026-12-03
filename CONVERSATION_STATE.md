# 🗺️ BluePrint Project State Blueprint

## 🏗️ Core Stack Configurations
* **Project Name:** BluePrint (Generic Full-Stack AI Milestone, Checklist & Expenditure Tracker)
* **Backend Framework:** FastAPI (Asynchronous lifespan mode + CORS enabled) on Port 8000
  * Endpoints: `GET /`, `GET /health`, `GET /workspaces`, `POST /chat`, `GET /workspace/{workspace_id}/plan`, `PATCH /checklist/{event_id}`, `POST /workspace/{workspace_id}/sync-files`
* **Graph Layer:** Neo4j (image: 5.12.0-community) on Bolt Port 7687 (UI Port 7474)
* **Vector/Cache Layer:** Valkey Bundle on Port 6380 (UI Admin Tool on Port 8080) with `blueprint_preferences_idx` HNSW index
* **MCP Server Integration:** Standalone modern v2 process (`mcp_server/server.py`) communicating over stdio channels, watching `~/blueprint_ingest`
* **Agentic Layer:** LangGraph & LangChain Core (`app/agents/`) with OpenAI `gpt-4o` & `text-embedding-3-small` (loaded via `.env`)
* **Frontend Layer (Complete):** Vite + React + TypeScript (`react-ts`) + Tailwind CSS v4 + Lucide Icons (`frontend/` on Port 5173)
* **IDE:** Cursor (Configured with `pyrightconfig.json`, `__init__.py` package markers, and zero Basedpyright errors)

## 🌿 Git State
* **Current Working Branch:** `main` (All Phases 1–5 Complete & Merged)

## 🏁 Completed Milestones
* **Phase 1 (Complete):** Root layout, `.venv`, `.gitignore` (protecting `.env` and Neo4j logs), and FastAPI `lifespan` shell.
* **Phase 2 (Complete):** Dual-Storage Hybrid RAG Engine.
  * `app/core/graph_db.py` & `vector_db.py`: Async connection pools with clean shutdown teardowns.
  * `app/services/graph_service.py`: Parameterized Cypher CRUD wrappers, JSON dictionary flattening, interval-overlap `check_time_conflict` (`buffer_start_time < end_time AND end_time > buffer_start_time`), `get_workspace_events`, `update_checklist_item`, `upsert_workspace_meta`, and `list_all_workspaces`.
  * `app/services/vector_service.py`: Automated HNSW vector index setup, `store_preference` (1536-dim embeddings with `uuid4()` keys), and `get_workspace_preferences` RediSearch retrieval.
* **Phase 3 (Complete):** Local Ingestion Gateway (`mcp_server/server.py` & `app/core/mcp_client.py`) using `MCPServer` v2 and `StdioServerParameters` for sandboxed file discovery (`os.path.join` fixed & verified).
* **Phase 4A & 4B (Complete & End-to-End Verified):** Full Consumer Agentic Backend.
  * `app/schemas/agent_state.py`: `BlueprintAgentState` TypedDict supporting `workspace_title`, `assistant_reply`, `discovery_questions`, buffer windows, booking links, and INR expenditure tracking.
  * `app/agents/nodes.py`: Built `parsing_router_node` (injects live date + Valkey preferences to pad leisure buffers, generates `<Event> - <City> - <Start Date>` titles, strictly enforces `DISCOVERY_FAQ` when details are missing), `conflict_auditor_node`, and `persistence_node`.
  * `app/agents/graph.py`: Compiled LangGraph state machine with conditional `route_after_audit` branching.
  * `app/main.py`: Exposed all consumer API endpoints (`GET /workspaces`, `POST /chat`, `GET /workspace/{workspace_id}/plan`, `PATCH /checklist/{event_id}`, `POST /workspace/{workspace_id}/sync-files`) with CORS middleware enabled and `TextContent` list indexing verified (`indigo_sxr_ticket.txt` -> `COMPLETED` + `₹15,200`).
* **Phase 5 - Slices 1, 2 & 3 (Complete):** Full React + TypeScript + Tailwind CSS v4 Editorial Canvas (`frontend/`).
  * `frontend/src/types/blueprint.ts` & `frontend/src/services/blueprintService.ts`: Typed data contracts and HTTP service layer.
  * `Navbar.tsx`: Top glass navigation bar with persisted workspace dropdown, live health dots (Neo4j/Valkey/MCP), and drawer trigger.
  * `OnboardingHero.tsx`: Zero-state prompt card with interactive Discovery FAQ rendering.
  * `BudgetHeader.tsx`: Workspace title, Day 1..N filter tabs, Neo4j Dependency Map toggle, and live INR expenditure progress card.
  * `DailyStatusBanner.tsx`: Pinned daily confirmation/warning banners for multi-day stays and same-day flights.
  * `TimelineCard.tsx`: Chronological cards with two-tone prep buffer badges, direct booking links, real-clock past-event read-only lockout, and inline INR actual-cost logger.
  * `DependencyGraphView.tsx`: Interactive Neo4j `TimelineEvent` node dependency map with directional `NEXT_WINDOW` edges.
  * `FloatingCommandDock.tsx`: Bottom Spotlight-style AI chat bar for follow-up edits, FAQs, and Neo4j schedule/buffer conflict warnings.
  * `MemoryMcpDrawer.tsx`: Slide-over drawer for one-click MCP receipt syncing (`~/blueprint_ingest`) and viewing saved Valkey preferences.
  * `App.tsx`: Strict workspace isolation, Neo4j workspace merging, day grouping, live `PATCH` cost updates, and full component orchestration.

## 🎯 Next Immediate Step
* **Interview Mastery & Codebase Walkthrough:** Walk through each key backend and frontend file practically one by one so every component, design pattern, and trade-off is interview-ready.
