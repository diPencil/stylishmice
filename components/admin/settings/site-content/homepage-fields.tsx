import { ArrowDown, ArrowUp, ImageIcon, Plus, Trash2, Video } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { Input } from "@/components/ui/forms/input"
import { Label } from "@/components/ui/forms/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/navigation/tabs"
import { Textarea } from "@/components/ui/forms/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { ImageUrlDropzone } from "@/components/admin/shared/image-url-dropzone"
import { cn } from "@/lib/utils"
import { apiAssetUrl } from "@/lib/platform-api"
import type { HomepageGalleryImage } from "@/contracts/platform-settings"
import { adminT } from "@/lib/i18n/admin-translations"
import type { SiteContentEditor } from "@/components/admin/settings/site-content/use-site-content-editor"
import type { HomepageSectionTab } from "@/components/admin/settings/site-content/settings-model"
import { homepageSectionTabs } from "@/components/admin/settings/site-content/settings-model"
import { Field, TextAreaField, ToggleCard, IconButton } from "@/components/admin/settings/site-content/field-controls"

export function HomepageContentFields({ editor }: { editor: SiteContentEditor }) {
  const {
    homepageSectionTab,
    isAr,
    language,
    setHomepageSectionTab,
    setSettings,
    settings,
    updateEventsInspire,
    updateEventsInspireCta,
    updateEventsInspireGallery,
    updateEventsInspireTimeline,
    updateEventsInspireTimelineItems,
    updateFeaturesSection,
    updateHomepage,
    updateHomepageFinalCta,
    updateHomepageRequestSetup,
    updateHomepageRequestSetupStats,
  } = editor

  return (
<TabsContent value="homepage" className="mt-0">
            <Tabs value={homepageSectionTab} onValueChange={(value) => setHomepageSectionTab(value as HomepageSectionTab)} className="space-y-4">
              <div className="settings-tabs-scroll w-full overflow-x-auto pb-2">
                <TabsList className="inline-flex h-auto min-w-max flex-wrap items-center justify-start rounded-2xl bg-white p-1 shadow-[0_10px_26px_rgba(15,23,42,0.06)]">
                  {homepageSectionTabs.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="rounded-xl px-4 py-2 text-xs font-extrabold data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-white">
                      {isAr ? tab.labelAr : tab.labelEn}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
<TabsContent value="hero" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <Field label={isAr ? "العبارة التمهيدية بالإنجليزية" : "English eyebrow"} value={settings.homepage.eyebrowEn} onChange={(value) => updateHomepage("eyebrowEn", value)} />
                <Field label={isAr ? "العبارة التمهيدية بالعربية" : "Arabic eyebrow"} value={settings.homepage.eyebrowAr} onChange={(value) => updateHomepage("eyebrowAr", value)} />
                <Field label={isAr ? "العنوان الإنجليزي" : "English title"} value={settings.homepage.titleEn} onChange={(value) => updateHomepage("titleEn", value)} />
                <Field label={isAr ? "العنوان العربي" : "Arabic title"} value={settings.homepage.titleAr} onChange={(value) => updateHomepage("titleAr", value)} />
                <TextAreaField label={isAr ? "الوصف الإنجليزي" : "English subtitle"} value={settings.homepage.subtitleEn} onChange={(value) => updateHomepage("subtitleEn", value)} />
                <TextAreaField label={isAr ? "الوصف العربي" : "Arabic subtitle"} value={settings.homepage.subtitleAr} onChange={(value) => updateHomepage("subtitleAr", value)} />
                <Field label={isAr ? "زر رئيسي إنجليزي" : "Primary CTA English"} value={settings.homepage.primaryCtaEn} onChange={(value) => updateHomepage("primaryCtaEn", value)} />
                <Field label={isAr ? "زر رئيسي عربي" : "Primary CTA Arabic"} value={settings.homepage.primaryCtaAr} onChange={(value) => updateHomepage("primaryCtaAr", value)} />
                <Field label={isAr ? "زر ثانوي إنجليزي" : "Secondary CTA English"} value={settings.homepage.secondaryCtaEn} onChange={(value) => updateHomepage("secondaryCtaEn", value)} />
                <Field label={isAr ? "زر ثانوي عربي" : "Secondary CTA Arabic"} value={settings.homepage.secondaryCtaAr} onChange={(value) => updateHomepage("secondaryCtaAr", value)} />
                <div className="space-y-2">
                  <Label className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">
                    {isAr ? "نوع ميديا الهيرو" : "Hero media type"}
                  </Label>
                  <Select value={settings.homepage.heroMediaType} onValueChange={(value) => updateHomepage("heroMediaType", value as "video" | "image")}>
                    <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50 font-extrabold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="video">
                        <span className="inline-flex items-center gap-2"><Video className="h-4 w-4" /> {isAr ? "فيديو" : "Video"}</span>
                      </SelectItem>
                      <SelectItem value="image">
                        <span className="inline-flex items-center gap-2"><ImageIcon className="h-4 w-4" /> {isAr ? "صورة" : "Image"}</span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <ImageUrlDropzone
                  label={isAr ? "رابط أو رفع ميديا الهيرو" : "Hero media URL or upload"}
                  value={settings.homepage.heroMediaUrl}
                  onChange={(value) => updateHomepage("heroMediaUrl", value)}
                  helperText={isAr ? "اختر فيديو أو صورة من النوع بالأعلى، ثم أضف الرابط أو ارفع الملف." : "Choose video or image above, then paste a URL or upload a file."}
                  accept="media"
                />
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-sm">
                <div className="overflow-hidden rounded-[22px] bg-white shadow-sm">
                  <div className="relative h-36 bg-slate-100">
                    {settings.homepage.heroMediaType === "video" ? (
                      <video src={apiAssetUrl(settings.homepage.heroMediaUrl)} className="h-full w-full object-cover" muted playsInline loop />
                    ) : (
                      <img src={apiAssetUrl(settings.homepage.heroMediaUrl || "/og-image.jpg")} alt={isAr ? "معاينة ميديا الهيرو" : "Hero media preview"} className="h-full w-full object-cover" />
                    )}
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.10),rgba(15,23,42,0.42))]" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold uppercase text-slate-600">
                      {settings.homepage.heroMediaType}
                    </span>
                  </div>
                  <div className="p-5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[hsl(var(--primary))]">{settings.homepage.eyebrowEn}</p>
                  <h3 className="mt-3 text-2xl font-extrabold leading-tight text-[#17172f]">{settings.homepage.titleEn}</h3>
                  <p className="mt-3 text-sm font-medium leading-6 text-slate-500">{settings.homepage.subtitleEn}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-2xl bg-[hsl(var(--primary))] px-4 py-2 text-xs font-extrabold text-white">{settings.homepage.primaryCtaEn}</span>
                    <span className="rounded-2xl bg-slate-50 px-4 py-2 text-xs font-extrabold text-slate-500">{settings.homepage.secondaryCtaEn}</span>
                  </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="features" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
              <div className="space-y-5">
                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "رأس قسم المميزات" : "Features Section Header"}</h3>
                  <ToggleCard label={isAr ? "إظهار قسم المميزات" : "Enable Features section"} checked={!!settings.featuresSection.enabled} onChange={(value) => updateFeaturesSection({ enabled: value })} />
                  <Field label={isAr ? "Eyebrow (إنجليزي)" : "English eyebrow"} value={settings.featuresSection.eyebrowEn} onChange={(value) => updateFeaturesSection({ eyebrowEn: value })} dir="ltr" />
                  <Field label={isAr ? "Eyebrow (عربي)" : "Arabic eyebrow"} value={settings.featuresSection.eyebrowAr} onChange={(value) => updateFeaturesSection({ eyebrowAr: value })} dir="rtl" />
                  <Field label={isAr ? "العنوان (إنجليزي)" : "English title"} value={settings.featuresSection.titleEn} onChange={(value) => updateFeaturesSection({ titleEn: value })} dir="ltr" />
                  <Field label={isAr ? "العنوان (عربي)" : "Arabic title"} value={settings.featuresSection.titleAr} onChange={(value) => updateFeaturesSection({ titleAr: value })} dir="rtl" />
                  <TextAreaField label={isAr ? "الوصف (إنجليزي)" : "English description"} value={settings.featuresSection.descriptionEn} onChange={(value) => updateFeaturesSection({ descriptionEn: value })} dir="ltr" />
                  <TextAreaField label={isAr ? "الوصف (عربي)" : "Arabic description"} value={settings.featuresSection.descriptionAr} onChange={(value) => updateFeaturesSection({ descriptionAr: value })} dir="rtl" />
                </div>

                <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-[#17172f]">{isAr ? "كروت المميزات" : "Feature Cards"}</h3>
                    <p className="mt-1 text-sm font-semibold text-slate-500">{isAr ? "الكروت التي تظهر بعد الهيرو في الصفحة الرئيسية." : "Cards shown after the hero section on the public homepage."}</p>
                  </div>
                  <Button variant="outline" onClick={() => setSettings((current) => ({ ...current, featuresCards: [...current.featuresCards, { id: `feature-${Date.now()}`, titleEn: "New Feature", titleAr: "ميزة جديدة", descEn: "", descAr: "" }] }))} className="h-11 rounded-2xl font-extrabold">
                    <Plus className="h-4 w-4" />
                    {isAr ? "إضافة ميزة" : "Add feature"}
                  </Button>
                </div>
                {settings.featuresCards.map((card, index) => (
                  <div key={card.id} className="relative grid gap-3 rounded-[22px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-2">
                    <Field label={isAr ? "عنوان الكارت (إنجليزي)" : "Card Title (English)"} value={card.titleEn} onChange={(value) => setSettings((current) => ({ ...current, featuresCards: current.featuresCards.map((item) => item.id === card.id ? { ...item, titleEn: value } : item) }))} />
                    <Field label={isAr ? "عنوان الكارت (عربي)" : "Card Title (Arabic)"} value={card.titleAr} onChange={(value) => setSettings((current) => ({ ...current, featuresCards: current.featuresCards.map((item) => item.id === card.id ? { ...item, titleAr: value } : item) }))} />
                    <TextAreaField label={isAr ? "وصف الكارت (إنجليزي)" : "Card Description (English)"} value={card.descEn} onChange={(value) => setSettings((current) => ({ ...current, featuresCards: current.featuresCards.map((item) => item.id === card.id ? { ...item, descEn: value } : item) }))} />
                    <TextAreaField label={isAr ? "وصف الكارت (عربي)" : "Card Description (Arabic)"} value={card.descAr} onChange={(value) => setSettings((current) => ({ ...current, featuresCards: current.featuresCards.map((item) => item.id === card.id ? { ...item, descAr: value } : item) }))} />
                    <div className="absolute right-3 top-3 flex gap-1 rounded-xl border border-slate-100 bg-white p-1 shadow-sm">
                      <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} disabled={index === 0} icon={ArrowUp} onClick={() => setSettings((current) => {
                        const cards = [...current.featuresCards]
                        const [moved] = cards.splice(index, 1)
                        cards.splice(index - 1, 0, moved)
                        return { ...current, featuresCards: cards }
                      })} />
                      <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} disabled={index === settings.featuresCards.length - 1} icon={ArrowDown} onClick={() => setSettings((current) => {
                        const cards = [...current.featuresCards]
                        const [moved] = cards.splice(index, 1)
                        cards.splice(index + 1, 0, moved)
                        return { ...current, featuresCards: cards }
                      })} />
                      <IconButton label={adminT(language, "common.delete")} icon={Trash2} tone="danger" onClick={() => setSettings((current) => ({ ...current, featuresCards: current.featuresCards.filter((item) => item.id !== card.id) }))} />
                    </div>
                  </div>
                ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-sm">
                <div className="rounded-[22px] bg-[hsl(var(--primary)/0.05)] p-5 shadow-sm ring-1 ring-slate-100">
                  {!settings.featuresSection.enabled ? (
                    <div className="rounded-2xl bg-white p-5 text-sm font-bold text-slate-500 shadow-sm">{isAr ? "قسم المميزات مخفي حاليا" : "Features section is currently hidden"}</div>
                  ) : (
                    <>
                      <div className="text-center">
                        <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-slate-500 shadow-sm">
                          {isAr ? settings.featuresSection.eyebrowAr : settings.featuresSection.eyebrowEn}
                        </p>
                        <h3 className="mt-4 text-2xl font-black leading-tight text-[#17172f]">
                          {isAr ? settings.featuresSection.titleAr : settings.featuresSection.titleEn}
                        </h3>
                        <p className="mt-3 text-sm font-semibold leading-6 text-slate-500">
                          {isAr ? settings.featuresSection.descriptionAr : settings.featuresSection.descriptionEn}
                        </p>
                      </div>
                      <div className="mt-6 grid gap-3">
                        {settings.featuresCards.slice(0, 3).map((card) => (
                          <div key={card.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                            <p className="text-sm font-black text-[#17172f]">{isAr ? card.titleAr : card.titleEn}</p>
                            <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-slate-500">{isAr ? card.descAr : card.descEn}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
<TabsContent value="benefits" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <Field label={isAr ? "عنوان (إنجليزي)" : "Title (English)"} value={settings.homepage.whyUsTitleEn} onChange={(value) => updateHomepage("whyUsTitleEn", value)} />
                <Field label={isAr ? "عنوان (عربي)" : "Title (Arabic)"} value={settings.homepage.whyUsTitleAr} onChange={(value) => updateHomepage("whyUsTitleAr", value)} />
                <TextAreaField label={isAr ? "وصف (إنجليزي)" : "Subtitle (English)"} value={settings.homepage.whyUsSubtitleEn} onChange={(value) => updateHomepage("whyUsSubtitleEn", value)} />
                <TextAreaField label={isAr ? "وصف (عربي)" : "Subtitle (Arabic)"} value={settings.homepage.whyUsSubtitleAr} onChange={(value) => updateHomepage("whyUsSubtitleAr", value)} />
              </div>
              <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                <h4 className="font-extrabold text-[#17172f]">{isAr ? "البطاقات" : "Cards"}</h4>
                {settings.whyUsCards.map((card, index) => (
                  <div key={card.id} className="grid gap-3 rounded-[22px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-2 relative group">
                    <Field label={isAr ? "عنوان البطاقة (إنجليزي)" : "Card Title (English)"} value={card.titleEn} onChange={(value) => setSettings(s => ({ ...s, whyUsCards: s.whyUsCards.map(c => c.id === card.id ? { ...c, titleEn: value } : c) }))} />
                    <Field label={isAr ? "عنوان البطاقة (عربي)" : "Card Title (Arabic)"} value={card.titleAr} onChange={(value) => setSettings(s => ({ ...s, whyUsCards: s.whyUsCards.map(c => c.id === card.id ? { ...c, titleAr: value } : c) }))} />
                    <TextAreaField label={isAr ? "وصف البطاقة (إنجليزي)" : "Card Desc (English)"} value={card.descEn} onChange={(value) => setSettings(s => ({ ...s, whyUsCards: s.whyUsCards.map(c => c.id === card.id ? { ...c, descEn: value } : c) }))} />
                    <TextAreaField label={isAr ? "وصف البطاقة (عربي)" : "Card Desc (Arabic)"} value={card.descAr} onChange={(value) => setSettings(s => ({ ...s, whyUsCards: s.whyUsCards.map(c => c.id === card.id ? { ...c, descAr: value } : c) }))} />
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white p-1 rounded-xl shadow-sm border border-slate-100">
                      <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} disabled={index === 0} onClick={() => {
                        setSettings(s => {
                          const newCards = [...s.whyUsCards];
                          const [item] = newCards.splice(index, 1);
                          newCards.splice(index - 1, 0, item);
                          return { ...s, whyUsCards: newCards };
                        });
                      }} icon={ArrowUp} />
                      <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} disabled={index === settings.whyUsCards.length - 1} onClick={() => {
                        setSettings(s => {
                          const newCards = [...s.whyUsCards];
                          const [item] = newCards.splice(index, 1);
                          newCards.splice(index + 1, 0, item);
                          return { ...s, whyUsCards: newCards };
                        });
                      }} icon={ArrowDown} />
                      <IconButton label={adminT(language, "common.delete")} onClick={() => setSettings(s => ({ ...s, whyUsCards: s.whyUsCards.filter(c => c.id !== card.id) }))} icon={Trash2} tone="danger" />
                    </div>
                  </div>
                ))}
                <Button variant="outline" onClick={() => setSettings(s => ({ ...s, whyUsCards: [...s.whyUsCards, { id: `card-${Date.now()}`, titleEn: "New Card", titleAr: "بطاقة جديدة", descEn: "", descAr: "" }] }))} className="h-11 rounded-2xl font-extrabold w-full">
                  <Plus className="h-4 w-4" />
                  {isAr ? "إضافة بطاقة جديدة" : "Add new card"}
                </Button>
              </div>
            </div>
          </TabsContent>
<TabsContent value="available-events" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <Field label={isAr ? "عنوان (إنجليزي)" : "Title (English)"} value={settings.homepage.showcaseTitleEn} onChange={(value) => updateHomepage("showcaseTitleEn", value)} />
                <Field label={isAr ? "عنوان (عربي)" : "Title (Arabic)"} value={settings.homepage.showcaseTitleAr} onChange={(value) => updateHomepage("showcaseTitleAr", value)} />
                <TextAreaField label={isAr ? "وصف (إنجليزي)" : "Subtitle (English)"} value={settings.homepage.showcaseDescEn} onChange={(value) => updateHomepage("showcaseDescEn", value)} />
                <TextAreaField label={isAr ? "وصف (عربي)" : "Subtitle (Arabic)"} value={settings.homepage.showcaseDescAr} onChange={(value) => updateHomepage("showcaseDescAr", value)} />
                <Field label={isAr ? "زر العرض (إنجليزي)" : "CTA (English)"} value={settings.homepage.showcaseCtaEn} onChange={(value) => updateHomepage("showcaseCtaEn", value)} />
                <Field label={isAr ? "زر العرض (عربي)" : "CTA (Arabic)"} value={settings.homepage.showcaseCtaAr} onChange={(value) => updateHomepage("showcaseCtaAr", value)} />
              </div>
            </div>
          </TabsContent>
<TabsContent value="events-inspire" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_420px]">
              <div className="space-y-5">
                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "Events That Inspire - المحتوى الرئيسي" : "Events That Inspire - Main Content"}</h3>
                  <ToggleCard label={isAr ? "تمكين القسم" : "Enable section"} checked={!!settings.homepage.eventsInspireSection.enabled} onChange={(value) => updateEventsInspire({ enabled: value })} />
                  <ToggleCard label={isAr ? "إظهار الخط الزخرفي" : "Show accent line"} checked={!!settings.homepage.eventsInspireSection.showAccentLine} onChange={(value) => updateEventsInspire({ showAccentLine: value })} />
                  <Field label={isAr ? "Eyebrow (English)" : "Eyebrow (English)"} value={settings.homepage.eventsInspireSection.eyebrowEn} onChange={(value) => updateEventsInspire({ eyebrowEn: value })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "Eyebrow (Arabic)" : "Eyebrow (Arabic)"}</Label>
                    <Input value={settings.homepage.eventsInspireSection.eyebrowAr} onChange={(event) => updateEventsInspire({ eyebrowAr: event.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <Field label={isAr ? "Title (English)" : "Title (English)"} value={settings.homepage.eventsInspireSection.titleEn} onChange={(value) => updateEventsInspire({ titleEn: value })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "Title (Arabic)" : "Title (Arabic)"}</Label>
                    <Input value={settings.homepage.eventsInspireSection.titleAr} onChange={(event) => updateEventsInspire({ titleAr: event.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <TextAreaField label={isAr ? "Description (English)" : "Description (English)"} value={settings.homepage.eventsInspireSection.descriptionEn} onChange={(value) => updateEventsInspire({ descriptionEn: value })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "Description (Arabic)" : "Description (Arabic)"}</Label>
                    <Textarea value={settings.homepage.eventsInspireSection.descriptionAr} onChange={(event) => updateEventsInspire({ descriptionAr: event.target.value })} dir="rtl" className="rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <Field label={isAr ? "Anchor ID" : "Anchor ID"} value={settings.homepage.eventsInspireSection.anchorId || ""} onChange={(value) => updateEventsInspire({ anchorId: value })} className="md:col-span-2" />
                </div>

                <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-black text-[#17172f]">{isAr ? "Horizontal Timeline" : "Horizontal Timeline"}</h3>
                    <ToggleCard label={isAr ? "تمكين التايملاين" : "Enable timeline"} checked={!!settings.homepage.eventsInspireSection.timeline.enabled} onChange={(value) => updateEventsInspireTimeline({ enabled: value })} />
                  </div>
                  {settings.homepage.eventsInspireSection.timeline.items.map((item, index) => (
                    <div key={item.id} className="relative grid gap-3 rounded-[20px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-3">
                      <Field label={isAr ? "Label EN" : "Label EN"} value={item.labelEn} onChange={(value) => updateEventsInspireTimelineItems(settings.homepage.eventsInspireSection.timeline.items.map((entry) => entry.id === item.id ? { ...entry, labelEn: value } : entry))} />
                      <Field label={isAr ? "Title EN" : "Title EN"} value={item.titleEn} onChange={(value) => updateEventsInspireTimelineItems(settings.homepage.eventsInspireSection.timeline.items.map((entry) => entry.id === item.id ? { ...entry, titleEn: value } : entry))} />
                      <TextAreaField label={isAr ? "Description EN" : "Description EN"} value={item.descriptionEn} onChange={(value) => updateEventsInspireTimelineItems(settings.homepage.eventsInspireSection.timeline.items.map((entry) => entry.id === item.id ? { ...entry, descriptionEn: value } : entry))} />
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500">Label AR</Label>
                        <Input value={item.labelAr} onChange={(event) => updateEventsInspireTimelineItems(settings.homepage.eventsInspireSection.timeline.items.map((entry) => entry.id === item.id ? { ...entry, labelAr: event.target.value } : entry))} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500">Title AR</Label>
                        <Input value={item.titleAr} onChange={(event) => updateEventsInspireTimelineItems(settings.homepage.eventsInspireSection.timeline.items.map((entry) => entry.id === item.id ? { ...entry, titleAr: event.target.value } : entry))} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500">Description AR</Label>
                        <Textarea value={item.descriptionAr} onChange={(event) => updateEventsInspireTimelineItems(settings.homepage.eventsInspireSection.timeline.items.map((entry) => entry.id === item.id ? { ...entry, descriptionAr: event.target.value } : entry))} dir="rtl" className="rounded-xl bg-slate-50/50 text-right" />
                      </div>
                      <div className="absolute right-3 top-3 flex gap-1 rounded-xl border border-slate-100 bg-white p-1 shadow-sm">
                        <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} disabled={index === 0} icon={ArrowUp} onClick={() => {
                          const items = [...settings.homepage.eventsInspireSection.timeline.items]
                          const [moved] = items.splice(index, 1)
                          items.splice(index - 1, 0, moved)
                          updateEventsInspireTimelineItems(items)
                        }} />
                        <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} disabled={index === settings.homepage.eventsInspireSection.timeline.items.length - 1} icon={ArrowDown} onClick={() => {
                          const items = [...settings.homepage.eventsInspireSection.timeline.items]
                          const [moved] = items.splice(index, 1)
                          items.splice(index + 1, 0, moved)
                          updateEventsInspireTimelineItems(items)
                        }} />
                        <IconButton label={adminT(language, "common.delete")} icon={Trash2} tone="danger" onClick={() => updateEventsInspireTimelineItems(settings.homepage.eventsInspireSection.timeline.items.filter((entry) => entry.id !== item.id))} />
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    disabled={settings.homepage.eventsInspireSection.timeline.items.length >= 6}
                    onClick={() => updateEventsInspireTimelineItems([...settings.homepage.eventsInspireSection.timeline.items, { id: `inspire-${Date.now()}`, labelEn: "04", labelAr: "04", titleEn: "New step", titleAr: "خطوة جديدة", descriptionEn: "", descriptionAr: "" }])}
                    className="h-11 w-full rounded-2xl font-extrabold"
                  >
                    <Plus className="h-4 w-4" />
                    {isAr ? "إضافة عنصر Timeline" : "Add timeline item"}
                  </Button>
                </div>

                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "CTA Button" : "CTA Button"}</h3>
                  <ToggleCard label={isAr ? "إظهار الزر" : "Show CTA"} checked={!!settings.homepage.eventsInspireSection.cta.enabled} onChange={(value) => updateEventsInspireCta({ enabled: value })} />
                  <ToggleCard label={isAr ? "فتح في تبويب جديد" : "Open in new tab"} checked={!!settings.homepage.eventsInspireSection.cta.openInNewTab} onChange={(value) => updateEventsInspireCta({ openInNewTab: value })} />
                  <Field label={isAr ? "Label EN" : "Label EN"} value={settings.homepage.eventsInspireSection.cta.labelEn} onChange={(value) => updateEventsInspireCta({ labelEn: value })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">Label AR</Label>
                    <Input value={settings.homepage.eventsInspireSection.cta.labelAr} onChange={(event) => updateEventsInspireCta({ labelAr: event.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <Field label={isAr ? "CTA URL" : "CTA URL"} value={settings.homepage.eventsInspireSection.cta.url} onChange={(value) => updateEventsInspireCta({ url: value })} />
                  <div className="space-y-2">
                    <Label className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">{isAr ? "نوع الرابط" : "Link type"}</Label>
                    <Select value={settings.homepage.eventsInspireSection.cta.linkType} onValueChange={(value) => updateEventsInspireCta({ linkType: value as "internal" | "external" })}>
                      <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50 font-extrabold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="internal">{isAr ? "داخلي" : "Internal"}</SelectItem>
                        <SelectItem value="external">{isAr ? "خارجي" : "External"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4 rounded-[22px] bg-white p-4 shadow-sm">
                  <h3 className="text-lg font-black text-[#17172f]">{isAr ? "Four-Image Gallery" : "Four-Image Gallery"}</h3>
                  {settings.homepage.eventsInspireSection.gallery.slice(0, 4).map((image, index) => (
                    <div key={image.id} className="grid gap-3 rounded-[20px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-2">
                      <ImageUrlDropzone
                        label={`${isAr ? "الصورة" : "Image"} ${index + 1}`}
                        value={image.imageUrl}
                        onChange={(value) => updateEventsInspireGallery(settings.homepage.eventsInspireSection.gallery.map((entry) => entry.id === image.id ? { ...entry, imageUrl: value } : entry))}
                        previewClassName="bg-slate-50"
                      />
                      <div className="grid gap-3">
                        <Field label="Alt EN" value={image.altEn} onChange={(value) => updateEventsInspireGallery(settings.homepage.eventsInspireSection.gallery.map((entry) => entry.id === image.id ? { ...entry, altEn: value } : entry))} />
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500">Alt AR</Label>
                          <Input value={image.altAr} onChange={(event) => updateEventsInspireGallery(settings.homepage.eventsInspireSection.gallery.map((entry) => entry.id === image.id ? { ...entry, altAr: event.target.value } : entry))} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">{isAr ? "موضع التركيز" : "Focal position"}</Label>
                          <Select value={image.focalPosition} onValueChange={(value) => updateEventsInspireGallery(settings.homepage.eventsInspireSection.gallery.map((entry) => entry.id === image.id ? { ...entry, focalPosition: value as HomepageGalleryImage["focalPosition"] } : entry))}>
                            <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50 font-extrabold">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {["center", "top", "bottom", "left", "right"].map((position) => (
                                <SelectItem key={position} value={position}>{position}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button variant="outline" onClick={() => updateEventsInspireGallery(settings.homepage.eventsInspireSection.gallery.map((entry) => entry.id === image.id ? { ...entry, imageUrl: "" } : entry))} className="h-10 rounded-2xl font-extrabold text-red-600">
                          <Trash2 className="h-4 w-4" />
                          {isAr ? "إزالة الصورة" : "Remove image"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-sm">
                <div className={cn("rounded-[22px] bg-slate-50 p-4", isAr && "text-right")} dir={isAr ? "rtl" : "ltr"}>
                  {!settings.homepage.eventsInspireSection.enabled ? (
                    <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white text-sm font-extrabold text-slate-400">
                      {isAr ? "القسم مخفي حاليا" : "Section is currently hidden"}
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[hsl(var(--primary))]">
                        {isAr ? settings.homepage.eventsInspireSection.eyebrowAr : settings.homepage.eventsInspireSection.eyebrowEn}
                      </p>
                      <h3 className="mt-3 text-3xl font-black leading-tight text-[#17172f]">
                        {isAr ? settings.homepage.eventsInspireSection.titleAr : settings.homepage.eventsInspireSection.titleEn}
                      </h3>
                      {settings.homepage.eventsInspireSection.showAccentLine ? <div className={cn("mt-4 h-1 w-16 rounded-full bg-[hsl(var(--primary))]", isAr && "mr-auto")} /> : null}
                      <p className="mt-4 text-sm font-semibold leading-6 text-slate-500">
                        {isAr ? settings.homepage.eventsInspireSection.descriptionAr : settings.homepage.eventsInspireSection.descriptionEn}
                      </p>
                      {settings.homepage.eventsInspireSection.timeline.enabled ? (
                        <div className="mt-6 grid gap-3">
                          {settings.homepage.eventsInspireSection.timeline.items.map((item) => (
                            <div key={item.id} className="grid grid-cols-[36px_1fr] gap-3 rounded-2xl bg-white p-3">
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-xs font-black text-white">{isAr ? item.labelAr : item.labelEn}</span>
                              <div>
                                <p className="text-sm font-black text-[#17172f]">{isAr ? item.titleAr : item.titleEn}</p>
                                <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{isAr ? item.descriptionAr : item.descriptionEn}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      {settings.homepage.eventsInspireSection.cta.enabled ? (
                        <span className="mt-6 inline-flex rounded-full bg-[hsl(var(--primary))] px-5 py-3 text-xs font-extrabold text-white">
                          {isAr ? settings.homepage.eventsInspireSection.cta.labelAr : settings.homepage.eventsInspireSection.cta.labelEn}
                        </span>
                      ) : null}
                      <div className="mt-6 grid grid-cols-2 gap-2">
                        {settings.homepage.eventsInspireSection.gallery.slice(0, 4).map((image, index) => (
                          <div key={image.id} className={cn("overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100", index === 2 ? "row-span-2 min-h-[170px]" : "min-h-[92px]")}>
                            {image.imageUrl ? (
                              <img src={apiAssetUrl(image.imageUrl)} alt={isAr ? image.altAr : image.altEn} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full min-h-[92px] items-center justify-center text-slate-300">
                                <ImageIcon className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="request-setup" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
              <div className="space-y-5">
                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "محتوى Request Setup" : "Request Setup Content"}</h3>
                  <ToggleCard label={isAr ? "إظهار القسم" : "Enable section"} checked={!!settings.homepageRequestSetup.enabled} onChange={(value) => updateHomepageRequestSetup({ enabled: value })} />
                  <Field label={isAr ? "Eyebrow (إنجليزي)" : "Eyebrow (English)"} value={settings.homepageRequestSetup.eyebrowEn} onChange={(value) => updateHomepageRequestSetup({ eyebrowEn: value })} />
                  <Field label={isAr ? "Eyebrow (عربي)" : "Eyebrow (Arabic)"} value={settings.homepageRequestSetup.eyebrowAr} onChange={(value) => updateHomepageRequestSetup({ eyebrowAr: value })} />
                  <Field label={isAr ? "العنوان (إنجليزي)" : "Title (English)"} value={settings.homepageRequestSetup.titleEn} onChange={(value) => updateHomepageRequestSetup({ titleEn: value })} />
                  <Field label={isAr ? "العنوان (عربي)" : "Title (Arabic)"} value={settings.homepageRequestSetup.titleAr} onChange={(value) => updateHomepageRequestSetup({ titleAr: value })} />
                  <TextAreaField label={isAr ? "الوصف (إنجليزي)" : "Description (English)"} value={settings.homepageRequestSetup.descriptionEn} onChange={(value) => updateHomepageRequestSetup({ descriptionEn: value })} />
                  <TextAreaField label={isAr ? "الوصف (عربي)" : "Description (Arabic)"} value={settings.homepageRequestSetup.descriptionAr} onChange={(value) => updateHomepageRequestSetup({ descriptionAr: value })} />
                  <TextAreaField label={isAr ? "نص مساعد (إنجليزي)" : "Supporting text (English)"} value={settings.homepageRequestSetup.supportingTextEn} onChange={(value) => updateHomepageRequestSetup({ supportingTextEn: value })} />
                  <TextAreaField label={isAr ? "نص مساعد (عربي)" : "Supporting text (Arabic)"} value={settings.homepageRequestSetup.supportingTextAr} onChange={(value) => updateHomepageRequestSetup({ supportingTextAr: value })} />
                </div>

                <div className="space-y-4 rounded-[22px] bg-white p-4 shadow-sm">
                  <h3 className="text-lg font-black text-[#17172f]">{isAr ? "كروت الإحصائيات بجانب الفورم" : "Stat Cards Beside Form"}</h3>
                  {settings.homepageRequestSetup.statCards.map((card, index) => (
                    <div key={card.id} className="grid gap-3 rounded-[20px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-[0.7fr_1fr_1fr_auto]">
                      <Field label={isAr ? "القيمة" : "Value"} value={card.value} onChange={(value) => updateHomepageRequestSetupStats(settings.homepageRequestSetup.statCards.map((item) => item.id === card.id ? { ...item, value } : item))} />
                      <Field label={isAr ? "العنوان (إنجليزي)" : "Label (English)"} value={card.labelEn} onChange={(value) => updateHomepageRequestSetupStats(settings.homepageRequestSetup.statCards.map((item) => item.id === card.id ? { ...item, labelEn: value } : item))} />
                      <Field label={isAr ? "العنوان (عربي)" : "Label (Arabic)"} value={card.labelAr} onChange={(value) => updateHomepageRequestSetupStats(settings.homepageRequestSetup.statCards.map((item) => item.id === card.id ? { ...item, labelAr: value } : item))} />
                      <div className="flex items-end">
                        <IconButton label={adminT(language, "common.delete")} onClick={() => updateHomepageRequestSetupStats(settings.homepageRequestSetup.statCards.filter((_, i) => i !== index))} icon={Trash2} tone="danger" />
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" onClick={() => updateHomepageRequestSetupStats([...(settings.homepageRequestSetup.statCards || []), { id: `setup-stat-${Date.now()}`, value: "0+", labelEn: "New stat", labelAr: "إحصائية جديدة" }])} className="h-11 rounded-2xl font-extrabold w-full" disabled={(settings.homepageRequestSetup.statCards || []).length >= 4}>
                    <Plus className="h-4 w-4" />
                    {isAr ? "إضافة كارت" : "Add stat card"}
                  </Button>
                </div>

                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "Labels الفورم الآمنة" : "Safe Form Labels"}</h3>
                  {[0, 1, 2].map((index) => (
                    <div key={`setup-step-${index}`} className="grid gap-3 rounded-[18px] border border-slate-100 p-3 md:grid-cols-2 md:col-span-2">
                      <Field label={`${isAr ? "Step EN" : "Step label EN"} #${index + 1}`} value={settings.homepageRequestSetup.stepsEn[index]} onChange={(value) => {
                        const steps = [...settings.homepageRequestSetup.stepsEn] as [string, string, string]
                        steps[index] = value
                        updateHomepageRequestSetup({ stepsEn: steps })
                      }} />
                      <Field label={`${isAr ? "Step AR" : "Step label AR"} #${index + 1}`} value={settings.homepageRequestSetup.stepsAr[index]} onChange={(value) => {
                        const steps = [...settings.homepageRequestSetup.stepsAr] as [string, string, string]
                        steps[index] = value
                        updateHomepageRequestSetup({ stepsAr: steps })
                      }} />
                    </div>
                  ))}
                  <Field label={isAr ? "زر التالي (إنجليزي)" : "Next button (English)"} value={settings.homepageRequestSetup.nextLabelEn} onChange={(value) => updateHomepageRequestSetup({ nextLabelEn: value })} />
                  <Field label={isAr ? "زر التالي (عربي)" : "Next button (Arabic)"} value={settings.homepageRequestSetup.nextLabelAr} onChange={(value) => updateHomepageRequestSetup({ nextLabelAr: value })} />
                  <Field label={isAr ? "زر السابق (إنجليزي)" : "Back button (English)"} value={settings.homepageRequestSetup.backLabelEn} onChange={(value) => updateHomepageRequestSetup({ backLabelEn: value })} />
                  <Field label={isAr ? "زر السابق (عربي)" : "Back button (Arabic)"} value={settings.homepageRequestSetup.backLabelAr} onChange={(value) => updateHomepageRequestSetup({ backLabelAr: value })} />
                  <Field label={isAr ? "زر الإرسال (إنجليزي)" : "Submit button (English)"} value={settings.homepageRequestSetup.submitLabelEn} onChange={(value) => updateHomepageRequestSetup({ submitLabelEn: value })} />
                  <Field label={isAr ? "زر الإرسال (عربي)" : "Submit button (Arabic)"} value={settings.homepageRequestSetup.submitLabelAr} onChange={(value) => updateHomepageRequestSetup({ submitLabelAr: value })} />
                  <Field label={isAr ? "حالة الإرسال (إنجليزي)" : "Sending label (English)"} value={settings.homepageRequestSetup.sendingLabelEn} onChange={(value) => updateHomepageRequestSetup({ sendingLabelEn: value })} />
                  <Field label={isAr ? "حالة الإرسال (عربي)" : "Sending label (Arabic)"} value={settings.homepageRequestSetup.sendingLabelAr} onChange={(value) => updateHomepageRequestSetup({ sendingLabelAr: value })} />
                </div>

                <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                  <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "رسالة النجاح" : "Success State"}</h3>
                  <Field label={isAr ? "عنوان النجاح (إنجليزي)" : "Success title (English)"} value={settings.homepageRequestSetup.successTitleEn} onChange={(value) => updateHomepageRequestSetup({ successTitleEn: value })} />
                  <Field label={isAr ? "عنوان النجاح (عربي)" : "Success title (Arabic)"} value={settings.homepageRequestSetup.successTitleAr} onChange={(value) => updateHomepageRequestSetup({ successTitleAr: value })} />
                  <TextAreaField label={isAr ? "وصف النجاح (إنجليزي)" : "Success description (English)"} value={settings.homepageRequestSetup.successDescriptionEn} onChange={(value) => updateHomepageRequestSetup({ successDescriptionEn: value })} />
                  <TextAreaField label={isAr ? "وصف النجاح (عربي)" : "Success description (Arabic)"} value={settings.homepageRequestSetup.successDescriptionAr} onChange={(value) => updateHomepageRequestSetup({ successDescriptionAr: value })} />
                </div>
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-sm">
                <div className="rounded-[22px] bg-[hsl(var(--primary))] p-5 text-white shadow-sm">
                  {!settings.homepageRequestSetup.enabled ? (
                    <div className="rounded-2xl bg-white/10 p-5 text-sm font-bold text-white/80">{isAr ? "القسم مخفي حاليا" : "Section is currently hidden"}</div>
                  ) : (
                    <>
                      <p className="text-xs font-black uppercase tracking-[0.16em] text-white/70">{isAr ? settings.homepageRequestSetup.eyebrowAr : settings.homepageRequestSetup.eyebrowEn}</p>
                      <h3 className="mt-3 text-2xl font-black leading-tight">{isAr ? settings.homepageRequestSetup.titleAr : settings.homepageRequestSetup.titleEn}</h3>
                      <p className="mt-3 text-sm font-semibold leading-6 text-white/75">{isAr ? settings.homepageRequestSetup.descriptionAr : settings.homepageRequestSetup.descriptionEn}</p>
                      <p className="mt-3 text-xs font-semibold leading-5 text-white/60">{isAr ? settings.homepageRequestSetup.supportingTextAr : settings.homepageRequestSetup.supportingTextEn}</p>
                      <div className="mt-5 grid grid-cols-2 gap-3">
                        {settings.homepageRequestSetup.statCards.map((card) => (
                          <div key={card.id} className="rounded-2xl bg-white/10 p-3">
                            <div className="text-2xl font-black">{card.value}</div>
                            <div className="mt-1 text-[11px] font-semibold text-white/70">{isAr ? card.labelAr : card.labelEn}</div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-5 rounded-2xl bg-white p-4 text-slate-800">
                        <div className="flex items-center gap-2">
                          {[1, 2, 3].map((item) => (
                            <div key={item} className="flex flex-1 items-center gap-2">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-xs font-black text-white">{item}</span>
                              {item < 3 ? <span className="h-1 flex-1 rounded-full bg-slate-100" /> : null}
                            </div>
                          ))}
                        </div>
                        <p className="mt-3 text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                          {isAr ? `الخطوة 1 من 3 - ${settings.homepageRequestSetup.stepsAr[0]}` : `Step 1 of 3 - ${settings.homepageRequestSetup.stepsEn[0]}`}
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <div className="h-10 rounded-xl bg-slate-50" />
                          <div className="h-10 rounded-xl bg-slate-50" />
                        </div>
                        <div className="mt-4 rounded-xl bg-slate-950 px-4 py-3 text-center text-xs font-black text-white">
                          {isAr ? settings.homepageRequestSetup.nextLabelAr : settings.homepageRequestSetup.nextLabelEn}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
<TabsContent value="faq" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <Field label={isAr ? "العبارة التمهيدية (إنجليزي)" : "Eyebrow (English)"} value={settings.homepage.faqEyebrowEn} onChange={(value) => updateHomepage("faqEyebrowEn", value)} />
                <Field label={isAr ? "العبارة التمهيدية (عربي)" : "Eyebrow (Arabic)"} value={settings.homepage.faqEyebrowAr} onChange={(value) => updateHomepage("faqEyebrowAr", value)} />
                <Field label={isAr ? "عنوان (إنجليزي)" : "Title (English)"} value={settings.homepage.faqTitleEn} onChange={(value) => updateHomepage("faqTitleEn", value)} />
                <Field label={isAr ? "عنوان (عربي)" : "Title (Arabic)"} value={settings.homepage.faqTitleAr} onChange={(value) => updateHomepage("faqTitleAr", value)} />
                <TextAreaField label={isAr ? "وصف (إنجليزي)" : "Subtitle (English)"} value={settings.homepage.faqSubtitleEn} onChange={(value) => updateHomepage("faqSubtitleEn", value)} />
                <TextAreaField label={isAr ? "وصف (عربي)" : "Subtitle (Arabic)"} value={settings.homepage.faqSubtitleAr} onChange={(value) => updateHomepage("faqSubtitleAr", value)} />
              </div>
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <Field label={isAr ? "نص واتساب (إنجليزي)" : "WhatsApp Text (English)"} value={settings.homepage.faqWhatsappTextEn} onChange={(value) => updateHomepage("faqWhatsappTextEn", value)} />
                <Field label={isAr ? "نص واتساب (عربي)" : "WhatsApp Text (Arabic)"} value={settings.homepage.faqWhatsappTextAr} onChange={(value) => updateHomepage("faqWhatsappTextAr", value)} />
                <Field label={isAr ? "رابط واتساب" : "WhatsApp URL"} value={settings.homepage.faqWhatsappUrl || ''} onChange={(value) => updateHomepage("faqWhatsappUrl", value)} className="md:col-span-2" />
              </div>
              <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                <h4 className="font-extrabold text-[#17172f]">{isAr ? "الأسئلة والإجابات" : "Questions & Answers"}</h4>
                {settings.faqs.map((faq, index) => (
                  <div key={faq.id} className="grid gap-3 rounded-[22px] border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-2 relative group">
                    <Field label={isAr ? "السؤال (إنجليزي)" : "Question (English)"} value={faq.qEn} onChange={(value) => setSettings(s => ({ ...s, faqs: s.faqs.map(f => f.id === faq.id ? { ...f, qEn: value } : f) }))} />
                    <Field label={isAr ? "السؤال (عربي)" : "Question (Arabic)"} value={faq.qAr} onChange={(value) => setSettings(s => ({ ...s, faqs: s.faqs.map(f => f.id === faq.id ? { ...f, qAr: value } : f) }))} />
                    <TextAreaField label={isAr ? "الإجابة (إنجليزي)" : "Answer (English)"} value={faq.aEn} onChange={(value) => setSettings(s => ({ ...s, faqs: s.faqs.map(f => f.id === faq.id ? { ...f, aEn: value } : f) }))} />
                    <TextAreaField label={isAr ? "الإجابة (عربي)" : "Answer (Arabic)"} value={faq.aAr} onChange={(value) => setSettings(s => ({ ...s, faqs: s.faqs.map(f => f.id === faq.id ? { ...f, aAr: value } : f) }))} />
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white p-1 rounded-xl shadow-sm border border-slate-100">
                      <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} disabled={index === 0} onClick={() => {
                        setSettings(s => {
                          const newFaqs = [...s.faqs];
                          const [item] = newFaqs.splice(index, 1);
                          newFaqs.splice(index - 1, 0, item);
                          return { ...s, faqs: newFaqs };
                        });
                      }} icon={ArrowUp} />
                      <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} disabled={index === settings.faqs.length - 1} onClick={() => {
                        setSettings(s => {
                          const newFaqs = [...s.faqs];
                          const [item] = newFaqs.splice(index, 1);
                          newFaqs.splice(index + 1, 0, item);
                          return { ...s, faqs: newFaqs };
                        });
                      }} icon={ArrowDown} />
                      <IconButton label={adminT(language, "common.delete")} onClick={() => setSettings(s => ({ ...s, faqs: s.faqs.filter(f => f.id !== faq.id) }))} icon={Trash2} tone="danger" />
                    </div>
                  </div>
                ))}
                <Button variant="outline" onClick={() => setSettings(s => ({ ...s, faqs: [...s.faqs, { id: `faq-${Date.now()}`, qEn: "New Question", qAr: "سؤال جديد", aEn: "", aAr: "" }] }))} className="h-11 rounded-2xl font-extrabold w-full">
                  <Plus className="h-4 w-4" />
                  {isAr ? "إضافة سؤال جديد" : "Add new question"}
                </Button>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="final-cta" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "إعدادات Final CTA" : "Final CTA Settings"}</h3>
                <ToggleCard label={isAr ? "إظهار القسم" : "Enable section"} checked={!!settings.homepageFinalCta.enabled} onChange={(value) => updateHomepageFinalCta({ enabled: value })} />
                <ToggleCard label={isAr ? "إظهار الزر الرئيسي" : "Enable primary button"} checked={!!settings.homepageFinalCta.primaryButtonEnabled} onChange={(value) => updateHomepageFinalCta({ primaryButtonEnabled: value })} />
                <Field label={isAr ? "Eyebrow (إنجليزي)" : "Eyebrow (English)"} value={settings.homepageFinalCta.eyebrowEn} onChange={(value) => updateHomepageFinalCta({ eyebrowEn: value })} />
                <Field label={isAr ? "Eyebrow (عربي)" : "Eyebrow (Arabic)"} value={settings.homepageFinalCta.eyebrowAr} onChange={(value) => updateHomepageFinalCta({ eyebrowAr: value })} />
                <Field label={isAr ? "العنوان (إنجليزي)" : "Title (English)"} value={settings.homepageFinalCta.titleEn} onChange={(value) => updateHomepageFinalCta({ titleEn: value })} />
                <Field label={isAr ? "العنوان (عربي)" : "Title (Arabic)"} value={settings.homepageFinalCta.titleAr} onChange={(value) => updateHomepageFinalCta({ titleAr: value })} />
                <TextAreaField label={isAr ? "الوصف (إنجليزي)" : "Description (English)"} value={settings.homepageFinalCta.descriptionEn} onChange={(value) => updateHomepageFinalCta({ descriptionEn: value })} />
                <TextAreaField label={isAr ? "الوصف (عربي)" : "Description (Arabic)"} value={settings.homepageFinalCta.descriptionAr} onChange={(value) => updateHomepageFinalCta({ descriptionAr: value })} />
                <Field label={isAr ? "نص الزر (إنجليزي)" : "Primary button label (English)"} value={settings.homepageFinalCta.primaryButtonLabelEn} onChange={(value) => updateHomepageFinalCta({ primaryButtonLabelEn: value })} />
                <Field label={isAr ? "نص الزر (عربي)" : "Primary button label (Arabic)"} value={settings.homepageFinalCta.primaryButtonLabelAr} onChange={(value) => updateHomepageFinalCta({ primaryButtonLabelAr: value })} />
                <Field label={isAr ? "رابط الزر" : "Primary button URL"} value={settings.homepageFinalCta.primaryButtonUrl} onChange={(value) => updateHomepageFinalCta({ primaryButtonUrl: value })} />
                <ToggleCard label={isAr ? "فتح الرابط في تبويب جديد" : "Open in new tab"} checked={!!settings.homepageFinalCta.primaryButtonOpenInNewTab} onChange={(value) => updateHomepageFinalCta({ primaryButtonOpenInNewTab: value })} />
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-sm">
                <div className="rounded-[22px] bg-white p-6 text-center shadow-sm ring-1 ring-slate-100">
                  {!settings.homepageFinalCta.enabled ? (
                    <div className="rounded-2xl bg-slate-50 p-5 text-sm font-bold text-slate-500">{isAr ? "القسم مخفي حاليا" : "Section is currently hidden"}</div>
                  ) : (
                    <>
                      <p className="inline-flex rounded-full border border-slate-100 bg-slate-50 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-slate-500">
                        {isAr ? settings.homepageFinalCta.eyebrowAr : settings.homepageFinalCta.eyebrowEn}
                      </p>
                      <h3 className="mt-5 text-3xl font-black leading-tight text-[#17172f]">
                        {isAr ? settings.homepageFinalCta.titleAr : settings.homepageFinalCta.titleEn}
                      </h3>
                      <p className="mx-auto mt-4 max-w-sm text-sm font-semibold leading-6 text-slate-500">
                        {isAr ? settings.homepageFinalCta.descriptionAr : settings.homepageFinalCta.descriptionEn}
                      </p>
                      {settings.homepageFinalCta.primaryButtonEnabled ? (
                        <span className="mt-6 inline-flex rounded-full bg-[hsl(var(--primary))] px-5 py-3 text-xs font-extrabold text-white shadow-lg">
                          {isAr ? settings.homepageFinalCta.primaryButtonLabelAr : settings.homepageFinalCta.primaryButtonLabelEn}
                        </span>
                      ) : null}
                    </>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
            </Tabs>
          </TabsContent>
  )
}
