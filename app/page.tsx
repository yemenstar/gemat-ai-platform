"use client";
import Icon from "../components/Icon";
import Shell from "../components/Shell";
import { useLang } from "../components/Lang";
import { contact, countries, countryCodes, duration, sar, serviceGroups, type Text } from "../lib/catalog";

const steps: { href: string; title: Text; text: Text }[] = [
  { href: "/orders", title: { ar: "أنشئ طلبك", en: "Create your order" }, text: { ar: "الدولة والمهارة والسعر", en: "Country, skill and price" } },
  { href: "/matching", title: { ar: "اختر السيرة", en: "Choose a CV" }, text: { ar: "سبب واضح لكل ترشيح", en: "A clear reason for each match" } },
  { href: "/interviews", title: { ar: "قابل المرشح", en: "Meet the candidate" }, text: { ar: "سؤال وجواب باللغتين", en: "Questions in both languages" } },
  { href: "/summaries", title: { ar: "راجع الملخص", en: "Review the summary" }, text: { ar: "القرار لشخص، لا لبرنامج", en: "A person decides, not software" } },
  { href: "/portal", title: { ar: "تابع حتى الوصول", en: "Follow to arrival" }, text: { ar: "كل مرحلة أمامك", en: "Every stage in view" } },
];
const faq: { q: Text; a: Text }[] = [
  { q: { ar: "ماذا يشمل السعر؟", en: "What does the price include?" }, a: { ar: "السعر المعروض شامل ضريبة القيمة المضافة، ولا يشمل التأمين. اسأل فريق الشركة عن تكلفة التأمين.", en: "The price shown includes VAT and excludes insurance. Ask the company team for the insurance cost." } },
  { q: { ar: "كم يستغرق الاستقدام؟", en: "How long does recruitment take?" }, a: { ar: `المدة المتوقعة من ${duration.expectedMin} إلى ${duration.expectedMax} يومًا، وهي تقديرية. المدة المحددة للطلب ${duration.configured} يومًا.`, en: `We expect ${duration.expectedMin} to ${duration.expectedMax} days. This is an estimate. The period set for each order is ${duration.configured} days.` } },
  { q: { ar: "هل يُتخذ القرار آليًا؟", en: "Are decisions automated?" }, a: { ar: "لا. يرتب النظام السير حسب المهارة والخبرة واللغة، وأنت تختار. ولا يُعتمد ملخص مقابلة قبل أن يراجعه شخص.", en: "No. CVs are ranked by skill, experience and language, and you choose. No interview summary is approved until a person has reviewed it." } },
  { q: { ar: "هل يمكنني تقديم طلب حقيقي هنا؟", en: "Can I place a real order here?" }, a: { ar: "ليس بعد. الموقع للعرض ببيانات افتراضية. لطلب حقيقي اتصل بنا أو راسلنا على واتساب.", en: "Not yet. This site is a demonstration with sample data. For a real order, call us or send a WhatsApp message." } },
];
const photoIndex: Record<string,number> = { assistant:1, cvs:2, matching:3, interviews:4, translation:5, summaries:6, orders:7, portal:8, videos:9, pwa:10 };
function PhotoTile({index}:{index:number}) {
  return <div aria-hidden="true" className="gemat-photo-tile" style={{backgroundPosition:`${(index%4)*100/3}% ${Math.floor(index/4)*50}%`}}/>;
}
export default function Home() {
  const { ar, t } = useLang();
  return <Shell><main className="gemat-home">
    <section className="gemat-hero" aria-labelledby="gemat-hero-title"><div className="wrap gemat-hero-grid">
      <div className="gemat-hero-copy">
        <p className="gemat-kicker">{ar ? "شركة قمة الاختيار للاستقدام" : "GEMAT ALEKHTIAR RECRUITMENT COMPANY"}</p>
        <h1 id="gemat-hero-title">{ar ? "اختيارك الأمثل لراحة أسرتك" : "Your ideal choice for your family’s comfort"}</h1>
        <p className="gemat-hero-description">{ar ? "حلول استقدام متكاملة وتجربة رقمية متطورة. اكتشف خدماتنا واختر ما يناسب احتياجات أسرتك، مع فريق يرافقك في كل خطوة." : "Integrated recruitment solutions and a modern digital experience. Explore our services and find what suits your household, with a team that guides you at every step."}</p>
        <div className="row"><a className="btn gold" href="/orders">{ar ? "ابدأ طلبًا تجريبيًا" : "Start a sample order"}</a><a className="btn ghost" href="/matching">{ar ? "استعرض المرشحات" : "Explore candidates"}</a></div>
        <a className="gemat-hero-contact" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{ar ? "تواصل مع فريقنا عبر واتساب" : "Contact our team on WhatsApp"}</a>
      </div>
      <div className="gemat-hero-media" role="img" aria-label={ar ? "مشهد تمثيلي لخدمات الاستقدام المنزلية" : "Illustrative scene of domestic recruitment services"}><PhotoTile index={0}/></div>
    </div></section>
    <section className="wrap gemat-prices" id="prices" aria-label={ar ? "الأسعار والمدة" : "Prices and timing"}>
      <div className="gemat-section-heading"><h2>{ar ? "دول الاستقدام" : "Recruitment countries"}</h2><p>{ar ? "اختر وجهتك واطّلع على التكلفة والمدة المتوقعة." : "Choose a country and view the cost and estimated timing."}</p></div>
      <ul className="gemat-country-grid">{countryCodes.map(c => <li key={c}><div className="gemat-country-top"><span className="gemat-flag" aria-hidden="true">{c === "ph" ? "🇵🇭" : c === "et" ? "🇪🇹" : "🇧🇩"}</span><h3>{t(countries[c])}</h3></div><p className="gemat-price"><b className="num">{sar(countries[c].price)}</b> {ar ? "ريال سعودي" : "SAR"}</p><p className="when">{ar ? `المدة المتوقعة ${duration.expectedMin}–${duration.expectedMax} يومًا` : `Expected in ${duration.expectedMin}–${duration.expectedMax} days`}</p><a className="btn light small" href={`/orders?country=${c}`} aria-label={`${ar ? "اطلب من" : "Order from"} ${t(countries[c])}`}>{ar ? "اطلب" : "Order"}</a></li>)}</ul>
      <p className="gemat-price-note">{ar ? `الأسعار شاملة ضريبة القيمة المضافة ولا تشمل التأمين. المدة تقديرية، والمدة المحددة للطلب ${duration.configured} يومًا.` : `Prices include VAT and exclude insurance. Times are estimates; the period set for each order is ${duration.configured} days.`}</p>
    </section>
    <section className="gemat-services" id="services"><div className="wrap">
      <div className="gemat-section-heading"><h2>{ar ? "خدماتنا المتكاملة" : "Our integrated services"}</h2><p>{ar ? "تجربة رقمية تجمع خدمات الاستقدام الذكية في مكان واحد." : "A digital experience that brings smart recruitment services together."}</p></div>
      {serviceGroups.map(g => <section className="gemat-service-group" key={g.title.en}><h3>{t(g.title)}</h3><ul className="gemat-service-grid">{g.items.map(s => <li key={s.id}><a className="service gemat-service-card" href={s.href} data-service={s.id}><div className="gemat-card-photo"><PhotoTile index={photoIndex[s.id] ?? 11}/></div><div className="gemat-card-body"><Icon name={s.icon}/><div><b>{s.id === "assistant" ? (ar ? "المساعد الذكي" : "Smart assistant") : s.id === "matching" ? (ar ? "البحث والمطابقة الذكية" : "Smart matching") : t(s.title)}</b><p>{s.id === "interviews" ? (ar ? "جرّب تجربة المقابلات بالصوت والصورة" : "Try the video interview experience") : s.id === "translation" ? (ar ? "عبارات بخمس لغات وترجمة عربية وإنجليزية تجريبية" : "Five-language phrases and Arabic–English translation preview") : t(s.text)}</p></div><span className="gemat-card-link">{ar ? "استكشف الخدمة" : "Explore service"} <span aria-hidden="true">←</span></span></div></a></li>)}</ul></section>)}
    </div></section>
    <section className="tour"><div className="wrap"><h2>{ar ? "رحلة الطلب من البداية إلى الوصول" : "Your order, from start to arrival"}</h2>
      <ol>{steps.map(d => <li key={d.href}><a href={d.href}>{t(d.title)}</a><span>{t(d.text)}</span></li>)}</ol>
      <p>{ar ? "جرّب الرحلة بطلب افتراضي. يبقى في هذه النافذة ويُحذف عند إغلاقها." : "Try it with a sample order. It stays in this browser tab and is cleared when you close it."}</p></div></section>
    <section className="wrap block faq"><h2>{ar ? "أسئلة قبل أن تبدأ" : "Before you start"}</h2><div>{faq.map(f => <details key={f.q.en}><summary>{t(f.q)}</summary><p>{t(f.a)}</p></details>)}</div></section>
    <section className="contact" id="contact"><div className="wrap"><div><h2>{ar ? "تحدث مع فريق الشركة" : "Talk to the company team"}</h2><p>{ar ? "للطلبات والاستفسارات الحقيقية، تواصل معنا مباشرة." : "For real orders and enquiries, contact us directly."}</p></div>
      <div className="row"><a className="btn gold" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{ar ? "واتساب" : "WhatsApp"}</a><a className="btn ghost" href={`tel:${contact.phone}`} dir="ltr">{contact.phone}</a></div></div></section>
  </main></Shell>;
}
