"""Turns one filmed guide (job.json from record.mjs) into the video, captions and step pictures.

python compose.py <job dir> <out base>      out base like public/guides/reset-pin/en
"""
import json, math, os, subprocess, sys

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw

import poster

job_dir, out = sys.argv[1:3]
job = json.load(open(f"{job_dir}/job.json"))
FPS, W, H = job["fps"], 1600, 900
look = job["look"]
SX, SY, Z = look["x"], look["y"], look["scale"]
VIOLET = (124, 58, 237)
S = 3  # pointer, ring and ripple are drawn big and shrunk, for smooth edges

pages, plates, stills = {}, {}, {}
def page(img):
    if img not in pages:
        size = (round(look["width"] * Z), round(look["height"] * Z))
        im = Image.open(f"{job_dir}/{img}").convert("RGB")
        pages[img] = im if im.size == size else im.resize(size, Image.LANCZOS)
    return pages[img]
def plate(name):
    if name not in plates:
        plates[name] = Image.open(f"{job_dir}/{name}").convert("RGBA")
    return plates[name]
def still(img, over):
    if (img, over) not in stills:
        if len(stills) > 4:
            stills.clear()
        base = Image.new("RGB", (W, H))
        base.paste(page(img), (SX, SY))
        o = plate(over)
        base.paste(o, (0, 0), o)
        stills[(img, over)] = base
    return stills[(img, over)]

def patch(im, box, draw):
    """Draws smooth shapes on a small area: draw(d, scale, ox, oy) works in big pixels."""
    x0, y0, x1, y1 = max(0, int(box[0])), max(0, int(box[1])), min(W, math.ceil(box[2])), min(H, math.ceil(box[3]))
    if x1 <= x0 or y1 <= y0:
        return
    layer = Image.new("RGBA", ((x1 - x0) * S, (y1 - y0) * S), (0, 0, 0, 0))
    draw(ImageDraw.Draw(layer), x0, y0)
    layer = layer.resize((x1 - x0, y1 - y0), Image.BOX)
    im.paste(layer, (x0, y0), layer)

def ring(im, r, a=1.0, z=None, ox=None, oy=None):
    z, ox, oy = z or Z, SX if ox is None else ox, SY if oy is None else oy
    x, y, w, h = ox + r[0] * z, oy + r[1] * z, r[2] * z, r[3] * z
    grow = (1 - a) * 14
    x, y, w, h = x - grow, y - grow, w + 2 * grow, h + 2 * grow
    def d(p, x0, y0):
        b = [(x - x0) * S, (y - y0) * S, (x + w - x0) * S, (y + h - y0) * S]
        p.rounded_rectangle([b[0] - 4 * S, b[1] - 4 * S, b[2] + 4 * S, b[3] + 4 * S], 16 * S, outline=(255, 255, 255, int(170 * a)), width=9 * S)
        p.rounded_rectangle(b, 13 * S, outline=VIOLET + (int(255 * a),), width=4 * S)
    # Four thin strips, so a big ring stays quick to draw.
    m = 12
    for box in ((x - m, y - m, x + w + m, y + m + 6), (x - m, y + h - m - 6, x + w + m, y + h + m), (x - m, y + m + 6, x + m + 6, y + h - m - 6), (x + w - m - 6, y + m + 6, x + w + m, y + h - m - 6)):
        patch(im, box, d)

ARROW = [(0, 0), (0, 25), (6, 19.5), (10.2, 28.5), (14.6, 26.5), (10.5, 17.8), (18.5, 17.8)]
def pointer(im, at, press=0.0, ripple=None):
    x, y = SX + at[0] * Z, SY + at[1] * Z
    if ripple is not None:
        r = 14 + 40 * ripple
        patch(im, (x - 60, y - 60, x + 60, y + 60), lambda d, x0, y0: d.ellipse([(x - r - x0) * S, (y - r - y0) * S, (x + r - x0) * S, (y + r - y0) * S], fill=VIOLET + (int(70 * (1 - ripple)),), outline=VIOLET + (int(230 * (1 - ripple)),), width=4 * S))
    if look.get("touch"):
        r = 23 - 5 * press
        patch(im, (x - 30, y - 30, x + 30, y + 30), lambda d, x0, y0: d.ellipse([(x - r - x0) * S, (y - r - y0) * S, (x + r - x0) * S, (y + r - y0) * S], fill=(64, 2, 101, 110), outline=(255, 255, 255, 235), width=3 * S))
    else:
        k = 1.35 - 0.2 * press
        pts = lambda x0, y0: [((x + a * k - x0) * S, (y + b * k - y0) * S) for a, b in ARROW]
        def d(p, x0, y0):
            q = pts(x0, y0)
            p.polygon(q, fill=(31, 19, 48, 255))
            p.line(q + [q[0], q[1]], fill=(255, 255, 255, 255), width=int(2.6 * S), joint="curve")
        patch(im, (x - 6, y - 6, x + 34, y + 48), d)

# ---- sound: the title, then each step just after its picture appears
RATE = 24000
total = round((job["steps"][-1]["end"] + job["title"]["seconds"]) * FPS) + round(0.9 * FPS)
audio = np.zeros(int(total / FPS * RATE) + RATE, dtype=np.float32)
def say(path, at):
    a, rate = sf.read(path, dtype="float32")
    assert rate == RATE
    i = int(at * RATE)
    audio[i : i + len(a)] = a[: len(audio) - i]
say(job["title"]["voice"], 0.45)
T0 = job["title"]["seconds"]
for s in job["steps"]:
    say(s["voice"], T0 + s["start"] + 0.2)
sf.write(f"{job_dir}/voice.wav", audio[: int(total / FPS * RATE)], RATE)

# ---- picture
os.makedirs(os.path.dirname(out), exist_ok=True)
ff = subprocess.Popen(
    ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", f"{job_dir}/voice.wav",
     "-c:v", "libx264", "-preset", "medium", "-tune", "animation", "-crf", "28", "-g", "125", "-pix_fmt", "yuv420p", "-threads", "2",
     "-c:a", "aac", "-b:a", "56k", "-ac", "1", "-movflags", "+faststart", "-shortest", f"{out}.mp4"], stdin=subprocess.PIPE)
def put(im, n=1):
    raw = im.tobytes()
    for _ in range(n):
        ff.stdin.write(raw)
ease = lambda t: t * t * (3 - 2 * t)

title = Image.open(f"{job_dir}/title.png").convert("RGB")
put(title, round(T0 * FPS) - 8)
first = job["steps"][0]["shots"][0]
to = still(first["img"], first["over"])
for i in range(8):
    put(Image.blend(title, to, (i + 1) / 9))
had = None  # ring already on screen
for s in job["steps"]:
    for e in s["shots"]:
        base, n, r = still(e["img"], e["over"]), e["frames"], e["ring"]
        new = r is not None and r != had
        moving = n if e["kind"] in ("move", "click") else (min(8, n) if new else 0)
        for i in range(moving):
            f = base.copy()
            t = (i + 1) / moving
            if r:
                ring(f, r, ease(min(1, (i + 1) / 8)) if new else 1)
            if e["kind"] == "move":
                a, b, k = e["from"], e["at"], ease(t)
                pointer(f, (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k))
            elif e["kind"] == "click":
                pointer(f, e["at"], press=1 - abs(2 * t - 1), ripple=t)
            elif not e.get("idle"):
                pointer(f, e["at"])
            put(f)
        if n > moving:
            f = base.copy()
            if r:
                ring(f, r)
            if not e.get("idle"):
                pointer(f, e["at"])
            put(f, n - moving)
        had = r
put(f, total - round((T0 + job["steps"][-1]["end"]) * FPS))
ff.stdin.close()
assert ff.wait() == 0

# ---- captions
stamp = lambda t: f"{int(t // 3600):02}:{int(t // 60 % 60):02}:{t % 60:06.3f}"
cues = [(0.3, T0 - 0.05, job["title"]["text"])]
for s in job["steps"]:
    # Long steps are shown one sentence at a time.
    parts, words = s["parts"], sum(len(p) for p in s["parts"])
    t, span = T0 + s["start"] + 0.15, s["end"] - s["start"] - 0.2
    for p in parts:
        d = span * len(p) / words
        cues.append((t, t + d - 0.02, p))
        t += d
with open(f"{out}.vtt", "w") as v:
    v.write("WEBVTT\n\n" + "\n".join(f"{stamp(a)} --> {stamp(b)}\n{c}\n" for a, b, c in cues))

# ---- one picture per step, 1200x570
PW, PH = 1200, 570
for i, s in enumerate(job["steps"], 1):
    im, r = page(s["pic"]["img"]).copy(), s["pic"]["ring"]
    if r:
        ring(im, r, 1, Z, 0, 0)
    if look["width"] > 600:
        im = im.resize((PW, PH), Image.LANCZOS)
    else:
        # A slice of the phone, centered on the part that matters.
        wide = 480
        im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
        mid = (r[1] + r[3] / 2) * wide / look["width"] if r else im.height / 2
        top = int(min(max(0, mid - PH / 2), im.height - PH))
        bg = Image.new("RGB", (PW, PH), (233, 224, 255))
        d = ImageDraw.Draw(bg)
        d.rectangle([(PW - wide) // 2 - 10, 0, (PW + wide) // 2 + 9, PH], fill=(20, 0, 31))
        bg.paste(im.crop((0, top, wide, top + PH)), ((PW - wide) // 2, 0))
        im = bg
    im.save(f"{out}-{i}.webp", quality=76, method=4)
poster.make(f"{out}-{job.get('poster', 1)}.webp", f"{out}-poster.webp")
print(json.dumps({"seconds": round(total / FPS)}))
