# Frontend refactoring delivery

See the [approved plan](plan.md), the [module map](../../architecture/modules.md), and the [workflow](../../workflow.md).

## Phase 1. Platform API boundaries

The [existing API facade](../../../lib/platform-api.ts) now assembles ordered domain request groups. The [shared transport](../../../lib/platform-api/transport.ts) still owns request headers, error handling, both response envelopes, upload handling, and the public cache.

- [Method parity](evidence/api-parity.txt) verified all 139 original method definitions and their public key order against Git.
- [Request fixtures](evidence/api-fixture.txt) passed for browser origin, authorization, envelope handling, settings cache invalidation, form upload, 204 responses, and API errors.
- [TypeScript](evidence/api-typecheck.txt), [route parity](evidence/api-routes.txt), and the [Next.js build](evidence/api-build.txt) passed using a loopback API override. Existing chart dimension warnings were observed during static generation.
