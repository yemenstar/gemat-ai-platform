import { countryCodes, skillCodes, voiceCodes, type Country, type Skill, type Voice } from "./catalog";
/** Fictitious CV texts with no names, contacts or identity numbers. */
export const sampleCvs: { id: string; country: Country; text: string }[] = [
  { id: "A", country: "ph", text: "Nationality: Filipino\nHousehold worker, 5 years of experience.\nDuties: cooking family meals, cleaning, ironing.\nLanguages: Tagalog, English." },
  { id: "B", country: "et", text: "الجنسية: إثيوبية\nخبرة 3 سنوات في المنازل.\nالمهام: تنظيف المنزل ورعاية الأطفال.\nاللغات: الأمهرية والعربية." },
  { id: "C", country: "bd", text: "Nationality: Bangladeshi\nWorked in private homes.\nDuties: laundry and cooking.\nLanguages: Bengali." },
];
const words: { country: Record<Country, RegExp>; skill: Record<Skill, RegExp>; voice: Record<Voice, RegExp> } = {
  country: { ph: /filipin|philippin|فلبين/i, et: /ethiopia|[إا]ثيوبي/i, bd: /bangladesh|بنجلاديش|بنغلاديش/i },
  skill: { cleaning: /clean|تنظيف/i, cooking: /cook|طبخ/i, childcare: /child|أطفال/i, laundry: /laundry|iron|غسيل|كي الملابس/i },
  voice: { ar: /arabic|العربية/i, en: /english|الإنجليزية/i, tl: /tagalog|filipino language|التاغالوغية/i, am: /amharic|الأمهرية/i, bn: /bengali|البنغالية/i },
};
/** Keyword rules, not AI. Anything not found is returned as null so a person has to fill it in. */
export function extractCv(text: string) {
  const years = text.match(/(\d{1,2})\s*(?:years?|سنوات|سنة)/i);
  return {
    country: countryCodes.find(c => words.country[c].test(text)) ?? null,
    years: years ? Number(years[1]) : null,
    skills: skillCodes.filter(s => words.skill[s].test(text)),
    languages: voiceCodes.filter(v => words.voice[v].test(text)),
  };
}
