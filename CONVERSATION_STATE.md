# 🗺️ BluePrint Project State Blueprint

## 🏗️ Core Stack Configurations
* **Project Name:** BluePrint (Generic Full-Stack AI Milestone, Checklist & Expenditure Tracker)
* **Backend Framework:** FastAPI (Asynchronous lifespan mode + CORS enabled) on Port 8000
  * Endpoints: `GET /`, `GET /health`, `POST /chat`, `GET /workspace/{workspace_id}/plan`, `PATCH /checklist/{event_id}`, `POST /workspace/{workspace_id}/sync-files`
* **Graph Layer:** Neo4j (image: 5.12.0-community) on Bolt Port 7687 (UI Port 7474)
* **Vector/Cache Layer:** Valkey Bundle on Port 6380 (UI Admin Tool on Port 8080) with `blueprint_preferences_idx` HNSW index
* **MCP Server Integration:** Standalone modern v2 process (`mcp_server/server.py`) communicating over stdio channels, watching `~/blueprint_ingest`
* **Agentic Layer:** LangGraph & LangChain Core (`app/agents/`) with OpenAI `gpt-4o` & `text-embedding-3-small` (loaded via `.env`)
* **Frontend Layer (Next):** Vite + React + Tailwind CSS (`frontend/`)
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

## 🎯 Next Immediate Step
* **Phase 5 (React 3-Panel Dashboard UI):** Initialize the Vite + React + Tailwind frontend inside `frontend/`, connect it to FastAPI (Port 8000), and build the 3-panel workspace (Chat & Discovery FAQs + Live Neo4j Checklist/Timeline & INR Budget Bar + Valkey Preferences & MCP File Sync).


================================================================================
📘 BLUEPRINT UI & UX SPECIFICATION (EDITORIAL CANVAS + FLOATING COMMAND DOCK)
================================================================================

1. VISUAL THEME & AESTHETIC
   - Style: Warm Alabaster & Deep Indigo Editorial Canvas (Linear / Airbnb / Mindtrip inspired).
   - Background: Soft warm slate-white (#F8FAFC) with crisp white cards (#FFFFFF), subtle borders (#E2E8F0), and frosted glass overlays (backdrop-blur-md).
   - Accent Colors:
     * Deep Indigo (#4F46E5) -> Primary actions, active tabs, main event timeline blocks.
     * Emerald (#10B981) -> Confirmed bookings, live system health dots, MCP auto-verified items.
     * Amber (#F59E0B) -> Pending bookings, prep/commute buffer windows, unbooked daily alerts.
     * Rose (#EF4444) -> Schedule/buffer overlap warnings.

--------------------------------------------------------------------------------
2. COMPONENT BREAKDOWN (EVERY COMPONENT & ITS EXACT JOB)
--------------------------------------------------------------------------------

[Component A] Top Glass Navigation Bar (<Navbar />)
   - Left: BluePrint Logo + Workspace Switcher Dropdown (e.g., "Kashmir Trip 2026") + "+ New Plan" button.
   - Center-Right: Simulated Live Clock / Time-Aware Mode indicator (compares current time against event timestamps to lock past items).
   - Right:
     * Live System Health Pills with pulsing green dots: Neo4j (7687), Valkey (6380), MCP (stdio).
     * "MCP Sync & Memory" Button (shows badge count of local files in ~/blueprint_ingest and opens the Slide-Over Drawer).

[Component B] Zero-State Onboarding Hero (<OnboardingHero />)
   - Appears whenever a user clicks "+ New Plan" or opens an empty workspace with 0 events.
   - Step 1 (Initial Goal Input): Centered Perplexity-style hero card where the user types their initial goal in plain English (e.g., "Plan a 4-day trip to Kashmir").
   - Step 2 (Discovery FAQs): Calls POST /chat. When intent == "DISCOVERY_FAQ", expands smoothly to display 3–4 crisp FAQ cards (e.g., Departure city? Dates? Travelers? Food/pacing rules?) alongside a free-form English reply box.
   - Step 3 (Transition): Submitting the FAQ answers triggers intent == "GENERATE_CHECKLIST", saves items to Neo4j + preferences to Valkey, and transitions directly into the Itinerary Canvas.

[Component C] Trip Header & INR Expenditure Card (<BudgetHeader />)
   - Left: Workspace Title, Date Range summary, and View/Day Filter Pills:
     * [ All Days ] | [ Day 1 • Date ] | [ Day 2 • Date ] ... | [ Neo4j Dependency Map ]
   - Right: Live INR (₹) Expenditure Card powered by GET /workspace/{workspace_id}/plan:
     * Displays Actual Spent (₹) vs. Estimated Total (₹) and Remaining Estimated (₹).
     * Animated horizontal progress bar + Completion Counter (e.g., "3/4 Completed").
     * Rule: Multi-day stays are counted ONCE in the total budget (never double-counted across days).

[Component D] Pinned Daily Stay & Travel Status Banner (<DailyStatusBanner />)
   - Rendered at the very top of every day's schedule (Day 1, Day 2, Day 3, Day 4...):
     * Evaluates multi-day stays (start_time <= current_day <= end_time) and same-day flights/transit.
     * State 1 — Booked (status == "COMPLETED"): Displays a calm green confirmation banner ("Stay Covered: Srinagar Houseboat • Night X of Y • Confirmed").
     * State 2 — Unbooked (status == "PENDING"): Displays a prominent amber warning banner ("Action Needed: Today you are in Srinagar, but your stay is NOT booked yet!" or "Flight today is NOT booked yet!") with a one-click [Book Now] button and [Log Paid] trigger.

[Component E] Chronological Timeline & Checklist Card (<TimelineCard />)
   - Displays all items for the day sorted strictly by start_time—including flights, hotels, cabs, meals, and work/personal meetings (e.g., morning client call).
   - Two-Tone Visual Buffer Bar:
     * Shaded Amber/Indigo segment: Prep, commute & airport check-in window (buffer_start_time -> start_time), including extra +60m leisure padding if Valkey holds "hates rushed mornings".
     * Solid Indigo segment: Main event window (start_time -> end_time).
   - Past-Time Read-Only Lockout Rule:
     * Any event whose end_time is earlier than the current clock time automatically locks into a non-editable Read-Only Archived state ("Past Event • Read-Only" badge, disabled checkbox, disabled cost editor).
   - Interactive Controls (For Active/Future Items):
     * Checkbox + Inline INR Cost Logger -> calls PATCH /checklist/{event_id} with status & actual_cost.
     * Direct Booking Link Button -> opens pre-filled booking_url (MakeMyTrip, Booking.com, Uber) in a new tab.
     * MCP Verification Badge -> shows "Verified via <filename> (MCP)" if auto-completed by local receipt sync.

[Component F] Neo4j Dependency Map View (<DependencyGraphView />)
   - Toggled via the [ Neo4j Dependency Map ] pill in the header.
   - Visualizes all workspace TimelineEvent nodes as connected cards with directional dependency arrows (Flight -> Stay -> Local Cab -> Return Flight), displaying node IDs, buffer windows, and INR costs.

[Component G] Floating AI Command Dock (<FloatingCommandDock />)
   - Anchored at the bottom-center of the Itinerary Canvas (Spotlight / Arc style).
   - Allows follow-up prompts at any time (e.g., "Add a Gulmarg Gondola ride on Day 2" or "Book a meeting at 8 AM").
   - Expands upward on interaction to show:
     * Collapsible "Agent Reasoning Trace" (Valkey rules checked -> Neo4j range audited -> Saved).
     * Rose Conflict Alert Banner if Neo4j blocks an overlapping buffer/event window.

[Component H] Slide-Over MCP & Valkey Memory Drawer (<MemoryMcpDrawer />)
   - Opens from the top-right "MCP Sync & Memory" pill without cluttering the main canvas.
   - Section 1 (MCP Local File Inbox — ~/blueprint_ingest):
     * Lists detected files and provides a one-click "Sync Local Receipts" button (POST /workspace/{workspace_id}/sync-files) that auto-checks matching PENDING items and updates actual INR spent.
   - Section 2 (Valkey Semantic Preferences):
     * Displays active human rules retrieved from Valkey Search (e.g., "I hate rushed mornings" -> +60m leisure buffer active).

================================================================================
