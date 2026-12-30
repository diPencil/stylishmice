import { request, requestEnvelope } from "./transport"

export const reviewsApi = {
  listReviews: (params?: { eventId?: number; status?: string; limit?: number; offset?: number; search?: string; includeMeta?: boolean }) => {
    const searchParams = new URLSearchParams()
    if (params?.eventId) searchParams.set("eventId", String(params.eventId))
    if (params?.status) searchParams.set("status", params.status)
    if (typeof params?.limit === "number") searchParams.set("limit", String(params.limit))
    if (typeof params?.offset === "number") searchParams.set("offset", String(params.offset))
    if (params?.search) searchParams.set("search", params.search)
    const queryString = searchParams.toString()
    const path = `/api/reviews${queryString ? `?${queryString}` : ""}`
    if (params?.includeMeta) return requestEnvelope<any>(`${path}${queryString ? "&" : "?"}meta=true`)
    return request<any[]>(path)
  },
  getReview: (id: number | string) => request<any>(`/api/reviews/${id}`),
  updateReviewStatus: (id: number | string, status: string) =>
    request<any>(`/api/reviews/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  deleteReview: (id: number | string) =>
    request<any>(`/api/reviews/${id}`, { method: "DELETE" }),
}
