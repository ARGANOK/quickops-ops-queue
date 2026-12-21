# QuickOps

Internal ops queue app built with Next.js, Prisma, SQLite, Zod, and Vitest. View agents and requests, create requests, and assign pending work to agents by skill, priority, and remaining capacity.


## Setup

```bash
pnpm install
cp .env.example .env
pnpm db:setup
pnpm dev
```

App runs at [http://localhost:3000](http://localhost:3000).

## Commands

```bash
pnpm dev         # Start dev server
pnpm build       # Production build
pnpm start       # Start production server
pnpm lint        # Run ESLint
pnpm test        # Run Vitest
pnpm test:watch  # Vitest watch mode
pnpm db:setup    # Generate client, migrate, and seed
pnpm db:generate # Generate Prisma client
pnpm db:migrate  # Apply migrations
pnpm db:seed     # Seed agents and requests
pnpm db:verify   # Print table counts
```

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/agents` | List agents and skills |
| `GET` | `/api/requests` | List requests |
| `POST` | `/api/requests` | Create a request (`title` 3–120 chars, `priority` 1–3, `skill` `api\|ui\|data\|security`, `effortPoints` 1–5) |
| `POST` | `/api/assign` | Assign pending requests |

## Assignment Logic

- Processes only requests where `assignedAgentId` and `unassignedReason` are both `null`.
- Sorts by `priority` asc, `createdAt` asc, `id` asc.
- Requires a skill match and enough remaining capacity (`>= effortPoints`).
- Picks the agent with the most remaining capacity after assignment; ties go to the lowest agent `id`.
- Sets `unassignedReason` to `no_matching_skill` or `no_capacity` when no agent qualifies.
- Leaves previously processed requests unchanged on repeat runs.

## Design Notes

- **Data model:** Three SQLite tables managed with Prisma (`Agent`, `AgentSkill`, `Request`). Agent skills live in a separate `AgentSkill` join table so matching is normalized and indexed. `Request` enforces via a SQLite `CHECK` constraint that a row cannot have both an `assignedAgentId` and an `unassignedReason` at the same time.
- **Algorithm:** Inside a single Prisma transaction, the service loads agents, sums effort from already-assigned requests to find each agent's remaining capacity, then walks pending requests in order (`priority` asc, `createdAt` asc, `id` asc). It assigns each request to the skilled agent with the most capacity left after taking it (breaking ties by lowest agent ID using deterministic code-unit order), or records `no_matching_skill` / `no_capacity`.
- **Assumptions:** Processed requests (both assigned and already marked unassigned) are treated as final on repeat runs so rerunning assignment with no new requests never changes existing state. Request IDs and timestamps are generated on the server. No authentication or manual reassignment is included since the brief marks them out of scope.
- **One improvement with more time:** Add HTTP-level integration tests for `/api/agents`, `/api/requests`, and `/api/assign` alongside a lightweight audit log of assignment runs.

## Incomplete Items & Time Spent

- Authentication and authorization are not implemented (intended for local use).
- No pagination, search, or edit/delete actions for requests and agents.
- Automated tests cover assignment logic, Zod validation, and label helpers, but not HTTP route handlers end to end.
- **Time spent:** ~5 hours (setup, implementation, and assignment logic).
- No Generative AI was used as for the development of this project.
