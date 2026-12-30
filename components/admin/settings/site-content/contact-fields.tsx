import { ArrowDown, ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { Label } from "@/components/ui/forms/label"
import { TabsContent } from "@/components/ui/navigation/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { ImageUrlDropzone } from "@/components/admin/shared/image-url-dropzone"
import { cn } from "@/lib/utils"
import { apiAssetUrl } from "@/lib/platform-api"
import type { ContactInformationCardSettings } from "@/contracts/platform-settings"
import type { SiteContentEditor } from "@/components/admin/settings/site-content/use-site-content-editor"
import { ToggleCard, Field, TextAreaField } from "@/components/admin/settings/site-content/field-controls"

export function ContactContentFields({ editor }: { editor: SiteContentEditor }) {
  const {
    isAr,
    settings,
    updateContactBenefits,
    updateContactCards,
    updateContactFieldLabels,
    updateContactHero,
    updateContactInquiryTypes,
    updateContactPlaceholders,
    updateContactRequest,
    updateContactSuccess,
  } = editor

  return (
<TabsContent value="contact" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
              <div className="space-y-5">
                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">Contact Hero</h3>
                  <ToggleCard label={isAr ? "إظهار الهيرو" : "Enable hero"} checked={!!settings.contactPage.hero.enabled} onChange={(value) => updateContactHero({ enabled: value })} />
                  <Field label="Eyebrow EN" value={settings.contactPage.hero.eyebrowEn} onChange={(value) => updateContactHero({ eyebrowEn: value })} />
                  <Field label="Title EN" value={settings.contactPage.hero.titleEn} onChange={(value) => updateContactHero({ titleEn: value })} />
                  <Field label="Title AR" value={settings.contactPage.hero.titleAr} onChange={(value) => updateContactHero({ titleAr: value })} />
                  <TextAreaField label="Description EN" value={settings.contactPage.hero.descriptionEn} onChange={(value) => updateContactHero({ descriptionEn: value })} />
                  <TextAreaField label="Description AR" value={settings.contactPage.hero.descriptionAr} onChange={(value) => updateContactHero({ descriptionAr: value })} />
                  <Field label="Supporting text EN" value={settings.contactPage.hero.supportingTextEn} onChange={(value) => updateContactHero({ supportingTextEn: value })} />
                  <Field label="Supporting text AR" value={settings.contactPage.hero.supportingTextAr} onChange={(value) => updateContactHero({ supportingTextAr: value })} />
                  <Field label="Primary CTA EN" value={settings.contactPage.hero.primaryCtaEn} onChange={(value) => updateContactHero({ primaryCtaEn: value })} />
                  <Field label="Secondary CTA EN" value={settings.contactPage.hero.secondaryCtaEn} onChange={(value) => updateContactHero({ secondaryCtaEn: value })} />
                  <ImageUrlDropzone label={isAr ? "صورة الهيرو" : "Hero image"} value={settings.contactPage.hero.imageUrl} onChange={(value) => updateContactHero({ imageUrl: value })} previewClassName="bg-slate-50" />
                  <Field label="Image alt EN" value={settings.contactPage.hero.imageAltEn} onChange={(value) => updateContactHero({ imageAltEn: value })} />
                </div>

                <div className="space-y-4 rounded-[22px] bg-white p-4 shadow-sm">
                  <h3 className="text-lg font-black text-[#17172f]">{isAr ? "كروت التواصل" : "Contact Cards"}</h3>
                  {settings.contactPage.contactCards.slice(0, 4).map((card, index) => (
                    <div key={card.id} className="grid gap-3 rounded-[20px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-2">
                      <div className="md:col-span-2 flex items-center justify-between gap-3">
                        <p className="text-sm font-black text-slate-700">{isAr ? "كارت" : "Card"} {index + 1}</p>
                        <ToggleCard label={isAr ? "ظاهر" : "Visible"} checked={card.enabled} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, enabled: value } : item))} />
                      </div>
                      <Field label="Label EN" value={card.labelEn} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, labelEn: value } : item))} />
                      <Field label="Label AR" value={card.labelAr} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, labelAr: value } : item))} />
                      <Field label="Value" value={card.value} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, value } : item))} />
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-500">Icon</Label>
                        <Select value={card.icon} onValueChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, icon: value as ContactInformationCardSettings["icon"] } : item))}>
                          <SelectTrigger className="h-11 rounded-xl bg-slate-50/50"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="phone">Phone</SelectItem>
                            <SelectItem value="mail">Email</SelectItem>
                            <SelectItem value="mapPin">Address</SelectItem>
                            <SelectItem value="headphones">Support</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <TextAreaField label="Supporting EN" value={card.supportingTextEn} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, supportingTextEn: value } : item))} />
                      <TextAreaField label="Supporting AR" value={card.supportingTextAr} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, supportingTextAr: value } : item))} />
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-500">Link type</Label>
                        <Select value={card.linkType} onValueChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, linkType: value as ContactInformationCardSettings["linkType"] } : item))}>
                          <SelectTrigger className="h-11 rounded-xl bg-slate-50/50"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="phone">Phone</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="map">Map</SelectItem>
                            <SelectItem value="whatsapp">WhatsApp</SelectItem>
                            <SelectItem value="internal">Internal</SelectItem>
                            <SelectItem value="external">External</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Field label="Link value" value={card.linkValue} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((item) => item.id === card.id ? { ...item, linkValue: value } : item))} />
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "محتوى Request Details" : "Request Details Content"}</h3>
                  <ToggleCard label={isAr ? "إظهار القسم" : "Enable section"} checked={!!settings.contactPage.requestSection.enabled} onChange={(value) => updateContactRequest({ enabled: value })} />
                  <Field label="Eyebrow EN" value={settings.contactPage.requestSection.eyebrowEn} onChange={(value) => updateContactRequest({ eyebrowEn: value })} />
                  <Field label="Title EN" value={settings.contactPage.requestSection.titleEn} onChange={(value) => updateContactRequest({ titleEn: value })} />
                  <Field label="Title AR" value={settings.contactPage.requestSection.titleAr} onChange={(value) => updateContactRequest({ titleAr: value })} />
                  <TextAreaField label="Description EN" value={settings.contactPage.requestSection.descriptionEn} onChange={(value) => updateContactRequest({ descriptionEn: value })} />
                  <TextAreaField label="Description AR" value={settings.contactPage.requestSection.descriptionAr} onChange={(value) => updateContactRequest({ descriptionAr: value })} />
                  <Field label="Submit label EN" value={settings.contactPage.requestSection.submitLabelEn} onChange={(value) => updateContactRequest({ submitLabelEn: value })} />
                  <Field label="Submit label AR" value={settings.contactPage.requestSection.submitLabelAr} onChange={(value) => updateContactRequest({ submitLabelAr: value })} />
                  <Field label="Clear label EN" value={settings.contactPage.requestSection.clearLabelEn} onChange={(value) => updateContactRequest({ clearLabelEn: value })} />
                  <Field label="Clear label AR" value={settings.contactPage.requestSection.clearLabelAr} onChange={(value) => updateContactRequest({ clearLabelAr: value })} />
                  <Field label="Sending label EN" value={settings.contactPage.requestSection.sendingLabelEn} onChange={(value) => updateContactRequest({ sendingLabelEn: value })} />
                  <Field label="Sending label AR" value={settings.contactPage.requestSection.sendingLabelAr} onChange={(value) => updateContactRequest({ sendingLabelAr: value })} />
                  <TextAreaField label="Consent label EN" value={settings.contactPage.requestSection.consentLabelEn} onChange={(value) => updateContactRequest({ consentLabelEn: value })} />
                  <TextAreaField label="Consent label AR" value={settings.contactPage.requestSection.consentLabelAr} onChange={(value) => updateContactRequest({ consentLabelAr: value })} />
                </div>

                <div className="space-y-4 rounded-[22px] bg-white p-4 shadow-sm">
                  <h3 className="text-lg font-black text-[#17172f]">{isAr ? "نقاط مختصرة للفورم" : "Concise Benefit Points"}</h3>
                  {settings.contactPage.requestSection.benefits.slice(0, 3).map((benefit, index) => (
                    <div key={benefit.id} className="grid gap-3 rounded-[20px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-2">
                      <p className="md:col-span-2 text-sm font-black text-slate-700">{isAr ? "ميزة" : "Benefit"} {index + 1}</p>
                      <Field label="Title EN" value={benefit.titleEn} onChange={(value) => updateContactBenefits(settings.contactPage.requestSection.benefits.map((item) => item.id === benefit.id ? { ...item, titleEn: value } : item))} />
                      <Field label="Title AR" value={benefit.titleAr} onChange={(value) => updateContactBenefits(settings.contactPage.requestSection.benefits.map((item) => item.id === benefit.id ? { ...item, titleAr: value } : item))} />
                      <TextAreaField label="Text EN" value={benefit.textEn} onChange={(value) => updateContactBenefits(settings.contactPage.requestSection.benefits.map((item) => item.id === benefit.id ? { ...item, textEn: value } : item))} />
                      <TextAreaField label="Text AR" value={benefit.textAr} onChange={(value) => updateContactBenefits(settings.contactPage.requestSection.benefits.map((item) => item.id === benefit.id ? { ...item, textAr: value } : item))} />
                    </div>
                  ))}
                </div>

                <div className="space-y-4 rounded-[22px] bg-white p-4 shadow-sm">
                  <h3 className="text-lg font-black text-[#17172f]">{isAr ? "أنواع الاستفسار" : "Inquiry Type Options"}</h3>
                  {settings.contactPage.requestSection.inquiryTypes.map((option, index) => (
                    <div key={option.id} className="grid gap-3 rounded-[20px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-[120px_1fr_1fr_120px]">
                      <ToggleCard label={isAr ? "ظاهر" : "Enabled"} checked={option.enabled} onChange={(value) => updateContactInquiryTypes(settings.contactPage.requestSection.inquiryTypes.map((item) => item.id === option.id ? { ...item, enabled: value } : item))} />
                      <Field label="Value" value={option.value} onChange={(value) => updateContactInquiryTypes(settings.contactPage.requestSection.inquiryTypes.map((item) => item.id === option.id ? { ...item, value: value.replace(/[^a-z0-9_]/gi, "_").toLowerCase() } : item))} />
                      <Field label="Label EN" value={option.labelEn} onChange={(value) => updateContactInquiryTypes(settings.contactPage.requestSection.inquiryTypes.map((item) => item.id === option.id ? { ...item, labelEn: value } : item))} />
                      <Field label="Label AR" value={option.labelAr} onChange={(value) => updateContactInquiryTypes(settings.contactPage.requestSection.inquiryTypes.map((item) => item.id === option.id ? { ...item, labelAr: value } : item))} />
                      <div className="flex items-center gap-2 md:col-span-4">
                        <Button type="button" size="sm" variant="outline" disabled={index === 0} onClick={() => {
                          const next = [...settings.contactPage.requestSection.inquiryTypes]
                          const [item] = next.splice(index, 1)
                          next.splice(index - 1, 0, item)
                          updateContactInquiryTypes(next.map((entry, orderIndex) => ({ ...entry, order: orderIndex + 1 })))
                        }} className="h-9 rounded-xl font-bold"><ArrowUp className="h-4 w-4" /> {isAr ? "أعلى" : "Up"}</Button>
                        <Button type="button" size="sm" variant="outline" disabled={index === settings.contactPage.requestSection.inquiryTypes.length - 1} onClick={() => {
                          const next = [...settings.contactPage.requestSection.inquiryTypes]
                          const [item] = next.splice(index, 1)
                          next.splice(index + 1, 0, item)
                          updateContactInquiryTypes(next.map((entry, orderIndex) => ({ ...entry, order: orderIndex + 1 })))
                        }} className="h-9 rounded-xl font-bold"><ArrowDown className="h-4 w-4" /> {isAr ? "أسفل" : "Down"}</Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "عناوين وحقول النموذج" : "Form Labels & Placeholders"}</h3>
                  <Field label="Full name label EN" value={settings.contactPage.requestSection.fieldLabels.fullNameEn} onChange={(value) => updateContactFieldLabels({ fullNameEn: value })} />
                  <Field label="Full name label AR" value={settings.contactPage.requestSection.fieldLabels.fullNameAr} onChange={(value) => updateContactFieldLabels({ fullNameAr: value })} />
                  <Field label="Subject label EN" value={settings.contactPage.requestSection.fieldLabels.subjectEn} onChange={(value) => updateContactFieldLabels({ subjectEn: value })} />
                  <Field label="Subject label AR" value={settings.contactPage.requestSection.fieldLabels.subjectAr} onChange={(value) => updateContactFieldLabels({ subjectAr: value })} />
                  <Field label="Message label EN" value={settings.contactPage.requestSection.fieldLabels.messageEn} onChange={(value) => updateContactFieldLabels({ messageEn: value })} />
                  <Field label="Message label AR" value={settings.contactPage.requestSection.fieldLabels.messageAr} onChange={(value) => updateContactFieldLabels({ messageAr: value })} />
                  <Field label="Subject placeholder EN" value={settings.contactPage.requestSection.placeholders.subjectEn} onChange={(value) => updateContactPlaceholders({ subjectEn: value })} />
                  <Field label="Subject placeholder AR" value={settings.contactPage.requestSection.placeholders.subjectAr} onChange={(value) => updateContactPlaceholders({ subjectAr: value })} />
                  <TextAreaField label="Message placeholder EN" value={settings.contactPage.requestSection.placeholders.messageEn} onChange={(value) => updateContactPlaceholders({ messageEn: value })} />
                  <TextAreaField label="Message placeholder AR" value={settings.contactPage.requestSection.placeholders.messageAr} onChange={(value) => updateContactPlaceholders({ messageAr: value })} />
                </div>

                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "رسالة النجاح" : "Success Message"}</h3>
                  <Field label="Title EN" value={settings.contactPage.successState.titleEn} onChange={(value) => updateContactSuccess({ titleEn: value })} />
                  <Field label="Title AR" value={settings.contactPage.successState.titleAr} onChange={(value) => updateContactSuccess({ titleAr: value })} />
                  <TextAreaField label="Description EN" value={settings.contactPage.successState.descriptionEn} onChange={(value) => updateContactSuccess({ descriptionEn: value })} />
                  <TextAreaField label="Description AR" value={settings.contactPage.successState.descriptionAr} onChange={(value) => updateContactSuccess({ descriptionAr: value })} />
                </div>
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-sm">
                <div className={cn("overflow-hidden rounded-[22px] bg-slate-950 text-white shadow-sm", isAr && "text-right")} dir={isAr ? "rtl" : "ltr"}>
                  <div className="relative min-h-[220px] p-5">
                    {settings.contactPage.hero.imageUrl ? (
                      <img src={apiAssetUrl(settings.contactPage.hero.imageUrl)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
                    ) : null}
                    <div className="relative">
                      <p className="text-xs font-black uppercase tracking-[0.16em] text-amber-300">{isAr ? settings.contactPage.hero.eyebrowAr : settings.contactPage.hero.eyebrowEn}</p>
                      <h3 className="mt-4 text-3xl font-black leading-tight">{isAr ? settings.contactPage.hero.titleAr : settings.contactPage.hero.titleEn}</h3>
                      <p className="mt-3 text-sm font-semibold leading-6 text-white/75">{isAr ? settings.contactPage.hero.descriptionAr : settings.contactPage.hero.descriptionEn}</p>
                    </div>
                  </div>
                  <div className="grid gap-2 bg-white p-4 text-slate-900">
                    {settings.contactPage.contactCards.filter((card) => card.enabled).slice(0, 4).map((card) => (
                      <div key={card.id} className="rounded-2xl bg-slate-50 p-3">
                        <p className="text-xs font-black text-[hsl(var(--primary))]">{isAr ? card.labelAr : card.labelEn}</p>
                        <p className="mt-1 text-sm font-extrabold">{card.value}</p>
                      </div>
                    ))}
                    <div className="rounded-2xl bg-[hsl(var(--primary))] p-4 text-white">
                      <p className="text-xs font-black uppercase tracking-[0.14em] text-white/70">{isAr ? settings.contactPage.requestSection.eyebrowAr : settings.contactPage.requestSection.eyebrowEn}</p>
                      <p className="mt-2 text-xl font-black">{isAr ? settings.contactPage.requestSection.titleAr : settings.contactPage.requestSection.titleEn}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
  )
}
