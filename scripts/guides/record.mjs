// Films the how-to videos. See docs/resource-center.md for setup.
//   node scripts/guides/record.mjs [slug ...] [--lang en|es] [--shard 1/3] [--dry]
// --dry walks through each guide and checks it still works, without making videos.
import { execFile, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { createRequire } from "node:module";
import { FPS, Film, KINDS, reseed, sql, timeline, workerCookie, writeJson, MARIA } from "./film.mjs";
import { overlay, titleCard } from "./stage.mjs";
import { clipKey, lines, videos } from "./voice.mjs";
import { WORKER_SCENES } from "./scenes-workers.mjs";
import { MANAGER_SCENES } from "./scenes-managers.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const run = promisify(execFile);
const ROOT = path.join(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "public/guides");
const TMP = process.env.GUIDES_TMP ?? "/tmp/guides";
const VOICE = process.env.GUIDES_VOICE ?? path.join(TMP, "voice");
const PY = process.env.GUIDES_PYTHON ?? "python3";
if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(process.env.GUIDES_APP ?? "")) throw new Error("GUIDES_APP must be a local copy of the app. Never film (or reset) the live site.");

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : null);
const lang = opt("--lang");
const [shard, of] = (opt("--shard") ?? "1/1").split("/").map(Number);
const dry = args.includes("--dry");
const slugs = args.filter((a) => !a.startsWith("--"));
const SCENES = { ...WORKER_SCENES, ...MANAGER_SCENES };
const list = videos().filter((v) => (!slugs.length || slugs.includes(v.guide.slug)) && (!lang || v.lang === lang)).filter((_, i) => i % of === shard - 1);

const browser = await chromium.launch({ args: ["--force-color-profile=srgb"] });
const stage = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
const staff = {};

/** Signs a manager in once, off camera, and keeps the cookies. */
async function staffState(email) {
  if (staff[email]) return staff[email];
  const c = await browser.newContext();
  const p = await c.newPage();
  await p.goto(`${process.env.GUIDES_APP}/admin/login`);
  await p.getByLabel("Email", { exact: true }).fill(email);
  await p.getByLabel("Password").fill("riverside-2026");
  await p.getByRole("button", { name: "Sign in", exact: true }).click();
  await p.waitForURL(/\/admin(\?|$)/);
  staff[email] = await c.storageState();
  await c.close();
  return staff[email];
}

async function plateShot(html, file, clear = false) {
  await stage.setContent(html, { waitUntil: "networkidle" });
  await stage.evaluate(() => document.fonts.ready);
  await stage.screenshot({ path: file, omitBackground: clear });
}

async function film({ guide, lang, kind }) {
  const scene = SCENES[guide.slug];
  if (!scene) throw new Error("no scene written yet");
  const look = scene.kind ?? kind;
  const k = KINDS[look];
  const dir = path.join(TMP, "jobs", `${guide.slug}.${lang}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  reseed();
  sql(`update learners set preferred_language='${lang}' where id='${MARIA}'`);
  const as = scene.as ?? (kind === "manager" ? "dana.ruiz@example.com" : "maria");
  const context = await browser.newContext({
    viewport: { width: k.width, height: k.height },
    deviceScaleFactor: k.scale,
    locale: lang === "es" ? "es-US" : "en-US",
    timezoneId: "America/Los_Angeles",
    reducedMotion: "reduce",
    hasTouch: !!k.touch,
    isMobile: look === "worker",
    acceptDownloads: true,
    permissions: ["clipboard-read", "clipboard-write"],
    storageState: as.includes("@") ? await staffState(as) : undefined,
  });
  context.setDefaultTimeout(8000);
  try {
    if (as === "maria") await context.addCookies([{ name: "sl_learner", value: workerCookie(), url: process.env.GUIDES_APP }]);
    const page = await context.newPage();
    const f = new Film({ context, page, kind: look, dir, lang });
    if (scene.before) await scene.before(f);
    if (scene.start) await f.open(typeof scene.start === "function" ? scene.start() : scene.start);
    if (scene.steps.length !== guide.steps.length) throw new Error(`scene has ${scene.steps.length} steps, guide has ${guide.steps.length}`);
    for (const [i, act] of scene.steps.entries()) {
      f.step();
      try {
        await f.ready();
        await act(f);
        if (!f.now.shots.length) f.hold(1, 10);
      } catch (e) {
        await f.page.screenshot({ path: path.join(dir, "stuck.png") }).catch(() => {});
        throw new Error(`step ${i + 1}: ${e.message.split("\n").slice(0, 3).join(" | ")}`);
      }
    }
    if (dry) return null;

    const text = lines(guide, lang);
    const voice = text.map((t) => path.join(VOICE, `${clipKey(t, lang)}.wav`));
    const seconds = voice.map((v) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], { encoding: "utf8" })));
    const steps = timeline(f, seconds.slice(1));
    const plates = new Map();
    for (const [i, s] of steps.entries())
      for (const e of s.shots) {
        const id = `${i}|${e.label}`;
        if (!plates.has(id)) {
          plates.set(id, `over-${plates.size}.png`);
          await plateShot(overlay({ kind: look, title: text[0], text: text[i + 1], n: i + 1, of: steps.length, label: e.label }), path.join(dir, plates.get(id)), true);
        }
        e.over = plates.get(id);
      }
    await plateShot(titleCard(text[0], lang === "es"), path.join(dir, "title.png"));
    const plain = (s) => s.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    writeJson(path.join(dir, "job.json"), {
      fps: FPS,
      look: k,
      poster: scene.poster ?? 1,
      title: { text: text[0], voice: voice[0], seconds: Math.max(2, Math.round((seconds[0] + 1.1) * FPS) / FPS) },
      steps: steps.map((s, i) => ({ ...s, voice: voice[i + 1], parts: plain(text[i + 1]).split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚ¿¡])/) })),
    });
    return dir;
  } finally {
    await context.close();
  }
}

/** Videos are put together while the next guide is being filmed. */
const making = new Set();
const failed = [];
for (const v of list) {
  const name = `${v.guide.slug}.${v.lang}`;
  try {
    const t = Date.now();
    const dir = await film(v);
    console.log(`filmed ${name} ${((Date.now() - t) / 1000).toFixed(0)}s`);
    if (!dir) continue;
    if (making.size >= 1) await Promise.race(making);
    const job = run(PY, [path.join(import.meta.dirname, "compose.py"), dir, path.join(OUT, v.guide.slug, v.lang)], { maxBuffer: 1e7 })
      .then(({ stdout }) => {
        fs.writeFileSync(path.join(TMP, "jobs", `${name}.done`), JSON.stringify({ slug: v.guide.slug, lang: v.lang, ...JSON.parse(stdout) }));
        if (!process.env.GUIDES_KEEP) fs.rmSync(dir, { recursive: true });
      })
      .catch((e) => failed.push(`${name}: ${(e.stderr || e.message).slice(-400)}`))
      .finally(() => making.delete(job));
    making.add(job);
  } catch (e) {
    failed.push(`${name}: ${e.message}`);
    console.log(`FAILED ${name}: ${e.message}`);
  }
}
await Promise.all(making);
await browser.close();

// The list of finished videos the Resource center reads.
if (!dry) {
  const file = path.join(ROOT, "src/lib/guides/media.json");
  const media = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const d of fs.readdirSync(path.join(TMP, "jobs")).filter((x) => x.endsWith(".done"))) {
    const { slug, lang, seconds } = JSON.parse(fs.readFileSync(path.join(TMP, "jobs", d), "utf8"));
    media[slug] = { ...media[slug], [lang]: seconds };
  }
  fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(media).sort(([a], [b]) => a.localeCompare(b))), null, 1) + "\n");
}
console.log(`${list.length - failed.length} of ${list.length} ok`);
if (failed.length) {
  console.log(failed.join("\n"));
  process.exit(1);
}
