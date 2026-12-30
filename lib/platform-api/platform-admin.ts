import { cachedPublicRequest, clearPublicGetCache, request } from "./transport"

export const platformAdminApi = {
  listContactInquiries: (params?: { search?: string; status?: string; type?: string; date?: string; limit?: number; offset?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set("search", params.search)
    if (params?.status) searchParams.set("status", params.status)
    if (params?.type) searchParams.set("type", params.type)
    if (params?.date) searchParams.set("date", params.date)
    if (typeof params?.limit === "number") searchParams.set("limit", String(params.limit))
    if (typeof params?.offset === "number") searchParams.set("offset", String(params.offset))
    const queryString = searchParams.toString()
    return request<any>(`/api/contact-inquiries${queryString ? `?${queryString}` : ""}`)
  },
  getContactInquiry: (id: number | string) => request<any>(`/api/contact-inquiries/${id}`),
  updateContactInquiry: (id: number | string, data: Record<string, unknown>) =>
    request<any>(`/api/contact-inquiries/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  getCurrencySettings: () => cachedPublicRequest<any>("/api/platform/settings/currency", 120_000),
  updateCurrencySettings: async (data: Record<string, unknown>) => {
    const result = await request<any>("/api/platform/settings/currency", { method: "PUT", body: JSON.stringify(data) })
    clearPublicGetCache("/api/platform/settings/currency")
    return result
  },
  getEmailSettings: () => request<any>("/api/platform/settings/email"),
  updateEmailSettings: (data: Record<string, unknown>) =>
    request<any>("/api/platform/settings/email", { method: "PUT", body: JSON.stringify(data) }),
  testEmailSettings: (data: Record<string, unknown>) =>
    request<any>("/api/platform/settings/email/test", { method: "POST", body: JSON.stringify(data) }),
  testIncomingMail: (data: Record<string, unknown>) =>
    request<any>("/api/platform/settings/email/test-incoming", { method: "POST", body: JSON.stringify(data) }),
  getCardTemplateSettings: () => cachedPublicRequest<any>("/api/platform/settings/card-template", 120_000),
  updateCardTemplateSettings: async (data: Record<string, unknown>) => {
    const result = await request<any>("/api/platform/settings/card-template", { method: "PUT", body: JSON.stringify(data) })
    clearPublicGetCache("/api/platform/settings/card-template")
    return result
  },
  uploadPlatformAsset: (data: { fileName: string; dataUrl: string }) =>
    request<any>("/api/platform/assets/upload", { method: "POST", body: JSON.stringify(data) }),
  uploadPlatformAssetFile: (file: File) => {
    const formData = new FormData()
    formData.append("file", file)
    return request<any>("/api/platform/assets/upload", { method: "POST", body: formData })
  },
}
