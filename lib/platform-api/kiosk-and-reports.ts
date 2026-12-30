import { request } from "./transport"

export const kioskAndReportsApi = {
  kioskSearch: (data: Record<string, unknown>) =>
    request<any>("/api/kiosk/search", { method: "POST", body: JSON.stringify(data) }),
  reportSummary: (eventId?: number) =>
    request<any>(`/api/reports/summary${eventId ? `?eventId=${eventId}` : ""}`),
  reportRegistrations: (eventId?: number) =>
    request<any[]>(`/api/reports/registrations${eventId ? `?eventId=${eventId}` : ""}`),
  reportNationalities: (eventId?: number) =>
    request<any[]>(`/api/reports/nationalities${eventId ? `?eventId=${eventId}` : ""}`),
  reportSpecialties: (eventId?: number) =>
    request<any[]>(`/api/reports/specialties${eventId ? `?eventId=${eventId}` : ""}`),
  reportTicketPerformance: (eventId?: number) =>
    request<any[]>(`/api/reports/ticket-performance${eventId ? `?eventId=${eventId}` : ""}`),
  reportAttendance: (params?: { eventId?: number; date?: string; from?: string; to?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.eventId) searchParams.set("eventId", String(params.eventId))
    if (params?.date) searchParams.set("date", params.date)
    if (params?.from) searchParams.set("from", params.from)
    if (params?.to) searchParams.set("to", params.to)
    const queryString = searchParams.toString()
    return request<any[]>(`/api/reports/attendance${queryString ? `?${queryString}` : ""}`)
  },
}
