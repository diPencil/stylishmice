# Frontend boundary consolidation plan

The owner approved consolidating scripts, types, styles, contexts, and hooks without changing the current frontend. The recovery checkpoint is the published Git baseline. Work directly in the repository and keep application routes, layouts, UI, translations, and operating commands working.

1. Verify the current Git boundary, inspect import references, and identify canonical implementations.
2. Move smoke verification into governance tooling. Keep startup, static export serving, and Hostinger packaging in application operations.
3. Place the shared provider, feature-only context, and UI hooks with their owners. Rehome pure contracts and colocate chart types and dependency shims.
4. Remove the unreferenced template stylesheet while retaining the runtime stylesheet. Update imports, CLI configuration, build commands, and governance links.
5. Run byte and route parity, TypeScript, smoke, governance, and build checks with a loopback API override. Record evidence, review the index, and push the verified commit.

See the [module map](../../architecture/modules.md), [design system](../../DESIGN_SYSTEM.md), and [workflow](../../workflow.md).
