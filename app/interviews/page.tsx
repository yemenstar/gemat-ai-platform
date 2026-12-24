'use client';
import {useRef,useState,useEffect} from 'react';
import PeerLab from './PeerLab';
import InterviewRoom from './InterviewRoom';
import './lab.css';
const languages=[['ar-SA','العربية'],['en-US','English'],['fil-PH','Filipino'],['am-ET','Amharic'],['bn-BD','Bengali']];
export default function Interviews(){
 const video=useRef<HTMLVideoElement>(null);
 const stream=useRef<MediaStream|null>(null);
 const [consent,setConsent]=useState(false);
 const [active,setActive]=useState(false);const [pending,setPending]=useState(false);const generation=useRef(0);
 const [status,setStatus]=useState('');
 const [lang,setLang]=useState('ar-SA');
 const [sample,setSample]=useState('');
 function stop(){generation.current++;setPending(false);stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setActive(false);}
 useEffect(()=>()=>{generation.current++;stream.current?.getTracks().forEach(t=>t.stop());window.speechSynthesis?.cancel();},[]);
 async function start(){if(!consent||stream.current||pending)return;const ticket=++generation.current;setPending(true);try{if(!navigator.mediaDevices?.getUserMedia)throw Error('unsupported');const s=await navigator.mediaDevices.getUserMedia({video:true,audio:true});if(ticket!==generation.current){s.getTracks().forEach(t=>t.stop());return;}stream.current=s;if(video.current)video.current.srcObject=s;setActive(true);setStatus('تم تشغيل الأجهزة محلياً');}catch(e){if(ticket===generation.current)setStatus(e instanceof Error&&e.name==='NotFoundError'?'لا توجد كاميرا أو ميكروفون متاحان.':e instanceof Error&&e.name==='NotAllowedError'?'تم رفض الإذن. تحقق من إعدادات المتصفح والجهاز.':'تعذر تشغيل الأجهزة. تحقق من HTTPS والأذونات.');}finally{if(ticket===generation.current)setPending(false);}}
 function speak(){if(!('speechSynthesis' in window)){setStatus('المتصفح لا يدعم النطق');return;}const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase()===lang.toLowerCase());if(!voice){setStatus('لا يتوفر صوت مطابق لهذه اللغة على الجهاز');return;}const u=new SpeechSynthesisUtterance(sample);u.voice=voice;u.lang=lang;speechSynthesis.speak(u);}
 return <main dir="rtl" className="lab-wrap"><a href="/portal">العودة لبوابة الخدمات</a><h1>GEMAT | مختبر المقابلات</h1><p>بيئة اختبار افتراضية فقط. اختر اختبار WebRTC الاصطناعي أو مختبر الأجهزة المحلي؛ لا تسجل أي مقابلة حقيقية.</p><InterviewRoom/><PeerLab/><section className="lab-card"><h2>اختبار الأجهزة المحلي (اختياري)</h2><p>لا تستخدمه مع أشخاص أو بيانات حقيقية أثناء الاختبار.</p><label><input type="checkbox" checked={consent} disabled={active||pending} onChange={e=>setConsent(e.target.checked)}/> أوافق على تشغيل الكاميرا والميكروفون لاختبار الأجهزة محلياً</label><div><video ref={video} autoPlay muted playsInline style={{width:'100%',maxWidth:640,background:'#172b3a',aspectRatio:'16/9'}}/></div><button className="btn" disabled={!consent||active||pending} onClick={start}>{pending?"بانتظار الإذن…":"اختبار الأجهزة"}</button> <button className="btn" disabled={!active&&!pending} onClick={stop}>إيقاف</button><p role="status">{status}</p></section><section className="lab-card"><h2>اختبار نطق النص</h2><p>هذه الأداة تقرأ النص المدخل بلغته ولا تقوم بترجمته.</p><select value={lang} onChange={e=>setLang(e.target.value)}>{languages.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select><div><textarea value={sample} onChange={e=>setSample(e.target.value)} maxLength={300} placeholder="نص اصطناعي فقط، دون بيانات شخصية"/></div><button className="btn" disabled={!sample.trim()} onClick={speak}>اختبار النطق</button><p><a href="/translation">مختبر الترجمة المحلية</a> · <a href="/admin#interviews">إدارة المواعيد والتقييمات</a></p></section></main>;
}
