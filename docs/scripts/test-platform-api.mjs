import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { runInNewContext } from "node:vm"
import ts from "typescript"

const root = fileURLToPath(new URL("../../", import.meta.url))
const calls = []
const replies = []
const values = new Map([["stylish-holidays-auth-token", "test-session"]])
const modules = new Map()
const response = (data, status = 200) => Response.json(data, { status })
const globals = {
  process: { env: { NEXT_PUBLIC_API_BASE_URL: "http://127.0.0.1:5099" } },
  window: { localStorage: { getItem: (key) => values.get(key) ?? null } },
  Date, FormData, File, JSON, URLSearchParams,
  fetch: async (url, options) => {
    calls.push({ url, options })
    assert.ok(url.startsWith("/api/"), "Browser requests should use the local rewrite")
    assert.ok(replies.length, "Unexpected fetch")
    return replies.shift()
  },
}

function load(relativeFile) {
  const file = path.resolve(root, relativeFile)
  if (modules.has(file)) return modules.get(file).exports
  const module = { exports: {} }
  modules.set(file, module)
  const source = readFileSync(file, "utf8")
  const { outputText } = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  runInNewContext(outputText, {
    ...globals, module, exports: module.exports,
    require: (specifier) => {
      const local = specifier.startsWith("@/")
        ? specifier.slice(2)
        : path.relative(root, path.resolve(path.dirname(file), specifier))
      return load(local === "lib/asset-url" ? local + ".js" : local + ".ts")
    },
  }, { filename: file })
  return module.exports
}

const { platformApi: api, apiAssetUrl, currentAuthToken } = load("lib/platform-api.ts")
assert.equal(currentAuthToken(), "test-session")
assert.equal(apiAssetUrl("/uploads/demo.png"), "/uploads/demo.png")

replies.push(response({ success: true, data: { loggedIn: true } }))
assert.deepEqual(await api.login({ login: "demo@example.test", password: "fixture-only" }), { loggedIn: true })
assert.equal(calls.at(-1).options.headers.Authorization, "Bearer test-session")
assert.equal(calls.at(-1).options.credentials, "include")
assert.deepEqual(JSON.parse(calls.at(-1).options.body), { login: "demo@example.test", password: "fixture-only" })
assert.equal(calls.at(-1).url, "/api/auth/login")
assert.equal(calls.at(-1).options.method, "POST")

replies.push(response({ success: true, data: [], meta: { count: 0 } }))
const registrations = await api.listRegistrations({ search: "A B", includeMeta: true })
assert.deepEqual(registrations, { success: true, data: [], meta: { count: 0 } })
assert.match(calls.at(-1).url, /^\/api\/registrations\?/)
assert.equal(new URL(calls.at(-1).url, "http://localhost").searchParams.get("search"), "A B")

replies.push(response({ success: true, data: { version: 1 } }))
assert.deepEqual(await api.getSiteContentSettings(), { version: 1 })
assert.deepEqual(await api.getSiteContentSettings(), { version: 1 })
assert.equal(calls.filter(({ url }) => url === "/api/platform/settings/site-content").length, 1)
replies.push(response({ success: true, data: { version: 2 } }), response({ success: true, data: { version: 2 } }))
await api.updateSiteContentSettings({ version: 2 })
assert.deepEqual(await api.getSiteContentSettings(), { version: 2 })

replies.push(response({ success: true, data: { url: "/uploads/demo.txt" } }))
await api.uploadPlatformAssetFile(new File(["fixture"], "demo.txt"))
assert.ok(calls.at(-1).options.body instanceof FormData)
assert.equal(calls.at(-1).options.headers["Content-Type"], undefined)

replies.push(response({ success: false, message: "fixture failure", details: { field: "demo" } }, 422))
await assert.rejects(api.getMyDashboard(), (error) => {
  assert.equal(error.message, "fixture failure")
  assert.equal(error.status, 422)
  assert.deepEqual(error.details, { field: "demo" })
  return true
})

replies.push(new Response(null, { status: 204 }))
assert.equal(await api.deleteReview(9), undefined)
assert.equal(replies.length, 0)
console.log("PASS platform API fixture: browser origin, auth, envelope, cache invalidation, form upload, and HTTP errors.")
