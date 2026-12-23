// Everything around the filmed page: title card, step captions, browser and phone frames, preview picture.
import fs from "node:fs";
import path from "node:path";
import { KINDS } from "./film.mjs";

const logo = `data:image/png;base64,${fs.readFileSync(path.join(import.meta.dirname, "../../public/brand/logo-rev.png")).toString("base64")}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const rich = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

const page = (body, css = "") => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=League+Spartan:wght@600&display=block"><style>
*{box-sizing:border-box;margin:0}html,body{width:1600px;height:900px;overflow:hidden;background:transparent;font-family:"DM Sans";color:#fff}
b{font-weight:600;color:#d9c4ff}.eyebrow{font:600 24px "League Spartan";letter-spacing:.14em;text-transform:uppercase;color:#c5a8f5}
.plum{background:radial-gradient(1100px 700px at 12% 0,#5b1b86 0,transparent 65%),linear-gradient(135deg,#400265,#2a0143)}
h1{font:400 112px/1.02 "Instrument Serif";letter-spacing:-.01em;text-wrap:balance}${css}</style>${body}`;

export const titleCard = (title, es) =>
  page(`<div class=plum style="width:1600px;height:900px;padding:110px 120px;display:flex;flex-direction:column;justify-content:center;gap:34px">
  <div class=eyebrow>✦ ${es ? "Cómo hacerlo" : "How to"}</div><h1 style="max-width:1300px">${esc(title)}</h1>
  <img src="${logo}" style="position:absolute;left:120px;bottom:80px;height:46px"></div>`);

/** One step's surroundings, see-through where the filmed page goes. */
export function overlay({ kind, title, text, n, of, label }) {
  const k = KINDS[kind];
  const w = k.width * k.scale, h = k.height * k.scale;
  const bar = (r) => `<div style="position:absolute;left:${k.x}px;top:${k.y - 40}px;width:${w}px;height:40px;background:#efe7ff;border-radius:${r};display:flex;align-items:center;justify-content:center;padding:0 16px">
    ${kind === "worker" ? "" : `<span style="position:absolute;left:20px;display:flex;gap:8px">${"<i style='width:12px;height:12px;border-radius:9px;background:#c5a8f5'></i>".repeat(3)}</span>`}
    <span style="font:500 17px 'DM Sans';color:#400265;background:#fff;border-radius:99px;padding:3px 22px;min-width:${kind === "worker" ? 300 : 460}px;text-align:center">${esc(label)}</span></div>`;
  const dots = Array.from({ length: of }, (_, i) => `<i style="width:${i === n - 1 ? 44 : 14}px;height:14px;border-radius:9px;background:${i < n ? "#c5a8f5" : "#ffffff33"}"></i>`).join("");
  if (kind !== "worker") {
    const size = text.length > 150 ? 25 : text.length > 105 ? 28 : 32;
    return page(`${bar("0")}<div style="position:absolute;left:0;top:800px;width:1600px;height:100px;background:#2a0143;display:flex;align-items:center;gap:26px;padding:0 40px">
    <span style="flex:none;width:58px;height:58px;border-radius:50%;background:#c5a8f5;color:#2a0143;display:grid;place-items:center;font:600 32px/1 'League Spartan';padding-top:5px">${n}</span>
    <p style="font-size:${size}px;line-height:1.22;font-weight:500">${rich(text)}</p></div>`);
  }
  // A phone on a plum wall: the wall is drawn around a rounded hole.
  const size = text.length > 120 ? 46 : text.length > 80 ? 52 : 60;
  return page(`<svg width=1600 height=900 style="position:absolute"><defs><linearGradient id=g x2=1 y2=1><stop stop-color=#5b1b86 /><stop offset=.45 stop-color=#400265 /><stop offset=1 stop-color=#2a0143 /></linearGradient>
    <mask id=m><rect width=1600 height=900 fill=#fff /><rect x=${k.x} y=${k.y - 40} width=${w} height=${h + 40} rx=34 fill=#000 /></mask></defs>
    <rect width=1600 height=900 fill=url(#g) mask=url(#m) /><rect x=${k.x - 7} y=${k.y - 47} width=${w + 14} height=${h + 54} rx=41 fill=none stroke=#14001f stroke-width=14 /></svg>
    ${bar("34px 34px 0 0")}
    <div style="position:absolute;left:90px;top:80px;width:850px;height:740px;display:flex;flex-direction:column;gap:34px"><div class=eyebrow>${esc(title)}</div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px"><span style="width:92px;height:92px;border-radius:50%;background:#c5a8f5;color:#2a0143;display:grid;place-items:center;font:600 52px/1 'League Spartan';padding-top:8px">${n}</span>
    <p style="font-size:${size}px;line-height:1.24;font-weight:500;text-wrap:pretty">${rich(text)}</p></div>
    <div style="display:flex;align-items:center;justify-content:space-between"><span style="display:flex;gap:10px">${dots}</span><img src="${logo}" style="height:36px"></div></div>`);
}
