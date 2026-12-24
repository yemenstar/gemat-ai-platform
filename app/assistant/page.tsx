"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
import type { Answer } from "../../lib/assistant";
type Msg = { me: boolean; text: string; link?: Answer["link"] };
export default function Assistant() {
  const { ar, lang } = useLang();
  const [log, setLog] = useState<Msg[]>([]), [text, setText] = useState(""), [busy, setBusy] = useState(false), end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [log]);
  async function ask(q: string) {
    if (!q.trim() || busy) return;
    setBusy(true); setText(""); setLog(l => [...l, { me: true, text: q.trim() }]);
    try {
      const r = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q, language: lang }) });
      if (!r.ok) throw Error();
      const a: Answer = await r.json();
      setLog(l => [...l, { me: false, text: a.reply, link: a.link }]);
    } catch { setLog(l => [...l, { me: false, text: ar ? "تعذر إرسال السؤال. تحقق من الاتصال ثم أعد المحاولة." : "The question could not be sent. Check your connection and try again." }]); setText(q); }
    finally { setBusy(false); }
  }
  const quick = ar ? ["كم سعر الاستقدام؟", "كم تستغرق المدة؟", "هل السعر يشمل التأمين؟", "كيف أتابع طلبي؟"] : ["What are the prices?", "How long does it take?", "Is insurance included?", "How do I track my order?"];
  return <Page title={{ ar: "المساعد", en: "Assistant" }} intro={{ ar: "اسأل عن الأسعار أو المدة أو الدول أو خطوات الطلب.", en: "Ask about prices, timing, countries or the order steps." }} limits={{ ar: "إجابات معدّة مسبقًا، ولا تُحفظ الأسئلة.", en: "Answers are prepared in advance. Questions are not stored." }}>
    <section className="panel chat" aria-label={ar ? "المحادثة" : "Conversation"}>
      <div className="row">{quick.map(q => <button key={q} className="btn light small" disabled={busy} onClick={() => ask(q)}>{q}</button>)}</div>
      <div className="chat-log" role="log" data-testid="chat-log">{log.map((m, i) => <div key={i} className={m.me ? "msg me" : "msg"}><p>{m.text}</p>{m.link && <a href={m.link.href}>{m.link.label}</a>}</div>)}<div ref={end} /></div>
      <form className="row" onSubmit={(e: FormEvent) => { e.preventDefault(); void ask(text); }}><label className="field grow">{ar ? "سؤالك" : "Your question"}<input value={text} maxLength={200} onChange={e => setText(e.target.value)} autoComplete="off" /></label><button className="btn" disabled={busy || !text.trim()}>{ar ? "إرسال" : "Send"}</button></form>
    </section></Page>;
}
