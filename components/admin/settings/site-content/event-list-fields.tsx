import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { Input } from "@/components/ui/forms/input"
import { Label } from "@/components/ui/forms/label"
import { TabsContent } from "@/components/ui/navigation/tabs"
import { Textarea } from "@/components/ui/forms/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { ImageUrlDropzone } from "@/components/admin/shared/image-url-dropzone"
import { adminT } from "@/lib/i18n/admin-translations"
import type { SiteContentEditor } from "@/components/admin/settings/site-content/use-site-content-editor"
import { ToggleCard, Field, TextAreaField, IconButton } from "@/components/admin/settings/site-content/field-controls"
import type { SiteContentSettings } from "@/components/admin/settings/site-content/settings-model"

export function EventListContentFields({ editor }: { editor: SiteContentEditor }) {
  const {
    isAr,
    language,
    setSettings,
    settings,
    updatePrevious,
    updatePreviousInfo,
    updateUpcoming,
    updateUpcomingInfo,
  } = editor

  return (
<>
<TabsContent value="upcoming" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <ToggleCard label={isAr ? "تمكين قسم الفعاليات القادمة" : "Enable Upcoming Events"} checked={!!settings.upcomingEvents?.enabled} onChange={(v) => updateUpcoming({ enabled: v })} />
                <Field label={isAr ? "العبارة التمهيدية (إنجليزي)" : "Eyebrow (English)"} value={settings.upcomingEvents?.eyebrowEn || ''} onChange={(value) => updateUpcoming({ eyebrowEn: value })} />
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">{isAr ? "العبارة التمهيدية (عربي)" : "Eyebrow (Arabic)"}</Label>
                  <Input value={settings.upcomingEvents?.eyebrowAr || ''} onChange={(e) => updateUpcoming({ eyebrowAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                </div>
                <Field label={isAr ? "العنوان (إنجليزي)" : "Title (English)"} value={settings.upcomingEvents?.titleEn || ''} onChange={(value) => updateUpcoming({ titleEn: value })} />
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">{isAr ? "العنوان (عربي)" : "Title (Arabic)"}</Label>
                  <Input value={settings.upcomingEvents?.titleAr || ''} onChange={(e) => updateUpcoming({ titleAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                </div>
                <TextAreaField label={isAr ? "الوصف (إنجليزي)" : "Description (English)"} value={settings.upcomingEvents?.descriptionEn || ''} onChange={(value) => updateUpcoming({ descriptionEn: value })} />
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">{isAr ? "الوصف (عربي)" : "Description (Arabic)"}</Label>
                  <Textarea value={settings.upcomingEvents?.descriptionAr || ''} onChange={(e) => updateUpcoming({ descriptionAr: e.target.value })} dir="rtl" className="rounded-xl bg-slate-50/50 text-right" />
                </div>
                <Field label={isAr ? "نص إذا كانت القائمة فارغة (إنجليزي)" : "Empty title (English)"} value={settings.upcomingEvents?.emptyTitleEn || ''} onChange={(value) => updateUpcoming({ emptyTitleEn: value })} />
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">{isAr ? "نص إذا كانت القائمة فارغة (عربي)" : "Empty title (Arabic)"}</Label>
                  <Input value={settings.upcomingEvents?.emptyTitleAr || ''} onChange={(e) => updateUpcoming({ emptyTitleAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">{isAr ? "ترتيب العرض" : "Sort Mode"}</Label>
                  <Select value={settings.upcomingEvents?.sortMode || 'default'} onValueChange={(value) => updateUpcoming({ sortMode: value as any })}>
                    <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50 font-extrabold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">{isAr ? "الافتراضي" : "Default"}</SelectItem>
                      <SelectItem value="nearest">{isAr ? "الأقرب" : "Nearest"}</SelectItem>
                      <SelectItem value="latest">{isAr ? "الأحدث" : "Latest"}</SelectItem>
                      <SelectItem value="oldest">{isAr ? "الأقدم" : "Oldest"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Field label={isAr ? "العناصر في الصفحة" : "Items per page"} value={String(settings.upcomingEvents?.itemsPerPage || 24)} onChange={(value) => updateUpcoming({ itemsPerPage: Number(value) })} />
              </div>
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm">
                <h4 className="font-extrabold text-[#17172f]">{isAr ? "القسم المعلوماتي" : "Informational Section"}</h4>
                <div className="grid gap-3 md:grid-cols-2">
                  <ToggleCard label={isAr ? "تمكين القسم المعلوماتي" : "Enable informational section"} checked={!!settings.upcomingEvents?.informationSection?.enabled} onChange={(v) => updateUpcomingInfo({ enabled: v })} />
                  <Field label={isAr ? "العبارة التمهيدية (إنجليزي)" : "Badge / Eyebrow (English)"} value={settings.upcomingEvents?.informationSection?.badgeEn || ''} onChange={(v) => updateUpcomingInfo({ badgeEn: v })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "العبارة التمهيدية (عربي)" : "Badge / Eyebrow (Arabic)"}</Label>
                    <Input value={settings.upcomingEvents?.informationSection?.badgeAr || ''} onChange={(e) => updateUpcomingInfo({ badgeAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <Field label={isAr ? "العنوان (إنجليزي)" : "Heading (English)"} value={settings.upcomingEvents?.informationSection?.titleEn || ''} onChange={(v) => updateUpcomingInfo({ titleEn: v })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "العنوان (عربي)" : "Heading (Arabic)"}</Label>
                    <Input value={settings.upcomingEvents?.informationSection?.titleAr || ''} onChange={(e) => updateUpcomingInfo({ titleAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <TextAreaField label={isAr ? "الوصف (إنجليزي)" : "Description (English)"} value={settings.upcomingEvents?.informationSection?.descriptionEn || ''} onChange={(v) => updateUpcomingInfo({ descriptionEn: v })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "الوصف (عربي)" : "Description (Arabic)"}</Label>
                    <Textarea value={settings.upcomingEvents?.informationSection?.descriptionAr || ''} onChange={(e) => updateUpcomingInfo({ descriptionAr: e.target.value })} dir="rtl" className="rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <ImageUrlDropzone label={isAr ? "صورة القسم" : "Section image"} value={settings.upcomingEvents?.informationSection?.imageUrl || ''} onChange={(v) => updateUpcomingInfo({ imageUrl: v })} />
                  <Field label={isAr ? "Alt نص (إنجليزي)" : "Image alt (English)"} value={settings.upcomingEvents?.informationSection?.imageAltEn || ''} onChange={(v) => updateUpcomingInfo({ imageAltEn: v })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "Alt نص (عربي)" : "Image alt (Arabic)"}</Label>
                    <Input value={settings.upcomingEvents?.informationSection?.imageAltAr || ''} onChange={(e) => updateUpcomingInfo({ imageAltAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">{isAr ? "موضع الصورة" : "Image position"}</Label>
                    <Select value={settings.upcomingEvents?.informationSection?.imagePosition || 'left'} onValueChange={(value) => updateUpcomingInfo({ imagePosition: value as any })}>
                      <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50 font-extrabold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">{isAr ? "يسار" : "Left"}</SelectItem>
                        <SelectItem value="right">{isAr ? "يمين" : "Right"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-4">
                  <h5 className="font-extrabold">{isAr ? "النقاط" : "Bullet items"}</h5>
                  <div className="space-y-3 mt-3">
                    {(settings.upcomingEvents?.informationSection?.bullets || []).map((b, i) => (
                      <div key={b.id} className="grid gap-2 md:grid-cols-[1fr_auto] items-start">
                        <div className="grid gap-2">
                          <Field label={isAr ? `النقطة (إنجليزي) #${i+1}` : `Bullet (English) #${i+1}`} value={b.textEn} onChange={(v) => setSettings(s => ({ ...s, upcomingEvents: { ...(s.upcomingEvents||{}), informationSection: { ...(s.upcomingEvents?.informationSection||{}), bullets: (s.upcomingEvents?.informationSection?.bullets||[]).map(x => x.id === b.id ? { ...x, textEn: v } : x) } } } as SiteContentSettings))} />
                          <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-500">{isAr ? `النقطة (عربي) #${i+1}` : `Bullet (Arabic) #${i+1}`}</Label>
                            <Input value={b.textAr} onChange={(e) => setSettings(s => ({ ...s, upcomingEvents: { ...(s.upcomingEvents||{}), informationSection: { ...(s.upcomingEvents?.informationSection||{}), bullets: (s.upcomingEvents?.informationSection?.bullets||[]).map(x => x.id === b.id ? { ...x, textAr: e.target.value } : x) } } } as SiteContentSettings))} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="flex gap-1">
                            <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} onClick={() => setSettings(s => {
                              const arr = (s.upcomingEvents?.informationSection?.bullets || []).slice();
                              const idx = arr.findIndex(x => x.id === b.id);
                              if (idx <= 0) return s;
                              const [it] = arr.splice(idx,1);
                              arr.splice(idx-1,0,it);
                              return { ...s, upcomingEvents: { ...(s.upcomingEvents||{}), informationSection: { ...(s.upcomingEvents?.informationSection||{}), bullets: arr } } } as SiteContentSettings;
                            })} icon={ArrowUp} />
                            <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} onClick={() => setSettings(s => {
                              const arr = (s.upcomingEvents?.informationSection?.bullets || []).slice();
                              const idx = arr.findIndex(x => x.id === b.id);
                              if (idx < 0 || idx === arr.length-1) return s;
                              const [it] = arr.splice(idx,1);
                              arr.splice(idx+1,0,it);
                              return { ...s, upcomingEvents: { ...(s.upcomingEvents||{}), informationSection: { ...(s.upcomingEvents?.informationSection||{}), bullets: arr } } } as SiteContentSettings;
                            })} icon={ArrowDown} />
                          </div>
                          <IconButton label={adminT(language, "common.delete")} onClick={() => setSettings(s => ({ ...s, upcomingEvents: { ...(s.upcomingEvents||{}), informationSection: { ...(s.upcomingEvents?.informationSection||{}), bullets: (s.upcomingEvents?.informationSection?.bullets||[]).filter(x => x.id !== b.id) } } } as SiteContentSettings))} icon={Trash2} tone="danger" />
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" onClick={() => setSettings(s => ({ ...s, upcomingEvents: { ...(s.upcomingEvents||{}), informationSection: { ...(s.upcomingEvents?.informationSection||{}), bullets: [...(s.upcomingEvents?.informationSection?.bullets||[]), { id: `b-${Date.now()}`, textEn: 'New bullet', textAr: 'نقطة جديدة' }] } } } as SiteContentSettings))} className="h-11 rounded-2xl font-extrabold w-full">
                      <Plus className="h-4 w-4" />
                      {isAr ? 'إضافة نقطة' : 'Add bullet'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
<TabsContent value="previous" className="mt-0">
            <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4">
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                <ToggleCard label={isAr ? "تمكين قسم الفعاليات السابقة" : "Enable Previous Events"} checked={!!settings.previousEvents?.enabled} onChange={(v) => updatePrevious({ enabled: v })} />
                <Field label={isAr ? "العبارة التمهيدية (إنجليزي)" : "Eyebrow (English)"} value={settings.previousEvents?.eyebrowEn || ''} onChange={(value) => updatePrevious({ eyebrowEn: value })} />
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">{isAr ? "العبارة التمهيدية (عربي)" : "Eyebrow (Arabic)"}</Label>
                  <Input value={settings.previousEvents?.eyebrowAr || ''} onChange={(e) => updatePrevious({ eyebrowAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                </div>
                <Field label={isAr ? "العنوان (إنجليزي)" : "Title (English)"} value={settings.previousEvents?.titleEn || ''} onChange={(value) => updatePrevious({ titleEn: value })} />
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">{isAr ? "العنوان (عربي)" : "Title (Arabic)"}</Label>
                  <Input value={settings.previousEvents?.titleAr || ''} onChange={(e) => updatePrevious({ titleAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                </div>
                <TextAreaField label={isAr ? "الوصف (إنجليزي)" : "Description (English)"} value={settings.previousEvents?.descriptionEn || ''} onChange={(value) => updatePrevious({ descriptionEn: value })} />
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">{isAr ? "الوصف (عربي)" : "Description (Arabic)"}</Label>
                  <Textarea value={settings.previousEvents?.descriptionAr || ''} onChange={(e) => updatePrevious({ descriptionAr: e.target.value })} dir="rtl" className="rounded-xl bg-slate-50/50 text-right" />
                </div>
                <Field label={isAr ? "نص إذا كانت القائمة فارغة (إنجليزي)" : "Empty title (English)"} value={settings.previousEvents?.emptyTitleEn || ''} onChange={(value) => updatePrevious({ emptyTitleEn: value })} />
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">{isAr ? "نص إذا كانت القائمة فارغة (عربي)" : "Empty title (Arabic)"}</Label>
                  <Input value={settings.previousEvents?.emptyTitleAr || ''} onChange={(e) => updatePrevious({ emptyTitleAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">{isAr ? "ترتيب العرض" : "Sort Mode"}</Label>
                  <Select value={settings.previousEvents?.sortMode || 'nearest'} onValueChange={(value) => updatePrevious({ sortMode: value as any })}>
                    <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50 font-extrabold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">{isAr ? "الافتراضي" : "Default"}</SelectItem>
                      <SelectItem value="nearest">{isAr ? "الأقرب" : "Nearest"}</SelectItem>
                      <SelectItem value="latest">{isAr ? "الأحدث" : "Latest"}</SelectItem>
                      <SelectItem value="oldest">{isAr ? "الأقدم" : "Oldest"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Field label={isAr ? "العناصر في الصفحة" : "Items per page"} value={String(settings.previousEvents?.itemsPerPage || 24)} onChange={(value) => updatePrevious({ itemsPerPage: Number(value) })} />
              </div>
              <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm mt-4">
                <h4 className="font-extrabold text-[#17172f]">{isAr ? "القسم المعلوماتي" : "Informational Section"}</h4>
                <div className="grid gap-3 md:grid-cols-2">
                  <ToggleCard label={isAr ? "تمكين القسم المعلوماتي" : "Enable informational section"} checked={!!settings.previousEvents?.informationSection?.enabled} onChange={(v) => updatePreviousInfo({ enabled: v })} />
                  <Field label={isAr ? "العبارة التمهيدية (إنجليزي)" : "Badge / Eyebrow (English)"} value={settings.previousEvents?.informationSection?.badgeEn || ''} onChange={(v) => updatePreviousInfo({ badgeEn: v })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "العبارة التمهيدية (عربي)" : "Badge / Eyebrow (Arabic)"}</Label>
                    <Input value={settings.previousEvents?.informationSection?.badgeAr || ''} onChange={(e) => updatePreviousInfo({ badgeAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <Field label={isAr ? "العنوان (إنجليزي)" : "Heading (English)"} value={settings.previousEvents?.informationSection?.titleEn || ''} onChange={(v) => updatePreviousInfo({ titleEn: v })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "العنوان (عربي)" : "Heading (Arabic)"}</Label>
                    <Input value={settings.previousEvents?.informationSection?.titleAr || ''} onChange={(e) => updatePreviousInfo({ titleAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <TextAreaField label={isAr ? "الوصف (إنجليزي)" : "Description (English)"} value={settings.previousEvents?.informationSection?.descriptionEn || ''} onChange={(v) => updatePreviousInfo({ descriptionEn: v })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "الوصف (عربي)" : "Description (Arabic)"}</Label>
                    <Textarea value={settings.previousEvents?.informationSection?.descriptionAr || ''} onChange={(e) => updatePreviousInfo({ descriptionAr: e.target.value })} dir="rtl" className="rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <ImageUrlDropzone label={isAr ? "صورة القسم" : "Section image"} value={settings.previousEvents?.informationSection?.imageUrl || ''} onChange={(v) => updatePreviousInfo({ imageUrl: v })} />
                  <Field label={isAr ? "Alt نص (إنجليزي)" : "Image alt (English)"} value={settings.previousEvents?.informationSection?.imageAltEn || ''} onChange={(v) => updatePreviousInfo({ imageAltEn: v })} />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500">{isAr ? "Alt نص (عربي)" : "Image alt (Arabic)"}</Label>
                    <Input value={settings.previousEvents?.informationSection?.imageAltAr || ''} onChange={(e) => updatePreviousInfo({ imageAltAr: e.target.value })} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">{isAr ? "موضع الصورة" : "Image position"}</Label>
                    <Select value={settings.previousEvents?.informationSection?.imagePosition || 'right'} onValueChange={(value) => updatePreviousInfo({ imagePosition: value as any })}>
                      <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50 font-extrabold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">{isAr ? "يسار" : "Left"}</SelectItem>
                        <SelectItem value="right">{isAr ? "يمين" : "Right"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-4">
                  <h5 className="font-extrabold">{isAr ? "النقاط" : "Bullet items"}</h5>
                  <div className="space-y-3 mt-3">
                    {(settings.previousEvents?.informationSection?.bullets || []).map((b, i) => (
                      <div key={b.id} className="grid gap-2 md:grid-cols-[1fr_auto] items-start">
                        <div className="grid gap-2">
                          <Field label={isAr ? `النقطة (إنجليزي) #${i+1}` : `Bullet (English) #${i+1}`} value={b.textEn} onChange={(v) => setSettings(s => ({ ...s, previousEvents: { ...(s.previousEvents||{}), informationSection: { ...(s.previousEvents?.informationSection||{}), bullets: (s.previousEvents?.informationSection?.bullets||[]).map(x => x.id === b.id ? { ...x, textEn: v } : x) } } } as SiteContentSettings))} />
                          <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-500">{isAr ? `النقطة (عربي) #${i+1}` : `Bullet (Arabic) #${i+1}`}</Label>
                            <Input value={b.textAr} onChange={(e) => setSettings(s => ({ ...s, previousEvents: { ...(s.previousEvents||{}), informationSection: { ...(s.previousEvents?.informationSection||{}), bullets: (s.previousEvents?.informationSection?.bullets||[]).map(x => x.id === b.id ? { ...x, textAr: e.target.value } : x) } } } as SiteContentSettings))} dir="rtl" className="h-11 rounded-xl bg-slate-50/50 text-right" />
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="flex gap-1">
                            <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} onClick={() => setSettings(s => {
                              const arr = (s.previousEvents?.informationSection?.bullets || []).slice();
                              const idx = arr.findIndex(x => x.id === b.id);
                              if (idx <= 0) return s;
                              const [it] = arr.splice(idx,1);
                              arr.splice(idx-1,0,it);
                              return { ...s, previousEvents: { ...(s.previousEvents||{}), informationSection: { ...(s.previousEvents?.informationSection||{}), bullets: arr } } } as SiteContentSettings;
                            })} icon={ArrowUp} />
                            <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} onClick={() => setSettings(s => {
                              const arr = (s.previousEvents?.informationSection?.bullets || []).slice();
                              const idx = arr.findIndex(x => x.id === b.id);
                              if (idx < 0 || idx === arr.length-1) return s;
                              const [it] = arr.splice(idx,1);
                              arr.splice(idx+1,0,it);
                              return { ...s, previousEvents: { ...(s.previousEvents||{}), informationSection: { ...(s.previousEvents?.informationSection||{}), bullets: arr } } } as SiteContentSettings;
                            })} icon={ArrowDown} />
                          </div>
                          <IconButton label={adminT(language, "common.delete")} onClick={() => setSettings(s => ({ ...s, previousEvents: { ...(s.previousEvents||{}), informationSection: { ...(s.previousEvents?.informationSection||{}), bullets: (s.previousEvents?.informationSection?.bullets||[]).filter(x => x.id !== b.id) } } } as SiteContentSettings))} icon={Trash2} tone="danger" />
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" onClick={() => setSettings(s => ({ ...s, previousEvents: { ...(s.previousEvents||{}), informationSection: { ...(s.previousEvents?.informationSection||{}), bullets: [...(s.previousEvents?.informationSection?.bullets||[]), { id: `p-${Date.now()}`, textEn: 'New bullet', textAr: 'نقطة جديدة' }] } } } as SiteContentSettings))} className="h-11 rounded-2xl font-extrabold w-full">
                      <Plus className="h-4 w-4" />
                      {isAr ? 'إضافة نقطة' : 'Add bullet'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
</>
  )
}
