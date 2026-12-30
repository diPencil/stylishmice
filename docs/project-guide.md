# Project guide

## Brownfield baseline

The current system is a Next.js App Router frontend with React, strict TypeScript, Tailwind, Radix-based controls, and some Pages Router entries. Source lives at the workspace root. The historical [overview](../PROJECT_OVERVIEW.md) and [setup notes](../SETUP.md) describe the former Laravel layout. The local `frontend/` directory is empty and the Laravel backend is absent. Existing generated `out/` and `hostinger-dist/` artifacts do not establish source or deployment status.

| Location | Purpose |
| --- | --- |
| [app](../app) and [pages](../pages) | Public marketing, signup, event checkout, customer and admin screens, legacy pages, and SEO endpoints. |
| [components](../components) and [contexts](../contexts) | Shared controls, feature UI, session-facing composition, language, and onboarding. |
| [lib](../lib), [types](../types), and [hooks](../hooks) | API transport, client session and permissions, typed settings, defaults, and UI helpers. |
| [public](../public), [app styling](../app/globals.css), and [design contract](DESIGN_SYSTEM.md) | Static media, runtime tokens, and Brownfield UI governance. |

## Local verification and runtime

The [manifest](../package.json) and [lockfile](../package-lock.json) define dependency versions. Establish a supported Node/npm runtime for the approved deployment environment. From the source root, `npm ci` installs the locked dependencies, `npm run dev` starts port 3002, and `npm run build:next` builds Next.js. `npm run build` also runs the existing smoke assertions and regenerates the Hostinger bundle. The local startup script still targets the old Node backend layout and needs a separate migration decision.

Set `NEXT_PUBLIC_API_BASE_URL` to an authorized non-production endpoint before starting or rendering the app. The current [API origin helper](../lib/asset-url.js), root metadata, and sitemap have a production fallback. The [Next config](../next.config.mjs) rewrites `/api/*` and `/uploads/*` when the API origin is configured. No public environment variable should contain a secret. Deployment remains subject to owner approval and the [workflow](workflow.md).

## Target and evidence

The legacy design reference and reference backend are local-only directories excluded from Git, TypeScript discovery, Next.js deployment tracing, and Hostinger packaging. The [official design system](DESIGN_SYSTEM.md) defines UI governance for the active application.

Use the [module map](architecture/modules.md) and [engineering constitution](constitution.md) for the unified Next.js direction. Consult the [ERD](ERD.md) for data evidence and the [skill registry](tooling/skills.md) for tools. See [README](../README.md) for governance check commands and the [Git evidence](tasks/governance-foundation/evidence/git-boundary.txt) for the observed repository root.
