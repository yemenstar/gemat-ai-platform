"use client";
import { useEffect, useRef, useState } from "react";
import OrderPicker from "../../components/OrderPicker";
import { useLang } from "../../components/Lang";
import { voices } from "../../lib/catalog";
import { actions, candidateVoice, useDemo } from "../../lib/demo";
import { interview } from "../../lib/phrasebook";
import { createSyntheticMedia, listen, readReceived, type Received, type SyntheticMedia } from "../../lib/synthetic-media";

type Call = { peers: RTCPeerConnection[]; media: SyntheticMedia[]; timer?: ReturnType<typeof setInterval>; channel?: RTCDataChannel; meter?: ReturnType<typeof listen> };
type Phase = "idle" | "connecting" | "live" | "failed" | "done";
const none = { frames: 0, packets: 0, heard: false };

/** A complete sample interview: two real peer connections in this page exchange generated media and fixed, pre-translated phrases. */
export default function InterviewStudio() {
  const { t, ar, lang } = useLang();
  const state = useDemo();
  const ready = state.orders.filter(o => o.cvId && o.stage === 1);
  const order = ready.find(o => o.id === state.activeId) ?? ready[0];
  const [phase, setPhase] = useState<Phase>("idle"), [asked, setAsked] = useState<number[]>([]), [answered, setAnswered] = useState<number[]>([]), [got, setGot] = useState<Received & { heard: boolean }>(none), [finished, setFinished] = useState<string | null>(null);
  const call = useRef<Call | null>(null), hostVideo = useRef<HTMLVideoElement>(null), guestVideo = useRef<HTMLVideoElement>(null);

  function hangUp() {
    const c = call.current; call.current = null;
    if (!c) return;
    clearInterval(c.timer); c.meter?.stop(); c.peers.forEach(p => p.close()); c.media.forEach(m => m.stop());
  }
  useEffect(() => hangUp, []);

  async function start() {
    hangUp();
    const c: Call = { peers: [], media: [] }; call.current = c;
    setPhase("connecting"); setAsked([]); setAnswered([]); setGot(none); setFinished(null);
    try {
      const host = new RTCPeerConnection(), guest = new RTCPeerConnection();
      c.peers.push(host, guest);
      for (const [pc, label, tone] of [[host, "GEMAT", 330], [guest, "CANDIDATE", 440]] as const) {
        const media = await createSyntheticMedia(label, tone);
        if (call.current !== c) return media.stop();
        c.media.push(media);
        media.stream.getTracks().forEach(track => pc.addTrack(track, media.stream));
      }
      const show = (video: HTMLVideoElement | null) => (e: RTCTrackEvent) => { if (video) { video.srcObject = e.streams[0]; void video.play().catch(() => {}); } };
      const showGuest = show(guestVideo.current);
      host.ontrack = e => { showGuest(e); if (call.current === c && e.track.kind === "audio") c.meter = listen(e.streams[0]); }; guest.ontrack = show(hostVideo.current);
      host.onicecandidate = e => { if (e.candidate) void guest.addIceCandidate(e.candidate).catch(() => {}); };
      guest.onicecandidate = e => { if (e.candidate) void host.addIceCandidate(e.candidate).catch(() => {}); };
      host.onconnectionstatechange = () => { if (call.current === c && host.connectionState === "failed") { hangUp(); setPhase("failed"); } };
      // The candidate side answers each question it receives with the matching prepared reply.
      guest.ondatachannel = ({ channel }) => { channel.onmessage = e => { const i = Number(e.data); setAsked(x => [...x, i]); setTimeout(() => { if (channel.readyState === "open") channel.send(String(i)); }, 500); }; };
      const channel = host.createDataChannel("questions"); c.channel = channel;
      channel.onopen = () => { if (call.current === c) setPhase("live"); };
      channel.onmessage = e => { if (call.current === c) setAnswered(x => [...x, Number(e.data)]); };
      await host.setLocalDescription(await host.createOffer());
      await guest.setRemoteDescription(host.localDescription!);
      await guest.setLocalDescription(await guest.createAnswer());
      await host.setRemoteDescription(guest.localDescription!);
      c.timer = setInterval(() => void readReceived(host).then(r => { if (call.current === c) setGot(g => ({ ...r, heard: g.heard || !!c.meter?.heard() })); }).catch(() => {}), 700);
    } catch { if (call.current === c) { hangUp(); setPhase("failed"); } }
  }
  function finish() { if (!order) return; const id = order.id; hangUp(); actions.finishInterview(id); setFinished(id); setPhase("done"); }
  function stop() { hangUp(); setPhase("idle"); setAsked([]); setAnswered([]); setGot(none); }

  const voice = order ? candidateVoice(order) : "en";
  const next = asked.length, waiting = asked.length > answered.length;
  const status: Record<Phase, string> = ar
    ? { idle: "جاهز للبدء.", connecting: "جارٍ توصيل الطرفين…", live: "المقابلة جارية.", failed: "تعذر الاتصال في هذا المتصفح. جرّب إصدارًا حديثًا من Chrome أو Safari.", done: "انتهت المقابلة. الملخص ينتظر المراجعة." }
    : { idle: "Ready to start.", connecting: "Connecting both sides…", live: "The interview is live.", failed: "This browser could not connect. Try a recent version of Chrome or Safari.", done: "The interview has ended. The summary is waiting for review." };

  return <section className="panel studio" aria-label={ar ? "المقابلة" : "Sample interview"}>
    {phase === "done" ? <p>{ar ? "الطلب" : "Order"} <b dir="ltr">{finished}</b></p>
      : order ? (phase === "idle" || phase === "failed") && <OrderPicker orders={ready} value={order.id} />
      : <p>{ar ? "لا يوجد طلب بانتظار مقابلة. أنشئ طلبًا واختر له سيرة أولًا." : "No order is waiting for an interview. Create an order and choose a CV first."} <a href="/orders">{ar ? "إنشاء طلب" : "Create an order"}</a></p>}
    <div className="stage-videos">
      <figure><video ref={hostVideo} muted playsInline autoPlay /><figcaption>{ar ? "الشركة" : "Company"}</figcaption></figure>
      <figure><video ref={guestVideo} muted playsInline autoPlay /><figcaption>{ar ? "المرشح" : "Candidate"}{order && ` · ${order.cvId}`}</figcaption></figure>
    </div>
    <p role="status" data-testid="studio-status" className={phase === "failed" ? "status bad" : "status"}>{status[phase]}</p>
    <div className="row">
      {(phase === "idle" || phase === "failed") && <button className="btn" disabled={!order} onClick={start}>{ar ? "ابدأ المقابلة" : "Start interview"}</button>}
      {phase === "live" && next < interview.length && <button className="btn" disabled={waiting} onClick={() => call.current?.channel?.send(String(next))}>{waiting ? (ar ? "بانتظار الرد…" : "Waiting for the reply…") : `${ar ? "اسأل عن" : "Ask about"}: ${t(interview[next].topic)}`}</button>}
      {phase === "live" && answered.length === interview.length && <button className="btn" onClick={finish}>{ar ? "أنهِ المقابلة وأنشئ مسودة الملخص" : "End and create draft summary"}</button>}
      {(phase === "live" || phase === "connecting") && <button className="btn light" onClick={stop}>{ar ? "إلغاء" : "Cancel"}</button>}
      {phase === "done" && <a className="btn" href="/summaries">{ar ? "راجع الملخص" : "Review the summary"}</a>}
    </div>
    {asked.length > 0 && phase !== "idle" && <ol className="captions" data-testid="captions">{asked.map(i => <li key={i}>
      <p lang={lang}>{interview[i].q[lang]}</p><p lang={voices[voice].tag} dir="auto" className="foreign">{interview[i].q[voice]}</p>
      {answered.includes(i) && <div className="reply"><p lang={voices[voice].tag} dir="auto" className="foreign">{interview[i].a[voice]}</p><p lang={lang}>{interview[i].a[lang]}</p></div>}
    </li>)}</ol>}
    {phase === "live" && <p className="signal" data-testid="studio-stats" data-frames={got.frames}>{got.frames > 0 && got.packets > 0 && got.heard ? (ar ? "الصورة والصوت يصلان." : "Picture and sound are arriving.") : (ar ? "بانتظار الصورة والصوت…" : "Waiting for picture and sound…")}</p>}
  </section>;
}
