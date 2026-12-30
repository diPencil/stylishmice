import { useEffect, useState } from "react"
import { BadgeCheck, CalendarDays, FileText, IdCard, Mail, QrCode, Ticket, UserCheck } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display/card"
import { useAdminPermissions } from "@/components/admin/layout/admin-shell"
import { TableDateTime } from "@/components/admin/shared/table-date-time"
import { platformApi } from "@/lib/platform-api"
import { useLanguage } from "@/components/providers/language-provider"
import { adminStatusT, adminT } from "@/lib/i18n/admin-translations"
import type { DetailState } from "@/components/admin/details/detail-primitives"
import { emptyState, PageState, BackButton, Hero, eventTitle, Metric, Detail } from "@/components/admin/details/detail-primitives"

export function LiveAttendeeDetailPage({ id }: { id: string }) {
  const { language } = useLanguage()
  const { can } = useAdminPermissions()
  const canCheckIn = can("checkin.manage")
  const canManageCertificates = can("certificates.manage")
  const [state, setState] = useState<DetailState<any>>(emptyState)

  async function load(active = true) {
    try {
      const data = await platformApi.getAttendee(id)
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
  if (state.loading || state.error || !row) return <PageState backHref="/admin/attendees" backLabel={language === "ar" ? "رجوع للحضور" : "Back to Attendees"} loading={state.loading} error={state.error} />
  const attendanceHistory = Array.isArray(row.attendance_history) ? row.attendance_history : []

  async function checkIn() {
    try {
      await platformApi.checkin(row.qr_token)
      await load()
      toast.success(language === "ar" ? "تم تسجيل الحضور" : "Attendee checked in", { description: row.full_name })
    } catch (error) {
      toast.error(language === "ar" ? "فشل تسجيل الحضور" : "Check-in failed", { description: error instanceof Error ? error.message : (language === "ar" ? "تعذر تسجيل حضور العميل." : "Could not check in attendee.") })
    }
  }

  async function issueCertificate() {
    try {
      await platformApi.issueCertificate({ attendeeId: row.id, templateKey: "default" })
      await load()
      toast.success(language === "ar" ? "تم إصدار الشهادة" : "Certificate issued", { description: row.full_name })
    } catch (error) {
      toast.error(language === "ar" ? "فشل إصدار الشهادة" : "Certificate failed", { description: error instanceof Error ? error.message : (language === "ar" ? "تعذر إصدار الشهادة." : "Could not issue certificate.") })
    }
  }

  return (
    <div className="space-y-5">
      <BackButton href="/admin/attendees" label={language === "ar" ? "رجوع للحضور" : "Back to Attendees"} />
      <Hero badge={row.qr_status || "attendee"} title={row.full_name} subtitle={eventTitle(row)} />
      <div className="grid gap-4 md:grid-cols-5">
        <Metric label={adminT(language, "common.ticket")} value={row.ticket_name_en || "-"} icon={Ticket} />
        <Metric label={language === "ar" ? "رقم الحضور" : "Attendee No."} value={row.attendee_number || "-"} icon={IdCard} />
        <Metric label="QR" value={row.qr_status || "-"} icon={QrCode} />
        <Metric label={language === "ar" ? "أيام الحضور" : "Attendance Days"} value={String(row.days_attended || attendanceHistory.length || 0)} icon={CalendarDays} />
        <Metric label={adminT(language, "attendees.certificate")} value={adminStatusT(language, row.certificate_status || "pending")} icon={BadgeCheck} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader><CardTitle className="text-base font-extrabold">{language === "ar" ? "تفاصيل الحضور" : "Attendee Details"}</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Detail label={language === "ar" ? "البريد الإلكتروني" : "Email"}>{row.email}</Detail>
            <Detail label={language === "ar" ? "الهاتف" : "Phone"}>{row.phone}</Detail>
            <Detail label={adminT(language, "status.registered")}><TableDateTime value={row.created_at} /></Detail>
            <Detail label={adminT(language, "attendees.checkin")}><TableDateTime value={row.checked_in_at} /></Detail>
            <Detail label={language === "ar" ? "رقم التذكرة" : "Ticket number"}>{row.ticket_number || "-"}</Detail>
            <Detail label={language === "ar" ? "رقم الكارت" : "Card number"}>{row.card_number || "-"}</Detail>
            <Detail label={language === "ar" ? "رمز QR" : "QR token"} wide>{row.qr_token}</Detail>
          </CardContent>
        </Card>
        <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader><CardTitle className="text-base font-extrabold">{adminT(language, "overview.quickActions")}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {canCheckIn && <Button onClick={checkIn} className="h-10 w-full rounded-xl bg-[hsl(var(--primary))] font-bold text-white"><UserCheck className="h-4 w-4" /> {adminT(language, "attendees.checkin")}</Button>}
            {canManageCertificates && <Button onClick={issueCertificate} variant="outline" className="h-10 w-full rounded-xl font-bold"><BadgeCheck className="h-4 w-4" /> {adminT(language, "certificates.sendCertificate")}</Button>}
            {row.email ? (
              <Button variant="outline" className="h-10 w-full rounded-xl font-bold" onClick={() => { window.location.href = `mailto:${row.email}` }}><Mail className="h-4 w-4" /> {language === "ar" ? "إرسال بريد للحضور" : "Email attendee"}</Button>
            ) : (
              <Button variant="outline" disabled className="h-10 w-full rounded-xl font-bold"><Mail className="h-4 w-4" /> {language === "ar" ? "لا يوجد بريد للحضور" : "No attendee email"}</Button>
            )}
            {canManageCertificates && (
              <>
                 <Button
                   variant="outline"
                   className="h-10 w-full rounded-xl font-bold"
                   disabled={row.certificate_status === 'pending' || !row.certificate_status}
                   onClick={() => window.location.href = `/admin/certificates/${row.id}`}
                 >
                   <FileText className="h-4 w-4" /> {language === "ar" ? "عرض الشهادة" : "View Certificate"}
                 </Button>
                 <Button
                   variant="outline"
                   className="h-10 w-full rounded-xl font-bold"
                   disabled={!row.card_number}
                   onClick={() => window.location.href = `/admin/certificates/cards/${row.id}`}
                 >
                   <IdCard className="h-4 w-4" /> {language === "ar" ? "عرض الكارت" : "View Card"}
                 </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <Card className="overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
        <CardHeader>
          <CardTitle className="text-base font-extrabold">{language === "ar" ? "سجل الحضور اليومي" : "Daily Attendance History"}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {attendanceHistory.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-slate-50 text-xs font-black uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-5 py-3 text-start">{language === "ar" ? "اليوم" : "Date"}</th>
                    <th className="px-5 py-3 text-start">{language === "ar" ? "أول حضور" : "First Check-in"}</th>
                    <th className="px-5 py-3 text-start">{language === "ar" ? "آخر حضور" : "Last Check-in"}</th>
                    <th className="px-5 py-3 text-start">{language === "ar" ? "الطريقة" : "Method"}</th>
                    <th className="px-5 py-3 text-start">{language === "ar" ? "بواسطة" : "By"}</th>
                    <th className="px-5 py-3 text-start">{language === "ar" ? "العدد" : "Count"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendanceHistory.map((item: any) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4 font-extrabold text-slate-900" dir="ltr">{item.checkin_date || "-"}</td>
                      <td className="px-5 py-4 font-bold text-slate-600"><TableDateTime value={item.first_checked_in_at} /></td>
                      <td className="px-5 py-4 font-bold text-slate-600"><TableDateTime value={item.last_checked_in_at} /></td>
                      <td className="px-5 py-4">
                        <Badge variant="outline" className="rounded-full">
                          {item.last_source === "scan" ? (language === "ar" ? "مسح QR" : "QR scan") : item.last_source === "manual" ? (language === "ar" ? "إدخال يدوي" : "Manual token") : "-"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-600">{item.last_scanned_by_name || item.first_scanned_by_name || "-"}</td>
                      <td className="px-5 py-4 font-extrabold text-slate-900" dir="ltr">{Number(item.checkin_count || 1).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 text-sm font-bold text-slate-500">{language === "ar" ? "لا يوجد حضور يومي مسجل لهذا العميل بعد." : "No daily attendance has been recorded for this attendee yet."}</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
