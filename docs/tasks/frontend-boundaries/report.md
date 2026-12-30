# Frontend boundary consolidation delivery

The [plan](plan.md) covers the scope and acceptance checks. The application stayed in its current Git workspace, with the published baseline as the recovery checkpoint.

| Area | Result |
| --- | --- |
| Scripts | Moved the existing asset and registration-prefill smoke assertions into [governance scripts](../../scripts/test-asset-url.mjs). The package exposes `npm run test:smoke` and still runs those assertions before building the deployment bundle. [Application scripts](../../../scripts) retain the operational commands. |
| Providers and hooks | The [language provider](../../../components/providers/language-provider.tsx) owns shared locale state. The [onboarding context](../../../components/onboarding/onboarding-context.tsx) lives with the feature. [UI hooks](../../../components/ui/hooks) are the canonical source for the byte-identical viewport and toast implementations. Registry configuration points to that source. |
| Types | Shared [settings](../../../contracts/platform-settings.ts) and [reporting](../../../contracts/admin-overview.ts) shapes have explicit contract owners. The chart owns its chart-only type. Third-party declaration shims are colocated with onboarding and visual effects. |
| Styles | The root layout and registry still load [app/globals.css](../../../app/globals.css). Removed the unreferenced template stylesheet under the former root styles directory. Existing design rules and UI components were preserved. |
| Documentation | [Project setup and deployment](../../project-guide.md), [architecture and workflow parity](../../architecture/modules.md), [data modeling](../../ERD.md), and [design governance](../../DESIGN_SYSTEM.md) are the authoritative sources. Retired the duplicated root setup/overview and the superseded Laravel blueprint and technical annex. Older technology assumptions were removed or retained as explicit items to verify before migration. |

The [workflow](../../workflow.md) records this delivery and retains the relevant migration risks.

## Verification

- [Source and route parity](evidence/source-parity.txt) checked 313 prior source and asset paths and all 90 App Router mappings. The runtime stylesheet, App and Pages Router paths, layouts, redirects, rewrites, and application-operation scripts retained their behavior.
- [TypeScript](evidence/typecheck.txt) and the [Next.js build](evidence/next-build.txt) passed with API access pinned to loopback. Next.js generated 79 of 79 static pages and emitted the chart dimension warnings already recorded in the baseline.
- [Chrome loopback smoke](evidence/browser-smoke.txt) verified the account and privacy redirects, Arabic RTL, the English LTR language switch and reload persistence, and the unauthenticated dashboard login redirect.
- The governance verifier, UI guard, and packaged smoke command passed. The [project guide](../../project-guide.md) is the setup and deployment authority, and the [module map](../../architecture/modules.md) holds compatibility and workflow checks to confirm during migration.
