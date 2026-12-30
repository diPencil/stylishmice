import Link from "next/link"
import { useEffect, useState } from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/overlays/dropdown-menu"
import { useLanguage } from "@/components/providers/language-provider"
import { platformApi } from "@/lib/platform-api"
import { cn } from "@/lib/utils"
import { SkeletonGrid, ErrorState, cardClass, formatDate, formatTime, EmptyState } from "@/components/portal/customer/portal-shared"

function notificationTitle(row: any, isRtl: boolean) {
  return isRtl ? row?.title_ar || row?.title_en : row?.title_en || row?.title_ar
}

function notificationMessage(row: any, isRtl: boolean) {
  return isRtl ? row?.message_ar || row?.message_en : row?.message_en || row?.message_ar
}

export function NotificationBell() {
  const { isRtl } = useLanguage()
  const [state, setState] = useState<any>({ rows: [], unread: 0 })

  const load = () => platformApi.getMyDashboard()
    .then((data) => setState({ rows: data.notifications || [], unread: data.summary?.unreadNotifications || 0 }))
    .catch(() => undefined)

  useEffect(() => {
    load()
  }, [])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-2xl bg-[#f8f5fb]" aria-label={isRtl ? "الإشعارات" : "Notifications"}>
          <Bell className="h-4 w-4" />
          {state.unread ? <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white">{state.unread}</span> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-[320px] rounded-2xl p-2">
        <div className="flex items-center justify-between px-2 py-2">
          <p className="text-sm font-black">{isRtl ? "الإشعارات" : "Notifications"}</p>
          <Link href="/dashboard/notifications" className="text-xs font-black text-[hsl(var(--primary))]">{isRtl ? "عرض الكل" : "View all"}</Link>
        </div>
        {state.rows.length ? state.rows.slice(0, 5).map((row: any) => (
          <DropdownMenuItem key={row.id} asChild className="cursor-pointer rounded-2xl p-3">
            <Link href={row.action_url || "/dashboard/notifications"} onClick={() => platformApi.markMyNotificationRead(row.id).then(load).catch(() => undefined)} className="flex items-start gap-3">
              <span className={cn("mt-1 h-2.5 w-2.5 shrink-0 rounded-full", row.read_at ? "bg-slate-200" : "bg-[hsl(var(--primary))]")} />
              <span className="min-w-0">
                <span className="block text-sm font-black text-[#17172f]">{notificationTitle(row, isRtl)}</span>
                <span className="mt-1 line-clamp-2 block text-xs font-semibold leading-5 text-slate-500">{notificationMessage(row, isRtl)}</span>
              </span>
            </Link>
          </DropdownMenuItem>
        )) : <p className="px-3 py-5 text-center text-sm font-bold text-slate-400">{isRtl ? "لا توجد إشعارات" : "No notifications"}</p>}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function NotificationsPage() {
  const { isRtl } = useLanguage()
  const [state, setState] = useState<any>({ loading: true, rows: [] })
  const load = () => platformApi.listMyNotifications({ perPage: 30 }).then((data) => setState({ loading: false, rows: data.data || [] })).catch((error) => setState({ loading: false, error }))
  useEffect(() => { load() }, [])
  if (state.loading) return <SkeletonGrid />
  if (state.error) return <ErrorState />
  return (
    <section className={cardClass("p-5")}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-black">{isRtl ? "الإشعارات" : "Notifications"}</h2>
          <p className="mt-1 text-sm font-bold text-slate-500">{isRtl ? "تنبيهات التسجيل والدفع والتذاكر والفعاليات." : "Registration, payment, ticket, and event updates."}</p>
        </div>
        <Button variant="outline" className="h-10 rounded-2xl font-black" onClick={async () => { await platformApi.markAllMyNotificationsRead(); await load() }}>{isRtl ? "تعليم الكل كمقروء" : "Mark all read"}</Button>
      </div>
      <div className="mt-5 grid gap-3">
        {state.rows.length ? state.rows.map((row: any) => (
          <div key={row.id} className={cn("flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between", row.read_at ? "border-slate-100 bg-slate-50" : "border-[hsl(var(--primary)/0.22)] bg-[hsl(var(--primary)/0.05)]")}>
            <div className="min-w-0">
              <p className="font-black text-[#17172f]">{notificationTitle(row, isRtl)}</p>
              <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">{notificationMessage(row, isRtl)}</p>
              <p className="mt-1 text-xs font-bold text-slate-400">{formatDate(row.created_at)} · {formatTime(row.created_at)}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {!row.read_at ? <Button variant="outline" className="h-10 rounded-xl font-bold" onClick={async () => { await platformApi.markMyNotificationRead(row.id); await load() }}>{isRtl ? "مقروء" : "Mark read"}</Button> : null}
              {row.action_url ? <Button asChild className="h-10 rounded-xl bg-[hsl(var(--primary))] font-bold text-white"><Link href={row.action_url}>{isRtl ? "فتح" : "Open"}</Link></Button> : null}
            </div>
          </div>
        )) : <EmptyState message={isRtl ? "لا توجد إشعارات بعد." : "No notifications yet."} />}
      </div>
    </section>
  )
}
