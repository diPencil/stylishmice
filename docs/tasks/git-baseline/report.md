# Git baseline delivery

The Stylish MICE workspace is its own Git repository. Its origin is [diPencil/stylishmice](https://github.com/diPencil/stylishmice), which was public and returned no branch references before publication. The parent repository's HEAD and index matched before and after initialization.

The baseline includes the existing organized frontend, project governance, and the five approved skill sources pinned in the [lockfile](../../tooling/skills.lock.json). The [plan](plan.md) describes the pre-commit checks. Git commits and GitHub history are the recovery checkpoints for future verified work.

## Verification

- Staged paths passed the exclusion check. Signature scanning found only reviewed synthetic credential-shaped URLs in an approved upstream test fixture. The five public ZIP assets were checked for excluded archive members.
- All 308 vendored skill files in the index matched the approved working bytes. The frontend helper smoke assertions and UI control baseline checks passed. [Pre-commit output](evidence/precommit.txt)
- The governance verifier passed the documentation, skill lock, and independent Git boundary checks. [Governance output](evidence/governance.txt)
- The [component organization delivery report](../component-organization/report.md) contains the type-check and isolated build evidence from the organized frontend. The current baseline task changed Git configuration, ignore rules, and documentation.
- The owner subsequently excluded the local legacy design reference alongside the reference backend. A source search found no active application imports or asset references. The previous local documentation link and verifier scan were removed, and the [official design system](../../DESIGN_SYSTEM.md) remains in version control. The deployment fixture confirmed that either directory blocks packaging before an existing artifact is touched. [Exclusion evidence](evidence/legacy-exclusions.txt)
