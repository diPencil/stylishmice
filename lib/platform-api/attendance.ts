import { request, requestEnvelope } from "./transport"

export const attendanceApi = {
  listAttendees: (params?: number | { eventId?: number; limit?: number; offset?: number; search?: string; includeMeta?: boolean }) => {
    const options = typeof params === "number" ? { eventId: params } : params
    const searchParams = new URLSearchParams()
    if (options?.eventId) searchParams.set("eventId", String(options.eventId))
    if (typeof options?.limit === "number") searchParams.set("limit", String(options.limit))
    if (typeof options?.offset === "number") searchParams.set("offset", String(options.offset))
    if (options?.search) searchParams.set("search", options.search)
    const queryString = searchParams.toString()
    const path = `/api/attendees${queryString ? `?${queryString}` : ""}`
    if (options?.includeMeta) return requestEnvelope<any>(`${path}${queryString ? "&" : "?"}meta=true`)
    return request<any[]>(path)
  },
  getAttendee: (id: number | string) => request<any>(`/api/attendees/${id}`),
  listCheckinHistory: (params?: { eventId?: number; limit?: number; offset?: number; search?: string; date?: string; from?: string; to?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.eventId) searchParams.set("eventId", String(params.eventId))
    if (typeof params?.limit === "number") searchParams.set("limit", String(params.limit))
    if (typeof params?.offset === "number") searchParams.set("offset", String(params.offset))
    if (params?.search) searchParams.set("search", params.search)
    if (params?.date) searchParams.set("date", params.date)
    if (params?.from) searchParams.set("from", params.from)
    if (params?.to) searchParams.set("to", params.to)
    const queryString = searchParams.toString()
    return request<any[]>(`/api/attendees/checkin/history${queryString ? `?${queryString}` : ""}`)
  },
  checkin: (qrToken: string, eventId?: number | string, source?: "scan" | "manual") =>
    request<any>("/api/attendees/checkin", {
      method: "POST",
      body: JSON.stringify({ qrToken, ...(eventId ? { eventId: Number(eventId) } : {}), ...(source ? { source } : {}) }),
    }),
  updateAttendeeQrStatus: (id: number | string, status: "active" | "revoked" | "used") =>
    request<any>(`/api/attendees/${id}/qr-status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  updateAttendee: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/attendees/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
}
