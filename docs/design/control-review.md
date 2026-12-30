# Control review

The [design system](../DESIGN_SYSTEM.md) defines the accessible interaction and token contract. Run the [UI guard](../scripts/check-ui-controls.mjs) before submitting UI work.

The guard scans first-party app, pages, and component source for literal HTML `input`, `select`, and `textarea` elements outside `components/ui`. Its [Brownfield baseline](ui-controls-baseline.json) records existing hits by file and line-content fingerprint with occurrence counts. A new or relocated hit fails. Existing controls can be removed without editing the baseline, but shrink the baseline when an authorized migration removes an exception. There is no default write or update mode. This text-based check can flag examples inside comments or strings and does not prove the absence of dynamically composed markup.

Inspect keyboard interactions, accessible names and error announcements, both directions, layout at phone and desktop widths, and focus visibility. Capture observed evidence using the [workflow](../workflow.md).
