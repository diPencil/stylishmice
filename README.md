# Stylish MICE

Stylish MICE is an existing bilingual Next.js frontend for event registration, attendee services, and administration. The application is rooted here. The approved target is a unified Next.js application with Prisma, MySQL, and versioned HTTP contracts for future Expo clients.

Read [AGENTS.md](AGENTS.md) and the [engineering constitution](docs/constitution.md) before making changes. The [project guide](docs/project-guide.md) covers local run prerequisites, API dependencies, and deployment. The [workflow](docs/workflow.md) contains the risk and delivery registers.

## Governance checks

Run with Node.js and Git installed. These commands use Node's built-in modules and require no application dependencies.

```sh
node docs/scripts/verify-project.mjs
node docs/scripts/check-ui-controls.mjs
```

The verifier checks local governance and the independent Git boundary. The [bootstrap report](docs/tasks/governance-foundation/report.md) records the current boundary result and check evidence.

## Frontend

The package manifest and lockfile define the frontend dependencies. Once a supported Node runtime and an authorized non-production API are available, run `npm ci` and then `npm run dev` from this directory. The configured dev port is `3002`. Set `NEXT_PUBLIC_API_BASE_URL` to the approved local or test API before starting the frontend. See the [project guide](docs/project-guide.md) for the existing production fallback and build commands.
