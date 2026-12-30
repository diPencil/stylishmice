# Stylish MICE

Stylish MICE is an existing bilingual Next.js frontend for event registration, attendee services, and administration. The application is rooted here. The approved target is a unified Next.js application with Prisma, MySQL, and versioned HTTP contracts for future Expo clients.

Read [AGENTS.md](AGENTS.md) and the [engineering constitution](docs/constitution.md) before making changes. Use the [project guide](docs/project-guide.md) for setup and deployment, the [module map](docs/architecture/modules.md) for architecture and feature boundaries, and the [workflow](docs/workflow.md) for risk and delivery records.

## Governance checks

Run with Node.js and Git installed. These commands use Node's built-in modules and require no application dependencies.

```sh
node docs/scripts/verify-project.mjs
node docs/scripts/check-ui-controls.mjs
npm run test:smoke
```

The [verification scripts](docs/scripts) are part of engineering governance. The verifier checks internal links, pinned skills, and the independent Git boundary.
