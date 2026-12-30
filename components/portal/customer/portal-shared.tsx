import Link from "next/link"
import { useEffect, useState } from "react"
import { RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Input } from "@/components/ui/forms/input"
import { useLanguage } from "@/components/providers/language-provider"
import { apiAssetUrl } from "@/lib/platform-api"
import { cn } from "@/lib/utils"

export type LangText = { en: string; ar: string }

const statusTone: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  paid: "bg-emerald-50 text-emerald-700",
  issued: "bg-emerald-50 text-emerald-700",
  active: "bg-emerald-50 text-emerald-700",
  pending_payment: "bg-amber-50 text-amber-700",
  pending_verification: "bg-blue-50 text-blue-700",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-red-50 text-red-700",
  cancelled: "bg-red-50 text-red-700",
  expired: "bg-slate-100 text-slate-700",
  revoked: "bg-red-50 text-red-700",
  used: "bg-slate-100 text-slate-700",
}

const statusLabels: Record<string, LangText> = {
  approved: { en: "Approved", ar: "معتمد" },
  confirmed: { en: "Confirmed", ar: "مؤكد" },
  pending_payment: { en: "Pending payment", ar: "بانتظار الدفع" },
  pending_verification: { en: "Pending review", ar: "تسجيلك قيد المراجعة" },
  pending: { en: "Pending", ar: "قيد الانتظار" },
  rejected: { en: "Rejected", ar: "مرفوض" },
  cancelled: { en: "Cancelled", ar: "ملغي" },
  issued: { en: "Issued", ar: "صادرة" },
  active: { en: "Active", ar: "نشطة" },
  used: { en: "Used", ar: "مستخدمة" },
  expired: { en: "Expired", ar: "منتهية" },
  revoked: { en: "Revoked", ar: "ملغاة" },
}

const honorificOnly = new Set(["dr", "doctor", "mr", "mrs", "ms", "prof", "eng"])

export function t(text: LangText, isRtl: boolean) {
  return isRtl ? text.ar : text.en
}

function cleanDisplayName(value?: string | null) {
  const name = String(value || "").replace(/\s+/g, " ").trim()
  if (!name) return ""
  return honorificOnly.has(name.replace(/\./g, "").toLowerCase()) ? "" : name
}

function emailNameFallback(email?: string | null) {
  return cleanDisplayName(String(email || "").split("@")[0]?.replace(/[._-]+/g, " "))
}

export function displayName(user: any, fallback = "Customer") {
  const fullName = cleanDisplayName(user?.customer_full_name || user?.customerFullName || user?.full_name || user?.fullName || user?.name)
  if (fullName) return fullName
  const combined = cleanDisplayName([user?.first_name || user?.firstName, user?.last_name || user?.lastName].filter(Boolean).join(" "))
  if (combined) return combined
  return cleanDisplayName(user?.username) || emailNameFallback(user?.email) || fallback
}

export function avatarUrl(user: any) {
  return apiAssetUrl(user?.avatar_url || user?.avatarUrl || "")
}

function initialsFor(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase() || "C"
}

export function CustomerAvatar({ user, className }: { user: any; className?: string }) {
  const name = displayName(user)
  const src = avatarUrl(user)
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [src])

  if (src && !broken) {
    return <img src={src} alt={name} onError={() => setBroken(true)} className={cn("shrink-0 rounded-2xl object-cover", className)} />
  }

  return (
    <div className={cn("flex shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--primary)/0.10)] text-sm font-black text-[hsl(var(--primary))]", className)}>
      {initialsFor(name)}
    </div>
  )
}

export function formatDate(value?: string) {
  if (!value) return "-"
  return new Intl.DateTimeFormat("en", { month: "short", day: "2-digit", year: "numeric" }).format(new Date(value))
}

export function formatTime(value?: string) {
  if (!value) return "-"
  return new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date(value))
}

export function eventTitle(row: any, isRtl: boolean) {
  return isRtl ? row?.event_title_ar || row?.event_title_en : row?.event_title_en || row?.event_title_ar
}

export function eventSummary(row: any, isRtl: boolean) {
  return isRtl ? row?.event_summary_ar || row?.event_description_ar || row?.event_summary_en || row?.event_description_en : row?.event_summary_en || row?.event_description_en || row?.event_summary_ar || row?.event_description_ar
}

export function eventImage(row: any) {
  const gallery = typeof row?.gallery_json === "string" ? (() => { try { return JSON.parse(row.gallery_json) } catch { return [] } })() : row?.gallery_json
  const galleryImage = Array.isArray(gallery) ? gallery.find((item) => typeof item === "string" || item?.url)?.url || gallery.find((item) => typeof item === "string") : ""
  return apiAssetUrl(row?.cover_image_url || row?.banner_image_url || galleryImage || "")
}

export function eventLocation(row: any, isRtl: boolean) {
  return isRtl
    ? row?.venue_name_ar || row?.city_ar || row?.address_ar || "أونلاين"
    : row?.venue_name_en || row?.city_en || row?.address_en || "Online"
}

export function statusLabel(value: string, isRtl: boolean) {
  const normalized = String(value || "pending")
  const entry = statusLabels[normalized]
  return entry ? t(entry, isRtl) : normalized.replaceAll("_", " ")
}

export function cardClass(className?: string) {
  return cn("rounded-[var(--radius)] border border-white/70 bg-white shadow-[0_18px_42px_rgba(93,58,138,0.08)]", className)
}

export function DetailItem({ label, value, ltr = false }: { label: string; value?: string | number | null; ltr?: boolean }) {
  return <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">{label}</p><p className="mt-2 break-words text-sm font-black text-slate-900" dir={ltr ? "ltr" : undefined}>{value || "-"}</p></div>
}

export function StatusBadge({ value }: { value?: string }) {
  const { isRtl } = useLanguage()
  const normalized = String(value || "pending")
  return <Badge className={cn("rounded-full capitalize hover:bg-current", statusTone[normalized] || "bg-slate-100 text-slate-700")}>{statusLabel(normalized, isRtl)}</Badge>
}

export function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return <label className="grid gap-2 text-sm font-extrabold text-slate-700">{label}<Input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-2xl border-slate-200 bg-[#f8f5fb]" /></label>
}

export function EmptyState({ message }: { message: string }) {
  const { isRtl } = useLanguage()
  return <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center"><p className="text-base font-black text-slate-700">{message}</p><Button asChild variant="outline" className="mt-4 h-10 rounded-xl font-bold"><Link href="/upcoming-events">{isRtl ? "استعرض الفعاليات القادمة" : "Explore Upcoming Events"}</Link></Button></div>
}

export function ErrorState() {
  const { isRtl } = useLanguage()
  return <div className="rounded-2xl bg-red-50 p-5 text-sm font-bold text-red-700">{isRtl ? "تعذر تحميل البيانات. حاول مرة أخرى." : "Could not load data. Please try again."}</div>
}

export function SkeletonGrid() {
  return <div className="grid gap-4"><div className="h-36 animate-pulse rounded-2xl bg-slate-100" /><div className="h-24 animate-pulse rounded-2xl bg-slate-100" /></div>
}

export function PortalLoading({ isRtl }: { isRtl: boolean }) {
  return <main className="grid min-h-dvh place-items-center bg-slate-50" dir={isRtl ? "rtl" : "ltr"}><div className="flex items-center gap-3 text-sm font-black text-slate-500"><RefreshCw className="h-5 w-5 animate-spin text-[hsl(var(--primary))]" />{isRtl ? "جاري تحميل حسابك..." : "Loading your account..."}</div></main>
}
