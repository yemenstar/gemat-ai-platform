"use client";
import { useEffect, useState } from "react";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
import { countries, countryCodes, duration, isCountry, sar, skillCodes, skills, type Country, type Skill } from "../../lib/catalog";
import { actions } from "../../lib/demo";
export default function Orders() {
  const { t, ar } = useLang();
  const [country, setCountry] = useState<Country>("ph"), [skill, setSkill] = useState<Skill>("cleaning"), [years, setYears] = useState(2), [ok, setOk] = useState(false), [created, setCreated] = useState<string | null>(null);
  useEffect(() => { const c = new URLSearchParams(location.search).get("country"); if (isCountry(c)) setCountry(c); }, []);
  return <Page title={{ ar: "طلبات الاستقدام", en: "Recruitment orders" }} intro={{ ar: "اختر الدولة والمهارة، وراجع السعر والمدة قبل إنشاء الطلب.", en: "Choose a country and skill, then check the price and timing before you create the order." }} limits={{ ar: "الطلب تجريبي ولا يصل إلى الشركة، ولا يتطلب اسمًا أو رقمًا أو دفعًا.", en: "This is a sample order. It is not sent to the company and needs no name, number or payment." }}>
    {created ? <section className="panel" role="status"><h2>{ar ? "أُنشئ الطلب التجريبي" : "Sample order created"} <span dir="ltr" data-testid="order-id">{created}</span></h2><p>{ar ? "الخطوة التالية: اختيار سيرة مطابقة." : "Next, choose a matching CV."}</p><div className="row"><a className="btn" href="/matching">{ar ? "اعرض السير المطابقة" : "See matching CVs"}</a><button className="btn light" onClick={() => { setCreated(null); setOk(false); }}>{ar ? "طلب آخر" : "Another order"}</button></div></section>
      : <form className="split" onSubmit={e => { e.preventDefault(); setCreated(actions.createOrder(country, skill, years)); }}>
        <section className="panel"><fieldset className="choices"><legend>{ar ? "الدولة" : "Country"}</legend>{countryCodes.map(c => <label key={c}><input type="radio" name="country" value={c} checked={country === c} onChange={() => setCountry(c)} /><span>{t(countries[c])}<b className="num">{sar(countries[c].price)} {ar ? "ريال" : "SAR"}</b></span></label>)}</fieldset>
          <div className="fields"><label className="field">{ar ? "المهارة الأساسية" : "Main skill"}<select value={skill} onChange={e => setSkill(e.target.value as Skill)}>{skillCodes.map(s => <option key={s} value={s}>{t(skills[s])}</option>)}</select></label>
            <label className="field">{ar ? "أقل خبرة مطلوبة" : "Minimum experience"}<select value={years} onChange={e => setYears(Number(e.target.value))}>{[0, 1, 2, 3, 5].map(y => <option key={y} value={y}>{y === 0 ? (ar ? "دون شرط" : "Any") : ar ? `عدد السنوات: ${y}` : `${y} ${y === 1 ? "year" : "years"}`}</option>)}</select></label></div></section>
        <section className="panel receipt" aria-label={ar ? "ملخص الطلب" : "Order summary"}><dl><div><dt>{ar ? "السعر الإجمالي" : "Total price"}</dt><dd><b className="num" data-testid="price">{sar(countries[country].price)}</b> {ar ? "ريال" : "SAR"}</dd></div><div><dt>{ar ? "ضريبة القيمة المضافة" : "VAT"}</dt><dd>{ar ? "مشمولة" : "Included"}</dd></div><div><dt>{ar ? "التأمين" : "Insurance"}</dt><dd>{ar ? "غير مشمول" : "Not included"}</dd></div><div><dt>{ar ? "المدة المتوقعة" : "Expected time"}</dt><dd>{duration.expectedMin}–{duration.expectedMax} {ar ? "يومًا" : "days"}</dd></div><div><dt>{ar ? "المدة المحددة للطلب" : "Period set for the order"}</dt><dd>{duration.configured} {ar ? "يومًا" : "days"}</dd></div></dl>
          <label className="tick"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} />{ar ? "أفهم أن هذا طلب تجريبي" : "I understand this is a sample order"}</label><button className="btn" disabled={!ok}>{ar ? "أنشئ الطلب التجريبي" : "Create sample order"}</button></section>
      </form>}
  </Page>;
}
