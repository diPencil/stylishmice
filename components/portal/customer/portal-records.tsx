import Link from "next/link"
import { useEffect, useState } from "react"
import { QrCode, Search, Star } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Input } from "@/components/ui/forms/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { useLanguage } from "@/components/providers/language-provider"
import { apiAssetUrl, platformApi } from "@/lib/platform-api"
import { cn } from "@/lib/utils"
import { cardClass, SkeletonGrid, ErrorState, EmptyState, StatusBadge, formatDate, eventTitle, eventImage, formatTime, eventLocation, eventSummary, DetailItem, statusLabel } from "@/components/portal/customer/portal-shared"

export function RecordList({ kind }: { kind: "registrations" | "tickets" | "certificates" | "event-cards" }) {
  const { isRtl } = useLanguage()
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [period, setPeriod] = useState("all")
  const [page, setPage] = useState(1)
  const [state, setState] = useState<any>({ loading: true, rows: [], pagination: { total: 0, page: 1, perPage: 10 } })
  const title = kind === "tickets" ? (isRtl ? "تذاكري" : "My Tickets") : kind === "certificates" ? (isRtl ? "شهاداتي" : "My Certificates") : kind === "event-cards" ? (isRtl ? "كروت الفعالية" : "Event Cards") : (isRtl ? "تسجيلاتي" : "My Registrations")
  useEffect(() => { setPage(1) }, [debouncedSearch, status, period])
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(timer)
  }, [search])
  useEffect(() => {
    const params = { search: debouncedSearch, status: status === "all" ? "" : status, period, page, perPage: 10 }
    const loader = kind === "tickets" ? platformApi.listMyTickets(params) : kind === "certificates" ? platformApi.listMyCertificates(params) : kind === "event-cards" ? platformApi.listMyEventCards(params) : platformApi.listMyRegistrations(params)
    setState((current: any) => ({ ...current, loading: true }))
    loader.then((data: any) => setState({ loading: false, rows: data.data || [], pagination: data.pagination || {} })).catch((error: any) => setState({ loading: false, error, rows: [] }))
  }, [kind, page, period, debouncedSearch, status])
  return (
    <section className="space-y-4">
      <div className={cardClass("p-5")}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div><h2 className="text-2xl font-black">{title}</h2><p className="text-sm font-bold text-slate-500">{isRtl ? "القوائم مفلترة من الخادم حسب حسابك." : "Lists are server-filtered to your account."}</p></div>
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="relative"><Search className="absolute top-3 h-4 w-4 text-slate-400 ltr:left-3 rtl:right-3" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isRtl ? "بحث..." : "Search..."} className="h-11 rounded-2xl border-slate-200 bg-[#f8f5fb] ltr:pl-9 rtl:pr-9" /></div>
            <Select value={status} onValueChange={setStatus}><SelectTrigger className="h-11 rounded-2xl bg-[#f8f5fb]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{isRtl ? "كل الحالات" : "All statuses"}</SelectItem><SelectItem value="approved">{isRtl ? "معتمد" : "Approved"}</SelectItem><SelectItem value="pending_payment">{isRtl ? "بانتظار الدفع" : "Pending payment"}</SelectItem><SelectItem value="pending_verification">{isRtl ? "قيد المراجعة" : "Pending review"}</SelectItem><SelectItem value="rejected">{isRtl ? "مرفوض" : "Rejected"}</SelectItem><SelectItem value="cancelled">{isRtl ? "ملغي" : "Cancelled"}</SelectItem></SelectContent></Select>
            {kind === "registrations" ? <Select value={period} onValueChange={setPeriod}><SelectTrigger className="h-11 rounded-2xl bg-[#f8f5fb]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{isRtl ? "كل المواعيد" : "All dates"}</SelectItem><SelectItem value="upcoming">{isRtl ? "القادمة" : "Upcoming"}</SelectItem><SelectItem value="past">{isRtl ? "السابقة" : "Past"}</SelectItem></SelectContent></Select> : null}
          </div>
        </div>
      </div>
      <div className={cardClass("p-5")}>
        {state.loading ? <SkeletonGrid /> : state.error ? <ErrorState /> : <Records rows={state.rows} empty={isRtl ? "لا توجد بيانات متاحة." : "No records found."} />}
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-slate-500">{isRtl ? "الإجمالي" : "Total"}: {state.pagination?.total || 0}</p>
          <div className="flex gap-2">
            <Button variant="outline" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="h-10 rounded-2xl font-bold">{isRtl ? "السابق" : "Previous"}</Button>
            <Button variant="outline" disabled={page * (state.pagination?.perPage || 10) >= (state.pagination?.total || 0)} onClick={() => setPage((current) => current + 1)} className="h-10 rounded-2xl font-bold">{isRtl ? "التالي" : "Next"}</Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Records({ rows, empty, kind }: { rows: any[]; empty: string; kind?: "records" | "reviews" }) {
  const { isRtl } = useLanguage()
  if (!rows.length) return <EmptyState message={empty} />
  if (kind === "reviews") {
    return (
      <div className="grid gap-3">
        {rows.map((row) => (
          <article key={row.id} className="rounded-2xl border border-slate-100 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-base font-black">{isRtl ? row.event_title_ar : row.event_title_en}</p>
              <StatusBadge value={row.status} />
            </div>
            <div className="mt-2 flex gap-1" dir="ltr">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className={cn("h-4 w-4", star <= Number(row.rating || 0) ? "fill-amber-400 text-amber-400" : "text-slate-200")} />
              ))}
            </div>
            {row.title ? <p className="mt-2 text-sm font-black text-slate-900">{row.title}</p> : null}
            {row.comment ? <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">{row.comment}</p> : null}
            <p className="mt-2 text-xs font-bold text-slate-400">{formatDate(row.created_at)}</p>
          </article>
        ))}
      </div>
    )
  }
  return (
    <div className="grid gap-3">
      {rows.map((row) => (
        <article key={`${row.id}-${row.registration_number || row.ticket_number || row.certificate_number || "record"}`} className="grid gap-4 rounded-2xl border border-slate-100 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <p className="truncate text-base font-black">{isRtl ? row.event_title_ar : row.event_title_en}</p>
            <p className="mt-1 text-sm font-bold text-slate-500"><span dir="ltr">{row.registration_number || row.ticket_number || row.certificate_number || row.card_number}</span> · {formatDate(row.starts_at || row.created_at || row.issued_at || row.card_sent_at)}</p>
            <div className="mt-3 flex flex-wrap gap-2"><StatusBadge value={row.registration_status || row.qr_status || row.certificate_status} />{row.ticket_number ? <Badge className="rounded-full bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.12)]"><span dir="ltr">{row.ticket_number}</span></Badge> : null}</div>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            <Button asChild variant="outline" className="h-10 rounded-2xl font-bold"><Link href={`/dashboard/registrations/${row.registration_id || row.id}`}>{isRtl ? "التفاصيل" : "Details"}</Link></Button>
            {row.ticket_id ? <Button asChild variant="outline" className="h-10 rounded-2xl font-bold"><Link href={`/dashboard/tickets/${row.ticket_id}`}>{isRtl ? "التذكرة" : "Ticket"}</Link></Button> : null}
            {row.certificate_id ? <Button asChild variant="outline" className="h-10 rounded-2xl border-[hsl(var(--primary))] font-bold text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.05)]"><Link href={`/dashboard/certificates/${row.certificate_id}`}>{isRtl ? "عرض الشهادة" : "View Certificate"}</Link></Button> : null}
            {row.card_id ? <Button asChild variant="outline" className="h-10 rounded-2xl border-[hsl(var(--primary))] font-bold text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.05)]"><Link href={`/dashboard/event-cards/${row.card_id}`}>{isRtl ? "عرض الكارت" : "View Event Card"}</Link></Button> : null}
          </div>
        </article>
      ))}
    </div>
  )
}

export function RichRegistrationDetail({ id }: { id: string }) {
  const { isRtl } = useLanguage()
  const [state, setState] = useState<any>({ loading: true })
  useEffect(() => { if (id) platformApi.getMyRegistration(id).then((data) => setState({ loading: false, data })).catch((error) => setState({ loading: false, error })) }, [id])
  if (!id || state.error) return <ErrorState />
  if (state.loading) return <SkeletonGrid />
  const row = state.data
  const title = eventTitle(row, isRtl)
  const image = eventImage(row)
  return (
    <section className="space-y-4">
      <Button asChild variant="outline" className="h-10 rounded-2xl font-bold"><Link href="/dashboard/registrations">{isRtl ? "رجوع" : "Back"}</Link></Button>
      <div className={cardClass("overflow-hidden")}>
        <div className="relative min-h-[280px] bg-gradient-to-br from-[#17172f] to-[hsl(var(--primary))] p-6 text-white">
          {image ? <img src={image} alt={title || ""} className="absolute inset-0 h-full w-full object-cover" /> : null}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
          <div className="relative z-10 flex min-h-[230px] flex-col justify-end">
            <p className="text-sm font-black text-white/80" dir="ltr">{row.registration_number}</p>
            <h2 className="mt-2 max-w-4xl text-2xl font-black">{title}</h2>
            <p className="mt-3 text-sm font-bold text-white/85">{formatDate(row.starts_at)} · {formatTime(row.starts_at)} - {formatTime(row.ends_at)} · {eventLocation(row, isRtl)}</p>
          </div>
        </div>
        <div className="p-5">
          {eventSummary(row, isRtl) ? <p className="max-w-4xl text-sm font-semibold leading-7 text-slate-600">{eventSummary(row, isRtl)}</p> : null}
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <DetailItem label={isRtl ? "حامل التسجيل" : "Registration holder"} value={row.full_name} />
            <DetailItem label={isRtl ? "البريد الإلكتروني" : "Email"} value={row.email} ltr />
            <DetailItem label={isRtl ? "نوع التذكرة" : "Ticket type"} value={isRtl ? row.ticket_name_ar : row.ticket_name_en} />
            <DetailItem label={isRtl ? "حالة التسجيل" : "Registration status"} value={statusLabel(row.registration_status, isRtl)} />
            <DetailItem label={isRtl ? "حالة الدفع" : "Payment status"} value={statusLabel(row.payment_status, isRtl)} />
            <DetailItem label={isRtl ? "المبلغ" : "Amount"} value={`${row.selected_currency || ""} ${Number(row.selected_price || 0).toLocaleString()}`} ltr />
            <DetailItem label={isRtl ? "العنوان" : "Address"} value={isRtl ? row.address_ar || row.city_ar : row.address_en || row.city_en} />
            <DetailItem label={isRtl ? "آخر موعد للتسجيل" : "Registration deadline"} value={formatDate(row.registration_ends_at)} />
            <DetailItem label={isRtl ? "حالة التذكرة" : "Ticket status"} value={row.ticket_id ? statusLabel(row.qr_status || "active", isRtl) : (isRtl ? "غير متاحة بعد" : "Not available yet")} />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {row.ticket_id ? <Button asChild className="h-11 rounded-2xl bg-[hsl(var(--primary))] font-black text-white"><Link href={`/dashboard/tickets/${row.ticket_id}`}>{isRtl ? "عرض التذكرة" : "View Ticket"}</Link></Button> : null}
            {row.certificate_id ? <Button asChild variant="outline" className="h-11 rounded-2xl border-[hsl(var(--primary))] font-black text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.05)]"><Link href={`/dashboard/certificates/${row.certificate_id}`}>{isRtl ? "عرض الشهادة" : "View Certificate"}</Link></Button> : null}
            {row.card_id ? <Button asChild variant="outline" className="h-11 rounded-2xl font-black"><Link href={`/dashboard/event-cards/${row.card_id}`}>{isRtl ? "عرض كارت الفعالية" : "View Event Card"}</Link></Button> : null}
            {row.google_maps_url ? <Button asChild variant="outline" className="h-11 rounded-2xl font-black"><Link href={row.google_maps_url} target="_blank">{isRtl ? "الموقع على الخريطة" : "Open map"}</Link></Button> : null}
          </div>
        </div>
      </div>
    </section>
  )
}

export function SecureTicketDetail({ id }: { id: string }) {
  const { isRtl } = useLanguage()
  const [state, setState] = useState<any>({ loading: true })
  const [qrState, setQrState] = useState<any>({ open: false, loading: false })
  useEffect(() => { if (id) platformApi.getMyTicket(id).then((data) => setState({ loading: false, data })).catch((error) => setState({ loading: false, error })) }, [id])
  if (!id || state.error) return <ErrorState />
  if (state.loading) return <SkeletonGrid />
  const row = state.data
  const qrReady = row.registration_status === "approved" && (row.qr_status || "active") !== "revoked"
  return (
    <section className="space-y-4">
      <Button asChild variant="outline" className="h-10 rounded-2xl font-bold"><Link href="/dashboard/tickets">{isRtl ? "رجوع للتذاكر" : "Back to tickets"}</Link></Button>
      <div className={cardClass("grid gap-5 overflow-hidden p-5 lg:grid-cols-[360px_1fr]")}>
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
          <div className="relative h-56 bg-gradient-to-br from-[#17172f] to-[hsl(var(--primary))]">
            {eventImage(row) ? <img src={eventImage(row)} alt={eventTitle(row, isRtl) || ""} className="absolute inset-0 h-full w-full object-cover" /> : null}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="text-xs font-black uppercase tracking-[0.12em] opacity-80">{isRtl ? "تذكرة دخول" : "Check-in Ticket"}</p>
              <h2 className="mt-1 line-clamp-2 text-lg font-black">{eventTitle(row, isRtl)}</h2>
            </div>
          </div>
          <div className="p-4">
            <StatusBadge value={row.checked_in_at ? "used" : row.qr_status || "active"} />
            <p className="mt-3 text-sm font-black" dir="ltr">{row.ticket_number}</p>
            <Button className="mt-4 h-11 w-full rounded-2xl bg-[hsl(var(--primary))] font-black text-white" disabled={qrState.loading} onClick={async () => { setQrState({ open: true, loading: true }); try { const qr = await platformApi.getMyTicketQr(id); setQrState({ open: true, loading: false, data: qr }) } catch (error) { setQrState({ open: true, loading: false, error: error instanceof Error ? error.message : "QR unavailable" }) } }}>
              <QrCode className="h-4 w-4" />
              {qrReady ? (isRtl ? "عرض رمز الدخول" : "Show Check-in QR") : (isRtl ? "QR متاح بعد الموافقة" : "QR available after approval")}
            </Button>
            {!qrReady ? <p className="mt-3 text-xs font-bold leading-5 text-slate-500">{isRtl ? "سيصبح رمز QR متاحا بعد الموافقة على تسجيلك وإصدار التذكرة، أو بعد إعادة تفعيلها إذا كانت ملغية." : "Your QR code will be available once your registration is approved and your ticket is issued, or after reactivation if cancelled."}</p> : null}
          </div>
        </div>
        <TicketInfo row={row} />
      </div>
      {qrState.open ? <QrOverlay qrState={qrState} onClose={() => setQrState({ open: false, loading: false })} /> : null}
    </section>
  )
}

function QrOverlay({ qrState, onClose }: { qrState: any; onClose: () => void }) {
  const { isRtl } = useLanguage()
  const data = qrState.data || {}
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/80 p-4">
      <div className="w-full max-w-md rounded-[28px] bg-white p-5 text-center shadow-2xl" dir={isRtl ? "rtl" : "ltr"}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-black text-[hsl(var(--primary))]">{isRtl ? "رمز الدخول" : "Check-in QR"}</p>
          <Button variant="ghost" className="h-10 rounded-xl" onClick={onClose}>{isRtl ? "إغلاق" : "Close"}</Button>
        </div>
        {qrState.loading ? <SkeletonGrid /> : qrState.error ? <ErrorState /> : !data.qrPayload ? (
          <div className="mt-4 rounded-2xl bg-amber-50 p-5 text-sm font-bold text-amber-700">{isRtl ? "رمز QR غير متاح بعد. تأكد من الموافقة على تسجيلك وإصدار التذكرة." : "QR code is not available yet. Make sure your registration is approved and your ticket is issued."}</div>
        ) : (
          <div className="mt-4">
            <div className="mx-auto inline-block rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm" dir="ltr">
              <QRCodeSVG value={data.qrPayload || ""} size={260} level="H" />
            </div>
            <h2 className="mt-4 text-lg font-black">{isRtl ? data.eventTitleAr || data.eventTitleEn : data.eventTitleEn || data.eventTitleAr}</h2>
            <p className="mt-2 text-sm font-bold text-slate-500">{isRtl ? "اعرض رمز QR هذا لموظف تسجيل الدخول." : "Present this QR code to the check-in staff."}</p>
            <div className="mt-4 grid gap-2 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-slate-700">
              <span className="text-xs uppercase tracking-[0.12em] text-slate-400">{isRtl ? "رقم التذكرة" : "Ticket number"}</span>
              <span dir="ltr">{data.ticketNumber}</span>
              <span className="mt-2 text-xs uppercase tracking-[0.12em] text-slate-400">{isRtl ? "رمز تسجيل الدخول" : "Check-in token"}</span>
              <span className="break-all text-xs" dir="ltr">{data.qrPayload}</span>
              <span>{data.holderName}</span>
              <span>{formatDate(data.startsAt)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function TicketInfo({ row }: { row: any }) {
  const { isRtl } = useLanguage()
  return <div><p className="text-sm font-black text-[hsl(var(--primary))]" dir="ltr">{row.registration_number}</p><h2 className="mt-2 text-xl font-black">{isRtl ? row.event_title_ar : row.event_title_en}</h2><div className="mt-6 grid gap-3 md:grid-cols-2"><DetailItem label={isRtl ? "حامل التذكرة" : "Ticket holder"} value={row.full_name} /><DetailItem label={isRtl ? "البريد الإلكتروني" : "Email"} value={row.email} ltr /><DetailItem label={isRtl ? "نوع التذكرة" : "Ticket type"} value={isRtl ? row.ticket_name_ar : row.ticket_name_en} /><DetailItem label={isRtl ? "تاريخ الفعالية" : "Event date"} value={formatDate(row.starts_at)} /></div><div className="mt-6 flex flex-wrap gap-3">{row.pdf_url ? <Button asChild className="h-11 rounded-xl bg-[hsl(var(--primary))] font-black"><Link href={apiAssetUrl(row.pdf_url)}>{isRtl ? "تحميل التذكرة" : "Download Ticket"}</Link></Button> : null}{row.card_id ? <Button asChild variant="outline" className="h-11 rounded-xl font-black"><Link href={`/dashboard/event-cards/${row.card_id}`}>{isRtl ? "كارت الفعالية" : "Event Card"}</Link></Button> : null}</div></div>
}
