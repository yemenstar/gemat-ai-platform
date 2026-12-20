'use client';
import {useRef,useState,useEffect} from 'react';
const languages=[['ar-SA','العربية'],['en-US','English'],['fil-PH','Filipino'],['am-ET','Amharic'],['bn-BD','Bengali']];
export default function Interviews(){
 const video=useRef<HTMLVideoElement>(null);
 const stream=useRef<MediaStream|null>(null);
 const [consent,setConsent]=useState(false);
 const [active,setActive]=useState(false);
 const [status,setStatus]=useState('');
 const [lang,setLang]=useState('ar-SA');
 const [sample,setSample]=useState('');
 function stop(){stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setActive(false);}
 useEffect(()=>()=>{stream.current?.getTracks().forEach(t=>t.stop());},[]);
 async function start(){if(!consent||stream.current)return;try{const s=await navigator.mediaDevices.getUserMedia({video:true,audio:true});stream.current=s;if(video.current)video.current.srcObject=s;setActive(true);setStatus('تم تشغيل الأجهزة محلياً');}catch{setStatus('تعذر تشغيل الكاميرا أو الميكروفون. تحقق من الأذونات.');}}
 function speak(){if(!('speechSynthesis' in window)){setStatus('المتصفح لا يدعم النطق');return;}const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()===lang.toLowerCase());if(!voice){setStatus('لا يتوفر صوت مطابق لهذه اللغة على الجهاز');return;}const u=new SpeechSynthesisUtterance(sample);u.voice=voice;u.lang=lang;speechSynthesis.speak(u);}
 return <main dir="rtl" className="container" style={{padding:'32px 16px'}}><a href="/">العودة للرئيسية</a><h1>GEMAT | مختبر المقابلات</h1><p>نسخة تطوير محلية لا تتصل بطرف آخر ولا تسجل المقابلة ولا تترجم الكلام.</p><label><input type="checkbox" checked={consent} disabled={active} onChange={e=>setConsent(e.target.checked)}/> أوافق على تشغيل الكاميرا والميكروفون لاختبار الأجهزة محلياً</label><div><video ref={video} autoPlay muted playsInline style={{width:'100%',maxWidth:640,background:'#172b3a',aspectRatio:'16/9'}}/></div><button className="btn" disabled={!consent||active} onClick={start}>اختبار الأجهزة</button> <button className="btn" disabled={!active} onClick={stop}>إيقاف</button><p role="status">{status}</p><h2>اختبار نطق النص</h2><p>هذه الأداة تقرأ النص المدخل بلغته ولا تقوم بترجمته.</p><select value={lang} onChange={e=>setLang(e.target.value)}>{languages.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select><div><textarea value={sample} onChange={e=>setSample(e.target.value)} placeholder="أدخل نصاً باللغة المختارة"/></div><button className="btn" disabled={!sample.trim()} onClick={speak}>اختبار النطق</button></main>;
}
