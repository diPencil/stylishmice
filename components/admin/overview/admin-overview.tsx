import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { AlertCircle, BadgeCheck, CalendarDays, ClipboardCheck, ClipboardList, Clock3, FileBadge, MessageSquareText, QrCode, ReceiptText, Send, Star, Ticket, Users } from "lucide-react"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display/card"
import { Progress } from "@/components/ui/feedback/progress"
import { useAdminPermissions } from "@/components/admin/layout/admin-shell"
import { useLanguage } from "@/components/providers/language-provider"
import { adminStatusT, adminT } from "@/lib/i18n/admin-translations"
import { canAny } from "@/lib/identity/admin-permissions"
import { platformApi } from "@/lib/platform-api"
import type { OverviewEvent, RevenueTrendMode } from "@/components/admin/overview/overview-data"
import { emptyState, normalizeList, buildOverviewState, formatDate, buildEventCalendar, formatNumber, buildRevenueTrend, eventImage, eventTitle, eventVenue, number } from "@/components/admin/overview/overview-data"
import { BusinessOverviewCard, MetricCard, SideStatCard, PulseRow, RevenueTrendCard, InfoGroupCard, DateBlock, Status, EmptyLine, MiniMetric, EventCard, QuickAction } from "@/components/admin/overview/overview-cards"

export default function AdminOverviewPage() {
  const { language } = useLanguage()
  const { permissions } = useAdminPermissions()
  const [revenueMode, setRevenueMode] = useState<RevenueTrendMode>("monthly")
  const [state, setState] = useState<any>({ ...emptyState, loading: true })

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      const safe = async (task: Promise<any>, fallback: any) => task.catch(() => fallback)
      const [events, registrations, attendees, tickets, reviews, certificateDelivery, ticketPerformance, summary] =
        await Promise.all([
          safe(platformApi.listEvents({ includeDeleted: true }), []),
          safe(platformApi.listRegistrations({ limit: 1000 }), []),
          safe(platformApi.listAttendees(), []),
          safe(platformApi.listTickets(), []),
          safe(platformApi.listReviews(), []),
          safe(platformApi.listCertificateDelivery(), []),
          safe(platformApi.reportTicketPerformance(), []),
          safe(platformApi.reportSummary(), emptyState.summary),
        ])

      if (!active) return
      setState({
        loading: false,
        events: normalizeList(events),
        registrations: normalizeList(registrations),
        attendees: normalizeList(attendees),
        tickets: normalizeList(tickets),
        reviews: normalizeList(reviews),
        certificateDelivery: normalizeList(certificateDelivery),
        ticketPerformance: normalizeList(ticketPerformance),
        summary: summary || emptyState.summary,
      })
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  const computed = useMemo(() => buildOverviewState(state), [state])
  const nextEventDate = formatDate(computed.nextEvent?.starts_at, language)
  const nextEventEndDate = formatDate(computed.nextEvent?.ends_at, language)
  const eventCalendar = buildEventCalendar(computed.nextEvent)
  const ticketSoldPercent = computed.ticketQuota ? Math.min(100, Math.round((computed.ticketsSold / computed.ticketQuota) * 100)) : 0

  const metricCards = [
    { label: adminT(language, "overview.totalEvents") || "Total Events", value: computed.eventsCount, icon: CalendarDays },
    { label: adminT(language, "overview.registrations") || "Registrations", value: computed.registrations, icon: Users },
    { label: adminT(language, "overview.ticketsSold") || "Tickets Sold", value: computed.ticketsSold, icon: Ticket },
    { label: adminT(language, "overview.seats") || "Seats", value: computed.seats, icon: Ticket },
  ]

  const eventStatusCards = [
    { label: adminT(language, "overview.activeEvents") || "Active events", value: computed.activeEvents, icon: CalendarDays },
    { label: adminT(language, "overview.draftEvents") || "Draft events", value: computed.draftEvents, icon: FileBadge },
    { label: adminT(language, "overview.upcomingEvents") || "Upcoming events", value: computed.upcoming.length, icon: Clock3 },
    { label: adminT(language, "overview.disabledEvents") || "Disabled events", value: computed.disabledEvents, icon: AlertCircle },
  ]

  const canManageEvents = canAny(permissions, ["events.manage"])
  const quickActions = [
    canManageEvents && { href: "/admin/events/create", label: adminT(language, "common.createEvent") || "Create Event", icon: CalendarDays },
    canAny(permissions, ["registrations.manage"]) && {
      href: "/admin/registrations",
      label: adminT(language, "overview.reviewRegistrations") || "Review registrations",
      icon: ClipboardList,
    },
    canAny(permissions, ["registrations.manage", "payments.verify"]) && {
      href: "/admin/orders",
      label: adminT(language, "overview.reviewPayments") || "Review payments",
      icon: ReceiptText,
    },
    canAny(permissions, ["checkin.manage"]) && { href: "/admin/checkin", label: adminT(language, "overview.openCheckin") || "Open check-in", icon: QrCode },
    canAny(permissions, ["certificates.manage"]) && {
      href: "/admin/certificates/builder",
      label: adminT(language, "overview.certificateBuilder") || "Certificate builder",
      icon: FileBadge,
    },
    canAny(permissions, ["contact_inquiries.manage"]) && {
      href: "/admin/contact-inquiries",
      label: adminT(language, "overview.contactInquiries") || "Contact inquiries",
      icon: MessageSquareText,
    },
    canAny(permissions, ["reports.view"]) && {
      href: "/admin/reports",
      label: adminT(language, "overview.viewReports") || "View reports",
      icon: ClipboardCheck,
    },
  ].filter((action) => action !== false)

  const businessIndicators = [
    canAny(permissions, ["dashboard.view", "events.manage"]) && {
      label: adminT(language, "overview.businessEvents") || "Events",
      value: state.loading ? "—" : computed.eventsCount,
      icon: CalendarDays,
    },
    canAny(permissions, ["tickets.manage", "registrations.manage", "payments.verify"]) && {
      label: adminT(language, "overview.businessSold") || "Sold",
      value: state.loading ? "—" : computed.ticketsSold,
      icon: Ticket,
    },
    canAny(permissions, ["checkin.manage", "attendees.manage"]) && {
      label: adminT(language, "overview.businessCheckin") || "Check-in",
      value: state.loading ? "—" : `${computed.attendanceRate}%`,
      icon: ClipboardCheck,
    },
    canAny(permissions, ["reviews.view", "reviews.manage"]) && {
      label: adminT(language, "overview.businessRating") || "Rating",
      value: state.loading ? "—" : computed.avgRating ? computed.avgRating.toFixed(1) : "—",
      icon: Star,
    },
  ].filter((indicator) => indicator !== false)

  return (
    <div className="admin-overview-shell pt-2">
      <div className="admin-dashboard-density space-y-7">
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <Badge className="mb-3 rounded-xl bg-[hsl(var(--primary))] px-3 py-1 text-white hover:bg-[hsl(var(--primary))]">
            {adminT(language, "overview.eyebrow") || "Dashboard"}
          </Badge>
          <h1 className="text-xl font-extrabold tracking-tight text-[#17172f] md:text-2xl">
            {adminT(language, "overview.title") || "Dashboard"}
          </h1>
          <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-slate-500 md:text-base">
            {adminT(language, "overview.subtitle") || "Manage events, registrations, tickets, payments, and attendees from one place."}
          </p>
        </div>
        {canManageEvents ? (
          <Button asChild className="h-12 rounded-2xl bg-[hsl(var(--primary))] px-5 text-sm font-extrabold text-white shadow-lg shadow-[hsl(var(--primary)/0.20)]">
            <Link href="/admin/events/create">
              <CalendarDays className="h-4 w-4" />
              {adminT(language, "common.createEvent") || "Create Event"}
            </Link>
          </Button>
        ) : null}
      </header>

      <BusinessOverviewCard
        eyebrow={adminT(language, "overview.commandCenter") || "Command Center"}
        title={adminT(language, "overview.businessOverview") || "Business Overview"}
        copy={adminT(language, "overview.businessCopy") || "A unified overview of events, registrations, ticketing, attendance, certificates, and reviews."}
        indicators={businessIndicators}
      />

      <section className="dashboard-metric-grid">
        {metricCards.map((card) => (
          <MetricCard key={card.label} icon={card.icon} label={card.label} value={state.loading ? "-" : card.value} />
        ))}
      </section>

      <section className="dashboard-secondary-grid">
        <SideStatCard icon={Ticket} label={language === "ar" ? "المقاعد المتاحة" : "Capacity left"} value={computed.capacityLeft} hint={language === "ar" ? "مقاعد مفتوحة في الفعاليات النشطة" : "Open seats across active events"} />
        <SideStatCard icon={AlertCircle} label={adminT(language, "overview.pendingPayments") || "Pending payments"} value={computed.pending} hint={language === "ar" ? "حجوزات في انتظار المراجعة" : "Bookings waiting for review"} />
        <SideStatCard icon={ClipboardCheck} label={language === "ar" ? "حضور اليوم" : "Today check-ins"} value={computed.todayCheckIns} hint={language === "ar" ? "تحديثات الحضور المباشر" : "Live attendance updates"} />
      </section>

      <section className="dashboard-analytics-grid">
            <Card className="min-w-0 rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)]">
              <CardHeader className="px-6 pb-3 pt-6">
                <CardTitle className="text-xl font-extrabold">{adminT(language, "overview.ticketSales") || "Ticket Sales"}</CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-6">
                <div
                  className="mx-auto flex h-52 w-52 items-center justify-center rounded-full p-6"
                  style={{
                    background: `conic-gradient(hsl(var(--primary)) 0 ${ticketSoldPercent}%, hsl(var(--secondary)) ${ticketSoldPercent}% ${Math.min(ticketSoldPercent + 10, 100)}%, #eee7f5 ${Math.min(ticketSoldPercent + 10, 100)}% 100%)`,
                  }}
                >
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white">
                    <p className="text-sm font-bold text-slate-400">{language === "ar" ? "مباع" : "Sold"}</p>
                    <p className="text-3xl font-extrabold">{formatNumber(computed.ticketsSold)}</p>
                  </div>
                </div>
                <div className="mt-6 space-y-3.5">
                  <PulseRow label={language === "ar" ? "مباع" : "Sold"} value={computed.ticketsSold} percent={ticketSoldPercent} />
                  <PulseRow label={language === "ar" ? "تم الحضور" : "Checked in"} value={computed.checkedIn} percent={computed.attendanceRate} />
                  <PulseRow label={language === "ar" ? "الشهادات" : "Certificates"} value={computed.certificatesSent} percent={computed.certificateRate} />
                </div>
              </CardContent>
            </Card>

            <RevenueTrendCard
              title={language === "ar" ? "نمو الإيرادات" : "Revenue Growth Trend"}
              subtitle={adminT(language, "overview.revenueTrendCopy") || "Track paid booking revenue and order performance over time."}
              points={buildRevenueTrend(state.registrations, revenueMode)}
              mode={revenueMode}
              onModeChange={setRevenueMode}
              language={language}
            />

            <Card className="min-w-0 overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)]">
              <CardHeader className="px-6 pb-3 pt-6">
                <CardTitle className="text-xl font-extrabold">{adminT(language, "overview.nextEvent") || "Next Event"}</CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-6">
                <div className="relative h-56 w-full overflow-hidden rounded-[22px] bg-[linear-gradient(135deg,hsl(var(--secondary)),hsl(var(--primary)),hsl(var(--brand-purple)))] p-5 text-white">
                  {eventImage(computed.nextEvent) ? <img src={eventImage(computed.nextEvent)} alt={eventTitle(computed.nextEvent, language)} className="absolute inset-0 h-full w-full object-cover opacity-85" /> : null}
                  <div className="relative z-10">
                    <Badge className="rounded-xl bg-white/20 text-white hover:bg-white/20">{computed.nextEvent?.type || adminT(language, "common.event") || "Event"}</Badge>
                    <p className="mt-28 text-sm font-bold opacity-90">{nextEventDate.date} {nextEventDate.time}</p>
                  </div>
                </div>
                <h3 className="mt-5 break-words text-lg font-extrabold leading-7">{eventTitle(computed.nextEvent, language) || (language === "ar" ? "لا توجد فعالية قادمة" : "No upcoming event")}</h3>
                <p className="mt-2 break-words text-sm font-semibold leading-6 text-slate-400">{eventVenue(computed.nextEvent) || (language === "ar" ? "لم يتم تحديد المكان" : "Venue not set")}</p>
                <Button asChild className="mt-5 h-11 rounded-2xl bg-[hsl(var(--primary))] px-5 text-sm font-extrabold text-white">
                  <Link href={computed.nextEvent?.id ? `/admin/events/${computed.nextEvent.id}` : "/admin/events"}>{adminT(language, "overview.viewDetails") || "View Details"}</Link>
                </Button>
              </CardContent>
            </Card>
      </section>

      <section className="dashboard-operations-grid">
            <InfoGroupCard
              title={adminT(language, "overview.eventStatus") || "Event Status"}
              subtitle={language === "ar" ? "الحالة التشغيلية لكل الفعاليات." : "Operational state of all events."}
              items={eventStatusCards}
            />
            <InfoGroupCard
              title={adminT(language, "overview.certificatesCards") || "Certificates & Event Cards"}
              subtitle={language === "ar" ? "حالة التسليم بعد الحضور واعتماد العميل." : "Delivery status after check-in and attendee approval."}
              items={[
                { label: language === "ar" ? "شهادات مرسلة" : "Certificates sent", value: computed.certificatesSent, icon: FileBadge },
                { label: language === "ar" ? "شهادات منتظرة" : "Certificates waiting", value: computed.certificatesWaiting, icon: Clock3 },
                { label: language === "ar" ? "كروت مرسلة" : "Cards sent", value: computed.eventCardsSent, icon: Send },
                { label: language === "ar" ? "كروت جاهزة" : "Cards ready", value: computed.eventCardsReady, icon: BadgeCheck },
              ]}
            />
        <Card className="flex min-w-0 flex-col rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)]">
          <CardHeader className="px-6 pb-3 pt-6">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-xl font-extrabold">{adminT(language, "overview.eventCalendar") || "Event Calendar"}</CardTitle>
              <Badge className="rounded-xl bg-[hsl(var(--primary)/0.10)] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.10)]">{eventCalendar.label || "-"}</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col px-6 pb-6">
            <div className="grid grid-cols-7 gap-2.5 text-center">
              {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span key={`${day}-${index}`} className="text-[11px] font-extrabold text-slate-400">{day}</span>)}
              {eventCalendar.cells.map((cell) => (
                <span key={cell.key} className={[
                  "flex h-11 items-center justify-center rounded-2xl text-sm font-extrabold",
                  cell.day ? "bg-[#f8f5fb] text-slate-500" : "bg-transparent",
                  cell.active ? "bg-[hsl(var(--primary))] text-white shadow-[0_10px_24px_hsl(var(--primary)/0.24)]" : "",
                  cell.today && !cell.active ? "ring-2 ring-[hsl(var(--primary)/0.30)]" : "",
                ].join(" ")}>
                  {cell.day || ""}
                </span>
              ))}
            </div>
            <div className="mt-6 rounded-2xl bg-[#f8fbff] p-5">
              <p className="truncate text-base font-extrabold text-[#17172f]">{eventTitle(computed.nextEvent, language) || "-"}</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <DateBlock label={adminT(language, "events.start") || "Start"} date={nextEventDate.date} time={nextEventDate.time} />
                <DateBlock label={adminT(language, "events.end") || "End"} date={nextEventEndDate.date} time={nextEventEndDate.time} />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="dashboard-activity-grid">
            <Card className="flex flex-col rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)] xl:min-h-[360px]">
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-extrabold">{adminT(language, "overview.recentRegistrations") || "Recent Registrations"}</CardTitle>
                  <p className="mt-1 text-xs font-bold text-slate-400">{language === "ar" ? "آخر طلبات التسجيل والحجز." : "Latest registration and booking requests."}</p>
                </div>
                <Button asChild variant="ghost" className="h-9 rounded-2xl px-3 text-xs font-extrabold text-[hsl(var(--primary))]">
                  <Link href="/admin/registrations">{adminT(language, "overview.viewAll") || "View All"}</Link>
                </Button>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                {computed.latestRegistrations.length ? computed.latestRegistrations.map((item) => {
                  const created = formatDate(item.created_at, language)
                  return (
                    <Link key={item.id || item.registration_number} href={`/admin/orders/${item.id || ""}`} className="grid gap-3 rounded-2xl bg-[#f8fbff] p-3 transition hover:bg-[hsl(var(--primary)/0.08)] md:grid-cols-[150px_1fr_120px_100px] md:items-center">
                      <p className="break-words text-sm font-extrabold text-[#17172f]">{item.registration_number || item.order_number || "-"}</p>
                      <div className="min-w-0">
                  <p className="break-words text-sm font-extrabold">{item.doctor_name || item.customer_name || adminT(language, "common.customer") || "Customer"}</p>
                  <p className="line-clamp-2 text-xs font-bold leading-5 text-slate-400">{eventTitle(item, language)}</p>
                      </div>
                      <Status value={item.payment_status || item.registration_status} />
                      <DateBlock label={language === "ar" ? "تاريخ الإنشاء" : "Created"} date={created.date} time={created.time} />
                    </Link>
                  )
                }) : <EmptyLine text={adminT(language, "overview.noRegistrations") || "No registrations yet."} />}
              </CardContent>
            </Card>

            <Card className="flex flex-col rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)] xl:min-h-[360px]">
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-extrabold">{adminT(language, "overview.recentReviews") || "Recent Reviews"}</CardTitle>
                  <p className="mt-1 text-xs font-bold text-slate-400">{adminT(language, "overview.latestFeedback") || "Latest customer feedback."}</p>
                </div>
                <Button asChild variant="ghost" className="h-9 rounded-2xl px-3 text-xs font-extrabold text-[hsl(var(--primary))]">
                  <Link href="/admin/reviews">{adminT(language, "overview.moderate") || "Moderate"}</Link>
                </Button>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                {computed.latestReviews.length ? computed.latestReviews.map((review) => (
                  <Link key={review.id} href={`/admin/reviews/${review.id}`} className="grid gap-3 rounded-2xl bg-[#f8fbff] p-3 transition hover:bg-[hsl(var(--primary)/0.08)] sm:grid-cols-[1fr_auto] sm:items-center">
                    <div className="min-w-0">
                  <p className="break-words text-sm font-extrabold text-[#17172f]">{review.customer_name || review.attendee_name || (language === "ar" ? "مراجعة عميل" : "Customer review")}</p>
                  <p className="line-clamp-2 text-xs font-bold leading-5 text-slate-400">{eventTitle(review, language) || review.comment || "Event feedback"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-50">
                        <Star className="h-3 w-3 fill-current" />
                        {number(review.rating).toFixed(1)}
                      </Badge>
                      <Status value={review.status} />
                    </div>
                  </Link>
                )) : <EmptyLine text={adminT(language, "overview.noReviews") || "No reviews have been submitted yet."} />}
              </CardContent>
            </Card>

        <Card className="min-w-0 rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)]">
          <CardHeader className="px-6 pb-3 pt-6">
            <CardTitle className="text-xl font-extrabold">{adminT(language, "overview.liveAttendance") || "Live Attendance"}</CardTitle>
            <p className="mt-1 text-sm font-semibold text-slate-400">{language === "ar" ? "تقدم تسجيل الحضور للتذاكر المباعة." : "Check-in progress for sold tickets."}</p>
          </CardHeader>
          <CardContent className="space-y-5 px-6 pb-6">
            <div className="rounded-[22px] bg-[#f8fbff] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">{adminT(language, "overview.attendanceRate") || "Attendance Rate"}</span>
                <span className="text-2xl font-extrabold text-[#17172f]">{computed.attendanceRate}%</span>
              </div>
              <Progress value={computed.attendanceRate} className="h-3 bg-white [&>div]:bg-[hsl(var(--primary))]" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <MiniMetric label={adminT(language, "overview.checkedIn") || "Checked in"} value={computed.checkedIn} icon={ClipboardCheck} />
              <MiniMetric label={adminStatusT(language, "waiting") || "Waiting"} value={computed.notCheckedIn} icon={Clock3} />
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="dashboard-final-grid">
          <Card className="min-w-0 rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)]">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-extrabold">{adminT(language, "overview.availableEvents") || "Available Events"}</CardTitle>
                <p className="mt-1 text-xs font-bold text-slate-400">{adminT(language, "overview.availableEventsCopy") || "Published upcoming event cards ready for registration."}</p>
              </div>
              <Button asChild variant="ghost" className="h-9 rounded-2xl px-3 text-xs font-extrabold text-[hsl(var(--primary))]">
                <Link href="/admin/events">{adminT(language, "overview.viewAll") || "View All"}</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {computed.upcoming.length ? (
                <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">
                  {computed.upcoming.slice(0, 3).map((event: OverviewEvent) => <EventCard key={event.id} event={event} language={language} />)}
                </div>
              ) : (
                <EmptyLine text={language === "ar" ? "لا توجد فعاليات منشورة قادمة حتى الآن." : "No available events yet. Published upcoming events will appear here automatically."} />
              )}
            </CardContent>
          </Card>
          {quickActions.length ? (
            <Card className="quick-actions-card min-w-0 rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)]">
              <CardHeader className="px-6 pb-3 pt-6">
                <CardTitle className="text-xl font-extrabold">{adminT(language, "overview.quickActions") || "Quick Actions"}</CardTitle>
                <p className="mt-1 text-sm font-semibold text-slate-400">{adminT(language, "overview.fastPaths") || "Fast paths for daily admin work."}</p>
              </CardHeader>
              <CardContent className="quick-actions-list grid gap-3 px-6 pb-6">
                {quickActions.map((action) => (
                  <QuickAction key={action.href} href={action.href} label={action.label} icon={action.icon} />
                ))}
              </CardContent>
            </Card>
          ) : null}

      </section>
      </div>
    </div>
  )
}
