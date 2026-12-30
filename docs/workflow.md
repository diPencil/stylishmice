# Evidence-driven workflow

Apply the [agent contract](../AGENTS.md), [constitution](constitution.md), [module map](architecture/modules.md), [design system](DESIGN_SYSTEM.md), and [ERD](ERD.md). Start from the [project guide](project-guide.md) and record the skills used from the [registry](tooling/skills.md).

## Six stages

| Stage | Required record |
| --- | --- |
| 1. Define outcome | Record the owner's scope, measurable acceptance criteria, affected workflows, exclusions, and open decisions. Review the existing implementation. |
| 2. Context snapshot | Record the Git root and relevant status before editing. Identify existing changes and preserve them. Record baseline tests, applicable contracts, and evidence gaps. |
| 3. Incremental implementation | Work in small reviewable slices. Keep compatibility across old data and public entry points. Where a missing rule blocks a slice, record the gap and advance independent authorized work. |
| 4. Verification and proof | Run the governance checks and applicable tests, lint, type check, build, and workflow checks in an approved environment. Record real commands, exit codes, and outputs. Explain checks skipped by scope or dependency. |
| 5. QA checklist | Verify input validation, permissions and ownership, retries and failure states, old data, localization, RTL/LTR, responsive layout, accessibility, and relevant browser or device paths. Mark each item pass, fail, blocked, or not applicable with evidence. |
| 6. Delivery record | Append to the delivery log below with changed files, commands, results, and blockers. For complex work, link a task folder with its plan, final report, and evidence. |

For complex changes, create `docs/tasks/<task-name>/plan.md`, `report.md`, and an `evidence/` directory. Evidence may include command output, sanitized fixtures, screenshots, and observed responses. Keep tokens, credentials, customer data, and private URLs out of artifacts. A successful local check only establishes the behavior it exercised.

Work in the current project and use verified commits and GitHub history for recovery checkpoints. Keep runtime verification isolated from production and keep test artifacts outside deployed application content.

## Risk register

These findings come from the pre-governance frontend audit. Each remains open. Severity reflects the observed frontend exposure or migration impact and does not assert a deployed vulnerability.

| ID | Severity | Finding and source | Resolution or evidence needed |
| --- | --- | --- | --- |
| R-01 | High | [API origin](../lib/asset-url.js), [metadata](../app/layout.tsx), and [sitemap](../pages/sitemap.xml.tsx) can fall back to production. [Rewrites](../next.config.mjs) overlap the future API namespace. | Require an explicit non-production environment for verification and decide legacy versus new API routing. |
| R-02 | High | [Browser session](../lib/identity/auth-session.ts), [API auth headers](../lib/platform-api.ts), and [impersonation launch](../components/admin/users/users-manager.tsx) use different token sources. Primary tokens use browser storage, and impersonation uses a query parameter. No client revocation call was observed. | Define revocation and one authoritative actor context, then verify role-scoped impersonation and logout. |
| R-03 | High | [Client route permissions](../lib/identity/admin-permissions.ts) default-allow unmatched rules, and [legacy role dashboard](../components/portal/role-dashboard.tsx) calls identity and proof APIs. Backend policies are absent. | Verify server-side role, scope, ownership, lookup, and bootstrap rules against Laravel or approved contracts. |
| R-04 | High | [Checkout](../app/events/%5Bslug%5D/register/page.tsx) generates a new idempotency key for each submission attempt. | Verify deduplication and reservation behavior for retries and concurrent requests. |
| R-05 | Medium | [Confirmation](../app/registration/confirmation/%5Breference%5D/page.tsx) strips the token after lookup and uses tab-local bank details. Checkout lacks a visible missing-reference error branch. | Specify guest recovery, refresh behavior, and response validation. |
| R-06 | Medium | [Currency helper](../lib/platform/currency-settings.ts), [manual registration](../app/admin/registrations/create/page.tsx), and [legacy registration](../components/doctor/doctor-registration-flow.tsx) expose differing pricing and proof assumptions. The customer portal lacks a visible follow-up proof action. | Agree on country/nationality policy, money precision, proof channel, and state transitions. |
| R-07 | Medium | [Uploads](../components/admin/shared/image-url-dropzone.tsx) use browser MIME checks and allow data URLs. [Email settings](../components/admin/settings/email-settings-panel.tsx) expose connection tests. | Recover storage, input and outbound controls, limits, secret handling, and asset visibility requirements. |
| R-08 | Medium | [Admin overview](../app/admin/page.tsx) aggregates bounded lists and can render empty results after API errors. | Define authoritative scoped aggregates and explicit unavailable states. |
| R-09 | Medium | [Analytics](../app/analytics/page.tsx) includes fixtures, [onboarding](../app/onboarding/page.tsx) has camera credential copy, and [portfolio](../app/portfolio/page.tsx) uses bundled access codes. | Decide which old routes are retained, redirected, replaced, or retired. Protect materials that require real access control. |
| R-10 | Medium | [API parsing](../lib/platform-api.ts) uses unchecked response shapes and inconsistent envelopes. Form validation varies. Current [smoke assertions](scripts/test-asset-url.mjs) cover helper behavior only. | Capture API examples and introduce runtime validation and workflow tests when authorized. |
| R-11 | Low | [Language state](../components/providers/language-provider.tsx) and [styles](../app/globals.css) use mixed translation and timing patterns. Legacy routes, imagery, animation, fonts, and browser PDF rendering need responsive and performance verification. | Verify both locales, accessibility and print output, and establish measured performance baselines. |
| R-12 | Medium | [Deployment and setup](project-guide.md) describe divergent layouts. The [Git baseline](tasks/git-baseline/report.md) established an independent repository. The local legacy backend is a reference, and its schema and data have not been verified for migration. | Confirm authorized source-of-truth inputs before migration. |

## Delivery log

### Governance foundation

Added the agent contract, README, constitution, project guide, module map, design and database contracts, workflow, skill vendor registry and lock, verification scripts, and task evidence. Ran the checks and application preservation comparison in the [task report](tasks/governance-foundation/report.md). The independent Git boundary remains blocked and the database schema remains unverified.

### Component organization

Grouped the component root, shared UI primitives, and admin feature components. Updated local imports and the raw UI control baseline paths. See the [task report](tasks/component-organization/report.md) for verification, the relocation map, and remaining limitations.

### Independent Git baseline

Initialized Git inside Stylish MICE, added the owner-provided origin, and verified parent HEAD and index preservation. Added exclusions for the local reference backend, secrets, dependencies, generated artifacts, and backups. See the [baseline report](tasks/git-baseline/report.md).

### Frontend boundaries and documentation consolidation

Placed shared and feature code with its owners and moved smoke verification under engineering governance. Consolidated setup, architecture, migration checks, and deployment guidance into their governing documents. See the [delivery report](tasks/frontend-boundaries/report.md).

### Frontend domain refactor

Separated API domains from transport and separated the larger admin and customer screens by responsibility. Verified the compatibility facade, permissions, and route parity using the [frontend refactoring delivery](tasks/frontend-refactor/report.md).

### Legacy artifact cleanup

Retired the stale local export, deployment artifact, and two obsolete launchers. Kept the supported Hostinger packaging inputs and recorded the existing compatibility route behavior in the [root and routing review](tasks/legacy-cleanup/report.md).

### Frontend library organization

Moved ten modules into the identity, localization, and platform settings folders described in the [module map](architecture/modules.md#frontend-library-placement). Compared application source against the previous commit and confirmed that the 59 changed source files differ only in import or re-export paths, accounting for file relocation. The API facade, domain modules, and ESM package metadata match the previous commit.

Used the pinned code-simplification skill for the relocation. The governance and UI controls checks, platform API fixture, and frontend smoke assertions passed. The standalone Next.js build succeeded with loopback URLs and retained the existing Recharts sizing warnings. The independent TypeScript check passed after the build regenerated route types. All 90 App Router entries, six Pages manifest entries, redirects, and rewrites match the [verified route baseline](tasks/frontend-refactor/evidence/route-baseline.json).

An isolated Edge desktop session at 1440 px rendered the English LTR homepage, switched to Arabic RTL using the language control, and retained Arabic RTL on the login form. Loopback HTTP probes verified the privacy alias's 308 redirect with its query value and the XML sitemap response. This check used an unavailable-API fixture and did not exercise authenticated workflows.
