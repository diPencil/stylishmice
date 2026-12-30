import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display/card"
import { Progress } from "@/components/ui/feedback/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { adminT } from "@/lib/i18n/admin-translations"
import { formatNumber, formatDate, number, eventImage, eventTitle, eventVenue, formatCompact } from "@/components/admin/overview/overview-data"
import type { OverviewEvent, RevenueTrendMode } from "@/components/admin/overview/overview-data"

export function MetricCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <Card className="rounded-[26px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)]">
      <CardContent className="flex min-h-[124px] items-center gap-5 p-5 md:p-6">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--primary)/0.10)] text-[hsl(var(--primary))]">
          <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-extrabold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#17172f]">{typeof value === "number" ? formatNumber(value) : value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export function BusinessOverviewCard({ eyebrow, title, copy, indicators }: { eyebrow: string; title: string; copy: string; indicators: Array<{ icon: any; label: string; value: string | number }> }) {
  return (
    <section className="overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--secondary))_58%,hsl(var(--primary)))] p-6 text-white shadow-[0_22px_50px_hsl(var(--primary)/0.22)] md:p-7">
      <div className="grid min-h-[160px] gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(420px,0.9fr)] lg:items-center">
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-white/70">{eyebrow}</p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight md:text-[32px]">{title}</h2>
          <p className="mt-3 max-w-3xl text-base font-semibold leading-7 text-white/80">{copy}</p>
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4">
          {indicators.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className="min-w-0 rounded-[22px] bg-white/14 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-sm">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/18">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="truncate text-[11px] font-extrabold uppercase tracking-wider text-white/70">{item.label}</p>
                <p className="mt-1 truncate text-2xl font-extrabold tabular-nums">{typeof item.value === "number" ? formatNumber(item.value) : item.value}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function MiniMetric({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="flex min-h-[104px] flex-col justify-between rounded-2xl bg-[#f8fbff] p-4">
      <Icon className="mb-3 h-5 w-5 text-[hsl(var(--primary))]" />
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 truncate text-base font-extrabold text-[#17172f]">{typeof value === "number" ? formatNumber(value) : value}</p>
    </div>
  )
}

export function InfoGroupCard({ title, subtitle, items }: { title: string; subtitle: string; items: Array<{ icon: any; label: string; value: number }> }) {
  return (
    <Card className="flex h-full flex-col rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(93,58,138,0.07)]">
      <CardHeader className="px-6 pb-3 pt-6">
        <CardTitle className="text-xl font-extrabold">{title}</CardTitle>
        <p className="mt-1 text-sm font-semibold text-slate-400">{subtitle}</p>
      </CardHeader>
      <CardContent className="dashboard-info-grid flex-1 px-6 pb-6">
        {items.map((item, index) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="flex min-h-[76px] items-center gap-4 border-b border-slate-100 py-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--primary)/0.09)] text-[hsl(var(--primary))]">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words text-xs font-extrabold uppercase leading-5 tracking-wider text-slate-400">{item.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-[#17172f]">{formatNumber(item.value)}</p>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

export function PulseRow({ label, value, percent }: { label: string; value: number; percent: number }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_72px_58px] items-center gap-3 text-sm font-bold">
      <span className="break-words text-slate-500">{label}</span>
      <span className="text-center tabular-nums text-[#17172f]">{formatNumber(value)}</span>
      <span className="justify-self-end rounded-lg bg-[#f8f5fb] px-2 py-1 text-center tabular-nums text-slate-500">{Math.min(percent, 100)}%</span>
    </div>
  )
}

export function DateBlock({ label, date, time }: { label: string; date: string; time: string }) {
  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 text-[11px] font-black text-slate-600">{date}</p>
      <p className="text-[10px] font-bold text-slate-400">{time || "-"}</p>
    </div>
  )
}

export function Status({ value }: { value?: string }) {
  const normalized = String(value || "pending").replaceAll("_", " ")
  const good = ["approved", "paid", "published", "checked in", "sent"].includes(normalized)
  const bad = ["rejected", "cancelled", "canceled", "refunded", "disabled"].includes(normalized)
  return (
    <Badge className={`${good ? "bg-emerald-50 text-emerald-700" : bad ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"} rounded-xl px-3 py-1 text-xs font-extrabold capitalize hover:bg-current/0`}>
      {normalized}
    </Badge>
  )
}

export function SideStatCard({ icon: Icon, label, value, hint }: { icon: any; label: string; value: string | number; hint: string }) {
  return (
    <Card className="h-full rounded-[24px] border-0 bg-white shadow-[0_14px_30px_rgba(93,58,138,0.06)]">
      <CardContent className="flex h-full min-h-[118px] items-center gap-4 p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--primary)/0.10)] text-[hsl(var(--primary))]">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="break-words text-xs font-extrabold uppercase leading-5 tracking-wider text-slate-400">{label}</p>
          <p className="mt-1 truncate text-xl font-extrabold text-[#17172f]">{typeof value === "number" ? formatNumber(value) : value}</p>
          <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-slate-400">{hint}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export function EventCard({ event, language }: { event: OverviewEvent; language: "ar" | "en" }) {
  const start = formatDate(event.starts_at, language)
  const registrations = number(event.registrations_count)
  const capacity = number(event.max_attendees || event.venue_capacity || event.capacity)
  const bookedPercent = capacity ? Math.min(100, Math.round((registrations / capacity) * 100)) : 0
  const image = eventImage(event)

  return (
    <Link href={`/admin/events/${event.id}`} className="group overflow-hidden rounded-[24px] border border-slate-100 bg-[#f8fbff] p-4 transition hover:-translate-y-0.5 hover:shadow-[0_16px_35px_rgba(15,23,42,0.10)]">
      <div className="relative h-40 overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,hsl(var(--secondary)),hsl(var(--primary)),hsl(var(--brand-purple)))]">
        {image ? <img src={image} alt={eventTitle(event, language)} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : null}
        <div className="absolute left-3 top-3">
          <Badge className="rounded-xl bg-white/85 px-3 py-1 text-[11px] font-extrabold text-[hsl(var(--primary))] hover:bg-white/85">{event.type || "Event"}</Badge>
        </div>
      </div>
      <div className="pt-4">
        <h3 className="line-clamp-2 min-h-12 text-base font-extrabold leading-6 text-[#17172f]">{eventTitle(event, language)}</h3>
        <p className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-slate-400">{eventVenue(event) || "-"}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <DateBlock label={adminT(language, "events.start") || "Start"} date={start.date} time={start.time} />
          <div className="min-w-[82px] text-end">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{adminT(language, "overview.booked") || "Booked"}</p>
            <p className="text-sm font-black text-[#17172f]">{formatNumber(registrations)} / {formatNumber(capacity)}</p>
          </div>
        </div>
        <Progress value={bookedPercent} className="mt-3 h-2 bg-white [&>div]:bg-[hsl(var(--primary))]" />
      </div>
    </Link>
  )
}

export function RevenueTrendCard({ title, subtitle, points, mode, onModeChange, language }: { title: string; subtitle: string; points: any[]; mode: RevenueTrendMode; onModeChange: (value: RevenueTrendMode) => void; language: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const chartWidth = 900
  const chartHeight = 330
  const left = 58
  const right = 18
  const top = 30
  const bottom = 48
  const plotWidth = chartWidth - left - right
  const plotHeight = chartHeight - top - bottom
  const maxValue = Math.max(...points.flatMap((point) => [number(point.value), number(point.average), number(point.orders)]), 1)
  const chartPoints = points.map((point, index) => ({ ...point, x: left + (plotWidth / Math.max(points.length - 1, 1)) * index }))
  const series = [
    { key: "value", label: language === "ar" ? "الإيرادات" : "Revenue", color: "hsl(var(--primary))", fill: true },
    { key: "orders", label: language === "ar" ? "الطلبات المدفوعة" : "Paid orders", color: "#0f172a", fill: false },
    { key: "average", label: language === "ar" ? "متوسط الطلب" : "Average order", color: "hsl(var(--brand-purple))", fill: false },
  ]
  const seriesPoints = series.map((item) => {
    const values = chartPoints.map((point) => {
      const raw = number(point[item.key])
      return { ...point, raw, y: top + plotHeight - (raw / maxValue) * plotHeight }
    })
    const path = values.map((point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`
      const previous = values[index - 1]
      const midX = (previous.x + point.x) / 2
      return `C ${midX} ${previous.y}, ${midX} ${point.y}, ${point.x} ${point.y}`
    }).join(" ")
    return { ...item, values, path, area: `${path} L ${values[values.length - 1]?.x || left} ${chartHeight - bottom} L ${left} ${chartHeight - bottom} Z` }
  })
  const activePoint = activeIndex === null ? null : chartPoints[activeIndex]

  return (
    <Card className="min-w-0 overflow-hidden rounded-[30px] border-0 bg-white shadow-[0_18px_45px_rgba(93,58,138,0.08)]">
      <CardHeader className="flex flex-row items-start justify-between gap-4 px-6 pb-0 pt-6">
        <div>
          <CardTitle className="text-xl font-extrabold text-[#17172f]">{title}</CardTitle>
          <p className="mt-2 text-sm font-semibold leading-6 text-slate-400">{subtitle}</p>
        </div>
        <Select value={mode} onValueChange={(value) => onModeChange(value as RevenueTrendMode)}>
          <SelectTrigger className="h-10 w-[142px] rounded-2xl border-0 bg-[#f8fbff] px-4 text-sm font-extrabold text-[#17172f] shadow-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="monthly">{language === "ar" ? "شهري" : "Monthly"}</SelectItem>
            <SelectItem value="yearly">{language === "ar" ? "سنوي" : "Yearly"}</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-6 pb-6 pt-4">
        <div className="mb-4 flex flex-wrap gap-2">
          {series.map((item) => (
            <span key={item.key} className="inline-flex items-center gap-2 rounded-full bg-[#f8fbff] px-3 py-1 text-[11px] font-extrabold text-slate-500">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
        <div className="relative" onMouseLeave={() => setActiveIndex(null)}>
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-[320px] w-full overflow-visible" role="img" aria-label={title}>
            <defs>
              <linearGradient id="revenueTrendArea" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.22" />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.03" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
              const y = top + plotHeight - tick * plotHeight
              return (
                <g key={tick}>
                  <line x1={left} x2={chartWidth - right} y1={y} y2={y} stroke="#e8eef7" strokeDasharray="7 10" />
                  <text x={left - 14} y={y + 4} textAnchor="end" className="fill-[hsl(var(--primary))] text-[11px] font-bold">{formatCompact(maxValue * tick)}</text>
                </g>
              )
            })}
            {chartPoints.map((point) => <line key={`v-${point.label}`} x1={point.x} x2={point.x} y1={top} y2={chartHeight - bottom} stroke="#e6edf7" strokeDasharray="7 10" />)}
            {seriesPoints.map((item) => item.fill ? <path key={`${item.key}-area`} d={item.area} fill="url(#revenueTrendArea)" /> : null)}
            {seriesPoints.map((item) => <path key={item.key} d={item.path} fill="none" stroke={item.color} strokeLinecap="round" strokeWidth={item.key === "value" ? 4 : 3} />)}
            {seriesPoints.map((item) => item.values.map((point) => <circle key={`${item.key}-${point.label}`} cx={point.x} cy={point.y} r={item.key === "value" ? 5 : 4} fill="white" stroke={item.color} strokeWidth="2.5" />))}
            {activePoint ? <line x1={activePoint.x} x2={activePoint.x} y1={top} y2={chartHeight - bottom} stroke="#94a3b8" strokeDasharray="4 7" strokeWidth="1.5" /> : null}
            {chartPoints.map((point, index) => {
              const step = plotWidth / Math.max(points.length - 1, 1)
              return (
                <g key={point.label}>
                  <rect x={point.x - step / 2} y={top} width={step} height={plotHeight} fill="transparent" onMouseEnter={() => setActiveIndex(index)} onMouseMove={() => setActiveIndex(index)} />
                  <text x={point.x} y={chartHeight - 14} textAnchor="middle" className="fill-slate-400 text-[11px] font-bold">{point.label}</text>
                </g>
              )
            })}
          </svg>
          {activePoint ? (
            <div className="pointer-events-none absolute top-4 min-w-[190px] rounded-2xl border border-slate-100 bg-white/95 p-3 text-xs shadow-[0_16px_35px_rgba(15,23,42,0.14)]" style={{ left: `${Math.min(78, Math.max(8, (activePoint.x / chartWidth) * 100))}%`, transform: "translateX(-35%)" }}>
              <p className="mb-2 font-extrabold text-[#17172f]">{activePoint.label}</p>
              {series.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 py-1 font-bold text-slate-500">
                  <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />{item.label}</span>
                  <span className="text-[#17172f]">{item.key === "orders" ? formatNumber(activePoint[item.key]) : formatCompact(activePoint[item.key])}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

export function QuickAction({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) {
  return (
    <Button asChild variant="ghost" className="h-11 w-full justify-between rounded-2xl bg-[#f8fbff] px-4 text-sm font-extrabold text-slate-600 hover:bg-[hsl(var(--primary)/0.10)] hover:text-[hsl(var(--primary))]">
      <Link href={href}>
        <span className="flex min-w-0 items-center gap-2"><Icon className="h-4 w-4 shrink-0" /><span className="truncate">{label}</span></span>
        <ArrowUpRight className="quick-action-arrow h-4 w-4 shrink-0" />
      </Link>
    </Button>
  )
}

export function EmptyLine({ text }: { text: string }) {
  return <div className="rounded-2xl bg-[#f8fbff] p-5 text-sm font-semibold text-slate-400">{text}</div>
}
