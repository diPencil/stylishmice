import { cachedPublicRequest, currentAuthToken, request } from "./transport"

export const eventsAndTicketsApi = {
  listEvents: (params?: { status?: string; includeDeleted?: boolean; page?: 'upcoming' | 'previous'; sortMode?: string; limit?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.status) searchParams.set("status", params.status)
    if (params?.includeDeleted) searchParams.set("includeDeleted", "true")
    if (params?.page) searchParams.set("page", params.page)
    if (params?.sortMode) searchParams.set("sortMode", params.sortMode)
    if (params?.limit) searchParams.set("limit", String(params.limit))
    const queryString = searchParams.toString()
    const path = `/api/events${queryString ? `?${queryString}` : ""}`
    if (!currentAuthToken() && (params?.status === "published" || params?.page)) return cachedPublicRequest<any[]>(path, 60_000)
    return request<any[]>(path)
  },
  getEvent: async (id: number | string) => {
    const data = await request<any>(`/api/events/${id}`)
    return data?.event ? data : { event: data, tickets: data?.tickets || [] }
  },
  createEvent: (data: Record<string, unknown>) =>
    request<any>("/api/events", { method: "POST", body: JSON.stringify(data) }),
  updateEvent: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/events/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateEventStatus: (id: number | string, status: string) =>
    request<any>(`/api/events/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  deleteEvent: (id: number | string) =>
    request<any>(`/api/events/${id}`, { method: "DELETE" }),
  restoreEvent: (id: number | string) =>
    request<any>(`/api/events/${id}/restore`, { method: "POST" }),
  listTickets: (eventId?: number) =>
    request<any[]>(`/api/tickets${eventId ? `?eventId=${eventId}` : ""}`),
  listCatalogs: () =>
    request<any[]>("/api/catalogs"),
  createCatalog: (data: Record<string, unknown>) =>
    request<any>("/api/catalogs", { method: "POST", body: JSON.stringify(data) }),
  updateCatalog: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/catalogs/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCatalog: (id: number | string) =>
    request<any>(`/api/catalogs/${id}`, { method: "DELETE" }),
  createTicket: (data: Record<string, unknown>) =>
    request<any>("/api/tickets", { method: "POST", body: JSON.stringify(data) }),
  updateTicket: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/tickets/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateTicketStatus: (id: number | string, isActive: boolean) =>
    request<any>(`/api/tickets/${id}/status`, { method: "PATCH", body: JSON.stringify({ isActive }) }),
  deleteTicket: (id: number | string) =>
    request<any>(`/api/tickets/${id}`, { method: "DELETE" }),
  createPricePeriod: (data: Record<string, unknown>) =>
    request<any>("/api/tickets/price-periods", { method: "POST", body: JSON.stringify(data) }),
  updatePricePeriod: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/tickets/price-periods/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updatePricePeriodStatus: (id: number | string, isActive: boolean) =>
    request<any>(`/api/tickets/price-periods/${id}/status`, { method: "PATCH", body: JSON.stringify({ isActive }) }),
  deletePricePeriod: (id: number | string) =>
    request<any>(`/api/tickets/price-periods/${id}`, { method: "DELETE" }),
  listPricePeriods: (ticketTypeId: number | string) =>
    request<any[]>(`/api/tickets/${ticketTypeId}/price-periods`),
}
