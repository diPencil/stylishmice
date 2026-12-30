# Legacy artifact cleanup and routing review

See the [plan](plan.md), [project guide](../../project-guide.md), and [workflow](../../workflow.md).

## Root review

| Item | Evidence and disposition |
| --- | --- |
| Local reference backend | The root `old-backend/` directory is ignored and excluded from build and packaging. It remains a local read-only reference. |
| Historical design reference | The local `design-system/` directory contains one historical document and has no active frontend dependency. Kept it local under the existing preservation instruction. [The official design system](../../DESIGN_SYSTEM.md) governs future UI work. |
| Local Hostinger output | The old ignored bundle comprised 2,456 files and 75.66 MiB. Its build ID differed from the current Next.js build, and no running local Node process was found using the old Hostinger launcher or bundle. Recycled the generated directory. The [packager](../../../scripts/prepare-hostinger-standalone.mjs) can generate a current bundle for the intended environment. |
| Historical static output | The ignored export comprised 317 files and 11.77 MiB. The current build targets standalone Next.js. Recycled the export and removed its retired manual preview launcher. |
| Operations | Removed the old startup helper, which targeted a missing sibling Node backend and stopped processes on two ports. Keep frontend startup in the existing package commands. The [Hostinger launcher](../../../hostinger.cjs) remains an active dependency of the package command. |
| Editor | Retained the [VS Code setting](../../../.vscode/settings.json) for CSS at-rule lint diagnostics. It is an editor preference and is outside runtime deployment. |
| Library organization | The [platform API facade](../../../lib/platform-api.ts) and its domain modules are active. The facade preserves the established import and method contract. The [local package metadata](../../../lib/package.json) declares ES module format for JavaScript helpers used by Node smoke checks. Other active root helpers could later be grouped around access/session, localization, and site configuration. The API domain directory is already organized by responsibility. |

## Pages Router migration review

Three active compatibility entries remain under [pages](../../../pages).

| Entry | Observed behavior |
| --- | --- |
| [Privacy alias](../../../pages/privacy-policy.tsx) | HTTP 308 to `/privacy/` on GET, HEAD, and POST. Repeated query values were preserved and the framework normalized encoding in the redirect location. |
| [Terms alias](../../../pages/terms-and-conditions.tsx) | HTTP 308 to `/terms/` with the same query and method behavior. |
| [XML sitemap](../../../pages/sitemap.xml.tsx) | HTTP 200 XML with `Cache-Control: no-store, max-age=0`. Enabled legal URLs are included, a disabled privacy page was omitted, and an upstream failure restored the fallback legal URLs. HEAD returned the same headers with an empty body, and POST also returned XML. |

All three returned HTTP 400 for the OPTIONS probe. The legal aliases also returned JSON on the Pages Router data URLs. See the [recorded loopback requests](evidence/pages-contract.txt).

An App Router migration would need explicit parity for redirect status, encoded and repeated query values, trailing slashes, cache headers, method handling, sitemap XML, and any consumers of Pages Router data URLs. Next.js can return a different OPTIONS response from a Route Handler, and a streamed server redirect can use client-side metadata. See the [Next.js route handler](https://nextjs.org/docs/15/app/api-reference/file-conventions/route) and [permanent redirect](https://nextjs.org/docs/15/app/api-reference/functions/permanentRedirect) references. These routes stay in the Pages Router pending approval for any behavior or deployment contract change.

## Verification

- [Root inventory and cleanup](evidence/root-review.txt) confirms which generated and retained directories exist after recycling.
- The [packaging fixture](evidence/packaging.txt) verified regeneration of the expected standalone bundle shape, execution of its copied server launcher, and the launcher behavior with and without an explicit hostname.
- [Governance checks](evidence/governance.txt), the UI guard, and both the API and frontend smoke checks passed.
- [TypeScript](evidence/typecheck.txt) and the [standalone Next.js build](evidence/next-build.txt) exited successfully with local API and site URLs. The build emitted existing Recharts sizing warnings.
- The [route comparison](evidence/route-parity.txt) matched all 90 App Router entries, six Pages manifest entries, redirects, and rewrites against the previous verified baseline.
