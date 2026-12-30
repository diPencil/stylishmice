# Module boundaries

The approved target stack is Next.js App Router, Prisma, MySQL, and mobile-ready HTTP APIs. Future server modules follow the domain boundaries below. The existing frontend remains rooted in `app/` and `components/` and uses the Laravel-facing client in `lib/`.

| Domain | Current entry points | Future owner and public boundary |
| --- | --- | --- |
| Identity and access | `app/login`, account flows, `lib/identity/auth-session.ts`, `lib/identity/admin-permissions.ts`, admin users | `modules/identity` public server services for sessions, account lifecycle, permissions, and scoped actor identity |
| Events and pricing | `app/events`, event lists, admin events and tickets | `modules/events` for publication, event reads, catalogs, and ticket offers |
| Registration and payments | Public checkout, `app/register`, admin registrations and orders | `modules/registration` for checkout, manual entry, payment evidence and review, and order transitions |
| Attendance | Admin attendees and check-in, customer ticket QR | `modules/attendance` for tickets, QR access, check-in, and attendance history |
| Documents and delivery | Certificate and event-card feature UI, print and PDF helpers | `modules/documents` for templates, issuance, artifact access, and delivery requests |
| Customer and engagement | `app/dashboard`, reviews, notifications, contact and briefs | `modules/customer` for account-facing read models and `modules/engagement` for reviews, notifications, and inquiries |
| Settings and assets | Theme, currency, site-content, email settings, upload utilities | `modules/platform` for public content queries and authorized settings/media operations |
| Reporting | Admin overview and reporting pages | `modules/reporting` for authorized aggregations and reporting DTOs |

## Dependency rules

- Keep web pages in `app/`. Place future versioned route handlers under `app/api/v1/`. A handler and a Server Component can call the same server use case.
- Put cross-platform DTOs and runtime schemas in `contracts/`. Keep them free of DOM, React Native, Prisma, and secret dependencies. Web and Expo consume versioned HTTP contracts. Keep legacy DTO adaptation at the API boundary while compatibility is required.
- Each `modules/<domain>/` declares a public server entry point. Cross-module imports use that entry point or a shared contract. Private repositories, service internals, and request handlers stay private. Use server-only boundaries for persistence and operations that consume secrets.
- Put shared database and infrastructure adapters in `server/`, and future schema and migrations under `prisma/`. Domain services own orchestration. New components reuse the existing design controls.
- Document interface changes and verified state transitions with the [constitution](../constitution.md), [ERD](../ERD.md), [design system](../DESIGN_SYSTEM.md), and [workflow](../workflow.md). [Project guide](../project-guide.md) describes the current API transport.

The current frontend imports the stable [platform API facade](../../lib/platform-api.ts). Domain request definitions live behind it, and one [transport](../../lib/platform-api/transport.ts) owns the legacy JSON envelopes, authentication headers, upload handling, and public cache.

## Frontend library placement

| Area | Placement |
| --- | --- |
| Identity | [lib/identity](../../lib/identity) owns browser session and client permission helpers. |
| Localization | [lib/i18n](../../lib/i18n) owns public and admin translations and localized event labels. |
| Platform settings | [lib/platform](../../lib/platform) owns runtime theme and currency helpers and shared public content defaults. |

## Frontend component placement

| Area | Placement |
| --- | --- |
| Shared UI | [components/ui](../../components/ui) groups controls into `actions`, `display`, `feedback`, `forms`, `hooks`, `layout`, `navigation`, and `overlays`. Import the individual module from its category. Place new registry-generated components in the appropriate category and update their imports as part of the same change. |
| Admin | [components/admin](../../components/admin) groups attendance, documents, engagement, events and tickets, registrations, reporting, settings, users, and profile by feature. The shell lives in `layout`, individual detail screens and their primitives in `details`, and admin-only controls in `shared`. The [overview](../../components/admin/overview) owns aggregation and dashboard presentation. The [site content editor](../../components/admin/settings/site-content) owns settings normalization, shared draft state, and section presentation. |
| Public website | [components/public](../../components/public) owns marketing pages and public building blocks. Use `layout` for the site navigation and footer, `home` for homepage sections and their animation data, and `booking` for the event brief form and result. |
| Providers and existing feature UI | Shared React providers, including language and direction, live in [components/providers](../../components/providers). Keep account fields, auth, certificates, doctor registration, event cards, onboarding, and the [customer portal](../../components/portal/customer) in their respective feature folders. The customer shell owns session and navigation state, and the feature screens own their own data and interactions. |
| Analytics and visual effects | [components/analytics](../../components/analytics) owns the legacy analytics shell and widgets. Share decorative animation components through [components/effects](../../components/effects). |

Keep the root of `components/`, `components/ui/`, and `components/admin/` for feature or category folders. The [design system](../DESIGN_SYSTEM.md) defines the shared control contract.

Reuse the canonical [UI hooks](../../components/ui/hooks) for shared viewport and toast state. Keep UI-only types next to their components and third-party shims with the features that use them. The [contracts directory](../../contracts) owns pure shared settings and reporting types.

## Workflow parity requirements

Use this checklist to verify the future migration against approved product rules and reference data. The frontend may expose controls for a workflow whose current backend behavior still requires confirmation.

| Domain | Parity checks |
| --- | --- |
| Identity and access | Verify permissions per action and assigned event for admins, organizers, employees, and operational staff. Check doctor/customer ownership and determine whether kiosk access is a separate role or a permission. Preserve Chairman and Speaker where the approved role matrix requires them. |
| Events and pricing | Verify event CRUD and status changes, venue and map data, media, registration windows, ticket and price periods, and per-event certificate templates. Confirm the country/nationality rule behind existing EGP/USD displays and preserve the booked amount and currency. |
| Registration and payments | Cover public and back-office registration, transfer instructions, proof submission, payment and registration review, and the conditions for ticket issuance. Confirm whether bank transfer is the only supported method for the target release. |
| Attendance and documents | Verify QR generation, check-in, duplicate/revoked scans, and download/print paths. Confirm kiosk lookup and printing scope. Preserve template fields for attendee name, event, date, and document number, along with issuance, export, and email resend where supported. |
| Reporting | Reconcile registrations, payment status, revenue by currency, attendance, ticket performance, nationality, specialty, and certificate delivery. Use the established report definitions when verified. |
