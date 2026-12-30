"use client"

import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { BadgeCheck, Download, Eye, FileText, IdCard, Mail, MoreHorizontal, RotateCcw, Send, Sparkles, UserCheck } from "lucide-react"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display/card"
import { Checkbox } from "@/components/ui/forms/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/overlays/dropdown-menu"
import { Input } from "@/components/ui/forms/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/display/table"
import { AdminPageHeader, MetricCard } from "@/components/admin/shared/admin-primitives"
import { ConfirmAction } from "@/components/admin/shared/confirm-action"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/overlays/alert-dialog"
import { PaginationControls } from "@/components/admin/shared/table-pagination"
import { useAdminPermissions } from "@/components/admin/layout/admin-shell"
import { TableDateTime } from "@/components/admin/shared/table-date-time"
import { useLanguage } from "@/components/providers/language-provider"
import { adminStatusT, adminT } from "@/lib/i18n/admin-translations"
import { platformApi } from "@/lib/platform-api"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { DeliveryStatus, CustomerAsset, CertificateEvent, CertificateTemplateOption } from "@/components/admin/documents/certificate-records"
import { normalizeDeliveryEvent, normalizeDelivery } from "@/components/admin/documents/certificate-records"

type EmailBatchResult = {
  certificateId: number
  attendeeId?: number
  recipient: string
  email: string
  status: "sent" | "failed" | "missing_email"
  message: string
}

type EmailBatchSummary = {
  selected: number
  sent: number
  failed: number
  missingEmail: number
}

function nowLabel() {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date())
}

function deliveryClass(status: DeliveryStatus) {
  if (status === "sent") return "bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
  if (status === "ready") return "bg-blue-50 text-blue-700 hover:bg-blue-50"
  return "bg-amber-50 text-amber-700 hover:bg-amber-50"
}

function deliveryLabel(status: DeliveryStatus) {
  if (status === "sent") return "Sent"
  if (status === "ready") return "Ready"
  return "Waiting"
}

export function CertificatesManager() {
  const { language } = useLanguage()
  const router = useRouter()
  const isAr = language === "ar"
  const { can } = useAdminPermissions()
  const canManageCertificates = can("certificates.manage")
  const [pending, setPending] = useState<null | { type: "certificate" | "card" | "email"; asset: CustomerAsset }>(null)
  const [assets, setAssets] = useState<CustomerAsset[]>([])
  const [events, setEvents] = useState<CertificateEvent[]>([])
  const [eventFilter, setEventFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [totalAssets, setTotalAssets] = useState(0)
  const [selectedCertificateIds, setSelectedCertificateIds] = useState<string[]>([])
  const [emailing, setEmailing] = useState(false)
  const [emailSummary, setEmailSummary] = useState<EmailBatchSummary | null>(null)
  const [emailResults, setEmailResults] = useState<EmailBatchResult[]>([])
  const [emailStatuses, setEmailStatuses] = useState<Record<string, EmailBatchResult["status"]>>({})
  const [activity, setActivity] = useState("Certificate and event-card delivery center is ready.")
  const [templates, setTemplates] = useState<CertificateTemplateOption[]>([])
  // Admin's per-attendee template choice (manual assignment). Key: attendee id.
  const [templateChoices, setTemplateChoices] = useState<Record<string, string>>({})
  const [cardTemplates, setCardTemplates] = useState<CertificateTemplateOption[]>([])
  // Admin's per-attendee card design choice. Key: attendee id.
  const [cardChoices, setCardChoices] = useState<Record<string, string>>({})

  useEffect(() => {
    let active = true
    async function loadEvents() {
      try {
        const eventRows = await platformApi.listEvents()
        if (!active) return
        setEvents((eventRows || []).map(normalizeDeliveryEvent))
      } catch (error) {
        if (!active) return
        toast.error("Could not load certificates", { description: error instanceof Error ? error.message : "Check the backend connection." })
      }
    }
    loadEvents()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    async function loadDelivery() {
      try {
        const result = await platformApi.listCertificateDelivery({
          ...(eventFilter !== "all" ? { eventId: Number(eventFilter) } : {}),
          search,
          limit: pageSize,
          offset: (page - 1) * pageSize,
          includeMeta: true,
        })
        if (!active) return
        setAssets((result.data || []).map(normalizeDelivery))
        setTotalAssets(Number(result.pagination?.total || 0))
      } catch (error) {
        if (!active) return
        toast.error("Could not load certificates", { description: error instanceof Error ? error.message : "Check the backend connection." })
      }
    }
    loadDelivery()
    return () => {
      active = false
    }
  }, [eventFilter, page, pageSize, search])

  useEffect(() => {
    let active = true
    async function loadTemplates() {
      try {
        const rows = await platformApi.listCertificateTemplates(
          eventFilter !== "all" ? Number(eventFilter) : undefined
        )
        if (!active) return
        setTemplates(
          (rows || []).map((row: any) => ({
            id: String(row.id),
            eventId: String(row.event_id),
            name: row.name || `Template ${row.id}`,
            isDefault: Boolean(row.is_default),
            isActive: row.is_active !== false,
          }))
        )
      } catch {
        if (active) setTemplates([])
      }
    }
    loadTemplates()
    return () => {
      active = false
    }
  }, [eventFilter])

  useEffect(() => {
    let active = true
    async function loadCardTemplates() {
      try {
        const rows = await platformApi.listEventCardTemplates(
          eventFilter !== "all" ? Number(eventFilter) : undefined
        )
        if (!active) return
        setCardTemplates(
          (rows || []).map((row: any) => ({
            id: String(row.id),
            eventId: String(row.event_id),
            name: row.name || `Card ${row.id}`,
            isDefault: Boolean(row.is_default),
            isActive: row.is_active !== false,
          }))
        )
      } catch {
        if (active) setCardTemplates([])
      }
    }
    loadCardTemplates()
    return () => {
      active = false
    }
  }, [eventFilter])

  useEffect(() => {
    setPage(1)
  }, [eventFilter, search, pageSize])

  const totalPages = Math.max(1, Math.ceil(totalAssets / pageSize))

  const selectableAssets = assets.filter((asset) => asset.certificateId && asset.certificateStatus === "sent")
  const selectableIds = selectableAssets.map((asset) => asset.certificateId)
  const allVisibleSelected = selectableIds.length > 0 && selectableIds.every((id) => selectedCertificateIds.includes(id))

  const totals = useMemo(() => {
    return {
      customers: totalAssets,
      certificatesSent: assets.filter((asset) => asset.certificateStatus === "sent").length,
      cardsSent: assets.filter((asset) => asset.cardStatus === "sent").length,
      waiting: assets.filter((asset) => asset.certificateStatus === "not_ready").length,
    }
  }, [assets, totalAssets])

  const exportLog = async () => {
    let exportRows = assets
    try {
      const rows = await platformApi.listCertificateDelivery({
        ...(eventFilter !== "all" ? { eventId: Number(eventFilter) } : {}),
        search,
        limit: 1000,
        offset: 0,
      })
      exportRows = (rows || []).map(normalizeDelivery)
    } catch (error) {
      toast.error("Export used visible rows", { description: error instanceof Error ? error.message : "Could not load the full filtered certificate list." })
    }
    const headers = ["#", "Customer", "Email", "Ticket", "Certificate", "Certificate Status", "Template", "Card", "Card Status", "Checked In"]
    const escape = (value: string | number | boolean) => `"${String(value ?? "").replace(/"/g, '""')}"`
    const csvRows = exportRows.map((asset, index) => [
      index + 1,
      asset.attendee,
      asset.email,
      asset.ticket,
      asset.certificateNo,
      asset.certificateStatus,
      asset.certificateTemplateName || effectiveTemplateName(asset),
      asset.cardNo,
      asset.cardStatus,
      asset.checkedIn,
    ])
    const csv = [headers, ...csvRows].map((row) => row.map(escape).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "stylish-holidays-certificates.csv"
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success(language === "ar" ? "تم تصدير السجل" : "Certificate log exported", { description: `${exportRows.length} rows downloaded.` })
  }

  const updateAsset = (id: string, patch: Partial<CustomerAsset>, message: string) => {
    setAssets((current) => current.map((asset) => (asset.id === id ? { ...asset, ...patch } : asset)))
    setActivity(message)
  }

  const templatesForEvent = (eventId: string) => templates.filter((t) => t.eventId === String(eventId))
  const defaultTemplateForEvent = (eventId: string) =>
    templatesForEvent(eventId).find((t) => t.isDefault) || templatesForEvent(eventId)[0]
  const cardTemplatesForEvent = (eventId: string) => cardTemplates.filter((t) => t.eventId === String(eventId))
  const defaultCardTemplateForEvent = (eventId: string) =>
    cardTemplatesForEvent(eventId).find((t) => t.isDefault) || cardTemplatesForEvent(eventId)[0]

  /** Effective template id for issuing: explicit choice → stored → event default. */
  const effectiveTemplateId = (asset: CustomerAsset) =>
    templateChoices[asset.id] || asset.certificateTemplateId || defaultTemplateForEvent(asset.eventId)?.id || ""

  const effectiveCardTemplateId = (asset: CustomerAsset) =>
    cardChoices[asset.id] || asset.cardTemplateId || defaultCardTemplateForEvent(asset.eventId)?.id || ""

  const effectiveCardTemplateName = (asset: CustomerAsset) => {
    const id = effectiveCardTemplateId(asset)
    return cardTemplatesForEvent(asset.eventId).find((t) => t.id === id)?.name || asset.cardTemplateName || ""
  }

  const effectiveTemplateName = (asset: CustomerAsset) => {
    const id = effectiveTemplateId(asset)
    return templatesForEvent(asset.eventId).find((t) => t.id === id)?.name || asset.certificateTemplateName || ""
  }

  const sendCertificate = async (asset: CustomerAsset) => {
    try {
      const templateId = effectiveTemplateId(asset)
      const issued = await platformApi.issueCertificate({ attendeeId: Number(asset.id), templateKey: templateId || "default" })
      const chosenName = templatesForEvent(asset.eventId).find((t) => t.id === templateId)?.name || asset.certificateTemplateName
      updateAsset(
        asset.id,
        { checkedIn: true, certificateId: issued.id ? String(issued.id) : asset.certificateId, certificateStatus: "sent", certificateNo: issued.certificateNumber || asset.certificateNo, certificateSentAt: new Date().toISOString(), certificateTemplateId: templateId, certificateTemplateName: chosenName },
        `${issued.certificateNumber || asset.certificateNo} sent to ${asset.email}.`
      )
      toast.success("Certificate issued", { description: asset.attendee })
    } catch (error) {
      toast.error("Certificate issue failed", { description: error instanceof Error ? error.message : "Certificate can be issued after check-in." })
    }
  }

  const sendCard = async (asset: CustomerAsset) => {
    try {
      const cardId = cardChoices[asset.id] || asset.cardTemplateId || defaultCardTemplateForEvent(asset.eventId)?.id || ""
      const card = await platformApi.generateEventCard({ attendeeId: Number(asset.id), templateKey: cardId || "default" })
      const chosenName = cardTemplatesForEvent(asset.eventId).find((t) => t.id === cardId)?.name || asset.cardTemplateName
      updateAsset(asset.id, { cardStatus: "sent", cardNo: card.cardNumber || asset.cardNo, cardSentAt: new Date().toISOString(), cardTemplateId: cardId, cardTemplateName: chosenName }, `${card.cardNumber || asset.cardNo} sent to ${asset.email}.`)
      toast.success("Event card generated", { description: asset.attendee })
    } catch (error) {
      toast.error("Event card failed", { description: error instanceof Error ? error.message : "Could not generate event card." })
    }
  }

  async function runPending() {
    if (!pending) return
    const { type, asset } = pending
    setPending(null)
    if (type === "certificate") await sendCertificate(asset)
    else if (type === "card") await sendCard(asset)
    else if (asset.certificateId) await sendCertificateEmails([asset.certificateId])
    else toast.error(isAr ? "لا توجد شهادة للإرسال" : "No certificate to email", { description: isAr ? "أصدر الشهادة أولاً." : "Issue the certificate first." })
  }

  const toggleCertificate = (certificateId: string, checked: boolean) => {
    if (!certificateId) return
    setSelectedCertificateIds((current) => {
      if (checked) return Array.from(new Set([...current, certificateId]))
      return current.filter((id) => id !== certificateId)
    })
  }

  const toggleAllVisible = (checked: boolean) => {
    setSelectedCertificateIds((current) => {
      const visibleSet = new Set(selectableIds)
      const kept = current.filter((id) => !visibleSet.has(id))
      return checked ? Array.from(new Set([...kept, ...selectableIds])) : kept
    })
  }

  const sendCertificateEmails = async (certificateIds = selectedCertificateIds) => {
    const uniqueIds = Array.from(new Set(certificateIds)).filter(Boolean)
    if (!uniqueIds.length || emailing) return

    setEmailing(true)
    try {
      const response = await platformApi.emailCertificates({
        certificateIds: uniqueIds.map((id) => Number(id)),
        ...(eventFilter !== "all" ? { eventId: Number(eventFilter) } : {}),
      })
      const summary = response?.summary || { selected: uniqueIds.length, sent: 0, failed: 0, missingEmail: 0 }
      const results = response?.results || []
      setEmailSummary(summary)
      setEmailResults(results)
      setEmailStatuses((current) => {
        const next = { ...current }
        results.forEach((item: EmailBatchResult) => {
          if (item.certificateId) next[String(item.certificateId)] = item.status
        })
        return next
      })
      setActivity(`Selected: ${summary.selected}. Sent: ${summary.sent}. Failed: ${summary.failed}. Missing email: ${summary.missingEmail}.`)
      toast.success("Certificate email batch processed", { description: `Sent ${summary.sent}, failed ${summary.failed}, missing email ${summary.missingEmail}.` })
    } catch (error) {
      toast.error("Certificate email failed", { description: error instanceof Error ? error.message : "Could not send certificates by email." })
    } finally {
      setEmailing(false)
    }
  }

  const emailStatusLabel = (asset: CustomerAsset) => {
    const status = asset.certificateId ? emailStatuses[asset.certificateId] : undefined
    if (status === "sent") return language === "ar" ? "تم الإرسال" : "Sent"
    if (status === "missing_email") return language === "ar" ? "البريد مفقود" : "Missing email"
    if (status === "failed") return language === "ar" ? "فشل" : "Failed"
    if (!asset.certificateId || asset.certificateStatus !== "sent") return language === "ar" ? "غير جاهز" : "Not ready"
    if (!asset.email.trim()) return language === "ar" ? "البريد مفقود" : "Missing email"
    return language === "ar" ? "جاهز للإرسال" : "Ready to email"
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow={language === "ar" ? "عمليات الشهادات" : "Certificates Operations"}
        title={adminT(language, "certificates.title")}
        description={language === "ar" ? "تابع كل شهادة وكارت فعالية تم إرسالهما للعملاء مع حالة التسليم والفعالية المرتبطة وإجراءات إعادة الإرسال." : <>Track every certificate and event card sent to customers, with delivery status,<br />event relation, and resend actions.</>}
        actionsClassName="items-center md:flex-nowrap md:[&>*]:shrink-0"
        actions={[
          ...(canManageCertificates ? [{ label: adminT(language, "certificates.builder"), icon: Sparkles, href: "/admin/certificates/builder", variant: "outline" as const }] : []),
          { label: language === "ar" ? "قوالب الشهادات" : "Templates", icon: Eye, href: "/admin/certificates/templates", variant: "outline" as const },
          { label: language === "ar" ? "تصدير السجل" : "Export Log", icon: Download, onClick: exportLog },
        ]}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label={language === "ar" ? "العملاء" : "Customers"} value={totals.customers} icon={UserCheck} />
        <MetricCard label={language === "ar" ? "شهادات مرسلة" : "Certificates Sent"} value={totals.certificatesSent} icon={BadgeCheck} />
        <MetricCard label={language === "ar" ? "كروت مرسلة" : "Event Cards Sent"} value={totals.cardsSent} icon={IdCard} />
        <MetricCard label={language === "ar" ? "بانتظار الحضور" : "Waiting Check-in"} value={totals.waiting} icon={FileText} />
      </div>

      <Card className="overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
        <CardHeader className="flex flex-col gap-3 border-b border-slate-100 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-base font-extrabold">{adminT(language, "certificates.table")}</CardTitle>
            <p className="mt-1 text-sm font-medium text-slate-400">
              {language === "ar" ? "كل صف عميل له حالة شهادة وكارت فعالية خاصة به." : "Each customer row has its own certificate and event card status."}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row">
            <Input
              value={search}
              onChange={(event) => { setSearch(event.target.value); setSelectedCertificateIds([]) }}
              placeholder={language === "ar" ? "بحث بالاسم أو البريد أو رقم الشهادة" : "Search name, email, certificate"}
              className="h-10 rounded-xl md:w-72"
            />
            <Select value={eventFilter} onValueChange={(value) => { setEventFilter(value); setSelectedCertificateIds([]) }}>
              <SelectTrigger className="h-10 rounded-xl md:w-72">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === "ar" ? "كل الفعاليات" : "All events"}</SelectItem>
                {events.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          {canManageCertificates && (
            <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={allVisibleSelected}
                    onCheckedChange={(checked) => toggleAllVisible(Boolean(checked))}
                    disabled={!selectableIds.length || emailing}
                    aria-label={language === "ar" ? "تحديد كل الشهادات الظاهرة" : "Select all visible certificates"}
                  />
                  <span className="text-sm font-extrabold text-[#17172f]">{language === "ar" ? "تحديد الظاهر" : "Select all visible"}</span>
                </div>
                <Badge className="rounded-xl bg-white text-slate-600 hover:bg-white">
                  {language === "ar" ? `${selectedCertificateIds.length} محدد` : `${selectedCertificateIds.length} selected`}
                </Badge>
              </div>
              <ConfirmAction
                title={language === "ar" ? "إرسال الشهادات بالبريد؟" : "Send certificates by email?"}
                description={language === "ar" ? `أنت على وشك إرسال الشهادات إلى ${selectedCertificateIds.length} مستلمين.` : `You are about to send certificates to ${selectedCertificateIds.length} recipients.`}
                confirmLabel={language === "ar" ? "إرسال الشهادات" : "Send certificates"}
                tone="success"
                onConfirm={() => sendCertificateEmails()}
              >
                <Button
                  disabled={!selectedCertificateIds.length || emailing}
                  className="h-10 rounded-2xl bg-[hsl(var(--primary))] px-4 text-sm font-extrabold text-white hover:bg-[hsl(var(--primary)/0.9)]"
                >
                  <Mail className="h-4 w-4" />
                  {emailing ? (language === "ar" ? "جاري الإرسال..." : "Sending...") : (language === "ar" ? `إرسال المحدد (${selectedCertificateIds.length})` : `Send Selected (${selectedCertificateIds.length})`)}
                </Button>
              </ConfirmAction>
            </div>
          )}
          {emailSummary && (
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  { label: language === "ar" ? "المحدد" : "Selected", value: emailSummary.selected },
                  { label: language === "ar" ? "تم الإرسال" : "Sent", value: emailSummary.sent },
                  { label: language === "ar" ? "فشل" : "Failed", value: emailSummary.failed },
                  { label: language === "ar" ? "البريد مفقود" : "Missing email", value: emailSummary.missingEmail },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{item.label}</p>
                    <p className="text-lg font-extrabold text-[#17172f]">{item.value}</p>
                  </div>
                ))}
              </div>
              {emailResults.length > 0 && (
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  {emailResults.slice(0, 12).map((item) => (
                    <div key={`${item.certificateId}-${item.status}`} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm">
                      <span className="truncate font-bold text-slate-700">{item.recipient}</span>
                      <Badge className={cn("shrink-0 rounded-xl", item.status === "sent" ? "bg-emerald-50 text-emerald-700" : item.status === "missing_email" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700")}>
                        {item.status === "sent" ? (language === "ar" ? "تم الإرسال" : "Sent") : item.status === "missing_email" ? (language === "ar" ? "البريد مفقود" : "Missing email") : (language === "ar" ? "فشل" : "Failed")}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="overflow-x-auto">
            <Table className="min-w-[1240px]">
              <TableHeader>
                <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                  <TableHead className="w-12"></TableHead>
                  <TableHead className="w-14">#</TableHead>
                  <TableHead>{adminT(language, "common.customer")}</TableHead>
                  <TableHead>{adminT(language, "common.event")}</TableHead>
                  <TableHead>{adminT(language, "certificates.certificate")}</TableHead>
                  <TableHead>{language === "ar" ? "التصميم" : "Template"}</TableHead>
                  <TableHead data-no-wrap>{language === "ar" ? "إرسال الشهادة" : "Certificate Sent"}</TableHead>
                  <TableHead>{language === "ar" ? "حالة البريد" : "Email Status"}</TableHead>
                  <TableHead>{adminT(language, "certificates.eventCard")}</TableHead>
                  <TableHead data-no-wrap>{language === "ar" ? "إرسال الكارت" : "Card Sent"}</TableHead>
                  <TableHead>{language === "ar" ? "الحضور" : "Check-in"}</TableHead>
                  <TableHead className="w-20 text-center">{adminT(language, "common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assets.map((asset, index) => (
                  <TableRow key={asset.id} className="hover:bg-[hsl(var(--primary)/0.04)]">
                    <TableCell>
                      <Checkbox
                        checked={Boolean(asset.certificateId && selectedCertificateIds.includes(asset.certificateId))}
                        onCheckedChange={(checked) => toggleCertificate(asset.certificateId, Boolean(checked))}
                        disabled={!canManageCertificates || !asset.certificateId || asset.certificateStatus !== "sent" || emailing}
                        aria-label={`${language === "ar" ? "تحديد شهادة" : "Select certificate"} ${asset.attendee}`}
                      />
                    </TableCell>
                    <TableCell className="text-sm font-extrabold text-slate-400">{(page - 1) * pageSize + index + 1}</TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-extrabold text-[#17172f]">{asset.attendee}</p>
                        <p className="text-xs font-semibold text-slate-400">{asset.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[230px]">
                      <p className="line-clamp-2 text-sm font-bold text-slate-600">{events.find((event) => event.id === asset.eventId)?.title || "Event"}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("rounded-xl", deliveryClass(asset.certificateStatus))}>
                        {adminStatusT(language, deliveryLabel(asset.certificateStatus))}
                      </Badge>
                    </TableCell>
                    <TableCell className="min-w-[170px]">
                      {templatesForEvent(asset.eventId).length > 1 ? (
                        <Select
                          value={effectiveTemplateId(asset) || undefined}
                          onValueChange={(value) => setTemplateChoices((current) => ({ ...current, [asset.id]: value }))}
                          disabled={!canManageCertificates}
                        >
                          <SelectTrigger className="h-9 rounded-xl border-slate-200 bg-slate-50 text-xs font-bold">
                            <SelectValue placeholder={language === "ar" ? "اختر التصميم" : "Choose template"} />
                          </SelectTrigger>
                          <SelectContent>
                            {templatesForEvent(asset.eventId).map((t) => (
                              <SelectItem key={t.id} value={t.id}>
                                {t.name}{t.isDefault ? (language === "ar" ? " (افتراضي)" : " (default)") : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <span className="text-xs font-bold text-slate-500">{effectiveTemplateName(asset) || "-"}</span>
                      )}
                    </TableCell>
                    <TableCell data-no-wrap><TableDateTime value={asset.certificateSentAt} /></TableCell>
                    <TableCell>
                      <Badge className={cn(
                        "rounded-xl",
                        emailStatuses[asset.certificateId] === "sent" && "bg-emerald-50 text-emerald-700 hover:bg-emerald-50",
                        emailStatuses[asset.certificateId] === "failed" && "bg-red-50 text-red-700 hover:bg-red-50",
                        emailStatuses[asset.certificateId] === "missing_email" && "bg-amber-50 text-amber-700 hover:bg-amber-50",
                        !emailStatuses[asset.certificateId] && "bg-slate-100 text-slate-600 hover:bg-slate-100"
                      )}>
                        {emailStatusLabel(asset)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("rounded-xl", deliveryClass(asset.cardStatus))}>{adminStatusT(language, deliveryLabel(asset.cardStatus))}</Badge>
                      {cardTemplatesForEvent(asset.eventId).length > 1 && (
                        <Select
                          value={effectiveCardTemplateId(asset) || undefined}
                          onValueChange={(value) => setCardChoices((current) => ({ ...current, [asset.id]: value }))}
                          disabled={!canManageCertificates}
                        >
                          <SelectTrigger className="mt-1 h-9 min-w-[150px] rounded-xl border-slate-200 bg-slate-50 text-xs font-bold">
                            <SelectValue placeholder={language === "ar" ? "تصميم الكارت" : "Card design"} />
                          </SelectTrigger>
                          <SelectContent>
                            {cardTemplatesForEvent(asset.eventId).map((t) => (
                              <SelectItem key={t.id} value={t.id}>
                                {t.name}{t.isDefault ? (language === "ar" ? " (افتراضي)" : " (default)") : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                    <TableCell data-no-wrap><TableDateTime value={asset.cardSentAt} /></TableCell>
                    <TableCell>
                      <Badge className={asset.checkedIn ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50" : "bg-slate-100 text-slate-500 hover:bg-slate-100"}>
                        {asset.checkedIn ? adminT(language, "status.checkedIn") : (language === "ar" ? "لم يحضر" : "Not checked")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl bg-slate-50">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 rounded-2xl border-0 p-2 shadow-xl">
                            <DropdownMenuLabel className="text-xs text-slate-400">{language === "ar" ? "ملفات العميل" : "Customer Assets"}</DropdownMenuLabel>
                            <DropdownMenuItem
                              className="cursor-pointer rounded-xl px-3 py-2 font-semibold"
                              onSelect={(e) => { e.preventDefault(); router.push(`/admin/certificates/${asset.id}`) }}
                            >
                              <Eye className="h-4 w-4" />
                              {language === "ar" ? "معاينة الشهادة" : "Preview certificate"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="cursor-pointer rounded-xl px-3 py-2 font-semibold"
                              onSelect={(e) => { e.preventDefault(); router.push(`/admin/certificates/cards/${asset.id}`) }}
                            >
                              <IdCard className="h-4 w-4" />
                              Preview event card
                            </DropdownMenuItem>
                            {canManageCertificates && (
                              <>
                                {asset.certificateStatus !== "sent" ? (
                                  <DropdownMenuItem
                                    className="cursor-pointer rounded-xl px-3 py-2 font-semibold text-emerald-600 focus:bg-emerald-50 focus:text-emerald-700"
                                    onSelect={(e) => { e.preventDefault(); setPending({ type: "certificate", asset }) }}
                                  >
                                    <Send className="h-4 w-4" />
                                    Send certificate
                                  </DropdownMenuItem>
                                ) : (
                                  <>
                                    <DropdownMenuItem
                                      onSelect={(e) => { e.preventDefault(); setPending({ type: "email", asset }) }}
                                      disabled={!asset.certificateId || emailing}
                                      className="cursor-pointer rounded-xl px-3 py-2 font-semibold text-indigo-600 focus:bg-indigo-50 focus:text-indigo-700"
                                    >
                                      <Mail className="h-4 w-4" />
                                      {language === "ar" ? "إرسال الشهادة بالبريد" : "Email certificate"}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      className="cursor-pointer rounded-xl px-3 py-2 font-semibold text-slate-600"
                                      disabled={!asset.certificateId || emailing}
                                      onSelect={(e) => { e.preventDefault(); setPending({ type: "email", asset }) }}
                                    >
                                      <RotateCcw className="h-4 w-4" />
                                      {language === "ar" ? "إعادة إرسال الشهادة" : "Resend certificate"}
                                    </DropdownMenuItem>
                                  </>
                                )}
                                {asset.cardStatus !== "sent" ? (
                                  <DropdownMenuItem
                                    className="cursor-pointer rounded-xl px-3 py-2 font-semibold text-blue-600 focus:bg-blue-50 focus:text-blue-700"
                                    onSelect={(e) => { e.preventDefault(); setPending({ type: "card", asset }) }}
                                  >
                                    <Mail className="h-4 w-4" />
                                    Send event card
                                  </DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem
                                    className="cursor-pointer rounded-xl px-3 py-2 font-semibold text-slate-600"
                                    onSelect={(e) => { e.preventDefault(); setPending({ type: "card", asset }) }}
                                  >
                                    <RotateCcw className="h-4 w-4" />
                                    Resend event card
                                  </DropdownMenuItem>
                                )}
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationControls
            page={page}
            pageSize={pageSize}
            total={totalAssets}
            totalPages={totalPages}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </CardContent>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader>
            <CardTitle className="text-base font-extrabold">{adminT(language, "certificates.sentCertificates")}</CardTitle>
            <p className="text-sm font-medium text-slate-400">{adminT(language, "certificates.sentCertificatesCopy")}</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {assets.filter((asset) => asset.certificateStatus === "sent").map((asset) => (
              <div key={asset.certificateNo} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                <div>
                  <p className="text-sm font-extrabold whitespace-nowrap">{asset.certificateNo}</p>
                  <p className="text-xs font-semibold text-slate-400">{asset.attendee} - {events.find((event) => event.id === asset.eventId)?.title || "Event"}</p>
                </div>
                <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">{asset.certificateSentAt}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader>
            <CardTitle className="text-base font-extrabold">{adminT(language, "certificates.sentCards")}</CardTitle>
            <p className="text-sm font-medium text-slate-400">{adminT(language, "certificates.sentCardsCopy")}</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {assets.filter((asset) => asset.cardStatus === "sent").map((asset) => (
              <div key={asset.cardNo} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                <div>
                  <p className="text-sm font-extrabold whitespace-nowrap">{asset.cardNo}</p>
                  <p className="text-xs font-semibold text-slate-400">{asset.attendee} - {asset.ticket}</p>
                </div>
                <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50">{asset.cardSentAt}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[24px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.05)]">
        <CardContent className="p-4 text-sm font-semibold text-slate-500">{activity}</CardContent>
      </Card>

      {/* Confirm dialog lives outside the DropdownMenu so every row's menu works reliably. */}
      <AlertDialog open={Boolean(pending)} onOpenChange={(open) => { if (!open) setPending(null) }}>
        <AlertDialogContent dir={isAr ? "rtl" : "ltr"} className="max-w-[92vw] rounded-2xl sm:max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending?.type === "certificate" ? (isAr ? "إصدار الشهادة؟" : "Send certificate PDF?") : pending?.type === "card" ? (isAr ? "إرسال كارت الفعالية؟" : "Send event card?") : (isAr ? "إرسال الشهادة بالبريد؟" : "Email certificate?")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.type === "certificate"
                ? (isAr ? "سيتم إصدار شهادة هذا العميل." : "This customer's certificate will be marked as sent.")
                : pending?.type === "card"
                  ? (isAr ? "سيتم إصدار كارت الفعالية لهذا العميل." : "This customer's event card will be marked as sent.")
                  : (isAr ? "سيتم إرسال شهادة هذا العميل فقط إلى بريده المسجل." : "Only this customer's own certificate will be sent to their registered email.")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-3">
            <AlertDialogCancel className="mt-0 h-10 rounded-xl font-extrabold">{isAr ? "إلغاء" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); runPending() }} className="h-10 rounded-xl bg-[hsl(var(--primary))] font-extrabold text-white">
              {pending?.type === "certificate" ? (isAr ? "إصدار" : "Send PDF") : pending?.type === "card" ? (isAr ? "إرسال الكارت" : "Send card") : (isAr ? "إرسال بالبريد" : "Send email")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export { CertificateBuilder } from "@/components/admin/documents/certificate-builder"
