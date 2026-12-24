"use client";
import LocalVoiceEngine from "../../components/LocalVoiceEngine";
import { useLang } from "../../components/Lang";
import { Page } from "../../components/Shell";
import PhraseTranslator from "./PhraseTranslator";
export default function Translation() {
  const { ar } = useLang();
  return <Page title={{ ar: "الترجمة الصوتية", en: "Voice translation" }} intro={{ ar: "عبارات المقابلة بخمس لغات، تقرؤها أو تسمعها بصوت جهازك.", en: "Interview phrases in five languages, to read or hear in your device’s voice." }} limits={{ ar: "العبارات مترجمة مسبقًا، ولم يراجعها متحدثون أصليون بعد.", en: "The phrases were translated in advance and have not yet been checked by native speakers." }}>
    <PhraseTranslator />
    <details className="advanced"><summary>{ar ? "ترجم عبارتك بين العربية والإنجليزية" : "Translate your own phrase between Arabic and English"}</summary><LocalVoiceEngine /></details>
  </Page>;
}
