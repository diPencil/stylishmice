import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { BadgeCheck, CalendarDays, CheckCircle2, ImageIcon, MapPin, Search, ShieldCheck, Stethoscope, Ticket, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/display/badge"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/display/card"
import { Input } from "@/components/ui/forms/input"
import { Label } from "@/components/ui/forms/label"
import { CatalogSelect } from "@/components/admin/shared/catalog-select"
import { Progress } from "@/components/ui/feedback/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/navigation/tabs"
import { Textarea } from "@/components/ui/forms/textarea"
import { Checkbox } from "@/components/ui/forms/checkbox"
import { ConfirmAction } from "@/components/admin/shared/confirm-action"
import { ImageGalleryDropzone, ImageUrlDropzone } from "@/components/admin/shared/image-url-dropzone"
import { TableDateTime } from "@/components/admin/shared/table-date-time"
import { apiAssetUrl, platformApi } from "@/lib/platform-api"
import { useLanguage } from "@/components/providers/language-provider"
import { adminStatusT, adminT } from "@/lib/i18n/admin-translations"
import { cn } from "@/lib/utils"
import type { DetailState } from "@/components/admin/details/detail-primitives"
import { emptyState, value, PageState, BackButton, statusClass, Metric, Detail, money } from "@/components/admin/details/detail-primitives"

function parseStringArrayField(input: unknown, fieldName: string) {
  if (input == null) return []
  if (Array.isArray(input)) {
    if (input.every((item) => typeof item === "string")) return input
    throw new Error(`${fieldName} must contain only strings`)
  }
  if (typeof input !== "string") throw new Error(`${fieldName} must be a JSON array`)
  const serialized = input.trim()
  if (!serialized) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    throw new Error(`${fieldName} contains invalid JSON: ${error instanceof Error ? error.message : "parse failed"}`)
  }
  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
    throw new Error(`${fieldName} must be an array of strings`)
  }
  return parsed
}

function Field({ label, inputValue, onChange, type = "text", className, disabled, dir }: { label: string; inputValue: string; onChange: (next: string) => void; type?: string; className?: string; disabled?: boolean; dir?: "ltr" | "rtl" }) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">{label}</Label>
      <Input type={type} value={inputValue} onChange={(event) => onChange(event.target.value)} disabled={disabled} dir={dir} className={cn("h-11 rounded-2xl border-slate-200 bg-slate-50 font-bold disabled:opacity-70", dir === "rtl" && "text-right")} />
    </div>
  )
}

function TextAreaField({ label, inputValue, onChange, className, dir }: { label: string; inputValue: string; onChange: (next: string) => void; className?: string; dir?: "ltr" | "rtl" }) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">{label}</Label>
      <Textarea value={inputValue} onChange={(event) => onChange(event.target.value)} dir={dir} className={cn("min-h-[112px] rounded-2xl border-slate-200 bg-slate-50 font-semibold leading-6", dir === "rtl" && "text-right")} />
    </div>
  )
}

function PdfUploadField({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const { language } = useLanguage()
  const [uploading, setUploading] = useState(false)

  async function upload(file?: File | null) {
    if (!file) return
    if (file.type !== "application/pdf") {
      toast.error(language === "ar" ? "ملف PDF فقط" : "PDF only")
      return
    }
    setUploading(true)
    try {
      const uploaded = await platformApi.uploadPlatformAssetFile(file)
      onChange(uploaded.url || "")
      toast.success(language === "ar" ? "تم رفع ملف الفعالية" : "Event PDF uploaded")
    } catch (error) {
      toast.error(language === "ar" ? "فشل رفع PDF" : "PDF upload failed", { description: error instanceof Error ? error.message : "" })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Label className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">{language === "ar" ? "ملف الفعالية PDF" : "Event PDF"}</Label>
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
        <Input type="file" accept="application/pdf" disabled={uploading} onChange={(event) => upload(event.target.files?.[0])} className="h-11 rounded-xl bg-white font-bold" />
        {value ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-9 rounded-xl text-xs font-bold">
              <Link href={apiAssetUrl(value)} target="_blank">{language === "ar" ? "عرض PDF" : "View PDF"}</Link>
            </Button>
            <Button type="button" variant="outline" onClick={() => onChange("")} className="h-9 rounded-xl text-xs font-bold text-red-600">
              {language === "ar" ? "إزالة" : "Remove"}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function toLocalInput(input?: string) {
  if (!input) return ""
  const date = new Date(input)
  if (Number.isNaN(date.getTime())) return input
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function fromLocalInput(input: string) {
  return input ? new Date(input).toISOString().slice(0, 19).replace("T", " ") : null
}

export function LiveEventDetailPage({ id, initialMode }: { id: string; initialMode: "preview" | "edit" }) {
  const { language } = useLanguage()
  const [state, setState] = useState<DetailState<any>>(emptyState)
  const [form, setForm] = useState<any>(null)
  const [periods, setPeriods] = useState<any[]>([])
  const [specialties, setSpecialties] = useState<any[]>([])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await platformApi.getEvent(id)
        const allPeriods = await Promise.all((data.tickets || []).map((ticket: any) => platformApi.listPricePeriods(ticket.id)))
        if (!active) return
        setState({ loading: false, error: "", data })
        setPeriods(allPeriods.flat())
        const event = data.event
        setForm({
          titleAr: value(event, "title_ar"),
          titleEn: value(event, "title_en"),
          slug: value(event, "slug"),
          status: value(event, "status") || "draft",
          type: value(event, "type") || "conference",
          catalogIds: Array.isArray(event?.catalogIds)
            ? event.catalogIds.map((item: any) => String(item))
            : Array.isArray(event?.catalogs)
              ? event.catalogs.map((item: any) => String(item.id))
              : [],
          organizerName: value(event, "custom_organizer_name") || value(event, "organizer_name") || "Stylish Holidays",
          cityName: value(event, "city_name"),
          venueName: value(event, "custom_venue_name"),
          maxAttendees: String(value(event, "max_attendees") || ""),
          startsAt: toLocalInput(value(event, "starts_at")),
          endsAt: toLocalInput(value(event, "ends_at")),
          registrationStartsAt: toLocalInput(value(event, "registration_starts_at")),
          registrationEndsAt: toLocalInput(value(event, "registration_ends_at")),
          summaryAr: value(event, "summary_ar"),
          summaryEn: value(event, "summary_en"),
          descriptionAr: value(event, "description_ar"),
          descriptionEn: value(event, "description_en"),
          agendaAr: value(event, "agenda_ar"),
          agendaEn: value(event, "agenda_en"),
          checkInNotesAr: value(event, "checkin_notes_ar"),
          checkInNotesEn: value(event, "checkin_notes_en"),
          termsAr: value(event, "ticket_terms_ar"),
          termsEn: value(event, "ticket_terms_en"),
          coverImageUrl: value(event, "cover_image_url"),
          bannerImageUrl: value(event, "banner_image_url"),
          eventDetailsImageUrl: value(event, "event_details_image_url"),
          eventPdfUrl: value(event, "event_pdf_url"),
          gallery: parseStringArrayField(value(event, "gallery_json"), "Event gallery").join("\n"),
          googleMapsUrl: value(event, "google_maps_url"),
          seoTitle: value(event, "seo_title"),
          seoDescription: value(event, "seo_description"),
          seoKeywords: value(event, "seo_keywords"),
          publicRegistrationEnabled: Number(value(event, "public_registration_enabled") || 1) === 1,
          registrationApprovalMode: value(event, "registration_approval_mode") || "automatic",
          registrationAccess: value(event, "registration_access") || "guest_allowed",
          maxTicketsPerCheckout: String(value(event, "max_tickets_per_checkout") || "1"),
          capacityHoldHoursOverride: String(value(event, "capacity_hold_hours_override") || ""),
          manualPaymentEnabled: Number(value(event, "manual_payment_enabled") || 1) === 1,
          targetAllSpecialties: Number(value(event, "target_all_specialties")) === 1,
          specialtyIds: Array.isArray(event?.targetSpecialties) ? event.targetSpecialties.map((item: any) => String(item.id)) : [],
        })
      } catch (error) {
        if (active) setState({ loading: false, error: error instanceof Error ? error.message : "Request failed", data: null })
      }
    }
    load()
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    platformApi.listSpecialties(false).then(setSpecialties).catch(() => setSpecialties([]))
  }, [])

  const event = state.data?.event
  const tickets = state.data?.tickets || []
  const bookedPercent = event?.max_attendees ? Math.round((Number(event.attendees_count || 0) / Number(event.max_attendees)) * 100) : 0
  const gallery = useMemo(() => String(form?.gallery || "").split("\n").map((item) => item.trim()).filter(Boolean), [form?.gallery])

  async function saveEvent() {
    if (!form) {
      toast.error(language === "ar" ? "لا توجد بيانات للحفظ" : "Nothing to save", { description: language === "ar" ? "استنى تحميل الفعالية الأول." : "Wait for the event to load first." })
      return
    }
    try {
      await platformApi.updateEvent(id, {
        slug: form.slug,
        titleAr: form.titleAr,
        titleEn: form.titleEn,
        summaryAr: form.summaryAr,
        summaryEn: form.summaryEn,
        descriptionAr: form.descriptionAr,
        descriptionEn: form.descriptionEn,
        agendaAr: form.agendaAr,
        agendaEn: form.agendaEn,
        checkInNotesAr: form.checkInNotesAr,
        checkInNotesEn: form.checkInNotesEn,
        termsAr: form.termsAr,
        termsEn: form.termsEn,
        type: String(form.type || "conference").toLowerCase(),
        status: form.status,
        startsAt: fromLocalInput(form.startsAt),
        endsAt: fromLocalInput(form.endsAt),
        registrationStartsAt: fromLocalInput(form.registrationStartsAt),
        registrationEndsAt: fromLocalInput(form.registrationEndsAt),
        publicRegistrationEnabled: Boolean(form.publicRegistrationEnabled),
        registrationApprovalMode: form.registrationApprovalMode || "automatic",
        registrationAccess: form.registrationAccess || "guest_allowed",
        maxTicketsPerCheckout: Number(form.maxTicketsPerCheckout) || 1,
        capacityHoldHoursOverride: Number(form.capacityHoldHoursOverride || 0) || null,
        manualPaymentEnabled: Boolean(form.manualPaymentEnabled),
        timezone: "Africa/Cairo",
        maxAttendees: Number(form.maxAttendees || 0) || null,
        coverImageUrl: form.coverImageUrl || null,
        bannerImageUrl: form.bannerImageUrl || null,
        eventDetailsImageUrl: form.eventDetailsImageUrl || null,
        eventPdfUrl: form.eventPdfUrl || null,
        gallery: gallery,
        googleMapsUrl: form.googleMapsUrl || null,
        venueId: event?.venue_id || null,
        organizerId: event?.organizer_id || null,
        organizerName: String(form.organizerName || "").trim() || null,
        cityName: String(form.cityName || "").trim() || null,
        venueName: String(form.venueName || "").trim() || null,
        seoTitle: String(form.seoTitle || "").trim() || null,
        seoDescription: String(form.seoDescription || "").trim() || null,
        seoKeywords: String(form.seoKeywords || "").trim() || null,
        targetAllSpecialties: Boolean(form.targetAllSpecialties),
        specialtyIds: form.targetAllSpecialties ? [] : (form.specialtyIds || []).map(Number),
        catalogIds: (form.catalogIds || []).map(Number),
      })
      toast.success(language === "ar" ? "تم حفظ الفعالية" : "Event saved", { description: language === "ar" ? "تم تحديث سجل قاعدة البيانات الفعلي." : "Event details were updated." })
    } catch (error) {
      toast.error(language === "ar" ? "فشل الحفظ" : "Save failed", { description: error instanceof Error ? error.message : (language === "ar" ? "تعذر تحديث الفعالية." : "Could not update event.") })
    }
  }

  if (state.loading || state.error || !event || !form) return <PageState backHref="/admin/events" backLabel={language === "ar" ? "رجوع للفعاليات" : "Back to Events"} loading={state.loading} error={state.error} />

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <BackButton href="/admin/events" label={language === "ar" ? "رجوع للفعاليات" : "Back to Events"} />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge className="rounded-xl bg-[hsl(var(--primary))] text-white hover:bg-[hsl(var(--primary))]">{language === "ar" ? "تفاصيل الفعالية" : "Event Details"}</Badge>
            <Badge className={cn("rounded-xl capitalize", statusClass(form.status))}>{adminStatusT(language, form.status)}</Badge>
          </div>
          <h1 className="mt-3 text-xl font-extrabold tracking-tight text-[#17172f] md:text-2xl">{form.titleEn}</h1>
          <p className="mt-2 max-w-3xl text-sm font-medium leading-6 text-slate-500">{language === "ar" ? (form.summaryAr || "تفاصيل الفعالية المباشرة.") : (form.summaryEn || "Live event details.")}</p>
        </div>
        <ConfirmAction title={language === "ar" ? "حفظ تعديلات الفعالية؟" : "Save event changes?"} description={language === "ar" ? "سيتم تحديث تفاصيل الفعالية." : "This will update the event details."} confirmLabel={language === "ar" ? "حفظ التعديلات" : "Save changes"} tone="success" onConfirm={saveEvent}>
          <Button className="h-10 rounded-2xl px-5 font-extrabold">
            <CheckCircle2 className="h-4 w-4" />
            {language === "ar" ? "حفظ التعديلات" : "Save Changes"}
          </Button>
        </ConfirmAction>
      </div>

      <Tabs defaultValue={initialMode} className="space-y-5">
        <TabsList className="grid h-auto w-full rounded-2xl bg-white/70 p-1 sm:w-[420px] sm:grid-cols-2">
          <TabsTrigger value="preview" className="rounded-xl py-2.5 font-extrabold">{adminT(language, "common.preview")}</TabsTrigger>
          <TabsTrigger value="edit" className="rounded-xl py-2.5 font-extrabold">{adminT(language, "events.editEvent")}</TabsTrigger>
        </TabsList>

        <TabsContent value="preview" className="space-y-5">
          <section className="overflow-hidden rounded-[30px] bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
            <div className="grid lg:grid-cols-[1fr_360px]">
              <div className="p-6 md:p-8">
                <Badge className="rounded-xl bg-[hsl(var(--primary)/0.10)] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.10)]">{form.type}</Badge>
                <h2 className="mt-5 text-2xl font-extrabold text-[#17172f] md:text-2xl">{language === "ar" ? form.titleAr : form.titleEn}</h2>
                <p className="mt-2 text-sm font-semibold text-slate-400">{form.slug}</p>
                <p className="mt-5 max-w-2xl text-sm font-medium leading-7 text-slate-600">{language === "ar" ? (form.descriptionAr || form.summaryAr) : (form.descriptionEn || form.summaryEn)}</p>
              </div>
              <div className="min-h-[260px] bg-slate-100">
                {form.coverImageUrl ? <img src={apiAssetUrl(form.coverImageUrl)} alt={form.titleEn} className="h-full w-full object-cover" /> : null}
              </div>
            </div>
            <div className="grid gap-4 border-t border-slate-100 p-5 md:grid-cols-4 md:p-6">
              <Metric label={adminT(language, "events.seats")} value={Number(event.max_attendees || 0).toLocaleString()} icon={Ticket} />
              <Metric label={adminT(language, "status.registered")} value={Number(event.attendees_count || event.registrations_count || 0).toLocaleString()} icon={Users} />
              <Metric label={adminT(language, "common.tickets")} value={language === "ar" ? `${tickets.length} أنواع` : `${tickets.length} types`} icon={CalendarDays} />
              <Metric label={adminT(language, "events.rating")} value={Number(event.average_rating || 0).toFixed(1)} icon={BadgeCheck} />
            </div>
          </section>

          <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
            <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
              <CardHeader><CardTitle className="text-base font-extrabold">{language === "ar" ? "كل تفاصيل الفعالية" : "Full Event Details"}</CardTitle></CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <Detail label={adminT(language, "createEvent.arabicTitle")}>{form.titleAr}</Detail>
                <Detail label={language === "ar" ? "المنظم" : "Organizer"}>{form.organizerName || "-"}</Detail>
                <Detail label={language === "ar" ? "المكان" : "Venue"}>{form.venueName || value(event, "venue_name_en") || "-"}</Detail>
                <Detail label={language === "ar" ? "المدينة" : "City"}>{form.cityName || value(event, "venue_city_en") || "-"}</Detail>
                <Detail label={language === "ar" ? "خريطة Google" : "Google map"}>{form.googleMapsUrl || "-"}</Detail>
                <Detail label={language === "ar" ? "بداية الفعالية" : "Event starts"}><TableDateTime value={event.starts_at} /></Detail>
                <Detail label={language === "ar" ? "نهاية الفعالية" : "Event ends"}><TableDateTime value={event.ends_at} /></Detail>
                <Detail label={language === "ar" ? "فتح التسجيل" : "Registration opens"}><TableDateTime value={event.registration_starts_at} /></Detail>
                <Detail label={language === "ar" ? "غلق التسجيل" : "Registration closes"}><TableDateTime value={event.registration_ends_at} /></Detail>
                <Detail label={language === "ar" ? "الوصف العربي" : "Arabic description"} wide>{form.descriptionAr || form.summaryAr}</Detail>
              </CardContent>
            </Card>
            <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
              <CardHeader><CardTitle className="text-base font-extrabold">{language === "ar" ? "سعة الحجز" : "Booking Capacity"}</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-extrabold">{bookedPercent}%</p>
                    <p className="text-sm font-medium text-slate-400">{language === "ar" ? "مقاعد مسجلة" : "registered seats"}</p>
                  </div>
                  <Badge className={cn("rounded-xl capitalize", statusClass(form.status))}>{adminStatusT(language, form.status)}</Badge>
                </div>
                <Progress value={bookedPercent} className="mt-5 h-3 bg-slate-100 [&>div]:bg-[hsl(var(--primary))]" />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
              <CardHeader><CardTitle className="text-base font-extrabold">{language === "ar" ? "التذاكر والتسعير" : "Tickets & Pricing"}</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {tickets.length ? tickets.map((ticket: any) => (
                  <div key={ticket.id} className="rounded-2xl border border-slate-100 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-extrabold text-[#17172f]">{ticket.name_en}</p>
                        <p className="text-xs font-bold text-slate-400">{ticket.sold_count || 0}/{ticket.quota || 0} {language === "ar" ? "مباع" : "sold"}</p>
                      </div>
                      <Badge className={cn("rounded-xl", ticket.is_active ? statusClass("active") : statusClass("disabled"))}>{adminStatusT(language, ticket.is_active ? "active" : "disabled")}</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {periods.filter((period) => period.ticket_type_id === ticket.id).map((period) => (
                        <span key={period.id} className="rounded-full bg-slate-50 px-3 py-1 text-xs font-extrabold text-slate-600">
                          {period.label_en}: {money(period.price_usd || period.price, "USD")} / {money(period.price_egp || period.price, "EGP")}
                        </span>
                      ))}
                    </div>
                  </div>
                )) : <p className="text-sm font-semibold text-slate-400">{language === "ar" ? "لم يتم إنشاء تذاكر لهذه الفعالية بعد." : "No tickets created for this event yet."}</p>}
              </CardContent>
            </Card>
            <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
              <CardHeader><CardTitle className="text-base font-extrabold">{language === "ar" ? "معرض الصور" : "Gallery"}</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-3 gap-2">
                {gallery.length ? gallery.map((image) => (
                  <div key={image} className="aspect-square overflow-hidden rounded-2xl bg-slate-100">
                    <img src={apiAssetUrl(image)} alt="Event gallery" className="h-full w-full object-cover" />
                  </div>
                )) : <p className="col-span-3 text-sm font-semibold text-slate-400">{language === "ar" ? "لا توجد صور في المعرض بعد." : "No gallery images yet."}</p>}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="edit" className="space-y-5">
          <EditorSection icon={Search} title="Event Identity">
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Arabic title" inputValue={form.titleAr} dir="rtl" onChange={(next) => setForm({ ...form, titleAr: next })} />
                <Field label="English title" inputValue={form.titleEn} dir="ltr" onChange={(next) => setForm({ ...form, titleEn: next })} />
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                <Field label="Slug" inputValue={form.slug} dir="ltr" onChange={(next) => setForm({ ...form, slug: next })} />
                <div className="space-y-2">
                  <Label className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">{language === "ar" ? "النوع" : "Type"}</Label>
                  <Select value={String(form.type || "conference").toLowerCase()} onValueChange={(next) => setForm({ ...form, type: next })}>
                    <SelectTrigger className="h-11 rounded-2xl border-slate-200 bg-slate-50 font-bold"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["conference", "exhibition", "forum", "workshop", "festival", "webinar", "other"].map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Field label="Max attendees" inputValue={form.maxAttendees} type="number" onChange={(next) => setForm({ ...form, maxAttendees: next })} />
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <CatalogSelect selectedIds={form.catalogIds || []} onChange={(catalogIds) => setForm({ ...form, catalogIds })} compact />
                <div className="space-y-4">
                  <Field label="Organizer" inputValue={form.organizerName} onChange={(next) => setForm({ ...form, organizerName: next })} />
                  <div>
                    <Select value={form.status} onValueChange={(next) => setForm({ ...form, status: next })}>
                      <SelectTrigger className="h-11 rounded-2xl border-slate-200 bg-slate-50 font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft (Hidden)</SelectItem>
                        <SelectItem value="published">{language === "ar" ? "منشور (القادم / السابق تلقائيًا حسب تاريخ النهاية)" : "Published (auto Upcoming / Previous by end date)"}</SelectItem>
                        <SelectItem value="disabled">Disabled</SelectItem>
                        <SelectItem value="sold_out">Sold out</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </EditorSection>
          <EditorSection icon={MapPin} title="Venue & Location">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="City" inputValue={form.cityName} onChange={(next) => setForm({ ...form, cityName: next })} />
              <Field label="Venue" inputValue={form.venueName} onChange={(next) => setForm({ ...form, venueName: next })} />
              <Field label="Google maps URL" inputValue={form.googleMapsUrl} dir="ltr" onChange={(next) => setForm({ ...form, googleMapsUrl: next })} className="md:col-span-2" />
            </div>
          </EditorSection>
          <EditorSection icon={CalendarDays} title="Dates & Registration">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Event starts" inputValue={form.startsAt} type="datetime-local" onChange={(next) => setForm({ ...form, startsAt: next })} />
              <Field label="Event ends" inputValue={form.endsAt} type="datetime-local" onChange={(next) => setForm({ ...form, endsAt: next })} />
              <Field label="Registration opens" inputValue={form.registrationStartsAt} type="datetime-local" onChange={(next) => setForm({ ...form, registrationStartsAt: next })} />
              <Field label="Registration closes" inputValue={form.registrationEndsAt} type="datetime-local" onChange={(next) => setForm({ ...form, registrationEndsAt: next })} />
            </div>
          </EditorSection>
          <EditorSection icon={ShieldCheck} title={language === "ar" ? "التسجيل والدفع" : "Registration & Checkout"}>
            <div className="grid gap-4 md:grid-cols-2">
              <Select value={form.publicRegistrationEnabled ? "enabled" : "disabled"} onValueChange={(next) => setForm({ ...form, publicRegistrationEnabled: next === "enabled" })}>
                <SelectTrigger className="h-11 rounded-2xl border-slate-200 bg-slate-50 font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">{language === "ar" ? "تفعيل التسجيل العام" : "Public registration enabled"}</SelectItem>
                  <SelectItem value="disabled">{language === "ar" ? "إيقاف التسجيل العام" : "Public registration disabled"}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={form.registrationApprovalMode} onValueChange={(next) => setForm({ ...form, registrationApprovalMode: next })}>
                <SelectTrigger className="h-11 rounded-2xl border-slate-200 bg-slate-50 font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="automatic">{language === "ar" ? "اعتماد تلقائي" : "Automatic approval"}</SelectItem>
                  <SelectItem value="manual_review">{language === "ar" ? "مراجعة يدوية" : "Manual review"}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={form.registrationAccess} onValueChange={(next) => setForm({ ...form, registrationAccess: next })}>
                <SelectTrigger className="h-11 rounded-2xl border-slate-200 bg-slate-50 font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="guest_allowed">{language === "ar" ? "السماح للضيف والعميل" : "Guest and customer checkout"}</SelectItem>
                  <SelectItem value="login_required">{language === "ar" ? "تسجيل الدخول مطلوب" : "Login required"}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={form.manualPaymentEnabled ? "enabled" : "disabled"} onValueChange={(next) => setForm({ ...form, manualPaymentEnabled: next === "enabled" })}>
                <SelectTrigger className="h-11 rounded-2xl border-slate-200 bg-slate-50 font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">{language === "ar" ? "تفعيل التحويل البنكي" : "Manual bank payment enabled"}</SelectItem>
                  <SelectItem value="disabled">{language === "ar" ? "إيقاف التحويل البنكي" : "Manual bank payment disabled"}</SelectItem>
                </SelectContent>
              </Select>
              <Field label={language === "ar" ? "أقصى عدد تذاكر في الطلب" : "Maximum tickets per checkout"} inputValue={form.maxTicketsPerCheckout} type="number" onChange={(next) => setForm({ ...form, maxTicketsPerCheckout: next })} />
              <Field label={language === "ar" ? "مدة حجز المقعد بالساعات" : "Seat reservation hours override"} inputValue={form.capacityHoldHoursOverride} type="number" onChange={(next) => setForm({ ...form, capacityHoldHoursOverride: next })} />
            </div>
          </EditorSection>
          <EditorSection icon={Stethoscope} title={language === "ar" ? "التخصصات المستهدفة" : "Target Specialties"}>
            <div className="space-y-3">
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-slate-50 px-4 text-sm font-extrabold text-slate-700">
                <Checkbox checked={Boolean(form.targetAllSpecialties)} onCheckedChange={(checked) => setForm({ ...form, targetAllSpecialties: Boolean(checked) })} />
                {language === "ar" ? "كل التخصصات" : "All Specialties"}
              </label>
              {!form.targetAllSpecialties ? (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {specialties.filter((specialty) => specialty.isActive || form.specialtyIds?.includes(String(specialty.id))).map((specialty) => {
                    const id = String(specialty.id)
                    const checked = form.specialtyIds?.includes(id)
                    return (
                      <label key={id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-slate-100 bg-white px-3 text-sm font-bold text-slate-600">
                        <Checkbox checked={checked} onCheckedChange={(value) => setForm({ ...form, specialtyIds: value ? [...(form.specialtyIds || []), id] : (form.specialtyIds || []).filter((item: string) => item !== id) })} />
                        {language === "ar" ? specialty.nameAr : specialty.nameEn}
                      </label>
                    )
                  })}
                </div>
              ) : null}
            </div>
          </EditorSection>
          <EditorSection icon={ImageIcon} title="Media & Gallery">
            <div className="grid gap-4 lg:grid-cols-2">
              <ImageUrlDropzone label="Cover image URL" value={form.coverImageUrl} onChange={(next) => setForm({ ...form, coverImageUrl: next })} />
              <ImageUrlDropzone label="Event details image URL" value={form.eventDetailsImageUrl} onChange={(next) => setForm({ ...form, eventDetailsImageUrl: next })} />
              <PdfUploadField value={form.eventPdfUrl || ""} onChange={(next) => setForm({ ...form, eventPdfUrl: next })} />
              <ImageGalleryDropzone label="Gallery images" value={form.gallery} onChange={(next) => setForm({ ...form, gallery: next })} />
            </div>
          </EditorSection>
          <EditorSection icon={MapPin} title="Content">
            <div className="grid gap-4 md:grid-cols-2">
              <TextAreaField label="Arabic summary" inputValue={form.summaryAr} dir="rtl" onChange={(next) => setForm({ ...form, summaryAr: next })} />
              <TextAreaField label="English summary" inputValue={form.summaryEn} dir="ltr" onChange={(next) => setForm({ ...form, summaryEn: next })} />
              <TextAreaField label="Arabic description" inputValue={form.descriptionAr} dir="rtl" onChange={(next) => setForm({ ...form, descriptionAr: next })} />
              <TextAreaField label="English description" inputValue={form.descriptionEn} dir="ltr" onChange={(next) => setForm({ ...form, descriptionEn: next })} />
              <TextAreaField label="Arabic agenda" inputValue={form.agendaAr} dir="rtl" onChange={(next) => setForm({ ...form, agendaAr: next })} />
              <TextAreaField label="English agenda" inputValue={form.agendaEn} dir="ltr" onChange={(next) => setForm({ ...form, agendaEn: next })} />
              <TextAreaField label="Arabic check-in notes" inputValue={form.checkInNotesAr} dir="rtl" onChange={(next) => setForm({ ...form, checkInNotesAr: next })} />
              <TextAreaField label="English check-in notes" inputValue={form.checkInNotesEn} dir="ltr" onChange={(next) => setForm({ ...form, checkInNotesEn: next })} />
              <TextAreaField label="Arabic ticket terms" inputValue={form.termsAr} dir="rtl" onChange={(next) => setForm({ ...form, termsAr: next })} />
              <TextAreaField label="English ticket terms" inputValue={form.termsEn} dir="ltr" onChange={(next) => setForm({ ...form, termsEn: next })} />
            </div>
          </EditorSection>
          <EditorSection icon={Search} title="SEO">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="SEO title" inputValue={form.seoTitle} onChange={(next) => setForm({ ...form, seoTitle: next })} />
              <Field label="Keywords" inputValue={form.seoKeywords} onChange={(next) => setForm({ ...form, seoKeywords: next })} />
              <TextAreaField label="SEO description" inputValue={form.seoDescription} onChange={(next) => setForm({ ...form, seoDescription: next })} />
            </div>
          </EditorSection>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function EditorSection({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <Card className="rounded-[28px] border-0 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.06)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-extrabold">
          <Icon className="h-5 w-5 text-[hsl(var(--primary))]" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
