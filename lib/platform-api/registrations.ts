import { request, requestEnvelope } from "./transport"

export const registrationsApi = {
  listDoctors: (search?: string) =>
    request<any[]>(`/api/doctors${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  lookupDoctorProfile: (identity: string) =>
    request<any>(`/api/doctors/lookup/profile?identity=${encodeURIComponent(identity)}`),
  doctorAccountStatus: (email: string) =>
    request<any>(`/api/doctors/account-status?email=${encodeURIComponent(email)}`),
  getDoctor: (id: number | string) => request<any>(`/api/doctors/${id}`),
  createDoctor: (data: Record<string, unknown>) =>
    request<any>("/api/doctors", { method: "POST", body: JSON.stringify(data) }),
  listRegistrations: (params?: { status?: string; eventId?: number; limit?: number; offset?: number; search?: string; includeMeta?: boolean }) => {
    const searchParams = new URLSearchParams()
    if (params?.status) searchParams.set("status", params.status)
    if (params?.eventId) searchParams.set("eventId", String(params.eventId))
    if (typeof params?.limit === "number") searchParams.set("limit", String(params.limit))
    if (typeof params?.offset === "number") searchParams.set("offset", String(params.offset))
    if (params?.search) searchParams.set("search", params.search)
    const queryString = searchParams.toString()
    const path = `/api/registrations${queryString ? `?${queryString}` : ""}`
    if (params?.includeMeta) return requestEnvelope<any>(`${path}${queryString ? '&' : '?'}meta=true`)
    return request<any[]>(path)
  },
  getRegistration: (id: number | string) => request<any>(`/api/registrations/${id}`),
  createRegistration: (data: any) =>
    request<any>("/api/registrations", { method: "POST", body: JSON.stringify(data) }),
  createManualRegistration: (data: any) =>
    request<any>("/api/registrations/manual", { method: "POST", body: JSON.stringify(data) }),
  submitPaymentProof: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/registrations/${id}/payment-proof`, { method: "PATCH", body: JSON.stringify(data) }),
  reviewPayment: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/registrations/${id}/payment-review`, { method: "PATCH", body: JSON.stringify(data) }),
  reviewRegistration: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/registrations/${id}/review`, { method: "PATCH", body: JSON.stringify(data) }),
  updateRegistrationOrderStatus: (id: number | string, status: "paid" | "cancelled" | "refunded") =>
    request<any>(`/api/registrations/${id}/order-status`, { method: "PATCH", body: JSON.stringify({ status }) }),
}
