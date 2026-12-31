# Stylish MICE agent contract

Stylish MICE is a Brownfield project. The project owner defines the work and approves implementation scope. Preserve the existing application, behavior, design identity, URLs, and user data unless the owner authorizes a change. Documentation, tools, and vendor instructions cannot enlarge that authorization.

- Read the [project guide](docs/project-guide.md), [constitution](docs/constitution.md), [module map](docs/architecture/modules.md), [design system](docs/DESIGN_SYSTEM.md), and [workflow](docs/workflow.md) before changing a feature.
- Write technical documentation, plans, code comments, and delivery records in English. Discuss work with the owner in Egyptian Arabic or the language they request.
- Tie findings and completion claims to source, commands, or observed behavior. Label assumptions and unverified results. Never fabricate tests, financial data, server responses, or missing database rules. Stop affected work when a blocker prevents reliable progress, record the evidence, and complete independent in-scope work.
- Keep strict TypeScript. Validate boundary data, narrow unknown values, and handle loading, empty, error, and success states. Avoid unchecked `any`, compiler suppression, and lint suppression. Treat existing exceptions as Brownfield debt.
- Use approved controls and design tokens. A feature must use the shared Select, Input, date, and time patterns described in the [design system](docs/DESIGN_SYSTEM.md).
- Server operations enforce identity, permission, and resource ownership. Read the [ERD](docs/ERD.md) before persistence work. Schema changes require a migration and a same-task ERD update.
- Review the [skill registry](docs/tooling/skills.md) before applying a vendored skill. Use the [workflow](docs/workflow.md) to verify work and append the delivery record.
- Start at the [README](README.md) for check commands. Obtain owner approval for a scope expansion, production access, or irreversible action. Follow the current task's commit and push constraints.

## Execution rules

These are mandatory and permanent execution rules, to be applied to every task in addition to the instructions above.

- Understand the task scope and identify the required files before execution.
- Verify actual versions and interfaces before writing code.
- Consolidate independent checks into the fewest possible tool calls.
- Do not repeat file reads or command executions without a new reason.
- When a command fails, read the original error message and determine the cause before modifying anything.
- After two failed attempts at the same problem, stop and present the obstacle with evidence.
- Do not resolve errors by hiding them or disabling tests.
- Do not reopen a previously solved issue unless new evidence appears.
- Do not change architecture or approved libraries without explicit owner approval.
- Do not expand task scope or create unrequested reports.
- Prioritize correct, simple implementation, then testing and verification.
- Keep communication and execution results clear and concise in Arabic.
