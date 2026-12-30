import { useEffect, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { BadgeCheck, CalendarDays, Download, Mail, Printer, QrCode, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent } from "@/components/ui/display/card"
import { CertificateArtwork, parseTemplateFields, resolveCertificateVisibility } from "@/components/certificates/certificate-artwork"
import { printA4Certificate } from "@/lib/print-a4"
import { EventCardArtwork } from "@/components/event-cards/event-card-artwork"
import { parseCardFields } from "@/lib/event-card-template"
import { useAdminPermissions } from "@/components/admin/layout/admin-shell"
import { TableDateTime } from "@/components/admin/shared/table-date-time"
import { platformApi } from "@/lib/platform-api"
import { useLanguage } from "@/components/providers/language-provider"
import { adminStatusT, adminT } from "@/lib/i18n/admin-translations"
import type { DetailState } from "@/components/admin/details/detail-primitives"
import { emptyState, PageState, BackButton, eventTitle, Detail, Metric } from "@/components/admin/details/detail-primitives"

export function LiveCustomerAssetPreviewPage({ id, kind }: { id: string; kind: "certificate" | "card" }) {
  const { language } = useLanguage()
  const { can } = useAdminPermissions()
  const canManageCertificates = can("certificates.manage")
  const [state, setState] = useState<DetailState<any>>(emptyState)
  const [cardTemplateImage, setCardTemplateImage] = useState("")
  const [certificateTemplateImage, setCertificateTemplateImage] = useState("")
  const [templateFields, setTemplateFields] = useState<Record<string, any>>({})
  const [cardDesignBackground, setCardDesignBackground] = useState("")
  const [cardDesignFields, setCardDesignFields] = useState<Record<string, any>>({})

  useEffect(() => {
    let active = true
    Promise.all([
      platformApi.listCertificateDelivery(),
      platformApi.getCardTemplateSettings(),
      platformApi.listCertificateTemplates().catch(() => []),
      platformApi.listEventCardTemplates().catch(() => []),
    ])
        .then(([rows, cardTemplate, templates, cardDesigns]) => {
          const record = rows.find((item: any) => String(item.attendee_id) === String(id) || String(item.certificate_id) === String(id) || String(item.card_id) === String(id))
          if (active) {
            setCardTemplateImage(cardTemplate?.imageUrl || "")

            let bg = ""
            let fields: Record<string, any> = {}
            if (record) {
              // Stored template choice wins (multi-template support), else event default.
              const storedId = record.certificate_template_id ? String(record.certificate_template_id) : ""
              const tmpl = (templates || []).find((t: any) => storedId && String(t.id) === storedId && Number(t.event_id) === Number(record.event_id))
                || (templates || []).find((t: any) => Number(t.event_id) === Number(record.event_id))
              bg = tmpl?.template_url || record.cover_image_url || ""
              fields = parseTemplateFields(tmpl?.field_positions_json)

              // Card design: stored choice wins, else event default.
              const storedCardId = record.card_template_id ? String(record.card_template_id) : ""
              const designs = (cardDesigns || []).filter((t: any) => Number(t.event_id) === Number(record.event_id))
              const design = designs.find((t: any) => storedCardId && String(t.id) === storedCardId)
                || designs.find((t: any) => t.is_default)
                || designs[0]
              setCardDesignBackground(typeof design?.background_url === "string" ? design.background_url : "")
              setCardDesignFields(parseCardFields(design?.fields_json))
            }
            setCertificateTemplateImage(bg)
            setTemplateFields(fields)

          setState({ loading: false, error: record ? "" : "Record not found", data: record || null })
        }
      })
      .catch((error) => active && setState({ loading: false, error: error instanceof Error ? error.message : "Request failed", data: null }))
    return () => {
      active = false
    }
  }, [id])

  const row = state.data
  if (state.loading || state.error || !row) return <PageState backHref="/admin/certificates" backLabel={adminT(language, "common.back")} loading={state.loading} error={state.error} />

  const title = kind === "certificate" ? row.certificate_number || `CERT-${row.attendee_id}` : row.card_number || `CARD-${row.attendee_id}`
  const status = kind === "certificate" ? row.certificate_status || "ready" : row.card_file_url ? "sent" : "ready"

  async function sendAsset() {
    try {
      if (kind === "certificate") {
        const storedTemplateId = row.certificate_template_id ? String(row.certificate_template_id) : ""
        await platformApi.issueCertificate({ attendeeId: Number(row.attendee_id || row.id), templateKey: storedTemplateId || "default" })
        toast.success(language === "ar" ? "تم إرسال الشهادة" : "Certificate sent", { description: row.full_name })
      } else {
        await platformApi.generateEventCard({ attendeeId: Number(row.attendee_id || row.id), templateKey: "default" })
        toast.success(language === "ar" ? "تم إرسال كارت الفعالية" : "Event card sent", { description: row.full_name })
      }
    } catch (error) {
      toast.error(language === "ar" ? "فشل الإرسال" : "Send failed", { description: error instanceof Error ? error.message : (language === "ar" ? "تعذر إرسال هذا الملف." : "Could not send this asset.") })
    }
  }

  async function downloadAsset() {
    const el = document.getElementById("asset-preview-container")
    if (!el) return

    try {
      toast.info(language === "ar" ? "جاري تحضير الملف..." : "Preparing PDF...")
      const html2canvas = (await import("html2canvas")).default
      const { jsPDF } = await import("jspdf")

      if (kind === "certificate") {
        // True A4 landscape (297 x 210 mm) — same as the customer download.
        const canvas = await html2canvas(el, { scale: 3, useCORS: true, backgroundColor: "#ffffff", logging: false } as any)
        const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true })
        pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 297, 210, undefined, "FAST")
        pdf.save(`${kind}-${title}.pdf`)
      } else {
        const canvas = await html2canvas(el, { scale: 2, useCORS: true, logging: false } as any)
        const imgData = canvas.toDataURL("image/jpeg", 1.0)

        // Calculate dimensions in mm for PDF (jsPDF default is mm, but we can use px or pt)
        // We'll use the canvas dimensions to perfectly match the aspect ratio
        const pdf = new jsPDF({
          orientation: canvas.width > canvas.height ? "landscape" : "portrait",
          unit: "px",
          format: [canvas.width, canvas.height]
        })

        pdf.addImage(imgData, "JPEG", 0, 0, canvas.width, canvas.height)
        pdf.save(`${kind}-${title}.pdf`)
      }

      toast.success(language === "ar" ? "تم التحميل بنجاح" : "Downloaded successfully")
    } catch (error) {
      console.error(error)
      toast.error(language === "ar" ? "فشل التحميل" : "Download failed")
    }
  }

  function printAsset() {
    printA4Certificate()
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <BackButton href="/admin/certificates" label={adminT(language, "common.back")} />
          <Badge className="mb-3 mt-4 rounded-xl bg-[hsl(var(--primary))] text-white hover:bg-[hsl(var(--primary))]">
            {kind === "certificate" ? adminT(language, "certificates.previewCertificate") : adminT(language, "certificates.previewEventCard")}
          </Badge>
          <h1 className="text-xl font-extrabold tracking-tight text-[#17172f] md:text-2xl">{title}</h1>
          <p className="mt-2 text-sm font-medium text-slate-500">{row.full_name} - {eventTitle(row)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={downloadAsset} variant="outline" className="h-10 rounded-2xl bg-white px-4 text-sm font-extrabold"><Download className="h-4 w-4" /> {adminT(language, "common.download")}</Button>
          {kind === "certificate" && (
            <Button onClick={printAsset} variant="outline" className="h-10 rounded-2xl bg-white px-4 text-sm font-extrabold"><Printer className="h-4 w-4" /> {language === "ar" ? "طباعة (A4)" : "Print (A4)"}</Button>
          )}
          {canManageCertificates && <Button onClick={sendAsset} className="h-10 rounded-2xl bg-[hsl(var(--primary))] px-4 text-sm font-extrabold text-white"><Mail className="h-4 w-4" /> {adminT(language, "common.send")}</Button>}
        </div>
      </div>

      {kind === "certificate" ? (
        <Card className="overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardContent className="p-4 md:p-6">
            <div id="asset-preview-container" className={kind === "certificate" ? "cert-print-root" : undefined}>
              <CertificateArtwork
                backgroundUrl={certificateTemplateImage}
                logoUrl="/logo.png"
                visibility={resolveCertificateVisibility(templateFields)}
                attendeeName={row.full_name}
                eventTitle={eventTitle(row)}
                dateText={(row.event_starts_at || row.starts_at) ? new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(row.event_starts_at || row.starts_at)) : ""}
                certificateNo={title}
                signatoryText={templateFields.signatoryText || "Stylish Holidays"}
                footerText={templateFields.footerText || "Verified by Stylish Holidays."}
                labels={{
                  heading: (templateFields.texts?.heading as string) || adminT(language, "certificates.certificateOfAttendance"),
                  verified: (templateFields.texts?.verifiedBadge as string) || (language === "ar" ? "حضور موثق" : "Verified Attendance"),
                  attendedPrefix: (templateFields.texts?.eventPrefix as string) || "has successfully attended",
                  date: adminT(language, "common.date"),
                  certificateNo: adminT(language, "certificates.certificateNo"),
                  signedBy: adminT(language, "certificates.signedBy"),
                }}
                className="max-w-5xl rounded-[28px]"
                titleClassName="md:text-4xl"
              />
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
          <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
            <CardContent className="p-6">
              <div id="asset-preview-container">
                <EventCardArtwork
                  data={{
                    backgroundUrl: cardDesignBackground || undefined,
                    fallbackGlobalUrl: cardTemplateImage || undefined,
                    fallbackCoverUrl: row.cover_image_url || row.banner_image_url || undefined,
                    venueLogoUrl: (parseCardFields(cardDesignFields).venueLogoUrl as string) || (typeof templateFields.venueLogoUrl === "string" ? templateFields.venueLogoUrl : undefined),
                    headerText: language === "ar" ? "كارت دخول الفعالية" : "Event Access Card",
                    statusText: status,
                    eventTitle: eventTitle(row),
                    attendeeName: row.full_name,
                    cardNo: title,
                    ticketName: row.ticket_name_en || row.ticket_name_ar,
                    dateText: (row.event_starts_at || row.starts_at) ? new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(row.event_starts_at || row.starts_at)) : "",
                    locationText: row.venue_name_en || row.venue_city_en || "",
                    qrValue: row.qr_token || null,
                    ticketNumber: row.ticket_number || undefined,
                    fields: cardDesignFields,
                    isRtl: language === "ar",
                  }}
                  className="max-w-xl"
                />
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
            <CardContent className="space-y-4 p-6">
              <div className="flex h-28 items-center justify-center rounded-[24px] bg-slate-50">
                {row.qr_token ? (
                  <div className="rounded-2xl bg-white p-2 shadow-sm" dir="ltr">
                    <QRCodeSVG value={row.qr_token} size={76} level="H" />
                  </div>
                ) : (
                  <QrCode className="h-16 w-16 text-[#17172f]" />
                )}
              </div>
              <Detail label={adminT(language, "common.customer")}>{row.email}</Detail>
              <Detail label={language === "ar" ? "إرسال الكارت" : "Card sent"}><TableDateTime value={row.card_sent_at} /></Detail>
            </CardContent>
          </Card>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        <Metric label={adminT(language, "common.customer")} value={row.email || "-"} icon={ShieldCheck} />
        <Metric label={adminT(language, "common.event")} value={eventTitle(row)} icon={CalendarDays} />
        <Metric label={adminT(language, "common.status")} value={adminStatusT(language, status)} icon={BadgeCheck} />
      </div>
    </div>
  )
}
