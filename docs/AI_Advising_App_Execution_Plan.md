# AI Advising Platform — Full-Stack Execution Plan
*Based on the "AI Playbook for Higher Education Leadership" (Canyon GBS)*

---

## 1. Product Vision (Distilled from Playbook)

A multi-tenant SaaS platform — **"AI Advising App"** — that puts AI co-pilots at the fingertips of four higher-ed personas:

| Persona | AI Capability Pillars (from Playbook) |
|---|---|
| **Academic Advisor** | AI-Powered Outreach · Built-In Prompts · Document Analysis · Embedded Advisor (chat) |
| **Admissions / Recruiter** | Instant AI Answers · Lead Scoring · Review Documents · Outreach Support |
| **Faculty (Teaching & Learning)** | Content Builder · Assessment Assistance · Student Insights · 24/7 Tutor |
| **IT / Technical Support** | Unify Content · Troubleshoot Issues · Develop Scripts · Manage Knowledge |

Cross-cutting modules: **AI Governance Console, Change-Management/Training Hub, Compliance (FERPA / GLBA / GDPR) Layer**.

---

## 2. Recommended Tech Stack

```
Frontend (Phase 1 priority)
  - Next.js 14 (App Router) + TypeScript
  - Tailwind CSS + shadcn/ui
  - Zustand (state) + TanStack Query (server state)
  - Framer Motion (micro-interactions)
  - Recharts (analytics dashboards)

Backend (Phase 2)
  - Node.js + NestJS (or FastAPI/Python if AI-heavy)
  - PostgreSQL (primary OLTP) + pgvector (RAG embeddings)
  - Redis (cache, queues)
  - BullMQ (background jobs - outreach, doc processing)
  - S3-compatible storage (documents)

AI Layer
  - OpenAI / Anthropic Claude APIs (LLM)
  - LangChain or LlamaIndex (orchestration)
  - pgvector / Pinecone (vector store for RAG over institution docs)

Auth & Compliance
  - Clerk or Auth.js with SAML/SSO (Okta, Azure AD)
  - Role-based access control (RBAC) — advisor / recruiter / faculty / IT / admin
  - Audit log service (immutable, FERPA-aligned)

Integrations
  - SIS connectors (Banner, PeopleSoft, Workday Student)
  - LMS (Canvas, Blackboard, D365) via LTI 1.3
  - CRM (Slate, Salesforce Education Cloud)
  - Email/SMS (SendGrid + Twilio) for outreach

DevOps
  - Vercel (frontend) / AWS ECS or Fly.io (backend)
  - GitHub Actions CI · Sentry · PostHog (product analytics)
```

---

## 3. High-Level System Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                      CLIENT (Next.js Web App)                        │
│  Role-aware shell · Persona Workspaces · AI Chat Drawer · Dashboards │
└──────────────┬───────────────────────────────────────────────────────┘
               │  HTTPS / JSON · SSE for AI streaming
┌──────────────▼───────────────────────────────────────────────────────┐
│                   API GATEWAY (NestJS / FastAPI)                     │
│   Auth · Rate Limit · Tenant Resolver · Audit Logger                 │
└──┬───────────┬────────────┬───────────────┬────────────┬─────────────┘
   │           │            │               │            │
┌──▼──┐   ┌────▼────┐  ┌────▼─────┐   ┌─────▼──────┐ ┌───▼────────┐
│Users│   │Students │  │ Outreach │   │ AI Service │ │ Document   │
│ /   │   │/Prospects│ │  Engine  │   │ (RAG +LLM) │ │ Pipeline   │
│Auth │   │ /Leads  │  │ (Email/  │   │            │ │ (parse/OCR)│
└──┬──┘   └────┬────┘  │  SMS)    │   └─────┬──────┘ └─────┬──────┘
   │           │       └────┬─────┘         │              │
   │           │            │           ┌───▼─────┐        │
   │           │            │           │pgvector │        │
   │           │            │           │ store   │        │
   │           │            │           └─────────┘        │
   │           │            │                              │
┌──▼───────────▼────────────▼──────────────────────────────▼──────────┐
│                    PostgreSQL (multi-tenant, RLS)                   │
│   tenants · users · students · interactions · documents · audit     │
└─────────────────────────────────────────────────────────────────────┘
                              │
                  ┌───────────┴────────────┐
                  ▼                        ▼
           SIS / LMS / CRM           Identity Provider
           (nightly ETL +            (SAML / OIDC SSO)
            real-time webhooks)
```

---

## 4. Process Flow — End-to-End User Journey

**Example: Advisor uses AI to draft outreach to at-risk students**

```
1. Advisor logs in (SSO) → tenant resolved → RBAC role = "advisor"
2. Lands on Advisor Workspace → "At-Risk Students" widget shows 12 flagged
3. Clicks a student → 360° profile (grades, attendance, prior interactions)
4. Clicks "Draft Outreach" → AI Chat Drawer opens with built-in prompt
5. AI Service:
     a. Retrieves student context from Postgres
     b. Pulls relevant institutional policy (RAG over pgvector)
     c. Streams draft email back via SSE
6. Advisor edits → clicks "Send" → Outreach Engine queues via BullMQ
7. SendGrid delivers · Audit log records event · Interaction saved
8. Dashboard refreshes engagement metric
```

---

# 🎨 PHASE 1 — UI/UX EXECUTION PLAN (Priority)

> Goal: ship a clickable, navigable frontend with mock data so stakeholders can validate the experience before backend work begins.

## 5. UI/UX Workstream Breakdown

### 5.1 Design System Foundation
| # | Deliverable | Notes |
|---|---|---|
| 1.1 | Brand tokens (colors, typography, spacing, radii) | Match playbook palette: yellow `#FCD34D`, teal `#14B8A6`, slate-900, neutral grays |
| 1.2 | Tailwind config with design tokens | Extend theme; use shadcn/ui as base |
| 1.3 | Base components (Button, Input, Card, Badge, Dialog, Tabs, Toast) | shadcn/ui CLI install |
| 1.4 | Composite components (PersonaSwitcher, AIPromptCard, StudentRow, KPIWidget) | Custom |
| 1.5 | Iconography | Lucide icons |
| 1.6 | Empty / loading / error states | Standard skeletons |

### 5.2 Information Architecture (Sitemap)

```
/login                                  Public
/onboarding                             First-run tenant setup
/app
├── /dashboard                          Role-aware home
├── /advisor
│   ├── /students                       Caseload list + filters
│   ├── /students/[id]                  360° student profile
│   ├── /outreach                       Campaign builder + history
│   └── /documents                      Upload + AI document analysis
├── /recruiting
│   ├── /prospects                      Lead pipeline (Kanban + table)
│   ├── /prospects/[id]                 Lead detail + AI score
│   ├── /campaigns                      Multi-channel outreach
│   └── /knowledge                      Program-fact KB
├── /faculty
│   ├── /courses                        Course list
│   ├── /content-builder                Lesson / quiz generator
│   ├── /assessments                    Rubric + grading assistant
│   └── /insights                       Student performance insights
├── /it
│   ├── /tickets                        Support queue + AI triage
│   ├── /scripts                        Script generator & library
│   └── /knowledge                      Unified KB / runbook editor
├── /ai-chat                            Global AI co-pilot drawer
├── /admin
│   ├── /governance                     AI usage policies + audit log
│   ├── /users                          User & role management
│   ├── /integrations                   SIS/LMS/CRM connections
│   └── /training-hub                   Change-mgmt resources
└── /settings                           Profile, notifications, theme
```

### 5.3 Page-by-Page Wireframe Spec

#### A. **Login / Onboarding**
- Split layout: brand panel (gradient + tagline "Empower every advisor") · SSO buttons (Okta, Azure AD, Google, email)
- Onboarding wizard: institution name → primary persona → invite teammates → connect SIS (mocked) → done

#### B. **Role-Aware Dashboard** (the home page)
- Top: greeting + persona switcher (if multi-role)
- KPI strip: 4 cards driven by role (Advisor → at-risk count, retention %, open outreach, meetings this week)
- Two-column body:
  - Left: AI quick-action cards (the 4 pillars from playbook — render as the yellow/gray tile grid from the PDF)
  - Right: Recent activity feed + AI suggestion banner

#### C. **Advisor — Student Caseload**
- Filters: risk level, major, advisor, GPA band, last contact
- DataTable: Student · Risk Badge · GPA · Last Contact · Next Action · row-click → 360°
- Bulk actions: "Draft outreach for selected" (opens AI drawer)

#### D. **Advisor — Student 360° Profile**
- Header: photo, name, ID, program, advisor, risk score (AI explanation tooltip)
- Tabs: Overview · Academics · Engagement · Documents · Notes · Outreach History
- Right rail: persistent **AI Chat Drawer** scoped to this student

#### E. **AI Chat Drawer (global pattern)**
- Right-side slide-in (480px)
- Header: context chip (e.g., "Discussing: Maria Chen · ADV-204")
- Body: streaming message thread; assistant messages show citations to source docs
- Footer: prompt input · "Built-in prompts" pill row (Draft email, Summarize transcript, Suggest interventions) · attach doc

#### F. **Outreach Campaign Builder**
- Step 1: audience (saved segment or query builder)
- Step 2: channel (email / SMS / both)
- Step 3: AI-drafted message with tone selector (warm, formal, urgent) · variable chips · live preview
- Step 4: schedule + send · success screen with tracking link

#### G. **Recruiter — Prospect Pipeline**
- Toggle: Kanban (stages: Inquiry → Application → Interview → Admit → Enroll) | Table view
- Each card: name, AI lead score (0–100 with color), source, last touch
- Click → prospect detail with AI "why this score" panel

#### H. **Faculty — Content Builder**
- Left pane: course/unit picker
- Center: AI prompt input ("Generate a 10-question quiz on photosynthesis, Bloom's Apply level")
- Right: generated artifact preview (quiz, rubric, lesson plan) with edit & export (PDF / LMS push)

#### I. **Faculty — Student Insights**
- Cohort heatmap (assignments × students, color = mastery)
- AI narrative: "3 students struggling on module 4 — suggest reteach loop"
- Drill-down to individual student

#### J. **IT — Ticket Queue**
- Triage list with AI-suggested category & priority
- Detail view: ticket text · AI suggested resolution · linked KB articles · "Generate fix script" button → opens script editor

#### K. **Admin — AI Governance Console**
- Usage analytics (prompts/day, tokens, cost by department)
- Policy editor (markdown) with versioning
- Audit log table (filterable, exportable for FERPA)
- Bias-review queue (flagged outputs awaiting human review)

#### L. **Training Hub**
- Cards for workshops, video library, "AI playbook" download, community forum link

### 5.4 Component Inventory (build order)

| Order | Component | Used in |
|---|---|---|
| 1 | `<AppShell>` (sidebar + topbar + chat drawer slot) | All authed pages |
| 2 | `<PersonaNav>` | AppShell sidebar |
| 3 | `<KpiCard>` | Dashboards |
| 4 | `<AIQuickActionTile>` (yellow/gray pillar tile) | Dashboards |
| 5 | `<AIChatDrawer>` + `<AIMessage>` + `<PromptPill>` | Global |
| 6 | `<DataTable>` (TanStack Table wrapper) | Caseload, prospects, tickets |
| 7 | `<RiskBadge>` / `<LeadScoreRing>` | Lists & profiles |
| 8 | `<Profile360>` (tabbed shell) | Student / prospect detail |
| 9 | `<CampaignWizard>` (multi-step) | Outreach |
| 10 | `<ContentArtifactPreview>` (quiz, rubric renderer) | Faculty |
| 11 | `<KanbanBoard>` (dnd-kit) | Recruiting |
| 12 | `<AuditLogTable>` | Admin |
| 13 | `<PolicyEditor>` (markdown with diff) | Admin |

### 5.5 UI/UX Sprint Plan (4 weeks)

| Week | Focus | Output |
|---|---|---|
| 1 | Design system + AppShell + Login/Onboarding + Dashboard | Navigable shell with role switcher; tokens & primitives |
| 2 | Advisor module (Caseload + 360° + AI Drawer + Outreach) | Most critical persona end-to-end |
| 3 | Recruiting + Faculty modules | Kanban, content builder, insights |
| 4 | IT + Admin (governance) + Training Hub + polish + a11y pass | Feature-complete clickable prototype |

### 5.6 Mock Data Strategy
Create `/src/lib/mocks/` with typed fixtures: `students.ts`, `prospects.ts`, `tickets.ts`, `aiResponses.ts`. Wire TanStack Query to a `mockApi` adapter so swapping to real endpoints in Phase 2 is one-line.

---

# ⚙️ PHASE 2 — BACKEND EXECUTION PLAN

## 6. Backend Workstream Breakdown

### 6.1 Database Schema (core tables)

```sql
tenants        (id, name, sso_config, plan, created_at)
users          (id, tenant_id, email, role, sso_subject, status)
students       (id, tenant_id, sis_id, name, program, gpa, risk_score, ...)
prospects      (id, tenant_id, source, stage, lead_score, ...)
interactions   (id, tenant_id, subject_id, subject_type, channel, summary, created_by)
documents      (id, tenant_id, owner_id, s3_key, mime, parsed_text, embedding_status)
embeddings     (id, document_id, chunk_idx, vector vector(1536), text)
ai_sessions    (id, tenant_id, user_id, persona, started_at, token_usage)
ai_messages    (id, session_id, role, content, citations jsonb, created_at)
outreach_jobs  (id, tenant_id, campaign_id, student_id, channel, status, sent_at)
audit_log      (id, tenant_id, actor_id, action, resource, before, after, ts)
policies       (id, tenant_id, body_md, version, published_at)
```
Use Postgres **Row-Level Security** keyed on `tenant_id` for hard multi-tenancy.

### 6.2 API Surface (REST + SSE for streaming)

```
POST   /auth/sso/callback
GET    /me

GET    /students?filter=...           Advisor caseload
GET    /students/:id                  360° fetch (joins interactions, docs)
POST   /students/:id/notes

GET    /prospects?stage=...
PATCH  /prospects/:id                 Stage move

POST   /ai/sessions                   Start session (persona + context)
POST   /ai/sessions/:id/messages      → SSE stream of assistant tokens
GET    /ai/prompts?persona=advisor    Built-in prompts catalog

POST   /documents                     Multipart upload → triggers parse/embed job
GET    /documents/:id

POST   /outreach/campaigns
POST   /outreach/jobs:bulk            Enqueue many

GET    /admin/audit?from=&to=
GET    /admin/usage
PUT    /admin/policies
```

### 6.3 AI Service Design

```
class AIService:
  - resolvePersona(user)              → persona-specific system prompt
  - buildContext(subjectId, persona)  → DB facts + RAG hits
  - generate(messages, context)       → calls Claude/OpenAI, streams
  - persistMessage(...)               → ai_messages
  - logUsage(tokens, cost)            → governance dashboard
```
Guardrails: PII redaction filter on inbound prompts · refuse-list for prohibited use cases (per institution policy) · citation requirement (must cite source docs from RAG).

### 6.4 Background Jobs (BullMQ queues)

| Queue | Job | Trigger |
|---|---|---|
| `doc-ingest` | parse PDF → OCR if needed → chunk → embed → store | Document upload |
| `outreach` | render template + send via SendGrid/Twilio | Campaign launch |
| `risk-score` | nightly recompute student risk scores | Cron |
| `lead-score` | recompute lead scores on event | Webhook |
| `sis-sync` | nightly ETL from Banner/Workday | Cron |

### 6.5 Compliance & Security
- FERPA: encrypt PII at rest (AES-256) and in transit (TLS 1.3) · audit every read of student data · DPA templates for vendors
- GLBA: financial-aid data isolated to its own schema with extra access checks
- GDPR: data-subject export & deletion endpoints
- SOC 2 readiness: logging, change mgmt, access reviews

### 6.6 Backend Sprint Plan (6 weeks after UI/UX)

| Week | Focus |
|---|---|
| 5 | Auth, tenancy, RBAC, audit log, base schemas |
| 6 | Students/Prospects CRUD + filtering + RLS policies |
| 7 | Document pipeline (upload → parse → embed) + RAG |
| 8 | AI service + streaming endpoints + persona prompts |
| 9 | Outreach engine (queues, SendGrid/Twilio) + campaigns |
| 10 | Admin/Governance APIs + integrations (SIS stub + LTI) + load test |

---

## 7. Claude Code Execution Guide

### 7.1 Repository Bootstrap (run first)
```
npx create-next-app@latest ai-advising-app --ts --tailwind --app --eslint
cd ai-advising-app
npx shadcn@latest init
npm i zustand @tanstack/react-query framer-motion recharts lucide-react \
      @tanstack/react-table @dnd-kit/core react-markdown zod
```
Then create folders:
```
src/
  app/(auth)/login/         (auth)/onboarding/
  app/(app)/dashboard/      (app)/advisor/    (app)/recruiting/
            faculty/        it/               admin/
  components/ui/            components/shell/  components/ai/
  lib/mocks/                lib/api/           lib/store/
  styles/tokens.css
```

### 7.2 Recommended Claude Code Prompt Sequence

Run these prompts **in order** inside Claude Code. Each maps to a chunk of the UI plan above.

**Prompt 1 — Design System & Shell**
> "Set up Tailwind tokens matching this palette: primary yellow #FCD34D, accent teal #14B8A6, slate-900 text, neutral surfaces. Install shadcn components: button, card, input, dialog, tabs, sheet, badge, table, dropdown-menu, toast, skeleton. Build `<AppShell>` with collapsible left sidebar (persona nav), top bar (search + user menu + AI button), and a `<Sheet>`-based right drawer for AI chat. Include a `PersonaProvider` context with mock current user role."

**Prompt 2 — Mock Data Layer**
> "Create `src/lib/mocks/` with typed fixtures for students (50), prospects (40), tickets (20), and ai prompt catalogs per persona. Build a `mockApi` module that returns Promises and integrates with TanStack Query. Add a delay simulator and 5% error rate for realism."

**Prompt 3 — Dashboard**
> "Build `/app/dashboard/page.tsx` as a role-aware dashboard. Render 4 KPI cards (data from mock), a 2x2 grid of `<AIQuickActionTile>` styled like the playbook (yellow tiles for primary actions, gray tiles for secondary), and an activity feed. Use the persona context to swap KPIs and tiles."

**Prompt 4 — Advisor Caseload + 360°**
> "Build `/app/advisor/students/page.tsx` with a TanStack Table: columns Name, Program, Risk Badge, GPA, Last Contact, Next Action. Filters: risk, program, GPA range. Row click navigates to `/app/advisor/students/[id]` which shows a `<Profile360>` with tabs Overview, Academics, Engagement, Documents, Notes, Outreach. Add a sticky 'Open AI Assistant' button that opens the chat drawer pre-scoped to this student."

**Prompt 5 — AI Chat Drawer**
> "Build `<AIChatDrawer>` using shadcn Sheet. Stream tokens from a mock SSE simulator (`setInterval`-based) into `<AIMessage>` bubbles. Show a context chip at top, prompt-pill row at bottom (Draft email, Summarize, Suggest interventions), and a textarea with submit-on-Enter. Persist messages to a Zustand store keyed by session id."

**Prompt 6 — Outreach Campaign Wizard**
> "Build `/app/advisor/outreach/new` as a 4-step wizard: Audience → Channel → AI Draft (with tone selector + variable chips like {{firstName}}) → Schedule. Use shadcn Stepper pattern. On submit, push to mock outreach queue and show a confirmation page."

**Prompt 7 — Recruiting Module**
> "Build `/app/recruiting/prospects` with a toggle between Kanban (dnd-kit, columns: Inquiry, Application, Interview, Admit, Enroll) and Table view. Each card shows lead score as a colored ring (Recharts radial). Detail page explains the score with a feature-importance bar list."

**Prompt 8 — Faculty Module**
> "Build `/app/faculty/content-builder` with a left course picker, center prompt input, right artifact preview that can render quizzes (questions + answer keys), rubrics (table), and lesson outlines (markdown). Add export buttons (PDF, copy, push-to-LMS-mock). Build `/app/faculty/insights` with a Recharts heatmap and an AI narrative card."

**Prompt 9 — IT Module**
> "Build `/app/it/tickets` queue with AI-suggested category & priority badges. Detail view shows linked KB articles and a 'Generate Fix Script' button that opens a Monaco-style code editor (use `@monaco-editor/react`) populated with a mock-generated bash/PowerShell script."

**Prompt 10 — Admin & Governance**
> "Build `/app/admin/governance` with three tabs: Usage (Recharts line + bar charts of prompts/day, tokens, cost by dept), Policies (markdown editor with version history), Audit Log (filterable table with CSV export). Build `/app/admin/users` with role assignment and `/app/admin/integrations` with mock SIS/LMS/CRM connection cards."

**Prompt 11 — Polish & A11y**
> "Run an accessibility pass: keyboard nav for all menus, focus rings, aria labels on icon buttons, color-contrast check against WCAG AA. Add skeleton loaders to every list and detail page. Add a global toast system. Make the AI drawer responsive (full-screen on mobile)."

### 7.3 Phase-2 Backend Prompt Starters
Once UI is approved, switch repos / branches and use:
> "Scaffold a NestJS monorepo with modules: auth, tenants, students, prospects, ai, documents, outreach, admin. Configure Postgres with Prisma; enable RLS on every table keyed on tenant_id. Add SSO via SAML and JWT session cookies."

> "Implement the AI service: persona-specific system prompts, RAG retrieval against pgvector, SSE streaming endpoint at POST /ai/sessions/:id/messages, token usage logging to ai_sessions."

> "Implement the document pipeline: multipart upload to S3, BullMQ job that parses (pdf-parse / Tesseract OCR fallback), chunks (1000 tokens, 100 overlap), embeds via OpenAI, stores in pgvector."

---

## 8. Definition of Done — Phase 1 (UI/UX)
- [ ] All routes navigable with mock data
- [ ] AI chat drawer streams mock responses with citations
- [ ] All four personas have a complete primary workflow
- [ ] Admin governance + audit log usable end-to-end
- [ ] WCAG AA passes axe-core scan
- [ ] Lighthouse perf > 90, a11y > 95
- [ ] Storybook (optional) covers all base components
- [ ] Stakeholder demo recorded and signed off

---

## 9. Risks & Mitigations
| Risk | Mitigation |
|---|---|
| FERPA violation via prompt leakage | PII redaction filter + per-tenant LLM contracts (no training) |
| AI hallucination in advisor outputs | Mandatory citations · "AI-drafted, human-reviewed" labels everywhere |
| Slow SIS sync blocking UX | Cache + background refresh + stale-while-revalidate |
| Persona scope creep | Lock to playbook's 4 personas + 4 pillars each in Phase 1 |
| Vendor lock on LLM | Abstract `LLMProvider` interface · support OpenAI, Anthropic, Azure |

---

*Plan generated from "AI Playbook for Higher Education Leadership" — Canyon GBS.*
