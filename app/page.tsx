"use client";
import Image from "next/image";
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
export default function Home() {
  const { ar, t } = useLang();
  return <Shell><main>
    <section className="hero"><div className="wrap hero-grid">
      <div className="hero-copy">
        <h1>{ar ? "استقدم من ثلاث دول، بسعر واضح ومدة معلومة" : "Recruit from three countries, with clear prices and timing"}</h1>
        <p>{ar ? "من اختيار السيرة إلى الوصول: مطابقة ومقابلة مترجمة ومتابعة للطلب في مكان واحد." : "From choosing a CV to arrival: matching, a translated interview and order tracking in one place."}</p>
        <div className="row"><a className="btn gold" href="/orders">{ar ? "ابدأ طلبًا تجريبيًا" : "Start a sample order"}</a><a className="btn ghost" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{ar ? "راسلنا على واتساب" : "Message us on WhatsApp"}</a></div>
      </div>
      <div className="hero-mark"><Image className="hero-logo" src="/gemat-logo.webp" alt={ar ? "شعار شركة قمة الاختيار للاستقدام" : "GEMAT ALEKHTIAR logo"} width={300} height={300} priority /></div>
      <section className="board" id="prices" aria-label={ar ? "الأسعار والمدة" : "Prices and timing"}>
        <ul>{countryCodes.map(c => <li key={c}><h2>{t(countries[c])}</h2><p><b className="num">{sar(countries[c].price)}</b> {ar ? "ريال" : "SAR"}</p><p className="when">{ar ? `المدة المتوقعة ${duration.expectedMin}–${duration.expectedMax} يومًا` : `Expected in ${duration.expectedMin}–${duration.expectedMax} days`}</p><a className="btn light small" href={`/orders?country=${c}`} aria-label={`${ar ? "اطلب من" : "Order from"} ${t(countries[c])}`}>{ar ? "اطلب" : "Order"}</a></li>)}</ul>
        <p>{ar ? `الأسعار شاملة ضريبة القيمة المضافة ولا تشمل التأمين. المدة تقديرية، والمدة المحددة للطلب ${duration.configured} يومًا.` : `Prices include VAT and exclude insurance. Times are estimates; the period set for each order is ${duration.configured} days.`}</p>
      </section>
    </div></section>
    <section className="wrap block" id="services"><h2>{ar ? "خدماتنا المتكاملة" : "Our integrated services"}</h2>
      <div className="groups">{serviceGroups.map(g => <section key={g.title.en}><h3>{t(g.title)}</h3><ul>{g.items.map(s => <li key={s.id}><a className="service" href={s.href} data-service={s.id}><Icon name={s.icon} /><span><b>{t(s.title)}</b><span>{t(s.text)}</span></span></a></li>)}</ul></section>)}</div>
    </section>
    <section className="tour"><div className="wrap"><h2>{ar ? "رحلة الطلب من البداية إلى الوصول" : "Your order, from start to arrival"}</h2>
      <ol>{steps.map(d => <li key={d.href}><a href={d.href}>{t(d.title)}</a><span>{t(d.text)}</span></li>)}</ol>
      <p>{ar ? "جرّب الرحلة بطلب افتراضي. يبقى في هذه النافذة ويُحذف عند إغلاقها." : "Try it with a sample order. It stays in this browser tab and is cleared when you close it."}</p></div></section>
    <section className="wrap block faq"><h2>{ar ? "أسئلة قبل أن تبدأ" : "Before you start"}</h2><div>{faq.map(f => <details key={f.q.en}><summary>{t(f.q)}</summary><p>{t(f.a)}</p></details>)}</div></section>
    <section className="contact" id="contact"><div className="wrap"><div><h2>{ar ? "تحدث مع فريق الشركة" : "Talk to the company team"}</h2><p>{ar ? "للطلبات والاستفسارات الحقيقية، تواصل معنا مباشرة." : "For real orders and enquiries, contact us directly."}</p></div>
      <div className="row"><a className="btn gold" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{ar ? "واتساب" : "WhatsApp"}</a><a className="btn ghost" href={`tel:${contact.phone}`} dir="ltr">{contact.phone}</a></div></div></section>
  </main></Shell>;
}
