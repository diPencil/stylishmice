import { request } from "./transport"

export const authApi = {
  login: (data: { login: string; password: string }) =>
    request<any>("/api/auth/login", { method: "POST", body: JSON.stringify(data) }),
  register: (data: Record<string, unknown>) =>
    request<any>("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
  verifyEmail: (data: { email: string; code: string }) =>
    request<any>("/api/auth/verify-email", { method: "POST", body: JSON.stringify(data) }),
  resendVerification: (email: string) =>
    request<any>("/api/auth/resend-verification", { method: "POST", body: JSON.stringify({ email }) }),
  forgotPassword: (data: { login: string }) =>
    request<any>("/api/auth/forgot-password", { method: "POST", body: JSON.stringify(data) }),
  resetPassword: (data: { email: string; token: string; password: string }) =>
    request<any>("/api/auth/reset-password", { method: "POST", body: JSON.stringify(data) }),
  uploadAuthAvatar: (data: { fileName: string; dataUrl: string }) =>
    request<any>("/api/auth/avatar-upload", { method: "POST", body: JSON.stringify(data) }),
  uploadMyAvatar: (data: { fileName: string; dataUrl: string }) =>
    request<any>("/api/auth/me/avatar-upload", { method: "POST", body: JSON.stringify(data) }),
  removeMyAvatar: () =>
    request<any>("/api/auth/me/avatar", { method: "DELETE" }),
  me: (token: string) =>
    request<any>("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } }),
  updateMe: (data: Record<string, unknown>) =>
    request<any>("/api/auth/me", { method: "PATCH", body: JSON.stringify(data) }),
  updateMyPassword: (data: { currentPassword: string; newPassword: string }) =>
    request<any>("/api/auth/me/password", { method: "PATCH", body: JSON.stringify(data) }),
  bootstrapAdmin: (data: Record<string, unknown>) =>
    request<any>("/api/auth/bootstrap-admin", { method: "POST", body: JSON.stringify(data) }),
}
