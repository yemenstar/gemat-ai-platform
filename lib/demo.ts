"use client";
/**
 * Fictitious demo state shared by the demo pages. It lives in this browser tab only
 * (sessionStorage): nothing is sent to a server or database, and closing the tab clears it.
 */
import { useSyncExternalStore } from "react";
import { countries, type Country, type Skill, type Text, type Voice } from "./catalog";

export type CV = { id: string; country: Country; skills: Skill[]; years: number; languages: Voice[] };
export type Rating = "shown" | "partial" | "followup";
export type Order = {
  id: string; country: Country; skill: Skill; minYears: number; stage: number; day: number;
  cvId?: string; interviewed?: boolean; ratings?: Record<string, Rating>;
};
export type DemoState = { orders: Order[]; cvs: CV[]; activeId: string | null; next: number };

export const stages: { name: Text; next: Text }[] = [
  { name: { ar: "الطلب", en: "Order" }, next: { ar: "اختر سيرة مطابقة", en: "Choose a matching CV" } },
  { name: { ar: "المقابلة", en: "Interview" }, next: { ar: "أجرِ المقابلة التجريبية", en: "Hold the sample interview" } },
  { name: { ar: "مراجعة الملخص", en: "Summary review" }, next: { ar: "راجع ملخص المقابلة", en: "Review the interview summary" } },
  { name: { ar: "التعاقد", en: "Contract" }, next: { ar: "يستكمل فريق الشركة التعاقد", en: "The company team completes the contract" } },
  { name: { ar: "الإجراءات والسفر", en: "Paperwork and travel" }, next: { ar: "يؤكد فريق الشركة موعد الوصول", en: "The company team confirms arrival" } },
  { name: { ar: "الوصول", en: "Arrival" }, next: { ar: "اكتمل الطلب التجريبي", en: "The sample order is complete" } },
];
export const LAST_STAGE = stages.length - 1;

const seed: DemoState = {
  activeId: null,
  next: 104,
  cvs: [
    { id: "PH-01", country: "ph", skills: ["cooking", "cleaning"], years: 6, languages: ["tl", "en"] },
    { id: "PH-02", country: "ph", skills: ["childcare", "laundry"], years: 4, languages: ["tl", "en", "ar"] },
    { id: "PH-03", country: "ph", skills: ["cleaning", "laundry"], years: 2, languages: ["tl", "en"] },
    { id: "ET-01", country: "et", skills: ["cleaning", "cooking"], years: 3, languages: ["am", "ar"] },
    { id: "ET-02", country: "et", skills: ["childcare", "cleaning"], years: 5, languages: ["am", "en"] },
    { id: "ET-03", country: "et", skills: ["laundry"], years: 1, languages: ["am"] },
    { id: "BD-01", country: "bd", skills: ["cooking", "laundry"], years: 7, languages: ["bn", "ar"] },
    { id: "BD-02", country: "bd", skills: ["cleaning", "childcare"], years: 3, languages: ["bn", "en"] },
    { id: "BD-03", country: "bd", skills: ["cleaning"], years: 2, languages: ["bn"] },
  ],
  orders: [
    { id: "DEMO-101", country: "ph", skill: "childcare", minYears: 3, stage: 4, day: 38, cvId: "PH-02", interviewed: true, ratings: { experience: "shown", safety: "shown", communication: "shown", questions: "shown" } },
    { id: "DEMO-102", country: "bd", skill: "cooking", minYears: 5, stage: 5, day: 57, cvId: "BD-01", interviewed: true, ratings: { experience: "shown", safety: "partial", communication: "shown", questions: "shown" } },
    { id: "DEMO-103", country: "et", skill: "cleaning", minYears: 2, stage: 1, day: 4, cvId: "ET-01" },
  ],
};

const KEY = "gemat-demo-v2";
const listeners = new Set<() => void>();
let state: DemoState | null = null;
function read(): DemoState {
  if (state) return state;
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    state = Array.isArray(saved?.orders) && Array.isArray(saved?.cvs) ? (saved as DemoState) : seed;
  } catch { state = seed; }
  return state;
}
function write(next: DemoState) {
  state = next;
  try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch { /* the demo still works in memory */ }
  listeners.forEach(l => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useDemo = () => useSyncExternalStore(subscribe, read, () => seed);

const patch = (id: string, change: (o: Order) => Order) => {
  const s = read();
  write({ ...s, activeId: id, orders: s.orders.map(o => (o.id === id ? change(o) : o)) });
};
export const actions = {
  select: (id: string) => write({ ...read(), activeId: id }),
  reset: () => write(seed),
  createOrder(country: Country, skill: Skill, minYears: number) {
    const s = read(), id = `DEMO-${s.next}`;
    write({ ...s, next: s.next + 1, activeId: id, orders: [{ id, country, skill, minYears, stage: 0, day: 0 }, ...s.orders] });
    return id;
  },
  chooseCv: (id: string, cvId: string) => patch(id, o => (o.stage > 1 ? o : { ...o, cvId, stage: 1, day: Math.max(o.day, 3) })),
  finishInterview: (id: string) => patch(id, o => (o.stage === 1 && o.cvId ? { ...o, interviewed: true, stage: 2, day: o.day + 4 } : o)),
  approveSummary: (id: string, ratings: Record<string, Rating>) => patch(id, o => (o.stage === 2 && o.interviewed ? { ...o, ratings, stage: 3, day: o.day + 1 } : o)),
  /** Admin can only move orders whose interview summary a person has approved. */
  advance: (id: string) => patch(id, o => (o.stage >= 3 && o.stage < LAST_STAGE && o.ratings ? { ...o, stage: o.stage + 1, day: o.day + (o.stage === 3 ? 12 : 30) } : o)),
  addCv(cv: Omit<CV, "id">) {
    const s = read(), id = `${cv.country.toUpperCase()}-${String(s.cvs.filter(c => c.country === cv.country).length + 1).padStart(2, "0")}`;
    write({ ...s, cvs: [{ ...cv, id }, ...s.cvs] });
    return id;
  },
};

/** The customer's next page, or undefined once the company team takes over. */
export const nextHref = (o: Order): string | undefined => ["/matching", "/interviews", "/summaries"][o.stage];

export type Score = { cv: CV; total: number; parts: { label: Text; got: number; of: number }[] };
/** Job-related criteria only: skill, years of experience, and a shared language. */
export function scoreCv(cv: CV, skill: Skill, minYears: number): Score {
  const shared = cv.languages.includes("ar") ? 20 : cv.languages.includes("en") ? 12 : 0;
  const parts = [
    { label: { ar: "المهارة المطلوبة", en: "Required skill" }, got: cv.skills.includes(skill) ? 50 : 0, of: 50 },
    { label: { ar: "سنوات الخبرة", en: "Years of experience" }, got: minYears === 0 ? 30 : Math.round(30 * Math.min(1, cv.years / minYears)), of: 30 },
    { label: { ar: "لغة مشتركة", en: "Shared language" }, got: shared, of: 20 },
  ];
  return { cv, parts, total: parts.reduce((n, p) => n + p.got, 0) };
}
export const rank = (cvs: CV[], country: Country, skill: Skill, minYears: number) =>
  cvs.filter(c => c.country === country).map(c => scoreCv(c, skill, minYears)).sort((a, b) => b.total - a.total || b.cv.years - a.cv.years);

export const candidateVoice = (o: Order): Voice => countries[o.country].voice;
