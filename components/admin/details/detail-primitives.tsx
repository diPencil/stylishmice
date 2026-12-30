import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent } from "@/components/ui/display/card"
import { cn } from "@/lib/utils"

export type DetailState<T> = {
  loading: boolean
  error: string
  data: T | null
}

export function emptyState<T>(): DetailState<T> {
  return { loading: true, error: "", data: null }
}

export function value(row: any, ...keys: string[]) {
  for (const key of keys) {
    if (row?.[key] !== undefined && row?.[key] !== null && row?.[key] !== "") return row[key]
  }
  return ""
}

export function eventTitle(row: any) {
  return value(row, "event_title_en", "title_en", "titleEn") || "Untitled event"
}

export function money(amount: unknown, currency = "USD") {
  const numeric = Number(amount || 0)
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(numeric)
}

export function statusClass(status: string) {
  if (["paid", "approved", "published", "checked in", "sent", "active"].includes(status)) return "bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
  if (["pending", "pending_payment", "pending_verification", "pending_review", "waiting", "draft"].includes(status)) return "bg-amber-50 text-amber-700 hover:bg-amber-50"
  if (["refunded", "ready", "used"].includes(status)) return "bg-slate-100 text-slate-600 hover:bg-slate-100"
  return "bg-red-50 text-red-700 hover:bg-red-50"
}

export function PageState({ backHref, backLabel, loading, error }: { backHref: string; backLabel: string; loading: boolean; error: string }) {
  return (
    <div className="space-y-5">
      <BackButton href={backHref} label={backLabel} />
      <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
        <CardContent className="p-8">
          <p className="text-base font-extrabold text-[#17172f]">{loading ? "Loading live data..." : "Could not load this record"}</p>
          {error ? <p className="mt-2 text-sm font-semibold text-red-500">{error}</p> : null}
        </CardContent>
      </Card>
    </div>
  )
}

export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="ghost" className="h-10 rounded-2xl bg-white px-4 font-bold">
      <Link href={href}>
        <ArrowLeft className="h-4 w-4" />
        {label}
      </Link>
    </Button>
  )
}

export function Metric({ label, value: metricValue, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <Card className="rounded-2xl border-0 bg-slate-50">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[hsl(var(--primary)/0.10)] text-[hsl(var(--primary))]">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="truncate text-sm font-extrabold text-[#17172f]">{metricValue}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export function Detail({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("rounded-2xl bg-slate-50 p-4", wide && "md:col-span-2")}>
      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">{label}</p>
      <div className="mt-1 whitespace-pre-line text-sm font-extrabold leading-6 text-[#17172f]">{children || "-"}</div>
    </div>
  )
}

export function Hero({ badge, title, subtitle }: { badge: string; title: string; subtitle: string }) {
  return (
    <section className="overflow-hidden rounded-[30px] bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
      <div className="bg-[linear-gradient(135deg,hsl(var(--secondary)),hsl(var(--primary)),hsl(var(--brand-purple)))] p-6 text-white md:p-8">
        <Badge className="rounded-xl bg-white/20 text-white hover:bg-white/20">{badge}</Badge>
        <h1 className="mt-5 text-2xl font-extrabold md:text-2xl">{title}</h1>
        <p className="mt-2 text-sm font-semibold text-white/75">{subtitle}</p>
      </div>
    </section>
  )
}

function DetailMini({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{label}</p>
      <div className="text-xs font-extrabold text-[#17172f] md:text-sm">{value}</div>
    </div>
  )
}
