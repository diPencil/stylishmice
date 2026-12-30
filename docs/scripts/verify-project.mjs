import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const mandatory = [
  "AGENTS.md", "README.md", "docs/constitution.md", "docs/project-guide.md",
  "docs/architecture/modules.md", "docs/DESIGN_SYSTEM.md", "docs/design/control-review.md",
  "docs/ERD.md", "docs/workflow.md", "docs/tooling/skills.md",
  "docs/tooling/skills.lock.json", "docs/design/ui-controls-baseline.json",
  "docs/scripts/verify-project.mjs", "docs/scripts/check-ui-controls.mjs", "docs/scripts/test-asset-url.mjs",
];
const approvedSources = {
  "21st-ai": "21st-dev/skill",
  "agent-skills": "addyosmani/agent-skills",
  "rea": "morluto/rea",
  "ui-ux-pro-max": "nextlevelbuilder/ui-ux-pro-max-skill",
  "security-audit": "cloudflare/security-audit-skill",
};

function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesIn(file);
    if (!entry.isFile()) throw new Error("Unexpected file kind " + file);
    return [file];
  });
}

export function skillSnapshot(directory) {
  const hash = createHash("sha256");
  const files = filesIn(directory).map((file) => path.relative(directory, file).split(path.sep).join("/")).sort();
  for (const file of files) {
    const contentHash = createHash("sha256").update(readFileSync(path.join(directory, file))).digest("hex");
    hash.update(file + "\0" + contentHash + "\n");
  }
  return { files: files.length, sha256: hash.digest("hex") };
}

function markdownProse(source) {
  return source.replace(/^ {0,3}(\x60{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*$/gm, "");
}

function markdownTargets(source) {
  const prose = markdownProse(source);
  const destination = "(?:<([^>]+)>|([^\\s)]+))";
  const inline = new RegExp("!?\\[[^\\]\\n]+\\]\\(" + destination + "(?:\\s+[^\\n]*)?\\)", "g");
  const reference = new RegExp("^ {0,3}\\[[^\\]\\n]+\\]:\\s*" + destination, "gm");
  return [...prose.matchAll(inline), ...prose.matchAll(reference)].map((match) => match[1] ?? match[2]);
}

function anchors(source) {
  const values = new Set();
  const counts = new Map();
  const prose = markdownProse(source);
  for (const match of prose.matchAll(/^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const base = match[1].toLowerCase().replace(/[^\p{L}\p{N}_\s-]/gu, "").trim().replace(/\s/g, "-");
    const index = counts.get(base) ?? 0;
    values.add(index ? base + "-" + index : base);
    counts.set(base, index + 1);
  }
  for (const match of prose.matchAll(/\b(?:id|name)=["']([^"']+)["']/g)) values.add(match[1]);
  return values;
}

function verifyDocumentation() {
  const markdown = [
    ...readdirSync(root).filter((name) => name.endsWith(".md")).map((name) => path.join(root, name)),
    ...filesIn(path.join(root, "docs")),
  ].filter((file) => file.endsWith(".md"));
  for (const needed of mandatory) {
    if (!existsSync(path.join(root, needed)) || !statSync(path.join(root, needed)).isFile()) {
      throw new Error("Missing required file " + needed);
    }
  }

  const errors = [];
  const graph = new Map();
  let localLinks = 0;
  for (const file of markdown) {
    const source = readFileSync(file, "utf8");
    const label = path.relative(root, file).split(path.sep).join("/");
    const prose = markdownProse(source).replace(/\x60[^\x60]*\x60/g, "");
    if (!/[A-Za-z]{3,}/.test(prose) ||
        /[\p{Script=Arabic}\p{Script=Han}\p{Script=Cyrillic}\p{Script=Hebrew}\p{Script=Devanagari}]/u.test(prose)) {
      errors.push(label + " requires English prose");
    }
    const links = [];
    for (const target of markdownTargets(source)) {
      if (/^(?:https?:|mailto:|tel:|\/\/)/i.test(target)) continue;
      localLinks++;
      try {
        const [filePart, fragment] = target.split("#", 2);
        const relative = decodeURIComponent(filePart.split("?")[0]);
        const destination = !relative ? file : relative.startsWith("/")
          ? path.join(root, relative.slice(1)) : path.resolve(path.dirname(file), relative);
        const name = path.relative(root, destination).split(path.sep).join("/");
        if (name.startsWith("../") || name === ".." || path.isAbsolute(name) || !existsSync(destination)) {
          throw new Error("Missing or out-of-project target");
        }
        if (fragment && destination.endsWith(".md") &&
            !anchors(readFileSync(destination, "utf8")).has(decodeURIComponent(fragment))) {
          throw new Error("Missing Markdown anchor");
        }
        links.push(name);
      } catch (error) {
        errors.push(label + " -> " + target + " (" + error.message + ")");
      }
    }
    graph.set(label, links);
  }
  const reachable = new Set();
  const queue = ["AGENTS.md"];
  while (queue.length) {
    const current = queue.pop();
    if (reachable.has(current)) continue;
    reachable.add(current);
    queue.push(...(graph.get(current) ?? []));
  }
  for (const needed of mandatory) {
    if (!reachable.has(needed)) errors.push(needed + " is unreachable from AGENTS.md");
  }
  if (errors.length) throw new Error(errors.join("\n  "));
  return markdown.length + " first-party Markdown files, " + localLinks + " internal links; English script check passed";
}

function verifySkills() {
  const lock = JSON.parse(readFileSync(path.join(root, "docs/tooling/skills.lock.json"), "utf8"));
  if (lock.version !== 1 || !Array.isArray(lock.skills) || lock.skills.length !== Object.keys(approvedSources).length) {
    throw new Error("Invalid skill lock or unexpected number of records");
  }
  const ids = new Set();
  for (const skill of lock.skills) {
    const expectedPath = ".agents/skills/" + skill.id;
    if (!Object.hasOwn(approvedSources, skill.id) || ids.has(skill.id) ||
        skill.repository !== "https://github.com/" + approvedSources[skill.id] + ".git" ||
        skill.path !== expectedPath || !/^[a-f0-9]{40}$/.test(skill.commit) ||
        !Array.isArray(skill.entrypoints) || !skill.entrypoints.length) {
      throw new Error("Invalid lock entry " + skill.id);
    }
    ids.add(skill.id);
    const vendor = path.join(root, expectedPath);
    for (const entry of skill.entrypoints) {
      if (typeof entry !== "string" || path.isAbsolute(entry) || entry.includes("\\") ||
          entry.split("/").includes("..") || path.posix.basename(entry) !== "SKILL.md" ||
          !statSync(path.join(vendor, entry)).isFile()) {
        throw new Error("Invalid skill entry point " + skill.id + "/" + entry);
      }
    }
    const snapshot = skillSnapshot(vendor);
    if (snapshot.files !== skill.files || snapshot.sha256 !== skill.sha256) {
      throw new Error("Content drift in " + skill.id);
    }
    console.log("  " + skill.id + " " + skill.commit + " (" + snapshot.files + " files)");
  }
  return ids.size + " pinned skill snapshots match the lock";
}

function verifyGitBoundary() {
  const command = spawnSync("git", ["rev-parse", "--show-toplevel", "--absolute-git-dir"], {
    cwd: root, encoding: "utf8", windowsHide: true,
  });
  if (command.status !== 0) throw new Error(command.error?.message ?? command.stderr.trim());
  const [gitRoot, gitDir] = command.stdout.trim().split(/\r?\n/);
  if (path.relative(realpathSync(root), realpathSync(gitRoot))) {
    throw new Error("Git root " + gitRoot + " differs from project root " + path.resolve(root) + " (Git directory " + gitDir + ")");
  }
  const superproject = spawnSync("git", ["rev-parse", "--show-superproject-working-tree"], {
    cwd: root, encoding: "utf8", windowsHide: true,
  });
  if (superproject.status !== 0) throw new Error(superproject.error?.message ?? superproject.stderr.trim());
  if (superproject.stdout.trim()) throw new Error("Project is a submodule of " + superproject.stdout.trim());
  return gitRoot + " (Git directory " + gitDir + ")";
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [label, check] of [
    ["Governance documentation", verifyDocumentation],
    ["Vendored skills", verifySkills],
    ["Independent Git boundary", verifyGitBoundary],
  ]) {
    try {
      const result = check();
      console.log("PASS " + label + " | " + result);
    } catch (error) {
      console.error("FAIL " + label + " | " + error.message);
      process.exitCode = 1;
    }
  }
}
