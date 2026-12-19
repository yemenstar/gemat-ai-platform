import OpenAI from "openai";
import {NextResponse} from "next/server";
import {body,countries,dbReady,isOriginAllowed,liveReady,publicOffers,rate} from "../../../lib/operations";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const enabled=()=>process.env.GEMAT_AI_ENABLED==="true"&&dbReady()&&Boolean(process.env.OPENAI_API_KEY);
const response=(reply:string,mode="information",status=200)=>NextResponse.json({reply,mode},{status,headers:{"Cache-Control":"no-store"}});
export async function GET(){return NextResponse.json({enabled:enabled()},{headers:{"Cache-Control":"no-store"}})}
const names={Philippines:"الفلبين",Ethiopia:"إثيوبيا",Bangladesh:"بنجلاديش"};
export async function POST(request:Request){
 try{
 const b=await body(request);const ar=b.language!=="en";const t=(a:string,e:string)=>ar?a:e;
 if(!isOriginAllowed(request))return response(t("تعذر معالجة السؤال.","Request not allowed."),"information",403);
 const message=typeof b.message==="string"?b.message.trim().slice(0,500):"";
 if(!message)return response(t("يرجى كتابة السؤال.","Please enter your question."),"information",400);
 const q=message.normalize("NFKC").toLowerCase();
 const offers=await publicOffers().catch(()=>[]);
 const contact=t("للتأكيد تواصل مع الشركة على 920007209 أو واتساب 0505627031.","Contact the company at 920007209 or WhatsApp 0505627031 to confirm.");
 const requestInfo=liveReady()?t("يمكنك إرسال استفسار من قسم طلب الاستقدام، والحصول على رمز متابعة خاص. لا تشارك الرمز أو بيانات الهاتف هنا.","Submit an enquiry in the request section and keep the private tracking code. Do not share the code or phone here."):t("استقبال الطلبات الحقيقية غير مفعّل على هذه النسخة؛ يرجى التواصل مباشرة مع الشركة.","Live submissions are not enabled on this preview; contact the company directly.");
 const pricing=/سعر|أسعار|اسعار|تكلف|تكلّف|تكاليف|رسوم|ريال|مبلغ|سعر|مد[ةه]|مدد|يستغرق|تستغرق|وقت|كم يوم|كم شهر|price|cost|fee|sar|how much|how long|duration|timeline|days|weeks|months/.test(q);
 if(pricing){
  const selected=countries.filter(c=>c==="Philippines"?/فلبين|philipp/.test(q):c==="Ethiopia"?/ثيوب|ethiop/.test(q):/بنجل|بنغل|banglad/.test(q));
  const lines=(selected.length?selected:countries).map(c=>{const row=offers.find(x=>x.country===c);const name=ar?names[c]:c;
   if(!row)return t(name+": السعر والمدة غير منشورين من الإدارة حتى الآن.",name+": price and duration have not been published by management.");
   const price=row.price_sar!==null?t(row.price_sar+" ريال سعودي، شامل الضريبة وغير شامل التأمين.",row.price_sar+" SAR, VAT included and insurance excluded."):t("السعر غير منشور.","Price not published.");
   const time=row.min_days!==null&&row.max_days!==null?t("الوصول المتوقع بمشيئة الله خلال "+row.min_days+" إلى "+row.max_days+" يوماً.","Expected arrival "+row.min_days+"–"+row.max_days+" days."):t("لم تعتمد الإدارة مدة الاستقدام للنشر.","Duration has not been published.");
   const contract=row.contract_days!==null?t("مدة الاستقدام المحددة بحسب بيانات الشركة "+row.contract_days+" يوماً؛ العقد المعتمد هو المرجع.","Company-stated timeframe: "+row.contract_days+" days; refer to the approved contract."):"";
   return name+": "+price+" "+time+" "+contract;});
  return response((!dbReady()?t("بيانات الشركة للمعاينة فقط، غير متصلة بقاعدة البيانات.\n","Company-provided preview figures; database not connected.\n"):"")+lines.join("\n")+ "\n"+t("المدة المتوقعة تقديرية، ولا تؤكد توافر العمالة أو عقداً ملزماً. ","Expected arrival is an estimate, not a guarantee of availability or contract. ")+contact);
 }
 if(/تتبع|متابع|حالة الطلب|tracking|track|request status/.test(q))return response(requestInfo+" "+contact);
 if(/دول|جنسي|فلبين|ثيوب|بنجل|بنغل|countries|country|philipp|ethiop|banglad/.test(q))return response(t("الدول المعتمدة في المنصة هي الفلبين وإثيوبيا وبنجلاديش. ","The listed source countries are the Philippines, Ethiopia and Bangladesh. ")+requestInfo+" "+contact);
 if(/طلب|استفسار|request|apply|enquir/.test(q))return response(requestInfo+" "+contact);
 if(!enabled())return response(t("يمكنني عرض المعلومات التي اعتمدتها الشركة حول الدول والأسعار والمدد والطلبات. خدمة الذكاء الاصطناعي غير مفعلة حالياً. ","I can show company-approved countries, prices, durations and enquiry information. AI is not enabled yet. ")+contact);
 // Do not pass obvious contact/identity data to models, and never retrieve customer records.
 if(/[0-9٠-٩۰-۹]{7,}|@|هوية|جواز|passport|identity number/.test(q))return response(t("يرجى عدم مشاركة معلومات شخصية أو وثائق في المحادثة. ","Do not share personal information or documents in chat. ")+contact);
 if(!await rate(request,"assistant",60,5))return response(t("تم بلوغ الحد التجريبي. ","The preview limit has been reached. ")+contact,"information",429);
 const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:12000,maxRetries:0});
 const result=await client.chat.completions.create({model:process.env.OPENAI_MODEL||"gpt-4.1-mini",temperature:0.1,max_tokens:220,messages:[
 {role:"system",content:"You are GEMAT ALEKHTIAR's public recruitment assistant. Respond in "+(ar?"Arabic":"English")+". Only source countries: Philippines, Ethiopia, Bangladesh. Do not give numbers for prices, dates, availability, legal or contract claims, or confirm order status. Published prices include VAT and exclude insurance. Refer to the website's published prices section for figures. Do not request or output personal data. The following is the ONLY approved published offer data: "+JSON.stringify(offers)+". Live enquiries: "+String(liveReady())+". If disabled, never say customers can submit real requests. For unknown details refer to 920007209 or WhatsApp 0505627031. No other services, claims, or commitments. Answer briefly."},
 {role:"user",content:message}]});
 const reply=result.choices[0]?.message?.content?.trim();
 return reply?response(reply,"ai"):response(contact);
 }catch{return response("تعذر معالجة السؤال حالياً. يرجى التواصل مع الشركة على 920007209. / Please contact the company at 920007209.","information",503)}
}
