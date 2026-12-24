"use client";
import { useEffect, useState } from "react";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export default function Install() {
  const { ar } = useLang();
  const [prompt, setPrompt] = useState<InstallEvent | null>(null), [installed, setInstalled] = useState(false), [offline, setOffline] = useState<"off" | "on" | "failed">("off");
  useEffect(() => {
    setInstalled(matchMedia("(display-mode: standalone)").matches);
    const before = (e: Event) => { e.preventDefault(); setPrompt(e as InstallEvent); }, after = () => { setInstalled(true); setPrompt(null); };
    addEventListener("beforeinstallprompt", before); addEventListener("appinstalled", after);
    void navigator.serviceWorker?.getRegistration("/").then(r => { if (r?.active) setOffline("on"); }).catch(() => {});
    return () => { removeEventListener("beforeinstallprompt", before); removeEventListener("appinstalled", after); };
  }, []);
  async function enable() { try { await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready; setOffline("on"); } catch { setOffline("failed"); } }
  async function disable() { const r = await navigator.serviceWorker.getRegistration("/"); await r?.unregister(); await Promise.all((await caches.keys()).filter(k => k.startsWith("gemat-offline")).map(k => caches.delete(k))); setOffline("off"); }
  return <Page title={{ ar: "تطبيق الجوال", en: "Mobile app" }} intro={{ ar: "ثبّت المنصة على شاشة هاتفك لتفتح كتطبيق.", en: "Add the platform to your home screen so it opens like an app." }} limits={{ ar: "تحتاج الخدمات إلى اتصال بالإنترنت. دون اتصال تظهر صفحة بأرقام التواصل فقط.", en: "The services need an internet connection. Offline, you see only a page with contact numbers." }}>
    <div className="split even"><section className="panel"><h2>{ar ? "التثبيت" : "Install"}</h2>{installed ? <p role="status">{ar ? "التطبيق مثبت على هذا الجهاز." : "The app is installed on this device."}</p> : prompt ? <button className="btn" onClick={async () => { await prompt.prompt(); await prompt.userChoice; setPrompt(null); }}>{ar ? "ثبّت التطبيق" : "Install app"}</button> : <dl className="how"><dt>iPhone / Safari</dt><dd>{ar ? "اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»." : "Tap Share, then Add to Home Screen."}</dd><dt>Android / Chrome</dt><dd>{ar ? "افتح قائمة المتصفح، ثم «تثبيت التطبيق»." : "Open the browser menu, then Install app."}</dd></dl>}</section>
      <section className="panel"><h2>{ar ? "صفحة دون اتصال" : "Offline page"}</h2><p>{ar ? "تحفظ على جهازك صفحة التواصل والشعار فقط، ولا تحفظ أي طلب." : "Saves only a contact page and the logo to your device, never an order."}</p><p role="status" data-testid="offline-state">{offline === "on" ? (ar ? "مفعّلة" : "On") : offline === "failed" ? (ar ? "تعذر التفعيل في هذا المتصفح." : "This browser could not turn it on.") : (ar ? "غير مفعّلة" : "Off")}</p>{offline === "on" ? <button className="btn light" onClick={disable}>{ar ? "أوقفها" : "Turn off"}</button> : <button className="btn" onClick={enable}>{ar ? "فعّلها" : "Turn on"}</button>}</section></div></Page>;
}
