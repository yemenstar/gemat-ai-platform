import {NextResponse} from "next/server";
export async function POST(req:Request){
 try{
  const len=Number(req.headers.get("content-length")||0);if(len>3000)return NextResponse.json({error:"too_large"},{status:413});
  const reader=req.body?.getReader();if(!reader)return NextResponse.json({error:"invalid"},{status:400});let raw="",size=0;const decoder=new TextDecoder();
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>3000){await reader.cancel();return NextResponse.json({error:"too_large"},{status:413})}raw+=decoder.decode(value,{stream:true})}raw+=decoder.decode()}finally{reader.releaseLock()}
  const body=JSON.parse(raw),q=typeof body.message==="string"?body.message.trim().toLowerCase():"",ar=body.language!=="en";
  if(!q||q.length>500)return NextResponse.json({error:"invalid"},{status:400});
  let reply=ar?"للمعلومات المعتمدة حول التوفر والأسعار والمواعيد تواصل على 920007209. لا ترسل بيانات شخصية هنا.":"For confirmed availability, prices and appointments contact 920007209. Do not share personal data here.";
  if(/دول|جنسي|countr|nationalit/.test(q))reply=ar?"دول الاستقدام المدرجة: الفلبين وإثيوبيا وبنجلاديش. التوفر يحتاج تأكيد الشركة.":"Listed countries: Philippines, Ethiopia and Bangladesh. Confirm availability with our team.";
  else if(/متابع|حالة|track|status/.test(q))reply=ar?"يمكنك تسجيل الدخول إلى بوابة العملاء لمتابعة طلباتك المسجلة.":"Sign in to the customer portal to view your own requests.";
  else if(/سير|ملف|profile|cv/.test(q))reply=ar?"تعرض صفحة السير الذاتية الملفات المعتمدة للنشر فقط.":"The profiles section shows only approved published profiles.";
  return NextResponse.json({reply,mode:"information"},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"invalid"},{status:400})}
}
