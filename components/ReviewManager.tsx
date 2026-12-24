"use client";
import {useState} from "react";
import Shell from "./Shell";
import {useLang} from "./Lang";
export default function ReviewManager(){
 const {ar}=useLang(); const [rows,setRows]=useState([["DEMO-101","الفلبين","Philippines",0],["DEMO-102","إثيوبيا","Ethiopia",1],["DEMO-103","بنجلاديش","Bangladesh",2]] as [string,string,string,number][]);
 const stages=ar?["جديد","مقابلة","مراجعة","مكتمل"]:["New","Interview","Review","Complete"];
 return <Shell><main className="wrap page"><h1>{ar?"معاينة لوحة المدير":"Manager dashboard preview"}</h1><p className="limits">{ar?"محاكاة مستقلة لواجهة الإدارة، لا تتصل بقاعدة بيانات الشركة ولا تحتاج بيانات الدخول. التعديلات مؤقتة.":"Independent admin simulation; no connection to company data or login details. Changes are temporary."}</p><div className="review-stats">{stages.map((s,i)=><div className="panel" key={s}><h3>{s}</h3><strong>{rows.filter(r=>r[3]===i).length}</strong></div>)}</div><section className="panel"><h2>{ar?"طلبات افتراضية":"Sample orders"}</h2>{rows.map((r,i)=><div key={r[0]} className="review-order"><b>{r[0]}</b><span>{ar?r[1]:r[2]}</span><label>{ar?"حالة الطلب":"Order status"} <select value={r[3]} onChange={e=>setRows(old=>old.map((x,j)=>j===i?[x[0],x[1],x[2],Number(e.target.value)]:x))}>{stages.map((s,j)=><option key={s} value={j}>{s}</option>)}</select></label></div>)}</section><a href="/evaluation" className="btn gold">{ar?"قيّم واجهة الإدارة":"Rate the admin experience"}</a></main></Shell>
}
