// Puts each Lottie course's card color inside the course (Jesse approved 2026-12-09).
// Needs cards_all.html (run extract.mjs and build.py first). For every course in colors.json:
// renders its card without the course name as the title art, then adds (or replaces)
// <script id="course-color"> at the end of courses/lottie/<slug>/bilingual.html.
//   node scripts/course-cards/course-color.mjs            (all Lottie courses)
//   node scripts/course-cards/course-color.mjs fire-safety (one course)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const here = (p) => new URL(p, import.meta.url);
const colors = JSON.parse(readFileSync(here("colors.json"), "utf8"));
const code = readFileSync(here("course-color.js"), "utf8");
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(colors);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
await p.goto(here("cards_all.html").href);
await p.addStyleTag({ content: ".ttl{display:none!important}.bub{display:inline!important}" });
await p.evaluate(() => document.fonts.ready);
const MOTIFS = ["weed", "lily", "bubbles", "rocks", "ripples", "reeds", "waves"];
let n = 0;
for (const slug of slugs) {
  const el = await p.$(`.art[data-slug="${slug}"][data-lang="en"]`);
  if (!el || !colors[slug]) { console.warn(`skip ${slug}`); continue; }
  const jpg = await el.screenshot({ type: "jpeg", quality: 78 });
  const hero = "data:image/jpeg;base64," + jpg.toString("base64");
  const block = `<script id="course-color">var CC_BG=${JSON.stringify(colors[slug].bg)},CC_MOTIF=${JSON.stringify(process.env.MOTIF || MOTIFS[Object.keys(colors).indexOf(slug) % MOTIFS.length])},CC_HERO=${JSON.stringify(hero)};\n${code}</script>\n`;
  const file = here(`../../courses/lottie/${slug}/bilingual.html`);
  let html = readFileSync(file, "utf8");
  const at = html.indexOf('<script id="course-color">');
  if (at >= 0) html = html.slice(0, at) + html.slice(html.indexOf("</script>", at) + "</script>\n".length);
  html = html.replace(/\s*$/, "\n") + block;
  writeFileSync(file, html);
  n++;
}
console.log(`course color added to ${n} courses`);
await b.close();
