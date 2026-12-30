# Entity relationship record

**Status: database schema unverified.** The [platform settings contracts](../contracts/platform-settings.ts), [reporting DTOs](../contracts/admin-overview.ts), and [API call sites](../lib/platform-api.ts) describe data exchanged by the frontend. Establish the authoritative DDL, migrations, constraints, and sanitized schema metadata from approved reference material before modeling persistence.

```mermaid
erDiagram
    %% Verified persistent entities and relationship declarations belong here.
    %% Schema evidence is pending. No entity or cardinality is asserted.
```

| Observed API concept | Example frontend fields or inputs | Verified database model, PK, FK, constraints |
| --- | --- | --- |
| Event and ticket offer | Event slug, `ticketTypeId`, `price_egp`, `price_usd` | Pending backend evidence |
| Registration and payment | `registration_number`, payment reference, payment status | Pending backend evidence |
| Identity and authorization | `role_code`, permission keys, user ID | Pending backend evidence |
| Attendance and documents | `qrToken`, event context, attendee ID, template key | Pending backend evidence |

Before a persistence task, obtain approved Laravel migrations or schema metadata and test fixtures. Record source revision or export provenance. Add model and field names, types, nullability, PK/FK relationships and cardinalities, uniqueness, indexes, deletion behavior, and constraints as verified. Update this document and the Mermaid diagram in the same task as any schema migration. Use the [constitution](constitution.md), [module map](architecture/modules.md), and [workflow](workflow.md) to document old-data and compatibility verification.
