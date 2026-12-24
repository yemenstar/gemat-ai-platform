"use client";
import { useState } from "react";
import { saveConsent, useConsent } from "../lib/consent";
import { useLang } from "./Lang";
/** Shown until the visitor chooses, and again when they reopen their choices from the footer. */
export default function ConsentBar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { ar } = useLang(), consent = useConsent();
  const [custom, setCustom] = useState(false), [language, setLanguage] = useState<boolean | null>(null), [models, setModels] = useState<boolean | null>(null);
  if (consent === undefined || (consent && !open)) return null;
  const lang = language ?? consent?.language ?? false, model = models ?? consent?.models ?? false;
  const save = (l: boolean, m: boolean) => { saveConsent({ language: l, models: m }); setCustom(false); setLanguage(null); setModels(null); onClose(); };
  return <section className="consent" aria-label={ar ? "خيارات الخصوصية" : "Privacy choices"}><div className="wrap">
    <div><h2>{ar ? "خصوصيتك باختيارك" : "Your privacy, your choice"}</h2>
      <p>{ar ? "لا نستخدم ملفات تتبع أو إعلانات. نطلب موافقتك على ميزتين اختياريتين فقط: حفظ لغتك، وتنزيل ملفات الترجمة من موقع خارجي." : "We use no tracking or advertising. We ask your permission for two optional features only: remembering your language, and downloading translation files from an outside site."} <a href="/privacy">{ar ? "مسودة إشعار الخصوصية" : "Draft privacy notice"}</a></p>
      {(custom || open) && <fieldset><legend className="sr">{ar ? "الميزات الاختيارية" : "Optional features"}</legend>
        <p className="tick">{ar ? "الضروري: حفظ هذا الاختيار، والطلب التجريبي حتى تغلق النافذة. يعمل دائمًا." : "Necessary: storing this choice, and your sample order until you close the tab. Always on."}</p>
        <label className="tick"><input type="checkbox" checked={lang} onChange={e => setLanguage(e.target.checked)} />{ar ? "تذكّر لغتي على هذا الجهاز" : "Remember my language on this device"}</label>
        <label className="tick"><input type="checkbox" checked={model} onChange={e => setModels(e.target.checked)} />{ar ? "السماح بتنزيل ملفات الترجمة من Hugging Face عند استخدامها. يظهر لذلك الموقع عنوان IP الخاص بك، ولا يصله نصك أو صوتك." : "Allow translation files to download from Hugging Face when I use them. That site sees your IP address, but not your text or audio."}</label></fieldset>}</div>
    <div className="row">{custom || open ? <button className="btn" onClick={() => save(lang, model)}>{ar ? "احفظ اختياري" : "Save my choices"}</button> : <><button className="btn light" onClick={() => save(false, false)}>{ar ? "الضروري فقط" : "Necessary only"}</button><button className="btn light" onClick={() => save(true, true)}>{ar ? "أوافق على الاختياري" : "Allow optional"}</button><button className="btn light" onClick={() => setCustom(true)}>{ar ? "أختار بنفسي" : "Let me choose"}</button></>}</div>
  </div></section>;
}
