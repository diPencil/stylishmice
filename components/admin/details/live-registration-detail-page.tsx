import { useEffect, useState } from "react"
import { BadgeCheck, CheckCircle2, CreditCard, ReceiptText, Ticket, User, UserCheck, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display/card"
import { ConfirmAction } from "@/components/admin/shared/confirm-action"
import { TableDateTime } from "@/components/admin/shared/table-date-time"
import { platformApi } from "@/lib/platform-api"
import { useLanguage } from "@/components/providers/language-provider"
import { adminStatusT, adminT } from "@/lib/i18n/admin-translations"
import { cn } from "@/lib/utils"
import type { DetailState } from "@/components/admin/details/detail-primitives"
import { emptyState, PageState, value, money, BackButton, Hero, eventTitle, Metric, Detail, statusClass } from "@/components/admin/details/detail-primitives"

export function LiveRegistrationDetailPage({ id, variant }: { id: string; variant: "ticket" | "order" }) {
  const { language } = useLanguage()
  const [state, setState] = useState<DetailState<any>>(emptyState)

  useEffect(() => {
    let active = true
    platformApi.getRegistration(id)
      .then((data) => active && setState({ loading: false, error: "", data }))
      .catch((error) => active && setState({ loading: false, error: error instanceof Error ? error.message : "Request failed", data: null }))
    return () => {
      active = false
    }
  }, [id])

  async function updateStatus(status: "paid" | "cancelled" | "refunded") {
    try {
      await platformApi.updateRegistrationOrderStatus(id, status)
      const data = await platformApi.getRegistration(id)
      setState({ loading: false, error: "", data })
      toast.success(language === "ar" ? "تم تحديث الحالة" : "Status updated", { description: language === "ar" ? `أصبح الطلب ${adminStatusT(language, status)}.` : `Order is now ${status}.` })
    } catch (error) {
      toast.error(language === "ar" ? "فشل الإجراء" : "Action failed", { description: error instanceof Error ? error.message : (language === "ar" ? "تعذر تحديث الحالة." : "Could not update status.") })
    }
  }

  async function reviewPayment(status: "approved" | "rejected") {
    try {
      await platformApi.reviewPayment(id, { status })
      const data = await platformApi.getRegistration(id)
      setState({ loading: false, error: "", data })
      toast.success(language === "ar" ? "تمت مراجعة الدفع" : "Payment reviewed")
    } catch (error) {
      toast.error(language === "ar" ? "فشلت مراجعة الدفع" : "Payment review failed", { description: error instanceof Error ? error.message : "Could not review payment." })
    }
  }

  async function reviewRegistration(status: "approved" | "rejected") {
    try {
      await platformApi.reviewRegistration(id, { status })
      const data = await platformApi.getRegistration(id)
      setState({ loading: false, error: "", data })
      toast.success(language === "ar" ? "تمت مراجعة التسجيل" : "Registration reviewed")
    } catch (error) {
      toast.error(language === "ar" ? "فشلت مراجعة التسجيل" : "Registration review failed", { description: error instanceof Error ? error.message : "Could not review registration." })
    }
  }

  const row = state.data
  if (state.loading || state.error || !row) return <PageState backHref={variant === "ticket" ? "/admin/tickets" : "/admin/orders"} backLabel={variant === "ticket" ? (language === "ar" ? "رجوع للتذاكر" : "Back to Tickets") : (language === "ar" ? "رجوع للحجوزات" : "Back to Orders")} loading={state.loading} error={state.error} />

  const status = value(row, "order_status", "registration_status") || "pending"
  const currency = value(row, "selected_currency", "currency") || "USD"
  const amount = money(value(row, "selected_price", "grand_total"), currency)
  const title = variant === "ticket" ? value(row, "ticket_number", "registration_number") : value(row, "order_number", "registration_number")

  return (
    <div className="space-y-5">
      <BackButton href={variant === "ticket" ? "/admin/tickets" : "/admin/orders"} label={variant === "ticket" ? (language === "ar" ? "رجوع للتذاكر" : "Back to Tickets") : (language === "ar" ? "رجوع للحجوزات" : "Back to Orders")} />
      <Hero badge={status} title={title} subtitle={eventTitle(row)} />
      <div className="grid gap-4 md:grid-cols-4">
        <Metric label={adminT(language, "common.customer")} value={row.doctor_name || "-"} icon={User} />
        <Metric label={adminT(language, "common.ticket")} value={row.ticket_name_en || "-"} icon={Ticket} />
        <Metric label={adminT(language, "common.amount")} value={amount} icon={CreditCard} />
        <Metric label={adminT(language, "common.status")} value={adminStatusT(language, status)} icon={CheckCircle2} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader><CardTitle className="text-base font-extrabold">{variant === "ticket" ? (language === "ar" ? "تفاصيل التذكرة" : "Ticket Details") : (language === "ar" ? "تفاصيل الطلب" : "Order Details")}</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Detail label={language === "ar" ? "البريد الإلكتروني" : "Email"}>{row.doctor_email}</Detail>
            <Detail label={language === "ar" ? "الموبايل" : "Mobile"}>{row.doctor_mobile}</Detail>
            <Detail label={language === "ar" ? "الدولة" : "Country"}>{row.country_name}</Detail>
            <Detail label={language === "ar" ? "الجنسية" : "Nationality"}>{row.nationality}</Detail>
            <Detail label={language === "ar" ? "التسجيل" : "Registration"}><TableDateTime value={row.created_at} /></Detail>
            <Detail label={language === "ar" ? "مرجع الدفع" : "Payment reference"}>{row.payment_reference || "-"}</Detail>
            <Detail label={language === "ar" ? "موعد انتهاء حجز المقعد" : "Seat hold deadline"}><TableDateTime value={row.reservation_expires_at} /></Detail>
            <Detail label={language === "ar" ? "حالة حجز المقعد" : "Capacity reservation state"}>{row.capacity_reservation_status || "-"}</Detail>
            <Detail label={language === "ar" ? "سبب تحرير السعة" : "Capacity release reason"}>{row.capacity_release_reason || "-"}</Detail>
            <Detail label={language === "ar" ? "رمز QR" : "QR token"} wide>{row.qr_token || (language === "ar" ? "اعتماد الدفع لازم يولد تذكرة QR أولاً." : "Payment approval must generate a QR ticket first.")}</Detail>
          </CardContent>
        </Card>
        <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader><CardTitle className="flex items-center gap-2 text-base font-extrabold"><ReceiptText className="h-4 w-4 text-[hsl(var(--primary))]" />{adminT(language, "common.actions")}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Badge className={cn("rounded-xl capitalize", statusClass(status))}>{adminStatusT(language, status)}</Badge>
            {row.payment_status !== "approved" ? (
              <ConfirmAction title={language === "ar" ? "اعتماد الدفع؟" : "Approve payment?"} description={language === "ar" ? "سيتم تطبيق سياسة اعتماد التسجيل الخاصة بالفعالية." : "The event registration approval policy will be applied."} confirmLabel={language === "ar" ? "اعتماد الدفع" : "Approve payment"} tone="success" onConfirm={() => reviewPayment("approved")}>
                <Button className="h-10 w-full rounded-xl font-bold"><BadgeCheck className="h-4 w-4" /> {language === "ar" ? "اعتماد الدفع" : "Approve payment"}</Button>
              </ConfirmAction>
            ) : null}
            {row.registration_status === "pending_review" ? (
              <ConfirmAction title={language === "ar" ? "اعتماد التسجيل؟" : "Approve registration?"} description={language === "ar" ? "سيتم إصدار التذكرة ورمز QR." : "This issues the ticket and QR code."} confirmLabel={language === "ar" ? "اعتماد التسجيل" : "Approve registration"} tone="success" onConfirm={() => reviewRegistration("approved")}>
                <Button className="h-10 w-full rounded-xl font-bold"><UserCheck className="h-4 w-4" /> {language === "ar" ? "اعتماد التسجيل" : "Approve registration"}</Button>
              </ConfirmAction>
            ) : null}
            {row.payment_status !== "rejected" && row.registration_status !== "rejected" ? (
              <ConfirmAction title={language === "ar" ? "رفض التسجيل؟" : "Reject registration?"} description={language === "ar" ? "سيتم تحرير السعة وعدم إصدار التذكرة." : "This releases capacity and will not issue a ticket."} confirmLabel={language === "ar" ? "رفض" : "Reject"} tone="danger" onConfirm={() => row.payment_status !== "approved" ? reviewPayment("rejected") : reviewRegistration("rejected")}>
                <Button variant="outline" disabled={status === "paid"} className="h-10 w-full rounded-xl font-bold text-red-600"><XCircle className="h-4 w-4" /> {language === "ar" ? "رفض" : "Reject"}</Button>
              </ConfirmAction>
            ) : null}
            {status !== "paid" && (
              <ConfirmAction title={language === "ar" ? "تأكيد دفع هذا الطلب؟" : "Mark this order paid?"} description={language === "ar" ? "سيتم تحديث الحجز الفعلي وقد يتم إنشاء سجلات دخول العميل." : "This updates the live booking and can generate customer access records."} confirmLabel={adminT(language, "common.markPaid")} tone="success" onConfirm={() => updateStatus("paid")}>
                <Button className="h-10 w-full rounded-xl font-bold"><CheckCircle2 className="h-4 w-4" /> {adminT(language, "common.markPaid")}</Button>
              </ConfirmAction>
            )}
            <ConfirmAction title={language === "ar" ? "استرداد هذا الطلب؟" : "Refund this order?"} description={language === "ar" ? "سيتم تحديث حالة الدفع إلى مسترد." : "This updates payment status to refunded."} confirmLabel={adminT(language, "common.refund")} onConfirm={() => updateStatus("refunded")}>
              <Button variant="outline" className="h-10 w-full rounded-xl font-bold"><ReceiptText className="h-4 w-4" /> {adminT(language, "common.refund")}</Button>
            </ConfirmAction>
            <ConfirmAction title={language === "ar" ? "إلغاء هذا الحجز؟" : "Cancel this booking?"} description={language === "ar" ? "سيتم إلغاء أي رمز QR مرتبط بالحضور." : "This revokes any related attendee QR token."} confirmLabel={adminT(language, "common.cancelBooking")} tone="danger" onConfirm={() => updateStatus("cancelled")}>
              <Button variant="outline" disabled={status === "paid"} className="h-10 w-full rounded-xl font-bold text-red-600"><XCircle className="h-4 w-4" /> {adminT(language, "common.cancelBooking")}</Button>
            </ConfirmAction>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
