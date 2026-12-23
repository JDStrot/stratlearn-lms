// The camera: drives the real app in a browser and writes down what happened (pictures, pointer moves,
// clicks, highlights) as a timeline that compose.py turns into a video.
import { execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const FPS = 25;
/** What each kind of video looks like: page size, zoom, and where the page sits on the 1600x900 picture. */
export const KINDS = {
  manager: { width: 1280, height: 608, scale: 1.25, x: 0, y: 40, url: "learn.stratlearn.co/admin" },
  tablet: { width: 1280, height: 608, scale: 1.25, x: 0, y: 40, url: "learn.stratlearn.co", touch: true },
  worker: { width: 390, height: 652, scale: 1.23, x: 1050, y: 60, url: "learn.stratlearn.co", touch: true },
};
export const ORG = "10000000-0000-0000-0000-000000000001";
export const MARIA = "50000000-0000-0000-0000-000000000001";

export const sql = (q) => execFileSync("psql", [...process.env.GUIDES_DB.split(" "), "-qAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
export const reseed = () =>
  execFileSync("psql", [...process.env.GUIDES_DB.split(" "), "-q", "-v", "ON_ERROR_STOP=1", "-f", path.join(import.meta.dirname, "seed.sql")], { stdio: ["ignore", "ignore", "inherit"] });

/** The same signed cookie the app sets after a PIN sign-in (src/lib/session.ts). */
export function workerCookie(lid = MARIA) {
  const payload = Buffer.from(JSON.stringify({ lid, oid: ORG, exp: Math.floor(Date.now() / 1000) + 86400 })).toString("base64url");
  return `${payload}.${createHmac("sha256", process.env.SESSION_SECRET).update(payload).digest("base64url")}`;
}

export class Film {
  constructor({ context, page, kind, dir, lang }) {
    Object.assign(this, { context, page, kind, dir, lang, es: lang === "es" });
    this.look = KINDS[kind];
    this.label = this.look.url;
    this.steps = [];
    this.at = [this.look.width * 0.6, this.look.height * 0.75];
    this.n = 0;
    this.origin = process.env.GUIDES_APP;
  }

  // ---- finding things
  button = (name, o = {}) => this.root.getByRole("button", { name, ...o }).first();
  link = (name, o = {}) => this.root.getByRole("link", { name, ...o }).first();
  tab = (name, o = {}) => this.root.getByRole("tab", { name, ...o }).first();
  field = (label, o = {}) => this.root.getByLabel(label, o).first();
  text = (t, o = {}) => this.root.getByText(t, o).first();
  css = (s) => this.root.locator(s).first();
  /** The box (card or section) that has this heading. */
  box = (heading) => this.root.locator("section, .card").filter({ has: this.root.getByRole("heading", { name: heading }) }).last();
  get root() {
    return this.frame ?? this.page;
  }

  // ---- off camera
  /** Opens a page of the app without showing how we got there. */
  async open(url) {
    await this.page.goto(url.startsWith("/") ? this.origin + url : url);
    await this.settle();
    this.dirty = true;
  }
  async settle(ms = 250) {
    // Playwright's own "networkidle" only covers page loads, not saves and in-app links, so count requests.
    if (!this.waiting) {
      this.waiting = new Set();
      this.context.on("request", (r) => this.waiting.add(r));
      for (const done of ["requestfinished", "requestfailed"]) this.context.on(done, (r) => this.waiting.delete(r));
      await this.page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
    }
    const end = Date.now() + 10_000;
    for (let quiet = 0; quiet < 3 && Date.now() < end; quiet = this.waiting.size ? 0 : quiet + 1) await this.page.waitForTimeout(60);
    if (this.waiting.size) console.log(`still loading: ${[...this.waiting].map((r) => r.url()).join(" ")}`);
    await this.page.waitForTimeout(ms);
  }
  /** Shows a stand-in screen for something outside the app: a camera, an inbox, a printer box. */
  async card(html, label) {
    this.app ??= this.page;
    this.stand ??= await this.context.newPage();
    await this.stand.setViewportSize({ width: this.look.width, height: this.look.height });
    await this.stand.setContent(html, { waitUntil: "load" });
    await this.stand.evaluate(() => document.fonts.ready);
    this.page = this.stand;
    this.frame = null;
    this.label = label;
    await this.snap();
  }
  async back() {
    this.page = this.app;
    this.label = this.look.url;
    await this.snap();
  }

  // ---- timeline
  step() {
    this.now = { shots: [], rung: false };
    this.steps.push(this.now);
  }
  add(e) {
    this.now.shots.push({ img: this.img, label: this.label, ring: this.ring ?? null, at: this.at, ...e });
  }
  async snap() {
    // The film is made on a local copy; show the address people really use.
    await this.page
      .evaluate(() => {
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const n = walk.currentNode;
          if (/(127\.0\.0\.1|localhost):\d+/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/(https?:\/\/)?(127\.0\.0\.1|localhost):\d+/g, "learn.stratlearn.co");
        }
      })
      .catch(() => {});
    const file = `${String(this.n++).padStart(4, "0")}.jpg`;
    await this.page.screenshot({ path: path.join(this.dir, file), type: "jpeg", quality: 93, caret: "initial" });
    this.img = file;
    this.dirty = false;
  }
  async ready() {
    if (this.dirty || !this.img) await this.snap();
  }
  /** Flexible pause: gets a share of the time left over while the narrator talks. */
  hold(weight = 1, min = 4) {
    this.add({ kind: "hold", weight, frames: min });
  }

  async bounds(target, pad = 6) {
    const b = await target.boundingBox();
    if (!b) throw new Error(`Not on the page: ${target}`);
    const { width, height } = this.look;
    const x = Math.max(3, b.x - pad), y = Math.max(3, b.y - pad);
    return [x, y, Math.min(width - 3, b.x + b.width + pad) - x, Math.min(height - 3, b.y + b.height + pad) - y];
  }
  /** Slides the page until the target is comfortably in view (align: where its middle goes, 0 top to 1 bottom). */
  async show(target, align = 0.45, force = false) {
    await target.waitFor({ state: "visible", timeout: 8000 });
    const b = await target.boundingBox();
    const { height } = this.look;
    if (!force && b.y > 84 && b.y + b.height < height - 16) return this.ready();
    await this.ready();
    const tall = b.height > height * 0.7;
    const want = tall ? b.y - 96 : b.y + b.height / 2 - height * align;
    const h = await target.elementHandle();
    await this.slide(want, h);
  }
  async slide(by, handle) {
    this.ring = null;
    const go = (d) =>
      (handle ?? this.page).evaluate(
        ...(handle
          ? [(el, d) => { let s = el.closest("dialog > div"); s = s && s.scrollHeight > s.clientHeight ? s : el.ownerDocument.scrollingElement; const was = s.scrollTop; s.scrollTo({ top: was + d, behavior: "instant" }); return s.scrollTop - was; }, d]
          : [(d) => { const s = document.scrollingElement, was = s.scrollTop; s.scrollTo({ top: was + d, behavior: "instant" }); return s.scrollTop - was; }, d]),
      );
    const N = Math.min(12, Math.max(6, Math.round(Math.abs(by) / 90)));
    let done = 0;
    for (let i = 1; i <= N; i++) {
      const t = i / N, e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const moved = await go(Math.round(by * e) - done);
      if (Math.abs(moved) < 1 && i > 2) break;
      done += moved;
      if (i === N) await this.page.waitForTimeout(250); // lazy pictures
      await this.snap();
      this.add({ kind: "fix", frames: 2 });
    }
    await this.page.waitForTimeout(200);
    await this.snap();
  }
  async top() {
    const y = await this.page.evaluate(() => scrollY);
    if (y) await this.slide(-y);
  }

  /** Highlights something without touching it. */
  async see(target, { pad = 5, align, weight = 1 } = {}) {
    await this.show(target, align);
    this.ring = await this.bounds(target, pad);
    // On a phone there is no pointer while someone just looks.
    const idle = !!this.look.touch;
    this.add({ kind: "ring", frames: 8, idle });
    this.now.pic ??= { img: this.img, ring: this.ring };
    this.add({ kind: "hold", weight, frames: 10, idle });
  }
  async point(target, { pad = 6, align } = {}) {
    await this.show(target, align);
    if (this.now.shots.length === 0 || this.now.shots.at(-1).kind !== "hold") this.hold(0.6, 3);
    const ring = await this.bounds(target, pad);
    const b = await target.boundingBox();
    const to = [b.x + Math.min(b.width * 0.5, b.width > 340 ? 150 : 400), b.y + b.height * 0.55];
    this.ring = ring;
    this.add({ kind: "move", from: this.at, frames: 16, at: to });
    this.at = to;
    this.now.pic = { img: this.img, ring };
    this.hold(0.6, 5);
  }
  async click(target, { settle = 300, keep = false, ...o } = {}) {
    await this.point(target, o);
    this.add({ kind: "click", frames: 9 });
    const popup = this.popup ? this.context.waitForEvent("page") : null;
    await target.click({ timeout: 6000, noWaitAfter: false });
    if (popup) {
      this.page = await popup;
      await this.page.setViewportSize({ width: this.look.width, height: this.look.height });
      this.popup = false;
    }
    if (!keep) this.ring = null;
    await this.settle(settle);
    await this.snap();
    this.hold(1, 8);
  }
  async type(target, words, { clear = true, hide = false } = {}) {
    await this.point(target);
    this.add({ kind: "click", frames: 7 });
    if (clear) await target.fill("");
    await target.click();
    const chunk = Math.max(1, Math.ceil(words.length / 16));
    for (let i = 0; i < words.length; i += chunk) {
      await target.pressSequentially(words.slice(i, i + chunk));
      await this.snap();
      this.add({ kind: "fix", frames: hide ? 5 : 3 });
    }
    this.now.pic = { img: this.img, ring: this.ring };
    this.hold(0.8, 6);
  }
  /** Picks from a drop-down. Browsers draw these outside the page, so we draw the open list ourselves. */
  async choose(target, label) {
    await this.point(target);
    this.add({ kind: "click", frames: 7 });
    await target.evaluate((el, label) => {
      const all = [...el.options];
      const hit = all.findIndex((o) => o.label.trim().startsWith(label));
      if (hit < 0) throw new Error("No option " + label);
      const from = Math.max(0, Math.min(hit - 3, all.length - 7));
      const r = el.getBoundingClientRect();
      const d = document.createElement("div");
      d.id = "film-list";
      const up = r.bottom + 270 > innerHeight && r.top > 280;
      d.style.cssText = `position:fixed;z-index:99999;left:${r.left}px;${up ? `bottom:${innerHeight - r.top + 4}px` : `top:${r.bottom + 4}px`};min-width:${Math.min(r.width, 460)}px;max-width:560px;background:#fff;border:1px solid #c9bce6;border-radius:12px;box-shadow:0 14px 40px #2a014340;padding:6px;font:500 15px "DM Sans",sans-serif;color:#1f1330`;
      for (const o of all.slice(from, from + 7)) {
        const p = document.createElement("div");
        p.textContent = o.label;
        p.style.cssText = `padding:7px 12px;border-radius:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${o === all[hit] ? "background:#6b39b1;color:#fff" : ""}`;
        d.append(p);
      }
      (el.closest("dialog") ?? document.body).append(d);
      el.dataset.pick = all[hit].value;
    }, label);
    await this.snap();
    this.hold(0.7, 12);
    this.now.pic = { img: this.img, ring: this.ring };
    await target.evaluate(() => document.getElementById("film-list").remove());
    await target.selectOption(await target.evaluate((el) => el.dataset.pick));
    await this.settle(120);
    await this.snap();
    this.hold(0.7, 6);
  }
  /** Drops a file on a file box (the computer's own picker can't be filmed). */
  async file(target, path) {
    await this.point(target);
    this.add({ kind: "click", frames: 7 });
    await target.setInputFiles(path);
    await this.settle(150);
    await this.snap();
    this.now.pic = { img: this.img, ring: this.ring };
    this.hold(1, 8);
  }
}

/** Spreads leftover narration time over the pauses, so the pointer keeps pace with the voice. */
export function timeline(film, seconds) {
  let frame = 0;
  return film.steps.map((s, i) => {
    if (!s.shots.length) throw new Error(`Step ${i + 1} shows nothing`);
    if (s.shots.at(-1).kind !== "hold") s.shots.push({ ...s.shots.at(-1), kind: "hold", weight: 1, frames: 6, from: undefined });
    const need = Math.ceil((seconds[i] + 0.75) * FPS);
    const have = s.shots.reduce((a, e) => a + e.frames, 0);
    const spare = Math.max(0, need - have);
    const holds = s.shots.filter((e) => e.kind === "hold");
    holds.at(-1).weight += 1;
    const total = holds.reduce((a, e) => a + e.weight, 0);
    let used = 0, w = 0;
    for (const h of holds) {
      w += h.weight;
      const upTo = Math.round((spare * w) / total);
      h.frames += upTo - used;
      used = upTo;
    }
    const out = { start: frame / FPS, shots: s.shots, pic: s.pic ?? { img: s.shots.at(-1).img, ring: s.shots.at(-1).ring } };
    frame += s.shots.reduce((a, e) => a + e.frames, 0);
    out.end = frame / FPS;
    return out;
  });
}

export const writeJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data));
