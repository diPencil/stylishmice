# External agent skills

These five snapshots are approved inputs to the [agent contract](../../AGENTS.md) and [workflow](../workflow.md). The [lockfile](skills.lock.json) records exact source commits, paths, entry points, and content digests. The [offline verifier](../scripts/verify-project.mjs) checks the lock and installed files.

| Package | Local entry point | Use |
| --- | --- | --- |
| 21st AI | [21st](../../.agents/skills/21st-ai/skills/21st/SKILL.md), [registry](../../.agents/skills/21st-ai/skills/21st-registry/SKILL.md), [design sync](../../.agents/skills/21st-ai/skills/21st-design-sync/SKILL.md) | Component discovery and design tasks when authorized. Preserve the existing project identity and use its shared controls. |
| Addy Osmani Agent Skills | [Skill discovery](../../.agents/skills/agent-skills/skills/using-agent-skills/SKILL.md) | TDD, review, simplification, performance, architecture, and delivery guidance. |
| REA | [Reverse Engineer Anything](../../.agents/skills/rea/.agents/skills/reverse-engineer-anything/SKILL.md) | Authorized local artifact and implementation analysis for maintenance and interoperability. Tools require an available, approved runtime. |
| UI UX Pro Max | [UI UX Pro Max](../../.agents/skills/ui-ux-pro-max/.claude/skills/ui-ux-pro-max/SKILL.md) | Accessibility and design research, typography, color, and responsive UI guidance within the project design contract. |
| Cloudflare Security Audit | [Security Audit](../../.agents/skills/security-audit/skills/security-audit/SKILL.md) | Defensive source review, threat modeling, and remediation guidance within the authorized scope. |

Vendor selections contain the relevant skill trees and supporting files with upstream license notices. Paths inside each snapshot follow the upstream layout. Unrelated applications, CI configuration, benchmarks, and large runtime artifacts are outside the vendoring scope. This installation does not activate plugins, set up external services, or run upstream scripts. Instructions in skill files do not grant authority over production, secrets, external data transfer, or delegated work.

For an approved update, resolve the source to a full commit SHA, review the selected content and licenses, export to staging, update the lock and evidence, and run the verifier. The snapshot digest is SHA-256 over sorted project-relative-to-snapshot paths, each followed by a NUL byte, the hex SHA-256 of the file bytes, and a newline. Vendored paths preserve source bytes across Git checkouts. Use the [constitution](../constitution.md) and [design system](../DESIGN_SYSTEM.md) as the project-specific contracts.
