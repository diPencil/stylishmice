import { request, requestEnvelope } from "./transport"

export const usersApi = {
  listUsers: (params?: { search?: string; role?: string; status?: string; specialtyId?: number; limit?: number; offset?: number; includeMeta?: boolean }) => {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set("search", params.search)
    if (params?.role) searchParams.set("role", params.role)
    if (params?.status) searchParams.set("status", params.status)
    if (params?.specialtyId) searchParams.set("specialtyId", String(params.specialtyId))
    if (typeof params?.limit === "number") searchParams.set("limit", String(params.limit))
    if (typeof params?.offset === "number") searchParams.set("offset", String(params.offset))
    const queryString = searchParams.toString()
    const path = `/api/users${queryString ? `?${queryString}` : ""}`
    if (params?.includeMeta) return requestEnvelope<any>(`${path}${queryString ? '&' : '?'}meta=true`)
    return request<any[]>(path)
  },
  getUser: (id: number | string) => request<any>(`/api/users/${id}`),
  createUser: (data: Record<string, unknown>) =>
    request<any>("/api/users", { method: "POST", body: JSON.stringify(data) }),
  updateUser: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateUserStatus: (id: number | string, status: string) =>
    request<any>(`/api/users/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  resetUserPassword: (id: number | string, password: string) =>
    request<any>(`/api/users/${id}/password`, { method: "PATCH", body: JSON.stringify({ password }) }),
  impersonateUser: (id: number | string) =>
    request<any>(`/api/users/${id}/impersonate`, { method: "POST" }),
  uploadUserAvatar: (data: { fileName: string; dataUrl: string }) =>
    request<any>("/api/users/avatar-upload", { method: "POST", body: JSON.stringify(data) }),
  listRoles: () => request<any>("/api/users/roles"),
  updateRolePermissions: (roleCode: string, permissions: { key: string; allowed: boolean }[]) =>
    request<any>(`/api/users/roles/${roleCode}/permissions`, {
      method: "PUT",
      body: JSON.stringify({ permissions }),
    }),
}
