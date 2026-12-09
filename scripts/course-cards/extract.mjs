// New course cards (Jesse approved 2026-12-09), step 1 of 3.
// Reads every Lottie course (EN + ES) and saves its title, calm flag, icons,
// host friend and Lottie's Axojis to all.json / shared.json (not committed).
//   node scripts/course-cards/extract.mjs
//   python3 scripts/course-cards/build.py     (step 2: cards_all.html)
//   node scripts/course-cards/render.mjs      (step 3: public/course-art/<slug>.jpg + <slug>.es.jpg)
// blurbs.json holds each course's one-sentence description (EN + ES) and its
// star: L = Lottie (people and feelings topics), H = the course's pond friend
// (hands-on safety topics). Copy the en/es lines to src/lib/course-blurbs.json.
// Test prep (prep-*) and private courses keep their own art (make-course-art.mjs).
import { createRequire } from "node:module";
import { writeFileSync, readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const cat = JSON.parse(readFileSync(new URL("../../courses/catalog.json", import.meta.url),"utf8"));
const slugs = cat.courses.filter(s => !s.startsWith("prep-") && !s.startsWith("private-"));
const b = await chromium.launch();
const ctx = await b.newContext(); 
await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
const p = await ctx.newPage();
const out = {}, shared = { ax: {}, hosts: {}, ic: {} };
for (const slug of slugs) {
  out[slug] = {};
  for (const lang of ["en", "es"]) {
    await p.goto(new URL(`../../courses/lottie/${slug}/bilingual.html?lang=${lang}`, import.meta.url).href);
    let r = null;
    for (let i = 0; i < 20 && !r; i++) {
      r = await p.evaluate(() => {
        if (typeof COURSE === 'undefined' || !window.lakeLICO) return null;
        const T = typeof TITLE !== 'undefined' ? TITLE : {};
        const icons = [T.icon, ...(T.small || []), (window.LAKE||{}).icon].filter((k, i, a) => k && lakeLICO[k] && a.indexOf(k) === i);
        const H = window.lakeWorld ? lakeWorld.HOST : null;
        const ic = {}; for (const k of icons) for (const fk of Object.keys(lakeFAM)) ic[k + ':' + fk] = lakeLICO[k](lakeFAM[fk]);
        const ax = {}; if (!window.__axDone) for (const a of ['axo-happy','axo-hello','axo-idea','axo-woohoo','axo-nice','axo-calm','axo-listen','axo-starstruck','axo-yougotthis','axo-laugh','axo-bubbly','axo-hug','axo-aww','axo-talk']) try { ax[a] = lakeAxoji(a, {}); } catch (e) {}
        return { title: COURSE.title, intro: COURSE.intro || '', motto: COURSE.motto || '', goals: (window.LAKE && LAKE.goals) || [], calm: !!COURSE.calm, T, icons, fam: (window.LAKE||{}).fam, reg: (window.LAKE||{}).reg, host: H ? { key: Object.entries(window.LAKE_HOSTS||{}).find(([k,v]) => v && (v.svg === H.svg || (v.name && H.name && JSON.stringify(v.name)===JSON.stringify(H.name))))?.[0], name: H.name, svg: H.svg } : null, ic, ax };
      }).catch(() => null);
      if (!r) await p.waitForTimeout(150);
    }
    if (!r) { console.warn('MISSING', slug, lang); continue; }
    Object.assign(shared.ax, r.ax); delete r.ax;
    if (r.host) { const hk = r.host.name?.en || 'x'; shared.hosts[hk] = r.host.svg; r.host = hk; }
    Object.assign(shared.ic, r.ic); delete r.ic;
    out[slug][lang] = r;
  }
}
writeFileSync(new URL('all.json', import.meta.url), JSON.stringify(out)); writeFileSync(new URL('shared.json', import.meta.url), JSON.stringify(shared));
console.log(Object.keys(out).length, 'courses');
await b.close();
