"use client";
import { useState } from "react";
import OrderPicker from "../../components/OrderPicker";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
import { voices, type Text } from "../../lib/catalog";
import { actions, candidateVoice, useDemo, type Order, type Rating } from "../../lib/demo";
import { interview } from "../../lib/phrasebook";
const ratingText: Record<Rating, Text> = { shown: { ar: "واضح في الإجابة", en: "Clear in the answer" }, partial: { ar: "جزئي", en: "Partly" }, followup: { ar: "يحتاج متابعة", en: "Needs follow-up" } };
function Review({ order }: { order: Order }) {
  const { t, ar, lang } = useLang();
  const done = !!order.ratings;
  const [draft, setDraft] = useState<Record<string, Rating>>({}), [checked, setChecked] = useState(false);
  const values = order.ratings ?? draft, voice = candidateVoice(order), complete = interview.every(x => values[x.id]);
  return <section className="panel print-area" aria-label={ar ? "ملخص المقابلة" : "Interview summary"}>
    <h2><span dir="ltr">{order.id} · {order.cvId}</span> <span className={done ? "tag ok" : "tag"} data-testid="summary-state">{done ? (ar ? "معتمد بشريًا" : "Approved by a person") : (ar ? "مسودة" : "Draft")}</span></h2>
    <ol className="review">{interview.map(x => <li key={x.id}><h3>{t(x.topic)}</h3><p><small>{ar ? "السؤال" : "Question"}</small>{x.q[lang]}</p><p><small>{ar ? "الجواب المترجم" : "Translated answer"}</small>{x.a[lang]}</p><p className="foreign" lang={voices[voice].tag} dir="auto">{x.a[voice]}</p>
      {done ? <p><b>{t(ratingText[values[x.id]])}</b></p> : <label className="field">{ar ? "تقييم المراجع" : "Reviewer’s rating"}<select value={values[x.id] ?? ""} onChange={e => { setDraft({ ...draft, [x.id]: e.target.value as Rating }); setChecked(false); }}><option value="" disabled>{ar ? "اختر بعد القراءة" : "Choose after reading"}</option>{(Object.keys(ratingText) as Rating[]).map(r => <option key={r} value={r}>{t(ratingText[r])}</option>)}</select></label>}</li>)}</ol>
    {done ? <div className="row no-print"><button className="btn" onClick={() => window.print()}>{ar ? "اطبع أو احفظ PDF" : "Print or save as PDF"}</button><a className="btn light" href="/portal">{ar ? "تابع الطلب" : "Follow the order"}</a></div>
      : <><label className="tick"><input type="checkbox" disabled={!complete} checked={checked} onChange={e => setChecked(e.target.checked)} />{ar ? "قرأت الإجابات الأصلية وترجمتها وتحققت منها" : "I have read and checked the original answers and their translations"}</label><button className="btn" disabled={!complete || !checked} onClick={() => actions.approveSummary(order.id, draft)}>{ar ? "اعتمد الملخص" : "Approve summary"}</button></>}
  </section>;
}
export default function Summaries() {
  const { ar } = useLang(), s = useDemo();
  const list = s.orders.filter(o => o.interviewed), order = list.find(o => o.id === s.activeId) ?? list.find(o => !o.ratings) ?? list[0];
  return <Page title={{ ar: "ملخصات المقابلات", en: "Interview summaries" }} intro={{ ar: "اقرأ كل إجابة بلغتها الأصلية وبترجمتها، ثم قيّمها واعتمد الملخص.", en: "Read each answer in its original language and in translation, rate it, then approve the summary." }} limits={{ ar: "الإجابات أمثلة ثابتة. لا يتضمن الملخص توصية قبول أو رفض.", en: "The answers are fixed examples. The summary makes no hire or reject recommendation." }}>
    {order ? <><section className="panel no-print"><OrderPicker orders={list} value={order.id} /></section><Review key={order.id} order={order} /></> : <section className="panel"><p>{ar ? "لا توجد مقابلات مكتملة." : "No interviews have been completed."}</p><a className="btn" href="/interviews">{ar ? "ابدأ مقابلة" : "Start an interview"}</a></section>}
  </Page>;
}
