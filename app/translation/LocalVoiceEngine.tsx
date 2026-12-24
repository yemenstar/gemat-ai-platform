'use client';
import {useEffect,useRef,useState} from 'react';
const langs={ar:['العربية','ar'],en:['الإنجليزية','en'],tl:['الفلبينية (تاغالوغ)','fil'],am:['الأمهرية','am'],bn:['البنغالية','bn']} as const;
type Lang=keyof typeof langs;
type Message={id:number;kind:'progress'|'transcript'|'result'|'error';stage?:string;progress?:number;text?:string;transcript?:string;translation?:string;message?:string};
const MAX=5*1024*1024;
async function decode(file:File):Promise<Float32Array>{
 if(file.size>MAX||file.size===0)throw Error('اختر ملفًا صوتيًا أقل من 5 ميغابايت.');
 const ac=new AudioContext();
 try{
  const buffer=await ac.decodeAudioData(await file.arrayBuffer());
  if(buffer.duration<0.5||buffer.duration>20)throw Error('مدة المقطع من نصف ثانية إلى 20 ثانية فقط.');
  const render=new OfflineAudioContext(1,Math.ceil(buffer.duration*16000),16000);
  const node=render.createBufferSource();node.buffer=buffer;node.connect(render.destination);node.start();
  return new Float32Array((await render.startRendering()).getChannelData(0));
 }finally{await ac.close().catch(()=>{})}
}
export default function LocalVoiceEngine(){
 const [source,setSource]=useState<Lang>('ar'),[target,setTarget]=useState<Lang>('en'),[consent,setConsent]=useState(false),[mode,setMode]=useState<'audio'|'text'>('audio'),[file,setFile]=useState<File|null>(null),[text,setText]=useState(''),[transcript,setTranscript]=useState(''),[translation,setTranslation]=useState(''),[status,setStatus]=useState('جاهز — لم يتم تنزيل النماذج بعد.'),[busy,setBusy]=useState(false),[progress,setProgress]=useState<number|null>(null);
 const worker=useRef<Worker|null>(null),seq=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|null>(null),fileInput=useRef<HTMLInputElement>(null);
 function clearTimer(){if(timer.current)clearTimeout(timer.current);timer.current=null;}
 function stop(message:string){seq.current++;clearTimer();worker.current?.terminate();worker.current=null;setBusy(false);setProgress(null);setStatus(message);}
 useEffect(()=>()=>{seq.current++;clearTimer();worker.current?.terminate();window.speechSynthesis?.cancel()},[]);
 function clear(){setTranscript('');setTranslation('');setProgress(null);window.speechSynthesis?.cancel()}
 function wipe(){stop('تم مسح بيانات الاختبار من الواجهة وإيقاف المحرك.');setFile(null);setText('');clear();if(fileInput.current)fileInput.current.value='';setConsent(false)}
 async function run(){
  if(busy||!consent||source===target||(mode==='audio'?!file:!text.trim()))return;
  clear();setBusy(true);setStatus('تهيئة المحرك المحلي…');const id=++seq.current;
  try{
   let pcm:Float32Array|undefined;
   if(mode==='audio'&&file){setStatus('قراءة المقطع محليًا دون رفعه…');pcm=await decode(file);if(id!==seq.current)return}
   if(!worker.current)worker.current=new Worker('/gemat-voice-worker.mjs',{type:'module'});
   const w=worker.current;
   w.onmessage=(event:MessageEvent<Message>)=>{const m=event.data;if(m.id!==seq.current||m.id!==id)return;
    if(m.kind==='progress'){setStatus(m.stage??'جارٍ المعالجة');setProgress(typeof m.progress==='number'?m.progress:null);return;}
    if(m.kind==='transcript'){setTranscript(m.text??'');return;}
    clearTimer();setBusy(false);setProgress(null);
    if(m.kind==='result'){setTranscript(m.transcript??'');setTranslation(m.translation??'');setStatus('اكتملت المعالجة بالنموذج المحلي. تحقق من دقة المعنى قبل الاستخدام.')}
    else {stop(m.message??'تعذر تشغيل المحرك.');}
   };
   w.onerror=()=>{if(id===seq.current)stop('تعذر تحميل المحرك المحلي في هذا المتصفح.')};
   timer.current=setTimeout(()=>{if(id===seq.current)stop('انتهت مهلة تنزيل النموذج أو المعالجة. جرّب شبكة أسرع أو حاسوبًا.')},10*60*1000);
   if(pcm)w.postMessage({id,mode,source,target,pcm},[pcm.buffer]);else w.postMessage({id,mode,source,target,text:text.trim()});
  }catch(e){if(id===seq.current)stop(e instanceof Error?e.message:'تعذر قراءة الملف.')}
 }
 function speak(){
  const s=window.speechSynthesis;
  if(!s){setStatus('النطق غير مدعوم على هذا الجهاز. الترجمة النصية ما زالت متاحة.');return}
  const voice=s.getVoices().find(v=>v.localService&&(v.lang.toLowerCase().split('-')[0]===langs[target][1]||(target==='tl'&&v.lang.toLowerCase().split('-')[0]==='tl')));
  if(!voice){setStatus('لم يُعثر على صوت محلي لهذه اللغة. لم يتم إرسال النص لخدمة بديلة.');return}
  s.cancel();const u=new SpeechSynthesisUtterance(translation);u.voice=voice;u.lang=voice.lang;u.onend=()=>setStatus('انتهى النطق المحلي.');u.onerror=()=>setStatus('تعذر تشغيل الصوت المحلي.');s.speak(u);setStatus('تشغيل الترجمة بصوت محلي…');
 }
 return <section className="tr-card tr-model" aria-label="محرك الذكاء الاصطناعي المحلي">
  <div className="tr-model-top"><h2>محرك الترجمة الصوتية بالذكاء الاصطناعي</h2><span>بدون مفتاح API</span></div>
  <p>Whisper للتعرف على الكلام وM2M100 للترجمة الحرة. المعالجة داخل المتصفح، دون إرسال ملف الصوت أو النص إلى خدمة استدلال. تُحمّل ملفات النماذج العامة من Hugging Face عند أول استخدام (نحو 650 ميغابايت أو أكثر) وقد تحتاج ذاكرة كبيرة. ابدأ بالحاسوب وشبكة Wi-Fi.</p>
  <label className="tr-check"><input type="checkbox" checked={consent} disabled={busy} onChange={e=>{setConsent(e.target.checked);if(!e.target.checked)wipe()}}/> أوافق على تنزيل النماذج العامة وأؤكد أن المدخلات افتراضية فقط</label>
  <div className="tr-pair"><label>لغة المصدر<select value={source} disabled={busy} onChange={e=>{setSource(e.target.value as Lang);clear()}}>{Object.entries(langs).map(([v,[name]])=><option value={v} key={v}>{name}</option>)}</select></label><button className="btn light" disabled={busy} aria-label="عكس لغتي المحرك" onClick={()=>{setSource(target);setTarget(source);clear();setText('');setFile(null);if(fileInput.current)fileInput.current.value=''}}>⇄</button><label>لغة الهدف<select value={target} disabled={busy} onChange={e=>{setTarget(e.target.value as Lang);clear()}}>{Object.entries(langs).map(([v,[name]])=><option value={v} key={v}>{name}</option>)}</select></label></div>
  <div className="tr-actions"><button className={'btn '+(mode==='audio'?'':'light')} disabled={busy} aria-pressed={mode==='audio'} onClick={()=>{setMode('audio');clear()}}>ملف صوتي افتراضي</button><button className={'btn '+(mode==='text'?'':'light')} disabled={busy} aria-pressed={mode==='text'} onClick={()=>{setMode('text');clear()}}>نص افتراضي حر</button></div>
  {mode==='audio'?<label>مقطع صوتي اصطناعي (20 ثانية كحد أقصى)<input ref={fileInput} type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.webm" disabled={busy||!consent} onChange={e=>{setFile(e.target.files?.[0]??null);clear()}}/></label>:<label>نص اختبار حر<textarea value={text} rows={3} maxLength={500} disabled={busy||!consent} onChange={e=>{setText(e.target.value);clear()}} placeholder="اكتب عبارة افتراضية جديدة"/></label>}
  <div className="tr-actions"><button className="btn" disabled={busy||!consent||source===target||(mode==='audio'?!file:!text.trim())} onClick={run}>{mode==='audio'?'تحويل الصوت وترجمته':'ترجمة بالنموذج المحلي'}</button>{busy&&<button className="btn light" onClick={()=>stop('تم إلغاء المعالجة.')}>إلغاء المعالجة</button>}<button className="btn light" onClick={wipe}>مسح الاختبار</button></div>
  <p role="status" data-testid="local-engine-status">{status}</p>{progress!==null&&<progress max={100} value={progress} aria-label="تقدم تنزيل الملف"/>}
  {transcript&&<div className="tr-output"><span className="tr-label">النص المستخرج / المدخل</span><p dir="auto" data-testid="local-engine-transcript">{transcript}</p></div>}
  {translation&&<div className="tr-output"><span className="tr-label">ترجمة النموذج (غير معتمدة بشريًا)</span><p dir="auto" data-testid="local-engine-result">{translation}</p><button className="btn light" onClick={speak}>نطق الترجمة على الجهاز</button></div>}
  <small>لا توجد ترجمة وهمية عند الفشل، ولا اتصال بميكروفون أو تسجيل مقابلة في هذا الاختبار. النطق يعتمد على وجود صوت مثبت محليًا. المسح يوقف المحرك ويزيل المدخلات من الواجهة؛ يحتفظ المتصفح بملفات النماذج فقط وفق تخزينه المؤقت.</small>
 </section>
}
