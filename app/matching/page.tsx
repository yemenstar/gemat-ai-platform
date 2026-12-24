"use client";
import OrderPicker from "../../components/OrderPicker";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
import { skills, voices } from "../../lib/catalog";
import { actions, rank, useDemo } from "../../lib/demo";
export default function Matching() {
  const { t, ar } = useLang(), s = useDemo();
  const open = s.orders.filter(o => o.stage <= 1);
  const order = open.find(o => o.id === s.activeId) ?? open[0];
  return <Page title={{ ar: "المطابقة", en: "Matching" }} intro={{ ar: "تُرتّب السير حسب ما طلبته، وترى سبب كل درجة. القرار لك.", en: "CVs are ranked against what you asked for, with the reason for each score. The choice is yours." }} limits={{ ar: "السير افتراضية. تعتمد الدرجة على المهارة والخبرة واللغة فقط، ولا تستخدم العمر أو الديانة أو الصورة.", en: "The CVs are fictitious. Scores use skill, experience and language only, never age, religion or photo." }}>
    {!order ? <section className="panel"><p>{ar ? "لا توجد طلبات مفتوحة للمطابقة." : "There are no open orders to match."}</p><a className="btn" href="/orders">{ar ? "أنشئ طلبًا" : "Create an order"}</a></section> : <>
      <section className="panel"><OrderPicker orders={open} value={order.id} /></section>
      <ol className="ranked">{rank(s.cvs, order.country, order.skill, order.minYears).map(({ cv, total, parts }) => { const chosen = order.cvId === cv.id; return <li key={cv.id} className={chosen ? "panel chosen" : "panel"} data-testid="match">
        <div className="score"><b className="num">{total}</b><small>{ar ? "من 100" : "of 100"}</small></div>
        <div><h2 dir="ltr">{cv.id}</h2><p>{cv.skills.map(x => t(skills[x])).join(ar ? "، " : ", ")} · {ar ? `الخبرة بالسنوات: ${cv.years}` : `${cv.years} ${cv.years === 1 ? "year" : "years"}`} · {cv.languages.map(x => t(voices[x])).join(ar ? "، " : ", ")}</p>
          <dl className="facts">{parts.map(p => <div key={p.label.en}><dt>{t(p.label)}</dt><dd className="num" dir="ltr">{p.got} / {p.of}</dd></div>)}</dl></div>
        <button className={chosen ? "btn light" : "btn"} disabled={chosen} onClick={() => actions.chooseCv(order.id, cv.id)}>{chosen ? (ar ? "تم الاختيار" : "Chosen") : (ar ? "اختر هذه السيرة" : "Choose this CV")}</button></li>; })}</ol>
      {order.cvId && <p className="next" role="status">{ar ? "السيرة المختارة:" : "Chosen CV:"} <b dir="ltr">{order.cvId}</b> <a className="btn" href="/interviews">{ar ? "انتقل إلى المقابلة" : "Go to the interview"}</a></p>}
    </>}
  </Page>;
}
