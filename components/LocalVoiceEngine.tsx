"use client";
import { useEffect, useRef, useState } from "react";
import { voiceCodes, voices, type Text, type Voice } from "../lib/catalog";
import { saveConsent, useConsent } from "../lib/consent";
import { useLang } from "./Lang";
type Message = { id: number; kind: "progress" | "transcript" | "result" | "error"; stage?: string; progress?: number; text?: string; transcript?: string; translation?: string; reason?: string };
const MAX = 5 * 1024 * 1024;
const T: Record<string, Text> = {
  ready: { ar: "جاهز. لم تُنزّل ملفات الترجمة بعد.", en: "Ready. The translation files have not been downloaded yet." },
  start: { ar: "جارٍ التجهيز…", en: "Getting ready…" }, reading: { ar: "قراءة المقطع على جهازك…", en: "Reading the clip on your device…" },
  load: { ar: "تجهيز ملفات الترجمة…", en: "Preparing the translation files…" }, download: { ar: "تنزيل ملفات الترجمة…", en: "Downloading the translation files…" },
  listen: { ar: "تحويل الكلام إلى نص…", en: "Turning speech into text…" }, translate: { ar: "جارٍ الترجمة…", en: "Translating…" },
  done: { ar: "اكتملت الترجمة. راجع المعنى قبل استخدامها.", en: "Translation complete. Check the meaning before you use it." },
  wiped: { ar: "مُسحت المدخلات.", en: "Your input has been cleared." }, cancelled: { ar: "أُلغيت الترجمة.", en: "Translation cancelled." },
  size: { ar: "اختر ملفًا صوتيًا أصغر من 5 ميغابايت.", en: "Choose an audio file under 5 MB." }, length: { ar: "يجب أن تكون مدة المقطع من نصف ثانية إلى 20 ثانية.", en: "The clip must be between half a second and 20 seconds long." }, unreadable: { ar: "تعذرت قراءة الملف الصوتي. جرّب ملف WAV أو MP3.", en: "The audio file could not be read. Try a WAV or MP3 file." },
  timeout: { ar: "استغرق التنزيل وقتًا طويلًا. جرّب شبكة أسرع أو حاسوبًا.", en: "The download took too long. Try a faster connection or a computer." },
  silence: { ar: "المقطع صامت أو صوته منخفض جدًا.", en: "The clip is silent or too quiet." }, repetition: { ar: "لم تنتج ترجمة صالحة. جرّب صياغة أخرى أو العبارات الجاهزة.", en: "No usable translation was produced. Try different wording or the prepared phrases." }, transcript: { ar: "تعذر فهم الكلام. جرّب مقطعًا أقصر وأوضح.", en: "The speech could not be understood. Try a shorter, clearer clip." },
  busy: { ar: "انتظر انتهاء الترجمة الحالية.", en: "Wait for the current translation to finish." }, failed: { ar: "تعذرت الترجمة على هذا الجهاز. تحقق من الاتصال أو جرّب حاسوبًا.", en: "Translation could not run on this device. Check your connection or try a computer." },
  noVoice: { ar: "لا يوجد على جهازك صوت لهذه اللغة. يمكنك قراءة النص.", en: "Your device has no voice for this language. You can still read the text." },
};
async function decode(file: File): Promise<Float32Array> {
  if (file.size > MAX || file.size === 0) throw Error("size");
  const ac = new AudioContext();
  try {
    const buffer = await ac.decodeAudioData(await file.arrayBuffer()).catch(() => { throw Error("unreadable"); });
    if (buffer.duration < 0.5 || buffer.duration > 20) throw Error("length");
    const render = new OfflineAudioContext(1, Math.ceil(buffer.duration * 16000), 16000), node = render.createBufferSource();
    node.buffer = buffer; node.connect(render.destination); node.start();
    return new Float32Array((await render.startRendering()).getChannelData(0));
  } finally { await ac.close().catch(() => {}); }
}
/**
 * Free translation that runs on the visitor's device. Customers get Arabic and English only: with the current
 * model, tests in Tagalog, Amharic and Bengali returned wrong meanings, so those stay in the staff tools.
 */
export default function LocalVoiceEngine({ allLanguages = false }: { allLanguages?: boolean }) {
  const { ar, t } = useLang(), consent = !!useConsent()?.models;
  const [source, setSource] = useState<Voice>("ar"), [target, setTarget] = useState<Voice>("en"), [mode, setMode] = useState<"audio" | "text">("text"), [file, setFile] = useState<File | null>(null), [text, setText] = useState(""), [transcript, setTranscript] = useState(""), [translation, setTranslation] = useState(""), [status, setStatus] = useState("ready"), [busy, setBusy] = useState(false), [progress, setProgress] = useState<number | null>(null);
  const worker = useRef<Worker | null>(null), seq = useRef(0), timer = useRef<ReturnType<typeof setTimeout> | null>(null), fileInput = useRef<HTMLInputElement>(null);
  const clearTimer = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  function stop(code: string) { seq.current++; clearTimer(); worker.current?.terminate(); worker.current = null; setBusy(false); setProgress(null); setStatus(code); }
  useEffect(() => () => { seq.current++; clearTimer(); worker.current?.terminate(); window.speechSynthesis?.cancel(); }, []);
  function clear() { setTranscript(""); setTranslation(""); setProgress(null); window.speechSynthesis?.cancel(); }
  function reset() { clear(); setFile(null); setText(""); if (fileInput.current) fileInput.current.value = ""; }
  function wipe() { stop("wiped"); reset(); }
  /** Swapping keeps the text flowing: the last translation becomes the next input. */
  function swap() { const next = translation; setSource(target); setTarget(source); reset(); if (mode === "text") setText(next); }
  const choose = (v: Voice, side: "source" | "target") => { const other = side === "source" ? target : source; if (v === other) { swap(); return; } if (side === "source") { setSource(v); reset(); } else { setTarget(v); clear(); } };
  const missing = mode === "audio" ? !file : !text.trim();
  async function run() {
    if (busy || !consent || missing) return;
    clear(); setBusy(true); setStatus("start"); const id = ++seq.current;
    try {
      let pcm: Float32Array | undefined;
      if (mode === "audio" && file) { setStatus("reading"); pcm = await decode(file); if (id !== seq.current) return; }
      worker.current ??= new Worker("/gemat-voice-worker.mjs", { type: "module" });
      const w = worker.current;
      w.onmessage = (event: MessageEvent<Message>) => {
        const m = event.data; if (m.id !== seq.current || m.id !== id) return;
        if (m.kind === "progress") { setStatus(m.stage && T[m.stage] ? m.stage : "start"); setProgress(typeof m.progress === "number" ? m.progress : null); return; }
        if (m.kind === "transcript") { setTranscript(m.text ?? ""); return; }
        if (m.kind === "error") { stop(m.reason && T[m.reason] ? m.reason : "failed"); return; }
        clearTimer(); setBusy(false); setProgress(null); setTranscript(m.transcript ?? ""); setTranslation(m.translation ?? ""); setStatus("done");
      };
      w.onerror = () => { if (id === seq.current) stop("failed"); };
      timer.current = setTimeout(() => { if (id === seq.current) stop("timeout"); }, 10 * 60 * 1000);
      if (pcm) w.postMessage({ id, mode, source, target, pcm }, [pcm.buffer]); else w.postMessage({ id, mode, source, target, text: text.trim() });
    } catch (e) { if (id === seq.current) stop(e instanceof Error && T[e.message] ? e.message : "failed"); }
  }
  function speak() {
    // Device voices only: a remote voice would send the text to another company.
    const s = window.speechSynthesis, wanted = target === "tl" ? ["fil", "tl"] : [voices[target].tag];
    const voice = s?.getVoices().find(v => v.localService && wanted.includes(v.lang.toLowerCase().split(/[-_]/)[0]));
    if (!voice) { setStatus("noVoice"); return; }
    const u = new SpeechSynthesisUtterance(translation); u.voice = voice; u.lang = voice.lang; s.cancel(); s.speak(u);
  }
  const codes = allLanguages ? voiceCodes : (["ar", "en"] as Voice[]);
  const pick = (label: string, value: Voice, side: "source" | "target") => <label className="field">{label}<select value={value} disabled={busy} onChange={e => choose(e.target.value as Voice, side)}>{codes.map(v => <option key={v} value={v}>{t(voices[v])}</option>)}</select></label>;
  return <section className="panel" aria-label={ar ? "ترجمة حرة" : "Free translation"}>
    <h2>{ar ? "ترجمة حرة على جهازك" : "Free translation on your device"}</h2>
    <p>{ar ? "تحتاج إلى تنزيل ملفات بحجم 650 ميغابايت تقريبًا في أول مرة. استخدم شبكة Wi-Fi وحاسوبًا إن أمكن. لا يغادر نصك أو صوتك جهازك." : "The first use downloads about 650 MB. Use Wi-Fi, and a computer if you can. Your text and audio stay on your device."}</p>
    <label className="tick"><input type="checkbox" checked={consent} disabled={busy} onChange={e => { saveConsent({ models: e.target.checked }); if (!e.target.checked) wipe(); }} />{ar ? "أوافق على تنزيل ملفات الترجمة من Hugging Face، ولن أستخدم بيانات شخصية" : "I agree to download the translation files from Hugging Face, and will not use personal details"}</label>
    <div className="fields">{pick(ar ? "من اللغة" : "From", source, "source")}{pick(ar ? "إلى اللغة" : "To", target, "target")}<button className="btn light swap" disabled={busy} onClick={swap}>{ar ? "بدّل اتجاه الترجمة" : "Swap direction"}</button></div>
    {[source, target].some(l => l !== "ar" && l !== "en") && <p className="limits" data-testid="quality-warning">{ar ? "أخطأت هذه الترجمة في المعنى عند اختبار التاغالوغية والأمهرية والبنغالية. لا تستخدمها في مقابلة؛ استخدم العبارات الجاهزة أو مترجمًا بشريًا." : "In our tests this translation got meanings wrong in Tagalog, Amharic and Bengali. Do not use it in an interview. Use the prepared phrases or a human interpreter."}</p>}
    <div className="row"><button className={mode === "text" ? "btn small" : "btn light small"} disabled={busy} aria-pressed={mode === "text"} onClick={() => { setMode("text"); clear(); }}>{ar ? "نص" : "Text"}</button><button className={mode === "audio" ? "btn small" : "btn light small"} disabled={busy} aria-pressed={mode === "audio"} onClick={() => { setMode("audio"); clear(); }}>{ar ? "ملف صوتي" : "Audio file"}</button></div>
    {mode === "audio" ? <label className="field">{ar ? "مقطع صوتي حتى 20 ثانية" : "Audio clip, up to 20 seconds"}<input ref={fileInput} type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.webm" disabled={busy || !consent} onChange={e => { setFile(e.target.files?.[0] ?? null); clear(); }} /></label>
      : <label className="field">{ar ? "النص" : "Text to translate"}<textarea value={text} rows={3} maxLength={500} dir="auto" disabled={busy || !consent} onChange={e => { setText(e.target.value); clear(); }} /></label>}
    <div className="row"><button className="btn" disabled={busy || !consent || missing} onClick={run}>{ar ? "ترجم" : "Translate"}</button>{busy && <button className="btn light" onClick={() => stop("cancelled")}>{ar ? "ألغِ" : "Cancel"}</button>}<button className="btn light" onClick={wipe}>{ar ? "امسح" : "Clear"}</button></div>
    <p role="status" className="status" data-testid="local-engine-status">{t(T[status])}</p>{progress !== null && <progress max={100} value={progress} aria-label={ar ? "تقدم التنزيل" : "Download progress"} />}
    {transcript && mode === "audio" && <div className="said"><small>{ar ? "ما سمعناه" : "What we heard"}</small><p dir="auto" lang={voices[source].tag} data-testid="local-engine-transcript">{transcript}</p><small>{ar ? "قد يخطئ السمع، خصوصًا بالعربية. صحّح النص قبل الاعتماد على الترجمة." : "Speech can be misheard, especially Arabic. Correct the text before relying on the translation."}</small><button className="btn light small" disabled={busy} onClick={() => { const heard = transcript; clear(); setMode("text"); setText(heard); }}>{ar ? "صحّح النص" : "Correct the text"}</button></div>}
    {translation && <div className="said to"><small>{ar ? "ترجمة آلية لم يراجعها شخص" : "Machine translation, not checked by a person"}</small><p dir="auto" lang={voices[target].tag} data-testid="local-engine-result">{translation}</p><button className="btn light small" onClick={speak}>{ar ? "استمع" : "Listen"}</button></div>}
  </section>;
}
