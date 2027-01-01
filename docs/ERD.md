# Entity relationship record

```mermaid
erDiagram
    User ||--o{ Session : "authenticates"
    User ||--o{ Order : "places"
    User ||--o{ Registration : "creates"
    User ||--o{ AuditLog : "generates"
    Role ||--o{ User : "assigned to"
    Venue ||--o{ Event : "hosts"
    Event ||--o{ Registration : "has"
    Registration ||--|| Order : "links to"
```

| Observed API concept | Example frontend fields or inputs | Verified database model, PK, FK, constraints |
| --- | --- | --- |
| Authentication session | `tokenHash`, `expiresAt`, `revokedAt` | Session: id (BigInt PK), userId (BigInt NOT NULL FK→User), tokenHash (String UNIQUE), ipAddress, userAgent, expiresAt (DateTime NOT NULL), revokedAt, lastActivity |
| User identity | `email`, `passwordHash`, `roleId` | User: id (BigInt PK), roleId (BigInt FK→Role), email (String UNIQUE), passwordHash (String), password (legacy plaintext, NOT used for auth), status, name, phone, etc. |
| Role-based access | `role_code`, permission keys | Role: id (BigInt PK), code (String UNIQUE), name, nameEn, nameAr, etc. |
| Event and ticket offer | Event slug, `ticketTypeId`, `price_egp`, `price_usd` | Pending backend evidence |
| Registration and payment | `registration_number`, payment reference, payment status | Pending backend evidence |
| Attendance and documents | `qrToken`, event context, attendee ID, template key | Pending backend evidence |

**Session Security Model:**
- Sessions are linked to users via `userId` NOT NULL foreign key (CASCADE delete)
- `tokenHash` stores SHA-256 hash of session token (64 chars), UNIQUE constraint enforced
- `expiresAt` is NOT NULL with default, must be checked before session validation
- `revokedAt` is nullable, set when session is explicitly revoked
- No `payload` column (sensitive data not stored)
- Session authentication requires valid tokenHash, user association, non-expired, and non-revoked status