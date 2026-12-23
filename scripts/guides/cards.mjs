// Stand-in screens for things outside the app, which a browser can't film: camera, inbox, share box, printer box.
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const shell = (body, css = "") => `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=block"><style>
*{box-sizing:border-box;margin:0}body{font:400 16px/1.45 "DM Sans",sans-serif;color:#1f1330;min-height:100vh;background:#f4f1f8}${css}</style>${body}`;

/** A phone camera. zoom: lined up on the QR code, link: the pop-up. */
export const camera = ({ svg, name, link = false, close = false, es }) =>
  shell(`<div style="position:relative;height:100vh;background:linear-gradient(160deg,#5c5468,#2b2633);overflow:hidden">
  <div style="position:absolute;left:50%;top:${close ? 46 : 44}%;transform:translate(-50%,-50%) rotate(${close ? 0 : -7}deg) scale(${close ? 1.35 : 0.8});width:230px;background:#fff;border-radius:16px;padding:18px;text-align:center;box-shadow:0 20px 50px #0007">
    <div style="font:600 13px 'DM Sans';color:#6b39b1">Riverside Fitness</div><div style="font:700 20px 'DM Sans';margin:2px 0 10px">${esc(name)}</div>
    <div id=qr style="width:170px;margin:auto">${svg}</div></div>
  ${close ? `<div style="position:absolute;left:50%;top:46%;width:290px;height:290px;transform:translate(-50%,-34%);border:3px solid #ffd23e;border-radius:26px"></div>` : ""}
  ${link ? `<div id=link style="position:absolute;left:24px;right:24px;top:26px;background:#fff;border-radius:18px;padding:13px 16px;display:flex;gap:12px;align-items:center;box-shadow:0 10px 30px #0006"><span style="width:38px;height:38px;border-radius:10px;background:#400265;color:#c5a8f5;display:grid;place-items:center;font-size:20px">✦</span><span><b style="display:block">${es ? "Abrir enlace" : "Open link"}</b><span style="color:#5d5170">learn.stratlearn.co</span></span></div>` : ""}
  <div style="position:absolute;bottom:0;left:0;right:0;height:112px;background:#000a;display:grid;place-items:center"><span style="width:66px;height:66px;border-radius:50%;background:#fff;border:5px solid #333;outline:3px solid #fff"></span></div></div>`);

/** An inbox (open=false) or the sign-in email itself. */
export const inbox = ({ open, es }) =>
  shell(
    open
      ? `<div style="background:#fff;min-height:100vh;padding:22px 20px"><h1 style="font:700 22px 'DM Sans'">Your sign-in link</h1>
    <div style="display:flex;gap:12px;align-items:center;margin:18px 0 26px"><span style="width:42px;height:42px;border-radius:50%;background:#400265;color:#c5a8f5;display:grid;place-items:center;font-size:20px">✦</span><span><b style="display:block">STRATLEARN Training</b><span style="color:#5d5170;font-size:14px">login@mail.stratlearn.co</span></span></div>
    <p>Hi,</p><p style="margin:12px 0 22px">Tap the button to sign in. The link works once.</p><a id=go style="display:inline-block;background:#400265;color:#fff;border-radius:99px;padding:14px 30px;font-weight:600">Sign in</a></div>`
      : `<div style="background:#fff;min-height:100vh"><h1 style="font:700 28px 'DM Sans';padding:20px">${es ? "Bandeja de entrada" : "Inbox"}</h1>
    ${[["STRATLEARN Training", "Your sign-in link", es ? "ahora" : "now", 1], ["Public library", "Your hold is ready to pick up", "9:12", 0], ["Electric company", "Your December bill", es ? "ayer" : "Yesterday", 0]]
      .map(([a, b, c, n]) => `<div ${n ? "id=mail" : ""} style="padding:15px 20px;border-top:1px solid #eee;display:flex;gap:12px${n ? ";background:#f7f2ff" : ""}"><span style="margin-top:7px;width:9px;height:9px;border-radius:9px;background:${n ? "#6b39b1" : "transparent"}"></span><span style="flex:1"><b style="font-weight:${n ? 700 : 500}">${a}</b><span style="display:block;color:#5d5170">${b}</span></span><span style="color:#8b8199;font-size:14px">${c}</span></div>`).join("")}</div>`,
  );

/** A phone's Face ID box, over whatever was on screen. */
export const face = (shot, es) =>
  shell(`<img src="data:image/jpeg;base64,${shot}" style="position:absolute;width:100vw;height:100vh;filter:brightness(.55)"><div id=face style="position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);background:#fff;border-radius:26px;padding:28px 36px;text-align:center;width:270px">
  <svg width=74 height=74 viewBox="0 0 24 24" fill=none stroke=#2f9e55 stroke-width=1.5 stroke-linecap=round><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9v1M15 9v1M12 9v4h-1M9 16c1.7 1.3 4.3 1.3 6 0"/></svg><b style="display:block;margin-top:10px;font-size:19px">Face ID</b><span style="color:#5d5170">${es ? "Usar en learn.stratlearn.co" : "Use it for learn.stratlearn.co"}</span></div>`);

/** A phone's share box. */
export const share = (shot, es, what) =>
  shell(`<img src="data:image/jpeg;base64,${shot}" style="position:absolute;width:100vw;height:100vh;filter:brightness(.55)"><div id=share style="position:absolute;left:0;right:0;bottom:0;background:#f7f5fa;border-radius:24px 24px 0 0;padding:20px 18px 30px"><div style="background:#fff;border-radius:14px;padding:12px 14px;margin-bottom:18px"><b style="display:block">${esc(what)}</b><span style="color:#5d5170;font-size:14px">learn.stratlearn.co</span></div>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center;font-size:13px">${[["💬", es ? "Mensajes" : "Messages"], ["✉️", es ? "Correo" : "Mail"], ["📷", es ? "Historia" : "Story"], ["🔗", es ? "Copiar" : "Copy link"]].map(([i, t]) => `<span><span style="display:grid;place-items:center;height:62px;border-radius:16px;background:#fff;font-size:28px;margin-bottom:6px">${i}</span>${t}</span>`).join("")}</div></div>`);

/** A computer or phone's print box. */
export const printer = (shot, { phone = false, es = false, dest = "PDF" } = {}) =>
  shell(`<img src="data:image/jpeg;base64,${shot}" style="position:absolute;width:100vw;height:100vh;filter:brightness(.55)"><div id=print style="position:absolute;${phone ? "left:16px;right:16px;bottom:24px" : "right:90px;top:60px;width:400px"};background:#fff;border-radius:20px;padding:24px">
  <b style="font-size:22px">${es ? "Imprimir" : "Print"}</b>
  ${[[es ? "Impresora" : "Printer", dest === "PDF" ? (es ? "Guardar como PDF" : "Save as PDF") : dest, "dest"], [es ? "Páginas" : "Pages", es ? "Todas" : "All", "p"], [es ? "Copias" : "Copies", "1", "c"]].map(([a, b, id]) => `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px"><span style="color:#5d5170">${a}</span><span id=${id} style="border:1px solid #d9cfee;border-radius:10px;padding:9px 14px;min-width:190px;font-weight:500">${b}</span></div>`).join("")}
  <div style="margin-top:22px;text-align:right"><span style="background:#400265;color:#fff;border-radius:99px;padding:11px 26px;font-weight:600">${dest === "PDF" ? (es ? "Guardar" : "Save") : es ? "Imprimir" : "Print"}</span></div></div>`);

/** A spreadsheet with the real rows of a downloaded CSV file. */
export function sheet(csv, max = 13, cols = 8) {
  const rows = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/).slice(0, max).map((l) => [...l.matchAll(/("([^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"')).slice(0, cols));
  return shell(`<div style="background:#1f7a45;color:#fff;font-weight:600;padding:12px 20px">Spreadsheet</div><table id=sheet style="border-collapse:collapse;background:#fff;width:100%;font-size:14px;table-layout:fixed">${rows
    .map((r, i) => `<tr><td style="width:38px;background:#eee;color:#777;text-align:center;border:1px solid #ddd">${i + 1}</td>${r.map((c) => `<td style="border:1px solid #ddd;padding:9px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:${i ? 400 : 700}">${esc(c)}</td>`).join("")}</tr>`)
    .join("")}</table>`);
}
