# Frontend organization and refactor plan

The owner approved a behavior-preserving Brownfield refactor. Preserve public URLs, redirects, layout boundaries, DOM and styles, React state, translations, and the existing `platformApi` module and wire contract. Use the [module map](../../architecture/modules.md), [constitution](../../constitution.md), [design system](../../DESIGN_SYSTEM.md), and [workflow](../../workflow.md). The legacy backend is outside the task.

1. Work directly in the current Stylish MICE workspace. Record route, browser, and API contract baselines in the task evidence using locked dependencies and loopback fixtures.
2. Split the client transport and domain operations while preserving `platformApi` and the existing endpoint functions. Verify request behavior using local fixtures and compare the full public method inventory.
3. Extract feature-owned admin detail screens, content editor sections, customer portal views, and overview components. Preserve the original route entry points, UI markup, and React state ownership. Review remaining oversized frontend files and record candidates that warrant a separate change.
4. Verify each phase using TypeScript, an application build against loopback settings, targeted regression and UI checks, and comparison with the existing route inventory. Publish verified Git checkpoints to the approved repository.

## Workspace and repository

The temporary frontend copy created during preparation was recycled and its original path was verified absent. Work directly in the current workspace. Use verified Git commits and the [GitHub baseline](../git-baseline/report.md) as recovery checkpoints.

Shared frontend boundaries and documentation were consolidated in the [previous delivery](../frontend-boundaries/report.md).
