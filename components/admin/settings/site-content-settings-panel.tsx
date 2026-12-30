"use client"

import { Globe2, Save } from "lucide-react"
import { Button } from "@/components/ui/actions/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/display/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/navigation/tabs"
import { ConfirmAction } from "@/components/admin/shared/confirm-action"
import { adminT } from "@/lib/i18n/admin-translations"
import { useSiteContentEditor } from "@/components/admin/settings/site-content/use-site-content-editor"
import type { WebsiteContentPageTab } from "@/components/admin/settings/site-content/settings-model"
import { websiteContentPageTabs } from "@/components/admin/settings/site-content/settings-model"
import { HomepageContentFields } from "@/components/admin/settings/site-content/homepage-fields"
import { AboutContentFields } from "@/components/admin/settings/site-content/about-fields"
import { ContactContentFields } from "@/components/admin/settings/site-content/contact-fields"
import { EventListContentFields } from "@/components/admin/settings/site-content/event-list-fields"
import { LegalAndNavigationFields } from "@/components/admin/settings/site-content/legal-and-navigation-fields"

export function SiteContentSettingsPanel() {
  const editor = useSiteContentEditor()
  const { contentPageTab, isAr, language, saveSettings, saveState, setContentPageTab } = editor

  return (
    <Card className="overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl font-extrabold text-[#17172f]">
              <Globe2 className="h-5 w-5 text-[hsl(var(--primary))]" />
              {isAr ? "محتوى الموقع والقائمة والسيو" : "Website Content, Menu & SEO"}
            </CardTitle>
            <CardDescription className="mt-2 text-sm font-medium text-slate-500">
              {isAr ? "تحكم في محتوى الصفحة الرئيسية، روابط القائمة، وبيانات محركات البحث من مكان واحد." : "Control the public homepage copy, navigation links, and search engine metadata from one workspace."}
            </CardDescription>
          </div>
          <ConfirmAction
            title={isAr ? "تأكيد حفظ إعدادات الموقع" : "Confirm website settings save"}
            description={isAr ? "سيتم حفظ محتوى الصفحة الرئيسية وروابط القائمة وإعدادات السيو للموقع." : "Homepage content, menu links, and SEO settings will be saved for the website configuration."}
            confirmLabel={isAr ? "حفظ إعدادات الموقع" : "Save website settings"}
            onConfirm={saveSettings}
            tone="success"
          >
            <Button className="h-11 rounded-2xl px-5 font-extrabold">
              <Save className="h-4 w-4" />
              {saveState === "saved" ? adminT(language, "common.saved") : adminT(language, "common.save")}
            </Button>
          </ConfirmAction>
        </div>
      </CardHeader>

      <CardContent className="border-t border-slate-100 bg-white p-5">
        <Tabs value={contentPageTab} onValueChange={(value) => setContentPageTab(value as WebsiteContentPageTab)} className="space-y-5 w-full">
          <div className="settings-tabs-scroll w-full overflow-x-auto pb-2">
            <TabsList className="inline-flex h-auto min-w-max flex-wrap items-center justify-start rounded-2xl bg-slate-100 p-1 shadow-inner">
              {websiteContentPageTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="rounded-xl px-5 py-2.5 font-extrabold">
                  {isAr ? tab.labelAr : tab.labelEn}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <HomepageContentFields editor={editor} />
          <AboutContentFields editor={editor} />
<ContactContentFields editor={editor} />
<EventListContentFields editor={editor} />

<LegalAndNavigationFields editor={editor} />

        </Tabs>
      </CardContent>
    </Card>
  )
}

export type { WhyUsCard } from "@/components/admin/settings/site-content/settings-model"
export type { FaqItem } from "@/components/admin/settings/site-content/settings-model"
export type { FeatureCard } from "@/components/admin/settings/site-content/settings-model"
export type { FooterLink } from "@/components/admin/settings/site-content/settings-model"
export type { FooterLegalLink } from "@/components/admin/settings/site-content/settings-model"
export type { SocialLink } from "@/components/admin/settings/site-content/settings-model"
