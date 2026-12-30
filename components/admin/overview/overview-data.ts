import { apiAssetUrl } from "@/lib/platform-api"

export type RevenueTrendMode = "monthly" | "yearly"

export type OverviewEvent = {
  id: number | string
  starts_at?: string
  registrations_count?: number | string
  max_attendees?: number | string
  venue_capacity?: number | string
  capacity?: number | string
  type?: string
}

export const emptyState = {
  events: [],
  registrations: [],
  attendees: [],
  tickets: [],
  reviews: [],
  certificateDelivery: [],
  ticketPerformance: [],
  summary: { registrations: [], payments: [], revenue: [], certificates: [] },
}

export function normalizeList(value: any) {
  if (Array.isArray(value)) return value
  if (Array.isArray(value?.items)) return value.items
  if (Array.isArray(value?.data)) return value.data
  if (Array.isArray(value?.data?.items)) return value.data.items
  return []
}

export function number(value: any) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function normalizedStatus(value: any) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replaceAll("_", " ")
}

function countStatuses(rows: any[], statuses: string[]) {
  const wanted = new Set(statuses.map(normalizedStatus))
  return rows.reduce((sum, row) => {
    const status = normalizedStatus(row.status)
    return wanted.has(status) ? sum + number(row.count) : sum
  }, 0)
}

function totalCount(rows: any[]) {
  return rows.reduce((sum, row) => sum + number(row.count), 0)
}

function revenueTotals(rows: any[]) {
  return rows.reduce(
    (acc, row) => {
      const currency = String(row.currency || "EGP").toUpperCase()
      const total = number(row.total)
      const paidOrders = number(row.paid_orders)
      acc.total += total
      acc.paidOrders += paidOrders
      acc.byCurrency[currency] = (acc.byCurrency[currency] || 0) + total
      return acc
    },
    { total: 0, paidOrders: 0, byCurrency: {} as Record<string, number> },
  )
}

export function buildOverviewState(state: any) {
  const events = state.events || []
  const registrations = state.registrations || []
  const attendees = state.attendees || []
  const reviews = state.reviews || []
  const delivery = state.certificateDelivery || []
  const ticketPerformance = state.ticketPerformance || []
  const summary = state.summary || emptyState.summary
  const summaryRegistrations = normalizeList(summary.registrations)
  const summaryPayments = normalizeList(summary.payments)
  const summaryRevenue = normalizeList(summary.revenue)
  const summaryCertificates = normalizeList(summary.certificates)
  const revenue = revenueTotals(summaryRevenue)
  const now = Date.now()
  const today = new Date().toDateString()
  const upcoming = events
    .filter((event: any) => !event.deleted_at && ["published", "active"].includes(String(event.status || "published")) && new Date(event.starts_at || event.start_date || now).getTime() >= now - 86400000)
    .sort((a: any, b: any) => new Date(a.starts_at || a.start_date || 0).getTime() - new Date(b.starts_at || b.start_date || 0).getTime())

  const seats = events.reduce((sum: number, event: any) => sum + number(event.max_attendees || event.venue_capacity || event.capacity), 0)
  const registrationsCount = totalCount(summaryRegistrations) || registrations.length
  const approvedRegistrations =
    countStatuses(summaryRegistrations, ["approved", "paid"]) ||
    registrations.filter((item: any) => ["approved", "paid"].includes(normalizedStatus(item.registration_status))).length
  const approvedPayments =
    countStatuses(summaryPayments, ["approved", "paid"]) ||
    registrations.filter((item: any) => ["approved", "paid"].includes(normalizedStatus(item.payment_status || item.order_status))).length
  const pending =
    countStatuses(summaryPayments, ["pending", "pending payment", "pending verification", "waiting", "review"]) ||
    registrations.filter((item: any) => ["pending", "pending payment", "pending verification", "waiting", "review"].includes(normalizedStatus(item.payment_status || item.registration_status || item.order_status))).length
  const cancelled =
    countStatuses(summaryRegistrations, ["cancelled", "canceled"]) ||
    registrations.filter((item: any) => ["cancelled", "canceled"].includes(normalizedStatus(item.registration_status || item.order_status))).length
  const rejectedPayments =
    countStatuses(summaryPayments, ["rejected"]) ||
    registrations.filter((item: any) => normalizedStatus(item.payment_status) === "rejected").length
  const checkedIn = attendees.filter((item: any) => item.checked_in_at || String(item.checkin_status || item.status).includes("checked")).length
  const notCheckedIn = Math.max(registrationsCount - checkedIn, 0)
  const ticketsSold = approvedPayments || approvedRegistrations
  const ticketQuota = ticketPerformance.reduce((sum: number, item: any) => sum + number(item.quota), 0) || seats || 1
  const certificateIssuedSummary = countStatuses(summaryCertificates, ["issued", "sent"])
  const certificatesSent =
    delivery.filter((item: any) => ["sent", "issued"].includes(normalizedStatus(item.certificate_status || item.certificate))).length ||
    certificateIssuedSummary
  const certificatesWaiting = Math.max(checkedIn - certificatesSent, 0)
  const eventCardsSent = delivery.filter((item: any) => item.card_id || item.card_number || item.card_file_url || ["sent", "issued"].includes(normalizedStatus(item.card_status || item.event_card_status || item.event_card))).length
  const eventCardsReady = Math.max(delivery.length - eventCardsSent, 0)
  const latestReviews = [...reviews].sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()).slice(0, 3)
  const avgRating = reviews.length ? reviews.reduce((sum: number, item: any) => sum + number(item.rating), 0) / reviews.length : 0

  return {
    eventsCount: events.filter((event: any) => !event.deleted_at).length,
    upcoming,
    nextEvent: upcoming[0] || {},
    activeEvents: events.filter((event: any) => ["published", "active"].includes(String(event.status))).length,
    draftEvents: events.filter((event: any) => String(event.status) === "draft").length,
    disabledEvents: events.filter((event: any) => ["disabled", "inactive"].includes(String(event.status))).length,
    seats,
    registrations: registrationsCount,
    approved: approvedRegistrations,
    pending,
    paidOrders: revenue.paidOrders || approvedPayments,
    cancelledRegistrations: cancelled,
    rejectedPayments,
    checkedIn,
    notCheckedIn,
    ticketsSold,
    ticketQuota,
    capacityLeft: Math.max(seats - ticketsSold, 0),
    certificatesSent,
    certificatesWaiting,
    eventCardsSent,
    eventCardsReady,
    latestReviews,
    revenue: formatMoneyByCurrency(revenue.byCurrency),
    avgRating,
    todayRegistrations: registrations.filter((item: any) => item.created_at && new Date(item.created_at).toDateString() === today).length,
    todayCheckIns: attendees.filter((item: any) => item.checked_in_at && new Date(item.checked_in_at).toDateString() === today).length,
    attendanceRate: registrationsCount ? Math.round((checkedIn / registrationsCount) * 100) : 0,
    approvalRate: registrationsCount ? Math.round((approvedRegistrations / registrationsCount) * 100) : 0,
    paymentRate: registrationsCount ? Math.round(((revenue.paidOrders || approvedPayments) / registrationsCount) * 100) : 0,
    certificateRate: checkedIn ? Math.round((certificatesSent / checkedIn) * 100) : 0,
    latestRegistrations: [...registrations].sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()).slice(0, 4),
  }
}

export function formatNumber(value: number) {
  return number(value).toLocaleString("en-US")
}

function formatMoneyByCurrency(values: Record<string, number>) {
  const entries = Object.entries(values || {}).filter(([, value]) => number(value) > 0)
  if (!entries.length) return "0"
  return entries.map(([currency, value]) => `${currency} ${formatNumber(value)}`).join(" / ")
}

export function formatDate(value?: string, language = "en") {
  if (!value) return { date: "-", time: "" }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { date: "-", time: "" }
  const locale = language === "ar" ? "ar-EG" : "en-US"
  return {
    date: new Intl.DateTimeFormat(locale, { month: "short", day: "2-digit", year: "numeric" }).format(date),
    time: new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date),
  }
}

export function eventTitle(event: any, language = "en") {
  if (!event) return ""
  return language === "ar"
    ? event.title_ar || event.event_title_ar || event.title_en || event.event_title_en || event.name || ""
    : event.title_en || event.event_title_en || event.title_ar || event.event_title_ar || event.name || ""
}

export function eventVenue(event: any) {
  if (!event) return ""
  return event.venue_name_en || event.venue_name_ar || event.location || event.country_name || ""
}

export function eventImage(event: any) {
  if (!event) return ""
  return apiAssetUrl(event.cover_image_url || event.image_url || event.hero_image_url || event.thumbnail_url || "")
}

export function buildEventCalendar(event: any) {
  const base = event?.starts_at ? new Date(event.starts_at) : new Date()
  const year = base.getFullYear()
  const month = base.getMonth()
  const first = new Date(year, month, 1)
  const total = new Date(year, month + 1, 0).getDate()
  const startOffset = first.getDay()
  const activeDay = event?.starts_at ? base.getDate() : 0
  const today = new Date()
  const cells = []
  for (let index = 0; index < startOffset; index++) cells.push({ key: `blank-${index}`, day: "" })
  for (let day = 1; day <= total; day++) {
    cells.push({
      key: `day-${day}`,
      day,
      active: day === activeDay,
      today: today.getFullYear() === year && today.getMonth() === month && today.getDate() === day,
    })
  }
  return {
    label: new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(base),
    cells: cells.slice(0, 42),
  }
}

export function buildRevenueTrend(registrations: any[], mode: RevenueTrendMode) {
  const months = mode === "yearly" ? 12 : 6
  const now = new Date()
  return Array.from({ length: months }).map((_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1)
    const key = `${date.getFullYear()}-${date.getMonth()}`
    const rows = registrations.filter((item) => {
      const created = new Date(item.created_at || item.paid_at || 0)
      return `${created.getFullYear()}-${created.getMonth()}` === key
    })
    const paidRows = rows.filter((item) => ["approved", "paid"].includes(String(item.payment_status || item.order_status)))
    const revenue = paidRows.reduce((sum, item) => sum + number(item.grand_total || item.total_amount || item.selected_price || item.amount), 0)
    const orders = paidRows.length
    return {
      label: new Intl.DateTimeFormat("en-US", { month: "short" }).format(date),
      value: revenue,
      orders,
      average: orders ? Math.round(revenue / orders) : 0,
    }
  })
}

export function formatCompact(value: number) {
  value = number(value)
  if (value >= 1000000) return `${Math.round(value / 100000) / 10}m`
  if (value >= 1000) return `${Math.round(value / 100) / 10}k`
  return formatNumber(value)
}
