import { spawn } from "node:child_process";

const PORT = 3100;
const BASE = `http://127.0.0.1:${PORT}`;
const HEALTH_PATH = "/api/health";
const STARTUP_TIMEOUT_MS = 180_000;

if (
  typeof process.env.DATABASE_URL !== "string" ||
  process.env.DATABASE_URL.trim() === ""
) {
  console.error("FAIL: DATABASE_URL is not set locally (it must not be committed).");
  process.exit(1);
}

function startServer(extraEnv) {
  const child = spawn(
    process.execPath,
    ["./node_modules/.bin/next", "dev", "-p", String(PORT)],
    { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...extraEnv } },
  );

  let output = "";
  child.stdout.on("data", (chunk) => {
    output += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    output += chunk.toString();
  });

  return { child, output: () => output };
}

async function waitForResponse(server, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (server.child.exitCode !== null) {
      throw new Error(`Server exited early with code ${server.child.exitCode}\n${server.output()}`);
    }
    try {
      const response = await fetch(`${BASE}${HEALTH_PATH}`);
      return { response };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  throw new Error(`Timed out waiting for ${HEALTH_PATH}\n${server.output()}`);
}

async function stopServer(server) {
  if (server.child.exitCode === null) server.child.kill("SIGTERM");
  await new Promise((resolve) => {
    const timeout = setTimeout(resolve, 5000);
    server.child.once("exit", () => {
      clearTimeout(timeout);
      resolve();
    });
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

let failures = 0;
async function check(label, assertion) {
  try {
    await assertion();
    console.log(`PASS: ${label}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL: ${label}`, error.message);
  }
}

// Check 1: valid connection → healthy
let server = startServer({});
let stopped = false;
async function shutdown() {
  if (stopped) return;
  stopped = true;
  await stopServer(server);
}

try {
  await check("health endpoint reports a connected database", async () => {
    const { response } = await waitForResponse(server, STARTUP_TIMEOUT_MS);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
    const body = await response.json();
    assert(body.success === true, `Expected success:true, got ${JSON.stringify(body).slice(0, 200)}`);
    assert(body.data?.database === "connected", "Expected data.database === 'connected'");
    assert(typeof body.message === "string" && body.message.length > 0, "Expected a message");
  });
} finally {
  await shutdown();
}

// Check 2: invalid connection → clean 5xx, no leaked secrets
server = startServer({
  DATABASE_URL: "mysql://root:wrong-password@127.0.0.1:3307/stylishmice",
});
stopped = false;

try {
  await check("health endpoint fails cleanly with an invalid connection", async () => {
    const { response } = await waitForResponse(server, STARTUP_TIMEOUT_MS);
    assert(response.status >= 500, `Expected a 5xx status, got ${response.status}`);
    const text = await response.text();
    const parsed = JSON.parse(text);
    assert(parsed.success === false, "Expected success:false");
    assert(!text.includes("wrong-password"), "Response leaked connection password");
    assert(!text.includes("3307"), "Response leaked connection port");
  });
} finally {
  await shutdown();
}

console.log(failures === 0 ? "Backend foundation test passed." : `${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
