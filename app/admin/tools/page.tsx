"use client";
import LocalVoiceEngine from "../../../components/LocalVoiceEngine";
import { useLang } from "../../../components/Lang";
import { PageBody } from "../../../components/Shell";
import BrowserTools from "./BrowserTools";
import DeviceTools from "./DeviceTools";
import InterviewRoom from "./InterviewRoom";
import PeerLab from "./PeerLab";
import "./lab.css";
import "./translation.css";
export default function Tools() {
  const { ar } = useLang();
  return <PageBody title={{ ar: "أدوات الفريق", en: "Team tools" }} intro={{ ar: "فحص الاتصال والأجهزة والترجمة قبل استخدامها مع العملاء.", en: "Check calls, devices and translation before using them with customers." }} limits={{ ar: "للاختبار بوسائط وعبارات افتراضية. لم يُختبر الاتصال بين شبكات مختلفة.", en: "For testing with generated media and sample phrases. Calls between different networks have not been tested." }}>
    {!ar && <p>Most of these tools are available in Arabic only.</p>}
    <LocalVoiceEngine allLanguages />
    <div dir="rtl" lang="ar" className="lab-inner"><InterviewRoom /><PeerLab /><DeviceTools /><BrowserTools /></div>
  </PageBody>;
}
