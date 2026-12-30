# Engineering constitution

Apply this constitution through the [agent contract](../AGENTS.md) and [evidence workflow](workflow.md). The [module map](architecture/modules.md) defines current and target placement.

## Layer responsibilities

| Layer | Owns |
| --- | --- |
| Pages and layouts | Routing, composition, metadata, access-aware rendering, and the presentation of loading, empty, error, and success states. |
| Reusable UI | Accessible controls, styling, localization, display formatting, and browser interaction. Follow the [design system](DESIGN_SYSTEM.md). |
| Client services and contracts | Serialization, request transport, DTOs, and consistent HTTP errors and pagination. Keep contracts shareable with a future Expo client. |
| HTTP and server entry points | Parse and validate input, establish caller identity, authorize scope, set status and cache policy, and delegate to a domain service. |
| Domain services | Use cases, feature invariants, authorized state transitions, and transaction boundaries. |
| Persistence and external adapters | Prisma queries, migrations, storage, mail, and delivery integrations. Database access and secrets stay server-side. |

## Security and data integrity

- Validate identity, permission, and resource ownership server-side on every protected operation. Derive the actor from the verified session. Client navigation checks serve the UI.
- Validate input at trust boundaries, including uploads and external callbacks. Use parameterized SQL where raw SQL is necessary. Prevent secret and token exposure through browser data, URLs, logs, errors, and evidence.
- Make multi-record mutations atomic. Scope idempotency to the original intent and enforce uniqueness in persistence where required. Define retry and partial-failure behavior for external side effects.
- Preserve historical records and existing clients during migrations. Obtain verified source evidence for rules, constraints, and data shape. Update the [ERD](ERD.md) in the same task as a schema migration and record verification and recovery evidence.
- Keep new code strictly typed and test through its intended entry point. Design compatibility changes around existing routes, legacy data, and state transitions.
