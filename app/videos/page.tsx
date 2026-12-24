"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
import { countries, countryCodes, duration, sar, voiceCodes, voices, type Text, type Voice } from "../../lib/catalog";
import { interview } from "../../lib/phrasebook";

const SCENE = 3.5;
type Clip = { id: string; title: Text; scenes: (caption: Voice) => { head: string; body: string }[]; captions: Voice[] };
const clips: Clip[] = [
  { id: "interview", title: { ar: "أسئلة المقابلة وأجوبتها", en: "Interview questions and answers" }, captions: voiceCodes, scenes: v => interview.map(x => ({ head: x.q[v], body: x.a[v] })) },
  { id: "prices", title: { ar: "الأسعار والمدة", en: "Prices and timing" }, captions: ["ar", "en"], scenes: v => { const ar = v === "ar"; return [
    ...countryCodes.map(c => ({ head: countries[c][ar ? "ar" : "en"], body: ar ? `${sar(countries[c].price)} ريال شامل الضريبة` : `SAR ${sar(countries[c].price)}, VAT included` })),
    { head: ar ? "المدة المتوقعة" : "Expected time", body: ar ? `من ${duration.expectedMin} إلى ${duration.expectedMax} يومًا، دون التأمين في السعر` : `${duration.expectedMin} to ${duration.expectedMax} days. Insurance is extra.` }]; } },
];
function wrapText(c: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, line: number) {
  let row = "";
  for (const word of text.split(" ")) { const trial = row ? row + " " + word : word; if (row && c.measureText(trial).width > width) { c.fillText(row, x, y); y += line; row = word; } else row = trial; }
  c.fillText(row, x, y); return y + line;
}
export default function Videos() {
  const { t, ar, lang } = useLang();
  const [clipId, setClipId] = useState(clips[0].id), [chosen, setChosen] = useState<Voice | null>(null), [playing, setPlaying] = useState(false), [time, setTime] = useState(0), [note, setNote] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null), logo = useRef<HTMLImageElement | null>(null), [logoReady, setLogoReady] = useState(false), recorder = useRef<MediaRecorder | null>(null), [recording, setRecording] = useState(false);
  const clip = clips.find(c => c.id === clipId)!, caption = chosen && clip.captions.includes(chosen) ? chosen : lang, scenes = clip.scenes(caption), total = scenes.length * SCENE;
  useEffect(() => { const i = new Image(); i.onload = () => { logo.current = i; setLogoReady(true); }; i.src = "/gemat-logo.webp"; return () => { if (recorder.current?.state === "recording") { recorder.current.onstop = null; recorder.current.stop(); } }; }, []);
  const [, setFonts] = useState("");
  useEffect(() => { // Canvas text does not redraw by itself when a web font arrives.
    let live = true; const text = clip.scenes(caption).map(x => x.head + x.body).join("");
    void Promise.all(["IBM Plex Sans Arabic", "Noto Sans Ethiopic", "Noto Sans Bengali"].map(f => document.fonts.load(`42px '${f}'`, text))).then(() => { if (live) setFonts(clip.id + caption); }).catch(() => {});
    return () => { live = false; };
  }, [clip, caption]);
  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => { const d = Math.max(0, now - last) / 1000; last = now; /* a first frame can be stamped before play was pressed */ setTime(x => Math.min(total, x + d)); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [playing, total]);
  useEffect(() => { if (playing && time >= total) { setPlaying(false); if (recorder.current?.state === "recording") recorder.current.stop(); } }, [playing, time, total]);
  useEffect(() => {
    const c = canvas.current?.getContext("2d"); if (!c) return;
    const i = Math.min(scenes.length - 1, Math.floor(time / SCENE)), into = Math.min(1, (time - i * SCENE) / 0.5), rtl = caption === "ar", x = rtl ? 1220 : 60;
    c.fillStyle = "#10213f"; c.fillRect(0, 0, 1280, 720);
    c.strokeStyle = "#a77a32"; c.lineWidth = 4; c.beginPath(); c.moveTo(60, 620); c.quadraticCurveTo(60 + 580 * (time / total), 590, 60 + 1160 * (time / total), 620 - 60 * Math.sin(Math.PI * (time / total))); c.stroke();
    if (logo.current) c.drawImage(logo.current, rtl ? 60 : 1080, 50, 140, 140);
    c.direction = rtl ? "rtl" : "ltr"; c.textAlign = rtl ? "right" : "left"; c.globalAlpha = time === 0 ? 1 : into;
    c.fillStyle = "#e3c78f"; c.font = "bold 50px 'IBM Plex Sans Arabic', 'Noto Sans Ethiopic', 'Noto Sans Bengali', sans-serif";
    const y = wrapText(c, scenes[i].head, x, 270, 1100, 66);
    c.fillStyle = "#fff"; c.font = "42px 'IBM Plex Sans Arabic', 'Noto Sans Ethiopic', 'Noto Sans Bengali', sans-serif"; wrapText(c, scenes[i].body, x, y + 20, 1100, 58);
    c.globalAlpha = 1; c.font = "24px sans-serif"; c.fillStyle = "#c4cede"; c.fillText(rtl ? "عينة تجريبية" : "Demo sample", x, 680);
  }); // Redrawn on every render because the picture depends on time, clip and caption language.
  function save() {
    const el = canvas.current; if (!el || !window.MediaRecorder || !el.captureStream) { setNote(ar ? "هذا المتصفح لا يدعم حفظ الفيديو." : "This browser cannot save the video."); return; }
    const chunks: Blob[] = [], r = new MediaRecorder(el.captureStream(25)); recorder.current = r;
    r.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    r.onstop = () => { const url = URL.createObjectURL(new Blob(chunks, { type: r.mimeType })), a = document.createElement("a"); a.href = url; a.download = `gemat-demo-${clip.id}-${caption}.${r.mimeType.includes("mp4") ? "mp4" : "webm"}`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); setRecording(false); setNote(ar ? "حُفظ الفيديو على جهازك." : "The video was saved to your device."); };
    setNote(ar ? "يُسجّل المقطع أثناء تشغيله…" : "Recording while the clip plays…"); setRecording(true); setTime(0); r.start(); setPlaying(true);
  }
  const clock = (n: number) => `0:${String(Math.floor(n)).padStart(2, "0")}`;
  return <Page title={{ ar: "الفيديوهات", en: "Videos" }} intro={{ ar: "شغّل المقطع وغيّر لغة النص المكتوب، أو احفظه على جهازك.", en: "Play a clip, change its caption language, or save it to your device." }} limits={{ ar: "رسوم صامتة لا يظهر فيها أشخاص حقيقيون.", en: "Silent graphics. No real people appear in them." }}>
    <section className="panel" data-logo={logoReady}><div className="fields"><label className="field">{ar ? "المقطع" : "Clip"}<select value={clipId} disabled={recording} onChange={e => { setClipId(e.target.value); setTime(0); setPlaying(false); }}>{clips.map(c => <option key={c.id} value={c.id}>{t(c.title)}</option>)}</select></label><label className="field">{ar ? "لغة النص" : "Caption language"}<select value={caption} disabled={recording} onChange={e => setChosen(e.target.value as Voice)}>{clip.captions.map(v => <option key={v} value={v}>{t(voices[v])}</option>)}</select></label></div>
      <canvas ref={canvas} className="player" width={1280} height={720} role="img" aria-label={t(clip.title)} />
      <div className="row"><button className="btn" disabled={recording} onClick={() => { if (time >= total) setTime(0); setPlaying(!playing); }}>{playing ? (ar ? "إيقاف مؤقت" : "Pause") : (ar ? "تشغيل" : "Play")}</button><input className="grow" type="range" min={0} max={total} step={0.1} value={time} disabled={recording} aria-label={ar ? "موضع التشغيل" : "Position"} onChange={e => setTime(Number(e.target.value))} /><span className="num" dir="ltr">{clock(time)} / {clock(total)}</span><button className="btn light" disabled={recording} onClick={save}>{ar ? "احفظ الفيديو" : "Save video"}</button></div>
      <p role="status" className="status">{note}</p>
      <details><summary>{ar ? "نص المقطع" : "Transcript"}</summary><ol data-testid="transcript" lang={voices[caption].tag}>{scenes.map((x, i) => <li key={i} dir="auto">{x.head} {x.body}</li>)}</ol></details></section></Page>;
}
