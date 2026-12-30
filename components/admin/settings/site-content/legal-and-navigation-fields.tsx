import { ArrowDown, ArrowUp, Menu, Plus, Search, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { Input } from "@/components/ui/forms/input"
import { Label } from "@/components/ui/forms/label"
import { Switch } from "@/components/ui/forms/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/navigation/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { ImageUrlDropzone } from "@/components/admin/shared/image-url-dropzone"
import { apiAssetUrl } from "@/lib/platform-api"
import { DEFAULT_CONTACT_PAGE_SETTINGS } from "@/lib/platform/site-content-defaults"
import { adminT } from "@/lib/i18n/admin-translations"
import type { SiteContentEditor } from "@/components/admin/settings/site-content/use-site-content-editor"
import type { LegalSectionTab } from "@/components/admin/settings/site-content/settings-model"
import { ToggleCard, Field, TextAreaField, IconButton } from "@/components/admin/settings/site-content/field-controls"

export function LegalAndNavigationFields({ editor }: { editor: SiteContentEditor }) {
  const {
    addMenuItem,
    deleteMenuItem,
    footerLegalLinks,
    footerNavigationLinks,
    isAr,
    language,
    legalSectionTab,
    moveMenuItem,
    selectedLegalPage,
    setLegalSectionTab,
    setSaveState,
    setSettings,
    settings,
    updateContactCards,
    updateHomepage,
    updateLegalContact,
    updateLegalHero,
    updateLegalPage,
    updateLegalSections,
    updateLegalSeo,
    updateMenuItem,
    updateSeo,
    visibleMenu,
  } = editor

  return (
<>
<TabsContent value="legal" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <Tabs value={legalSectionTab} onValueChange={(value) => setLegalSectionTab(value as LegalSectionTab)} className="space-y-4">
                <TabsList className="inline-flex h-auto w-fit rounded-2xl bg-white p-1 shadow-sm">
                  <TabsTrigger value="terms" className="rounded-xl px-4 py-2 text-xs font-extrabold">{isAr ? "الشروط والأحكام" : "Terms & Conditions"}</TabsTrigger>
                  <TabsTrigger value="privacy" className="rounded-xl px-4 py-2 text-xs font-extrabold">{isAr ? "سياسة الخصوصية" : "Privacy Policy"}</TabsTrigger>
                </TabsList>

                <div className="rounded-[22px] border border-amber-100 bg-amber-50 p-4 text-sm font-bold leading-7 text-amber-900">
                  {isAr ? "هذا المحتوى يظهر في الصفحات العامة القانونية. استخدم بيانات حقيقية خاصة بالمنصة، وتجنب إضافة وعود قانونية أو أمنية غير مؤكدة." : "This content is published on the public legal pages. Use platform-specific wording and avoid legal or security promises that are not confirmed."}
                </div>

                <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
                  <div className="space-y-5">
                    <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                      <ToggleCard label={isAr ? "إظهار الصفحة" : "Enable page"} checked={selectedLegalPage.enabled !== false} onChange={(value) => updateLegalPage(legalSectionTab, { enabled: value })} />
                      <Field label={isAr ? "تاريخ آخر تحديث" : "Last updated date"} value={selectedLegalPage.lastUpdated} onChange={(value) => updateLegalPage(legalSectionTab, { lastUpdated: value })} />
                      <Field label="Hero title EN" value={selectedLegalPage.hero.titleEn} onChange={(value) => updateLegalHero(legalSectionTab, { titleEn: value })} />
                      <Field label="Hero title AR" value={selectedLegalPage.hero.titleAr} onChange={(value) => updateLegalHero(legalSectionTab, { titleAr: value })} dir="rtl" />
                      <TextAreaField label="Hero description EN" value={selectedLegalPage.hero.descriptionEn} onChange={(value) => updateLegalHero(legalSectionTab, { descriptionEn: value })} />
                      <TextAreaField label="Hero description AR" value={selectedLegalPage.hero.descriptionAr} onChange={(value) => updateLegalHero(legalSectionTab, { descriptionAr: value })} dir="rtl" />
                      <ImageUrlDropzone label={isAr ? "صورة الهيرو" : "Hero image"} value={selectedLegalPage.hero.imageUrl} onChange={(value) => updateLegalHero(legalSectionTab, { imageUrl: value })} helperText={isAr ? "ارفع صورة أو ضع رابط صورة مناسبة للصفحة القانونية." : "Upload or paste an image URL for this legal page."} />
                      <div className="space-y-2">
                        <Label className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">{isAr ? "موضع الصورة" : "Image focal position"}</Label>
                        <Select value={selectedLegalPage.hero.focalPosition} onValueChange={(value: any) => updateLegalHero(legalSectionTab, { focalPosition: value })}>
                          <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50 font-extrabold"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {["center", "top", "bottom", "left", "right"].map((position) => <SelectItem key={position} value={position}>{position}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <Field label="Image alt EN" value={selectedLegalPage.hero.imageAltEn} onChange={(value) => updateLegalHero(legalSectionTab, { imageAltEn: value })} />
                      <Field label="Image alt AR" value={selectedLegalPage.hero.imageAltAr} onChange={(value) => updateLegalHero(legalSectionTab, { imageAltAr: value })} dir="rtl" />
                    </div>

                    <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                      <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "بيانات التواصل و SEO" : "Contact & SEO"}</h3>
                      <Field label="Email" value={selectedLegalPage.contact.email} onChange={(value) => updateLegalContact(legalSectionTab, { email: value })} />
                      <Field label="Phone" value={selectedLegalPage.contact.phone} onChange={(value) => updateLegalContact(legalSectionTab, { phone: value })} />
                      <Field label="Address EN" value={selectedLegalPage.contact.addressEn} onChange={(value) => updateLegalContact(legalSectionTab, { addressEn: value })} />
                      <Field label="Address AR" value={selectedLegalPage.contact.addressAr} onChange={(value) => updateLegalContact(legalSectionTab, { addressAr: value })} dir="rtl" />
                      <Field label="SEO title EN" value={selectedLegalPage.seo.titleEn} onChange={(value) => updateLegalSeo(legalSectionTab, { titleEn: value })} />
                      <Field label="SEO title AR" value={selectedLegalPage.seo.titleAr} onChange={(value) => updateLegalSeo(legalSectionTab, { titleAr: value })} dir="rtl" />
                      <TextAreaField label="SEO description EN" value={selectedLegalPage.seo.descriptionEn} onChange={(value) => updateLegalSeo(legalSectionTab, { descriptionEn: value })} />
                      <TextAreaField label="SEO description AR" value={selectedLegalPage.seo.descriptionAr} onChange={(value) => updateLegalSeo(legalSectionTab, { descriptionAr: value })} dir="rtl" />
                      <Field label="Canonical path" value={selectedLegalPage.seo.canonicalPath} onChange={(value) => updateLegalSeo(legalSectionTab, { canonicalPath: value })} />
                      <Field label="OG image" value={selectedLegalPage.seo.ogImage} onChange={(value) => updateLegalSeo(legalSectionTab, { ogImage: value })} />
                    </div>

                    <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-black text-[#17172f]">{isAr ? "أقسام الصفحة" : "Page Sections"}</h3>
                          <p className="mt-1 text-sm font-semibold text-slate-500">{isAr ? "يمكنك إضافة حتى 20 قسما مع التحكم في الترتيب والظهور." : "Add up to 20 sections with ordering and visibility controls."}</p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => updateLegalSections(legalSectionTab, [...selectedLegalPage.sections, { id: `legal-${Date.now()}`, enabled: true, anchor: `section-${selectedLegalPage.sections.length + 1}`, titleEn: "New section", titleAr: "قسم جديد", contentEn: "", contentAr: "" }])}
                          className="h-11 rounded-2xl font-extrabold"
                        >
                          <Plus className="h-4 w-4" />
                          {isAr ? "إضافة قسم" : "Add section"}
                        </Button>
                      </div>

                      {selectedLegalPage.sections.map((section, index) => (
                        <div key={section.id} className="grid gap-3 rounded-[22px] border border-slate-100 bg-white p-4 shadow-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Switch checked={section.enabled !== false} onCheckedChange={(value) => updateLegalSections(legalSectionTab, selectedLegalPage.sections.map((item) => item.id === section.id ? { ...item, enabled: value } : item))} />
                              <span className="text-sm font-black text-slate-700">{isAr ? "ظاهر" : "Enabled"} #{index + 1}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} disabled={index === 0} icon={ArrowUp} onClick={() => {
                                const next = [...selectedLegalPage.sections]
                                const [item] = next.splice(index, 1)
                                next.splice(index - 1, 0, item)
                                updateLegalSections(legalSectionTab, next)
                              }} />
                              <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} disabled={index === selectedLegalPage.sections.length - 1} icon={ArrowDown} onClick={() => {
                                const next = [...selectedLegalPage.sections]
                                const [item] = next.splice(index, 1)
                                next.splice(index + 1, 0, item)
                                updateLegalSections(legalSectionTab, next)
                              }} />
                              <IconButton label={adminT(language, "common.delete")} icon={Trash2} tone="danger" onClick={() => updateLegalSections(legalSectionTab, selectedLegalPage.sections.filter((item) => item.id !== section.id))} />
                            </div>
                          </div>
                          <div className="grid gap-3 md:grid-cols-3">
                            <Field label="Anchor" value={section.anchor} onChange={(value) => updateLegalSections(legalSectionTab, selectedLegalPage.sections.map((item) => item.id === section.id ? { ...item, anchor: value } : item))} />
                            <Field label="Title EN" value={section.titleEn} onChange={(value) => updateLegalSections(legalSectionTab, selectedLegalPage.sections.map((item) => item.id === section.id ? { ...item, titleEn: value } : item))} />
                            <Field label="Title AR" value={section.titleAr} onChange={(value) => updateLegalSections(legalSectionTab, selectedLegalPage.sections.map((item) => item.id === section.id ? { ...item, titleAr: value } : item))} dir="rtl" />
                          </div>
                          <div className="grid gap-3 md:grid-cols-2">
                            <TextAreaField label="Content EN" value={section.contentEn} onChange={(value) => updateLegalSections(legalSectionTab, selectedLegalPage.sections.map((item) => item.id === section.id ? { ...item, contentEn: value } : item))} />
                            <TextAreaField label="Content AR" value={section.contentAr} onChange={(value) => updateLegalSections(legalSectionTab, selectedLegalPage.sections.map((item) => item.id === section.id ? { ...item, contentAr: value } : item))} dir="rtl" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[24px] bg-white p-4 shadow-sm">
                    <div className="overflow-hidden rounded-[22px] bg-slate-950 text-white shadow-sm">
                      <div className="relative h-40">
                        <img src={apiAssetUrl(selectedLegalPage.hero.imageUrl)} alt="" className="h-full w-full object-cover opacity-70" />
                        <div className="absolute inset-0 bg-slate-950/45" />
                      </div>
                      <div className="p-5">
                        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">{legalSectionTab}</p>
                        <h3 className="mt-3 text-2xl font-black">{selectedLegalPage.hero.titleEn}</h3>
                        <p className="mt-3 text-sm font-medium leading-6 text-white/70">{selectedLegalPage.hero.descriptionEn}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Tabs>
            </div>
          </TabsContent>
<TabsContent value="footer" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <h3 className="text-lg font-bold">{isAr ? "إعدادات الفوتر" : "Footer Settings"}</h3>

              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <TextAreaField label={isAr ? "وصف البراند (إنجليزي)" : "Brand Description (English)"} value={settings.homepage.footerLogoDescEn} onChange={(value) => updateHomepage("footerLogoDescEn", value)} />
                <TextAreaField label={isAr ? "وصف البراند (عربي)" : "Brand Description (Arabic)"} value={settings.homepage.footerLogoDescAr} onChange={(value) => updateHomepage("footerLogoDescAr", value)} />
                <Field label={isAr ? "عنوان الخدمات (إنجليزي)" : "Services Title (English)"} value={settings.homepage.footerServicesTitleEn} onChange={(value) => updateHomepage("footerServicesTitleEn", value)} />
                <Field label={isAr ? "عنوان الخدمات (عربي)" : "Services Title (Arabic)"} value={settings.homepage.footerServicesTitleAr} onChange={(value) => updateHomepage("footerServicesTitleAr", value)} />
                <Field label={isAr ? "عنوان الدعم (إنجليزي)" : "Support Title (English)"} value={settings.homepage.footerSupportTitleEn} onChange={(value) => updateHomepage("footerSupportTitleEn", value)} />
                <Field label={isAr ? "عنوان الدعم (عربي)" : "Support Title (Arabic)"} value={settings.homepage.footerSupportTitleAr} onChange={(value) => updateHomepage("footerSupportTitleAr", value)} />
                <Field label={isAr ? "نص الحقوق (إنجليزي)" : "Copyright Text (English)"} value={settings.homepage.footerCopyrightEn} onChange={(value) => updateHomepage("footerCopyrightEn", value)} />
                <Field label={isAr ? "نص الحقوق (عربي)" : "Copyright Text (Arabic)"} value={settings.homepage.footerCopyrightAr} onChange={(value) => updateHomepage("footerCopyrightAr", value)} />
              </div>
            </div>

            <div className="mt-5 grid gap-5 rounded-[24px] bg-slate-50 p-4 lg:grid-cols-2">
              {["services", "support"].map((group) => (
                <div key={group} className="rounded-[22px] bg-white p-4 shadow-sm">
                  <h3 className="text-lg font-bold">{group === "services" ? (isAr ? "روابط الخدمات" : "Services Links") : (isAr ? "روابط الدعم" : "Support Links")}</h3>
                  <div className="mt-4 space-y-3">
                    {footerNavigationLinks.filter((link) => link.col === group).map((link) => (
                      <div key={link.id} className="grid gap-3 rounded-[16px] bg-slate-50 p-4 md:grid-cols-3">
                        <Input placeholder="Label EN" value={link.labelEn} onChange={(e) => {
                          const newLinks = footerNavigationLinks.map((item) => item.id === link.id ? { ...item, labelEn: e.target.value } : item)
                          setSettings({ ...settings, footerLinks: newLinks })
                          setSaveState("idle")
                        }} />
                        <Input placeholder="Label AR" value={link.labelAr} onChange={(e) => {
                          const newLinks = footerNavigationLinks.map((item) => item.id === link.id ? { ...item, labelAr: e.target.value } : item)
                          setSettings({ ...settings, footerLinks: newLinks })
                          setSaveState("idle")
                        }} />
                        <Input placeholder="URL" value={link.href} onChange={(e) => {
                          const newLinks = footerNavigationLinks.map((item) => item.id === link.id ? { ...item, href: e.target.value } : item)
                          setSettings({ ...settings, footerLinks: newLinks })
                          setSaveState("idle")
                        }} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <h3 className="text-lg font-bold">{isAr ? "بيانات التواصل في الفوتر" : "Footer Contact Details"}</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {DEFAULT_CONTACT_PAGE_SETTINGS.contactCards.slice(0, 4).map((fallbackCard) => {
                  const currentCard = settings.contactPage.contactCards.find((card) => card.id === fallbackCard.id || card.id === fallbackCard.id.replace("contact-", "")) || fallbackCard
                  return (
                    <div key={fallbackCard.id} className="grid gap-3 rounded-[16px] bg-white p-4 shadow-sm md:grid-cols-2">
                      <Field label="Label EN" value={currentCard.labelEn} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((card) => card.id === currentCard.id ? { ...card, labelEn: value } : card))} />
                      <Field label="Label AR" value={currentCard.labelAr} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((card) => card.id === currentCard.id ? { ...card, labelAr: value } : card))} />
                      <Field label="Value" value={currentCard.value} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((card) => card.id === currentCard.id ? { ...card, value } : card))} />
                      <Field label="Link value" value={currentCard.linkValue} onChange={(value) => updateContactCards(settings.contactPage.contactCards.map((card) => card.id === currentCard.id ? { ...card, linkValue: value } : card))} />
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="mt-5 grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <h3 className="text-lg font-bold">{isAr ? "روابط قانونية أسفل الفوتر" : "Bottom Legal Links"}</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {footerLegalLinks.map((link) => (
                  <div key={link.id} className="grid gap-3 rounded-[16px] bg-white p-4 shadow-sm md:grid-cols-3">
                    <Input placeholder="Label EN" value={link.labelEn} onChange={(e) => {
                      const newLinks = footerLegalLinks.map((item) => item.id === link.id ? { ...item, labelEn: e.target.value } : item)
                      setSettings({ ...settings, footerLegalLinks: newLinks })
                      setSaveState("idle")
                    }} />
                    <Input placeholder="Label AR" value={link.labelAr} onChange={(e) => {
                      const newLinks = footerLegalLinks.map((item) => item.id === link.id ? { ...item, labelAr: e.target.value } : item)
                      setSettings({ ...settings, footerLegalLinks: newLinks })
                      setSaveState("idle")
                    }} />
                    <Input placeholder="URL" value={link.href} onChange={(e) => {
                      const newLinks = footerLegalLinks.map((item) => item.id === link.id ? { ...item, href: e.target.value } : item)
                      setSettings({ ...settings, footerLegalLinks: newLinks })
                      setSaveState("idle")
                    }} />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 mt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">{isAr ? "روابط التواصل الاجتماعي" : "Social Media Links"}</h3>
                <Button onClick={() => { setSettings({ ...settings, socialLinks: [...(settings.socialLinks || []), { id: Date.now().toString(), platform: "twitter", url: "#" }] }); setSaveState("idle") }} variant="outline" size="sm" className="gap-2">
                  <Plus className="h-4 w-4" /> {isAr ? "إضافة رابط" : "Add Link"}
                </Button>
              </div>
              <div className="space-y-3">
                {settings.socialLinks?.map((link, index) => (
                  <div key={link.id} className="grid gap-3 rounded-[16px] bg-white p-4 shadow-sm md:grid-cols-[1.5fr_2fr_auto] items-center">
                    <Select value={link.platform} onValueChange={(val: any) => {
                      const newLinks = [...settings.socialLinks]
                      newLinks[index].platform = val
                      setSettings({ ...settings, socialLinks: newLinks })
                      setSaveState("idle")
                    }}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="twitter">X / Twitter</SelectItem>
                        <SelectItem value="instagram">Instagram</SelectItem>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                        <SelectItem value="facebook">Facebook</SelectItem>
                        <SelectItem value="youtube">YouTube</SelectItem>
                        <SelectItem value="tiktok">TikTok</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input placeholder="URL (e.g. https://...)" value={link.url} onChange={(e) => {
                      const newLinks = [...settings.socialLinks]
                      newLinks[index].url = e.target.value
                      setSettings({ ...settings, socialLinks: newLinks })
                      setSaveState("idle")
                    }} />
                    <Button variant="ghost" size="icon" className="text-rose-500 shrink-0 h-10 w-10" onClick={() => {
                      const newLinks = settings.socialLinks.filter((_, i) => i !== index)
                      setSettings({ ...settings, socialLinks: newLinks })
                      setSaveState("idle")
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
<TabsContent value="menu" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
              <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                {settings.menu.map((item, index) => (
                  <div key={item.id} className="grid gap-3 rounded-[22px] border border-slate-100 bg-white p-4 shadow-sm lg:grid-cols-[1fr_1fr_1fr_auto]">
                    <Field label={isAr ? "اسم الرابط بالإنجليزية" : "English label"} value={item.labelEn} onChange={(value) => updateMenuItem(item.id, "labelEn", value)} />
                    <Field label={isAr ? "اسم الرابط بالعربية" : "Arabic label"} value={item.labelAr} onChange={(value) => updateMenuItem(item.id, "labelAr", value)} />
                    <Field label={isAr ? "الرابط / القسم" : "URL / Anchor"} value={item.href} onChange={(value) => updateMenuItem(item.id, "href", value)} />
                    <div className="flex items-end gap-2">
                      <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} disabled={index === 0} onClick={() => moveMenuItem(item.id, -1)} icon={ArrowUp} />
                      <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} disabled={index === settings.menu.length - 1} onClick={() => moveMenuItem(item.id, 1)} icon={ArrowDown} />
                      <div className="flex h-11 items-center gap-2 rounded-2xl bg-[#f8f5fb] px-3">
                        <Switch checked={item.visible} onCheckedChange={(value) => updateMenuItem(item.id, "visible", value)} />
                        <span className="text-xs font-extrabold text-slate-500">{adminT(language, "settings.show")}</span>
                      </div>
                      <IconButton label={adminT(language, "common.delete")} onClick={() => deleteMenuItem(item.id)} icon={Trash2} tone="danger" />
                    </div>
                  </div>
                ))}
                <Button variant="outline" onClick={addMenuItem} className="h-11 rounded-2xl font-extrabold">
                  <Plus className="h-4 w-4" />
                  {isAr ? "إضافة رابط للقائمة" : "Add menu item"}
                </Button>
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-sm">
                <div className="rounded-[22px] bg-white p-4 shadow-sm">
                  <div className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#17172f]">
                    <Menu className="h-4 w-4 text-[hsl(var(--primary))]" />
                    {isAr ? "معاينة قائمة الموقع" : "Public navigation preview"}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {visibleMenu.map((item) => (
                      <span key={item.id} className="rounded-2xl bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-600">
                        {item.labelEn}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
<TabsContent value="seo" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_420px]">
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm">
                <Field label={isAr ? "عنوان الميتا" : "Meta title"} value={settings.seo.metaTitle} onChange={(value) => updateSeo("metaTitle", value)} />
                <TextAreaField label={isAr ? "وصف الميتا" : "Meta description"} value={settings.seo.metaDescription} onChange={(value) => updateSeo("metaDescription", value)} />
                <Field label={isAr ? "الرابط الأساسي Canonical" : "Canonical URL"} value={settings.seo.canonicalUrl} onChange={(value) => updateSeo("canonicalUrl", value)} />
                <Field label={isAr ? "الكلمات المفتاحية" : "Keywords"} value={settings.seo.keywords} onChange={(value) => updateSeo("keywords", value)} />
                <ImageUrlDropzone label={isAr ? "صورة المشاركة Open Graph" : "Open Graph image"} value={settings.seo.ogImage} onChange={(value) => updateSeo("ogImage", value)} />
                <div className="flex flex-wrap gap-3">
                  <ToggleCard label={isAr ? "السماح بالأرشفة" : "Allow indexing"} checked={settings.seo.robotsIndex} onChange={(value) => updateSeo("robotsIndex", value)} />
                  <ToggleCard label={isAr ? "تتبع الروابط" : "Follow links"} checked={settings.seo.robotsFollow} onChange={(value) => updateSeo("robotsFollow", value)} />
                </div>
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-sm">
                <div className="rounded-[22px] bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#17172f]">
                    <Search className="h-4 w-4 text-[hsl(var(--primary))]" />
                    {isAr ? "معاينة نتيجة البحث" : "Search result preview"}
                  </div>
                  <p className="truncate text-xs font-medium text-emerald-700">{settings.seo.canonicalUrl}</p>
                  <h3 className="mt-1 line-clamp-2 text-lg font-semibold leading-snug text-[#1a0dab]">{settings.seo.metaTitle}</h3>
                  <p className="mt-1 line-clamp-3 text-sm leading-6 text-slate-600">{settings.seo.metaDescription}</p>
                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-3">
                    <p className="text-xs font-extrabold text-slate-400">{adminT(language, "settings.robots")}</p>
                    <p className="mt-1 text-sm font-bold text-slate-600">
                      {settings.seo.robotsIndex ? "index" : "noindex"}, {settings.seo.robotsFollow ? "follow" : "nofollow"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
</>
  )
}
