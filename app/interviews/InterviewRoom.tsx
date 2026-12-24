'use client';
import {useEffect,useRef,useState} from 'react';
type Session={id:string;token:string;key:string;role:'host'|'guest';expires:number};
type Reply= {offer?:string;answer?:string|null;expires?:number;error?:string};
const endpoint='/.netlify/functions/interview-room';
const random=(n:number)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
const bytes=(s:string)=>Uint8Array.from(s.match(/../g)??[],v=>parseInt(v,16));
const encode=(v:Uint8Array)=>btoa(Array.from(v,b=>String.fromCharCode(b)).join(''));
const decode=(v:string)=>Uint8Array.from(atob(v),c=>c.charCodeAt(0));
const safe=(v:string,n:number)=>v.length===n&&/^[a-f0-9]+$/.test(v);
async function digest(s:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('')}
async function seal(key:string,description:RTCSessionDescription,role:string){
 const k=await crypto.subtle.importKey('raw',bytes(key),'AES-GCM',false,['encrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(role)},k,new TextEncoder().encode(JSON.stringify(description)));
 const out=new Uint8Array(12+data.byteLength);out.set(iv);out.set(new Uint8Array(data),12);return encode(out);
}
async function unseal(key:string,data:string,role:'offer'|'answer'):Promise<RTCSessionDescriptionInit>{
 const b=decode(data),k=await crypto.subtle.importKey('raw',bytes(key),'AES-GCM',false,['decrypt']);
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode(role)},k,b.slice(12));
 const result=JSON.parse(new TextDecoder().decode(raw));if(result.type!==role||typeof result.sdp!=='string'||!result.sdp.startsWith('v=0'))throw Error('signal');return result;
}
async function gather(pc:RTCPeerConnection){if(pc.iceGatheringState==='complete')return;await new Promise<void>((resolve,reject)=>{const finish=()=>{clearTimeout(timeout);pc.removeEventListener('icegatheringstatechange',check);resolve()};const check=()=>{if(pc.iceGatheringState==='complete')finish()};const timeout=setTimeout(()=>{pc.removeEventListener('icegatheringstatechange',check);reject(Error('ice-timeout'))},12000);pc.addEventListener('icegatheringstatechange',check);check()});}
const sleep=(n:number)=>new Promise<void>(r=>setTimeout(r,n));
async function request(s:Session,action:string,extra:object={}):Promise<Reply>{
 const r=await fetch(endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(12000),body:JSON.stringify({id:s.id,token:s.token,action,...extra})});
 const data=await r.json();if(!r.ok)throw Error(data.error??'network');return data;
}
const messages:Record<string,string>={'preview-only':'الغرفة متاحة فقط لأعضاء الفريق داخل المعاينة المحمية.','occupied':'استُخدمت الدعوة بالفعل. أنشئ غرفة جديدة.','unavailable':'الغرفة غير متاحة أو انتهت.','expired':'انتهت صلاحية الدعوة.','ice-timeout':'لم يكتمل اكتشاف مسار الاتصال.','signaling-unavailable':'تعذر الوصول إلى خدمة الإشارات.','timeout':'انتهت مهلة انتظار الطرف الآخر.'};
export default function InterviewRoom(){
 const local=useRef<HTMLVideoElement>(null),remote=useRef<HTMLVideoElement>(null),peer=useRef<RTCPeerConnection|null>(null),channel=useRef<RTCDataChannel|null>(null),media=useRef<MediaStream|null>(null),audio=useRef<AudioContext|null>(null),drawTimer=useRef<ReturnType<typeof setInterval>|null>(null),statsTimer=useRef<ReturnType<typeof setInterval>|null>(null),generation=useRef(0),session=useRef<Session|null>(null);
 const [consent,setConsent]=useState(false),[running,setRunning]=useState(false),[invite,setInvite]=useState(''),[guest,setGuest]=useState<Session|null>(null),[status,setStatus]=useState('جاهز لإنشاء غرفة'),[connected,setConnected]=useState(false),[videoOK,setVideoOK]=useState(false),[audioOK,setAudioOK]=useState(false),[videoOn,setVideoOn]=useState(true),[audioOn,setAudioOn]=useState(true);
 function cleanup(){generation.current++;if(drawTimer.current)clearInterval(drawTimer.current);if(statsTimer.current)clearInterval(statsTimer.current);drawTimer.current=null;statsTimer.current=null;channel.current?.close();channel.current=null;peer.current?.close();peer.current=null;media.current?.getTracks().forEach(t=>t.stop());media.current=null;void audio.current?.close().catch(()=>{});audio.current=null;if(local.current)local.current.srcObject=null;if(remote.current)remote.current.srcObject=null;}
 function finish(message:string,notify=true){const s=session.current;if(notify&&channel.current?.readyState==='open')channel.current.send('leave');cleanup();session.current=null;if(s?.role==='host')void request(s,'close').catch(()=>{});setRunning(false);setConnected(false);setInvite('');setVideoOK(false);setAudioOK(false);setConsent(false);setStatus(message);}
 useEffect(()=>{const params=new URLSearchParams(window.location.hash.slice(1)),id=params.get('room')??'',token=params.get('ticket')??'',key=params.get('key')??'';if(safe(id,32)&&safe(token,64)&&safe(key,64)){setGuest({id,token,key,role:'guest',expires:0});history.replaceState(null,'',location.pathname+location.search);setStatus('دعوة اختبار مستلمة. وافق ثم انضم.');}return()=>cleanup()},[]);
 function bind(ch:RTCDataChannel,t:number){channel.current=ch;ch.onmessage=e=>{if(t===generation.current&&e.data==='leave')finish('أنهى الطرف الآخر الغرفة.',false);};}
 async function prepare(s:Session,t:number){
  if(!window.RTCPeerConnection||!window.AudioContext||!crypto.subtle)throw Error('unsupported');
  const pc=new RTCPeerConnection({iceServers:[]});peer.current=pc;
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270;const ctx=canvas.getContext('2d');if(!ctx||!canvas.captureStream)throw Error('unsupported');
  let i=0;const draw=()=>{ctx.fillStyle='#10283e';ctx.fillRect(0,0,480,270);ctx.fillStyle='#cda453';ctx.fillRect((i++*8)%400,100,70,65);ctx.fillStyle='#fff';ctx.font='bold 24px sans-serif';ctx.fillText('GEMAT | '+s.role.toUpperCase(),22,38);ctx.font='18px sans-serif';ctx.fillText('SYNTHETIC FRAME '+i,22,240)};draw();drawTimer.current=setInterval(draw,125);
  const stream=canvas.captureStream(8);media.current=stream;
  // Silent synthetic audio transport: no microphone and no personal audio.
  const ac=new AudioContext();audio.current=ac;const dest=ac.createMediaStreamDestination();const source=ac.createConstantSource();source.offset.value=0;source.connect(dest);source.start();await ac.resume();if(t!==generation.current){await ac.close().catch(()=>{});return null;}
  for(const track of dest.stream.getAudioTracks())stream.addTrack(track);
  stream.getTracks().forEach(track=>pc.addTrack(track,stream));if(local.current)local.current.srcObject=stream;
  pc.ontrack=e=>{if(t!==generation.current||!remote.current)return;const current=remote.current.srcObject as MediaStream|null;const received=current??new MediaStream();if(!received.getTracks().includes(e.track))received.addTrack(e.track);remote.current.srcObject=received;void remote.current.play().catch(()=>{});};
  pc.onconnectionstatechange=()=>{if(t!==generation.current)return;const state=pc.connectionState;if(state==='connected'){setConnected(true);setStatus('تم الاتصال بين الطرفين عبر WebRTC.');}else if(state==='failed'){finish('تعذر اتصال الوسائط المباشر؛ لا يوجد خادم TURN.');}else if(state==='disconnected'){setConnected(false);setStatus('انقطع مسار الاتصال.');}};
  statsTimer.current=setInterval(()=>{if(t!==generation.current)return;void pc.getStats().then(stats=>{if(t!==generation.current)return;stats.forEach(r=>{if(r.type==='inbound-rtp'&&r.packetsReceived>0){if((r.kind??r.mediaType)==='audio')setAudioOK(true);if((r.kind??r.mediaType)==='video'&&r.framesDecoded>0)setVideoOK(true);}})}).catch(()=>{});if(s.expires&&Date.now()>s.expires)finish('انتهت مدة الغرفة التجريبية.');},1000);
  if(s.role==='host')bind(pc.createDataChannel('gemat-room-control'),t);else pc.ondatachannel=e=>bind(e.channel,t);
  return pc;
 }
 async function start(){
  if(!consent||running)return;setRunning(true);setVideoOK(false);setAudioOK(false);setVideoOn(true);setAudioOn(true);setConnected(false);setStatus('جارٍ تجهيز الاتصال…');
  const t=++generation.current;let s:Session;
  try{
   s=guest??{id:random(16),token:random(32),key:random(32),role:'host',expires:Date.now()+5*60*1000};session.current=s;
   const pc=await prepare(s,t);if(!pc||t!==generation.current)return;
   if(s.role==='host'){
    const ticket=random(32);await pc.setLocalDescription(await pc.createOffer());await gather(pc);if(t!==generation.current)return;
    const out=await request(s,'create',{guestHash:await digest(ticket),offer:await seal(s.key,pc.localDescription!,'offer')});if(t!==generation.current){void request(s,'close').catch(()=>{});return;}s.expires=out.expires??s.expires;
    const url=new URL(location.pathname,location.origin);url.hash=new URLSearchParams({room:s.id,ticket,key:s.key}).toString();setInvite(url.toString());setStatus('الغرفة جاهزة. أرسل رابط الدعوة للطرف التجريبي المخوّل.');
    // Bounded polling: at most 40 requests for two minutes.
    let answer:string|null=null;for(let attempt=0;attempt<40&&t===generation.current;attempt++){await sleep(3000);if(t!==generation.current)return;const r=await request(s,'poll');if(r.answer){answer=r.answer;break;}}
    if(t!==generation.current)return;if(!answer)throw Error('timeout');await pc.setRemoteDescription(await unseal(s.key,answer,'answer'));setInvite('');setStatus('انضم الطرف الثاني؛ جارٍ تأسيس مسار الوسائط.');
   }else{
    const r=await request(s,'offer');if(t!==generation.current)return;if(!r.offer||!r.expires)throw Error('unavailable');s.expires=r.expires;
    await pc.setRemoteDescription(await unseal(s.key,r.offer,'offer'));await pc.setLocalDescription(await pc.createAnswer());await gather(pc);if(t!==generation.current)return;await request(s,'answer',{answer:await seal(s.key,pc.localDescription!,'answer')});if(t===generation.current)setStatus('تم إرسال رد الاتصال؛ جارٍ تأسيس مسار الوسائط.');
   }
  }catch(e){if(t===generation.current)finish(messages[e instanceof Error?e.message:'']??'تعذر إعداد الغرفة في هذا المتصفح.');}
 }
 function toggle(kind:'audio'|'video'){const tracks=media.current?.getTracks().filter(x=>x.kind===kind)??[];const enabled=kind==='audio'?!audioOn:!videoOn;tracks.forEach(track=>track.enabled=enabled);if(kind==='audio')setAudioOn(enabled);else setVideoOn(enabled);}
 return <section className="lab-card room-card" aria-label="غرف المقابلات التجريبية"><div className="room-banner"><h2>غرفة مقابلة مباشرة</h2><span className="room-badge">WebRTC · طرفان</span></div><p>غرفة محمية بوسائط افتراضية فقط: فيديو هندسي متحرك ومسار صوت صامت لقياس استقبال حزم الصوت. لا يتم تشغيل الكاميرا أو الميكروفون أو تسجيل الوسائط.</p><div className="lab-videos"><div><span>الطرف الحالي</span><video ref={local} muted playsInline autoPlay/></div><div><span>الطرف الثاني</span><video ref={remote} muted playsInline autoPlay/></div></div><label><input type="checkbox" checked={consent} disabled={running} onChange={e=>setConsent(e.target.checked)}/> أوافق على اختبار الاتصال باستخدام وسائط اصطناعية فقط</label><div className="lab-actions"><button className="btn" disabled={!consent||running} onClick={start}>{guest?'انضمام إلى الغرفة':'إنشاء غرفة مقابلة'}</button><button className="btn light" disabled={!running} onClick={()=>finish('تم إنهاء الغرفة.')}>إنهاء الغرفة</button>{running&&<><button className="btn light" disabled={!connected} onClick={()=>toggle('audio')}>{audioOn?'كتم مسار الصوت':'تشغيل مسار الصوت'}</button><button className="btn light" disabled={!connected} onClick={()=>toggle('video')}>{videoOn?'إيقاف الفيديو':'تشغيل الفيديو'}</button></>}</div>{invite&&<div className="room-invite"><label>رابط دعوة خاص (لعضو الفريق فقط)<input dir="ltr" readOnly value={invite} onFocus={e=>e.currentTarget.select()}/></label><button className="btn light" onClick={()=>{void navigator.clipboard.writeText(invite).then(()=>setStatus('تم نسخ الدعوة.')).catch(()=>setStatus('حدد الرابط وانسخه يدوياً.'))}}>نسخ الدعوة</button><p>الدعوة لمرة واحدة؛ مهلة الانضمام دقيقتان، والغرفة خمس دقائق.</p></div>}<p role="status" className="room-status" data-testid="room-status">{status}</p><div className="lab-checks"><p data-testid="room-connected">الاتصال: {connected?'متصل':'غير متصل'}</p><p data-testid="room-video">الفيديو: {videoOK?'تم استقبال إطارات':'لم يتم التحقق'}</p><p data-testid="room-audio">الصوت الصامت: {audioOK?'تم استقبال حزم صوت':'لم يتم التحقق'}</p></div><a className="btn light" href="/translation" target="_blank" rel="noopener noreferrer">فتح محرك الترجمة الصوتية المحلي في تبويب مستقل</a><p>الاتصال مباشر بدون STUN أو TURN؛ قد يعمل على شبكة مشتركة لكن لا يضمن الاتصال بين شبكات مختلفة. لا تُشارك الدعوة علناً.</p></section>
}
