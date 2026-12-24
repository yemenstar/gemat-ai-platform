"use client";
import { useState } from "react";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
import { countries, countryCodes, skillCodes, skills, voiceCodes, voices, type Country } from "../../lib/catalog";
import { extractCv, sampleCvs } from "../../lib/cv-extract";
import { actions, useDemo } from "../../lib/demo";
type Draft = ReturnType<typeof extractCv>;
const flip = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter(y => y !== x) : [...list, x]);
export default function Cvs() {
  const { t, ar } = useLang(), s = useDemo();
  const [pick, setPick] = useState(sampleCvs[0]), [draft, setDraft] = useState<Draft | null>(null), [ok, setOk] = useState(false), [saved, setSaved] = useState("");
  const change = (d: Partial<Draft>) => { setDraft(x => x && { ...x, ...d }); setOk(false); };
  const valid = draft && draft.country && draft.years !== null && draft.skills.length > 0 && draft.languages.length > 0;
  return <Page title={{ ar: "معالجة السير الذاتية", en: "CV processing" }} intro={{ ar: "حوّل نص السيرة إلى حقول، ثم صححها وأكدها قبل دخولها المطابقة.", en: "Turn CV text into fields, then correct and confirm them before the CV enters matching." }} limits={{ ar: "سير افتراضية فقط، ورفع الملفات متوقف.", en: "Fictitious CVs only. File upload is switched off." }}>
    <div className="split even"><section className="panel"><label className="field">{ar ? "السيرة النموذجية" : "Sample CV"}<select value={pick.id} onChange={e => { setPick(sampleCvs.find(x => x.id === e.target.value)!); setDraft(null); setSaved(""); }}>{sampleCvs.map(x => <option key={x.id} value={x.id}>{ar ? "نموذج" : "Sample"} {x.id} · {t(countries[x.country])}</option>)}</select></label><pre dir="auto">{pick.text}</pre><button className="btn" onClick={() => { setDraft(extractCv(pick.text)); setOk(false); setSaved(""); }}>{ar ? "استخرج البيانات" : "Extract fields"}</button></section>
      <section className="panel" aria-label={ar ? "البيانات المستخرجة" : "Extracted fields"}>{saved ? <p role="status">{ar ? "أضيفت السيرة إلى المطابقة برقم" : "Added to matching as"} <b dir="ltr" data-testid="saved-cv">{saved}</b>. <a href="/matching">{ar ? "افتح المطابقة" : "Open matching"}</a></p>
        : !draft ? <p>{ar ? "ستظهر الحقول هنا بعد الاستخراج." : "The fields appear here after extraction."}</p> : <>
          <div className="fields"><label className="field">{ar ? "الدولة" : "Country"}<select value={draft.country ?? ""} onChange={e => change({ country: e.target.value as Country })}><option value="" disabled>{ar ? "اختر" : "Choose"}</option>{countryCodes.map(c => <option key={c} value={c}>{t(countries[c])}</option>)}</select></label>
            <label className="field">{ar ? "سنوات الخبرة" : "Years of experience"}<input type="number" min={0} max={40} value={draft.years ?? ""} onChange={e => { const n = e.target.valueAsNumber; change({ years: Number.isFinite(n) ? Math.min(40, Math.max(0, Math.round(n))) : null }); }} />{draft.years === null && <small className="warn">{ar ? "غير مذكورة في السيرة. أدخلها يدويًا." : "Not stated in the CV. Enter it by hand."}</small>}</label></div>
          <fieldset className="checks"><legend>{ar ? "المهارات" : "Skills"}</legend>{skillCodes.map(x => <label key={x}><input type="checkbox" checked={draft.skills.includes(x)} onChange={() => change({ skills: flip(draft.skills, x) })} />{t(skills[x])}</label>)}</fieldset>
          <fieldset className="checks"><legend>{ar ? "اللغات" : "Languages"}</legend>{voiceCodes.map(x => <label key={x}><input type="checkbox" checked={draft.languages.includes(x)} onChange={() => change({ languages: flip(draft.languages, x) })} />{t(voices[x])}</label>)}</fieldset>
          <label className="tick"><input type="checkbox" checked={ok} disabled={!valid} onChange={e => setOk(e.target.checked)} />{ar ? "راجعت الحقول وقارنتها بالنص" : "I have checked the fields against the text"}</label>
          <button className="btn" disabled={!ok || !valid} onClick={() => { if (draft.country && draft.years !== null) setSaved(actions.addCv({ country: draft.country, years: draft.years, skills: draft.skills, languages: draft.languages })); }}>{ar ? "أضف إلى المطابقة" : "Add to matching"}</button></>}</section></div>
    <p>{ar ? "السير المتاحة للمطابقة" : "CVs available for matching"}: <b className="num">{s.cvs.length}</b></p>
  </Page>;
}
