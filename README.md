# 🛡️ AI-Driven Real-Time Portfolio Risk Alert System

An enterprise-grade, event-driven wealth compliance and real-time risk intelligence platform. This system connects simulated real-time stock market price feeds to client portfolios, dynamically recalculates risk exposure across multiple quantitative metrics, and generates AI-based portfolio commentary and rebalancing recommendations using a deterministic-rule + LLM-hybrid approach powered exclusively by Google Gemini.

---

## 🚀 Quick Start (Run & Operate)

To run the complete platform locally on your machine, follow these simple steps:

### 1. Prerequisite Environment Variables

Create a `.env` file in the root directory (or use your existing system variables):

```env
# Neon Serverless Postgres Connection String
DATABASE_URL="postgres://..."

# Active Google Gemini API Key
GEMINI_API_KEY="AIzaSy..."
```

_Note: If no API key is present, the system will automatically fall back to its realistic, customized **local hybrid engine** to ensure 100% service uptime._

### 2. Installation & Database Seeding

From the root directory, install the monorepo dependencies and seed the database:

```bash
# Install packages using pnpm workspaces
pnpm install

# Build all shared library packages
pnpm run build

# Seed database with exactly 100 clients, 20 equities, and initial holdings
pnpm --filter @workspace/db run push
```

### 3. Start Background Services & API Server

Run the backend in your first terminal window:

```bash
pnpm --filter @workspace/api-server dev
```

_This command compiles backend TypeScript via esbuild, boots the Express API, initializes the database schema, launches the **Market Simulator** (emits stock ticks every 7-10s), starts the **Risk compliance engine**, and starts the **AI commentary service**._

### 4. Start React Dashboard

Run the frontend in your second terminal window:

```bash
pnpm --filter @workspace/dashboard dev
```

_Vite will boot the dashboard on `http://localhost:5173`. Open it to watch the live Bloomberg-style ticker scroll and observe real-time portfolio compliance updates._

---

## 🏛️ Phase 1: Application Overview

### 1. What This Application Does Overall

The **Portfolio Risk Alert System** is a real-time, event-driven wealth management dashboard and compliance engine. It connects a simulated real-time stock market price stream to investor portfolios, constantly recalculating exposure, checking risk rules, detecting compliance breaches, and instantly triggering AI-generated financial commentary and actionable rebalancing trades.

### 2. Why This Application Was Built

In traditional wealth management, portfolio compliance auditing is an expensive, slow, batch-processed nightly operation. Wealth advisors only discover that a client's portfolio is out of compliance (e.g., exposed to too much tech sector risk, or drifting away from their target profile) _hours_ or _days_ after the market moves.

This application was built to prove that **modern web technologies (monorepos, type-safe API generation, lightweight serverless databases) combined with Large Language Models can automate and democratize real-time portfolio health monitoring**.

### 3. What Real-World Problem It Solves

- **Lagging Alerts**: Eliminates the delay between market events and risk reporting.
- **Explainability Gap**: Raw risk data (e.g., _"AAPL drift is +5.2%"_) is hard for retail investors and busy advisors to immediately understand. The system uses AI to instantly translate numerical breaches into natural language context.
- **Advisor Overload**: Instead of advisors manually computing trade orders to realign portfolios, the system generates pre-calculated rebalancing suggestions.

### 4. Who Uses This System

1. **Wealth Management Advisors / Portfolio Managers**: To monitor thousands of clients in a single unified dashboard, spotting high-priority compliance breaches.
2. **Compliance Officers**: To ensure portfolios adhere to regulatory concentration limits.
3. **Retail Wealth Clients**: To receive transparent, instant explanations of why their portfolio changed and what steps their advisor is taking.

### 5. Why AI Integration is Crucial Here

AI is not just a gimmick here; it solves a critical **semantic translation problem**. Financial compliance alerts are dry and mathematical. The AI acts as a 24/7 **virtual analyst**:

- It ingests the client's risk profile, active holdings, and details of the breach.
- It contextualizes the numbers into a readable, professional narrative.
- It calculates an exact, logical, and safe rebalancing action.
- It includes guardrails (such as a hardcoded disclaimer and a cost-saving hybrid backup system).

### 6. What Business Value This Project Provides

- **Reduced Churn / Increased Trust**: Clients feel protected seeing real-time responses to market crashes.
- **Operational Efficiency**: Wealth firms can scale their client-to-advisor ratio from 50:1 to 1000:1 using automated AI summaries.
- **Mitigation of Capital Risk**: Prevents heavy losses by alerting on concentration risk before a sector collapses.

---

## 📐 Phase 1.5: Core Design Decisions

To achieve enterprise-grade reliability, compliance precision, and developer velocity, several fundamental design decisions were made at the start of the project:

### 1. The "Rule + AI Hybrid" Compliance Architecture
Rather than delegating raw compliance calculations or mathematical audits to a Large Language Model (which is prone to hallucinations, lacks deterministic precision, and struggles with floating-point math), the system isolates tasks:
- **TypeScript Compliance Core**: Executes absolute mathematical checks (concentration, portfolio drift, daily drawdown) using raw database records and deterministic code.
- **LLM Semantic Interpreter**: Ingests the pre-calculated, verified mathematical results and translates them into plain-English commentary and rebalancing proposals. This ensures 100% calculation reliability while offering natural language explanation capabilities.

### 2. Contract-Driven API Development
To prevent API specification drift and ensure perfect type safety across the frontend and backend boundaries:
- The system defines the entire REST interface inside an OpenAPI v3 spec (`lib/api-spec/openapi.yaml`).
- **Orval** reads the OpenAPI spec to automatically generate high-performance TanStack Query React hooks (`lib/api-client-react`) and corresponding validation schemas.
- **Zod** parses incoming/outgoing payloads (`lib/api-zod`) to enforce strict runtime schema validations on both sides of the network.

### 3. Modular Monorepo Architecture (pnpm Workspaces)
The codebase uses a strict workspace design to split domain responsibilities:
- **Isolated Shared Layers**: Database schema & connection setup (`lib/db`), Zod models (`lib/api-zod`), API clients (`lib/api-client-react`), and LLM connectors (`lib/integrations-openai-ai-server`) are structured as independent libraries.
- **Decoupled Runtimes**: The backend Express API server (`app/api-server`) and the React dashboard (`app/dashboard`) are standalone runtimes that consume the shared packages. This structure allows independent scaling and facilitates cloud deployment migration.

### 4. Local-First Development Setup with Seamless Cloud Path
To guarantee that developers can boot, seed, and fully test the application on their local machines (including Windows platforms) without cloud dependencies, the architecture utilizes in-memory mocks (e.g., custom event bus, local hybrid AI commentary engine, and randomized stock market price simulators) that mimic enterprise-level services. This provides an frictionless local workspace while keeping code structures fully aligned with standard cloud-native components.

---

### 🗺️ Architecture Diagram

![System Architecture Diagram](app/dashboard/public/architecture_diagram.png)

### ☁️ AWS Cloud-Native Production Blueprint

1.  **Portfolio Service**: **Amazon API Gateway** exposes REST APIs; **AWS Lambda** executes routing controllers; **Amazon RDS (Aurora PostgreSQL)** manages persistent relation models.
2.  **Market Data Service**: Runs as a lightweight **Amazon ECS Fargate** task, simulating stock tickers and publishing events to Amazon EventBridge.
3.  **Risk Compliance Service**: Triggered via an **Amazon EventBridge** rule on `PriceUpdated`. Reads holdings (cached in **Amazon DynamoDB** for sub-millisecond lookups), runs the calculations, and publishes `RiskThresholdBreached`.
4.  **AI Insight Service**: Triggered via EventBridge on `RiskThresholdBreached`. Queries **Amazon Bedrock (Claude 3.5 Sonnet / Llama 3)**, logs insights to the database, and publishes `AIInsightGenerated`.

---

## 🧠 Phase 2: Key Concepts & Terminologies

Use this simplified grid for direct concepts definitions:

| Concept | Clear Definition |
| :--- | :--- |
| **Portfolio Drift** | When a portfolio's actual asset weights diverge from its targeted model weights. |
| **Event-Driven Architecture** | A software pattern where services communicate asynchronously by emitting and subscribing to events. |
| **NeonDB & Serverless Postgres** | A cloud relational database that automatically scales compute resources to zero when idle. |
| **API Contract Validation (Zod)** | Restricting data entering or leaving an API to a strict, verified structure at runtime. |
| **LLM Guardrails / Fallbacks** | Defensive coding patterns to catch AI API failures or toxic/hallucinated outputs gracefully. |

---

## 🗂️ Phase 3: Complete Project Structure

The project is structured as a modern **pnpm monorepo** with shared libraries (`lib/`) and independent runtimes (`app/`).

```
📁 Portfolio-Risk-Alert-System
│
├── 📁 app
│   ├── 📁 api-server             # 🟢 Express Node.js Backend Server
│   │   ├── 📁 src
│   │   │   ├── 📄 app.ts         # Middlewares (Cors, Pino HTTP, routing)
│   │   │   ├── 📄 index.ts       # Server entry; boots database & background services
│   │   │   ├── 📁 lib            # Background engines (Risk Engine, AI, EventBus, Simulator)
│   │   │   └── 📁 routes         # Express Controllers (stats, portfolios, alerts, insights)
│   │   └── 📄 build.mjs          # Fast esbuild compilation script for production
│   │
│   └── 📁 dashboard              # 🔵 React Frontend Application
│       ├── 📁 src
│       │   ├── 📄 App.tsx        # React Routing and TanStack Query setup
│       │   ├── 📄 main.tsx       # Vite entrypoint
│       │   ├── 📄 index.css      # Tailwind v4 configuration + custom animations
│       │   ├── 📁 pages          # Dashboard views (Dashboard, Alert Feed, Portfolios)
│       │   └── 📁 components     # Layouts (Sidebar, Live Ticker, UI elements)
│       └── 📄 vite.config.ts     # Vite configurations
│
├── 📁 lib
│   ├── 📁 api-spec               # 📑 OpenAPI Contracts
│   │   ├── 📄 openapi.yaml       # Master API specification
│   │   └── 📄 orval.config.ts    # Orval client generation script
│   │
│   ├── 📁 api-zod                # 🛡️ Zod Validation schemas (autogenerated from openapi)
│   ├── 📁 api-client-react       # 🔗 TanStack Query React custom hooks (autogenerated)
│   ├── 📁 db                     # 🗄️ Database Connection and Drizzle Schemas
│   │   └── 📁 src
│   │       ├── 📄 db.ts          # Connection pool configurations
│   │       ├── 📄 seed.ts        # Database mock data seeding engine
│   │       └── 📁 schema         # SQL Table schemas (Alerts, Portfolios, Prices)
│   │
│   └── 📁 integrations-openai-ai-server   # 🤖 LLM Client Initializer (OpenAI / Gemini compatible)
│
├── 📄 package.json               # Monorepo task configurations
└── 📄 pnpm-workspace.yaml        # Monorepo packages alignment & supply chain security rules
```

### 🔗 Monorepo Dependencies & Flow:

- **`lib/api-spec`** is the master source of truth.
- Running `orval` compiles `lib/api-spec/openapi.yaml` into **`lib/api-zod`** and **`lib/api-client-react`**.
- **`app/api-server`** imports **`lib/db`** to talk to Postgres and **`lib/api-zod`** to validate route responses.
- **`app/dashboard`** imports **`lib/api-client-react`** to fetch data.
- **`lib/integrations-openai-ai-server`** is imported by `api-server` to execute LLM inferences.

---

## 🔍 Phase 4: File-by-File Code Explanation

To keep this document highly scannable, click on the categories below to expand detailed code walkthroughs containing mentor comments, technical depths, and best practices.

### 🗄️ Shared Library Layers (Drizzle, Seeds, & Integrations)

<details>
<summary>Click to view Shared Library Files (db.ts, schema files, seed.ts, integrations client.ts)</summary>

#### 1. [lib/db/src/db.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/lib/db/src/db.ts)

- **Mentor Explanation**: This is our database postman. It configures how our Node backend talks to Postgres. We connect via a Pool, which keeps 3 lanes open for data to flow quickly without restarting connection negotiations.
- **Technical Details**:
  - Creates a `pg.Pool` instance configured with the `DATABASE_URL`.
  - `rejectUnauthorized: false` in SSL is crucial for dev environments on Windows to bypass root-cert validation failures.
  - `max: 3` is an optimization parameter tailored for the Neon Free tier, preventing socket exhaustion.
  - `idleTimeoutMillis: 30000` preserves connections across frequent simulator intervals (every 7s), drastically reducing handshake latency.
  - Instantiates `drizzle(pool, { schema })` for a strongly-typed ORM layer.
- **Best Practices**: Explicit environment-variable checking throws a descriptive error immediately if `DATABASE_URL` is missing.

#### 2. [lib/db/src/schema/clients.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/lib/db/src/schema/clients.ts) (and related schemas)

- **Mentor Explanation**: These files define what our database tables look like. They act like Excel sheets with strict column types. `clientsTable` stores investor profiles, `equitiesTable` holds S&P 500 information, `holdingsTable` maps clients to assets, `pricesTable` holds current values, `alertsTable` records risk compliance breaches, and `insightsTable` preserves the AI's plain-English commentary.
- **Technical Details**:
  - Defines tables using Drizzle's PostgreSQL core types (`pgTable`, `serial`, `text`, `numeric`, `timestamp`).
  - Implements relational integrity: `holdingsTable.clientId` references `clientsTable.id` using `.references(() => clientsTable.id)`.
  - Exports validation schemas using `createInsertSchema` from `drizzle-zod`.
  - Uses exact precision numbers for financial tracking: `numeric("shares", { precision: 12, scale: 4 })` handles fractional shares accurately.
- **Improvements**: In a large production system, indexing column parameters on foreign keys (e.g., `clientId`, `equityId`) would drastically accelerate JOIN queries.

#### 3. [lib/db/src/seed.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/lib/db/src/seed.ts)

- **Mentor Explanation**: This is the sandbox generator. It boots up our empty database and populates it with 20 real stock listings (Apple, Amazon, Visa), 100 fictitious clients (Alice Chen, Bob Martinez), and realistic stock purchase allocations.
- **Technical Details**:
  - Uses custom random functions (`rand(min, max)`, `pickN(arr, n)`) to distribute assets realistically.
  - Ensures client portfolios are well-diversified, allocating between 5 and 15 holdings each.
  - Seeds initial compliance alerts to populate the dashboard instantly on system initialization.
  - Contains defensive check `existingClients.length > 0` to bypass execution if the database has already been seeded.

#### 4. [lib/integrations-openai-ai-server/src/client.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/lib/integrations-openai-ai-server/src/client.ts)

- **Mentor Explanation**: This establishes our AI pipeline, allowing our app to communicate with LLM endpoints. It has a super power: it works natively with standard Google Gemini API keys!
- **Technical Details**:
  - Checks for the existence of `GEMINI_API_KEY`.
  - Routes requests to Google's standard beta OpenAI-compatible endpoint: `https://generativelanguage.googleapis.com/v1beta/openai/`.
  - Exports `isAIConfigured` boolean and the pre-configured `openai` instance.
- **Best Practices**: Allows painless local execution by utilizing mock mode if no API keys are present.
</details>

---

### 🟢 Express Background Service Engines

<details>
<summary>Click to view Backend Processing Engines (eventBus.ts, marketSimulator.ts, riskEngine.ts, aiInsightService.ts)</summary>

#### 5. [app/api-server/src/lib/eventBus.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/api-server/src/lib/eventBus.ts)

- **Mentor Explanation**: The central nervous system of our backend. Instead of services directly talking to each other (which creates spaghetti code), they broadcast events to this central hub.
- **Technical Details**:
  - Subclasses Node's native `EventEmitter`.
  - Declares exact TypeScript contracts for events: `PriceUpdated`, `PortfolioRevalued`, `RiskThresholdBreached`, `AIInsightGenerated`.
  - `publish` emits both the specific event type and a wildcard `*` listener.
  - `subscribe` wraps handlers in `Promise.resolve().catch(...)` to prevent unhandled background rejections from crashing the Express application.
  - `setMaxListeners(50)` prevents memory leak warning messages.

#### 6. [app/api-server/src/lib/marketSimulator.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/api-server/src/lib/marketSimulator.ts)

- **Mentor Explanation**: Simulates the heartbeat of Wall Street. It periodically wakes up, alters equity prices randomly, updates the database, and shouts to the event bus that prices have changed.
- **Technical Details**:
  - Runs on a randomized background interval of `7000ms - 10000ms`.
  - Simulates price drift using `changePct = (Math.random() - 0.49) * 0.012` (slight upward bias to simulate positive market trends).
  - Clamps prices using `clamp` utility to prevent stocks from crashing to zero or experiencing unrealistic daily price spikes (`openPrice * 0.88` to `openPrice * 1.18`).
  - Executes bulk database updates via Drizzle and broadcasts `PriceUpdated` event.

#### 7. [app/api-server/src/lib/riskEngine.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/api-server/src/lib/riskEngine.ts)

- **Mentor Explanation**: The compliance officer of the application. It listens for price updates, recalculates what percentage of a portfolio each stock represents, and checks if any client is violating compliance rules.
- **Technical Details**:
  - Subscribes to the `PriceUpdated` event.
  - Implements an asynchronous task queue (`evaluationQueue` Set, `evaluationInProgress` lock) to prevent race conditions and query overlap during back-to-back price ticks.
  - Executes 3 quantitative risk rules:
    1.  **Drift**: `Math.abs(actualWeight - modelWeight) > 5%`.
    2.  **Concentration**: `actualWeight > 20%` on a single equity position.
    3.  **Daily Drop**: `(openValue - currentValue) / openValue > 3%` total drawdown.
  - Includes rate-limiting compliance logic: checks database if an alert of the same rule-type has already been generated _today_ for the target client.
  - Emits `RiskThresholdBreached` if a compliance breach is detected.

#### 8. [app/api-server/src/lib/aiInsightService.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/api-server/src/lib/aiInsightService.ts)

- **Mentor Explanation**: The virtual investment analyst. It listens for compliance breaches, feeds investor metadata and mathematical details to the LLM, and formats the output into clean JSON containing a plain-English explanation and rebalancing action.
- **Technical Details**:
_ Listens for `RiskThresholdBreached` events.
_ Pulls full holdings data and generates a detailed string summary of current portfolio weights.
_ System Prompt defines a strict structural response: must be a raw JSON object containing `explanation`, `suggestedAction`, and `severity`.
_ Leverages the `GEMINI_API_KEY` to automatically utilize the lightweight `gemini-2.5-flash` model.
_ Implements deep resilience logic: If an API rate limit (429) or network outage occurs, it catches the exception and falls back to generating a realistic, customized local hybrid analyst commentary.
_ Saves the insight to Neon DB and fires an `AIInsightGenerated` event.
</details>

---

### 🌐 Express API Route Handlers

<details>
<summary>Click to view Backend Routing Controllers (portfolios.ts, market.ts, stats.ts)</summary>

#### 9. [app/api-server/src/routes/portfolios.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/api-server/src/routes/portfolios.ts)

- **Mentor Explanation**: Serves the lists and detail screens for investor portfolios.
- **Technical Details**:
  - `GET /portfolios`: Queries all clients, maps holdings, and calculates total current portfolio valuation.
  - Optimizes query paths: Employs in-memory indexing maps (`clientHoldings`, `clientAlerts`) to aggregate joined data in $O(N)$ time complexity, bypassing slow nested database queries.
  - `GET /portfolios/:id`: Returns comprehensive detail for a target client. Validates path parameter with `GetPortfolioParams` (Zod), executes SQL query with Drizzle, computes exact fractional weights and asset drift, and calculates high-drift warnings (>8% drift triggers High risk status).

#### 10. [app/api-server/src/routes/market.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/api-server/src/routes/market.ts)

- **Mentor Explanation**: Serves current prices and percentage changes for the S&P 500 ticker feed.
- **Technical Details**:
  - Queries `pricesTable` JOINed with `equitiesTable`.
  - Maps price data, computing absolute changes and percentage variations relative to open prices (`changePct`).
  - Validates output array against contract `GetCurrentPricesResponse.parse(...)` before sending JSON.

#### 11. [app/api-server/src/routes/stats.ts](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/api-server/src/routes/stats.ts)

- **Mentor Explanation**: Serves high-level aggregated data for the dashboard's hero KPIs (total portfolios, breaches today, average drift, high severity alerts).
- **Technical Details**:
_ Employs `Promise.all` to query database statistics concurrently, saving valuable database execution roundtrips.
_ Computes client count using raw SQL utility: `sql<number>`count(_)``.
_ Iteratively computes average allocation drift across all client holdings on the server. \* Validates and responds with `GetStatsResponse`.
</details>

---

### 🔵 React Frontend Dashboard UI

<details>
<summary>Click to view React Visual Frontend Files (ticker.tsx, dashboard.tsx, portfolios [id].tsx)</summary>

#### 12. [app/dashboard/src/components/layout/ticker.tsx](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/dashboard/src/components/layout/ticker.tsx)

- **Mentor Explanation**: Implements the glowing Bloomberg-style scrolling ticker bar at the top of the dashboard. When a stock price moves, it flashes green or red.
- **Technical Details**:
  - Employs the autogenerated React Query hook `useGetCurrentPrices` with a `refetchInterval: 5000` configuration, establishing automated background polling.
  - Uses a duplicate array mapping approach inside the container to provide a CSS infinite-scroll carousel feel.
  - The `TickerItem` component uses a `useRef` to store the previous tick's price. When the incoming price updates, a comparison is made, triggering a transient state variable (`flash: "up" | "down"`), which applies temporary CSS background highlights.

#### 13. [app/dashboard/src/pages/dashboard.tsx](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/dashboard/src/pages/dashboard.tsx)

- **Mentor Explanation**: The central cockpit of the application. It compiles KPIs, prints an automated terminal-style system log, lists active breaches, and renders a live interactive market heatmap.
- **Technical Details**:
  - Fetches data using type-safe generated hooks: `useGetStats`, `useListAlerts`, `useGetCurrentPrices`.
  - Maintains local states to toggle the heatmap visibility (`showChart`).
  - Uses utility tailwind classes combined with CSS keyframe selectors to fade elements in smoothly during ticks (`animate-in fade-in`).
  - Renders a simulated "System Log" box showing automated output feed tracking active portfolio counts.

#### 14. [app/dashboard/src/pages/portfolios/[id].tsx](file:///c:/Users/hp.DESKTOP-J2QN2F7/Desktop/Incedo/Portfolio-Risk-Alert-System/Portffolio-Risk-Alert-System/app/dashboard/src/pages/portfolios/%5Bid%5D.tsx)

- **Mentor Explanation**: The dedicated analysis page for a specific investor. Shows a clean portfolio breakdown table and a feed of active alerts triggered on their account.
- **Technical Details**:
_ Uses `useParams()` from `wouter` to read the portfolio's client ID.
_ Pulls portfolio allocations and active breaches.
_ Renders an elegant tabular layout mapping stock metrics, purchase valuations, current value, actual weighting, model weighting, and calculated drift percentage.
_ Applies conditional color coding to drift figures: absolute deviations exceeding 5% highlight in bold red to instantly grab the user's attention.
</details>

---

## ⚡ Phase 5: Complete Application Flow

Here is the exact lifecycle trace of a user interacting with the system, from frontend click to database write and AI completion.

```
[User opens Dashboard]
       │
       ▼
[React mounts page components & boots TanStack Query cache]
       │
       ▼
[TanStack Query calls autogenerated API client methods]
       │
       ▼
[HTTP GET requests hit Express router (/api/stats, /api/market/prices, /api/risk/alerts)]
       │
       ▼
[Express controller processes requests, runs Zod query validations, & queries Neon Postgres via Drizzle]
       │
       ▼
[Neon DB responds; Express validates response schemas via Zod & returns clean JSON to React client]
       │
       ▼
[React UI populates charts, KPI cards, ticker items, & launches 5-second polling background sync loops]
```

### ⚡ Background Simulator & Compliance Event Cycle

```
[Market Simulator Timer Fires (every 7-10s)]
       │
       ▼
[Simulator randomly ticks stock prices, saves to pg.pricesTable, & publishes PriceUpdated event]
       │
       ▼
[Risk Engine intercepts PriceUpdated, pushes client IDs to processing queue, & locks execution]
       │
       ▼
[Risk Engine audits clients: compares actual weights vs targets, and daily values vs open values]
       │
       ▼
[Breach Detected? Yes -> Check if similar breach alert already logged TODAY to prevent alert spam]
       │
       ▼
[Write Alert to pg.alertsTable -> Publish RiskThresholdBreached event]
       │
       ▼
[AI Insight Service intercepts RiskThresholdBreached event & aggregates client asset metadata]
       │
       ▼
[AI Service checks for GEMINI_API_KEY]
  ├───[Yes]───► [Construct prompt -> Query Gemini API -> Parse structured JSON]
  └───[No]────► [Trigger Fallback Engine -> Generate realistic, localized hybrid text]
       │
       ▼
[Write Insight to pg.insightsTable -> Publish AIInsightGenerated event]
       │
       ▼
[Next React Poll Loop pulls fresh alerts & AI insights, updating dashboard dynamically]
```

---

## 🗄️ Phase 6: Database Understanding

### 📊 Relational Database Schema (ERD)

```mermaid
erDiagram
    CLIENTS ||--o{ HOLDINGS : owns
    CLIENTS ||--o{ ALERTS : triggers
    EQUITIES ||--o{ HOLDINGS : standardizes
    EQUITIES ||--o{ PRICES : tracks
    ALERTS ||--o{ INSIGHTS : explains

    CLIENTS {
        int id PK
        text name
        text risk_profile
        timestamp created_at
    }

    EQUITIES {
        int id PK
        text ticker UK
        text name
        text sector
        numeric model_weight
        timestamp created_at
    }

    HOLDINGS {
        int id PK
        int client_id FK
        int equity_id FK
        numeric shares
        numeric purchase_price
        timestamp created_at
    }

    PRICES {
        int id PK
        int equity_id FK
        numeric price
        numeric open_price
        timestamp recorded_at
    }

    ALERTS {
        int id PK
        int client_id FK
        text rule_type
        text severity
        text details
        numeric portfolio_value
        timestamp triggered_at
    }

    INSIGHTS {
        int id PK
        int alert_id FK
        text explanation
        text suggested_action
        text severity
        text disclaimer
        timestamp created_at
    }
```

### 🏎️ Why NeonDB/PostgreSQL is Used

1.  **Fully Relational Schema**: Wealth management demands strong integrity constraints. `holdingsTable` must match an active `client` and valid `equity`. PostgreSQL foreign keys ensure data corruption is physically impossible.
2.  **Precise Decimal Support**: SQLite or NoSQL databases struggle with precision floating-point storage. Drizzle maps the SQL `numeric` type seamlessly to maintain 4-decimal accuracy on cash balances and fractional share accounts.
3.  **Serverless Scaling**: NeonDB's separation of storage and compute lets database resources scale dynamically, reducing production running costs to zero during low-traffic periods.

---

## 🤖 Phase 7: AI Understanding & Gemini Integration

The **Portfolio Risk Alert System** uses a specialized, highly defensive **Rule + AI Hybrid architecture (Option B)**. Rather than relying on AI to perform numerical risk checks (which are prone to arithmetic errors and unpredictability), the risk compliance service runs entirely in deterministic TypeScript, while **Google Gemini (via `gemini-2.5-flash`)** acts as an on-demand natural language interpreter to explain complex compliance data and suggest actions.

### 1. The Complete AI Prompt Approach

The AI service gathers extensive context from the database—including client risk profiles, asset allocations, rule breaches, and holding details—and compiles a rich prompt payload. 

Here is the **exact prompt template** used by the system during runtime:

```handlebars
You are a portfolio risk analyst. A risk threshold breach has been detected.

Client: ${client.name} (Risk profile: ${client.riskProfile})
Rule breached: ${ruleLabel}
Severity: ${event.severity}
Details: ${event.details}
Current portfolio value: $${event.portfolioValue.toLocaleString("en-US", { maximumFractionDigits: 0 })}
Portfolio allocations: ${allocationSummary}

Respond with ONLY a valid JSON object in this exact format (no markdown, no explanation outside JSON):
{
  "explanation": "2-3 sentence plain-language explanation of what happened and why it matters",
  "suggestedAction": "1-2 sentence specific rebalancing recommendation",
  "severity": "${event.severity}"
}

Rules:
- Never guarantee investment returns
- Be factual and specific, referencing actual tickers and percentages
- The disclaimer will be added separately, do not include it in your response
- Use clear, professional language suitable for a retail investor
```

### 2. Prompt Engineering & Structure Breakdown
Our prompt design utilizes several advanced LLM instruction methodologies to ensure maximum safety, accuracy, and format control:

*   **Role Prompting / Persona Setting**: Initalizing with `"You are a portfolio risk analyst"` primes the model to adopt a professional, objective tone, omitting colloquialisms or casual speech.
*   **Dynamic Context Injection**: 
    *   **Risk Profile Alignment**: By feeding the client's explicit profile (`Conservative`, `Moderate`, or `Aggressive`), the AI tunes its suggestions. An aggressive investor's action plan will look very different from a conservative client's asset preservation advice.
    *   **Full Holdings Summary**: The `allocationSummary` details exactly how much of each asset the client owns, allowing the AI to generate concrete suggestions like `"trim AAPL back to its model target (5.0%)"` instead of vague directives like `"sell stocks"`.
*   **Strict JSON Outlining & Formatting**: By enforcing `{ "explanation": "...", "suggestedAction": "...", "severity": "..." }` and instructing the model to respond with `"ONLY a valid JSON object"`, the API client can reliably parse the output and map it to database structures at runtime.
*   **Factual Anchor Rules**: Hardcoded constraints like `"Never guarantee investment returns"` and `"Be factual and specific, referencing actual tickers"` restrict the LLM from making speculative financial promises.

### 3. Double-Layer Safety Guardrails & Resilience

To satisfy strict financial compliance standards, we implement a multi-layered defensive strategy:

*   **Server-Enforced Disclaimers**: To ensure regulatory compliance (e.g., SEC/FINRA rules), a strict investment disclaimer is never left for the AI to write. The Express backend automatically appends the hardcoded `DISCLAIMER` string to every record written to the database:
    > "This commentary is for informational purposes only and does not constitute financial advice. Past portfolio performance does not guarantee future results. Consult a qualified financial advisor before making any investment decisions."
*   **Local Rule-Based Fallback Engine**: If Gemini API keys are unconfigured, network timeouts occur, or rate limits (HTTP 429) are encountered, the AI service catches the exception and falls back to a deterministic, high-quality **Local Hybrid Engine** that populates tailored commentary instantly. This guarantees 100% platform uptime under all conditions.

---

## 📊 Compliance Rule Specification

The deterministic compliance logic audits portfolios on every stock ticker event:

| Breach Type            | Threshold Rule                             | Technical Trigger Logic                         |
| :--------------------- | :----------------------------------------- | :---------------------------------------------- |
| **Allocation Drift**   | Absolute deviation from target weight > 5% | `Math.abs(actualWeight - targetWeight) > 0.05`  |
| **Concentration Risk** | Single stock weight exceeds 20%            | `actualWeight > 0.20`                           |
| **Daily Drawdown**     | Single-day value drop exceeds 3%           | `(openValue - currentValue) / openValue > 0.03` |

---

## ⚖️ Architectural Trade-offs

During development, we made several conscious architectural trade-offs to balance local developer velocity, operational simplicity, and high-performance scalability:

### 1. High-Performance Polling vs. WebSockets
*   **The Trade-off**: WebSockets provide instantaneous sub-second push notifications but require stateful, persistent TCP connections. Stateful connections make horizontal load-balancing complex, prevent serverless scale-to-zero capabilities, and can be blocked by corporate firewall proxies.
*   **The Decision**: We opted for **TanStack Query background polling (5-second intervals)**. This stateless HTTP approach leverages standardized browser caching, recovers gracefully from temporary client-side network disconnects, and scales horizontally across standard AWS Lambda and CDN environments without connection management overhead.

### 2. Local In-Memory Event Bus vs. Distributed Message Brokers (SQS/Kafka)
*   **The Trade-off**: Integrating distributed brokers like Apache Kafka or AWS SQS in a local development workspace increases container overhead, installation complexity, and hardware resource usage.
*   **The Decision**: We built a custom type-safe `EventEmitter` wrapper inside `eventBus.ts`. It mimics asynchronous publish/subscribe patterns in-memory, ensuring clean, decoupled module logic. During production cloud migration, the backend publishes directly to **Amazon EventBridge**, and subscribers are migrated to serverless consumers triggered via EventBridge rules.

### 3. Asynchronous Audit Serialization vs. Full DB Concurrency
*   **The Trade-off**: When stock prices tick, running risk audits for all clients concurrently could lead to database thread pool exhaustion and write locks under high load.
*   **The Decision**: We implemented a serializing **asynchronous queue lock** (`evaluationQueue` Set + `evaluationInProgress` boolean lock) inside `riskEngine.ts`. This protects the database connection pools from overload during rapid price movements, ensuring consistent database stability. In a larger production deployment, this local lock is replaced with a robust, distributed job worker framework like **BullMQ** running on **Redis**.

### 4. Strongly-Relational DB (Postgres) vs. Document/NoSQL Store (DynamoDB)
*   **The Trade-off**: NoSQL databases scale writes almost infinitely with low latency, but they lack transactional safety guarantees, relational JOIN capabilities, and high-precision numeric types.
*   **The Decision**: We chose **PostgreSQL** via Neon serverless DB. Financial systems require absolute transactional integrity (ACID) and robust relational models (e.g., holdings must reference active clients and valid equities). Drizzle's strict typing and Postgres's high-precision `numeric` scale are essential for preventing data corruption in fractional-share rounding.

### 5. Automated API Generation vs. Manual Spec Coding
*   **The Trade-off**: Managing independent models for database, backend controllers, and frontend queries frequently leads to API drift and runtime crashes.
*   **The Decision**: We enforced **Contract-First API compilation** using Orval. Compiling our OpenAPI spec directly into TypeScript schemas (Zod) and frontend React-Query hooks guarantees that any API change triggers compile-time errors rather than silent runtime failures, despite slightly higher initial project tooling setup.

---

## 📈 Scaling Strategy (From 100 to 100,000 Clients)

To scale this platform from a lightweight monorepo managing 100 clients to an enterprise platform serving 100,000 digital wealth accounts, we have designed a clear architectural scaling blueprint:

```mermaid
graph TD
    MarketData[Market Ticker Sim / ECS Fargate] -- Price Updated --> EventBridge[Amazon EventBridge]
    EventBridge -- Trigger Event --> FanOut[Audit Job Creator / Lambda]
    FanOut -- Push 100k Jobs --> BullMQ[Redis / BullMQ Queue]
    BullMQ -- Distribute --> Workers[ECS Fargate Worker Cluster]
    Workers -- Read Allocations --> RedisCache[(Redis Active Cache)]
    RedisCache -- Cache Miss --> DBReplica[(PostgreSQL Read Replicas)]
    Workers -- Risk Breach? --> DBMaster[(PostgreSQL Primary Writer)]
    DBMaster -- Write Alert Event --> EventBridge
    EventBridge -- Alert Breached --> AIWorker[AI Insight Lambda / Bedrock / Gemini]
    AIWorker -- Store Insight --> DBMaster
```

### 1. High-Scale Asynchronous Job Queueing (Redis + BullMQ)
The local in-memory event bus is replaced with a **Redis-backed BullMQ** queue. When a price ticks, the *Audit Job Creator* partitions the 100,000 clients into concurrent worker queues. A cluster of horizontally scaling **AWS ECS Fargate containers** consumes these jobs in parallel, ensuring that all 100,000 accounts are audited in less than 3 seconds.

### 2. Micro-Caching Layer (Redis)
Target asset weights, client risk profiles, and S&P 500 metadata do not change on every stock price tick. Caching these slow-changing attributes in a global **Redis** layer eliminates database read queries by **95%**, keeping Postgres transactions dedicated purely to fast write streams.

### 3. Database Scaling with Connection Pooling (PgBouncer) & Read Replicas
To support thousands of concurrent serverless database connections without crashing database handles:
*   We deploy **PgBouncer** in front of Postgres to pool and reuse active handles.
*   We separate database workloads: all analytical reads (dashboard statistics, client portfolio views) are routed to multiple **PostgreSQL Read Replicas**, keeping the primary database node isolated purely for writing incoming stock simulator prices and risk alert logs.

### 4. TimescaleDB Partitioning for Historical Logs
As historical stock price ticks and risk audit logs grow into millions of records, standard tables will experience performance degradation. We partition the `prices` and `alerts` tables using time-series partitioning (like **TimescaleDB** or native Postgres partitioning), keeping recent indices hot in memory and cold-storing historical logs.

### 5. API Server Gateway and Serverless Scaling
We transition user-facing routes to **AWS Lambda** via **Amazon API Gateway**. During non-trading hours, the backend scaling factor drops to zero, reducing infrastructure costs to near-zero.

---

## 📜 System Event Contracts (JSON Schemas)

The structured message formats powering our Event-Driven architecture are formally documented below:

<details>
<summary>Click to view <code>PriceUpdated</code> Schema</summary>

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "PriceUpdatedEvent",
  "type": "object",
  "properties": {
    "type": { "type": "string", "const": "PriceUpdated" },
    "equityId": { "type": "integer" },
    "ticker": { "type": "string", "pattern": "^[A-Z]{1,5}$" },
    "price": { "type": "number", "minimum": 0.0001 },
    "previousPrice": { "type": "number", "minimum": 0.0001 },
    "openPrice": { "type": "number", "minimum": 0.0001 },
    "timestamp": { "type": "string", "format": "date-time" }
  },
  "required": [
    "type",
    "equityId",
    "ticker",
    "price",
    "previousPrice",
    "openPrice",
    "timestamp"
  ]
}
```

</details>

<details>
<summary>Click to view <code>PortfolioRevalued</code> Schema</summary>

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "PortfolioRevaluedEvent",
  "type": "object",
  "properties": {
    "type": { "type": "string", "const": "PortfolioRevalued" },
    "clientId": { "type": "integer" },
    "totalValue": { "type": "number", "minimum": 0 },
    "previousValue": { "type": "number", "minimum": 0 },
    "timestamp": { "type": "string", "format": "date-time" }
  },
  "required": ["type", "clientId", "totalValue", "previousValue", "timestamp"]
}
```

</details>

<details>
<summary>Click to view <code>RiskThresholdBreached</code> Schema</summary>

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "RiskThresholdBreachedEvent",
  "type": "object",
  "properties": {
    "type": { "type": "string", "const": "RiskThresholdBreached" },
    "alertId": { "type": "integer" },
    "clientId": { "type": "integer" },
    "ruleType": {
      "type": "string",
      "enum": ["allocation_drift", "concentration_risk", "daily_drop"]
    },
    "severity": {
      "type": "string",
      "enum": ["Low", "Medium", "High"]
    },
    "details": { "type": "string" },
    "portfolioValue": { "type": "number", "minimum": 0 },
    "timestamp": { "type": "string", "format": "date-time" }
  },
  "required": [
    "type",
    "alertId",
    "clientId",
    "ruleType",
    "severity",
    "details",
    "portfolioValue",
    "timestamp"
  ]
}
```

</details>

<details>
<summary>Click to view <code>AIInsightGenerated</code> Schema</summary>

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AIInsightGeneratedEvent",
  "type": "object",
  "properties": {
    "type": { "type": "string", "const": "AIInsightGenerated" },
    "insightId": { "type": "integer" },
    "alertId": { "type": "integer" },
    "clientId": { "type": "integer" },
    "severity": {
      "type": "string",
      "enum": ["Low", "Medium", "High"]
    },
    "timestamp": { "type": "string", "format": "date-time" }
  },
  "required": [
    "type",
    "insightId",
    "alertId",
    "clientId",
    "severity",
    "timestamp"
  ]
}
```

</details>
