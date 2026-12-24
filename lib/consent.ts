"use client";
/** Visitor privacy choices. Optional storage and third-party downloads stay off until the visitor agrees. */
import { useSyncExternalStore } from "react";
export type Consent = { v: 1; language: boolean; models: boolean; at: string };
const KEY = "gemat-consent", LANG_KEY = "gemat-lang";
const listeners = new Set<() => void>();
let state: Consent | null | undefined;
export function readConsent(): Consent | null {
  if (state !== undefined) return state;
  try { const x = JSON.parse(localStorage.getItem(KEY) ?? "null"); state = x?.v === 1 ? { v: 1, language: x.language === true, models: x.models === true, at: String(x.at ?? "") } : null; } catch { state = null; }
  return state;
}
export function saveConsent(change: Partial<Pick<Consent, "language" | "models">>) {
  const old = readConsent();
  state = { v: 1, language: old?.language ?? false, models: old?.models ?? false, ...change, at: new Date().toISOString() };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    if (state.language) localStorage.setItem(LANG_KEY, document.documentElement.lang); else localStorage.removeItem(LANG_KEY);
  } catch { /* storage blocked: the choice lasts until the page closes */ }
  listeners.forEach(l => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** undefined while the server-rendered page is hydrating, null when no choice has been made. */
export const useConsent = () => useSyncExternalStore<Consent | null | undefined>(subscribe, readConsent, () => undefined);
export const savedLanguage = () => { try { return readConsent()?.language ? localStorage.getItem(LANG_KEY) : null; } catch { return null; } };
export const rememberLanguage = (lang: string) => { try { if (readConsent()?.language) localStorage.setItem(LANG_KEY, lang); } catch { /* storage blocked */ } };
