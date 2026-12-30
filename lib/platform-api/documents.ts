import { request, requestEnvelope } from "./transport"

export const documentsApi = {
  listCertificateTemplates: (eventId?: number) =>
    request<any[]>(`/api/certificates/templates${eventId ? `?eventId=${eventId}` : ""}`),
  listCertificateDelivery: (params?: number | { eventId?: number; limit?: number; offset?: number; search?: string; includeMeta?: boolean }) => {
    const options = typeof params === "number" ? { eventId: params } : params
    const searchParams = new URLSearchParams()
    if (options?.eventId) searchParams.set("eventId", String(options.eventId))
    if (typeof options?.limit === "number") searchParams.set("limit", String(options.limit))
    if (typeof options?.offset === "number") searchParams.set("offset", String(options.offset))
    if (options?.search) searchParams.set("search", options.search)
    const queryString = searchParams.toString()
    const path = `/api/certificates/delivery${queryString ? `?${queryString}` : ""}`
    if (options?.includeMeta) return requestEnvelope<any>(`${path}${queryString ? "&" : "?"}meta=true`)
    return request<any[]>(path)
  },
  createCertificateTemplate: (data: Record<string, unknown>) =>
    request<any>("/api/certificates/templates", { method: "POST", body: JSON.stringify(data) }),
  updateCertificateTemplateStatus: (id: number | string, isActive: boolean) =>
    request<any>(`/api/certificates/templates/${id}/status`, { method: "PATCH", body: JSON.stringify({ isActive }) }),
  setDefaultCertificateTemplate: (id: number | string) =>
    request<any>(`/api/certificates/templates/${id}/default`, { method: "POST" }),
  deleteCertificateTemplate: (id: number | string) =>
    request<any>(`/api/certificates/templates/${id}`, { method: "DELETE" }),
  listEventCardTemplates: (eventId?: number) =>
    request<any[]>(`/api/event-cards/templates${eventId ? `?eventId=${eventId}` : ""}`),
  createEventCardTemplate: (data: Record<string, unknown>) =>
    request<any>("/api/event-cards/templates", { method: "POST", body: JSON.stringify(data) }),
  updateEventCardTemplateStatus: (id: number | string, isActive: boolean) =>
    request<any>(`/api/event-cards/templates/${id}/status`, { method: "PATCH", body: JSON.stringify({ isActive }) }),
  setDefaultEventCardTemplate: (id: number | string) =>
    request<any>(`/api/event-cards/templates/${id}/default`, { method: "POST" }),
  deleteEventCardTemplate: (id: number | string) =>
    request<any>(`/api/event-cards/templates/${id}`, { method: "DELETE" }),
  issueCertificate: (data: Record<string, unknown>) =>
    request<any>("/api/certificates/issue", { method: "POST", body: JSON.stringify(data) }),
  generateEventCard: (data: Record<string, unknown>) =>
    request<any>("/api/certificates/event-card", { method: "POST", body: JSON.stringify(data) }),
  emailCertificates: (data: { certificateIds: number[]; eventId?: number }) =>
    request<any>("/api/certificates/email/bulk", { method: "POST", body: JSON.stringify(data) }),
}
