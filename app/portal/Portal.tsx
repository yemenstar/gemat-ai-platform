"use client";
import {useEffect,useState,type FormEvent} from "react";
import Appointments from "./Appointments";
import {portalClient,requestFields,profileFields,countries,skills,statuses} from "../../lib/portal";
type Row={id:string;country:string;skill:string;customer_name:string;phone:string;status:string;created_at:string};
type CV={reference:string;country:string;display_name:string;experience:string;skills:string;languages:string;education:string;status:string;consent_confirmed:boolean;approved_at:string|null};
type Offer={country:string;price_sar:number|null;min_days:number|null;max_days:number|null;contract_days:number|null;published:boolean};
export default function Portal({admin=false}:{admin?:boolean}){
 const [client]=useState(portalClient);
 const [owner,setOwner]=useState(""),[cvLive,setCvLive]=useState(false);
 const [session,setSession]=useState(false),[ready,setReady]=useState(false),[live,setLive]=useState(false),[busy,setBusy]=useState(false),[msg,setMsg]=useState("");
 const [rows,setRows]=useState<Row[]>([]),[profiles,setProfiles]=useState<CV[]>([]),[offers,setOffers]=useState<Offer[]>([]);
 const [media,setMedia]=useState<{url:string,kind:string}|null>(null);
 const [filter,setFilter]=useState("all"),[query,setQuery]=useState("");
 const [email,setEmail]=useState(""),[password,setPassword]=useState("");
 async function load(){
  const s=await client.from("gemat_portal_settings").select("live_intake,cv_publication_open").eq("id",true).single();
  setLive(s.data?.live_intake===true);setCvLive(s.data?.cv_publication_open===true);setReady(!s.error);
  const u=await client.auth.getUser();if(u.error||!u.data.user)throw Error("auth");setOwner(u.data.user.id);
  let requestQuery=client.from("gemat_requests").select(requestFields).order("created_at",{ascending:false}).limit(200);if(!admin)requestQuery=requestQuery.eq("owner_id",u.data.user.id);
  const [r,c,o]=await Promise.all([requestQuery,client.from("gemat_cv_catalog").select(profileFields).order("created_at",{ascending:false}).limit(100),client.from("gemat_offers").select("country,price_sar,min_days,max_days,contract_days,published").order("country")]);
  if(r.error||c.error||o.error)throw Error("load");setRows(r.data||[]);setProfiles(c.data||[]);setOffers(o.data||[]);
 }
 useEffect(()=>{let active=true;client.from("gemat_portal_settings").select("live_intake,cv_publication_open").eq("id",true).single().then(r=>{if(active){setReady(!r.error);setLive(r.data?.live_intake===true)}});return()=>{active=false}},[client]);
 async function run(fn:()=>Promise<void>,success:string){setBusy(true);setMsg("");try{await fn();setMsg(success)}catch{setMsg("تعذر تنفيذ العملية. تحقق من الاتصال والصلاحيات؛ لم يُؤكد الحفظ.")}finally{setBusy(false)}}
 async function login(e:FormEvent){e.preventDefault();await run(async()=>{
  const {data,error}=await client.auth.signInWithPassword({email:email.trim(),password});
  setPassword("");if(error||!data.user)throw Error("login");
  if(admin){const {data:role,error:err}=await client.from("gemat_cv_admins").select("user_id").eq("user_id",data.user.id).maybeSingle();if(err||!role){await client.auth.signOut();throw Error("role")}}
  try{await load();setSession(true)}catch(e){await client.auth.signOut();throw e}
 },"تم تسجيل الدخول.") }
 async function logout(){await run(async()=>{await client.auth.signOut();setSession(false);setOwner("");setRows([]);setProfiles([]);setOffers([]);setPassword("");setMedia(null)},"تم تسجيل الخروج.")}
 async function request(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const f=new FormData(form);await run(async()=>{
  if(!live||f.get("consent")!=="on")throw Error("off");
  const {error}=await client.from("gemat_requests").insert({country:f.get("country"),skill:f.get("skill"),customer_name:String(f.get("name")).trim(),phone:String(f.get("phone")).replace(/[\s()-]/g,""),consent_at:new Date().toISOString()});if(error)throw error;form.reset();await load();
 },"تم حفظ الاستفسار. يمكنك متابعة حالته هنا.")}
 async function saveCV(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget,f=new FormData(form);await run(async()=>{
  const reference="GEMAT-"+Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
  const {error}=await client.from("gemat_cv_catalog").insert({reference,country:f.get("country"),display_name:f.get("display_name"),experience:f.get("experience"),skills:f.get("skills"),languages:f.get("languages"),education:f.get("education"),status:"draft",consent_confirmed:false});if(error)throw error;form.reset();await load();
 },"تم إنشاء مسودة غير منشورة.")}
 async function upload(cv:CV,kind:"pdf"|"video",file:File|undefined){if(!file)return;await run(async()=>{
  const mime=kind==="pdf"?"application/pdf":"video/mp4";if(file.type!==mime||file.size>6291456||!file.size)throw Error("file");
  const {error}=await client.storage.from("gemat-cv-media").upload(cv.reference+"/"+(kind==="pdf"?"cv.pdf":"intro.mp4"),file,{contentType:mime,upsert:false});if(error)throw error;
 },"تم رفع الملف الخاص. لم يُنشر.")}
 async function viewMedia(cv:CV,kind:"pdf"|"video"){await run(async()=>{
  const {data,error}=await client.storage.from("gemat-cv-media").createSignedUrl(cv.reference+"/"+(kind==="pdf"?"cv.pdf":"intro.mp4"),60);
  if(error||!data?.signedUrl)throw Error("media");setMedia({url:data.signedUrl,kind});
 },"تم تجهيز رابط خاص لمدة دقيقة.")}
 async function publish(cv:CV){if(!cvLive||!window.confirm("هل تم التحقق من صحة جميع المعلومات، وموافقة صاحبة السيرة على النشر، وخلو الملفات من الهويات والبيانات الخاصة؟"))return;await run(async()=>{
  const {error}=await client.from("gemat_cv_catalog").update({status:"published",consent_confirmed:true,approved_at:new Date().toISOString()}).eq("reference",cv.reference);if(error)throw error;await load();
 },"تم اعتماد الملف للنشر.")}
 async function withdraw(cv:CV){await run(async()=>{const {error}=await client.from("gemat_cv_catalog").update({status:"withdrawn",consent_confirmed:false,approved_at:null}).eq("reference",cv.reference);if(error)throw error;await load()},"تم سحب الملف.")}
 async function status(id:string,status:string){await run(async()=>{const {data,error}=await client.from("gemat_requests").update({status,updated_at:new Date().toISOString()}).eq("id",id).select("id").single();if(error||!data)throw Error("status");await load()},"تم تحديث الحالة.")}
 async function saveOffer(e:FormEvent<HTMLFormElement>,o:Offer){e.preventDefault();const f=new FormData(e.currentTarget);await run(async()=>{
  const num=(k:string)=>f.get(k)===""?null:Number(f.get(k));const values={price_sar:num("price_sar"),min_days:num("min_days"),max_days:num("max_days"),contract_days:num("contract_days"),published:f.get("published")==="on",updated_at:new Date().toISOString()};
  const {data,error}=await client.from("gemat_offers").update(values).eq("country",o.country).select("country").single();if(error||!data)throw Error("offer");await load();
 },"تم حفظ العرض.")}
 return <main dir="rtl" className="portal-shell"><header><div className="container nav"><a href="/" className="brand"><img src="/gemat-logo.webp" alt="GEMAT" width="60" height="60"/><b>قمة الاختيار للاستقدام</b></a><a className="btn light" href="/">الصفحة الرئيسية</a>{session&&<button className="btn light" disabled={busy} onClick={logout}>خروج</button>}</div></header>
 <section className="section"><div className="container"><div className="heading"><h1>{admin?"لوحة الإدارة":"بوابة العملاء"}</h1><p>{admin?"إدارة الطلبات والسير الذاتية والعروض — حسابات الإدارة المعتمدة فقط":"متابعة استفساراتك عبر حسابك الخاص"}</p></div>
 {!ready&&<p className="portal-notice">إعداد قاعدة البيانات قيد التحقق. لا تُرسل بيانات شخصية.</p>}
 {msg&&<p className="portal-notice" role="status">{msg}</p>}
 {session&&admin&&<nav className="portal-tabs"><a href="#requests">الطلبات ({rows.length})</a><a href="#appointments">المواعيد</a><a href="#cv">السير الذاتية ({profiles.length})</a><a href="#offers">العروض ({offers.length})</a></nav>}
 {!session?<form className="card portal-form" onSubmit={login}><h2>تسجيل الدخول</h2><label>البريد الإلكتروني<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>كلمة المرور<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="btn" disabled={busy||!ready}>دخول</button>{!admin?<p><a href="/account">إنشاء حساب أو استعادة كلمة المرور</a></p>:<p>لاستعادة دخول المدير تواصل مع مسؤول الحساب.</p>}</form>:<>
 <div className="card" id="requests"><h2>الطلبات</h2><p>{rows.length} طلب مسجل</p><button className="btn light" disabled={busy} onClick={()=>run(load,"تم تحديث البيانات.")}>تحديث</button>
 {rows.map(r=><article className="portal-row" key={r.id}><div><b>{countries[r.country]||r.country} · {skills[r.skill]||r.skill}</b><p>{r.customer_name} · <span dir="ltr">{r.phone}</span></p><small>{new Date(r.created_at).toLocaleDateString("ar-SA")}</small></div><div>{admin?<select aria-label="حالة الطلب" disabled={busy} value={r.status} onChange={e=>status(r.id,e.target.value)}>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>:<strong>{statuses[r.status]||r.status}</strong>}</div></article>)}
 {!rows.length&&<p>لا توجد طلبات مسجلة.</p>}</div>
 {owner&&<Appointments client={client} admin={admin} live={live} owner={owner}/>}
 {!admin&&<div className="card portal-gap"><h2>طلب استقدام جديد</h2>{!live?<p>استقبال الطلبات الفعلية متوقف حتى اعتماد الخصوصية والجاهزية. <a href="https://wa.me/966505627031">تواصل مع الشركة</a>.</p>:<form className="portal-form" onSubmit={request}><label>الاسم الأول<input name="name" minLength={2} maxLength={80} required/></label><label>رقم التواصل<input name="phone" type="tel" required maxLength={20}/></label><label>الدولة<select name="country">{Object.entries(countries).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><label>المهارة<select name="skill">{Object.entries(skills).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><label><input type="checkbox" name="consent" required/> أوافق على استخدام البيانات للتواصل بشأن الطلب، وفق <a href="/privacy">إشعار الخصوصية</a>.</label><button className="btn" disabled={busy}>إرسال الاستفسار</button></form>}</div>}
 {admin&&<><div className="card portal-gap" id="cv"><h2>إدارة السير الذاتية</h2>{media&&<div className="portal-notice"><a href={media.url} target="_blank" rel="noopener noreferrer">فتح الملف الخاص (رابط لمدة دقيقة)</a><button className="btn light" onClick={()=>setMedia(null)}>إغلاق</button></div>}<form className="portal-form" onSubmit={saveCV}><label>الدولة<select name="country">{Object.entries(countries).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>{[["display_name","اسم عرض مختصر (لا تضع الاسم الكامل)"],["experience","الخبرة"],["skills","المهارات"],["languages","اللغات"],["education","التعليم"]].map(([k,v])=><label key={k}>{v}<input name={k} maxLength={180}/></label>)}<button className="btn" disabled={busy}>إنشاء مسودة</button></form><label>بحث<input value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="حالة السيرة" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">الكل</option><option value="draft">مسودة</option><option value="published">منشورة</option><option value="withdrawn">مسحوبة</option></select>{profiles.filter(p=>(filter==="all"||p.status===filter)&&[p.reference,p.display_name,p.country,p.skills].join(" ").includes(query)).map(p=><article className="portal-row" key={p.reference}><div><b>{p.reference} · {countries[p.country]||p.country}</b><p>{p.display_name} · {p.status}</p><p>{p.skills}</p></div><div>{p.status==="draft"&&<><label>PDF خاص<input type="file" accept="application/pdf" disabled={busy} onChange={e=>upload(p,"pdf",e.target.files?.[0])}/></label><label>فيديو MP4 خاص<input type="file" accept="video/mp4" disabled={busy} onChange={e=>upload(p,"video",e.target.files?.[0])}/></label><button className="btn" disabled={busy||!cvLive} onClick={()=>publish(p)}>اعتماد ونشر</button>{!cvLive&&<small>النشر معطل حتى اعتماد التشغيل.</small>}</>}<button className="btn light" disabled={busy} onClick={()=>viewMedia(p,"pdf")}>معاينة PDF خاص</button><button className="btn light" disabled={busy} onClick={()=>viewMedia(p,"video")}>معاينة الفيديو</button>{p.status==="published"&&<button className="btn light" disabled={busy} onClick={()=>withdraw(p)}>سحب النشر</button>}</div></article>)}</div>
 <div className="card portal-gap" id="offers"><h2>العروض والأسعار</h2><div className="grid3">{offers.map(o=><form key={o.country} className="portal-form card" onSubmit={e=>saveOffer(e,o)}><h3>{countries[o.country]}</h3>{[["price_sar","السعر بالريال",o.price_sar,1000000],["min_days","الحد الأدنى (يوم)",o.min_days,730],["max_days","الحد الأعلى (يوم)",o.max_days,730],["contract_days","مدة العقد (يوم)",o.contract_days,730]].map(([k,v,n,max])=><label key={String(k)}>{v}<input name={String(k)} type="number" min={1} max={Number(max)} defaultValue={n??""}/></label>)}<label><input type="checkbox" name="published" defaultChecked={o.published}/> نشر العرض المعتمد فقط</label><button className="btn" disabled={busy}>حفظ</button></form>)}</div></div></>}
 </>}</div></section></main>
}
