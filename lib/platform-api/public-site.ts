import { cachedPublicRequest, clearPublicGetCache, request } from "./transport"

export const publicSiteApi = {
  getThemeSettings: () => request<any>("/api/platform/settings/theme"),
  updateThemeSettings: async (data: Record<string, unknown>) => {
    const result = await request<any>("/api/platform/settings/theme", { method: "PUT", body: JSON.stringify(data) })
    clearPublicGetCache("/api/platform/settings/theme")
    return result
  },
  getSiteContentSettings: () => cachedPublicRequest<any>("/api/platform/settings/site-content", 120_000),
  updateSiteContentSettings: async (data: Record<string, unknown>) => {
    const result = await request<any>("/api/platform/settings/site-content", { method: "PUT", body: JSON.stringify(data) })
    clearPublicGetCache("/api/platform/settings/site-content")
    return result
  },
  submitEventBrief: (data: Record<string, unknown>) =>
    request<any>("/api/booking", { method: "POST", body: JSON.stringify(data) }),
  submitContactInquiry: (data: Record<string, unknown>) =>
    request<any>("/api/contact-inquiries", { method: "POST", body: JSON.stringify(data) }),
}
