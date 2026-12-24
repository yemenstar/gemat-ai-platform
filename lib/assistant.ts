import { contact, countries, countryCodes, duration, sar, type Lang } from "./catalog";
/** Scripted answers only: no language model and no external call. Used by /api/assistant. */
export type Answer = { reply: string; link?: { href: string; label: string } };

const digits = (s: string) => s.replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
export const looksPersonal = (s: string) => /[^\s@]+@[^\s@]+\.[^\s@]+/.test(s) || /(?:\d[\s-]?){8,}/.test(digits(s));

export function answer(message: string, lang: Lang): Answer {
  const ar = lang === "ar", q = message.toLowerCase();
  const has = (r: RegExp) => r.test(q);
  if (looksPersonal(message))
    return { reply: ar ? "يبدو أن رسالتك تحتوي على رقم أو بريد إلكتروني، ولم نستخدمها. هذا عرض ببيانات افتراضية، فاسأل دون بيانات شخصية." : "Your message seems to contain a number or email address, so it was not used. This is a demonstration with sample data. Please ask without personal details." };
  const link = (href: string, a: string, e: string) => ({ href, label: ar ? a : e });
  const picked = countryCodes.filter(c => ({ ph: /فلبين|philippin|filipin/, et: /[إاأ]ثيوبي|ethiopia/, bd: /بنجلاديش|بنغلاديش|بنقلاديش|bangladesh/ })[c].test(q));
  if (has(/خصوصي|بيانات|احتفاظ|privacy|personal data|retention/))
    return { reply: ar ? "لا يجمع هذا العرض بيانات شخصية. مسودة إشعار الخصوصية متاحة للمراجعة، ولم تُعتمد قانونيًا بعد." : "This demonstration collects no personal data. A draft privacy notice is available for review; it has not had legal approval yet.", link: link("/privacy", "مسودة إشعار الخصوصية", "Draft privacy notice") };
  if (has(/تأمين|insurance/))
    return { reply: ar ? "الأسعار المعروضة شاملة ضريبة القيمة المضافة ولا تشمل التأمين. اسأل فريق الشركة عن تكلفة التأمين." : "The prices shown include VAT and exclude insurance. Ask the company team for the insurance cost.", link: link("/#prices", "الأسعار", "Prices") };
  if (has(/مد[ةه]|متى|كم يوم|وقت|يستغرق|how long|duration|days|when|time/))
    return { reply: ar ? `المدة المتوقعة من ${duration.expectedMin} إلى ${duration.expectedMax} يومًا، والمدة المحددة للطلب ${duration.configured} يومًا. المدة تقديرية وليست ضمانًا.` : `The expected time is ${duration.expectedMin} to ${duration.expectedMax} days, and the period set for each order is ${duration.configured} days. This is an estimate, not a guarantee.`, link: link("/orders", "ابدأ طلبًا تجريبيًا", "Start a sample order") };
  if (picked.length || has(/سعر|[أا]سعار|تكلف|رسوم|بكم|price|cost|fee|how much/)) {
    const list = (picked.length ? picked : countryCodes).map(c => `${countries[c][lang]}: ${sar(countries[c].price)} ${ar ? "ريال" : "SAR"}`).join("\n");
    return { reply: `${list}\n${ar ? "شامل ضريبة القيمة المضافة ولا يشمل التأمين." : "VAT included, insurance excluded."}`, link: link(picked.length === 1 ? `/orders?country=${picked[0]}` : "/orders", "ابدأ طلبًا تجريبيًا", "Start a sample order") };
  }
  if (has(/دول|بلد|countr/))
    return { reply: ar ? "نستقدم من ثلاث دول: الفلبين وإثيوبيا وبنجلاديش." : "We recruit from three countries: the Philippines, Ethiopia and Bangladesh.", link: link("/#prices", "الدول والأسعار", "Countries and prices") };
  if (has(/مقابل|interview|ترجم|translat/))
    return { reply: ar ? "يمكنك تجربة مقابلة تُعرض فيها الأسئلة والأجوبة بلغتك وبلغة المرشح. المقابلة للعرض، ولا تستخدم كاميرتك أو الميكروفون." : "You can try an interview that shows every question and answer in your language and the candidate’s. It is a demonstration and does not use your camera or microphone.", link: link("/interviews", "جرّب المقابلة", "Try the interview") };
  if (has(/طلب|متابع|حال[ةه]|order|status|track|request/))
    return { reply: ar ? "تعرض بوابة العميل مرحلة كل طلب تجريبي والخطوة التالية." : "The customer portal shows the stage of each sample order and what comes next.", link: link("/portal", "بوابة العميل", "Customer portal") };
  if (has(/خطو|إجراء|اجراء|كيف|steps|process|how/))
    return { reply: ar ? "الخطوات: إنشاء الطلب، اختيار سيرة مطابقة، المقابلة، مراجعة الملخص، التعاقد، ثم الإجراءات والسفر والوصول." : "The steps are: create the order, choose a matching CV, interview, review the summary, sign the contract, then paperwork, travel and arrival.", link: link("/orders", "ابدأ طلبًا تجريبيًا", "Start a sample order") };
  return { reply: ar ? `ليس لدي إجابة معدّة لهذا السؤال. أستطيع الإجابة عن الأسعار والمدة والدول والخطوات، أو اتصل بفريق الشركة على ${contact.phone}.` : `I have no prepared answer for that. I can answer questions on prices, timing, countries and steps, or you can call the company team on ${contact.phone}.` };
}
