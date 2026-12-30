import { API_BASE_URL, backendAssetUrl } from "@/lib/asset-url"

const LOCAL_API_ORIGIN = /^https?:\/\/(?:127\.0\.0\.1|localhost):\d+$/i

function apiRequestBaseUrl() {
  if (typeof window !== "undefined" && LOCAL_API_ORIGIN.test(API_BASE_URL)) {
    return ""
  }
  return API_BASE_URL
}

export function apiAssetUrl(url?: string | null) {
  return backendAssetUrl(url, apiRequestBaseUrl())
}

export function currentAuthToken() {
  if (typeof window === "undefined") return {}
  return (
    window.localStorage.getItem("stylish-holidays-admin-token") ||
    window.localStorage.getItem("stylish-holidays-auth-token") ||
    window.localStorage.getItem("stylish-holidays-token")
  )
}

function authHeaders(): Record<string, string> {
  const token = currentAuthToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const publicGetCache = new Map<string, { expiresAt: number; promise: Promise<any> }>()
const PUBLIC_GET_TTL_MS = 60_000

export function clearPublicGetCache(prefix?: string) {
  if (!prefix) {
    publicGetCache.clear()
    return
  }
  for (const key of Array.from(publicGetCache.keys())) {
    if (key.includes(prefix)) publicGetCache.delete(key)
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData
  let response: Response
  try {
    response = await fetch(`${apiRequestBaseUrl()}${path}`, {
      ...init,
      credentials: "include",
      headers: ({
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...authHeaders(),
        ...(init?.headers || {}),
      } as unknown) as HeadersInit,
    })
  } catch {
    throw new Error(`Backend API is not reachable at ${API_BASE_URL}`)
  }

  if (response.status === 204) return undefined as T

  const rawBody = await response.text()
  if (!rawBody.trim()) {
    const err = new Error(`Backend returned an empty response for ${path}`)
    ;(err as any).status = response.status
    throw err
  }

  let payload: any
  try {
    payload = JSON.parse(rawBody)
  } catch {
    const err = new Error(`Backend returned invalid JSON for ${path}`)
    ;(err as any).status = response.status
    throw err
  }

  if (!response.ok || payload.success === false) {
    const err = new Error(payload.message || "Request failed")
    ;(err as any).status = response.status
    ;(err as any).details = payload.details
    throw err
  }

  return payload.data as T
}

export function cachedPublicRequest<T>(path: string, ttlMs = PUBLIC_GET_TTL_MS): Promise<T> {
  const key = `${apiRequestBaseUrl()}${path}`
  const now = Date.now()
  const cached = publicGetCache.get(key)
  if (cached && cached.expiresAt > now) return cached.promise as Promise<T>
  const promise = request<T>(path).catch((error) => {
    publicGetCache.delete(key)
    throw error
  })
  publicGetCache.set(key, { expiresAt: now + ttlMs, promise })
  return promise
}

export async function requestEnvelope<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${apiRequestBaseUrl()}${path}`, {
      ...init,
      credentials: "include",
      headers: ({
        "Content-Type": "application/json",
        ...authHeaders(),
        ...(init?.headers || {}),
      } as unknown) as HeadersInit,
    })
  } catch {
    throw new Error(`Backend API is not reachable at ${API_BASE_URL}`)
  }

  const rawBody = await response.text()
  if (!rawBody.trim()) {
    const err = new Error(`Backend returned an empty response for ${path}`)
    ;(err as any).status = response.status
    throw err
  }

  let payload: any
  try {
    payload = JSON.parse(rawBody)
  } catch {
    const err = new Error(`Backend returned invalid JSON for ${path}`)
    ;(err as any).status = response.status
    throw err
  }

  if (!response.ok || payload.success === false) {
    const err = new Error(payload.message || "Request failed")
    ;(err as any).status = response.status
    ;(err as any).details = payload.details
    throw err
  }

  return payload as T
}
