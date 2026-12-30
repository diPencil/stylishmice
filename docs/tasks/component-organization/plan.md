# Component organization plan

## Scope and baseline

Organize the three component locations identified by the owner: the root of `components/`, `components/ui/`, and `components/admin/`. The project is Brownfield. Git resolves to the parent repository and currently reports the project as untracked. Preserve routes, component implementations, exports, styles, state, and existing assets.

## Steps and acceptance

1. Inventory current imports and component placement. Preserve a source snapshot for comparison.
2. Move root components by ownership, UI primitives by interaction, and admin components by domain. Update references in each slice.
3. Compare local import graphs and file content against the baseline. Require all local references to resolve, no source removals, and path-only changes.
4. Run the existing smoke test and governance checks. Run the TypeScript check in an isolated copy with locked dependencies if available. Record the observed Git boundary verdict.
5. Update the [component placement contract](../../architecture/modules.md), [workflow](../../workflow.md), and [delivery report](report.md).
