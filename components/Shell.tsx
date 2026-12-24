"use client";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { contact, services, type Text } from "../lib/catalog";
import ConsentBar from "./ConsentBar";
import { useLang } from "./Lang";

const main = ["orders", "matching", "interviews", "translation", "portal"];
export function DemoBar() {
  const { ar } = useLang();
  return <p className="preview-bar">{ar ? "نسخة التقييم الداخلي • للموظفين والإدارة • بيانات افتراضية فقط" : "Internal review • Staff and management • Sample data only"}</p>;
}
export function Brand({ href = "/" }: { href?: string }) {
  return <a className="brand" href={href}><Image src="/gemat-logo.webp" alt="" width={60} height={60} /><span><b lang="ar" dir="rtl">شركة قمة الاختيار للاستقدام</b><small lang="en" dir="ltr">GEMAT ALEKHTIAR RECRUITMENT COMPANY</small></span></a>;
}
export function LangButton() {
  const { ar, toggle } = useLang();
  return <button className="btn light small" onClick={toggle} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</button>;
}
export default function Shell({ children }: { children: ReactNode }) {
  const { ar, t } = useLang();
  const [open, setOpen] = useState(false), [choices, setChoices] = useState(false);
  return <>
    <DemoBar />
    <header className="site-head"><div className="wrap">
      <Brand />
      <nav className="head-links" aria-label={ar ? "الروابط الرئيسية" : "Main"}>{main.map(id => { const s = services.find(x => x.id === id)!; return <a key={id} href={s.href}>{t(s.title)}</a>; })}</nav>
      <a className="btn gold small" href="/evaluation">{ar ? "إرسال التقييم" : "Submit feedback"}</a>
      <LangButton />
      <button className="btn small" aria-expanded={open} aria-controls="all-services" onClick={() => setOpen(!open)}>{ar ? "كل الخدمات" : "All services"}</button>
    </div>
    {open && <nav id="all-services" className="menu" aria-label={ar ? "كل الخدمات" : "All services"}><div className="wrap">{services.map(s => <a key={s.id} href={s.href}>{t(s.title)}</a>)}<a href="/enquiry">{ar ? "الاستفسار والموافقة" : "Enquiry and consent"}</a></div></nav>}
    </header>
    {children}
    <footer className="site-foot"><div className="wrap">
      <div><b lang="ar">شركة قمة الاختيار للاستقدام</b><p lang="en" dir="ltr">GEMAT ALEKHTIAR RECRUITMENT COMPANY</p><p>{ar ? "الاستقدام من الفلبين وإثيوبيا وبنجلاديش." : "Recruitment from the Philippines, Ethiopia and Bangladesh."}</p></div>
      <ul><li><a href={`tel:${contact.phone}`} dir="ltr">{contact.phone}</a></li><li><a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{ar ? "واتساب" : "WhatsApp"} <span dir="ltr">{contact.mobile}</span></a></li><li><a href="/enquiry">{ar ? "الاستفسار والموافقة" : "Enquiry and consent"}</a></li></ul>
      <ul><li><a href="/privacy">{ar ? "مسودة إشعار الخصوصية" : "Draft privacy notice"}</a></li><li><button className="linkish" onClick={() => setChoices(true)}>{ar ? "خيارات الخصوصية" : "Privacy choices"}</button></li><li><a href="/admin">{ar ? "معاينة الإدارة" : "Manager preview"}</a></li></ul>
    </div></footer>
    <ConsentBar open={choices} onClose={() => setChoices(false)} />
  </>;
}
type Frame = { title: Text; intro: Text; limits?: Text; children: ReactNode };
/** Title, one-line purpose and what is only a demonstration, without the public header and footer. */
export function PageBody({ title, intro, limits, children }: Frame) {
  const { t, ar } = useLang(), name = t(title);
  useEffect(() => { document.title = `${name} | ${ar ? "شركة قمة الاختيار للاستقدام" : "GEMAT ALEKHTIAR RECRUITMENT COMPANY"}`; }, [name, ar]);
  return <main className="wrap page">
    <h1>{name}</h1><p className="lead">{t(intro)}</p>
    {limits && <p className="limits"><b>{ar ? "للعرض: " : "Demonstration: "}</b>{t(limits)}</p>}
    {children}
  </main>;
}
export const Page = (p: Frame) => <Shell><PageBody {...p} /></Shell>;
