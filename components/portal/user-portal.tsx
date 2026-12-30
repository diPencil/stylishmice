"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { CalendarDays, ChevronDown, CircleHelp, ExternalLink, FileBadge, Globe2, Home, IdCard, LogOut, Menu, ShieldCheck, Star, Ticket, UserRound } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/overlays/dropdown-menu"
import { useLanguage } from "@/components/providers/language-provider"
import { clearStoredAuthSession, readStoredAuthToken } from "@/lib/identity/auth-session"
import { platformApi } from "@/lib/platform-api"
import { defaultPlatformTheme, normalizePlatformTheme, platformThemeAssetUrl, readSavedPlatformTheme, resolvePlatformTheme } from "@/lib/platform/platform-theme"
import { cn } from "@/lib/utils"
import type { PlatformThemeSettings } from "@/contracts/platform-settings"
import type { LangText } from "@/components/portal/customer/portal-shared"
import { PortalLoading, displayName, CustomerAvatar, t } from "@/components/portal/customer/portal-shared"
import { NotificationBell, NotificationsPage } from "@/components/portal/customer/portal-notifications"
import { Overview } from "@/components/portal/customer/portal-overview"
import { RecordList, RichRegistrationDetail, SecureTicketDetail } from "@/components/portal/customer/portal-records"
import { Reviews, ProfileWithPhoto, Security, Support } from "@/components/portal/customer/portal-account"

type PortalView = "overview" | "registrations" | "registration-detail" | "tickets" | "ticket-detail" | "certificates" | "event-cards" | "notifications" | "reviews" | "profile" | "security" | "support"

type AuthState = "loading" | "authenticated" | "unauthenticated" | "forbidden"

const navItems = [
  { view: "overview", href: "/dashboard", label: { en: "Overview", ar: "الرئيسية" }, icon: Home },
  { view: "registrations", href: "/dashboard/registrations", label: { en: "My Registrations", ar: "تسجيلاتي" }, icon: CalendarDays },
  { view: "tickets", href: "/dashboard/tickets", label: { en: "My Tickets", ar: "تذاكري" }, icon: Ticket },
  { view: "certificates", href: "/dashboard/certificates", label: { en: "My Certificates", ar: "شهاداتي" }, icon: FileBadge },
  { view: "event-cards", href: "/dashboard/event-cards", label: { en: "Event Cards", ar: "كروت الفعالية" }, icon: IdCard },
  { view: "reviews", href: "/dashboard/reviews", label: { en: "My Reviews", ar: "تقييماتي" }, icon: Star },
  { view: "profile", href: "/dashboard/profile", label: { en: "Profile", ar: "الملف الشخصي" }, icon: UserRound },
  { view: "security", href: "/dashboard/security", label: { en: "Security", ar: "الأمان" }, icon: ShieldCheck },
  { view: "support", href: "/dashboard/support", label: { en: "Support", ar: "الدعم" }, icon: CircleHelp },
] as const

const viewTitles: Record<PortalView, LangText> = {
  overview: { en: "Overview", ar: "الرئيسية" },
  registrations: { en: "My Registrations", ar: "تسجيلاتي" },
  "registration-detail": { en: "Registration Details", ar: "تفاصيل التسجيل" },
  tickets: { en: "My Tickets", ar: "تذاكري" },
  "ticket-detail": { en: "Ticket Details", ar: "تفاصيل التذكرة" },
  certificates: { en: "My Certificates", ar: "شهاداتي" },
  "event-cards": { en: "Event Cards", ar: "كروت الفعالية" },
  notifications: { en: "Notifications", ar: "الإشعارات" },
  reviews: { en: "My Reviews", ar: "تقييماتي" },
  profile: { en: "Profile", ar: "الملف الشخصي" },
  security: { en: "Security", ar: "الأمان" },
  support: { en: "Support", ar: "الدعم" },
}

function token() {
  return readStoredAuthToken()
}

function clearSession() {
  clearStoredAuthSession()
}

export function UserPortal({ view, recordId }: { view: PortalView; recordId?: string }) {
  const router = useRouter()
  const pathname = usePathname() || "/dashboard"
  const { language, setLanguage, isRtl } = useLanguage()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [authState, setAuthState] = useState<AuthState>("loading")
  const [theme, setTheme] = useState<PlatformThemeSettings>(() => defaultPlatformTheme)

  useEffect(() => {
    const syncTheme = (event?: Event) => {
      const detail = event instanceof CustomEvent ? event.detail : null
      setTheme(detail ? normalizePlatformTheme(detail) : readSavedPlatformTheme())
    }
    syncTheme()
    platformApi.getThemeSettings().then((settings) => setTheme((current) => resolvePlatformTheme(settings, current))).catch(() => undefined)
    window.addEventListener("stylish-holidays-theme-settings-updated", syncTheme)
    return () => window.removeEventListener("stylish-holidays-theme-settings-updated", syncTheme)
  }, [])

  useEffect(() => {
    const currentToken = token()
    if (!currentToken) {
      setAuthState("unauthenticated")
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }
    platformApi.me(currentToken)
      .then((currentUser) => {
        const role = currentUser?.role_code || currentUser?.role?.code
        window.localStorage.setItem("stylish-holidays-admin-user", JSON.stringify(currentUser))
        if (["admin", "organizer", "employee", "back_office"].includes(role)) {
          setAuthState("forbidden")
          router.replace("/admin")
          return
        }
        setUser(currentUser)
        setAuthState("authenticated")
      })
      .catch(() => {
        clearSession()
        setAuthState("unauthenticated")
        router.replace(`/login?next=${encodeURIComponent(pathname)}`)
      })
  }, [pathname, router])

  if (authState !== "authenticated") return <PortalLoading isRtl={isRtl} />

  const parentView = view === "registration-detail" ? "registrations" : view === "ticket-detail" ? "tickets" : view
  const current = navItems.find((item) => item.view === parentView) || navItems[0]
  const currentTitle = viewTitles[view] || current.label
  const customerName = displayName(user)
  const logoSrc = platformThemeAssetUrl(isRtl ? theme.logoArUrl : theme.logoEnUrl, isRtl ? "/LogoAR.png" : "/logo.png")
  const projectName = "Stylish Holidays"

  const sidebar = (
    <aside className="flex h-full flex-col bg-white/70 p-5 backdrop-blur-xl">
      <div className="px-2 pb-5 pt-2">
        <Link href="/" className="flex h-16 items-center" aria-label={projectName}>
          <img src={logoSrc} alt={projectName} onError={(event) => { event.currentTarget.src = isRtl ? "/LogoAR.png" : "/logo.png" }} className={cn("h-auto max-h-12 w-full max-w-[190px] object-contain", isRtl ? "object-right" : "object-left")} />
        </Link>
        <div className="mt-4 flex items-center gap-3 rounded-[24px] bg-white p-4 shadow-[0_16px_35px_rgba(93,58,138,0.08)]">
          <CustomerAvatar user={user} className="h-12 w-12" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-extrabold text-[#17172f]">{customerName}</p>
            <p className="truncate text-xs font-bold text-[#8ea0bc]">{isRtl ? "حساب عميل" : "Customer Account"}</p>
          </div>
        </div>
      </div>
      <nav className="admin-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto px-1" aria-label={isRtl ? "تنقل حساب العميل" : "Customer navigation"}>
        <p className="px-3 pb-2 text-[11px] font-black uppercase tracking-[0.16em] text-[#c6d2e3]">{isRtl ? "القائمة" : "Main"}</p>
        {navItems.map((item) => {
          const Icon = item.icon
          const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setDrawerOpen(false)}
              className={cn(
                "group flex min-h-[46px] items-center gap-3 rounded-2xl px-3 text-[13px] font-extrabold text-[#667792] transition hover:bg-white hover:text-[#17172f] hover:shadow-[0_14px_30px_rgba(93,58,138,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))]",
                active && "bg-white text-[#17172f] shadow-[0_14px_30px_rgba(93,58,138,0.09)]",
              )}
            >
              <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl text-[#9aacc5] transition group-hover:bg-[hsl(var(--primary)/0.10)] group-hover:text-[hsl(var(--primary))]", active && "bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))]")}>
                <Icon className="h-4 w-4" />
              </span>
              <span>{t(item.label, isRtl)}</span>
            </Link>
          )
        })}
      </nav>
      <div className="mt-5 space-y-3 px-1">
        <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_35px_rgba(93,58,138,0.08)]">
          <p className="text-sm font-black text-[#17172f]">{isRtl ? "تحتاج مساعدة؟" : "Need help?"}</p>
          <p className="mt-1 text-xs font-bold leading-5 text-[#7b8da8]">{isRtl ? "فريق الدعم جاهز لمتابعة التذاكر والشهادات والتسجيلات." : "Support can help with tickets, certificates, and registrations."}</p>
          <Button asChild variant="outline" className="mt-3 h-10 w-full rounded-2xl border-[hsl(var(--primary)/0.25)] font-extrabold text-[hsl(var(--primary))]">
            <Link href="/contact">{isRtl ? "تواصل معنا" : "Contact support"}</Link>
          </Button>
          <Button variant="outline" className="mt-2 h-10 w-full rounded-2xl border-red-200 font-extrabold text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => { setDrawerOpen(false); clearSession(); router.replace("/login") }}>
            <LogOut className="h-4 w-4" />
            {isRtl ? "تسجيل الخروج" : "Logout"}
          </Button>
        </div>
      </div>
    </aside>
  )

  return (
    <main className="admin-dashboard min-h-dvh overflow-x-hidden bg-[hsl(var(--primary)/0.07)] text-[#17172f]" dir={isRtl ? "rtl" : "ltr"}>
      <div className={cn("min-h-dvh", isRtl ? "lg:pr-[280px]" : "lg:pl-[280px]")}>
        <div className={cn("fixed inset-y-0 z-40 hidden w-[280px] border-slate-100 shadow-[18px_0_50px_rgba(93,58,138,0.06)] lg:block", isRtl ? "right-0 border-l" : "left-0 border-r")}>{sidebar}</div>
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button aria-label={isRtl ? "إغلاق القائمة" : "Close menu"} className="absolute inset-0 bg-slate-950/30" onClick={() => setDrawerOpen(false)} />
            <div className={cn("absolute top-0 h-full w-[84%] max-w-sm shadow-2xl", isRtl ? "right-0" : "left-0")}>{sidebar}</div>
          </div>
        ) : null}
        <section className="min-w-0">
          <header className="sticky top-0 z-30 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3 rounded-[28px] bg-white/95 px-4 py-3 shadow-[0_18px_42px_rgba(93,58,138,0.08)] backdrop-blur sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <button className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f8f5fb] text-[#667792] lg:hidden" onClick={() => setDrawerOpen(true)} aria-label={isRtl ? "فتح القائمة" : "Open menu"}>
                  <Menu className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-[hsl(var(--primary))]">{projectName}</p>
                  <h1 className="truncate text-xl font-black sm:text-2xl">{t(currentTitle, isRtl)}</h1>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="h-10 gap-2 rounded-2xl bg-[#f8f5fb] px-3 font-black text-[#17172f]" onClick={() => setLanguage(language === "ar" ? "en" : "ar")}><Globe2 className="h-4 w-4" />{language === "ar" ? "EN" : "AR"}</Button>
                <NotificationBell />
                <Button asChild variant="outline" className="hidden h-10 rounded-2xl border-[hsl(var(--primary)/0.20)] px-4 font-black text-[hsl(var(--primary))] md:inline-flex">
                  <Link href="/"><ExternalLink className="h-4 w-4" />{isRtl ? "الموقع" : "Public site"}</Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-11 gap-2 rounded-2xl bg-[#f8f5fb] px-2 sm:px-3">
                      <CustomerAvatar user={user} className="h-8 w-8 rounded-full" />
                      <span className="hidden max-w-32 truncate text-sm font-black text-[#17172f] sm:inline">{customerName}</span>
                      <ChevronDown className="h-4 w-4 text-[#8ea0bc]" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 rounded-2xl">
                    <DropdownMenuItem asChild><Link href="/dashboard/profile">{isRtl ? "الملف الشخصي" : "Profile"}</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/dashboard/security">{isRtl ? "الأمان" : "Security"}</Link></DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => { clearSession(); router.replace("/login") }} className="text-red-600">{isRtl ? "تسجيل الخروج" : "Logout"}</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {view === "overview" ? <Overview user={user} /> : null}
            {view === "registrations" ? <RecordList kind="registrations" /> : null}
            {view === "registration-detail" ? <RichRegistrationDetail id={recordId || ""} /> : null}
            {view === "tickets" ? <RecordList kind="tickets" /> : null}
            {view === "ticket-detail" ? <SecureTicketDetail id={recordId || ""} /> : null}
            {view === "certificates" ? <RecordList kind="certificates" /> : null}
            {view === "event-cards" ? <RecordList kind="event-cards" /> : null}
            {view === "notifications" ? <NotificationsPage /> : null}
            {view === "reviews" ? <Reviews /> : null}
            {view === "profile" ? <ProfileWithPhoto user={user} onUserUpdate={setUser} /> : null}
            {view === "security" ? <Security /> : null}
            {view === "support" ? <Support /> : null}
          </div>
        </section>
      </div>
    </main>
  )
}
