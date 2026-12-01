# 🗺️ BluePrint Project State Blueprint

## 🏗️ Core Stack Configurations
* **Project Name:** BluePrint (Generic Full-Stack AI Milestone, Checklist & Expenditure Tracker)
* **Backend Framework:** FastAPI (Asynchronous lifespan mode + CORS enabled) on Port 8000
  * Endpoints: `GET /`, `GET /health`, `POST /chat`, `GET /workspace/{workspace_id}/plan`, `PATCH /checklist/{event_id}`, `POST /workspace/{workspace_id}/sync-files`
* **Graph Layer:** Neo4j (image: 5.12.0-community) on Bolt Port 7687 (UI Port 7474)
* **Vector/Cache Layer:** Valkey Bundle on Port 6380 (UI Admin Tool on Port 8080) with `blueprint_preferences_idx` HNSW index
* **MCP Server Integration:** Standalone modern v2 process (`mcp_server/server.py`) communicating over stdio channels, watching `~/blueprint_ingest`
* **Agentic Layer:** LangGraph & LangChain Core (`app/agents/`) with OpenAI `gpt-4o` & `text-embedding-3-small` (loaded via `.env`)
* **Frontend Layer (In Progress):** Vite + React + TypeScript (`react-ts`) + Tailwind CSS v4 + Lucide Icons (`frontend/` on Port 5173)
* **IDE:** Cursor (Configured with `pyrightconfig.json`, `__init__.py` package markers, and zero Basedpyright errors)

## 🌿 Git State
* **Current Working Branch:** `feature/phase5-react-ui` (Branched from clean `main`)

## 🏁 Completed Milestones
* **Phase 1 (Complete):** Root layout, `.venv`, `.gitignore` (protecting `.env` and Neo4j logs), and FastAPI `lifespan` shell.
* **Phase 2 (Complete):** Dual-Storage Hybrid RAG Engine.
  * `app/core/graph_db.py` & `vector_db.py`: Async connection pools with clean shutdown teardowns.
  * `app/services/graph_service.py`: Parameterized Cypher CRUD wrappers, JSON dictionary flattening, interval-overlap `check_time_conflict` (`buffer_start_time < end_time AND end_time > buffer_start_time`), `get_workspace_events`, and `update_checklist_item`.
  * `app/services/vector_service.py`: Automated HNSW vector index setup, `store_preference` (1536-dim embeddings with `uuid4()` keys), and `get_workspace_preferences` RediSearch retrieval.
* **Phase 3 (Complete):** Local Ingestion Gateway (`mcp_server/server.py` & `app/core/mcp_client.py`) using `MCPServer` v2 and `StdioServerParameters` for sandboxed file discovery (`os.path.join` fixed & verified).
* **Phase 4A & 4B (Complete & End-to-End Verified):** Full Consumer Agentic Backend.
  * `app/schemas/agent_state.py`: `BlueprintAgentState` TypedDict supporting `assistant_reply`, `discovery_questions`, buffer windows, booking links, and INR expenditure tracking.
  * `app/agents/nodes.py`: Built `parsing_router_node` (injects live date + Valkey preferences to pad leisure buffers, handles `DISCOVERY_FAQ` vs. `GENERATE_CHECKLIST`), `conflict_auditor_node` (interval-overlap check across all items), and `persistence_node` (multi-tenant `uuid4()` writes to Neo4j and Valkey).
  * `app/agents/graph.py`: Compiled LangGraph state machine with conditional `route_after_audit` branching.
  * `app/main.py`: Exposed all 4 consumer API endpoints (`POST /chat`, `GET /workspace/{workspace_id}/plan`, `PATCH /checklist/{event_id}`, `POST /workspace/{workspace_id}/sync-files`) with CORS middleware enabled and `TextContent` list indexing verified (`indigo_sxr_ticket.txt` -> `COMPLETED` + `₹15,200`).
* **Phase 5 - Part 1 (Complete):** Scaffolded `frontend/` with React + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) and created:
  * `frontend/src/types/blueprint.ts`: TypeScript interfaces mirroring FastAPI responses.
  * `frontend/src/services/blueprintService.ts`: Typed HTTP service layer calling FastAPI on Port 8000.
  * `frontend/src/components/Navbar.tsx`: Top glass navigation bar with workspace switcher, live health dots (Neo4j/Valkey/MCP), and drawer trigger.
  * `frontend/src/components/OnboardingHero.tsx`: Zero-state Perplexity-style prompt hero with interactive Discovery FAQ cards.

## 🎯 Next Immediate Step
* **Phase 5 - Part 2 (Remaining UI Components & `App.tsx`):** Build one file at a time with full explanations:
  1. `BudgetHeader.tsx` (Day tabs + live INR expenditure card)
  2. `DailyStatusBanner.tsx` (Pinned daily hotel/flight confirmation & warning banners)
  3. `TimelineCard.tsx` (Chronological cards, two-tone buffer bars, real-clock past-event read-only lockout, inline INR cost logger)
  4. `DependencyGraphView.tsx` (Neo4j node dependency map)
  5. `FloatingCommandDock.tsx` (Bottom Spotlight-style AI chat & conflict alert dock)
  6. `MemoryMcpDrawer.tsx` (Slide-over drawer for MCP receipt sync & Valkey preferences)
  7. `App.tsx` (Main state coordinator wiring all components to `blueprintService`)
