"use client";
import { useEffect, useState } from "react";
import { useLang } from "../../components/Lang";
import { voiceCodes, voices, type Voice } from "../../lib/catalog";
import { common, interview } from "../../lib/phrasebook";

const phrases = interview.flatMap(x => [{ id: x.id + "-q", text: x.q }, { id: x.id + "-a", text: x.a }]).concat(common);
export default function PhraseTranslator() {
  const { t, ar } = useLang();
  const [from, setFrom] = useState<Voice>("ar"), [to, setTo] = useState<Voice>("tl"), [id, setId] = useState(phrases[0].id), [note, setNote] = useState("");
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const phrase = phrases.find(p => p.id === id)!.text;
  function speak(v: Voice) {
    const synth = window.speechSynthesis, wanted = v === "tl" ? ["fil", "tl"] : [voices[v].tag];
    // Local voices only: a remote voice would send the text to a third party.
    const voice = synth?.getVoices().find(x => x.localService && wanted.includes(x.lang.toLowerCase().split(/[-_]/)[0]));
    if (!voice) { setNote(ar ? `لا يوجد على جهازك صوت باللغة ${voices[v].ar}. يمكنك قراءة النص.` : `Your device has no ${voices[v].en} voice installed. You can still read the text.`); return; }
    const u = new SpeechSynthesisUtterance(phrase[v]); u.voice = voice; u.lang = voice.lang;
    u.onerror = () => setNote(ar ? "تعذر تشغيل الصوت." : "The voice could not be played.");
    setNote(""); synth.cancel(); synth.speak(u);
  }
  const pick = (label: string, value: Voice, set: (v: Voice) => void, other: Voice) => <label className="field">{label}<select value={value} onChange={e => { set(e.target.value as Voice); setNote(""); }}>{voiceCodes.map(v => <option key={v} value={v} disabled={v === other}>{t(voices[v])}</option>)}</select></label>;
  return <section className="panel" aria-label={ar ? "عبارات المقابلة" : "Interview phrases"}>
    <div className="fields">{pick(ar ? "لغة المتحدث" : "Speaker’s language", from, setFrom, to)}{pick(ar ? "لغة المستمع" : "Listener’s language", to, setTo, from)}<button type="button" className="btn light swap" onClick={() => { setFrom(to); setTo(from); setNote(""); }}>{ar ? "بدّل اللغتين" : "Swap languages"}</button>
      <label className="field wide">{ar ? "العبارة" : "Phrase"}<select value={id} onChange={e => { setId(e.target.value); setNote(""); }}>{phrases.map(p => <option key={p.id} value={p.id}>{p.text[ar ? "ar" : "en"]}</option>)}</select></label></div>
    <div className="pair">{[from, to].map((v, i) => <div key={i} className={i ? "said to" : "said"}><small>{voices[v].native}</small><p lang={voices[v].tag} dir="auto" data-testid={i ? "phrase-to" : "phrase-from"}>{phrase[v]}</p><button className="btn light small" onClick={() => speak(v)}>{ar ? "استمع" : "Listen"}</button></div>)}</div>
    <p role="status" className="status">{note}</p>
  </section>;
}
