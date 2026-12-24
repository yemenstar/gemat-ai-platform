import type { Voice } from "./catalog";
/** Fixed interview phrases. Drafted for the demo; each language still needs a native-speaker review. */
export type Phrase = Record<Voice, string>;
export const interview: { id: string; topic: { ar: string; en: string }; q: Phrase; a: Phrase }[] = [
  {
    id: "experience", topic: { ar: "الخبرة", en: "Experience" },
    q: { ar: "ما خبرتك في الأعمال المنزلية؟", en: "What is your experience in household work?", tl: "Ano ang iyong karanasan sa gawaing bahay?", am: "በቤት ሥራ ምን ልምድ አለዎት?", bn: "গৃহস্থালির কাজে আপনার অভিজ্ঞতা কী?" },
    a: { ar: "لدي خبرة في التنظيف والطبخ.", en: "I have experience in cleaning and cooking.", tl: "May karanasan ako sa paglilinis at pagluluto.", am: "በጽዳት እና በምግብ ማብሰል ልምድ አለኝ።", bn: "পরিষ্কার করা ও রান্নার কাজে আমার অভিজ্ঞতা আছে।" },
  },
  {
    id: "safety", topic: { ar: "السلامة", en: "Safety" },
    q: { ar: "كيف تستخدم موقد الغاز بأمان؟", en: "How do you use a gas stove safely?", tl: "Paano mo ligtas na ginagamit ang gas stove?", am: "የጋዝ ምድጃን በደህንነት እንዴት ይጠቀማሉ?", bn: "আপনি কীভাবে নিরাপদে গ্যাসের চুলা ব্যবহার করেন?" },
    a: { ar: "أغلق صمام الغاز بعد الطبخ.", en: "I close the gas valve after cooking.", tl: "Isinasara ko ang balbula ng gas pagkatapos magluto.", am: "ምግብ ካበሰልኩ በኋላ የጋዙን ቫልቭ እዘጋለሁ።", bn: "রান্নার পরে আমি গ্যাসের ভালভ বন্ধ করি।" },
  },
  {
    id: "communication", topic: { ar: "التواصل", en: "Communication" },
    q: { ar: "ماذا تفعل إذا لم تفهم التعليمات؟", en: "What do you do if you do not understand an instruction?", tl: "Ano ang ginagawa mo kung hindi mo naiintindihan ang tagubilin?", am: "መመሪያ ካልገባዎት ምን ያደርጋሉ?", bn: "কোনো নির্দেশনা না বুঝলে আপনি কী করেন?" },
    a: { ar: "أطلب إعادة الشرح.", en: "I ask for it to be explained again.", tl: "Hinihiling kong ipaliwanag ito muli.", am: "እንደገና እንዲብራራልኝ እጠይቃለሁ።", bn: "আমি আবার বুঝিয়ে বলতে অনুরোধ করি।" },
  },
  {
    id: "questions", topic: { ar: "أسئلة المرشح", en: "Candidate questions" },
    q: { ar: "هل لديك أسئلة لنا؟", en: "Do you have any questions for us?", tl: "Mayroon ka bang mga tanong para sa amin?", am: "ለእኛ ጥያቄዎች አሉዎት?", bn: "আমাদের জন্য আপনার কোনো প্রশ্ন আছে?" },
    a: { ar: "ما هو يوم الراحة الأسبوعي؟", en: "Which day is the weekly rest day?", tl: "Anong araw ang lingguhang pahinga?", am: "የሳምንቱ የእረፍት ቀን የትኛው ነው?", bn: "সাপ্তাহিক ছুটির দিন কোনটি?" },
  },
];
/** Short phrases both sides need during an interview. */
export const common: { id: string; text: Phrase }[] = [
  { id: "hello", text: { ar: "مرحبًا، كيف حالك؟", en: "Hello, how are you?", tl: "Kumusta po kayo?", am: "ሰላም፣ እንዴት ነዎት?", bn: "হ্যালো, আপনি কেমন আছেন?" } },
  { id: "repeat", text: { ar: "من فضلك، أعد السؤال.", en: "Please repeat the question.", tl: "Pakiulit po ang tanong.", am: "እባክዎ ጥያቄውን ይድገሙ።", bn: "দয়া করে প্রশ্নটি আবার বলুন।" } },
  { id: "slowly", text: { ar: "من فضلك، تحدث ببطء.", en: "Please speak slowly.", tl: "Pakibagalan po ang pagsasalita.", am: "እባክዎ ቀስ ብለው ይናገሩ።", bn: "দয়া করে ধীরে বলুন।" } },
  { id: "thanks", text: { ar: "شكرًا لك.", en: "Thank you.", tl: "Salamat po.", am: "አመሰግናለሁ።", bn: "আপনাকে ধন্যবাদ।" } },
];
