"use client";
import { useLang } from "../../components/Lang";
import OrderPicker from "../../components/OrderPicker";
import { Page } from "../../components/Shell";
import { countries, duration, sar, skills } from "../../lib/catalog";
import { LAST_STAGE, nextHref, stages, useDemo } from "../../lib/demo";
export default function Portal() {
  const { t, ar } = useLang(), s = useDemo(), order = s.orders.find(o => o.id === s.activeId) ?? s.orders[0];
  return <Page title={{ ar: "بوابة العميل", en: "Customer portal" }} intro={{ ar: "تابع مرحلة طلبك وما يحتاج إلى قرارك.", en: "See where your order stands and what needs your decision." }} limits={{ ar: "حساب افتراضي، والطلبات والأيام أمثلة.", en: "A sample account. Orders and day counts are examples." }}>
    <section className="panel"><OrderPicker orders={s.orders} value={order.id} /></section>
    <div className="split"><section className="panel"><h2>{ar ? "مراحل الطلب" : "Order stages"}</h2><ol className="track">{stages.map((x, i) => <li key={x.name.en} className={i < order.stage || order.stage === LAST_STAGE ? "done" : i === order.stage ? "now" : ""} aria-current={i === order.stage ? "step" : undefined}><b>{t(x.name)}</b>{i === order.stage && <span>{t(x.next)}</span>}</li>)}</ol>
      {nextHref(order) && <a className="btn" href={nextHref(order)}>{t(stages[order.stage].next)}</a>}</section>
      <section className="panel receipt"><h2 dir="ltr">{order.id}</h2><dl><div><dt>{ar ? "الدولة" : "Country"}</dt><dd>{t(countries[order.country])}</dd></div><div><dt>{ar ? "المهارة" : "Skill"}</dt><dd>{t(skills[order.skill])}</dd></div><div><dt>{ar ? "السيرة" : "CV"}</dt><dd dir="auto">{order.cvId ?? (ar ? "لم تُختر" : "Not chosen")}</dd></div><div><dt>{ar ? "السعر دون التأمين" : "Price, excluding insurance"}</dt><dd><b className="num">{sar(countries[order.country].price)}</b> {ar ? "ريال" : "SAR"}</dd></div><div><dt>{ar ? "الأيام المنقضية" : "Days elapsed"}</dt><dd className="num">{order.day}</dd></div><div><dt>{ar ? "المدة المتوقعة" : "Expected time"}</dt><dd>{duration.expectedMin}–{duration.expectedMax} {ar ? "يومًا" : "days"}</dd></div></dl>{order.interviewed && <a href="/summaries">{ar ? "ملخص المقابلة" : "Interview summary"}</a>}</section></div>
  </Page>;
}
