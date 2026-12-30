import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { Label } from "@/components/ui/forms/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/navigation/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/forms/select"
import { ImageUrlDropzone } from "@/components/admin/shared/image-url-dropzone"
import { apiAssetUrl } from "@/lib/platform-api"
import type { AboutCapabilityCard, AboutPageSettings } from "@/contracts/platform-settings"
import { adminT } from "@/lib/i18n/admin-translations"
import type { SiteContentEditor } from "@/components/admin/settings/site-content/use-site-content-editor"
import type { AboutSectionTab } from "@/components/admin/settings/site-content/settings-model"
import { aboutSectionTabs } from "@/components/admin/settings/site-content/settings-model"
import { ToggleCard, Field, TextAreaField, IconButton } from "@/components/admin/settings/site-content/field-controls"

export function AboutContentFields({ editor }: { editor: SiteContentEditor }) {
  const {
    aboutSectionTab,
    isAr,
    language,
    setAboutSectionTab,
    settings,
    updateAboutCapabilityCards,
    updateAboutEcosystem,
    updateAboutHero,
    updateAboutImages,
    updateAboutOverview,
    updateAboutPrinciples,
    updateAboutTeam,
    updateAboutTeamMembers,
    updateAboutValuePoints,
    updateAboutVision,
  } = editor

  return (
<TabsContent value="about" className="mt-0">
            <Tabs value={aboutSectionTab} onValueChange={(value) => setAboutSectionTab(value as AboutSectionTab)} className="space-y-4">
              <div className="settings-tabs-scroll w-full overflow-x-auto pb-2">
                <TabsList className="inline-flex h-auto min-w-max flex-wrap items-center justify-start rounded-2xl bg-white p-1 shadow-[0_10px_26px_rgba(15,23,42,0.06)]">
                  {aboutSectionTabs.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="rounded-xl px-4 py-2 text-xs font-extrabold data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-white">
                      {isAr ? tab.labelAr : tab.labelEn}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <TabsContent value="hero" className="mt-0">
                <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
                  <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                    <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "هيرو صفحة About" : "About Hero"}</h3>
                    <ToggleCard label={isAr ? "إظهار القسم" : "Enable section"} checked={!!settings.aboutPage.hero.enabled} onChange={(value) => updateAboutHero({ enabled: value })} />
                    <Field label="Eyebrow EN" value={settings.aboutPage.hero.eyebrowEn} onChange={(value) => updateAboutHero({ eyebrowEn: value })} />
                    <Field label="Eyebrow AR" value={settings.aboutPage.hero.eyebrowAr} onChange={(value) => updateAboutHero({ eyebrowAr: value })} dir="rtl" />
                    <Field label="Title EN" value={settings.aboutPage.hero.titleEn} onChange={(value) => updateAboutHero({ titleEn: value })} />
                    <Field label="Title AR" value={settings.aboutPage.hero.titleAr} onChange={(value) => updateAboutHero({ titleAr: value })} dir="rtl" />
                    <TextAreaField label="Description EN" value={settings.aboutPage.hero.descriptionEn} onChange={(value) => updateAboutHero({ descriptionEn: value })} />
                    <TextAreaField label="Description AR" value={settings.aboutPage.hero.descriptionAr} onChange={(value) => updateAboutHero({ descriptionAr: value })} dir="rtl" />
                    <TextAreaField label="Supporting text EN" value={settings.aboutPage.hero.supportingTextEn} onChange={(value) => updateAboutHero({ supportingTextEn: value })} />
                    <TextAreaField label="Supporting text AR" value={settings.aboutPage.hero.supportingTextAr} onChange={(value) => updateAboutHero({ supportingTextAr: value })} dir="rtl" />
                    <ImageUrlDropzone label={isAr ? "صورة الهيرو" : "Hero image"} value={settings.aboutPage.hero.imageUrl} onChange={(value) => updateAboutHero({ imageUrl: value })} className="md:col-span-2" previewClassName="bg-slate-50" />
                    <Field label="Image alt EN" value={settings.aboutPage.hero.imageAltEn} onChange={(value) => updateAboutHero({ imageAltEn: value })} />
                    <Field label="Image alt AR" value={settings.aboutPage.hero.imageAltAr} onChange={(value) => updateAboutHero({ imageAltAr: value })} dir="rtl" />
                    <Field label="Breadcrumb EN" value={settings.aboutPage.hero.breadcrumbEn} onChange={(value) => updateAboutHero({ breadcrumbEn: value })} />
                    <Field label="Breadcrumb AR" value={settings.aboutPage.hero.breadcrumbAr} onChange={(value) => updateAboutHero({ breadcrumbAr: value })} dir="rtl" />
                  </div>
                  <AboutPreviewCard settings={settings.aboutPage} section="hero" isAr={isAr} />
                </div>
              </TabsContent>

              <TabsContent value="overview" className="mt-0">
                <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
                  <div className="space-y-5">
                    <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                      <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "نظرة على المنصة" : "Platform Overview"}</h3>
                      <ToggleCard label={isAr ? "إظهار القسم" : "Enable section"} checked={!!settings.aboutPage.overview.enabled} onChange={(value) => updateAboutOverview({ enabled: value })} />
                      <Field label="Eyebrow EN" value={settings.aboutPage.overview.eyebrowEn} onChange={(value) => updateAboutOverview({ eyebrowEn: value })} />
                      <Field label="Eyebrow AR" value={settings.aboutPage.overview.eyebrowAr} onChange={(value) => updateAboutOverview({ eyebrowAr: value })} dir="rtl" />
                      <Field label="Heading EN" value={settings.aboutPage.overview.headingEn} onChange={(value) => updateAboutOverview({ headingEn: value })} />
                      <Field label="Heading AR" value={settings.aboutPage.overview.headingAr} onChange={(value) => updateAboutOverview({ headingAr: value })} dir="rtl" />
                      <TextAreaField label="Description EN" value={settings.aboutPage.overview.descriptionEn} onChange={(value) => updateAboutOverview({ descriptionEn: value })} />
                      <TextAreaField label="Description AR" value={settings.aboutPage.overview.descriptionAr} onChange={(value) => updateAboutOverview({ descriptionAr: value })} dir="rtl" />
                      <ToggleCard label={isAr ? "إظهار CTA" : "Enable CTA"} checked={!!settings.aboutPage.overview.ctaEnabled} onChange={(value) => updateAboutOverview({ ctaEnabled: value })} />
                      <Field label="CTA label EN" value={settings.aboutPage.overview.ctaLabelEn} onChange={(value) => updateAboutOverview({ ctaLabelEn: value })} />
                      <Field label="CTA label AR" value={settings.aboutPage.overview.ctaLabelAr} onChange={(value) => updateAboutOverview({ ctaLabelAr: value })} dir="rtl" />
                      <Field label="CTA URL" value={settings.aboutPage.overview.ctaUrl} onChange={(value) => updateAboutOverview({ ctaUrl: value })} />
                    </div>

                    <div className="grid gap-3 rounded-[22px] bg-white p-4 shadow-sm">
                      <h3 className="text-lg font-black text-[#17172f]">{isAr ? "نقاط القيمة" : "Value points"}</h3>
                      {settings.aboutPage.overview.valuePoints.slice(0, 3).map((point, index) => (
                        <div key={point.id} className="grid gap-3 rounded-[20px] border border-slate-100 p-4 md:grid-cols-2">
                          <Field label={`Point ${index + 1} EN`} value={point.textEn} onChange={(value) => updateAboutValuePoints(settings.aboutPage.overview.valuePoints.map((item) => item.id === point.id ? { ...item, textEn: value } : item))} />
                          <Field label={`Point ${index + 1} AR`} value={point.textAr} onChange={(value) => updateAboutValuePoints(settings.aboutPage.overview.valuePoints.map((item) => item.id === point.id ? { ...item, textAr: value } : item))} dir="rtl" />
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-3 rounded-[22px] bg-white p-4 shadow-sm">
                      <h3 className="text-lg font-black text-[#17172f]">{isAr ? "صور الكولاج" : "Collage images"}</h3>
                      {settings.aboutPage.overview.images.slice(0, 3).map((image, index) => (
                        <div key={image.id} className="grid gap-3 rounded-[20px] border border-slate-100 p-4 md:grid-cols-2">
                          <ImageUrlDropzone label={`${isAr ? "صورة" : "Image"} ${index + 1}`} value={image.imageUrl} onChange={(value) => updateAboutImages(settings.aboutPage.overview.images.map((item) => item.id === image.id ? { ...item, imageUrl: value } : item))} />
                          <div className="grid gap-3">
                            <Field label="Alt EN" value={image.altEn} onChange={(value) => updateAboutImages(settings.aboutPage.overview.images.map((item) => item.id === image.id ? { ...item, altEn: value } : item))} />
                            <Field label="Alt AR" value={image.altAr} onChange={(value) => updateAboutImages(settings.aboutPage.overview.images.map((item) => item.id === image.id ? { ...item, altAr: value } : item))} dir="rtl" />
                            <Button variant="outline" onClick={() => updateAboutImages(settings.aboutPage.overview.images.map((item) => item.id === image.id ? { ...item, imageUrl: "" } : item))} className="h-10 rounded-2xl font-extrabold text-red-600">
                              <Trash2 className="h-4 w-4" />
                              {isAr ? "إزالة الصورة" : "Remove image"}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <AboutPreviewCard settings={settings.aboutPage} section="overview" isAr={isAr} />
                </div>
              </TabsContent>

              <TabsContent value="ecosystem" className="mt-0">
                <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
                  <div className="space-y-5">
                    <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                      <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "منظومة الفعاليات" : "Event Ecosystem"}</h3>
                      <ToggleCard label={isAr ? "إظهار القسم" : "Enable section"} checked={!!settings.aboutPage.ecosystem.enabled} onChange={(value) => updateAboutEcosystem({ enabled: value })} />
                      <Field label="Eyebrow EN" value={settings.aboutPage.ecosystem.eyebrowEn} onChange={(value) => updateAboutEcosystem({ eyebrowEn: value })} />
                      <Field label="Eyebrow AR" value={settings.aboutPage.ecosystem.eyebrowAr} onChange={(value) => updateAboutEcosystem({ eyebrowAr: value })} dir="rtl" />
                      <Field label="Heading EN" value={settings.aboutPage.ecosystem.headingEn} onChange={(value) => updateAboutEcosystem({ headingEn: value })} />
                      <Field label="Heading AR" value={settings.aboutPage.ecosystem.headingAr} onChange={(value) => updateAboutEcosystem({ headingAr: value })} dir="rtl" />
                      <TextAreaField label="Description EN" value={settings.aboutPage.ecosystem.descriptionEn} onChange={(value) => updateAboutEcosystem({ descriptionEn: value })} />
                      <TextAreaField label="Description AR" value={settings.aboutPage.ecosystem.descriptionAr} onChange={(value) => updateAboutEcosystem({ descriptionAr: value })} dir="rtl" />
                    </div>

                    <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-lg font-black text-[#17172f]">{isAr ? "كروت القدرات" : "Capability cards"}</h3>
                        <Button variant="outline" onClick={() => updateAboutCapabilityCards([...settings.aboutPage.ecosystem.cards, { id: `about-card-${Date.now()}`, enabled: true, icon: "calendar", titleEn: "New Capability", titleAr: "قدرة جديدة", descriptionEn: "", descriptionAr: "" }])} disabled={settings.aboutPage.ecosystem.cards.length >= 6} className="h-10 rounded-2xl font-extrabold">
                          <Plus className="h-4 w-4" />
                          {isAr ? "إضافة كارت" : "Add card"}
                        </Button>
                      </div>
                      {settings.aboutPage.ecosystem.cards.map((card, index) => (
                        <div key={card.id} className="grid gap-3 rounded-[20px] border border-slate-100 p-4 md:grid-cols-2">
                          <div className="md:col-span-2 flex items-center justify-between gap-3">
                            <ToggleCard label={isAr ? "ظاهر" : "Visible"} checked={card.enabled} onChange={(value) => updateAboutCapabilityCards(settings.aboutPage.ecosystem.cards.map((item) => item.id === card.id ? { ...item, enabled: value } : item))} />
                            <div className="flex gap-1">
                              <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} icon={ArrowUp} disabled={index === 0} onClick={() => {
                                const cards = [...settings.aboutPage.ecosystem.cards]
                                const [item] = cards.splice(index, 1)
                                cards.splice(index - 1, 0, item)
                                updateAboutCapabilityCards(cards)
                              }} />
                              <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} icon={ArrowDown} disabled={index === settings.aboutPage.ecosystem.cards.length - 1} onClick={() => {
                                const cards = [...settings.aboutPage.ecosystem.cards]
                                const [item] = cards.splice(index, 1)
                                cards.splice(index + 1, 0, item)
                                updateAboutCapabilityCards(cards)
                              }} />
                              <IconButton label={adminT(language, "common.delete")} icon={Trash2} tone="danger" onClick={() => updateAboutCapabilityCards(settings.aboutPage.ecosystem.cards.filter((item) => item.id !== card.id))} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs font-bold text-slate-500">Icon</Label>
                            <Select value={card.icon} onValueChange={(value) => updateAboutCapabilityCards(settings.aboutPage.ecosystem.cards.map((item) => item.id === card.id ? { ...item, icon: value as AboutCapabilityCard["icon"] } : item))}>
                              <SelectTrigger className="h-11 rounded-xl bg-slate-50/50"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="calendar">Calendar</SelectItem>
                                <SelectItem value="ticket">Ticket</SelectItem>
                                <SelectItem value="qrCode">QR Code</SelectItem>
                                <SelectItem value="mail">Mail</SelectItem>
                                <SelectItem value="barChart">Reports</SelectItem>
                                <SelectItem value="users">Users</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <Field label="Title EN" value={card.titleEn} onChange={(value) => updateAboutCapabilityCards(settings.aboutPage.ecosystem.cards.map((item) => item.id === card.id ? { ...item, titleEn: value } : item))} />
                          <Field label="Title AR" value={card.titleAr} onChange={(value) => updateAboutCapabilityCards(settings.aboutPage.ecosystem.cards.map((item) => item.id === card.id ? { ...item, titleAr: value } : item))} dir="rtl" />
                          <TextAreaField label="Description EN" value={card.descriptionEn} onChange={(value) => updateAboutCapabilityCards(settings.aboutPage.ecosystem.cards.map((item) => item.id === card.id ? { ...item, descriptionEn: value } : item))} />
                          <TextAreaField label="Description AR" value={card.descriptionAr} onChange={(value) => updateAboutCapabilityCards(settings.aboutPage.ecosystem.cards.map((item) => item.id === card.id ? { ...item, descriptionAr: value } : item))} dir="rtl" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <AboutPreviewCard settings={settings.aboutPage} section="ecosystem" isAr={isAr} />
                </div>
              </TabsContent>

              <TabsContent value="team" className="mt-0">
                <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
                  <div className="space-y-5">
                    <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                      <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "قسم الفريق" : "Team Section"}</h3>
                      <ToggleCard label={isAr ? "إظهار القسم" : "Enable section"} checked={!!settings.aboutPage.team.enabled} onChange={(value) => updateAboutTeam({ enabled: value })} />
                      <Field label="Eyebrow EN" value={settings.aboutPage.team.eyebrowEn} onChange={(value) => updateAboutTeam({ eyebrowEn: value })} />
                      <Field label="Eyebrow AR" value={settings.aboutPage.team.eyebrowAr} onChange={(value) => updateAboutTeam({ eyebrowAr: value })} dir="rtl" />
                      <Field label="Heading EN" value={settings.aboutPage.team.headingEn} onChange={(value) => updateAboutTeam({ headingEn: value })} />
                      <Field label="Heading AR" value={settings.aboutPage.team.headingAr} onChange={(value) => updateAboutTeam({ headingAr: value })} dir="rtl" />
                      <TextAreaField label="Description EN" value={settings.aboutPage.team.descriptionEn} onChange={(value) => updateAboutTeam({ descriptionEn: value })} />
                      <TextAreaField label="Description AR" value={settings.aboutPage.team.descriptionAr} onChange={(value) => updateAboutTeam({ descriptionAr: value })} dir="rtl" />
                    </div>

                    <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-black text-[#17172f]">{isAr ? "أعضاء الفريق" : "Team members"}</h3>
                          <p className="mt-1 text-xs font-bold text-slate-400">{isAr ? "لن يظهر القسم في الموقع إلا بعد إضافة أعضاء حقيقيين وتفعيله." : "The public section stays hidden until real enabled members are added."}</p>
                        </div>
                        <Button variant="outline" onClick={() => updateAboutTeamMembers([...settings.aboutPage.team.members, { id: `about-team-${Date.now()}`, enabled: true, imageUrl: "", imageAltEn: "", imageAltAr: "", nameEn: "", nameAr: "", jobTitleEn: "", jobTitleAr: "", bioEn: "", bioAr: "", linkedinUrl: "", email: "" }])} disabled={settings.aboutPage.team.members.length >= 12} className="h-10 rounded-2xl font-extrabold">
                          <Plus className="h-4 w-4" />
                          {isAr ? "إضافة عضو" : "Add member"}
                        </Button>
                      </div>
                      {settings.aboutPage.team.members.length === 0 ? (
                        <div className="rounded-[20px] border border-dashed border-slate-200 bg-slate-50 p-6 text-sm font-bold text-slate-400">
                          {isAr ? "لا يوجد أعضاء فريق مضافين حاليا." : "No team members have been added yet."}
                        </div>
                      ) : null}
                      {settings.aboutPage.team.members.map((member, index) => (
                        <div key={member.id} className="grid gap-3 rounded-[20px] border border-slate-100 p-4 md:grid-cols-2">
                          <div className="md:col-span-2 flex items-center justify-between gap-3">
                            <ToggleCard label={isAr ? "ظاهر" : "Visible"} checked={member.enabled} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, enabled: value } : item))} />
                            <div className="flex gap-1">
                              <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} icon={ArrowUp} disabled={index === 0} onClick={() => {
                                const members = [...settings.aboutPage.team.members]
                                const [item] = members.splice(index, 1)
                                members.splice(index - 1, 0, item)
                                updateAboutTeamMembers(members)
                              }} />
                              <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} icon={ArrowDown} disabled={index === settings.aboutPage.team.members.length - 1} onClick={() => {
                                const members = [...settings.aboutPage.team.members]
                                const [item] = members.splice(index, 1)
                                members.splice(index + 1, 0, item)
                                updateAboutTeamMembers(members)
                              }} />
                              <IconButton label={adminT(language, "common.delete")} icon={Trash2} tone="danger" onClick={() => updateAboutTeamMembers(settings.aboutPage.team.members.filter((item) => item.id !== member.id))} />
                            </div>
                          </div>
                          <ImageUrlDropzone label={isAr ? "صورة العضو" : "Profile image"} value={member.imageUrl} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, imageUrl: value } : item))} className="md:col-span-2" previewClassName="bg-slate-50" />
                          <Field label="Name EN" value={member.nameEn} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, nameEn: value } : item))} />
                          <Field label="Name AR" value={member.nameAr} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, nameAr: value } : item))} dir="rtl" />
                          <Field label="Job title EN" value={member.jobTitleEn} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, jobTitleEn: value } : item))} />
                          <Field label="Job title AR" value={member.jobTitleAr} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, jobTitleAr: value } : item))} dir="rtl" />
                          <TextAreaField label="Short bio EN" value={member.bioEn} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, bioEn: value } : item))} />
                          <TextAreaField label="Short bio AR" value={member.bioAr} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, bioAr: value } : item))} dir="rtl" />
                          <Field label="Image alt EN" value={member.imageAltEn} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, imageAltEn: value } : item))} />
                          <Field label="Image alt AR" value={member.imageAltAr} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, imageAltAr: value } : item))} dir="rtl" />
                          <Field label="LinkedIn URL" value={member.linkedinUrl} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, linkedinUrl: value } : item))} />
                          <Field label="Email" value={member.email} onChange={(value) => updateAboutTeamMembers(settings.aboutPage.team.members.map((item) => item.id === member.id ? { ...item, email: value } : item))} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <AboutPreviewCard settings={settings.aboutPage} section="team" isAr={isAr} />
                </div>
              </TabsContent>

              <TabsContent value="vision" className="mt-0">
                <div className="grid gap-5 rounded-[24px] bg-slate-50 p-4 xl:grid-cols-[1fr_380px]">
                  <div className="space-y-5">
                    <div className="grid gap-4 rounded-[22px] bg-white p-4 shadow-sm md:grid-cols-2">
                      <h3 className="md:col-span-2 text-lg font-black text-[#17172f]">{isAr ? "الرؤية والمبادئ" : "Vision & Principles"}</h3>
                      <ToggleCard label={isAr ? "إظهار القسم" : "Enable section"} checked={!!settings.aboutPage.vision.enabled} onChange={(value) => updateAboutVision({ enabled: value })} />
                      <Field label="Eyebrow EN" value={settings.aboutPage.vision.eyebrowEn} onChange={(value) => updateAboutVision({ eyebrowEn: value })} />
                      <Field label="Eyebrow AR" value={settings.aboutPage.vision.eyebrowAr} onChange={(value) => updateAboutVision({ eyebrowAr: value })} dir="rtl" />
                      <Field label="Heading EN" value={settings.aboutPage.vision.headingEn} onChange={(value) => updateAboutVision({ headingEn: value })} />
                      <Field label="Heading AR" value={settings.aboutPage.vision.headingAr} onChange={(value) => updateAboutVision({ headingAr: value })} dir="rtl" />
                      <TextAreaField label="Description EN" value={settings.aboutPage.vision.descriptionEn} onChange={(value) => updateAboutVision({ descriptionEn: value })} />
                      <TextAreaField label="Description AR" value={settings.aboutPage.vision.descriptionAr} onChange={(value) => updateAboutVision({ descriptionAr: value })} dir="rtl" />
                      <ImageUrlDropzone label={isAr ? "صورة الرؤية" : "Vision image"} value={settings.aboutPage.vision.imageUrl} onChange={(value) => updateAboutVision({ imageUrl: value })} className="md:col-span-2" previewClassName="bg-slate-50" />
                      <Field label="Image alt EN" value={settings.aboutPage.vision.imageAltEn} onChange={(value) => updateAboutVision({ imageAltEn: value })} />
                      <Field label="Image alt AR" value={settings.aboutPage.vision.imageAltAr} onChange={(value) => updateAboutVision({ imageAltAr: value })} dir="rtl" />
                      <ToggleCard label={isAr ? "إظهار CTA" : "Enable CTA"} checked={!!settings.aboutPage.vision.ctaEnabled} onChange={(value) => updateAboutVision({ ctaEnabled: value })} />
                      <Field label="CTA label EN" value={settings.aboutPage.vision.ctaLabelEn} onChange={(value) => updateAboutVision({ ctaLabelEn: value })} />
                      <Field label="CTA label AR" value={settings.aboutPage.vision.ctaLabelAr} onChange={(value) => updateAboutVision({ ctaLabelAr: value })} dir="rtl" />
                      <Field label="CTA URL" value={settings.aboutPage.vision.ctaUrl} onChange={(value) => updateAboutVision({ ctaUrl: value })} />
                    </div>

                    <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-lg font-black text-[#17172f]">{isAr ? "المبادئ" : "Principles"}</h3>
                        <Button variant="outline" onClick={() => updateAboutPrinciples([...settings.aboutPage.vision.principles, { id: `about-principle-${Date.now()}`, textEn: "New principle", textAr: "مبدأ جديد" }])} disabled={settings.aboutPage.vision.principles.length >= 6} className="h-10 rounded-2xl font-extrabold">
                          <Plus className="h-4 w-4" />
                          {isAr ? "إضافة مبدأ" : "Add principle"}
                        </Button>
                      </div>
                      {settings.aboutPage.vision.principles.map((principle, index) => (
                        <div key={principle.id} className="grid gap-3 rounded-[20px] border border-slate-100 p-4 md:grid-cols-[1fr_1fr_auto]">
                          <Field label={`Principle ${index + 1} EN`} value={principle.textEn} onChange={(value) => updateAboutPrinciples(settings.aboutPage.vision.principles.map((item) => item.id === principle.id ? { ...item, textEn: value } : item))} />
                          <Field label={`Principle ${index + 1} AR`} value={principle.textAr} onChange={(value) => updateAboutPrinciples(settings.aboutPage.vision.principles.map((item) => item.id === principle.id ? { ...item, textAr: value } : item))} dir="rtl" />
                          <div className="flex items-end gap-1">
                            <IconButton label={isAr ? "تحريك لأعلى" : "Move up"} icon={ArrowUp} disabled={index === 0} onClick={() => {
                              const principles = [...settings.aboutPage.vision.principles]
                              const [item] = principles.splice(index, 1)
                              principles.splice(index - 1, 0, item)
                              updateAboutPrinciples(principles)
                            }} />
                            <IconButton label={isAr ? "تحريك لأسفل" : "Move down"} icon={ArrowDown} disabled={index === settings.aboutPage.vision.principles.length - 1} onClick={() => {
                              const principles = [...settings.aboutPage.vision.principles]
                              const [item] = principles.splice(index, 1)
                              principles.splice(index + 1, 0, item)
                              updateAboutPrinciples(principles)
                            }} />
                            <IconButton label={adminT(language, "common.delete")} icon={Trash2} tone="danger" onClick={() => updateAboutPrinciples(settings.aboutPage.vision.principles.filter((item) => item.id !== principle.id))} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <AboutPreviewCard settings={settings.aboutPage} section="vision" isAr={isAr} />
                </div>
              </TabsContent>
            </Tabs>
          </TabsContent>
  )
}

function AboutPreviewCard({ settings, section, isAr }: { settings: AboutPageSettings; section: AboutSectionTab; isAr: boolean }) {
  const title =
    section === "hero"
      ? (isAr ? settings.hero.titleAr : settings.hero.titleEn)
      : section === "overview"
        ? (isAr ? settings.overview.headingAr : settings.overview.headingEn)
      : section === "ecosystem"
        ? (isAr ? settings.ecosystem.headingAr : settings.ecosystem.headingEn)
        : section === "team"
          ? (isAr ? settings.team.headingAr : settings.team.headingEn)
          : (isAr ? settings.vision.headingAr : settings.vision.headingEn)
  const eyebrow =
    section === "hero"
      ? (isAr ? settings.hero.eyebrowAr : settings.hero.eyebrowEn)
      : section === "overview"
        ? (isAr ? settings.overview.eyebrowAr : settings.overview.eyebrowEn)
      : section === "ecosystem"
        ? (isAr ? settings.ecosystem.eyebrowAr : settings.ecosystem.eyebrowEn)
        : section === "team"
          ? (isAr ? settings.team.eyebrowAr : settings.team.eyebrowEn)
          : (isAr ? settings.vision.eyebrowAr : settings.vision.eyebrowEn)
  const image =
    section === "hero"
      ? settings.hero.imageUrl
      : section === "overview"
        ? settings.overview.images[0]?.imageUrl
      : section === "vision"
        ? settings.vision.imageUrl
        : section === "team"
          ? settings.team.members.find((member) => member.imageUrl)?.imageUrl || ""
        : ""

  return (
    <div className="rounded-[24px] bg-white p-4 shadow-sm">
      <div className="overflow-hidden rounded-[22px] bg-slate-950 text-white shadow-sm">
        <div className="relative min-h-[260px] p-5">
          {image ? <img src={apiAssetUrl(image)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" /> : null}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
          <div className="relative flex min-h-[220px] flex-col justify-end">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-amber-300">{eyebrow}</p>
            <h3 className="mt-4 text-3xl font-black leading-tight">{title}</h3>
          </div>
        </div>
        <div className="grid gap-2 bg-white p-4 text-slate-900">
          {section === "ecosystem" ? (
            settings.ecosystem.cards.filter((card) => card.enabled).slice(0, 4).map((card) => (
              <div key={card.id} className="rounded-2xl bg-slate-50 p-3">
                <p className="text-xs font-black text-[hsl(var(--primary))]">{isAr ? card.titleAr : card.titleEn}</p>
                <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-500">{isAr ? card.descriptionAr : card.descriptionEn}</p>
              </div>
            ))
          ) : section === "team" ? (
            settings.team.members.filter((member) => member.enabled && (member.nameEn || member.nameAr)).slice(0, 4).map((member) => (
              <div key={member.id} className="rounded-2xl bg-slate-50 p-3">
                <p className="text-xs font-black text-[hsl(var(--primary))]">{isAr ? member.nameAr : member.nameEn}</p>
                <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-500">{isAr ? member.jobTitleAr : member.jobTitleEn}</p>
              </div>
            ))
          ) : (
            <div className="rounded-2xl bg-[hsl(var(--primary))] p-4 text-white">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-white/70">About Page</p>
              <p className="mt-2 text-sm font-semibold leading-6 text-white/80">{isAr ? "معاينة سريعة للمحتوى الحالي." : "Quick preview of the current content."}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
