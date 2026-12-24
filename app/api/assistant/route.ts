import {NextResponse} from "next/server";
export async function POST(request:Request){
 let lang="ar";try{const b=await request.json();lang=b?.language==="en"?"en":"ar";}catch{}
 return NextResponse.json({reply:lang==="ar"?"هذه معاينة اختبارية دون اتصال بنموذج خارجي. الدول المتاحة: الفلبين وإثيوبيا وبنجلاديش. لا تدخل بيانات شخصية.":"This is a test preview without an external AI call. Source countries: Philippines, Ethiopia and Bangladesh. Do not enter personal data."});
}