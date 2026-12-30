# Legacy artifact cleanup plan

Review the root against the verified frontend baseline. Keep the existing deployment contract, app routes, framework configuration, local reference backend, and environment files.

1. Check tracked and runtime references, the age and provenance of generated output, and active local processes before retiring anything.
2. Remove obsolete launchers tied to the unavailable Node backend and historical static export. Clear stale local generated output after confirming that it is outside Git and that deployment packaging still owns its normal output.
3. Measure the existing Pages Router HTTP behavior in a loopback build. Keep the current routes for compatibility until the migration and any differences in method handling, redirect semantics, or deployment are approved.
4. Document ownership and the candidate `lib/` organization, then run the governance, smoke, type, and build checks. Commit and push the verified cleanup.

See the [project guide](../../project-guide.md), [module map](../../architecture/modules.md), and [workflow](../../workflow.md).
