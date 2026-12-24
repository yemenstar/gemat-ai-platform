"use client";
import { useState } from "react";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
import { contact, NOTICE_VERSION, RETENTION_DAYS, type Text } from "../../lib/catalog";
const topics: Text[] = [{ ar: "الأسعار والمدة", en: "Prices and timing" }, { ar: "طلب استقدام جديد", en: "A new recruitment order" }, { ar: "متابعة طلب", en: "Following an order" }];
type Receipt = { topic: number; marketing: boolean; at: Date };
/** Shows how consent will be collected. Nothing here can be typed in, sent or stored. */
export default function Enquiry() {
  const { ar, t } = useLang();
  const [topic, setTopic] = useState(0), [agree, setAgree] = useState(false), [marketing, setMarketing] = useState(false), [receipt, setReceipt] = useState<Receipt | null>(null), [withdrawn, setWithdrawn] = useState(false);
  const day = (d: Date) => d.toLocaleDateString(ar ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { dateStyle: "long" });
  const deleteBy = receipt && new Date(receipt.at.getTime() + RETENTION_DAYS * 86400000);
  const clear = () => { setReceipt(null); setAgree(false); setMarketing(false); };
  return <Page title={{ ar: "الاستفسار والموافقة", en: "Enquiry and consent" }} intro={{ ar: "شاهد ما سنطلبه منك، ولماذا، وكم نحتفظ به.", en: "See what we would ask for, why, and how long we would keep it." }} limits={{ ar: "النموذج للعرض. لا يقبل بيانات حقيقية ولا يرسل أو يحفظ شيئًا.", en: "This form is for show. It accepts no real details, and sends and stores nothing." }}>
    <div className="split">{receipt ? <section className="panel receipt" role="status"><h2>{ar ? "سجل الموافقة النموذجي" : "Sample consent record"}</h2><dl>
      <div><dt>{ar ? "الموضوع" : "Topic"}</dt><dd>{t(topics[receipt.topic])}</dd></div>
      <div><dt>{ar ? "الرد على الاستفسار" : "Answering the enquiry"}</dt><dd>{ar ? "موافق" : "Agreed"}</dd></div>
      <div><dt>{ar ? "العروض والتسويق" : "Offers and marketing"}</dt><dd data-testid="marketing">{receipt.marketing ? (ar ? "موافق" : "Agreed") : (ar ? "غير موافق" : "Not agreed")}</dd></div>
      <div><dt>{ar ? "نسخة الإشعار" : "Notice version"}</dt><dd dir="ltr">{NOTICE_VERSION}</dd></div>
      <div><dt>{ar ? "وقت الموافقة" : "Agreed on"}</dt><dd>{day(receipt.at)}</dd></div>
      <div><dt>{ar ? "آخر موعد للحذف لو أُغلق اليوم دون عقد" : "Latest deletion date if closed today without a contract"}</dt><dd data-testid="delete-by" data-iso={deleteBy!.toISOString().slice(0, 10)}>{day(deleteBy!)}</dd></div></dl>
      <button className="btn" onClick={() => { clear(); setWithdrawn(true); }}>{ar ? "اسحب الموافقة" : "Withdraw consent"}</button></section>
      : <form className="panel" onSubmit={e => { e.preventDefault(); setWithdrawn(false); setReceipt({ topic, marketing, at: new Date() }); }}>
        <div className="fields"><label className="field">{ar ? "الاسم" : "Name"}<input value={ar ? "عميل افتراضي" : "Sample customer"} disabled readOnly /></label><label className="field">{ar ? "الجوال" : "Mobile"}<input value="05X XXX XXXX" dir="ltr" disabled readOnly /></label>
          <label className="field wide">{ar ? "موضوع الاستفسار" : "Enquiry topic"}<select value={topic} onChange={e => setTopic(Number(e.target.value))}>{topics.map((x, i) => <option key={x.en} value={i}>{t(x)}</option>)}</select></label></div>
        <fieldset><legend>{ar ? "موافقتك" : "Your consent"}</legend>
          <label className="tick"><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} /><span>{ar ? "أوافق على استخدام اسمي ورقمي للرد على هذا الاستفسار، كما في " : "I agree to the use of my name and number to answer this enquiry, as described in the "}<a href="/privacy">{ar ? "مسودة إشعار الخصوصية" : "draft privacy notice"}</a>{ar ? ". (مطلوب)" : ". (Required)"}</span></label>
          <label className="tick"><input type="checkbox" checked={marketing} onChange={e => setMarketing(e.target.checked)} />{ar ? "أوافق على استلام العروض. يمكنني الرفض دون أن يتأثر استفساري. (اختياري)" : "I agree to receive offers. I can say no without affecting my enquiry. (Optional)"}</label></fieldset>
        <button className="btn" disabled={!agree}>{ar ? "اعرض سجل الموافقة" : "Show the consent record"}</button>
        {withdrawn && <p role="status">{ar ? "سُحبت الموافقة ومُسح السجل النموذجي." : "Consent withdrawn. The sample record has been cleared."}</p>}</form>}
      <section className="panel"><h2>{ar ? "كم نحتفظ بها؟" : "How long would we keep it?"}</h2><p>{ar ? `نحذف الاستفسار المغلق الذي لم ينتج عنه عقد خلال مدة أقصاها ${RETENTION_DAYS} يومًا من إغلاقه، ما لم يوجب النظام غير ذلك.` : `We would delete a closed enquiry that did not lead to a contract within a maximum of ${RETENTION_DAYS} days of closing, unless the law requires otherwise.`}</p><h2>{ar ? "لديك استفسار حقيقي؟" : "Have a real enquiry?"}</h2><div className="row"><a className="btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{ar ? "واتساب" : "WhatsApp"}</a><a className="btn light" href={`tel:${contact.phone}`} dir="ltr">{contact.phone}</a></div></section></div>
  </Page>;
}
