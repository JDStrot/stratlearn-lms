"""Preview picture for a guide's card, made from one of its step pictures.

python poster.py <step picture.webp> <poster.webp>
"""
import sys

from PIL import Image, ImageDraw

W, H, S = 800, 450, 3


def make(step, out):
    im = Image.open(step).convert("RGB")
    # Plum backdrop, lighter at the top left.
    small = Image.new("RGB", (16, 9))
    for x in range(16):
        for y in range(9):
            t = min(1, (x / 15 + y / 8) / 1.6)
            small.putpixel((x, y), tuple(round(a + (b - a) * t) for a, b in zip((104, 40, 150), (42, 1, 67))))
    bg = small.resize((W, H), Image.BICUBIC)
    phone = im.getpixel((20, 20)) == im.getpixel((20, im.height - 20)) and im.getpixel((20, 20))[2] > 240 and im.getpixel((20, 20))[0] < 240
    if phone:  # just the phone, edge to edge
        im = im.crop((350, 0, 850, im.height))
        im = im.resize((round(500 * H / im.height), H), Image.LANCZOS)
        bg.paste(im, ((W - im.width) // 2, 0))
    else:
        im = im.resize((736, round(736 * im.height / im.width)), Image.LANCZOS)
        mask = Image.new("L", (im.width * S, im.height * S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.width * S, im.height * S], 16 * S, fill=255)
        bg.paste(im, ((W - im.width) // 2, (H - im.height) // 2), mask.resize(im.size, Image.BOX))
    bg.save(out, quality=78, method=4)


if __name__ == "__main__":
    make(*sys.argv[1:3])
