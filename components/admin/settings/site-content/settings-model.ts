import { publicNavLinks } from "@/lib/platform/public-pages-content"
import {
  normalizeSiteContentSettings,
  DEFAULT_FEATURES_SECTION,
  DEFAULT_INFORMATION_SECTION_UPCOMING,
  DEFAULT_INFORMATION_SECTION_PREVIOUS,
  DEFAULT_EVENTS_INSPIRE_SECTION,
  DEFAULT_CONTACT_PAGE_SETTINGS,
  DEFAULT_HOMEPAGE_FINAL_CTA,
  DEFAULT_HOMEPAGE_REQUEST_SETUP,
  DEFAULT_ABOUT_PAGE_SETTINGS,
  DEFAULT_LEGAL_PAGES_SETTINGS,
  DEFAULT_FOOTER_LINKS,
  DEFAULT_FOOTER_LEGAL_LINKS,
} from "@/lib/platform/site-content-defaults"
import type {
  EventInformationSectionSettings as TS_EventInformationSectionSettings,
  EventPageSettingsWithInfo as TS_EventPageSettings,
  AboutPageSettings,
  ContactPageSettings,
  FeaturesSectionHeaderSettings,
  HomepageFinalCtaSettings,
  HomepageInspireSectionSettings,
  HomepageRequestSetupSettings,
  LegalPagesSettings,
} from "@/contracts/platform-settings"

export type MenuItemSettings = {
  id: string
  labelEn: string
  labelAr: string
  href: string
  visible: boolean
}

export type WhyUsCard = {
  id: string
  titleEn: string
  titleAr: string
  descEn: string
  descAr: string
}

export type FaqItem = {
  id: string
  qEn: string
  qAr: string
  aEn: string
  aAr: string
}

export type FeatureCard = {
  id: string
  titleEn: string
  titleAr: string
  descEn: string
  descAr: string
}

// Use canonical platform settings contracts.
export type EventPageSettings = TS_EventPageSettings

export type EventInformationSectionSettings = TS_EventInformationSectionSettings

export type FooterLink = {
  id: string
  col: "services" | "support"
  labelEn: string
  labelAr: string
  href: string
}

export type FooterLegalLink = {
  id: "terms" | "privacy"
  labelEn: string
  labelAr: string
  href: string
}

export type SocialLink = {
  id: string
  platform: "twitter" | "instagram" | "linkedin" | "facebook" | "youtube" | "tiktok"
  url: string
}

export type SiteContentSettings = {
  homepage: {
    eyebrowEn: string
    eyebrowAr: string
    titleEn: string
    titleAr: string
    subtitleEn: string
    subtitleAr: string
    primaryCtaEn: string
    primaryCtaAr: string
    secondaryCtaEn: string
    secondaryCtaAr: string
    heroMediaType: "video" | "image"
    heroMediaUrl: string
    whyUsTitleEn: string
    whyUsTitleAr: string
    whyUsSubtitleEn: string
    whyUsSubtitleAr: string
    showcaseTitleEn: string
    showcaseTitleAr: string
    showcaseDescEn: string
    showcaseDescAr: string
    showcaseCtaEn: string
    showcaseCtaAr: string
    showcaseSortOrder: "latest" | "upcoming" | "default"
    faqEyebrowEn: string
    faqEyebrowAr: string
    faqTitleEn: string
    faqTitleAr: string
    faqSubtitleEn: string
    faqSubtitleAr: string
    faqWhatsappTextEn: string
    faqWhatsappTextAr: string
    faqWhatsappNumber: string
    faqWhatsappUrl?: string
    footerEyebrowEn: string
    footerEyebrowAr: string
    footerTitle1En: string
    footerTitle1Ar: string
    footerTitle2En: string
    footerTitle2Ar: string
    footerDescEn: string
    footerDescAr: string
    footerCtaEn: string
    footerCtaAr: string
    footerLogoDescEn: string
    footerLogoDescAr: string
    footerServicesTitleEn: string
    footerServicesTitleAr: string
    footerSupportTitleEn: string
    footerSupportTitleAr: string
    footerCompanyTitleEn: string
    footerCompanyTitleAr: string
    footerCopyrightEn: string
    footerCopyrightAr: string
    eventsInspireSection: HomepageInspireSectionSettings
  }
  whyUsCards: WhyUsCard[]
  faqs: FaqItem[]
  footerLinks: FooterLink[]
  footerLegalLinks: FooterLegalLink[]
  socialLinks: SocialLink[]
  menu: MenuItemSettings[]
  seo: {
    metaTitle: string
    metaDescription: string
    canonicalUrl: string
    keywords: string
    ogImage: string
    robotsIndex: boolean
    robotsFollow: boolean
  }
  featuresCards: FeatureCard[]
  featuresSection: FeaturesSectionHeaderSettings
  homepageRequestSetup: HomepageRequestSetupSettings
  homepageFinalCta: HomepageFinalCtaSettings
  upcomingEvents?: EventPageSettings
  previousEvents?: EventPageSettings
  contactPage: ContactPageSettings
  aboutPage: AboutPageSettings
  legalPages: LegalPagesSettings
}

export const storageKey = "stylish-holidays-site-content-settings"

export type WebsiteContentPageTab = "homepage" | "about" | "contact" | "upcoming" | "previous" | "legal" | "footer" | "menu" | "seo"

export type HomepageSectionTab = "hero" | "features" | "benefits" | "available-events" | "events-inspire" | "request-setup" | "faq" | "final-cta"

export type AboutSectionTab = "hero" | "overview" | "ecosystem" | "team" | "vision"

export type LegalSectionTab = "terms" | "privacy"

export const websiteContentPageTabs: { value: WebsiteContentPageTab; labelEn: string; labelAr: string }[] = [
  { value: "homepage", labelEn: "Homepage", labelAr: "الصفحة الرئيسية" },
  { value: "about", labelEn: "About Page", labelAr: "صفحة عن المنصة" },
  { value: "contact", labelEn: "Contact Page", labelAr: "صفحة التواصل" },
  { value: "upcoming", labelEn: "Upcoming Events Page", labelAr: "صفحة الفعاليات القادمة" },
  { value: "previous", labelEn: "Previous Events Page", labelAr: "صفحة الفعاليات السابقة" },
  { value: "legal", labelEn: "Legal Pages", labelAr: "الصفحات القانونية" },
  { value: "footer", labelEn: "Footer", labelAr: "تذييل الموقع" },
  { value: "menu", labelEn: "Menu", labelAr: "القائمة" },
  { value: "seo", labelEn: "SEO", labelAr: "تحسين محركات البحث" },
]

export const aboutSectionTabs: { value: AboutSectionTab; labelEn: string; labelAr: string }[] = [
  { value: "hero", labelEn: "Hero", labelAr: "الهيرو" },
  { value: "overview", labelEn: "Platform Overview", labelAr: "نظرة على المنصة" },
  { value: "ecosystem", labelEn: "Event Ecosystem", labelAr: "منظومة الفعاليات" },
  { value: "team", labelEn: "Team", labelAr: "الفريق" },
  { value: "vision", labelEn: "Vision & Principles", labelAr: "الرؤية والمبادئ" },
]

export const homepageSectionTabs: { value: HomepageSectionTab; labelEn: string; labelAr: string }[] = [
  { value: "hero", labelEn: "Hero", labelAr: "القسم الرئيسي" },
  { value: "features", labelEn: "Features", labelAr: "المميزات" },
  { value: "benefits", labelEn: "Benefits (Why Us)", labelAr: "لماذا نحن" },
  { value: "available-events", labelEn: "Available Events", labelAr: "الفعاليات المتاحة" },
  { value: "events-inspire", labelEn: "Events That Inspire", labelAr: "فعاليات تلهم" },
  { value: "request-setup", labelEn: "Request Setup", labelAr: "طلب تجهيز فعالية" },
  { value: "faq", labelEn: "FAQ", labelAr: "الأسئلة الشائعة" },
  { value: "final-cta", labelEn: "Final CTA", labelAr: "الدعوة النهائية" },
]

function hasCorruptedText(value: unknown): boolean {
  return typeof value === "string" && /(ÃƒÆ’|Ãƒâ€š|ÃƒËœ|Ãƒâ„¢|ÃƒÂ¢Ã¢â€šÂ¬|ÃƒÂ¯Ã‚Â¿Ã‚Â½|Ã¯Â¿Â½|ï¿½|\?{4,})/.test(value)
}

function hasCorruptedTree(value: unknown): boolean {
  if (hasCorruptedText(value)) return true
  if (Array.isArray(value)) return value.some(hasCorruptedTree)
  if (value && typeof value === "object") return Object.values(value).some(hasCorruptedTree)
  return false
}

export const defaultSettings: SiteContentSettings = {
  homepage: {
    eyebrowEn: "Stylish Holidays Platform",
    eyebrowAr: "منصة Stylish Holidays",
    titleEn: "Professional event booking, tickets, and attendance operations",
    titleAr: "نظام احترافي لإدارة حجوزات وتذاكر وحضور الفعاليات",
    subtitleEn: "Create event pages, sell tickets by pricing periods, scan QR codes, and deliver certificates from one connected system.",
    subtitleAr: "أنشئ صفحات الفعاليات، بع التذاكر حسب الفترات السعرية، افحص رموز QR، وأرسل الشهادات من نظام واحد متكامل.",
    primaryCtaEn: "Book your event",
    primaryCtaAr: "احجز فعاليتك",
    secondaryCtaEn: "Explore services",
    secondaryCtaAr: "استكشف الخدمات",
    heroMediaType: "video",
    heroMediaUrl: "/eventsvideo-hero-section.mp4",
    whyUsTitleEn: "Our experience makes your event easier to run",
    whyUsTitleAr: "خبرتنا تجعل تجربة فعاليتك أسهل وأكثر تنظيما",
    whyUsSubtitleEn: "We help teams manage the full event journey from registration to post-event certificates.",
    whyUsSubtitleAr: "لا نكتفي بإدارة الحجز فقط، بل نوفر تجربة تشغيل كاملة من لحظة التسجيل وحتى إصدار الشهادات بعد الحضور.",
    showcaseTitleEn: "Upcoming Events",
    showcaseTitleAr: "الفعاليات القادمة",
    showcaseDescEn: "Browse and book our upcoming conferences and exhibitions",
    showcaseDescAr: "تصفح واحجز في مؤتمراتنا ومعارضنا القادمة",
    showcaseCtaEn: "View All Events",
    showcaseCtaAr: "عرض جميع الفعاليات",
    showcaseSortOrder: "default",
    faqEyebrowEn: "Frequently Asked Questions",
    faqEyebrowAr: "الأسئلة الشائعة",
    faqTitleEn: "Have questions? We have answers",
    faqTitleAr: "لديك استفسار؟ لدينا الإجابة",
    faqSubtitleEn: "Everything you need to know about booking and managing events on our platform.",
    faqSubtitleAr: "كل ما تحتاج معرفته عن استخدام منصتنا",
    faqWhatsappTextEn: "Chat with us on WhatsApp",
    faqWhatsappTextAr: "تواصل معنا عبر واتساب",
    faqWhatsappNumber: "201012345678",
    footerEyebrowEn: "Contact Our Team",
    footerEyebrowAr: "تواصل مع فريقنا",
    footerTitle1En: "Tell Us About",
    footerTitle1Ar: "حدثنا عن",
    footerTitle2En: "Your Next Event",
    footerTitle2Ar: "فعاليتك القادمة",
    footerDescEn: "Send us your event brief and our team will help you choose the right setup, tickets, and attendee flow.",
    footerDescAr: "أرسل لنا تفاصيل فعاليتك وسيساعدك فريقنا في اختيار الإعداد المناسب والتذاكر ومسار الحضور.",
    footerCtaEn: "Contact Us",
    footerCtaAr: "تواصل معنا",
    footerLogoDescEn: "Your professional partner for conferences, exhibitions, tickets, attendance, and certificates.",
    footerLogoDescAr: "شريكك الاحترافي في تنظيم وإدارة المؤتمرات والمعارض والتذاكر والحضور والشهادات.",
    footerServicesTitleEn: "Services",
    footerServicesTitleAr: "خدماتنا",
    footerSupportTitleEn: "Support",
    footerSupportTitleAr: "الدعم",
    footerCompanyTitleEn: "",
    footerCompanyTitleAr: "",
    footerCopyrightEn: "© 2026 Stylish Holidays. All rights reserved.",
    footerCopyrightAr: "© 2026 Stylish Holidays. جميع الحقوق محفوظة.",
    eventsInspireSection: DEFAULT_EVENTS_INSPIRE_SECTION,
  },
  featuresSection: DEFAULT_FEATURES_SECTION,
  homepageRequestSetup: DEFAULT_HOMEPAGE_REQUEST_SETUP,
  homepageFinalCta: DEFAULT_HOMEPAGE_FINAL_CTA,
  contactPage: DEFAULT_CONTACT_PAGE_SETTINGS,
  aboutPage: DEFAULT_ABOUT_PAGE_SETTINGS,
  legalPages: DEFAULT_LEGAL_PAGES_SETTINGS,
  upcomingEvents: {
    enabled: true,
    eyebrowEn: "",
    eyebrowAr: "",
    titleEn: "Upcoming Events",
    titleAr: "الفعاليات القادمة",
    descriptionEn: "Discover upcoming events ready for registration.",
    descriptionAr: "اكتشف الفعاليات القادمة المتاحة للتسجيل.",
    emptyTitleEn: "No upcoming events",
    emptyTitleAr: "لا توجد فعاليات قادمة",
    emptyDescriptionEn: "There are no upcoming events at the moment.",
    emptyDescriptionAr: "لا توجد فعاليات قادمة في الوقت الحالي.",
    sortMode: 'default',
    itemsPerPage: 24,
    informationSection: DEFAULT_INFORMATION_SECTION_UPCOMING,
  },
  previousEvents: {
    enabled: true,
    eyebrowEn: "",
    eyebrowAr: "",
    titleEn: "Previous Events",
    titleAr: "الفعاليات السابقة",
    descriptionEn: "Browse past events and archives.",
    descriptionAr: "تصفح الفعاليات السابقة والأرشيف.",
    emptyTitleEn: "No previous events",
    emptyTitleAr: "لا توجد فعاليات سابقة",
    emptyDescriptionEn: "There are no previous events available.",
    emptyDescriptionAr: "لا توجد فعاليات سابقة متاحة.",
    sortMode: 'nearest',
    itemsPerPage: 24,
    informationSection: DEFAULT_INFORMATION_SECTION_PREVIOUS,
  },
  whyUsCards: [
    {
      id: "card-1",
      titleEn: "Complete Event Operations",
      titleAr: "إدارة فعالية متكاملة",
      descEn: "Create event pages, manage tickets, pricing windows, and registrations from one workspace.",
      descAr: "إنشاء صفحات الفعاليات، تحديد التذاكر، إدارة الأسعار، ومتابعة التسجيلات من لوحة واحدة.",
    },
    {
      id: "card-2",
      titleEn: "Digital Tickets and QR",
      titleAr: "تذاكر وQR جاهزة",
      descEn: "Every confirmed booking can generate a ticket and QR code for event-day validation.",
      descAr: "كل حجز مؤكد ينتج عنه تذكرة رقمية ورمز QR قابل للتحقق يوم الفعالية.",
    },
    {
      id: "card-3",
      titleEn: "Live Attendance Tracking",
      titleAr: "متابعة حضور مباشرة",
      descEn: "Check attendees in, prevent duplicate scans, and monitor event-day flow in real time.",
      descAr: "تسجيل دخول الحضور لحظيا ومنع التكرار أو استخدام QR غير صالح.",
    },
  ],
  featuresCards: [
    { id: 'f-1', titleEn: 'Conference Management', titleAr: 'إدارة وتنظيم المؤتمرات', descEn: 'Integrated system for attendance registration and session management with ease.', descAr: 'نظام متكامل لتسجيل الحضور وإدارة الجلسات بكل سهولة واحترافية.' },
    { id: 'f-2', titleEn: 'Smart Booking Strategies', titleAr: 'استراتيجيات الحجز الذكي', descEn: 'Convert visitors into participants through flexible and easy-to-use booking systems.', descAr: 'حوّل الزوار إلى مشاركين من خلال أنظمة حجز مرنة وسهلة الاستخدام.' },
    { id: 'f-3', titleEn: 'Immediate Support', titleAr: 'الاستجابة الفورية', descEn: 'A dedicated support team working around the clock to ensure a perfect guest experience.', descAr: 'فريق دعم متخصص يعمل على مدار الساعة لضمان تجربة مثالية لضيوفك.' },
  ],
  faqs: [
    { id: "faq-1", qEn: "How do I sign up?", qAr: "كيف يمكنني التسجيل؟", aEn: "You can easily sign up by clicking the Book Now button and filling in the required information.", aAr: "يمكنك التسجيل بسهولة من خلال الضغط على زر اطلب حجزك وملء البيانات المطلوبة." },
    { id: "faq-2", qEn: "What makes us different?", qAr: "ما الذي يميزنا عن الآخرين؟", aEn: "We provide an integrated solution for event management with a focus on user experience and high professionalism.", aAr: "نحن نقدم حلاً متكاملاً لإدارة الفعاليات مع التركيز على تجربة المستخدم والاحترافية العالية." },
    { id: "faq-3", qEn: "How much does it cost?", qAr: "ما هي تكلفة الخدمات؟", aEn: "Cost varies based on the type of event and services required. You can request a custom quote.", aAr: "تختلف التكلفة بناءً على نوع الفعالية والخدمات المطلوبة. يمكنك طلب عرض سعر مخصص." },
    { id: "faq-4", qEn: "How long does it take to design a website?", qAr: "كم يستغرق تنظيم المعرض؟", aEn: "Time depends on the size and requirements of the exhibition, usually taking two weeks to a month.", aAr: "يعتمد الوقت على حجم المعرض ومتطلباته، وعادة ما يستغرق من أسبوعين إلى شهر." },
    { id: "faq-5", qEn: "What verticals/niches are supported?", qAr: "هل ندعم الفعاليات الدولية؟", aEn: "Yes, we support organizing events and conferences on both international and local levels.", aAr: "نعم، نحن ندعم تنظيم الفعاليات والمؤتمرات على مستوى دولي ومحلي." },
    { id: "faq-6", qEn: "Is it compliant and secure?", qAr: "هل النظام آمن ومتوافق؟", aEn: "Yes, we use the latest security standards to protect your data and participant data.", aAr: "نعم، نستخدم أحدث معايير الأمان لحماية بياناتك وبيانات المشاركين." },
    { id: "faq-7", qEn: "How does it work with my business?", qAr: "كيف يعمل النظام مع نشاطي؟", aEn: "Our system is flexible and can be customized to fit the needs of any business sector or event type.", aAr: "نظامنا مرن ويمكن تخصيصه ليتناسب مع احتياجات أي قطاع أعمال أو نوع فعالية." },
    { id: "faq-8", qEn: "What if my competitor is using us?", qAr: "ماذا لو لم يعجبني التصميم؟", aEn: "We work with you step-by-step to ensure your complete satisfaction with all aspects of organization and design.", aAr: "نعمل معك خطوة بخطوة لضمان رضاك التام عن جميع جوانب التنظيم والتصميم." },
    { id: "faq-9", qEn: "What if I don't like the designs or strategies?", qAr: "هل يمكنني اختيار استراتيجية معينة؟", aEn: "Certainly, our consulting team will help you choose the best strategies for your event.", aAr: "بالتأكيد، فريقنا الاستشاري سيساعدك في اختيار أفضل الاستراتيجيات لفعاليتك." },
    { id: "faq-10", qEn: "I can do this myself, why do I need you?", qAr: "لماذا أحتاج إلى خدماتكم؟", aEn: "We save you time and effort and guarantee high professionalism and tangible results for your event.", aAr: "نحن نوفر عليك الوقت والجهد ونضمن لك احترافية عالية ونتائج ملموسة لفعاليتك." },
    { id: "faq-11", qEn: "How do we start working with you?", qAr: "كيف نبدأ العمل معكم؟", aEn: "You can start by filling out the booking request form, and our team will contact you within 24 hours to discuss all details and needs.", aAr: "يمكنك البدء بملء نموذج طلب الحجز، وسيقوم فريقنا بالتواصل معك خلال 24 ساعة لمناقشة كافة التفاصيل والاحتياجات." },
  ],
  socialLinks: [
    { id: "s1", platform: "twitter", url: "https://twitter.com" },
    { id: "s2", platform: "instagram", url: "https://instagram.com" },
    { id: "s3", platform: "linkedin", url: "https://linkedin.com" },
  ],
  footerLinks: DEFAULT_FOOTER_LINKS,
  footerLegalLinks: DEFAULT_FOOTER_LEGAL_LINKS,
  menu: publicNavLinks.filter((item) => item.href !== "/why-us").map((item, index) => ({ id: `page-${index + 1}`, ...item, visible: true })),
  seo: {
    metaTitle: "Stylish Holidays | Event Booking & Management Platform",
    metaDescription: "Stylish Holidays provides event booking, ticketing, QR check-in, certificates, and event operations for conferences and exhibitions.",
    canonicalUrl: "https://stylishmice.com",
    keywords: "event booking, ticketing, conference management, QR check-in, certificates, Stylish Holidays",
    ogImage: "/og-image.jpg",
    robotsIndex: true,
    robotsFollow: true,
  },
}

export function mergeSiteContentSettings(savedSettings?: Partial<SiteContentSettings> | null): SiteContentSettings {
  const parsed = savedSettings || {}
  const savedMenu = (parsed.menu?.length ? parsed.menu : defaultSettings.menu).filter((item) => item.href !== "/why-us")
  const hasPageLinks = savedMenu.some((item) => ["/upcoming-events", "/previous-events", "/about", "/contact"].includes(item.href))
  const merged = {
    ...defaultSettings,
    ...parsed,
    homepage: { ...defaultSettings.homepage, ...(parsed.homepage || {}) },
    seo: { ...defaultSettings.seo, ...(parsed.seo || {}) },
    menu: hasPageLinks ? savedMenu : defaultSettings.menu,
    featuresCards: parsed.featuresCards?.length ? parsed.featuresCards : defaultSettings.featuresCards,
    faqs: (parsed.faqs?.length ?? 0) > 1 ? parsed.faqs : defaultSettings.faqs,
    whyUsCards: parsed.whyUsCards?.length ? parsed.whyUsCards : defaultSettings.whyUsCards,
    featuresSection: { ...DEFAULT_FEATURES_SECTION, ...(parsed.featuresSection || {}) },
    homepageRequestSetup: { ...DEFAULT_HOMEPAGE_REQUEST_SETUP, ...(parsed.homepageRequestSetup || {}) },
    homepageFinalCta: { ...DEFAULT_HOMEPAGE_FINAL_CTA, ...(parsed.homepageFinalCta || {}) },
    upcomingEvents: { ...defaultSettings.upcomingEvents, ...(parsed.upcomingEvents || {}) },
    previousEvents: { ...defaultSettings.previousEvents, ...(parsed.previousEvents || {}) },
    contactPage: { ...DEFAULT_CONTACT_PAGE_SETTINGS, ...(parsed.contactPage || {}) },
    aboutPage: { ...DEFAULT_ABOUT_PAGE_SETTINGS, ...(parsed.aboutPage || {}) },
    legalPages: { ...DEFAULT_LEGAL_PAGES_SETTINGS, ...(parsed.legalPages || {}) },
  }

  return normalizeSiteContentSettings(merged) as SiteContentSettings
}

export function readSettings() {
  if (typeof window === "undefined") return defaultSettings

  try {
    const saved = window.localStorage.getItem(storageKey)
    if (!saved) return defaultSettings
    const parsed = JSON.parse(saved) as Partial<SiteContentSettings>
    if (hasCorruptedTree(parsed)) {
      window.localStorage.removeItem(storageKey)
      return defaultSettings
    }
    return mergeSiteContentSettings(parsed)
  } catch {
    window.localStorage.removeItem(storageKey)
    return defaultSettings
  }
}
