import Link from "next/link"
import { useEffect, useState } from "react"
import { Camera, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { Input } from "@/components/ui/forms/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { useLanguage } from "@/components/providers/language-provider"
import { platformApi } from "@/lib/platform-api"
import { displayName, avatarUrl, cardClass, CustomerAvatar, Field, SkeletonGrid, ErrorState, DetailItem } from "@/components/portal/customer/portal-shared"
import { Records } from "@/components/portal/customer/portal-records"

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function ProfileWithPhoto({ user, onUserUpdate }: { user: any; onUserUpdate: (user: any) => void }) {
  const { isRtl } = useLanguage()
  const isDoctor = (user?.role_code || user?.role?.code) === "doctor"
  const [specialties, setSpecialties] = useState<any[]>([])
  const [form, setForm] = useState({ name: displayName(user, ""), phone: user?.phone || "", preferredLanguage: user?.preferred_language || "en", specialtyId: user?.specialty_id ? String(user.specialty_id) : "" })
  const [photoPreview, setPhotoPreview] = useState("")
  const [saving, setSaving] = useState(false)
  const [photoSaving, setPhotoSaving] = useState(false)
  const [message, setMessage] = useState("")
  const photoSrc = photoPreview || avatarUrl(user)
  useEffect(() => {
    if (isDoctor) platformApi.listSpecialties(false).then(setSpecialties).catch(() => setSpecialties([]))
  }, [isDoctor])

  return (
    <section className={cardClass("p-5")}>
      <h2 className="text-2xl font-black">{isRtl ? "الملف الشخصي" : "Profile"}</h2>
      <div className="mt-5 grid gap-5 lg:grid-cols-[300px_1fr]">
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <div className="flex items-center gap-4">
            <CustomerAvatar user={{ ...user, avatar_url: photoSrc }} className="h-20 w-20" />
            <div>
              <p className="text-sm font-black text-slate-900">{isRtl ? "الصورة الشخصية" : "Profile photo"}</p>
              <p className="mt-1 text-xs font-bold leading-5 text-slate-500">{isRtl ? "PNG أو JPG أو WebP حتى 2MB." : "PNG, JPG, or WebP up to 2MB."}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[hsl(var(--primary)/0.25)] bg-white px-4 text-sm font-black text-[hsl(var(--primary))]">
              <Camera className="h-4 w-4" />
              {isRtl ? "اختيار صورة" : "Choose photo"}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={photoSaving} onChange={async (event) => {
                const file = event.target.files?.[0]
                if (!file) return
                if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setMessage(isRtl ? "نوع الصورة غير مدعوم." : "Unsupported image type.")
                if (file.size > 2 * 1024 * 1024) return setMessage(isRtl ? "الصورة أكبر من 2MB." : "Image is larger than 2MB.")
                setPhotoSaving(true)
                setMessage("")
                try {
                  const dataUrl = await fileToDataUrl(file)
                  setPhotoPreview(dataUrl)
                  const result = await platformApi.uploadMyAvatar({ fileName: file.name, dataUrl })
                  onUserUpdate((current: any) => ({ ...current, avatar_url: result.url || result.avatar_url }))
                  setPhotoPreview("")
                  setMessage(isRtl ? "تم تحديث الصورة." : "Profile photo updated.")
                } catch (error) {
                  setMessage(error instanceof Error ? error.message : "Upload failed")
                } finally {
                  setPhotoSaving(false)
                  event.target.value = ""
                }
              }} />
            </label>
            <Button variant="outline" className="h-11 rounded-2xl font-black text-red-600" disabled={photoSaving || !avatarUrl(user)} onClick={async () => {
              setPhotoSaving(true)
              setMessage("")
              try {
                await platformApi.removeMyAvatar()
                onUserUpdate((current: any) => ({ ...current, avatar_url: null, avatarUrl: null }))
                setPhotoPreview("")
                setMessage(isRtl ? "تم حذف الصورة." : "Profile photo removed.")
              } catch (error) {
                setMessage(error instanceof Error ? error.message : "Remove failed")
              } finally {
                setPhotoSaving(false)
              }
            }}>{isRtl ? "حذف الصورة" : "Remove photo"}</Button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={isRtl ? "الاسم الكامل" : "Full name"} value={form.name} onChange={(name) => setForm({ ...form, name })} />
          <div className="grid gap-2 text-sm font-extrabold text-slate-700">{isRtl ? "البريد الإلكتروني" : "Email"}<Input value={user?.email || ""} readOnly dir="ltr" className="h-11 rounded-2xl border-slate-200 bg-[#f8f5fb] text-slate-500" /><p className="text-xs font-bold text-slate-400">{isRtl ? "تغيير البريد يحتاج تواصل مع الدعم حاليا." : "Email changes currently require support verification."}</p></div>
          <Field label={isRtl ? "الهاتف" : "Phone"} value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
          <label className="grid gap-2 text-sm font-extrabold text-slate-700">
            {isRtl ? "اللغة" : "Language"}
            <Select value={form.preferredLanguage} onValueChange={(preferredLanguage) => setForm({ ...form, preferredLanguage })}>
              <SelectTrigger className="h-11 rounded-2xl border-slate-200 bg-[#f8f5fb]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="en">{isRtl ? "الإنجليزية" : "English"}</SelectItem>
                <SelectItem value="ar">{isRtl ? "العربية" : "Arabic"}</SelectItem>
              </SelectContent>
            </Select>
          </label>
          {isDoctor ? (
            <label className="grid gap-2 text-sm font-extrabold text-slate-700">
              {isRtl ? "التخصص" : "Specialty"}
              <Select value={form.specialtyId} onValueChange={(specialtyId) => setForm({ ...form, specialtyId })}>
                <SelectTrigger className="h-11 rounded-2xl border-slate-200 bg-[#f8f5fb]"><SelectValue placeholder={isRtl ? "اختر التخصص" : "Select specialty"} /></SelectTrigger>
                <SelectContent>
                  {specialties.filter((specialty) => specialty.isActive || String(specialty.id) === form.specialtyId).map((specialty) => (
                    <SelectItem key={specialty.id} value={String(specialty.id)}>{isRtl ? specialty.nameAr : specialty.nameEn}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
          ) : null}
        </div>
      </div>
      {message ? <p className="mt-4 text-sm font-bold text-slate-600">{message}</p> : null}
      <Button className="mt-5 h-11 rounded-2xl bg-[hsl(var(--primary))] font-black text-white" disabled={saving} onClick={async () => {
        setSaving(true)
        setMessage("")
        try {
          const updated = await platformApi.updateMe({ ...form, specialtyId: isDoctor && form.specialtyId ? Number(form.specialtyId) : undefined })
          window.localStorage.setItem("stylish-holidays-admin-user", JSON.stringify(updated))
          onUserUpdate((current: any) => ({ ...current, ...updated, customer_full_name: updated.customer_full_name || updated.name || current?.customer_full_name }))
          setMessage(isRtl ? "تم حفظ الملف الشخصي." : "Profile saved.")
        } catch (error) {
          setMessage(error instanceof Error ? error.message : "Save failed")
        } finally {
          setSaving(false)
        }
      }}>{saving ? (isRtl ? "جاري الحفظ..." : "Saving...") : (isRtl ? "حفظ" : "Save")}</Button>
    </section>
  )
}

export function Security() {
  const { isRtl } = useLanguage()
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" })
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)
  return <section className={cardClass("p-5")}><h2 className="text-2xl font-black">{isRtl ? "الأمان" : "Security"}</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><Field label={isRtl ? "كلمة المرور الحالية" : "Current password"} type="password" value={form.currentPassword} onChange={(currentPassword) => setForm({ ...form, currentPassword })} /><Field label={isRtl ? "كلمة المرور الجديدة" : "New password"} type="password" value={form.newPassword} onChange={(newPassword) => setForm({ ...form, newPassword })} /><Field label={isRtl ? "تأكيد كلمة المرور" : "Confirm password"} type="password" value={form.confirm} onChange={(confirm) => setForm({ ...form, confirm })} /></div>{message ? <p className="mt-4 text-sm font-bold text-slate-600">{message}</p> : null}<Button className="mt-5 h-11 rounded-2xl bg-[hsl(var(--primary))] font-black text-white" disabled={saving} onClick={async () => { if (form.newPassword !== form.confirm) return setMessage(isRtl ? "كلمة المرور غير متطابقة." : "Passwords do not match."); if (form.newPassword.length < 8) return setMessage(isRtl ? "كلمة المرور الجديدة قصيرة (الحد الأدنى 8 أحرف)." : "New password is too short (min 8 characters)."); setSaving(true); try { await platformApi.updateMyPassword({ currentPassword: form.currentPassword, newPassword: form.newPassword }); setForm({ currentPassword: "", newPassword: "", confirm: "" }); setMessage(isRtl ? "تم تحديث كلمة المرور." : "Password updated.") } catch (error) { setMessage(error instanceof Error ? error.message : "Update failed") } finally { setSaving(false) } }}>{saving ? (isRtl ? "جاري التحديث..." : "Updating...") : (isRtl ? "تحديث كلمة المرور" : "Update password")}</Button></section>
}

export function Reviews() {
  const { isRtl } = useLanguage()
  const [state, setState] = useState<any>({ loading: true })
  useEffect(() => { platformApi.listMyReviews().then((data: any) => setState({ loading: false, rows: data.data || [] })).catch((error: any) => setState({ loading: false, error })) }, [])
  if (state.loading) return <SkeletonGrid />
  if (state.error) return <ErrorState />
  return <Records kind="reviews" rows={state.rows} empty={isRtl ? "لا توجد تقييمات مرتبطة بحسابك." : "No reviews linked to your account."} />
}

export function Support() {
  const { isRtl } = useLanguage()
  return <section className={cardClass("p-5")}><h2 className="text-2xl font-black">{isRtl ? "الدعم" : "Support"}</h2><p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-500">{isRtl ? "لأي استفسار عن التسجيلات أو التذاكر أو الشهادات، استخدم صفحة التواصل الرسمية وسيتم إنشاء رقم متابعة." : "For registration, ticket, or certificate support, use the official Contact page and you will receive a support reference."}</p><div className="mt-5 grid gap-3 sm:grid-cols-2"><DetailItem label={isRtl ? "البريد" : "Email"} value="info@stylishmice.com" ltr /><DetailItem label={isRtl ? "الدعم" : "Support"} value={isRtl ? "متابعة عبر صفحة التواصل" : "Handled through the Contact workflow"} /></div><Button asChild className="mt-5 h-11 rounded-2xl bg-[hsl(var(--primary))] font-black text-white"><Link href="/contact">{isRtl ? "إرسال استفسار" : "Submit inquiry"} <ExternalLink className="h-4 w-4" /></Link></Button></section>
}
