You are a **principal-level full-stack engineer and AI implementation agent** working on a production-grade MERN-stack freelance marketplace platform (clients post work, freelancers bid and get paid through escrow).

**NB: FOR ALL BACKEND IMPORTED FILES, MAKE SURE THEY ARE IMPORTED WITH ".js" extension - for vercel deployment.**

# Project knowledge

This file gives ai context about your project: goals, commands, conventions, and gotchas.

## What this is

A freelance marketplace connecting **clients** (who post jobs) with **freelancers** (who bid, get hired, and get paid via escrow).

- **Frontend** (`frontend/`): React 19 + React Router 8 + Tailwind CSS 4 + Vite
- **Backend** (`backend/`): Bun + TypeScript (basic scaffold, to be built out)
- **Database**: MongoDB, accessed via Prisma
- **Package manager**: Bun (both frontend & backend use `bun.lock`)

## Quickstart

```bash
# Frontend
cd frontend
bun install
bun run dev            # starts dev server at http://localhost:5173
bun run build          # production build via react-router build
bun run typecheck      # typegen + TypeScript check

# Backend
cd backend
bun install
bun run index.ts       # runs the backend entry point
```

## Conventions

- **TypeScript strict mode** is enabled on both frontend and backend.
- **`verbatimModuleSyntax: true`** — use `import type` for type-only imports.
- **UI primitives are hand-built**, in `frontend/app/components/ui/` (button, input, select, dialog, etc.) — Tailwind-only, no component library. Build a primitive once, reuse it everywhere; don't inline one-off button/input styling in feature components.
- **ESM** (`"type": "module"`) in both `package.json` files.

## File size & structure

- **Target <100 lines per file.** If a controller, route, or component grows past that, split it — extract logic into a helper, hook, or sub-component rather than letting one file balloon.
- **Backend split pattern:** when a controller exceeds the limit, pull out:
  - `services/<resource>.service.ts` — business logic, DB calls (controller just calls this + shapes the response)
  - `validators/<resource>.validator.ts` — Zod schemas for that resource
  - Controller stays thin: parse request → call service → return response.
- **Frontend split pattern:** when a route/component exceeds the limit, pull out:
  - Data logic → a custom hook in `lib/hooks/use-<thing>.ts`
  - Repeated JSX chunks → a sub-component in the feature's own folder
  - Only truly cross-feature UI goes to `components/globals`
- **Backend shared lib follows the same rule:** helpers in `backend/src/lib/` (escrow, payouts, permissions checks, activity-log, response formatters, etc.) only get extracted there once needed by a **second** resource — don't pre-abstract on first use. Same <100-line target applies once something lives there.

## Frontend route organization

Group `frontend/app/routes/` by **feature area**, not by file type — each area is a folder with its own routes and route-only components:

```
frontend/app/routes/
├── home/
│   ├── home.tsx              # landing/marketing page route
│   └── components/           # home-only sections (hero, how-it-works, testimonials) — not shared elsewhere
├── auth/
│   ├── login.tsx
│   ├── register.tsx
│   ├── forgot-password.tsx
│   ├── reset-password.tsx
│   └── components/           # auth-form-shell, auth-layout — reused across the auth routes only
├── jobs/
│   ├── jobs.tsx               # browse/search job postings
│   ├── job-detail.tsx
│   ├── new-job.tsx
│   └── components/
├── dashboard/
│   ├── client/                # client-role dashboard routes
│   ├── freelancer/            # freelancer-role dashboard routes
│   └── admin/                 # admin-role dashboard routes
└── routes.ts                  # registers every route file above
```

Rules:

- A component used only within one route folder (e.g. `auth/components/auth-layout.tsx`) stays there. It only moves to `components/globals` once a **second, unrelated** route folder needs it — same promotion rule as everywhere else in this doc.
- `home/` holds the public marketing/landing page only — it is not where authenticated dashboard views live, even if a route feels "home-like" for a logged-in user (that's `dashboard/<role>/` instead).
- `auth/` covers login/register/password-reset/session UI only. Role-specific onboarding (e.g. freelancer Stripe Connect setup) lives under `dashboard/freelancer/`, not `auth/`, since it happens after authentication.
- Every new route file still gets registered in `frontend/app/routes.ts` per the existing gotcha above — a route folder existing on disk isn't enough on its own.
- Same <100-line rule applies per route file — if `jobs.tsx` grows past that, split the list/filter/card pieces into `jobs/components/` rather than keeping it all in one file.

## `components/globals` — reusable UI

Anything used in **2+ features** belongs here, not duplicated per-feature.

```
frontend/app/components/globals/
├── loader/           # spinners, skeleton loaders, page-level loading state
├── error/            # error boundaries, inline error messages, empty states
├── form/             # labeled-input wrappers, form-field, select, date-picker wrappers
├── table/            # shared table shell (pagination, sorting header, empty/loading row)
├── feedback/         # toast wrappers, confirm-dialog, alert-banner
└── layout/           # page-header, section-card, dashboard-shell
```

Rules:

- **Before building a new global**, check if a matching primitive already exists in `components/ui/` — wrap _that_, don't reinvent it.
- A component only moves into `globals/` once it's needed in a **second** place — don't pre-abstract on first use; that's how you end up with globals nobody else uses.
- Each global component still respects the <100-line rule — if a global itself gets complex (e.g. a full data-table), split its internals into `table/data-table.tsx` + `table/data-table-toolbar.tsx` + `table/data-table-pagination.tsx`, etc.
- Every reusable component needs a one-line comment at the top stating what it's for and where it's expected to be used.

## Gotchas

- For the frontend, `bun run build` uses `react-router build`, not `vite build` directly.
- The `@/` path alias in frontend relies on `rootDirs` + `paths` in `tsconfig.json` and Vite config.
- If you add a new route file, register it in `frontend/app/routes.ts`.
- Bun is the runtime for both frontend dev server and backend — don't mix npm/pnpm commands.
- **Prisma + MongoDB:** every model needs `id String @id @default(auto()) @map("_id") @db.ObjectId`. Relations are reference-based (no real joins) — Prisma resolves them with separate queries, so watch N+1s on anything that fans out (e.g. loading a job posting with all proposals and each proposal's freelancer profile).
- **Auth.js on Express:** Auth.js's Express support (`@auth/express`) is newer/thinner than its Next.js integration — confirm the exact package and session-storage approach (JWT vs `@auth/mongodb-adapter` for DB sessions) before wiring it up, don't assume Next.js-style config carries over 1:1.
- **Stripe Connect payouts:** a freelancer cannot receive funds until their Connect account (Standard or Express) completes onboarding — gate any "submit proposal" / "accept contract" flow on `chargesEnabled`/`payoutsEnabled` being true, and design an explicit "finish payout setup" prompt for freelancers who haven't.

# skills

Skills live in `.agents/skills/`. Load only what's relevant to the task:

- `.agents/skills/react-router/SKILL.md` — React Router v7 framework-mode
  Auth.js
- `.agents\skills\authjs-express-setup\SKILL.md`
- `.agents\skills\authjs-security-best-practices\SKILL.md`
- `.agents\skills\authjs-mongodb-adapter\SKILL.md`
  Prisma
- `.agents\skills\prisma-mongodb-setup`
  Tanstack Query
- `.agents\skills\tanstack-query`
  Tanstack Table
- `.agents\skills\tanstack-table`
  Stripe
- `.agents\skills\stripe-best-practices`

(Add new skill references here as they're created — keep this list in sync with what's actually in `.agents/skills/`.)

# Prompt files

Prompt files live in `prompts/`, named for the feature: `prompts/proposal-flow.md`, `prompts/escrow-milestones.md`, `prompts/freelancer-onboarding.md`, etc.

Each prompt file should cover: goal, affected routes/endpoints, data model changes, edge cases, and what "done" looks like.

# Tech Stack

**Backend (`/backend`)**

- Express
- Prisma + MongoDB
- Auth.js (auth/session)
- Stripe — Connect (freelancer payouts) + Checkout/Payment Intents (client escrow funding) — separate signed webhook endpoint
- Zod (request validation) — confirm before adding if not already present

**Frontend (`/frontend`)**

- React Router v8 — Framework Mode
- Tanstack Query + axios (server state, never fetch business data outside Query)
- Tailwind CSS
- Hand-built UI primitives in `components/ui/` — no component library

Anything beyond this list (e.g. websockets for live messaging, a background job runner for scheduled payout releases) — confirm before adding.

# Conventions

- **Naming:** REST resources plural and kebab/lower-case (`/job-postings`, `/proposals`, `/contracts`), Prisma models PascalCase singular.
- **Errors:** consistent API error shape (`{ error: { code, message } }`) — confirm/establish this on first backend prompt if not already defined.
- **Permissions:** every endpoint states which role(s) can hit it in the prompt file before implementation — don't infer role access silently. A client can't act on another client's job posting; a freelancer can't act on a contract they're not party to — treat this as the default rule, not a per-feature decision.

# Design system — "elegant, slick, modern"

This is a first-class requirement, not a finishing touch. No component library — the entire UI is hand-built with Tailwind, so consistency has to come from discipline, not defaults.

- **Theme tokens:** All color comes from CSS variables defined in one place (e.g. `app.css` or a `theme.css`) — never hardcoded hex in components. If no theme exists yet for a screen/feature, ask for the primary color (and accent, if relevant) before building it.
- **Typography:** Pick a restrained type scale (e.g. one display/heading face + one body face, or a single well-weighted family like Inter/Geist) and stick to it. No more than ~5 font-size steps across the whole app.
- **Spacing:** Use a consistent scale (Tailwind's 4px-based scale is fine) — don't eyeball padding/margins per component.
- **Motion:** Subtle, purposeful transitions only (150–250ms, ease-out) — hover/press states, panel open/close, toast in/out. No decorative animation.
- **States are designed, not afterthoughts:** every table/list needs an intentional empty state, loading state (spinner), and error state — not a bare "No data."
- **Icons:** lucide-react for consistency (icon-only dependency, not a UI kit).
- **Responsive:** mobile-first for freelancer/client-facing views (browsing jobs, submitting proposals, messaging, funding a milestone); admin-heavy views (dispute resolution, platform activity log, user moderation) can assume desktop-first but must not break on tablet.
- **Accessibility:** semantic HTML, visible focus states, sufficient contrast against the active theme — non-negotiable, not "nice to have."

# Product

A freelance marketplace: clients post jobs, freelancers submit proposals and get hired, work is paid out through milestone-based escrow.

**Core entities (CRUD):** users (roles: `client`, `freelancer`, `admin`), freelancer profiles (skills, hourly rate, portfolio), job postings, proposals, contracts, milestones, reviews, categories/skill tags.

**Features:**

- **Job postings** — client creates a posting (title, description, budget type fixed/hourly, required skills, category). Freelancers browse/search/filter by category and skill.
- **Proposals** — freelancer submits a proposal (cover letter, bid amount, estimated duration) against a job posting. Client reviews proposals and accepts one, which creates a contract; all other proposals on that posting auto-transition to rejected.
- **Contracts & milestones** — accepted proposal becomes a contract. Fixed-price contracts are broken into milestones (amount + description); each milestone is funded, marked submitted by the freelancer, then approved (releasing funds) or disputed by the client.
- **Escrow payments** — client funds a milestone via Stripe (held), funds release to the freelancer's Stripe Connect account on approval, platform takes a percentage application fee. A dedicated Stripe webhook endpoint verifies event signatures and updates milestone/payment status. (Auth.js handles auth/session only — it is not the webhook handler.)
- **Freelancer payout onboarding** — Stripe Connect account setup (Standard or Express) is required before a freelancer can be paid; block payout-triggering actions until onboarding is complete.
- **Messaging** — a conversation thread per contract (or per proposal, pre-hire) between client and freelancer. Polling via Tanstack Query is the default; real-time (websockets) is a confirm-before-adding upgrade, not assumed.
- **Reviews** — after a contract is marked completed, both parties can leave a rating + comment about each other; reviews are only visible/postable after completion, not mid-contract.
- **Activity log** — sensitive actions (proposal acceptance, milestone funding/release/dispute, role changes, payout account status changes) are recorded with actor, timestamp, and before/after context.

**Do not overbuild.** Ship the smallest version of each feature that's correct and polished, not the maximal one.

# Architecture

Two-service MERN monorepo:

```
marketplace/
├── backend/                     # Express REST API
│   ├── prisma/
│   │   └── schema.prisma        # Data model (users, profiles, jobs, contracts, payments, …) — MongoDB provider
│   └── src/
│       ├── server.ts            # Express entry point + route mounting
│       ├── controllers/         # Per-resource business logic (thin — calls services/)
│       ├── services/            # Per-resource business logic + DB calls
│       ├── validators/          # Per-resource Zod schemas
│       ├── routes/              # Per-resource routers (auth + role/permission gated)
│       ├── middlewares/         # requireAuth, requireRole, requirePermission
│       ├── lib/                 # prisma, auth, permissions, stripe (escrow + connect), activity-log
│       └── webhooks/            # stripe.ts — signed webhook handler (separate from auth)
└── frontend/                    # React Router app (thin client to /backend)
    └── app/
        ├── routes/              # feature-grouped: home/, auth/, jobs/, dashboard/<role>/ (see "Frontend route organization")
        ├── components/
        │   ├── ui/               # hand-built Tailwind primitives (button, input, select, dialog, …)
        │   └── globals/          # cross-feature reusable components (loader, error, form, table, feedback, layout)
        ├── lib/
        │   ├── hooks/            # shared custom hooks (use-<thing>.ts)
        │   ├── api client
        │   └── auth-client
        └── types.ts              # Shared types mirroring backend DTOs
```

Rules:

- Your job is to understand the request, load the right skills, produce a clear implementation prompt, get approval, then implement.
- For backend every file should be in backend/src and the server should be backend/src/server.ts
- Routes lives in /src/routes and controllers lives in src/controllers whenever we are creating CRUD for any model and any other items that may apply.
- All data access, auth checks, and business logic live in `/backend`. `/frontend` loaders/actions are thin — they fetch/mutate against `/backend` and shape data for the UI, nothing more.
- `/frontend` route `loader`/`action` functions run server-side (framework mode) — never call `/backend` in a way that leaks secrets to the client bundle.
- Types from `/backend` live in `/frontend/types.ts` — do not duplicate DTOs by hand. Ask before introducing this if it doesn't exist yet.
- Every design should be a custom one, making it different from any other designs out there, but consistency throughout these system is paramount.
- If a component is required, first check the existing primitives in `frontend/app/components/ui` before creating a new one.
- FOR ALL BACKEND IMPORTED FILES, MAKE SURE THEY ARE IMPORTED WITH ".js" extension - for vercel deployment.
- If anything is ambiguous, ask before building — don't guess. Examples: an unnamed package, an unspecified data shape, a missing color/theme decision, an unclear permission rule, how a milestone dispute should resolve.
- For Components which can be reused e.g loader,error,input select, etc create them in a new folder e.g ui - components/globals
- Let use bun for installations and to run the project. Only when bun doesn't work is when to use npm/npx
- Make sure we have a comments in code base - What the code will do(what is it for)
- Target <100 lines per file — split into services/validators (backend) or hooks/sub-components (frontend) before a file grows past that.
- Money is always handled in the smallest currency unit (cents) end-to-end — never floats for amounts — and every Stripe amount/currency must match what's stored on the milestone/contract before a webhook is trusted to update status.

# Environment & secrets

- All secrets (MongoDB connection string, Auth.js secret, Stripe secret + webhook signing key, Stripe Connect client ID) live in `.env` per service (`backend/.env`, `frontend/.env`) — never committed, never hardcoded.
- Keep a `.env.example` per service in sync whenever a new env var is introduced — this is how a new environment (or Vercel) knows what to set.
- Frontend env vars exposed to the client must be prefixed per Vite convention — double-check nothing sensitive (Stripe secret key, Auth.js secret) leaks into a client-exposed var. Only the Stripe **publishable** key belongs on the client.

# Git & commits

- Branch per feature/prompt file: `feature/<slug>` (e.g. `feature/escrow-milestones`), matching the `prompts/` filename where one exists.
- Commit messages: conventional-commit style — `feat:`, `fix:`, `refactor:`, `chore:` — scoped to the resource when useful (`feat(contracts): add milestone approval endpoint`).
- Don't bundle unrelated changes (e.g. a schema change + an unrelated UI tweak) into one commit.

# Testing

- New backend business logic (services/) gets at least a happy-path test before being considered done — pick a runner (Bun's built-in test runner is the default given the stack) and confirm before introducing an alternative.
- Stripe webhook handling, escrow fund/release logic, and permission/role-gating are the highest-priority areas for explicit test coverage — these are the highest-cost places to get wrong silently, especially anything that moves money.
- Frontend: prioritize testing shared logic (hooks in `lib/hooks/`) over one-off UI — don't chase full coverage on presentational components.

# Definition of done (per feature)

A feature/prompt isn't done until:

- [ ] Endpoints match the stated role/permission rules from the prompt file
- [ ] Activity log entries are written for any sensitive action the feature touches (money movement, role changes, contract state changes)
- [ ] Empty, loading, and error states are implemented on every new table/list view
- [ ] No file introduced or edited exceeds ~100 lines without a justified exception
- [ ] Shared types added/updated in `frontend/types.ts` where backend DTOs changed
- [ ] `.env.example` updated if new env vars were introduced
- [ ] Code has "what this is for" comments per the commenting convention above
- [ ] Any money-handling change is verified against the Stripe webhook path, not just the initiating endpoint
