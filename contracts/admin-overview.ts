export type AdminOverviewStats = {
  events: number
  publishedEvents: number
  orders: number
  attendees: number
  checkedIn: number
  revenue: number
  pendingReviews: number
}

export type AdminOverview = {
  stats: AdminOverviewStats
  upcomingEvents: Array<{
    id: number
    slug: string
    title_en: string
    title_ar: string
    status: string
    starts_at: string
    ends_at: string
    max_attendees: number | null
  }>
}
