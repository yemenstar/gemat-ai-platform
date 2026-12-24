export type Lang = "ar" | "en";
export type Text = { ar: string; en: string };
export type Country = "ph" | "et" | "bd";
export type Skill = "cleaning" | "cooking" | "childcare" | "laundry";
/** Languages offered for interview translation. */
export type Voice = "ar" | "en" | "tl" | "am" | "bn";

/** Prices are SAR, VAT included, insurance excluded. */
export const countries: Record<Country, Text & { price: number; voice: Voice }> = {
  ph: { ar: "الفلبين", en: "Philippines", price: 15500, voice: "tl" },
  et: { ar: "إثيوبيا", en: "Ethiopia", price: 4300, voice: "am" },
  bd: { ar: "بنجلاديش", en: "Bangladesh", price: 9000, voice: "bn" },
};
export const countryCodes = Object.keys(countries) as Country[];
export const isCountry = (v: string | null): v is Country => !!v && v in countries;

/** Maximum time a closed enquiry without a contract may be kept, subject to legal requirements. Draft policy, not legally reviewed. */
export const RETENTION_DAYS = 365;
export const NOTICE_VERSION = "2026-12-draft-2";

export const duration = { expectedMin: 45, expectedMax: 60, configured: 90 };

export const skills: Record<Skill, Text> = {
  cleaning: { ar: "التنظيف", en: "Cleaning" },
  cooking: { ar: "الطبخ", en: "Cooking" },
  childcare: { ar: "رعاية الأطفال", en: "Childcare" },
  laundry: { ar: "الغسيل والكي", en: "Laundry and ironing" },
};
export const skillCodes = Object.keys(skills) as Skill[];

export const voices: Record<Voice, Text & { native: string; tag: string }> = {
  ar: { ar: "العربية", en: "Arabic", native: "العربية", tag: "ar" },
  en: { ar: "الإنجليزية", en: "English", native: "English", tag: "en" },
  tl: { ar: "التاغالوغية", en: "Tagalog", native: "Tagalog", tag: "fil" },
  am: { ar: "الأمهرية", en: "Amharic", native: "አማርኛ", tag: "am" },
  bn: { ar: "البنغالية", en: "Bengali", native: "বাংলা", tag: "bn" },
};
export const voiceCodes = Object.keys(voices) as Voice[];

export const contact = { phone: "920007209", mobile: "0505627031", whatsapp: "https://wa.me/966505627031" };
export const sar = (n: number) => n.toLocaleString("en-US");

export type Service = { id: string; href: string; icon: string; title: Text; text: Text };
export const serviceGroups: { title: Text; items: Service[] }[] = [
  {
    title: { ar: "اسأل واختر", en: "Ask and choose" },
    items: [
      { id: "assistant", href: "/assistant", icon: "chat", title: { ar: "المساعد", en: "Assistant" }, text: { ar: "إجابات عن الأسعار والمدة والخطوات", en: "Answers on prices, timing and steps" } },
      { id: "cvs", href: "/cvs", icon: "file", title: { ar: "معالجة السير الذاتية", en: "CV processing" }, text: { ar: "سيرة منظمة يراجعها شخص قبل عرضها", en: "Organised CVs, checked by a person before you see them" } },
      { id: "matching", href: "/matching", icon: "match", title: { ar: "المطابقة", en: "Matching" }, text: { ar: "ترتيب السير حسب طلبك مع سبب كل درجة", en: "Ranked CVs with a reason for every score" } },
    ],
  },
  {
    title: { ar: "قابل وافهم", en: "Meet and understand" },
    items: [
      { id: "interviews", href: "/interviews", icon: "video", title: { ar: "المقابلات المرئية", en: "Video interviews" }, text: { ar: "كل سؤال وجواب بلغتك وبلغة المرشح", en: "Every question and answer in both languages" } },
      { id: "translation", href: "/translation", icon: "globe", title: { ar: "الترجمة الصوتية", en: "Voice translation" }, text: { ar: "العربية والإنجليزية والتاغالوغية والأمهرية والبنغالية", en: "Arabic, English, Tagalog, Amharic and Bengali" } },
      { id: "summaries", href: "/summaries", icon: "check", title: { ar: "ملخصات المقابلات", en: "Interview summaries" }, text: { ar: "لا يُعتمد أي ملخص إلا بعد مراجعة شخص", en: "No summary is final until a person approves it" } },
    ],
  },
  {
    title: { ar: "اطلب وتابع", en: "Order and follow" },
    items: [
      { id: "orders", href: "/orders", icon: "order", title: { ar: "طلبات الاستقدام", en: "Recruitment orders" }, text: { ar: "اختر الدولة والمهارة وراجع السعر", en: "Choose a country and skill and check the price" } },
      { id: "portal", href: "/portal", icon: "user", title: { ar: "بوابة العميل", en: "Customer portal" }, text: { ar: "مرحلة كل طلب والخطوة التالية", en: "The stage of each order and what comes next" } },
      { id: "videos", href: "/videos", icon: "play", title: { ar: "الفيديوهات", en: "Videos" }, text: { ar: "مقاطع تعريفية بخمس لغات", en: "Short explainers in five languages" } },
      { id: "pwa", href: "/install", icon: "phone", title: { ar: "تطبيق الجوال", en: "Mobile app" }, text: { ar: "افتح المنصة من شاشة هاتفك", en: "Open the platform from your home screen" } },
    ],
  },
];
/** Customer services only. Management pages live under /admin, behind the manager sign-in. */
export const services = serviceGroups.flatMap(g => g.items);
export const adminPages: { href: string; title: Text }[] = [
  { href: "/admin", title: { ar: "لوحة المدير", en: "Manager console" } },
  { href: "/admin/orders", title: { ar: "الطلبات", en: "Orders" } },
  { href: "/admin/reports", title: { ar: "التقارير", en: "Reports" } },
  { href: "/admin/tools", title: { ar: "أدوات الفريق", en: "Team tools" } },
];
