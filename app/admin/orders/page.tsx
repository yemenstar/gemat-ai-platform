"use client";
import Link from "next/link";
import { useLang } from "../../../components/Lang";
import { PageBody } from "../../../components/Shell";
import { countries, skills } from "../../../lib/catalog";
import { actions, LAST_STAGE, stages, useDemo } from "../../../lib/demo";
export default function AdminDemo() {
  const { t, ar } = useLang(), s = useDemo();
  return <PageBody title={{ ar: "الطلبات", en: "Orders" }} intro={{ ar: "انقل الطلبات بين المراحل. لا يبدأ التعاقد قبل اعتماد ملخص المقابلة.", en: "Move orders through their stages. Contracts cannot start until the interview summary is approved." }} limits={{ ar: "طلبات افتراضية محفوظة في هذه النافذة فقط، ومنفصلة عن بيانات لوحة المدير.", en: "Sample orders held in this tab only, separate from the manager console data." }}>
    <section className="panel"><div className="table-scroll"><table className="data"><thead><tr><th scope="col">{ar ? "الطلب" : "Order"}</th><th scope="col">{ar ? "الدولة والمهارة" : "Country and skill"}</th><th scope="col">{ar ? "المرحلة" : "Stage"}</th><th scope="col">{ar ? "اليوم" : "Day"}</th><th scope="col">{ar ? "الإجراء" : "Action"}</th></tr></thead>
      <tbody>{s.orders.map(o => <tr key={o.id} data-order={o.id}><th scope="row" dir="ltr">{o.id}</th><td>{t(countries[o.country])} · {t(skills[o.skill])}</td><td data-testid="stage">{t(stages[o.stage].name)}</td><td className="num">{o.day}</td><td>{o.stage === LAST_STAGE ? (ar ? "مكتمل" : "Complete") : o.stage >= 3 ? <button className="btn small" onClick={() => actions.advance(o.id)}>{ar ? "انقل إلى" : "Move to"} {t(stages[o.stage + 1].name)}</button> : <span>{ar ? "بانتظار العميل: " : "Waiting for the customer: "}{t(stages[o.stage].next)}</span>}</td></tr>)}</tbody></table></div>
      <div className="row"><Link className="btn light" href="/admin/reports">{ar ? "التقارير" : "Reports"}</Link><button className="btn light" onClick={actions.reset}>{ar ? "أعد البيانات الأصلية" : "Reset sample data"}</button></div></section></PageBody>;
}
