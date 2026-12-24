"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createContext, useContext, useRef, useState, type FormEvent, type ReactNode } from "react";
import { adminPages } from "../lib/catalog";
import { portalKey, portalUrl } from "../lib/portal-config";
import { useLang } from "./Lang";
import { Brand, DemoBar, LangButton } from "./Shell";
const Ctx = createContext<SupabaseClient | null>(null);
/** The signed-in manager's database client. Only available inside AdminGate. */
export function useManagerDb() {
  const db = useContext(Ctx);
  if (!db) throw Error("AdminGate is missing");
  return db;
}
/**
 * Every /admin page renders only after a manager signs in. The session is kept in memory, so a reload signs out.
 * This hides the screens; the database's own access rules are what protect stored manager data.
 */
export default function AdminGate({ children }: { children: ReactNode }) {
  const { ar, t } = useLang(), path = usePathname();
  const [db] = useState(() => createClient(portalUrl, portalKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }));
  const [ready, setReady] = useState(false), [busy, setBusy] = useState(false), [message, setMessage] = useState<"" | "denied" | "out">(""), lock = useRef(false);
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (lock.current) return; lock.current = true; setBusy(true); setMessage("");
    const form = e.currentTarget, d = new FormData(form);
    try {
      const { data, error } = await db.auth.signInWithPassword({ email: String(d.get("email")), password: String(d.get("password")) });
      if (error || !data.user) throw Error("auth");
      const r = await db.from("gemat_cv_admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
      if (r.error || !r.data) throw Error("role");
      setReady(true);
    } catch { await db.auth.signOut({ scope: "local" }); setReady(false); setMessage("denied"); }
    finally { form.reset(); setBusy(false); lock.current = false; }
  }
  async function logout() { await db.auth.signOut({ scope: "local" }); setReady(false); setMessage("out"); }
  return <div className="admin">
    <DemoBar />
    <header className="site-head"><div className="wrap"><Brand />
      {ready && <nav className="admin-links" aria-label={ar ? "صفحات الإدارة" : "Management pages"}>{adminPages.map(p => <Link key={p.href} href={p.href} aria-current={path === p.href ? "page" : undefined}>{t(p.title)}</Link>)}</nav>}
      <LangButton />{ready && <button className="btn small" onClick={logout}>{ar ? "خروج" : "Sign out"}</button>}
    </div></header>
    {ready ? <Ctx.Provider value={db}>{children}</Ctx.Provider> : <main className="wrap page sign-in"><h1>{ar ? "دخول الإدارة" : "Management sign-in"}</h1><p className="lead">{ar ? "لموظفي الشركة المخوّلين فقط." : "For authorised company staff only."}</p>
      <form className="panel" onSubmit={login}><label className="field">{ar ? "البريد الإلكتروني" : "Email"}<input name="email" type="email" autoComplete="username" required /></label><label className="field">{ar ? "كلمة المرور" : "Password"}<input name="password" type="password" autoComplete="current-password" required /></label><button className="btn" disabled={busy}>{busy ? (ar ? "جارٍ التحقق…" : "Checking…") : (ar ? "دخول آمن" : "Sign in")}</button>
        <p role="status" className={message === "denied" ? "status bad" : "status"}>{message === "denied" ? (ar ? "تعذر الدخول أو لا تتوفر صلاحية المدير. تحقق من بيانات الدخول المعتمدة." : "Sign-in failed, or this account is not a manager. Check your details.") : message === "out" ? (ar ? "تم تسجيل الخروج." : "You are signed out.") : ""}</p></form>
      <p><a href="/">{ar ? "العودة إلى الموقع" : "Back to the website"}</a></p></main>}
  </div>;
}
