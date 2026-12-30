import { useEffect, useState } from "react"
import { BadgeCheck, CalendarDays, Star, ThumbsDown, Trash2, User } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display/card"
import { ConfirmAction } from "@/components/admin/shared/confirm-action"
import { useAdminPermissions } from "@/components/admin/layout/admin-shell"
import { TableDateTime } from "@/components/admin/shared/table-date-time"
import { platformApi } from "@/lib/platform-api"
import { useLanguage } from "@/components/providers/language-provider"
import { adminStatusT, adminT } from "@/lib/i18n/admin-translations"
import { cn } from "@/lib/utils"
import type { DetailState } from "@/components/admin/details/detail-primitives"
import { emptyState, PageState, BackButton, Hero, eventTitle, Metric, Detail, statusClass } from "@/components/admin/details/detail-primitives"

export function LiveReviewDetailPage({ id }: { id: string }) {
  const { language } = useLanguage()
  const { can } = useAdminPermissions()
  const canManageReviews = can("reviews.manage")
  const [state, setState] = useState<DetailState<any>>(emptyState)

  async function load(active = true) {
    try {
      const data = await platformApi.getReview(id)
      if (active) setState({ loading: false, error: "", data })
    } catch (error) {
      if (active) setState({ loading: false, error: error instanceof Error ? error.message : "Request failed", data: null })
    }
  }

  useEffect(() => {
    let active = true
    load(active)
    return () => {
      active = false
    }
  }, [id])

  const row = state.data
  if (state.loading || state.error || !row) return <PageState backHref="/admin/reviews" backLabel={language === "ar" ? "رجوع للمراجعات" : "Back to Reviews"} loading={state.loading} error={state.error} />

  const normalizedStatus = row.status === "approved" ? "published" : row.status || "pending"
  const customerName = row.attendee_name || row.customer_name || "Customer"
  const customerEmail = row.attendee_email || row.customer_email || "-"

  async function updateStatus(status: "published" | "rejected" | "pending") {
    try {
      await platformApi.updateReviewStatus(id, status === "published" ? "approved" : status)
      await load()
      toast.success(language === "ar" ? "تم تحديث المراجعة" : "Review updated", { description: language === "ar" ? `أصبحت المراجعة ${adminStatusT(language, status)}.` : `Review is now ${status}.` })
    } catch (error) {
      toast.error(language === "ar" ? "فشل تحديث المراجعة" : "Review update failed", { description: error instanceof Error ? error.message : (language === "ar" ? "تعذر تحديث المراجعة." : "Could not update review.") })
    }
  }

  async function deleteReview() {
    try {
      await platformApi.deleteReview(id)
      toast.success(language === "ar" ? "تم حذف المراجعة" : "Review deleted")
      window.location.href = "/admin/reviews"
    } catch (error) {
      toast.error(language === "ar" ? "فشل الحذف" : "Delete failed", { description: error instanceof Error ? error.message : (language === "ar" ? "تعذر حذف المراجعة." : "Could not delete review.") })
    }
  }

  return (
    <div className="space-y-5">
      <BackButton href="/admin/reviews" label={language === "ar" ? "رجوع للمراجعات" : "Back to Reviews"} />
      <Hero badge={adminStatusT(language, normalizedStatus)} title={row.title || (language === "ar" ? "مراجعة عميل" : "Customer Review")} subtitle={eventTitle(row)} />

      <div className="grid gap-4 md:grid-cols-4">
        <Metric label={adminT(language, "common.customer")} value={customerName} icon={User} />
        <Metric label={adminT(language, "events.rating")} value={`${Number(row.rating || 0).toFixed(1)} / 5`} icon={Star} />
        <Metric label={adminT(language, "common.status")} value={adminStatusT(language, normalizedStatus)} icon={BadgeCheck} />
        <Metric label={language === "ar" ? "تاريخ الإرسال" : "Submitted"} value={row.created_at ? new Date(row.created_at).toLocaleDateString("en-US") : "-"} icon={CalendarDays} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader><CardTitle className="text-base font-extrabold">{language === "ar" ? "تفاصيل المراجعة" : "Review Details"}</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Detail label={adminT(language, "common.customer")}>{customerName}</Detail>
            <Detail label={language === "ar" ? "البريد الإلكتروني" : "Email"}>{customerEmail}</Detail>
            <Detail label={language === "ar" ? "الهاتف" : "Phone"}>{row.attendee_phone || row.customer_phone || "-"}</Detail>
            <Detail label={language === "ar" ? "الدولة" : "Country"}>{row.country_name || "-"}</Detail>
            <Detail label={adminT(language, "common.event")}>{eventTitle(row)}</Detail>
            <Detail label={language === "ar" ? "تاريخ الفعالية" : "Event date"}><TableDateTime value={row.event_starts_at} /></Detail>
            <Detail label={language === "ar" ? "تاريخ الإرسال" : "Submitted"}><TableDateTime value={row.created_at} /></Detail>
            <Detail label={adminT(language, "attendees.checkin")}><TableDateTime value={row.checked_in_at} /></Detail>
            <Detail label={language === "ar" ? "التعليق" : "Comment"} wide>{row.comment || "-"}</Detail>
          </CardContent>
        </Card>

        <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader><CardTitle className="text-base font-extrabold">{language === "ar" ? "مراجعة الاعتماد" : "Moderation"}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Badge className={cn("rounded-xl capitalize", statusClass(normalizedStatus))}>{adminStatusT(language, normalizedStatus)}</Badge>
            {canManageReviews && (
              <>
            <ConfirmAction title={language === "ar" ? "نشر هذه المراجعة؟" : "Publish this review?"} description={language === "ar" ? "سيتم احتساب هذه المراجعة ضمن تقييمات الفعالية العامة." : "This review will count toward public event ratings."} confirmLabel={adminT(language, "common.publish")} tone="success" onConfirm={() => updateStatus("published")}>
              <Button className="h-10 w-full rounded-xl font-bold"><BadgeCheck className="h-4 w-4" /> {adminT(language, "common.publish")}</Button>
            </ConfirmAction>
            <ConfirmAction title={language === "ar" ? "رفض هذه المراجعة؟" : "Reject this review?"} description={language === "ar" ? "سيتم إخفاء هذه المراجعة من التقييمات العامة." : "This review will be hidden from public ratings."} confirmLabel={adminT(language, "status.rejected")} tone="danger" onConfirm={() => updateStatus("rejected")}>
              <Button variant="outline" className="h-10 w-full rounded-xl font-bold text-red-600"><ThumbsDown className="h-4 w-4" /> {adminT(language, "status.rejected")}</Button>
            </ConfirmAction>
            <ConfirmAction title={language === "ar" ? "حذف هذه المراجعة؟" : "Delete this review?"} description={language === "ar" ? "سيتم حذف المراجعة من قائمة الاعتماد." : "This removes the review from the moderation queue."} confirmLabel={adminT(language, "common.delete")} tone="danger" onConfirm={deleteReview}>
              <Button variant="outline" className="h-10 w-full rounded-xl font-bold text-red-600"><Trash2 className="h-4 w-4" /> {adminT(language, "common.delete")}</Button>
            </ConfirmAction>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
