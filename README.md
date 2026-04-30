# Roche Imaging Intelligence Platform (IIP)

An enterprise prototype demonstrating a clinical imaging data lifecycle platform — from vendor ingestion through de-identification, annotation, AI quality checks, and MedGemma-powered image analysis.

> **CONFIDENTIAL — Illustrative prototype for solution demonstration only. Not for diagnosis, treatment, or clinical decision-making.**

---

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | 24+ | [nvm](https://github.com/nvm-sh/nvm): `nvm install 24` |
| pnpm | 10+ | `npm install -g pnpm` |
| PostgreSQL | 14+ | [postgresql.org](https://www.postgresql.org/download/) or `brew install postgresql` |
| Temporal CLI | Latest | `brew install temporal` |
| Google Cloud CLI | Latest | [cloud.google.com/sdk](https://cloud.google.com/sdk/docs/install) |

---

## One-Time Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Create the database

```bash
createdb gip_demo
```

### 3. Push the database schema

```bash
DATABASE_URL=postgresql://$(whoami)@localhost:5432/gip_demo pnpm --filter @workspace/db run push
```

### 4. Authenticate with Google Cloud (for MedGemma)

```bash
gcloud auth application-default login
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud auth application-default set-quota-project YOUR_GCP_PROJECT_ID
```

### 5. Build the API server

```bash
pnpm --filter @workspace/api-server run build
```

---

## Running the App

Open **5 terminal tabs** and run one command per tab in order.

### Tab 1 — Temporal Server

```bash
temporal server start-dev --port 7233 --ui-port 8233 --db-filename /tmp/temporal-gip.db
```

### Tab 2 — Register Temporal Search Attributes
> Only needed once after a fresh Temporal database. Skip if already registered.

```bash
temporal operator search-attribute create --namespace default --name StudyId --type Keyword && temporal operator search-attribute create --namespace default --name BatchId --type Keyword && temporal operator search-attribute create --namespace default --name TriggeredBy --type Keyword
```

### Tab 3 — Workflow Worker

```bash
cd ~/Documents/GitHub/gip-demo && DATABASE_URL=postgresql://$(whoami)@localhost:5432/gip_demo pnpm --filter @workspace/workers run dev
```

### Tab 4 — API Server

> Find your Vertex AI values with:
> ```bash
> gcloud projects describe YOUR_PROJECT_NUMBER --format="value(projectId)"  # → project ID
> gcloud ai endpoints list --region=us-central1 --project=YOUR_GCP_PROJECT_ID  # → endpoint ID + domain
> ```

```bash
export PORT=3001 DATABASE_URL=postgresql://$(whoami)@localhost:5432/gip_demo GOOGLE_CLOUD_PROJECT=YOUR_GCP_PROJECT_ID GOOGLE_CLOUD_LOCATION=us-central1 VERTEX_ENDPOINT_ID=YOUR_ENDPOINT_ID VERTEX_ENDPOINT_DOMAIN=YOUR_ENDPOINT_DOMAIN
```
```bash
node --enable-source-maps artifacts/api-server/dist/index.mjs
```

### Tab 5 — Frontend

```bash
cd ~/Documents/GitHub/gip-demo && PORT=5173 BASE_PATH=/ pnpm --filter @workspace/roche-imaging run dev
```

---

## URLs

| Service | URL |
|---|---|
| **App** | http://localhost:5173 |
| **Temporal UI** | http://localhost:8233 |
| **API** | http://localhost:3001 |

---

## After Code Changes

If you edit API server code, rebuild before restarting:

```bash
pnpm --filter @workspace/api-server run build
```

If you edit `lib/api-client-react/src/custom-hooks.ts`, rebuild declarations:

```bash
cd lib/api-client-react && npx tsc -p tsconfig.json
```

If you add or change database schema:

```bash
DATABASE_URL=postgresql://$(whoami)@localhost:5432/gip_demo pnpm --filter @workspace/db run push
```

---

## Platform Features

| Page | Description |
|---|---|
| **Command Center** | Live dashboard — pipeline stats, recent activity |
| **Study Onboarding** | Register clinical studies |
| **Ingestion Hub** | Trigger 6-step Temporal ingestion workflow — DICOM validation → de-identification → metadata scoring → protocol compliance → clinical linkage → lakehouse publish |
| **Annotation** | Assign radiologist annotation tasks on published batches. Lineage view links back to ingestion via Temporal search attributes |
| **FAIR Standardization** | Metadata completeness scoring |
| **Imaging Lakehouse** | Browse published imaging datasets |
| **AI Factory** | Track AI model lifecycle from data prep to deployment |
| **MedGemma Live Analysis** | Upload or link a medical image for real-time AI analysis via Vertex AI MedGemma |
| **Observability** | Live Temporal workflow executions + distributed traces + service health |
| **Governance & Audit** | Compliance and audit trail |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    React + Vite Frontend                 │
│              (artifacts/roche-imaging)                   │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP / SSE
┌──────────────────────────▼──────────────────────────────┐
│                  Express 5 API Server                    │
│               (artifacts/api-server)                     │
│   Routes: ingestion, annotation, medgemma,               │
│           observability, studies, datasets...            │
└───────┬───────────────────┬────────────────┬────────────┘
        │                   │                │
┌───────▼──────┐  ┌─────────▼──────┐  ┌─────▼──────────┐
│  PostgreSQL  │  │ Temporal Server│  │  Vertex AI     │
│  (Drizzle)   │  │  (port 7233)   │  │  MedGemma      │
└──────────────┘  └───────┬────────┘  └────────────────┘
                          │
              ┌───────────▼───────────┐
              │   Temporal Worker     │
              │   (lib/workers)       │
              │                       │
              │  ingestion queue:     │
              │   6-step workflow     │
              │                       │
              │  annotation queue:    │
              │   5-step workflow     │
              └───────────────────────┘
```

### Temporal Workflow Lineage

Workflows are linked across time using Temporal search attributes. Every workflow — ingestion, annotation, future training — is tagged with `StudyId`. Querying by `StudyId` returns the full history of every operation ever performed on a study's data, including who triggered it.

```
StudyId = "2"  →  ingestBatchWorkflow    (system,      Jan 15)
               →  annotationWorkflow     (dr.smith,    Jan 29)
               →  annotationWorkflow     (dr.chen,     Feb 3)
               →  modelTrainingWorkflow  (ml-pipeline, Feb 10)
```

### MedGemma Integration

The MedGemma route auto-detects the runtime environment:
- **Vertex AI** (when `VERTEX_ENDPOINT_ID` is set): calls the one-click deployed MedGemma endpoint using Application Default Credentials
- **Gemini API** (fallback for local dev): uses `GEMINI_API_KEY`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, TanStack Query v5, Tailwind CSS, Wouter |
| Backend | Node.js 24, Express 5, TypeScript |
| Database | PostgreSQL, Drizzle ORM |
| Workflows | Temporal (durable workflow orchestration) |
| AI | Google MedGemma via Vertex AI Model Garden |
| Monorepo | pnpm workspaces |
| Type Safety | OpenAPI → Orval → React Query hooks + Zod validators |
