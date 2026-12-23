// What the narrator says for each guide: the title, then every step, spelled the way it should sound.
// Prints one JSON line per clip: { key, lang, voice, text }. `key` names the audio file, so unchanged lines are never redone.
import { createHash } from "node:crypto";
import { MANAGER_GUIDES } from "../../src/lib/guides/managers.ts";
import { WORKER_GUIDES } from "../../src/lib/guides/workers.ts";

/** The narrators. Changing one re-records its lines, then refilm that language. */
export const VOICES = { en: "am_puck", es: "ef_dora" };

const COMMON = [
  [/\*\*/g, ""],
  [/\[([^\]]+)\]\([^)]+\)/g, "$1"],
];
const EN = [
  [/learn\.stratlearn\.co\/admin/g, "learn dot strat learn dot co, slash admin"],
  [/learn\.stratlearn\.co/g, "learn dot strat learn dot co"],
  [/STRATLEARN/g, "Strat Learn"],
  [/\bPINs\b/g, "pins"],
  [/\bPIN\b/g, "pin"],
  [/\bXP\b/g, "X P"],
  [/\bES\b/g, "E S"],
  [/\bEN\b/g, "E N"],
  [/\bPDF\b/g, "P D F"],
  [/\bHR\b/g, "H R"],
  [/Español/g, "Espahn yole"],
  [/click the x\b/g, "click the X"],
];
// The sign-in page is in English, so its buttons are said in English with a Spanish voice.
const ES = [
  [/learn\.stratlearn\.co/g, "lern, punto, strat lern, punto co"],
  [/STRATLEARN Training/g, "Strat Lern Treining"],
  [/STRATLEARN/g, "Strat Lern"],
  [/Team code/g, "tim coud"],
  [/Username/g, "iúser neim"],
  [/Start learning/g, "start lerning"],
  [/Email me a link/g, "ímeil mi a link"],
  [/I have a password/g, "ai jav a pásword"],
  [/Face ID or fingerprint/g, "feis ai di or fínguerprint"],
  [/Face ID/g, "feis ai di"],
  [/That didn't match/g, "dat dident match"],
  [/\bemail\b/gi, "ímeil"],
  [/\bPIN\b/g, "pin"],
  [/\bQR\b/g, "cu erre"],
  [/\bXP\b/g, "equis pe"],
  [/\bPDF\b/g, "pe de efe"],
  [/toca \*?\*?Go\b/g, "toca gou"],
  [/toca Print\b/g, "toca print"],
  [/\bEN\b(?=[ .])/g, "e ene"],
  [/\bES\b(?=[ .])/g, "e ese"],
  [/\bEnglish\b/g, "ínglish"],
];

export const spoken = (text, lang) => [...COMMON, ...(lang === "es" ? ES : EN)].reduce((s, [a, b]) => s.replace(a, b), text);
export const clipKey = (text, lang) => createHash("sha1").update(`${VOICES[lang]}|${spoken(text, lang)}`).digest("hex").slice(0, 16);
/** The lines of one video: its title, then each step. */
export const lines = (guide, lang) => [guide.title, ...guide.steps.map((s) => s.text)].map((t) => (lang === "es" && t.es) || t.en);
export const videos = () => [
  ...WORKER_GUIDES.flatMap((guide) => ["en", "es"].map((lang) => ({ guide, lang, kind: "worker" }))),
  ...MANAGER_GUIDES.map((guide) => ({ guide, lang: "en", kind: "manager" })),
];

if (process.argv[1] === import.meta.filename) {
  const seen = new Set();
  for (const { guide, lang } of videos())
    for (const text of lines(guide, lang)) {
      const key = clipKey(text, lang);
      if (!seen.has(key)) console.log(JSON.stringify({ key, lang, voice: VOICES[lang], text: spoken(text, lang) }));
      seen.add(key);
    }
}
