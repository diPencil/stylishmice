import Link from "next/link"
import { useEffect, useState } from "react"
import { BadgeCheck, Eye, EyeOff, FileText, IdCard, Loader2, QrCode, RotateCcw, Save, Sparkles, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display/card"
import { Checkbox } from "@/components/ui/forms/checkbox"
import { Input } from "@/components/ui/forms/input"
import { Label } from "@/components/ui/forms/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/navigation/tabs"
import { ImageUrlDropzone } from "@/components/admin/shared/image-url-dropzone"
import { CERTIFICATE_VISIBILITY_KEYS, CertificateArtwork, parseTemplateFields, resolveCertificateVisibility, type CertificateVisibility } from "@/components/certificates/certificate-artwork"
import { EventCardArtwork } from "@/components/event-cards/event-card-artwork"
import { EVENT_CARD_VISIBILITY_KEYS, defaultEventCardVisibility, type EventCardVisibility } from "@/lib/event-card-template"
import { AdminPageHeader, MetricCard } from "@/components/admin/shared/admin-primitives"
import { useLanguage } from "@/components/providers/language-provider"
import { adminT } from "@/lib/i18n/admin-translations"
import { platformApi } from "@/lib/platform-api"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { CertificateEvent, CustomerAsset, CertificateTemplateOption } from "@/components/admin/documents/certificate-records"
import { normalizeDeliveryEvent, normalizeDelivery } from "@/components/admin/documents/certificate-records"

function normalizeTexts(input?: any): { heading: string; verifiedBadge: string; eventPrefix: string } {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>
  return {
    heading: typeof source.heading === "string" ? source.heading : "",
    verifiedBadge: typeof source.verifiedBadge === "string" ? source.verifiedBadge : "",
    eventPrefix: typeof source.eventPrefix === "string" ? source.eventPrefix : "",
  }
}

export function CertificateBuilder() {
  const { language } = useLanguage()
  const [events, setEvents] = useState<CertificateEvent[]>([])
  const [assets, setAssets] = useState<CustomerAsset[]>([])
  const [selectedEventId, setSelectedEventId] = useState("")
  const [selectedAssetId, setSelectedAssetId] = useState("")
  const [cardTemplateImage, setCardTemplateImage] = useState("")
  const [builderTab, setBuilderTab] = useState<"certificate" | "card">("certificate")
  const [activity, setActivity] = useState("Certificate design workspace is ready.")
  const [builderLoading, setBuilderLoading] = useState(true)
  const [builderTemplates, setBuilderTemplates] = useState<CertificateTemplateOption[]>([])
  const [saveAsDefault, setSaveAsDefault] = useState(true)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [builderCardDesigns, setBuilderCardDesigns] = useState<CertificateTemplateOption[]>([])
  const [cardDesignName, setCardDesignName] = useState("")
  const [cardDesignBackground, setCardDesignBackground] = useState("")
  const [cardDesignVenueLogo, setCardDesignVenueLogo] = useState("")
  const [cardDesignHeader, setCardDesignHeader] = useState("")
  const [cardDesignVisibility, setCardDesignVisibility] = useState<EventCardVisibility>({ ...defaultEventCardVisibility })
  const [saveCardAsDefault, setSaveCardAsDefault] = useState(true)
  const [savingCardDesign, setSavingCardDesign] = useState(false)

  useEffect(() => {
    let active = true
    async function loadBuilderData() {
      try {
        const [eventRows, deliveryRows, templateRows, cardTemplate, cardDesignRows] = await Promise.all([
          platformApi.listEvents(),
          platformApi.listCertificateDelivery(),
          platformApi.listCertificateTemplates(),
          platformApi.getCardTemplateSettings(),
          platformApi.listEventCardTemplates().catch(() => []),
        ])
        if (!active) return

        const normalizedEvents = (eventRows || []).map((row: any) => {
          const template = (templateRows || []).find((item: any) => Number(item.event_id) === Number(row.id))
          const base = normalizeDeliveryEvent(row)
          const fields = parseTemplateFields(template?.field_positions_json)
          return {
            ...base,
            templateName: template?.name || "Certificate template",
            background: template?.template_url || row.cover_image_url || "",
            signatory: fields.signatoryText || base.signatory,
            footer: fields.footerText || base.footer,
            visibility: resolveCertificateVisibility(fields),
            venueLogoUrl: typeof fields.venueLogoUrl === "string" ? fields.venueLogoUrl : "",
            texts: normalizeTexts(fields.texts),
          }
        })
        const normalizedAssets = (deliveryRows || []).map(normalizeDelivery)
        setEvents(normalizedEvents)
        setAssets(normalizedAssets)
        setBuilderCardDesigns(
          (cardDesignRows || []).map((t: any) => ({
            id: String(t.id),
            eventId: String(t.event_id),
            name: t.name || `Card ${t.id}`,
            isDefault: Boolean(t.is_default),
            isActive: t.is_active !== false,
          }))
        )
        setBuilderTemplates(
          (templateRows || []).map((t: any) => ({
            id: String(t.id),
            eventId: String(t.event_id),
            name: t.name || `Template ${t.id}`,
            isDefault: Boolean(t.is_default),
            isActive: t.is_active !== false,
          }))
        )
        setCardTemplateImage(cardTemplate?.imageUrl || "")
        setSelectedEventId((current) => current || normalizedEvents[0]?.id || "")
        setSelectedAssetId((current) => current || normalizedAssets[0]?.id || "")
      } catch (error) {
        if (!active) return
        toast.error("Could not load builder data", { description: error instanceof Error ? error.message : "Check the backend connection." })
      } finally {
        if (active) setBuilderLoading(false)
      }
    }
    loadBuilderData()
    return () => {
      active = false
    }
  }, [])

  const selectedEvent = events.find((event) => event.id === selectedEventId) || events[0]
  const eventAssets = selectedEvent ? assets.filter((asset) => asset.eventId === selectedEvent.id) : []
  const selectedAsset =
    assets.find((asset) => asset.id === selectedAssetId && asset.eventId === selectedEvent?.id) || eventAssets[0] || assets[0]

  const updateEvent = (patch: Partial<CertificateEvent>) => {
    if (!selectedEvent) return
    setEvents((current) => current.map((event) => (event.id === selectedEvent.id ? { ...event, ...patch } : event)))
  }

  const toggleVisibility = (key: keyof CertificateVisibility) => {
    if (!selectedEvent) return
    updateEvent({ visibility: { ...selectedEvent.visibility, [key]: !selectedEvent.visibility[key] } })
  }

  const saveTemplate = async () => {
    if (!selectedEvent?.id || !selectedEvent.templateName.trim() || !selectedEvent.background.trim()) {
      toast.error("Missing template data", { description: "Choose an event, template name, and artwork URL first." })
      return
    }

    try {
      setSavingTemplate(true)
      await platformApi.createCertificateTemplate({
        eventId: Number(selectedEvent.id),
        name: selectedEvent.templateName,
        templateType: "image",
        templateUrl: selectedEvent.background,
        fieldPositions: {
          attendeeName: { x: "50%", y: "35%" },
          eventTitle: { x: "50%", y: "48%" },
          eventDate: { x: "18%", y: "78%" },
          certificateNumber: { x: "50%", y: "78%" },
          signatory: { x: "82%", y: "78%" },
          signatoryText: selectedEvent.signatory,
          footerText: selectedEvent.footer,
          visibility: selectedEvent.visibility,
          venueLogoUrl: selectedEvent.venueLogoUrl,
          texts: selectedEvent.texts,
        },
        isDefault: saveAsDefault,
        isActive: true,
      })
      const templateRows = await platformApi.listCertificateTemplates(Number(selectedEvent.id))
      setBuilderTemplates(
        (templateRows || []).map((t: any) => ({
          id: String(t.id),
          eventId: String(t.event_id),
          name: t.name || `Template ${t.id}`,
          isDefault: Boolean(t.is_default),
          isActive: t.is_active !== false,
        }))
      )
      setActivity(`${selectedEvent.templateName} saved.`)
      toast.success("Template saved", { description: selectedEvent.title })
    } catch (error) {
      toast.error("Template save failed", { description: error instanceof Error ? error.message : "Could not save template." })
    } finally {
      setSavingTemplate(false)
    }
  }

  const makeDefaultTemplate = async (templateId: string) => {
    try {
      await platformApi.setDefaultCertificateTemplate(templateId)
      setBuilderTemplates((current) =>
        current.map((t) =>
          t.eventId === selectedEvent?.id ? { ...t, isDefault: t.id === templateId } : t
        )
      )
      setActivity("Default template updated.")
      toast.success(language === "ar" ? "تم تعيين التصميم الافتراضي" : "Default template updated")
    } catch (error) {
      toast.error("Default update failed", { description: error instanceof Error ? error.message : "Could not update default template." })
    }
  }

  const eventTemplates = selectedEvent ? builderTemplates.filter((t) => t.eventId === selectedEvent.id) : []

  const saveCardDesign = async () => {
    if (!selectedEvent?.id || !cardDesignName.trim()) {
      toast.error(language === "ar" ? "بيانات التصميم ناقصة" : "Missing design data", { description: language === "ar" ? "اكتب اسم التصميم أولاً." : "Give the card design a name first." })
      return
    }
    try {
      setSavingCardDesign(true)
      await platformApi.createEventCardTemplate({
        eventId: Number(selectedEvent.id),
        name: cardDesignName.trim(),
        backgroundUrl: cardDesignBackground.trim() || null,
        fields: {
          venueLogoUrl: cardDesignVenueLogo.trim() || "",
          texts: { header: cardDesignHeader.trim() },
          visibility: cardDesignVisibility,
        },
        isDefault: saveCardAsDefault,
        isActive: true,
      })
      const rows = await platformApi.listEventCardTemplates(Number(selectedEvent.id))
      setBuilderCardDesigns((current) => {
        const others = current.filter((t) => t.eventId !== selectedEvent.id)
        const fresh = (rows || []).map((t: any) => ({
          id: String(t.id),
          eventId: String(t.event_id),
          name: t.name || `Card ${t.id}`,
          isDefault: Boolean(t.is_default),
          isActive: t.is_active !== false,
        }))
        return [...others, ...fresh]
      })
      setCardDesignName("")
      setActivity(`Card design saved for ${selectedEvent.title}.`)
      toast.success(language === "ar" ? "تم حفظ تصميم الكارت" : "Card design saved", { description: selectedEvent.title })
    } catch (error) {
      toast.error(language === "ar" ? "فشل حفظ التصميم" : "Card design save failed", { description: error instanceof Error ? error.message : undefined })
    } finally {
      setSavingCardDesign(false)
    }
  }

  const makeDefaultCardDesign = async (designId: string) => {
    try {
      await platformApi.setDefaultEventCardTemplate(designId)
      setBuilderCardDesigns((current) =>
        current.map((t) => (t.eventId === selectedEvent?.id ? { ...t, isDefault: t.id === designId } : t))
      )
      toast.success(language === "ar" ? "تم تعيين الافتراضي" : "Default card design updated")
    } catch (error) {
      toast.error(language === "ar" ? "فشل التحديث" : "Update failed", { description: error instanceof Error ? error.message : undefined })
    }
  }

  const deleteCardDesign = async (design: CertificateTemplateOption) => {
    try {
      await platformApi.deleteEventCardTemplate(design.id)
      setBuilderCardDesigns((current) => current.filter((t) => t.id !== design.id))
      toast.success(language === "ar" ? "تم حذف التصميم" : "Card design deleted")
    } catch (error) {
      toast.error(language === "ar" ? "تعذر الحذف" : "Delete failed", { description: error instanceof Error ? error.message : undefined })
    }
  }

  const toggleCardDesignVisibility = (key: keyof EventCardVisibility) =>
    setCardDesignVisibility((current) => ({ ...current, [key]: !current[key] }))

  const eventCardDesigns = selectedEvent ? builderCardDesigns.filter((t) => t.eventId === selectedEvent.id) : []

  const saveCardTemplate = async (imageUrl = cardTemplateImage) => {
    try {
      const saved = await platformApi.updateCardTemplateSettings({ imageUrl })
      setCardTemplateImage(saved?.imageUrl || "")
      setActivity(imageUrl ? "Event card template image saved." : "Event card template image removed. Fallback design restored.")
      toast.success(imageUrl ? "Card template saved" : "Card template removed", { description: "Event card data and QR flow are unchanged." })
    } catch (error) {
      toast.error("Card template save failed", { description: error instanceof Error ? error.message : "Could not save card template image." })
    }
  }

  const cardTemplateUploadPanel = (
    <section className="rounded-[20px] border border-slate-100 bg-white p-3 shadow-sm">
      <div className="mb-3">
        <p className="text-sm font-extrabold text-[#17172f]">{language === "ar" ? "صورة تصميم كارت الفعالية" : "Event card design image"}</p>
        <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{language === "ar" ? "يتم وضع بيانات الكارت الحالية فوق الصورة بدون تغيير البيانات." : "Existing event-card data is layered above this image without changing the card data."}</p>
      </div>
      <ImageUrlDropzone
        label={language === "ar" ? "صورة خلفية الكارت" : "Card background image"}
        value={cardTemplateImage}
        onChange={(value) => {
          setCardTemplateImage(value)
          setActivity(value ? "Card template image updated. Save to persist it." : "Card template image cleared. Save to restore fallback.")
        }}
        placeholder="/uploads/assets/card-template.png"
        helperText="Upload PNG, JPG, or WEBP."
        previewClassName="sm:h-[120px]"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="h-10 rounded-xl bg-white font-extrabold" onClick={() => saveCardTemplate()}>
          <Save className="h-4 w-4" />
          {language === "ar" ? "حفظ صورة الكارت" : "Save card image"}
        </Button>
        <Button type="button" variant="outline" className="h-10 rounded-xl bg-white font-extrabold text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => saveCardTemplate("")} disabled={!cardTemplateImage}>
          <RotateCcw className="h-4 w-4" />
          {language === "ar" ? "إزالة الصورة" : "Remove image"}
        </Button>
      </div>
    </section>
  )

  if (builderLoading) {
    return (
      <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
        <CardContent className="flex min-h-[360px] flex-col items-center justify-center gap-4 p-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--primary))]" />
          <div>
            <p className="text-base font-extrabold text-[#17172f]">{language === "ar" ? "جاري تحميل مصمم كانفس..." : "Loading canvas builder..."}</p>
            <p className="mt-2 text-sm font-semibold text-slate-400">{language === "ar" ? "بنجهز الفعاليات والقوالب قبل عرض المصمم." : "Loading events and templates before opening the builder."}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!selectedEvent) {
    return (
      <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
        <CardContent className="space-y-5 p-8">
          <p className="text-base font-extrabold text-[#17172f]">{adminT(language, "certificates.noLiveEvents")}</p>
          <p className="mt-2 text-sm font-semibold text-slate-400">{adminT(language, "certificates.createEventFirst")}</p>
          {cardTemplateUploadPanel}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Builder"
        title={adminT(language, "certificates.builder")}
        description={language === "ar" ? "أضف أكتر من تصميم لنفس الفعالية، واختار الافتراضي، ووزع التصاميم يدويًا من جدول التوزيع." : "Add multiple designs per event, pick the default, and assign designs manually from the delivery table."}
        action={{ label: adminT(language, "certificates.backToDelivery"), href: "/admin/certificates", variant: "outline" }}
      />

      <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
        <CardContent className="grid gap-3 p-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-sm font-bold">{adminT(language, "common.event")}</Label>
            <Select
              value={selectedEventId}
              onValueChange={(value) => {
                setSelectedEventId(value)
                const firstAsset = assets.find((asset) => asset.eventId === value)
                setSelectedAssetId(firstAsset?.id || "")
              }}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {events.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-bold">{language === "ar" ? "العميل للمعاينة" : "Preview customer"}</Label>
            <Select value={selectedAsset?.id || ""} onValueChange={setSelectedAssetId}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {eventAssets.length ? eventAssets.map((asset) => (
                  <SelectItem key={asset.id} value={asset.id}>
                    {asset.attendee}
                  </SelectItem>
                )) : <SelectItem value="none" disabled>{adminT(language, "certificates.noCheckedCustomers")}</SelectItem>}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label={language === "ar" ? "تمبلتات الشهادات" : "Certificate templates"} value={eventTemplates.length} icon={FileText} />
        <MetricCard label={language === "ar" ? "شهادات صادرة" : "Issued certificates"} value={eventAssets.filter((asset) => asset.certificateStatus === "sent").length} icon={BadgeCheck} />
        <MetricCard label={language === "ar" ? "تمبلتات الكروت" : "Card templates"} value={eventCardDesigns.length} icon={IdCard} />
        <MetricCard label={language === "ar" ? "كروت صادرة" : "Issued cards"} value={eventAssets.filter((asset) => asset.cardStatus === "sent").length} icon={QrCode} />
      </div>

      <Tabs value={builderTab} onValueChange={(value) => setBuilderTab(value as "certificate" | "card")} className="space-y-5" dir={language === "ar" ? "rtl" : "ltr"}>
        <TabsList className="grid w-full grid-cols-2 rounded-2xl bg-white/70 p-1 lg:w-[480px]">
          <TabsTrigger value="certificate" className="rounded-xl">{language === "ar" ? "الشهادة" : "Certificate"}</TabsTrigger>
          <TabsTrigger value="card" className="rounded-xl">{language === "ar" ? "كارت الفعالية" : "Event Card"}</TabsTrigger>
        </TabsList>

        <TabsContent value="certificate">
          <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold">
            <Sparkles className="h-5 w-5 text-[hsl(var(--primary))]" />
            {language === "ar" ? "إعدادات الشهادة" : "Certificate Settings"}
          </CardTitle>
          <p className="text-sm font-medium text-slate-400">{adminT(language, "certificates.templatePerEvent")}</p>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-bold">{adminT(language, "certificates.templateName")}</Label>
              <Input value={selectedEvent.templateName} onChange={(event) => updateEvent({ templateName: event.target.value })} className="h-11 rounded-xl" />
            </div>
              <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-bold">{language === "ar" ? "إظهار / إخفاء عناصر الشهادة" : "Show / hide certificate fields"}</Label>
              <div className="grid gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-2">
                {CERTIFICATE_VISIBILITY_KEYS.map((key) => {
                  const on = selectedEvent.visibility[key]
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleVisibility(key)}
                      className={cn(
                        "flex h-10 items-center justify-between rounded-xl border bg-white px-3 text-xs font-extrabold transition",
                        on ? "border-[hsl(var(--primary)/0.35)] text-[#17172f]" : "border-slate-200 text-slate-400"
                      )}
                    >
                      <span className="capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                      {on ? <Eye className="h-4 w-4 text-[hsl(var(--primary))]" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  )
                })}
              </div>
              <p className="text-xs font-semibold leading-5 text-slate-400">
                {language === "ar" ? "اسم العميل يظهر دائمًا. أخفِ الباقي لو الشهادة صورة جاهزة." : "Customer name always shows. Hide the rest when the artwork already contains them."}
              </p>
            </div>
            <ImageUrlDropzone
              label="Certificate artwork URL"
              value={selectedEvent.background}
              onChange={(value) => {
                updateEvent({ background: value })
                setActivity(`Artwork updated for ${selectedEvent.title}. Dynamic fields kept their assigned positions.`)
              }}
              helperText="Paste the certificate image URL, or drag an image/link here. Data fields stay fixed."
            />
            <div className="space-y-2">
              <Label className="text-sm font-bold">{language === "ar" ? "نصوص الحقول (اختياري)" : "Field texts (optional)"}</Label>
              <div className="grid gap-3">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-500">{language === "ar" ? "العنوان" : "Heading"}</Label>
                  <Input value={selectedEvent.texts.heading} onChange={(event) => updateEvent({ texts: { ...selectedEvent.texts, heading: event.target.value } })} placeholder="CERTIFICATE OF ATTENDANCE" className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-500">{language === "ar" ? "الشارة" : "Verified badge"}</Label>
                  <Input value={selectedEvent.texts.verifiedBadge} onChange={(event) => updateEvent({ texts: { ...selectedEvent.texts, verifiedBadge: event.target.value } })} placeholder="Verified Attendance" className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-500">{language === "ar" ? "سطر الحضور" : "Attendance line"}</Label>
                  <Input value={selectedEvent.texts.eventPrefix} onChange={(event) => updateEvent({ texts: { ...selectedEvent.texts, eventPrefix: event.target.value } })} placeholder="has successfully attended" className="h-11 rounded-xl" />
                </div>
              </div>
              <p className="text-xs font-semibold leading-5 text-slate-400">
                {language === "ar" ? "اتركه فاضي للنص الافتراضي." : "Leave blank for the default text."}
              </p>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-bold">{adminT(language, "certificates.signedBy")}</Label>
              <Input value={selectedEvent.signatory} onChange={(event) => updateEvent({ signatory: event.target.value })} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-bold">{adminT(language, "certificates.footerText")}</Label>
              <Input value={selectedEvent.footer} onChange={(event) => updateEvent({ footer: event.target.value })} className="h-11 rounded-xl" />
            </div>
              </div>
            <Button className="h-11 w-full rounded-2xl bg-[hsl(var(--primary))] font-extrabold text-white hover:bg-[hsl(var(--primary)/0.9)]" onClick={saveTemplate} disabled={savingTemplate}>
              <Save className="h-4 w-4" />
              {savingTemplate ? (language === "ar" ? "جاري الحفظ..." : "Saving...") : (language === "ar" ? "حفظ تصميم الشهادة" : "Save Certificate Template")}
            </Button>
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-600">
              <Checkbox checked={saveAsDefault} onCheckedChange={(checked) => setSaveAsDefault(Boolean(checked))} />
              {language === "ar" ? "تعيين كتصميم افتراضي للفعالية" : "Set as event default design"}
            </label>
            {eventTemplates.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-sm font-bold">{language === "ar" ? "تصاميم الشهادات" : "Certificate designs"}</Label>
                  <Link href="/admin/certificates/templates" className="text-xs font-extrabold text-[hsl(var(--primary))] hover:underline">
                    {language === "ar" ? "عرض الكل" : "View all"}
                  </Link>
                </div>
                <div className="space-y-2">
                  {eventTemplates.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 px-3 py-2">
                      <span className="min-w-0 truncate text-xs font-extrabold text-[#17172f]">
                        {t.name}
                        {t.isDefault && <span className="ms-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-700">{language === "ar" ? "افتراضي" : "Default"}</span>}
                      </span>
                      {!t.isDefault && (
                        <Button type="button" variant="outline" size="sm" className="h-8 shrink-0 rounded-xl bg-white text-xs font-bold" onClick={() => makeDefaultTemplate(t.id)}>
                          {language === "ar" ? "افتراضي" : "Make default"}
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
        </CardContent>
      </Card>

        <Card className="overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader className="flex flex-col gap-3 border-b border-slate-100 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-base font-extrabold">{language === "ar" ? "معاينة الشهادة" : "Certificate Preview"}</CardTitle>
              <p className="mt-1 text-sm font-medium text-slate-400">{adminT(language, "certificates.previewCopy")}</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 p-4">
            <CertificateArtwork
              backgroundUrl={selectedEvent.background}
              logoUrl="/logo.png"
              visibility={selectedEvent.visibility}
              attendeeName={selectedAsset?.attendee || "Customer name"}
              eventTitle={selectedEvent.title}
              dateText={selectedEvent.date ? new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(selectedEvent.date)) : "Event date"}
              certificateNo={selectedAsset?.certificateNo || "Certificate number"}
              signatoryText={selectedEvent.signatory}
              footerText={selectedEvent.footer}
              labels={{
                heading: selectedEvent.texts.heading || adminT(language, "certificates.certificateOfAttendance"),
                verified: selectedEvent.texts.verifiedBadge || "Verified Attendance",
                attendedPrefix: selectedEvent.texts.eventPrefix || "has successfully attended",
                date: adminT(language, "common.date"),
                certificateNo: adminT(language, "certificates.certificateNo"),
                signedBy: adminT(language, "certificates.signedBy"),
              }}
              className="max-w-4xl"
            />
            <div className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-500">{activity}</div>
          </CardContent>
        </Card>
          </div>
        </TabsContent>

        <TabsContent value="card">
          <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold">
            <Sparkles className="h-5 w-5 text-[hsl(var(--primary))]" />
            {language === "ar" ? "إعدادات الكارت" : "Event Card Settings"}
          </CardTitle>
          <p className="text-sm font-medium text-slate-400">{language === "ar" ? "صمم كارت الدخول الخاص بكل فعالية." : "Design the access card for each event."}</p>
        </CardHeader>
        <CardContent className="space-y-4">
              <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-bold">{language === "ar" ? "اسم تصميم الكارت" : "Card design name"}</Label>
              <Input value={cardDesignName} onChange={(event) => setCardDesignName(event.target.value)} placeholder={language === "ar" ? "مثال: كارت VIP" : "e.g. VIP Card"} className="h-11 rounded-xl" />
            </div>
            <ImageUrlDropzone
              label={language === "ar" ? "صورة خلفية الكارت (للتصميم)" : "Card background image (for this design)"}
              value={cardDesignBackground}
              onChange={(value) => setCardDesignBackground(value)}
              placeholder="/uploads/assets/card-template.png"
              helperText={language === "ar" ? "اتركها فاضية للخلفية الافتراضية." : "Leave empty for the default background."}
              previewClassName="sm:h-[120px]"
            />
            <ImageUrlDropzone
              label={language === "ar" ? "لوجو مكان الفعالية (للتصميم)" : "Venue logo (for this design)"}
              value={cardDesignVenueLogo}
              onChange={(value) => setCardDesignVenueLogo(value)}
              placeholder="/uploads/assets/venue-logo.png"
              helperText={language === "ar" ? "يظهر جنب لوجو المشروع على الكارت." : "Shown next to the project logo on the card."}
              previewClassName="sm:h-[120px]"
            />
            <div className="space-y-2">
              <Label className="text-sm font-bold">{language === "ar" ? "عنوان الكارت" : "Card heading"}</Label>
              <Input value={cardDesignHeader} onChange={(event) => setCardDesignHeader(event.target.value)} placeholder="Event Access Card" className="h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-bold">{language === "ar" ? "إظهار / إخفاء عناصر الكارت" : "Show / hide card fields"}</Label>
              <div className="grid gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-2">
                {EVENT_CARD_VISIBILITY_KEYS.map((key) => {
                  const on = cardDesignVisibility[key]
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleCardDesignVisibility(key)}
                      className={cn(
                        "flex h-10 items-center justify-between rounded-xl border bg-white px-3 text-xs font-extrabold transition",
                        on ? "border-[hsl(var(--primary)/0.35)] text-[#17172f]" : "border-slate-200 text-slate-400"
                      )}
                    >
                      <span className="capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                      {on ? <Eye className="h-4 w-4 text-[hsl(var(--primary))]" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  )
                })}
              </div>
            </div>
            <Button className="h-11 w-full rounded-2xl bg-[hsl(var(--primary))] font-extrabold text-white hover:bg-[hsl(var(--primary)/0.9)]" onClick={saveCardDesign} disabled={savingCardDesign}>
              <Save className="h-4 w-4" />
              {savingCardDesign ? (language === "ar" ? "جاري الحفظ..." : "Saving...") : (language === "ar" ? "حفظ تصميم الكارت" : "Save Card Design")}
            </Button>
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-600">
              <Checkbox checked={saveCardAsDefault} onCheckedChange={(checked) => setSaveCardAsDefault(Boolean(checked))} />
              {language === "ar" ? "تعيين كتصميم افتراضي للفعالية" : "Set as event default design"}
            </label>
            {eventCardDesigns.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-sm font-bold">{language === "ar" ? "تصاميم كارت الفعالية" : "Event card designs"}</Label>
                  <Link href="/admin/certificates/templates" className="text-xs font-extrabold text-[hsl(var(--primary))] hover:underline">
                    {language === "ar" ? "عرض الكل" : "View all"}
                  </Link>
                </div>
                <div className="space-y-2">
                  {eventCardDesigns.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 px-3 py-2">
                      <span className="min-w-0 truncate text-xs font-extrabold text-[#17172f]">
                        {t.name}
                        {t.isDefault && <span className="ms-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-700">{language === "ar" ? "افتراضي" : "Default"}</span>}
                      </span>
                      <span className="flex shrink-0 gap-1">
                        {!t.isDefault && (
                          <Button type="button" variant="outline" size="sm" className="h-8 rounded-xl bg-white text-xs font-bold" onClick={() => makeDefaultCardDesign(t.id)}>
                            {language === "ar" ? "افتراضي" : "Make default"}
                          </Button>
                        )}
                        <Button type="button" variant="outline" size="sm" className="h-8 rounded-xl bg-white px-2.5 text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => deleteCardDesign(t)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <section className="rounded-[20px] border border-slate-100 bg-white p-3 shadow-sm">
              <div className="mb-3">
                <p className="text-sm font-extrabold text-[#17172f]">{language === "ar" ? "صورة تصميم كارت الفعالية" : "Event card design image"}</p>
                <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{language === "ar" ? "يتم وضع بيانات الكارت الحالية فوق الصورة بدون تغيير البيانات." : "Existing event-card data is layered above this image without changing the card data."}</p>
              </div>
              <ImageUrlDropzone
                label={language === "ar" ? "صورة خلفية الكارت" : "Card background image"}
                value={cardTemplateImage}
                onChange={(value) => {
                  setCardTemplateImage(value)
                  setActivity(value ? "Card template image updated. Save to persist it." : "Card template image cleared. Save to restore fallback.")
                }}
                placeholder="/uploads/assets/card-template.png"
                helperText="Upload PNG, JPG, or WEBP."
                previewClassName="sm:h-[120px]"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" variant="outline" className="h-10 rounded-xl bg-white font-extrabold" onClick={() => saveCardTemplate()}>
                  <Save className="h-4 w-4" />
                  {language === "ar" ? "حفظ صورة الكارت" : "Save card image"}
                </Button>
                <Button type="button" variant="outline" className="h-10 rounded-xl bg-white font-extrabold text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => saveCardTemplate("")} disabled={!cardTemplateImage}>
                  <RotateCcw className="h-4 w-4" />
                  {language === "ar" ? "إزالة الصورة" : "Remove image"}
                </Button>
              </div>
            </section>
            <ImageUrlDropzone
              label={language === "ar" ? "لوجو مكان الفعالية (للكارت)" : "Venue logo (for event card)"}
              value={selectedEvent.venueLogoUrl}
              onChange={(value) => {
                updateEvent({ venueLogoUrl: value })
                setActivity(value ? "Venue logo updated. It appears next to the project logo on the card." : "Venue logo cleared.")
              }}
              placeholder="/uploads/assets/venue-logo.png"
              helperText={language === "ar" ? "يظهر جنب لوجو المشروع على الكارت." : "Shown next to the project logo on the card."}
              previewClassName="sm:h-[120px]"
            />
              </div>
        </CardContent>
      </Card>

        <Card className="overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
          <CardHeader className="flex flex-col gap-3 border-b border-slate-100 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-base font-extrabold">{language === "ar" ? "معاينة الكارت" : "Card Preview"}</CardTitle>
              <p className="mt-1 text-sm font-medium text-slate-400">{language === "ar" ? "معاينة حية لتصميم الكارت الحالي." : "Live preview of the current card design."}</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 p-4">
            <EventCardArtwork
              data={{
                backgroundUrl: cardDesignBackground || undefined,
                fallbackGlobalUrl: cardTemplateImage || undefined,
                venueLogoUrl: cardDesignVenueLogo || undefined,
                headerText: cardDesignHeader || undefined,
                statusText: "ready",
                eventTitle: selectedEvent.title,
                attendeeName: selectedAsset?.attendee || "Customer name",
                cardNo: selectedAsset?.cardNo || "Card number",
                ticketName: selectedAsset?.ticket || undefined,
                dateText: selectedEvent.date ? new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(selectedEvent.date)) : "Event date",
                locationText: "",
                qrValue: null,
                ticketNumber: selectedAsset?.cardNo,
                fields: { venueLogoUrl: cardDesignVenueLogo, texts: { header: cardDesignHeader }, visibility: cardDesignVisibility },
                isRtl: language === "ar",
              }}
              className="max-w-xl"
            />
            <div className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-500">{activity}</div>
          </CardContent>
        </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
