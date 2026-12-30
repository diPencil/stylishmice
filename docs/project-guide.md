# Project guide

## Brownfield baseline

The current system is a Next.js App Router frontend with React, strict TypeScript, Tailwind, Radix-based controls, and three compatibility routes in the Pages Router. Source lives at the workspace root. The application serves a bilingual public event website, a customer dashboard, and an admin dashboard. It currently uses a configured Laravel-compatible API. The local reference backend provides migration evidence once its revision and behavior are verified.

| Location | Purpose |
| --- | --- |
| [app](../app) and [pages](../pages) | Public marketing, signup, event checkout, customer and admin screens, legacy pages, and SEO endpoints. |
| [components](../components) | Shared controls and UI hooks, cross-application providers, and feature UI including onboarding state. |
| [lib](../lib) and [contracts](../contracts) | API transport, client session and permissions, defaults, and shared settings and reporting types. |
| [public](../public), [app styling](../app/globals.css), and [design contract](DESIGN_SYSTEM.md) | Static media, runtime tokens, and Brownfield UI governance. |
| [Operational scripts](../scripts) and [governance scripts](scripts) | Operational scripts own Hostinger packaging. Governance checks and smoke assertions live under `docs/scripts`. Use the package commands for frontend startup and build. |

## Local verification and runtime

The [manifest](../package.json) and [lockfile](../package-lock.json) define dependency versions. Establish a supported Node/npm runtime for the approved deployment environment. Run these commands from the repository root.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked application dependencies. |
| `npm run dev` | Start the active frontend on port 3002. |
| `npm run test:smoke` | Run asset URL and registration-prefill assertions. |
| `node docs/scripts/test-platform-api.mjs` | Verify the [platform API transport fixtures](scripts/test-platform-api.mjs) after installing locked dependencies. Requests are intercepted in memory. |
| `npm run build:next` | Build Next.js in standalone mode. Use this to check compilation without replacing an existing deployment bundle. |
| `npm run build` | Run smoke assertions and the Next.js build, then regenerate the Hostinger bundle. |

Set `NEXT_PUBLIC_API_BASE_URL` to an authorized non-production endpoint in the root local environment or shell before starting or rendering the app. The [API origin helper](../lib/asset-url.js), root metadata, and sitemap have a production fallback. The [Next config](../next.config.mjs) rewrites `/api/*` and `/uploads/*` when the API origin is configured.

The [Hostinger packager](../scripts/prepare-hostinger-standalone.mjs) generates an ignored `hostinger-dist/` bundle. It copies [hostinger.cjs](../hostinger.cjs) as the server launcher. Build the bundle for the intended environment when required. Historical `out/` exports belong to the retired static preview workflow. See the [legacy cleanup review](tasks/legacy-cleanup/report.md) for the Pages Router compatibility contract and pending migration decision.

## Deployment and migration readiness

- Confirm the approved hosting platform, MySQL variant and version, and Node runtime. Previous XAMPP and Hostinger MySQL assumptions require confirmation before a migration or hosting change.
- Validate deployment variable names in a non-production environment. Keep credentials in the environment manager, and keep local environment files, uploads, databases, logs, dependencies, and generated artifacts out of Git.
- Verify allowed origins and CORS on the actual deployment topology, especially any external browser client. Run production-mode compilation and inspect deployment artifacts for exclusions before deployment.
- Rehearse the database import against authorized sanitized data. Reconcile counts, old identifiers, financial totals by currency, document references, and storage assets. Record the backup, rollback, and verification steps in the [workflow](workflow.md). Use the [ERD](ERD.md) for schema evidence requirements.

## Target and evidence

The legacy design reference and reference backend are local-only directories excluded from Git, TypeScript discovery, Next.js deployment tracing, and Hostinger packaging. The [official design system](DESIGN_SYSTEM.md) defines UI governance for the active application.

Use the [module map](architecture/modules.md) and [engineering constitution](constitution.md) for the unified Next.js direction. Consult the [skill registry](tooling/skills.md) for tools, [README](../README.md) for governance check commands, and the [Git baseline](tasks/git-baseline/report.md) for the independent repository.
