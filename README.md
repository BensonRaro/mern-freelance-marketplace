# Freelance Marketplace

A two-service freelance marketplace where clients publish jobs and hire freelancers, and freelancers submit proposals and complete milestone-based contracts. The platform includes Stripe-powered escrow and payouts, messaging, reviews, account onboarding, and admin tools.

## Tech stack

- **Frontend:** React 19, React Router 8 Framework Mode, TypeScript, Tailwind CSS 4, TanStack Query, Axios
- **Backend:** Bun, Express 5, TypeScript, Auth.js
- **Data:** MongoDB with Prisma
- **Integrations:** Stripe Connect and webhooks, UploadThing, Resend, Inngest, OpenRouter

## Repository layout

```text
backend/    Express API, Prisma schema, services, and webhook handlers
frontend/   React Router web application
prompts.txt Project feature prompts and implementation notes
```

## Prerequisites

- [Bun](https://bun.sh/) (the package manager and runtime)
- MongoDB, local or Atlas. Prisma's MongoDB connector requires a replica set; for local development, configure one.
- Integration credentials for the services you plan to use (see Environment setup).

## Getting started

Install dependencies in each service:

```bash
cd backend
bun install
cd ../frontend
bun install
```

Create local environment files from the examples, then fill in the values for your setup:

```bash
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Configure `DATABASE_URL` and `MONGODB_URL` in `backend/.env` for the same MongoDB database. Generate the Prisma client and apply the schema:

```bash
cd backend
bun run prisma:generate
bun run prisma:push
```

Run the API and frontend in separate terminals:

```bash
# Terminal 1
cd backend
bun run dev:bun
```

```bash
# Terminal 2
cd frontend
bun run dev
```

The frontend runs at `http://localhost:5173`; the API defaults to `http://localhost:5000`. The API health endpoints are `/` and `/api/health`.

## Environment setup

Use `backend/.env.example` and `frontend/.env.example` as the complete variable references. Keep secrets in local `.env` files and never commit them.

Backend configuration includes:

- MongoDB connection strings (`DATABASE_URL`, `MONGODB_URL`)
- Auth.js secret and URL, plus optional Google OAuth credentials
- Resend email credentials and sender address
- UploadThing token
- Stripe secret, webhook signing secret, publishable key, and platform fee percentage
- OpenRouter key/model settings for AI proposal features
- Inngest development and signing configuration
- `FRONTEND_URL` and `PORT` (API defaults to 5000)

Frontend configuration includes `VITE_API_URL` and the Stripe **publishable** key (`VITE_STRIPE_PUBLIC_KEY`). Never put server secrets in `VITE_` variables.

For Stripe webhook development, forward Stripe events to `http://localhost:5000/api/webhook/stripe` and set `STRIPE_WEBHOOK` to the signing secret provided by the forwarding tool. Inngest's local Dev Server can be pointed at `http://localhost:5000/api/inngest`.

## Useful commands

### Backend (`backend/`)

| Command | Description |
| --- | --- |
| `bun run dev:bun` | Run the API with Bun watch mode |
| `bun run start` | Start the API |
| `bun run build` | Type-check backend TypeScript |
| `bun test` | Run backend tests |
| `bun run prisma:generate` | Generate Prisma Client |
| `bun run prisma:push` | Push the Prisma schema to MongoDB |
| `bun run prisma:studio` | Open Prisma Studio |
| `bun run seed:categories` | Seed job categories |

### Frontend (`frontend/`)

| Command | Description |
| --- | --- |
| `bun run dev` | Start the frontend development server |
| `bun run build` | Create a React Router production build |
| `bun run start` | Serve the production build |
| `bun run typecheck` | Generate route types and run TypeScript checks |

## Product areas

- Client and freelancer registration, login, email verification, and onboarding
- Job posting, browsing, and proposal submission, including AI-assisted proposal drafts and recommendations
- Contracts with milestone funding, submission, approval, disputes, and Stripe escrow workflows
- Stripe Connect freelancer payout setup and client payment verification
- Contract messaging, notifications, reviews, and admin user/activity tools

Money amounts are stored in the smallest currency unit (cents). Stripe webhook handling is mounted separately from Auth.js at `/api/webhook`.

## Deployment notes

Deploy the frontend and backend as separate services and configure their environment variables in the hosting platform. Set `FRONTEND_URL` and `VITE_API_URL` to the deployed origins, configure Auth.js URLs and Stripe webhook endpoints for production, and ensure MongoDB is reachable from the backend. The backend uses `.js` extensions for local TypeScript module imports to support deployment runtimes.

## License

No license is currently specified.
