# Frontend refactoring delivery

See the [approved plan](plan.md), the [module map](../../architecture/modules.md), and the [workflow](../../workflow.md).

## Phase 1. Platform API boundaries

The [existing API facade](../../../lib/platform-api.ts) now assembles ordered domain request groups. The [shared transport](../../../lib/platform-api/transport.ts) still owns request headers, error handling, both response envelopes, upload handling, and the public cache.

- [Method parity](evidence/api-parity.txt) verified all 139 original method definitions and their public key order against Git.
- [Request fixtures](evidence/api-fixture.txt) passed for browser origin, authorization, envelope handling, settings cache invalidation, form upload, 204 responses, and API errors.
- [TypeScript](evidence/api-typecheck.txt), [route parity](evidence/api-routes.txt), and the [Next.js build](evidence/api-build.txt) passed using a loopback API override. Existing chart dimension warnings were observed during static generation.

## Phase 2. Screen responsibilities

| Area | Changes |
| --- | --- |
| Website settings | The [panel](../../../components/admin/settings/site-content-settings-panel.tsx) owns the layout and save action. One [editor hook](../../../components/admin/settings/site-content/use-site-content-editor.ts) owns the draft, lifecycle, and action callbacks. Grouped tab bodies render homepage, about, contact, event lists, and legal/navigation settings. |
| Admin details | The [existing entry module](../../../components/admin/details/live-detail-pages.tsx) keeps its exports and certificate print stylesheet. Event, registration, attendee, asset, and review views are independently readable and use the same detail primitives. |
| Customer portal | The [portal shell](../../../components/portal/user-portal.tsx) retains session handling, routing, and active view composition. Overview, notifications, records, and account views now have clear ownership. |
| Admin overview | The [route](../../../app/admin/page.tsx) delegates to the [overview component](../../../components/admin/overview/admin-overview.tsx). Aggregation and dashboard cards live separately. Removed the previous page-wide TypeScript suppression and typed the card data and permission-filtered rows. |
| Certificate administration | Separated the [certificate builder](../../../components/admin/documents/certificate-builder.tsx) from the delivery manager and gave shared record mappings a single owner. Kept the existing screen exports. |

[Source parity](evidence/ui-source-parity.txt) compared the relocated declarations against Git and matched all nine website-settings tab bodies and all 62 editor state, effect, and callback declarations. Admin overview comparison accounts for equivalent false-only filtering and type annotations. The raw-control baseline records the same avatar input under its new owner. [TypeScript](evidence/ui-typecheck.txt), [route parity](evidence/ui-routes.txt), and the [Next.js build](evidence/ui-build.txt) passed.

The [Chrome fixture checks](evidence/ui-browser.txt) exercised the account alias, admin overview and attendee detail, retained content draft and save request, access denial for a restricted employee, and the customer registration screen in Arabic RTL. The admin fixture ran in English LTR. No uncaught browser exceptions were observed on these paths.

## Remaining review

- The event manager combines event state, ticket periods, editing, and a table. Its normalizers and table are candidates for a dedicated phase with event and pricing fixtures.
- The users manager combines account mutations and role/permission administration. A later split should verify permission editing, impersonation, and error states with role-specific data.
- The admin shell combines navigation, permission checks, stored profiles, and theme synchronization. Changing those boundaries warrants direct shell and session tests.
- The large admin translation file is a dictionary, and much of the site content defaults file is configuration data. The homepage fields and certificate builder remain sizeable because they each own a substantial workflow or form. Further splitting by line count would add cross-file dependencies.
- Existing chart dimension warnings and loose payload types remain. Verification uses a loopback API fixture and does not establish production backend behavior or exhaustive end-to-end coverage.
