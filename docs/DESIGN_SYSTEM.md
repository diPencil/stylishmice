# Stylish MICE design system

This document is the official design governance contract for Stylish MICE. Preserve the current visual identity and interaction patterns. Use the [runtime stylesheet](../app/globals.css), [platform theme settings](../lib/platform/platform-theme.ts), and [shared UI primitives](../components/ui) as the evidence for current tokens and controls.

| Token area | Brownfield source and usage |
| --- | --- |
| Color | Use semantic CSS variables for background, foreground, primary, secondary, accent, destructive, border, and ring. Platform defaults are orange `#EA580C`, slate `#0F172A`, and blue `#2563EB`. Preserve runtime theme overrides and both white and black CSS palettes. |
| Typography | Platform defaults are Rubik for English and Cairo for Arabic. Use the platform font stack and existing heading/body scale. Keep numerals, IDs, and email addresses legible in RTL. |
| Spacing and density | Use Tailwind spacing and the conventions of neighboring shared components. Preserve responsive gutters and the configured platform density. |
| Border radius | Use `--radius` and shared variants. The theme default is 12 px and can be overridden by platform settings. |
| Shadows | Reuse the shared components' elevation and application shadow utilities for cards, overlays, and interaction states. Avoid one-off depth treatments. |

## Form controls contract

Use shared Input, Textarea, Label, Select, Checkbox, Radio Group, Switch, Calendar, and Popover as appropriate. Build date and time patterns from approved shared primitives if a suitable composed control is missing. Native inputs can be encapsulated inside approved controls when browser semantics are required. Preserve deliberately styled file inputs through their owning upload component. See [control review](design/control-review.md) for the automated guard and its scope.

Every control needs an accessible name, programmatically associated errors and help, visible focus, and distinct disabled/loading states where relevant. Target WCAG 2.2 AA. Review keyboard operation, focus return, contrast, touch targets, error announcements, zoom, and reduced motion. Check Arabic RTL and English LTR on small phones and desktop, with particular attention to tables, calendars, dialogs, and bidirectional text.

Verify dashboard layout at representative widths of 360, 390, 768, 1024, and 1440 px. Keep primary actions reachable on touch screens and check mobile sidebars and wide tables. Use the existing language provider and translation conventions for new visible copy.

Use the [module map](architecture/modules.md) and [workflow](workflow.md) for placement and delivery evidence.
