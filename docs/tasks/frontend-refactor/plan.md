# Frontend organization and refactor plan

The owner approved a behavior-preserving Brownfield refactor. Preserve public URLs, redirects, layout boundaries, DOM and styles, React state, translations, and the existing `platformApi` module and wire contract. Use the [module map](../../architecture/modules.md), [constitution](../../constitution.md), [design system](../../DESIGN_SYSTEM.md), and [workflow](../../workflow.md). The legacy backend is outside the task.

1. Work directly in the current Stylish MICE workspace. Record route, browser, and API contract baselines in the task evidence using locked dependencies and loopback fixtures.
2. Consolidate identical hooks and organize client helpers. Split the API transport and domain operations while preserving the public interface.
3. Extract feature-owned admin detail screens, the content editor sections, document builders, customer portal views, and overview components. Keep their existing logic and React state boundaries.
4. Group route folders by purpose, preserve the route and redirect inventory, and review styles and assets for safe cleanup. Seek approval for changes to published asset URLs or other behavior.
5. Verify each phase against the baseline using builds, TypeScript, API and UI checks, and route comparisons. Record limitations and changed files in the delivery report.

## Workspace and repository

The temporary frontend copy created during preparation was recycled and its original path was verified absent. Work directly in the current workspace. Use verified Git commits and the [GitHub baseline](../git-baseline/report.md) as recovery checkpoints.
