"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang, Text } from "../lib/catalog";
import { rememberLanguage, savedLanguage } from "../lib/consent";
type Value = { lang: Lang; ar: boolean; t: (text: Text) => string; toggle: () => void };
const Ctx = createContext<Value | null>(null);
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ar");
  useEffect(() => {
    // Read after hydration so the server-rendered Arabic markup matches first.
    if (savedLanguage() === "en") setLang("en");
  }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);
  const toggle = () => {
    const next = lang === "ar" ? "en" : "ar";
    setLang(next);
    rememberLanguage(next);
  };
  return <Ctx.Provider value={{ lang, ar: lang === "ar", t: x => x[lang], toggle }}>{children}</Ctx.Provider>;
}
export function useLang() {
  const v = useContext(Ctx);
  if (!v) throw Error("LangProvider is missing");
  return v;
}
