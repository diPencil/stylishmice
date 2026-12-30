import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { platformApi } from "@/lib/platform-api"
import {
  DEFAULT_FEATURES_SECTION,
  DEFAULT_EVENTS_INSPIRE_SECTION,
  DEFAULT_CONTACT_PAGE_SETTINGS,
  DEFAULT_HOMEPAGE_FINAL_CTA,
  DEFAULT_HOMEPAGE_REQUEST_SETUP,
  DEFAULT_ABOUT_PAGE_SETTINGS,
  DEFAULT_LEGAL_PAGES_SETTINGS,
  normalizeFooterLinks,
  normalizeFooterLegalLinks,
} from "@/lib/platform/site-content-defaults"
import type {
  AboutCapabilityCard,
  AboutImageItem,
  AboutPageSettings,
  AboutPrincipleItem,
  AboutTeamMember,
  AboutValuePoint,
  ContactBenefitCardSettings,
  ContactInformationCardSettings,
  ContactPageSettings,
  FeaturesSectionHeaderSettings,
  HomepageFinalCtaSettings,
  HomepageGalleryImage,
  HomepageInspireSectionSettings,
  HomepageRequestSetupSettings,
  HomepageRequestSetupStatCard,
  HomepageTimelineItem,
  LegalContentSection,
  LegalPageSettings,
} from "@/contracts/platform-settings"
import { useLanguage } from "@/components/providers/language-provider"
import type {
  SiteContentSettings,
  WebsiteContentPageTab,
  HomepageSectionTab,
  AboutSectionTab,
  LegalSectionTab,
  MenuItemSettings,
  EventPageSettings,
  EventInformationSectionSettings,
} from "@/components/admin/settings/site-content/settings-model"
import {
  defaultSettings,
  readSettings,
  mergeSiteContentSettings,
  storageKey,
} from "@/components/admin/settings/site-content/settings-model"

export function useSiteContentEditor() {
  const { language } = useLanguage()
  const isAr = language === "ar"
  const [settings, setSettings] = useState<SiteContentSettings>(defaultSettings)
  const [saveState, setSaveState] = useState<"idle" | "saved">("idle")
  const [contentPageTab, setContentPageTab] = useState<WebsiteContentPageTab>("homepage")
  const [homepageSectionTab, setHomepageSectionTab] = useState<HomepageSectionTab>("hero")
  const [aboutSectionTab, setAboutSectionTab] = useState<AboutSectionTab>("hero")
  const [legalSectionTab, setLegalSectionTab] = useState<LegalSectionTab>("terms")
  const [savedSettingsSnapshot, setSavedSettingsSnapshot] = useState("")
  const currentSettingsSnapshot = useMemo(() => JSON.stringify(settings), [settings])
  const hasUnsavedChanges = Boolean(savedSettingsSnapshot && currentSettingsSnapshot !== savedSettingsSnapshot)
  const footerNavigationLinks = useMemo(() => normalizeFooterLinks(settings.footerLinks), [settings.footerLinks])
  const footerLegalLinks = useMemo(() => normalizeFooterLegalLinks(settings.footerLegalLinks, settings.footerLinks), [settings.footerLegalLinks, settings.footerLinks])

  useEffect(() => {
    const localSettings = readSettings()
    setSettings(localSettings as SiteContentSettings)
    setSavedSettingsSnapshot(JSON.stringify(localSettings))
    platformApi.getSiteContentSettings()
      .then((remote) => {
        if (!remote || !Object.keys(remote).length) return
        const next = mergeSiteContentSettings(remote)
        setSettings(next)
        setSavedSettingsSnapshot(JSON.stringify(next))
        localStorage.setItem(storageKey, JSON.stringify(next))
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!hasUnsavedChanges) return
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", warnBeforeUnload)
    return () => window.removeEventListener("beforeunload", warnBeforeUnload)
  }, [hasUnsavedChanges])

  const visibleMenu = useMemo(() => settings.menu.filter((item) => item.visible), [settings.menu])

  const updateHomepage = <K extends keyof SiteContentSettings["homepage"]>(key: K, value: SiteContentSettings["homepage"][K]) => {
    setSettings((current) => ({ ...current, homepage: { ...current.homepage, [key]: value } }))
    setSaveState("idle")
  }

  const updateFeaturesSection = (patch: Partial<FeaturesSectionHeaderSettings>) => {
    setSettings((current) => ({
      ...current,
      featuresSection: {
        ...DEFAULT_FEATURES_SECTION,
        ...(current.featuresSection || {}),
        ...patch,
      },
    }))
    setSaveState("idle")
  }

  const updateEventsInspire = (patch: Partial<HomepageInspireSectionSettings>) => {
    setSettings((current) => ({
      ...current,
      homepage: {
        ...current.homepage,
        eventsInspireSection: {
          ...DEFAULT_EVENTS_INSPIRE_SECTION,
          ...(current.homepage.eventsInspireSection || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateEventsInspireTimeline = (patch: Partial<HomepageInspireSectionSettings["timeline"]>) => {
    setSettings((current) => {
      const section = current.homepage.eventsInspireSection || DEFAULT_EVENTS_INSPIRE_SECTION
      return {
        ...current,
        homepage: {
          ...current.homepage,
          eventsInspireSection: {
            ...section,
            timeline: {
              ...DEFAULT_EVENTS_INSPIRE_SECTION.timeline,
              ...(section.timeline || {}),
              ...patch,
            },
          },
        },
      }
    })
    setSaveState("idle")
  }

  const updateEventsInspireCta = (patch: Partial<HomepageInspireSectionSettings["cta"]>) => {
    setSettings((current) => {
      const section = current.homepage.eventsInspireSection || DEFAULT_EVENTS_INSPIRE_SECTION
      return {
        ...current,
        homepage: {
          ...current.homepage,
          eventsInspireSection: {
            ...section,
            cta: {
              ...DEFAULT_EVENTS_INSPIRE_SECTION.cta,
              ...(section.cta || {}),
              ...patch,
            },
          },
        },
      }
    })
    setSaveState("idle")
  }

  const updateEventsInspireGallery = (gallery: HomepageGalleryImage[]) => {
    updateEventsInspire({ gallery: gallery.slice(0, 4) })
  }

  const updateEventsInspireTimelineItems = (items: HomepageTimelineItem[]) => {
    updateEventsInspireTimeline({ items: items.slice(0, 6) })
  }

  const updateHomepageRequestSetup = (patch: Partial<HomepageRequestSetupSettings>) => {
    setSettings((current) => ({
      ...current,
      homepageRequestSetup: {
        ...DEFAULT_HOMEPAGE_REQUEST_SETUP,
        ...(current.homepageRequestSetup || {}),
        ...patch,
      },
    }))
    setSaveState("idle")
  }

  const updateHomepageRequestSetupStats = (statCards: HomepageRequestSetupStatCard[]) => {
    updateHomepageRequestSetup({ statCards: statCards.slice(0, 4) })
  }

  const updateHomepageFinalCta = (patch: Partial<HomepageFinalCtaSettings>) => {
    setSettings((current) => ({
      ...current,
      homepageFinalCta: {
        ...DEFAULT_HOMEPAGE_FINAL_CTA,
        ...(current.homepageFinalCta || {}),
        ...patch,
      },
    }))
    setSaveState("idle")
  }

  const updateSeo = <K extends keyof SiteContentSettings["seo"]>(key: K, value: SiteContentSettings["seo"][K]) => {
    setSettings((current) => ({ ...current, seo: { ...current.seo, [key]: value } }))
    setSaveState("idle")
  }

  const updateMenuItem = <K extends keyof MenuItemSettings>(id: string, key: K, value: MenuItemSettings[K]) => {
    setSettings((current) => ({
      ...current,
      menu: current.menu.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    }))
    setSaveState("idle")
  }

  const updateUpcoming = (patch: Partial<EventPageSettings>) => {
    setSettings(s => ({ ...s, upcomingEvents: { ...defaultSettings.upcomingEvents, ...(s.upcomingEvents || {}), ...patch } } as SiteContentSettings))
    setSaveState("idle")
  }

  const updatePrevious = (patch: Partial<EventPageSettings>) => {
    setSettings(s => ({ ...s, previousEvents: { ...defaultSettings.previousEvents, ...(s.previousEvents || {}), ...patch } } as SiteContentSettings))
    setSaveState("idle")
  }

  const updateUpcomingInfo = (patch: Partial<EventInformationSectionSettings>) => {
    setSettings(s => ({ ...s, upcomingEvents: { ...defaultSettings.upcomingEvents!, ...(s.upcomingEvents || {}), informationSection: { ...defaultSettings.upcomingEvents!.informationSection, ...(s.upcomingEvents?.informationSection || {}), ...patch } } } as SiteContentSettings))
    setSaveState("idle")
  }

  const updatePreviousInfo = (patch: Partial<EventInformationSectionSettings>) => {
    setSettings(s => ({ ...s, previousEvents: { ...defaultSettings.previousEvents!, ...(s.previousEvents || {}), informationSection: { ...defaultSettings.previousEvents!.informationSection, ...(s.previousEvents?.informationSection || {}), ...patch } } } as SiteContentSettings))
    setSaveState("idle")
  }

  const updateContactPage = (patch: Partial<ContactPageSettings>) => {
    setSettings((current) => ({
      ...current,
      contactPage: {
        ...DEFAULT_CONTACT_PAGE_SETTINGS,
        ...(current.contactPage || {}),
        ...patch,
      },
    }))
    setSaveState("idle")
  }

  const updateContactHero = (patch: Partial<ContactPageSettings["hero"]>) => {
    setSettings((current) => ({
      ...current,
      contactPage: {
        ...DEFAULT_CONTACT_PAGE_SETTINGS,
        ...(current.contactPage || {}),
        hero: {
          ...DEFAULT_CONTACT_PAGE_SETTINGS.hero,
          ...(current.contactPage?.hero || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateContactRequest = (patch: Partial<ContactPageSettings["requestSection"]>) => {
    setSettings((current) => ({
      ...current,
      contactPage: {
        ...DEFAULT_CONTACT_PAGE_SETTINGS,
        ...(current.contactPage || {}),
        requestSection: {
          ...DEFAULT_CONTACT_PAGE_SETTINGS.requestSection,
          ...(current.contactPage?.requestSection || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateContactSuccess = (patch: Partial<ContactPageSettings["successState"]>) => {
    setSettings((current) => ({
      ...current,
      contactPage: {
        ...DEFAULT_CONTACT_PAGE_SETTINGS,
        ...(current.contactPage || {}),
        successState: {
          ...DEFAULT_CONTACT_PAGE_SETTINGS.successState,
          ...(current.contactPage?.successState || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateContactCards = (cards: ContactInformationCardSettings[]) => {
    updateContactPage({ contactCards: cards.slice(0, 4) })
  }

  const updateContactBenefits = (benefits: ContactBenefitCardSettings[]) => {
    updateContactRequest({ benefits: benefits.slice(0, 3) })
  }

  const updateContactInquiryTypes = (inquiryTypes: ContactPageSettings["requestSection"]["inquiryTypes"]) => {
    updateContactRequest({ inquiryTypes: inquiryTypes.slice(0, 10) })
  }

  const updateContactFieldLabels = (patch: Partial<ContactPageSettings["requestSection"]["fieldLabels"]>) => {
    updateContactRequest({
      fieldLabels: {
        ...settings.contactPage.requestSection.fieldLabels,
        ...patch,
      },
    })
  }

  const updateContactPlaceholders = (patch: Partial<ContactPageSettings["requestSection"]["placeholders"]>) => {
    updateContactRequest({
      placeholders: {
        ...settings.contactPage.requestSection.placeholders,
        ...patch,
      },
    })
  }

  const updateAboutPage = (patch: Partial<AboutPageSettings>) => {
    setSettings((current) => ({
      ...current,
      aboutPage: {
        ...DEFAULT_ABOUT_PAGE_SETTINGS,
        ...(current.aboutPage || {}),
        ...patch,
      },
    }))
    setSaveState("idle")
  }

  const updateAboutHero = (patch: Partial<AboutPageSettings["hero"]>) => {
    setSettings((current) => ({
      ...current,
      aboutPage: {
        ...DEFAULT_ABOUT_PAGE_SETTINGS,
        ...(current.aboutPage || {}),
        hero: {
          ...DEFAULT_ABOUT_PAGE_SETTINGS.hero,
          ...(current.aboutPage?.hero || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateAboutOverview = (patch: Partial<AboutPageSettings["overview"]>) => {
    setSettings((current) => ({
      ...current,
      aboutPage: {
        ...DEFAULT_ABOUT_PAGE_SETTINGS,
        ...(current.aboutPage || {}),
        overview: {
          ...DEFAULT_ABOUT_PAGE_SETTINGS.overview,
          ...(current.aboutPage?.overview || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateAboutEcosystem = (patch: Partial<AboutPageSettings["ecosystem"]>) => {
    setSettings((current) => ({
      ...current,
      aboutPage: {
        ...DEFAULT_ABOUT_PAGE_SETTINGS,
        ...(current.aboutPage || {}),
        ecosystem: {
          ...DEFAULT_ABOUT_PAGE_SETTINGS.ecosystem,
          ...(current.aboutPage?.ecosystem || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateAboutTeam = (patch: Partial<AboutPageSettings["team"]>) => {
    setSettings((current) => ({
      ...current,
      aboutPage: {
        ...DEFAULT_ABOUT_PAGE_SETTINGS,
        ...(current.aboutPage || {}),
        team: {
          ...DEFAULT_ABOUT_PAGE_SETTINGS.team,
          ...(current.aboutPage?.team || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateAboutVision = (patch: Partial<AboutPageSettings["vision"]>) => {
    setSettings((current) => ({
      ...current,
      aboutPage: {
        ...DEFAULT_ABOUT_PAGE_SETTINGS,
        ...(current.aboutPage || {}),
        vision: {
          ...DEFAULT_ABOUT_PAGE_SETTINGS.vision,
          ...(current.aboutPage?.vision || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateAboutValuePoints = (valuePoints: AboutValuePoint[]) => {
    updateAboutOverview({ valuePoints: valuePoints.slice(0, 3) })
  }

  const updateAboutImages = (images: AboutImageItem[]) => {
    updateAboutOverview({ images: images.slice(0, 3) })
  }

  const updateAboutCapabilityCards = (cards: AboutCapabilityCard[]) => {
    updateAboutEcosystem({ cards: cards.slice(0, 6) })
  }

  const updateAboutTeamMembers = (members: AboutTeamMember[]) => {
    updateAboutTeam({ members: members.slice(0, 12) })
  }

  const updateAboutPrinciples = (principles: AboutPrincipleItem[]) => {
    updateAboutVision({ principles: principles.slice(0, 6) })
  }

  const updateLegalPage = (page: LegalSectionTab, patch: Partial<LegalPageSettings>) => {
    setSettings((current) => ({
      ...current,
      legalPages: {
        ...DEFAULT_LEGAL_PAGES_SETTINGS,
        ...(current.legalPages || {}),
        [page]: {
          ...DEFAULT_LEGAL_PAGES_SETTINGS[page],
          ...(current.legalPages?.[page] || {}),
          ...patch,
        },
      },
    }))
    setSaveState("idle")
  }

  const updateLegalHero = (page: LegalSectionTab, patch: Partial<LegalPageSettings["hero"]>) => {
    setSettings((current) => ({
      ...current,
      legalPages: {
        ...DEFAULT_LEGAL_PAGES_SETTINGS,
        ...(current.legalPages || {}),
        [page]: {
          ...DEFAULT_LEGAL_PAGES_SETTINGS[page],
          ...(current.legalPages?.[page] || {}),
          hero: {
            ...DEFAULT_LEGAL_PAGES_SETTINGS[page].hero,
            ...(current.legalPages?.[page]?.hero || {}),
            ...patch,
          },
        },
      },
    }))
    setSaveState("idle")
  }

  const updateLegalContact = (page: LegalSectionTab, patch: Partial<LegalPageSettings["contact"]>) => {
    const currentPage = settings.legalPages?.[page] || DEFAULT_LEGAL_PAGES_SETTINGS[page]
    updateLegalPage(page, { contact: { ...currentPage.contact, ...patch } })
  }

  const updateLegalSeo = (page: LegalSectionTab, patch: Partial<LegalPageSettings["seo"]>) => {
    const currentPage = settings.legalPages?.[page] || DEFAULT_LEGAL_PAGES_SETTINGS[page]
    updateLegalPage(page, { seo: { ...currentPage.seo, ...patch } })
  }

  const updateLegalSections = (page: LegalSectionTab, sections: LegalContentSection[]) => {
    updateLegalPage(page, { sections: sections.slice(0, 20) })
  }

  const moveMenuItem = (id: string, direction: -1 | 1) => {
    setSettings((current) => {
      const menu = [...current.menu]
      const index = menu.findIndex((item) => item.id === id)
      const nextIndex = index + direction
      if (index < 0 || nextIndex < 0 || nextIndex >= menu.length) return current
      const [item] = menu.splice(index, 1)
      menu.splice(nextIndex, 0, item)
      return { ...current, menu }
    })
    setSaveState("idle")
  }

  const addMenuItem = () => {
    setSettings((current) => ({
      ...current,
      menu: [
        ...current.menu,
        {
          id: `menu-${Date.now()}`,
          labelEn: "New link",
          labelAr: "رابط جديد",
          href: "#",
          visible: true,
        },
      ],
    }))
    setSaveState("idle")
  }

  const deleteMenuItem = (id: string) => {
    setSettings((current) => ({ ...current, menu: current.menu.filter((item) => item.id !== id) }))
    setSaveState("idle")
  }

  const saveSettings = async () => {
    try {
      const saved = await platformApi.updateSiteContentSettings(settings)
      const normalized = mergeSiteContentSettings(saved || settings)
      setSettings(normalized)
      setSavedSettingsSnapshot(JSON.stringify(normalized))
      localStorage.setItem(storageKey, JSON.stringify(normalized))
      window.dispatchEvent(new Event("stylish-holidays-site-content-settings-updated"))
      setSaveState("saved")
      toast.success(isAr ? "تم حفظ إعدادات الموقع" : "Website settings saved", { description: isAr ? "تم حفظ المحتوى والقائمة والسيو." : "Content, menu, and SEO are saved." })
    } catch (error) {
      // Do NOT persist failed server updates locally as successful saves.
      setSaveState("idle")
      const status = (error as any)?.status
      if (status === 401) {
        toast.error(isAr ? 'انتهت الجلسة. الرجاء تسجيل الدخول مجدداً.' : 'Your session has expired. Please sign in again.')
        return
      }
      if (status === 403) {
        toast.error(isAr ? 'ليس لديك صلاحية لحفظ هذه الإعدادات.' : 'You do not have permission to save these settings.')
        return
      }
      const message = error instanceof Error ? error.message : (isAr ? "واجهة إعدادات الباك إند غير متاحة حاليا." : "Backend settings API is not reachable.")
      toast.error(isAr ? `فشل الحفظ: ${message}` : `Save failed: ${message}`)
    }
  }

  const selectedLegalPage = settings.legalPages?.[legalSectionTab] || DEFAULT_LEGAL_PAGES_SETTINGS[legalSectionTab]

  return {
    aboutSectionTab,
    addMenuItem,
    contentPageTab,
    deleteMenuItem,
    footerLegalLinks,
    footerNavigationLinks,
    homepageSectionTab,
    isAr,
    language,
    legalSectionTab,
    moveMenuItem,
    saveSettings,
    saveState,
    selectedLegalPage,
    setAboutSectionTab,
    setContentPageTab,
    setHomepageSectionTab,
    setLegalSectionTab,
    setSaveState,
    setSettings,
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
    updateContactBenefits,
    updateContactCards,
    updateContactFieldLabels,
    updateContactHero,
    updateContactInquiryTypes,
    updateContactPlaceholders,
    updateContactRequest,
    updateContactSuccess,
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
    updateLegalContact,
    updateLegalHero,
    updateLegalPage,
    updateLegalSections,
    updateLegalSeo,
    updateMenuItem,
    updatePrevious,
    updatePreviousInfo,
    updateSeo,
    updateUpcoming,
    updateUpcomingInfo,
    visibleMenu,
  }
}

export type SiteContentEditor = ReturnType<typeof useSiteContentEditor>
