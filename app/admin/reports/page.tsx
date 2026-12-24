"use client";
import { useLang } from "../../../components/Lang";
import { PageBody } from "../../../components/Shell";
import { countries, countryCodes, sar, skills } from "../../../lib/catalog";
import { LAST_STAGE, stages, useDemo } from "../../../lib/demo";
export default function Reports() {
  const { t, ar, lang } = useLang(), s = useDemo(), n = s.orders.length;
  const figures: [string, number][] = [[ar ? "الطلبات" : "Orders", n], [ar ? "المقابلات المكتملة" : "Interviews completed", s.orders.filter(o => o.interviewed).length], [ar ? "الملخصات المعتمدة" : "Summaries approved", s.orders.filter(o => o.ratings).length], [ar ? "حالات الوصول" : "Arrivals", s.orders.filter(o => o.stage === LAST_STAGE).length]];
  function csv() {
    const rows = [["order", "country", "skill", "stage", "day", "price_sar_vat_incl"], ...s.orders.map(o => [o.id, countries[o.country][lang], skills[o.skill][lang], stages[o.stage].name[lang], o.day, countries[o.country].price])];
    // The byte-order mark lets Excel open the Arabic text correctly.
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
    a.href = url; a.download = "gemat-demo-report.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  const rows = (title: string, data: [string, number, string?][]) => <section className="panel"><h2>{title}</h2><table className="bars"><tbody>{data.map(([label, v, extra]) => <tr key={label}><th scope="row">{label}</th><td><i style={{ inlineSize: `${n ? (v / n) * 100 : 0}%` }} /></td><td className="num">{v}{extra && <small> · {extra}</small>}</td></tr>)}</tbody></table></section>;
  return <PageBody title={{ ar: "التقارير", en: "Reports" }} intro={{ ar: "أرقام الطلبات في هذه النافذة، وتتغير كلما نقلت طلبًا.", en: "Figures for the orders in this tab. They change as you move orders along." }} limits={{ ar: "الأرقام من بيانات افتراضية ولا تمثل أداء الشركة.", en: "Figures come from sample data and do not represent company performance." }}>
    <div className="print-area"><dl className="figures">{figures.map(([l, v]) => <div key={l}><dt>{l}</dt><dd className="num">{v}</dd></div>)}</dl>
      <div className="split even">{rows(ar ? "الطلبات حسب المرحلة" : "Orders by stage", stages.map((x, i) => [t(x.name), s.orders.filter(o => o.stage === i).length]))}
        {rows(ar ? "الطلبات والقيمة حسب الدولة" : "Orders and value by country", countryCodes.map(c => { const k = s.orders.filter(o => o.country === c).length; return [t(countries[c]), k, `${sar(k * countries[c].price)} ${ar ? "ريال" : "SAR"}`]; }))}</div></div>
    <div className="row"><button className="btn" onClick={csv}>{ar ? "نزّل CSV" : "Download CSV"}</button><button className="btn light" onClick={() => window.print()}>{ar ? "اطبع أو احفظ PDF" : "Print or save as PDF"}</button></div></PageBody>;
}
