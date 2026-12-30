# Git baseline plan

Initialize the existing Stylish MICE workspace as its own Git repository. Verify the parent HEAD and index, link the user-provided GitHub repository, and preserve the organized frontend, governance documentation, and pinned agent skills.

1. Inspect the workspace, remote references, and existing ignore rules.
2. Exclude the local reference backend, secrets, environment files, dependencies, generated artifacts, and backups.
3. Verify the proposed Git index for paths, secret signatures, and complete skill snapshots. Run the governance, UI, and frontend smoke checks.
4. Create the initial baseline commit, push normally, and compare the remote reference with the local commit.
5. Use local Git commits and GitHub history as recovery checkpoints for future verified phases.

See the [workflow](../../workflow.md), [agent contract](../../../AGENTS.md), and [baseline report](report.md).
