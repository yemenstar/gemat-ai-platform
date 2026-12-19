import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const language = body?.language === "en" ? "en" : "ar";
    if (!message) return NextResponse.json({ reply: language === "ar" ? "يرجى كتابة سؤالك." : "Please enter your question." }, { status: 400 });
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ reply: language === "ar" ? "المساعد الذكي لم يُفعّل بعد. يمكنك التواصل مع الشركة على 920007209 أو 0505627031." : "The AI assistant is not configured yet. Please contact the company at 920007209 or 0505627031." });
    }
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        { role: "system", content: language === "ar"
          ? "أنت المساعد الافتراضي لشركة قمة الاختيار للاستقدام (GEMAT ALEKHTIAR RECRUITMENT COMPANY) في السعودية. أجب بالعربية بوضوح واختصار. الشركة تعرض الاستقدام من الفلبين وإثيوبيا وبنجلاديش فقط. لا تخترع أسعاراً أو مدد إنجاز أو توافر عمالة أو متطلبات نظامية. عند عدم معرفة المعلومة، وجّه العميل للتواصل على 920007209 أو 0505627031. لا تطلب بيانات حساسة."
          : "You are the virtual assistant for GEMAT ALEKHTIAR RECRUITMENT COMPANY in Saudi Arabia. Reply clearly and concisely in English. The platform lists the Philippines, Ethiopia and Bangladesh only. Never invent prices, timelines, worker availability or legal requirements. If unsure, direct the customer to 920007209 or 0505627031. Do not request sensitive personal data." },
        { role: "user", content: message }
      ]
    });
    return NextResponse.json({ reply: completion.choices[0]?.message?.content || (language === "ar" ? "يرجى التواصل مع الشركة لمساعدتك." : "Please contact the company for assistance.") });
  } catch {
    return NextResponse.json({ reply: "تعذر معالجة السؤال حالياً. يرجى التواصل مع الشركة هاتفياً." }, { status: 200 });
  }
}
