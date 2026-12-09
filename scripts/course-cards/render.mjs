// New course cards, step 3 of 3: renders cards_all.html to JPEGs and checks for overlaps (issues.txt).
// node render.mjs check   = only check
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const OUT = process.argv[2] || new URL("../../public/course-art", import.meta.url).pathname;
const only = process.argv.slice(3);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 944 / 360 });
await p.goto(new URL("cards_all.html", import.meta.url).href);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(500);
await p.evaluate(() => {
  for (const t of document.querySelectorAll(".ttl")) {
    const max = t.style.textAlign === "center" ? 62 : 84;
    let fs = parseFloat(t.style.fontSize);
    while (t.getBoundingClientRect().height > max && fs > 15) { fs -= 1; t.style.fontSize = fs + "px"; }
    const rg = document.createRange(); rg.selectNodeContents(t); const tr = rg.getBoundingClientRect();
    const bb = t.parentElement.querySelector(".bub").getBoundingClientRect();
    if (!(tr.right + 6 <= bb.left || bb.right + 6 <= tr.left || tr.bottom + 6 <= bb.top || bb.bottom + 6 <= tr.top)) t.parentElement.querySelector(".bub").style.display = "none";
  }
});
const report = await p.evaluate(() => {
  const res = [];
  const ov = (a, c, pad = 0) => !(a.right - pad <= c.left || c.right - pad <= a.left || a.bottom - pad <= c.top || c.bottom - pad <= a.top);
  for (const el of document.querySelectorAll(".art")) {
    const card = el.getBoundingClientRect();
    const t = el.querySelector(".ttl");
    const range = document.createRange();
    range.selectNodeContents(t);
    const tr = range.getBoundingClientRect();
    const svg = el.querySelector(".who svg");
    const g = svg.getBBox();
    const m = svg.getScreenCTM();
    const wr = { left: m.e + g.x * m.a, top: m.f + g.y * m.d, right: m.e + (g.x + g.width) * m.a, bottom: m.f + (g.y + g.height) * m.d };
    const ic = el.querySelector(".icon").getBoundingClientRect();
    const issues = [];
    if (ov(tr, wr, 4)) issues.push("title/star");
    if (ov(tr, ic, 2)) issues.push("title/icon");
    if (ov(ic, wr, 6)) issues.push("icon/star");
    if (tr.left < card.left + 6 || tr.right > card.right - 6 || tr.top < card.top + 4) issues.push("title-edge");
    if (tr.bottom > card.top + 120) issues.push("title-tall");
    if (issues.length) res.push(el.dataset.slug + ":" + el.dataset.lang + ":" + el.dataset.star + " " + issues.join(","));
  }
  return res;
});
console.log(report.length + " issues");
writeFileSync(new URL("issues.txt", import.meta.url), report.join("\n"));
if (OUT !== "check") {
  for (const el of await p.$$(".art")) {
    const slug = await el.getAttribute("data-slug");
    const lang = await el.getAttribute("data-lang");
    if (only.length && !only.includes(slug)) continue;
    await el.screenshot({ path: `${OUT}/${slug}${lang === "es" ? ".es" : ""}.jpg`, type: "jpeg", quality: 84 });
  }
}
await b.close();
