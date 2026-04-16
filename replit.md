# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Project: Roche Imaging Intelligence Platform (IIP)

Enterprise prototype demonstrating Roche's clinical imaging data lifecycle. Full-stack React+Vite app with 11 clickable pages backed by a live PostgreSQL API.

### Pages (all complete, all wired to live API data)
1. `/` — Executive Command Center (overview KPIs)
2. `/onboarding` — Study Onboarding
3. `/ingestion` — Ingestion Hub
4. `/fair` — FAIR Standardization
5. `/lakehouse` — Imaging Lakehouse (360° patient/study view)
6. `/ai-factory` — AI Factory (MONAI model lifecycle)
7. `/assistant` — Research Assistant (RAG query interface)
8. `/governance` — Governance & Audit (compliance, audit log, exceptions, RBAC)
9. `/architecture` — Platform Architecture & Technology Stack
10. `/business-value` — Business Case & Strategic Value
11. `/roadmap` — Implementation Roadmap 2025–2027

### Brand
- Roche deep blue: `#003DA5`
- Roche red: `#C60C30`
- Footer disclaimer on all pages (not for clinical use)
- Research Assistant has additional "PROTOTYPE ONLY" disclaimer

### Architecture
- **Frontend**: React + Vite (`artifacts/roche-imaging`) — persistent sidebar layout with all 11 nav items
- **Backend**: Express 5 API server (`artifacts/api-server`) on `PORT` env var
- **Database**: PostgreSQL via Drizzle ORM (`lib/db`)
- **API codegen**: Orval generates typed React Query hooks from OpenAPI spec (`lib/api-client-react`)
- **Custom hooks**: `lib/api-client-react/src/custom-hooks.ts` — `useListAllAiRuns` for `/api/ai-runs`
- **Seed data**: `artifacts/api-server/src/seed.ts` — comprehensive mock data for all tables

### Key DB Tables
- `studiesTable` — study records
- `imagingDatasetsTable` — DICOM datasets
- `ingestionJobsTable` — vendor ingestion jobs
- `fairAssessmentsTable` — FAIR metadata scores
- `aiModelsTable` — AI model registry (stage field, performanceMetrics JSONB)
- `aiModelRunsTable` — training run records
- `auditEventsTable` — audit log (userName, userRole, entityType, entityName)
- `qualityExceptionsTable` — compliance exceptions (studyName, category, status)
- `platformUsersTable` — RBAC users (lastActive, status)

### Important Notes
- AI model `stage` values: `data-prep | annotation | training | validation | approval | deployment | monitoring`
- `performanceMetrics` is JSONB with `{ diceScore, sensitivity, specificity, auc }`
- Compliance summary endpoint: `GET /api/audit/compliance-summary` returns `overallComplianceScore`, `modelGovernanceScore`, `rbacCoverage`, `openExceptions`
- Custom `/api/ai-runs` endpoint in `artifacts/api-server/src/routes/ai-models.ts`

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
