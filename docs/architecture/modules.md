# Module boundaries

The approved target stack is Next.js App Router, Prisma, MySQL, and mobile-ready HTTP APIs. Future server modules follow the domain boundaries below. The existing frontend remains rooted in `app/` and `components/` and uses the Laravel-facing client in `lib/`.

| Domain | Current entry points | Future owner and public boundary |
| --- | --- | --- |
| Identity and access | `app/login`, account flows, `lib/auth-session.ts`, `lib/admin-permissions.ts`, admin users | `modules/identity` public server services for sessions, account lifecycle, permissions, and scoped actor identity |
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

## Frontend component placement

| Area | Placement |
| --- | --- |
| Shared UI | [components/ui](../../components/ui) groups controls into `actions`, `display`, `feedback`, `forms`, `hooks`, `layout`, `navigation`, and `overlays`. Import the individual module from its category. Place new registry-generated components in the appropriate category and update their imports as part of the same change. |
| Admin | [components/admin](../../components/admin) groups attendance, documents, engagement, events and tickets, registrations, reporting, settings, users, and profile by feature. The shell lives in `layout`, cross-feature detail views in `details`, and admin-only controls in `shared`. |
| Public website | [components/public](../../components/public) owns marketing pages and public building blocks. Use `layout` for the site navigation and footer, `home` for homepage sections and their animation data, and `booking` for the event brief form and result. |
| Providers and existing feature UI | Shared React providers live in [components/providers](../../components/providers). Keep account fields, auth, certificates, doctor registration, event cards, onboarding, and the customer portal in their respective feature folders. |
| Analytics and visual effects | [components/analytics](../../components/analytics) owns the legacy analytics shell and widgets. Share decorative animation components through [components/effects](../../components/effects). |

Keep the root of `components/`, `components/ui/`, and `components/admin/` for feature or category folders. The [design system](../DESIGN_SYSTEM.md) defines the shared control contract.
