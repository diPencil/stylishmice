import Link from "next/link"
import { useEffect, useState } from "react"
import { BadgeCheck, CalendarDays, FileBadge, Ticket } from "lucide-react"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { useLanguage } from "@/components/providers/language-provider"
import { platformApi } from "@/lib/platform-api"
import { cardClass, eventImage, eventTitle, formatDate, eventLocation, SkeletonGrid, ErrorState, displayName, EmptyState, formatTime, eventSummary, DetailItem, statusLabel } from "@/components/portal/customer/portal-shared"
import { Records } from "@/components/portal/customer/portal-records"

function EventsForYou() {
  const { isRtl } = useLanguage()
  const [state, setState] = useState<any>({ loading: true, rows: [] })
  useEffect(() => {
    platformApi.listMyEventsForYou({ perPage: 6 }).then((data) => setState({ loading: false, rows: data.data || [] })).catch((error) => setState({ loading: false, error }))
  }, [])
  if (state.loading || state.error || !state.rows.length) return null
  return (
    <section className={cardClass("p-5")}>
      <h3 className="text-xl font-black">{isRtl ? "فعاليات تناسب تخصصك" : "Events For You"}</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {state.rows.map((event: any) => {
          const row = {
            event_title_en: event.title_en,
            event_title_ar: event.title_ar,
            event_summary_en: event.summary_en,
            event_summary_ar: event.summary_ar,
            starts_at: event.starts_at,
            ends_at: event.ends_at,
            cover_image_url: event.cover_image_url,
            banner_image_url: event.banner_image_url,
            gallery_json: event.gallery_json,
            venue_name_en: event.venue_name_en,
            venue_name_ar: event.venue_name_ar,
            city_en: event.city_en,
            city_ar: event.city_ar,
          }
          return (
            <Link key={event.id} href={`/events/${event.slug}`} className="overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_18px_35px_rgba(93,58,138,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))]">
              <div className="aspect-[16/10] bg-slate-200">{eventImage(row) ? <img src={eventImage(row)} alt={eventTitle(row, isRtl)} className="h-full w-full object-cover" /> : null}</div>
              <div className="p-4">
                <p className="line-clamp-2 font-black text-[#17172f]">{eventTitle(row, isRtl)}</p>
                <p className="mt-2 text-xs font-bold text-slate-500">{formatDate(event.starts_at)} · {eventLocation(row, isRtl)}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export function Overview({ user }: { user: any }) {
  const { isRtl } = useLanguage()
  const [state, setState] = useState<any>({ loading: true })
  useEffect(() => {
    platformApi.getMyDashboard().then((data) => setState({ loading: false, data })).catch((error) => setState({ loading: false, error }))
  }, [])
  if (state.loading) return <SkeletonGrid />
  if (state.error) return <ErrorState />
  const data = state.data || {}
  const summary = data.summary || {}
  const nextEvent = data.nextEvent
  const pending = data.pendingUpcomingRegistration
  return (
    <div className="space-y-5">
      <section className={cardClass("p-5 sm:p-6")}>
        <p className="text-sm font-extrabold text-[hsl(var(--primary))]">{isRtl ? "مرحبا بعودتك،" : "Welcome back,"}</p>
        <h2 className="mt-1 text-2xl font-black text-[#17172f] sm:text-2xl">{displayName(user)}</h2>
        <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-[#667792]">{isRtl ? "تابع تسجيلاتك وتذاكرك وشهاداتك من مساحة واحدة مرتبطة بمنصة Stylish Holidays." : "Track your registrations, tickets, and certificates from one space connected to Stylish Holidays."}</p>
      </section>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Summary icon={CalendarDays} label={isRtl ? "تسجيلات قادمة" : "Upcoming Registrations"} value={summary.upcomingRegistrations || 0} href="/dashboard/registrations" />
        <Summary icon={Ticket} label={isRtl ? "تذاكر نشطة" : "Active Tickets"} value={summary.activeTickets || 0} href="/dashboard/tickets" />
        <Summary icon={FileBadge} label={isRtl ? "شهادات متاحة" : "Available Certificates"} value={summary.availableCertificates || 0} href="/dashboard/certificates" />
        <Summary icon={BadgeCheck} label={isRtl ? "إجمالي التسجيلات" : "Total Registrations"} value={summary.totalRegistrations || 0} href="/dashboard/registrations" />
      </div>
      <CustomerNextEventCard row={nextEvent} pending={pending} />
      {(user?.role_code || user?.role?.code) === "doctor" ? <EventsForYou /> : null}
      <section className={cardClass("p-5")}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-black">{isRtl ? "أحدث التسجيلات" : "Recent Registrations"}</h3>
            <p className="text-sm font-bold text-slate-500">{isRtl ? "آخر طلباتك على المنصة." : "Your latest activity on the platform."}</p>
          </div>
          <Button asChild variant="outline" className="h-10 rounded-2xl font-bold"><Link href="/dashboard/registrations">{isRtl ? "عرض الكل" : "View all"}</Link></Button>
        </div>
        <div className="mt-5"><Records rows={data.recentRegistrations || []} empty={isRtl ? "لا توجد تسجيلات بعد." : "No registrations yet."} /></div>
      </section>
    </div>
  )
}

function CustomerNextEventCard({ row, pending }: { row?: any; pending?: any }) {
  const { isRtl } = useLanguage()
  const item = row || pending
  const isPending = !row && Boolean(pending)
  if (!item) {
    return <EmptyState message={isRtl ? "لا يوجد حدث قادم بعد." : "No upcoming event yet."} />
  }
  const image = eventImage(item)
  const title = eventTitle(item, isRtl)
  const canShowQr = Boolean(item.ticket_id && item.registration_status === "approved" && (item.qr_status || "active") !== "revoked")

  return (
    <section className={cardClass("overflow-hidden")}>
      <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
        <div className="relative min-h-[300px] bg-gradient-to-br from-[#17172f] to-[hsl(var(--primary))] p-6 text-white">
          {image ? <img src={image} alt={title || ""} className="absolute inset-0 h-full w-full object-cover" /> : null}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-slate-950/5" />
          <div className="relative z-10 flex min-h-[250px] flex-col justify-end">
            <Badge className="mb-4 w-fit rounded-full bg-white/90 text-[hsl(var(--primary))] hover:bg-white/90">
              {isPending ? (isRtl ? "تسجيل قيد المراجعة" : "Under review") : (isRtl ? "الحدث القادم" : "Next Event")}
            </Badge>
            <h3 className="max-w-3xl text-2xl font-black sm:text-3xl">{title}</h3>
            <p className="mt-3 text-sm font-bold text-white/85">{formatDate(item.starts_at)} · {formatTime(item.starts_at)} - {formatTime(item.ends_at)}</p>
          </div>
        </div>
        <div className="p-6">
          {isPending ? <p className="mb-4 rounded-2xl bg-blue-50 p-4 text-sm font-black text-blue-700">{isRtl ? "تسجيلك قيد المراجعة" : "Your registration is under review"}</p> : null}
          {eventSummary(item, isRtl) ? <p className="mb-5 line-clamp-3 text-sm font-semibold leading-6 text-slate-500">{eventSummary(item, isRtl)}</p> : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailItem label={isRtl ? "الموقع" : "Location"} value={eventLocation(item, isRtl)} />
            <DetailItem label={isRtl ? "رقم التسجيل" : "Reference"} value={item.registration_number} ltr />
            <DetailItem label={isRtl ? "حالة التسجيل" : "Registration status"} value={statusLabel(item.registration_status, isRtl)} />
            <DetailItem label={isRtl ? "حالة التذكرة" : "Ticket status"} value={item.ticket_id ? statusLabel(item.qr_status || "active", isRtl) : (isRtl ? "غير متاحة بعد" : "Not available yet")} />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild className="h-11 rounded-2xl bg-[hsl(var(--primary))] font-black text-white">
              <Link href={`/dashboard/registrations/${item.id}`}>{isRtl ? "عرض التسجيل" : "View Registration"}</Link>
            </Button>
            {item.ticket_id ? (
              <Button asChild variant="outline" className="h-11 rounded-2xl font-black">
                <Link href={`/dashboard/tickets/${item.ticket_id}`}>{canShowQr ? (isRtl ? "عرض رمز الدخول" : "Show Check-in QR") : (isRtl ? "عرض التذكرة" : "View Ticket")}</Link>
              </Button>
            ) : null}
            {!canShowQr ? <span className="inline-flex min-h-11 items-center rounded-2xl bg-slate-50 px-4 text-sm font-bold text-slate-500">{isRtl ? "QR متاح بعد الموافقة أو إعادة التفعيل" : "QR available after approval or reactivation"}</span> : null}
          </div>
        </div>
      </div>
    </section>
  )
}

function Summary({ icon: Icon, label, value, href }: { icon: any; label: string; value: number; href: string }) {
  return <Link href={href} className="grid min-h-[126px] rounded-[var(--radius)] border border-white/70 bg-white p-4 shadow-[0_18px_42px_rgba(93,58,138,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(93,58,138,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))]"><Icon className="h-5 w-5 stroke-[1.8]" /></span><p className="mt-3 min-h-10 text-sm font-extrabold leading-5 text-slate-500">{label}</p><p className="mt-1 font-mono text-3xl font-black tabular-nums text-[#020617]">{Number(value || 0).toLocaleString("en")}</p></Link>
}
