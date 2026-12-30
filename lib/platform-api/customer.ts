import { request } from "./transport"

export const customerApi = {
  getMyDashboard: () => request<any>("/api/me/dashboard"),
  listMyEventsForYou: (params?: { page?: number; perPage?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set("page", String(params.page))
    if (params?.perPage) searchParams.set("perPage", String(params.perPage))
    const queryString = searchParams.toString()
    return request<any>(`/api/me/events-for-you${queryString ? `?${queryString}` : ""}`)
  },
  listMyRegistrations: (params?: { search?: string; status?: string; period?: string; page?: number; perPage?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set("search", params.search)
    if (params?.status) searchParams.set("status", params.status)
    if (params?.period) searchParams.set("period", params.period)
    if (params?.page) searchParams.set("page", String(params.page))
    if (params?.perPage) searchParams.set("perPage", String(params.perPage))
    const queryString = searchParams.toString()
    return request<any>(`/api/me/registrations${queryString ? `?${queryString}` : ""}`)
  },
  getMyRegistration: (id: number | string) => request<any>(`/api/me/registrations/${id}`),
  listMyTickets: (params?: { search?: string; status?: string; page?: number; perPage?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set("search", params.search)
    if (params?.status) searchParams.set("status", params.status)
    if (params?.page) searchParams.set("page", String(params.page))
    if (params?.perPage) searchParams.set("perPage", String(params.perPage))
    const queryString = searchParams.toString()
    return request<any>(`/api/me/tickets${queryString ? `?${queryString}` : ""}`)
  },
  getMyTicket: (id: number | string) => request<any>(`/api/me/tickets/${id}`),
  getMyTicketQr: (id: number | string) => request<any>(`/api/me/tickets/${id}/qr`),
  listMyCertificates: (params?: { search?: string; status?: string; page?: number; perPage?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set("search", params.search)
    if (params?.status) searchParams.set("status", params.status)
    if (params?.page) searchParams.set("page", String(params.page))
    if (params?.perPage) searchParams.set("perPage", String(params.perPage))
    const queryString = searchParams.toString()
    return request<any>(`/api/me/certificates${queryString ? `?${queryString}` : ""}`)
  },
  getMyCertificate: (id: number | string) => request<any>(`/api/me/certificates/${id}`),
  listMyEventCards: (params?: { search?: string; status?: string; page?: number; perPage?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set("search", params.search)
    if (params?.status) searchParams.set("status", params.status)
    if (params?.page) searchParams.set("page", String(params.page))
    if (params?.perPage) searchParams.set("perPage", String(params.perPage))
    const queryString = searchParams.toString()
    return request<any>(`/api/me/event-cards${queryString ? `?${queryString}` : ""}`)
  },
  getMyEventCard: (id: number | string) => request<any>(`/api/me/event-cards/${id}`),
  listMyNotifications: (params?: { page?: number; perPage?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set("page", String(params.page))
    if (params?.perPage) searchParams.set("perPage", String(params.perPage))
    const queryString = searchParams.toString()
    return request<any>(`/api/me/notifications${queryString ? `?${queryString}` : ""}`)
  },
  markMyNotificationRead: (id: number | string) =>
    request<any>(`/api/me/notifications/${id}/read`, { method: "PATCH", body: JSON.stringify({}) }),
  markAllMyNotificationsRead: () =>
    request<any>("/api/me/notifications/read-all", { method: "PATCH", body: JSON.stringify({}) }),
  listMyReviews: () => request<any>("/api/me/reviews"),
}
