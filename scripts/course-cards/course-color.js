/* COURSE-COLOR (Jesse approved 2026-12-09): each Lottie course uses its own card color
   instead of the shared teal lake. Tone-on-tone seaweed in deeper shades of the color,
   buttons and banners in the color, and the title art is the course card (without text).
   Added to bilingual.html by scripts/course-cards/course-color.mjs; CC_BG and CC_HERO are filled in there. */
(function () {
  var BG = CC_BG, HERO = CC_HERO, MOTIF = (typeof CC_MOTIF !== "undefined" && CC_MOTIF) || "weed";
  var root = document.documentElement;
  var hx = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var mix = function (a, b, t) {
    var A = hx(a), B = hx(b);
    return "#" + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0"); }).join("");
  };
  var rgb = hx(BG), light = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 > 0.6;
  var darkMQ = window.matchMedia("(prefers-color-scheme: dark)");
  var isDark = function () {
    var t = root.getAttribute("data-theme");
    return root.classList.contains("deep") || t === "dark" || (t !== "light" && darkMQ.matches);
  };
  var deep = mix(BG, "#1D1030", light ? 0.55 : 0.28);
  var soft = mix(BG, "#ffffff", 0.86);
  function vars() {
    var dark = isDark();
    var accent = light ? deep : BG;
    var v = {
      "--btn": deep, "--btnGlow": deep + "bb", "--banner1": accent, "--banner2": deep,
      "--sea": dark ? (light ? mix(BG, "#1D1030", 0.4) : mix(BG, "#ffffff", 0.2)) : accent, "--seaD": dark ? mix(BG, "#ffffff", 0.2) : deep,
      "--good": dark ? (light ? mix(BG, "#1D1030", 0.4) : mix(BG, "#ffffff", 0.2)) : deep, "--goodD": deep,
      "--w1": dark ? mix(BG, "#ffffff", 0.3) : accent, "--w3": deep,
      "--tt1": BG, "--tt3": deep, "--ttsoft": soft, "--shadow": dark ? "rgba(0,0,0,.35)" : deep + "33"
    };
    if (dark) {
      v["--bg"] = mix(BG, "#0B1020", 0.78); v["--seaSoft"] = mix(BG, "#0B1020", 0.6); v["--goodSoft"] = v["--seaSoft"];
      v["--goodInk"] = mix(BG, "#ffffff", 0.55); v["--w2"] = mix(BG, "#0B1020", 0.55);
    } else {
      v["--bg"] = mix(BG, "#ffffff", light ? 0.35 : 0.8); v["--seaSoft"] = soft; v["--goodSoft"] = soft;
      v["--goodInk"] = deep; v["--w2"] = soft;
    }
    for (var k in v) root.style.setProperty(k, v[k]);
    return dark;
  }
  function scene(dark) {
    var W = 520, H = 1000, seed = 7;
    var R = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    var top = dark ? mix(BG, "#0B1020", 0.78) : mix(BG, "#ffffff", light ? 0.35 : 0.8);
    var bot = dark ? mix(BG, "#0B1020", 0.6) : mix(BG, "#ffffff", light ? 0.05 : 0.55);
    var w1 = dark ? mix(BG, "#0B1020", 0.35) : mix(BG, "#1D1030", light ? 0.25 : 0.05);
    var w2 = dark ? mix(BG, "#0B1020", 0.5) : light ? mix(BG, "#1D1030", 0.1) : mix(BG, "#ffffff", 0.35);
    var s = '<svg data-cc="1" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ccg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + top + '"/><stop offset="1" stop-color="' + bot + '"/></linearGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#ccg)"/>';
    var i, x, y, h, w, r;
    var at = function (v) { return v.toFixed(0); };
    if (MOTIF === "lily") { /* big tone-on-tone lily pads, a few with a flower */
      var pads = [[60, 170, 96], [430, 330, 120], [150, 560, 84], [470, 700, 100], [70, 860, 118], [300, 930, 92], [300, 120, 54], [250, 420, 46]];
      for (i = 0; i < pads.length; i++) { x = pads[i][0] + (R() - 0.5) * 40; y = pads[i][1] + (R() - 0.5) * 40; r = pads[i][2];
        var ang = R() * 360, ry = r * 0.62;
        /* pad with a real notch cut out (no covering triangle), so the background shows through */
        var th = 0.32, px = Math.cos(th) * r, py = Math.sin(th) * ry;
        var pad = function (dy) { return "M" + at(x) + "," + at(y + dy + 2) + " L" + at(x + px) + "," + at(y + dy - py) + " A" + r + "," + ry.toFixed(1) + " 0 1,0 " + at(x + px) + "," + at(y + dy + py) + "Z"; };
        s += '<g transform="rotate(' + at(ang) + " " + at(x) + " " + at(y) + ')" opacity="' + (dark ? 0.55 : 0.8) + '"><path d="' + pad(0) + '" fill="' + w1 + '" opacity="' + (i % 2 ? 0.6 : 0.85) + '"/>' +
          '<path d="M' + at(x - r * 0.6) + "," + at(y - ry * 0.35) + " q" + at(r * 0.3) + "," + at(-ry * 0.28) + " " + at(r * 0.62) + "," + at(-ry * 0.3) + '" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/></g>';
        if (i % 3 === 0) s += '<g transform="translate(' + at(x - r * 0.35) + " " + at(y - ry * 0.1) + ') scale(1.6)" opacity="' + (dark ? 0.6 : 0.9) + '"><path d="M0,0 C-7,-5 -7,-14 0,-19 C7,-14 7,-5 0,0Z" fill="#F4A6BD"/><path d="M0,0 C-11,-2 -16,-9 -11,-14 C-5,-12 -1,-6 0,0Z M0,0 C11,-2 16,-9 11,-14 C5,-12 1,-6 0,0Z" fill="#FAD3DF"/></g>'; }
    } else if (MOTIF === "bubbles") { /* rising bubble columns, big and small */
      for (i = 0; i < 34; i++) { x = R() * W; y = R() * H; r = 6 + Math.pow(R(), 2) * 38;
        s += '<g opacity="' + (dark ? 0.3 : 0.5) + '"><circle cx="' + at(x) + '" cy="' + at(y) + '" r="' + r.toFixed(1) + '" fill="' + w2 + '"/><circle cx="' + at(x) + '" cy="' + at(y) + '" r="' + r.toFixed(1) + '" fill="none" stroke="' + w1 + '" stroke-opacity=".4" stroke-width="' + Math.max(1.5, r / 16).toFixed(1) + '"/>' +
          '<path d="M' + at(x - r * 0.45) + "," + at(y - r * 0.15) + " a" + (r * 0.5).toFixed(1) + "," + (r * 0.5).toFixed(1) + " 0 0 1 " + (r * 0.4).toFixed(1) + "," + (-r * 0.35).toFixed(1) + '" stroke="#fff" stroke-width="' + Math.max(2, r / 8).toFixed(1) + '" stroke-linecap="round" fill="none" opacity=".55"/></g>'; }
    } else if (MOTIF === "rocks") { /* smooth river stones along the bottom and up the sides */
      var rock = function (cx, cy, rx, ryy, fill, o) {
        return '<path opacity="' + o + '" fill="' + fill + '" d="M' + at(cx - rx) + "," + at(cy) + " C" + at(cx - rx) + "," + at(cy - ryy * 1.1) + " " + at(cx - rx * 0.3) + "," + at(cy - ryy * 1.25) + " " + at(cx + rx * 0.2) + "," + at(cy - ryy * 1.15) + " C" + at(cx + rx * 0.9) + "," + at(cy - ryy) + " " + at(cx + rx) + "," + at(cy - ryy * 0.3) + " " + at(cx + rx) + "," + at(cy) + " C" + at(cx + rx) + "," + at(cy + ryy * 0.7) + " " + at(cx - rx) + "," + at(cy + ryy * 0.7) + " " + at(cx - rx) + "," + at(cy) + 'Z"/>';
      };
      for (x = -20; x < W + 40; x += 70 + R() * 50) { w = 60 + R() * 40; h = 34 + R() * 22; s += rock(x, H - 10 - R() * 20, w, h, i++ % 2 ? w1 : w2, dark ? 0.6 : 0.9); }
      for (x = 10; x < W; x += 90 + R() * 60) { w = 44 + R() * 30; h = 26 + R() * 16; s += rock(x, H - 95 - R() * 40, w, h, w2, dark ? 0.5 : 0.75); }
      var side = [[10, 560, 70], [512, 700, 84], [24, 790, 52], [506, 440, 56], [14, 330, 44], [508, 230, 46], [20, 130, 36]];
      for (i = 0; i < side.length; i++) s += rock(side[i][0], side[i][1], side[i][2], side[i][2] * 0.62, i % 2 ? w1 : w2, dark ? 0.45 : 0.7);
      for (i = 0; i < 26; i++) s += '<ellipse cx="' + at(R() * W) + '" cy="' + at(H - 120 - R() * 60) + '" rx="' + (3 + R() * 6).toFixed(1) + '" ry="' + (2 + R() * 3).toFixed(1) + '" fill="' + w1 + '" opacity="' + (dark ? 0.4 : 0.6) + '"/>';
    } else if (MOTIF === "ripples") { /* rings spreading out from a few drop points */
      var drops = [[90, 260], [440, 520], [130, 820], [400, 930], [300, 140]];
      for (i = 0; i < drops.length; i++) { x = drops[i][0] + (R() - 0.5) * 40; y = drops[i][1] + (R() - 0.5) * 40;
        for (var k = 1; k <= 4; k++) { r = 18 + k * 30 + R() * 6;
          s += '<ellipse cx="' + at(x) + '" cy="' + at(y) + '" rx="' + at(r) + '" ry="' + at(r * 0.5) + '" fill="none" stroke="' + (k % 2 ? w1 : w2) + '" stroke-width="' + (9 - k * 1.5).toFixed(1) + '" opacity="' + ((dark ? 0.5 : 0.85) * (1.1 - k * 0.18)).toFixed(2) + '"/>'; }
        s += '<circle cx="' + at(x) + '" cy="' + at(y - 3) + '" r="7" fill="' + w1 + '" opacity="' + (dark ? 0.5 : 0.8) + '"/>'; }
    } else if (MOTIF === "reeds") { /* tall reeds and cattails rising from the bottom */
      for (i = 0; i < 16; i++) { x = R() * W; h = H * (0.18 + R() * 0.3); var bend = (R() - 0.5) * 50, c = i % 2 ? w1 : w2;
        s += '<path d="M' + at(x) + "," + (H + 6) + " Q" + at(x + bend * 0.3) + "," + at(H - h * 0.5) + " " + at(x + bend) + "," + at(H - h) + '" stroke="' + c + '" stroke-width="' + (5 + R() * 4).toFixed(1) + '" stroke-linecap="round" fill="none" opacity="' + (dark ? 0.55 : 0.9) + '"/>';
        if (i % 3 === 0) s += '<rect x="' + at(x + bend - 7) + '" y="' + at(H - h - 8) + '" width="14" height="44" rx="7" fill="' + w1 + '" opacity="' + (dark ? 0.6 : 0.95) + '"/>';
        else if (i % 3 === 1) s += '<path d="M' + at(x + bend * 0.5) + "," + at(H - h * 0.45) + " q" + at(30 + R() * 20) + "," + at(-20 - R() * 30) + " " + at(54) + "," + at(-70) + '" stroke="' + c + '" stroke-width="5" stroke-linecap="round" fill="none" opacity="' + (dark ? 0.5 : 0.8) + '"/>'; }
    } else if (MOTIF === "waves") { /* soft layered waves across the screen */
      for (i = 0; i < 7; i++) { y = 150 + i * 130 + (R() - 0.5) * 30; var amp = 14 + R() * 10, len = 90 + R() * 40, d2 = "M-20," + at(y);
        for (x = -20; x < W + len; x += len) d2 += " q" + at(len / 4) + "," + at(-amp) + " " + at(len / 2) + ",0 t" + at(len / 2) + ",0";
        s += '<path d="' + d2 + '" stroke="' + (i % 2 ? w1 : w2) + '" stroke-width="' + (6 + R() * 5).toFixed(1) + '" stroke-linecap="round" fill="none" opacity="' + (dark ? 0.45 : 0.8) + '"/>'; }
    } else { /* seaweed */
      for (i = 0; i < 10; i++) { x = R() * W; h = H * (0.12 + R() * 0.2); w = 10 + R() * 8;
        s += '<rect class="lk-weed" style="animation-delay:-' + (R() * 5).toFixed(1) + 's" fill="' + w2 + '" opacity=".8" x="' + at(x) + '" y="' + at(H - h) + '" width="' + at(w) + '" height="' + at(h + 20) + '" rx="' + at(w / 2) + '"/>'; }
      for (i = 0; i < 6; i++) { x = R() * W; h = H * (0.08 + R() * 0.12);
        s += '<path class="lk-weed" style="animation-delay:-' + (R() * 5).toFixed(1) + 's" fill="' + w1 + '" opacity=".85" d="M' + x + "," + (H + 4) + " C" + (x - 22) + "," + (H - h * 0.5) + " " + (x - 6) + "," + (H - h) + " " + (x + 4) + "," + (H - h) + " C" + (x + 16) + "," + (H - h * 0.7) + " " + (x + 18) + "," + (H - h * 0.3) + " " + (x + 14) + "," + (H + 4) + 'Z"/>'; }
      var m = "M0," + H;
      for (x = 0; x <= W + 40; x += 40 + R() * 30) m += " Q" + (x + 20) + "," + (H - 14 - R() * 22) + " " + (x + 40) + "," + (H - 4);
      s += '<path d="' + m + " V" + H + 'Z" fill="' + w1 + '"/>';
      for (i = 0; i < 12; i++) s += '<circle cx="' + at(R() * W) + '" cy="' + at(H * (0.5 + R() * 0.5)) + '" r="' + (2 + R() * 5).toFixed(1) + '" fill="#fff" opacity="' + (dark ? 0.25 : 0.55) + '"/>';
    }
    return s + "</svg>";
  }
  var busy = false, lastDark = null;
  function apply() {
    if (busy) return; busy = true;
    var dark = isDark();
    if (dark !== lastDark) vars();
    var lb = document.getElementById("lakebg");
    if (lb) { var cur = lb.querySelector("svg"); if (!cur || cur.getAttribute("data-cc") !== "1" || dark !== lastDark) lb.innerHTML = scene(dark); }
    lastDark = dark;
    var wp = document.getElementById("worldprops"); if (wp) wp.style.display = "none";
    var heroes = document.querySelectorAll(".th-hero:not([data-cc])");
    for (var i = 0; i < heroes.length; i++) {
      heroes[i].setAttribute("data-cc", "1");
      heroes[i].innerHTML = '<img src="' + HERO + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block">';
    }
    busy = false;
  }
  apply();
  new MutationObserver(apply).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });
  if (darkMQ.addEventListener) darkMQ.addEventListener("change", function () { lastDark = null; apply(); });
})();
