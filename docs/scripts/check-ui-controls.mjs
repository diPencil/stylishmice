import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));

function sourceFiles(directory) {
  return readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const file = directory + "/" + entry.name;
    if (entry.isDirectory() && file !== "components/ui") return sourceFiles(file);
    return entry.isFile() && /\.(?:tsx|jsx|html)$/.test(file) ? [file] : [];
  });
}

export function scanControls() {
  const findings = [];
  const files = ["app", "pages", "components"].flatMap(sourceFiles).sort();
  for (const file of files) {
    const lines = readFileSync(path.join(root, file), "utf8").split(/\r?\n/);
    for (const [index, line] of lines.entries()) {
      for (const match of line.matchAll(/<(input|select|textarea)(?=[\s/>]|$)/g)) {
        const digest = createHash("sha256").update(line.trim()).digest("hex");
        findings.push({ key: file + "#" + match[1] + "#" + digest, file, line: index + 1, tag: match[1] });
      }
    }
  }
  return { files: files.length, findings };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const baseline = JSON.parse(readFileSync(new URL("../design/ui-controls-baseline.json", import.meta.url), "utf8"));
  const remaining = new Map(Object.entries(baseline));
  const { files, findings } = scanControls();
  for (const finding of findings) {
    const approvedCount = remaining.get(finding.key) ?? 0;
    if (approvedCount > 0) {
      remaining.set(finding.key, approvedCount - 1);
    } else {
      console.error(finding.file + ":" + finding.line + " unexpected raw <" + finding.tag + ">");
      process.exitCode = 1;
    }
  }
  if (!process.exitCode) console.log("PASS UI controls | " + files + " files scanned; " + findings.length + " existing occurrences; 0 new");
}
