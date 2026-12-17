"""Cut the subject out of the supplied photo and place it on studio backdrops."""

import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else None
OUT_LIGHT = ROOT / "public/assets/suman-portrait.jpg"
OUT_DARK = ROOT / "public/assets/suman-portrait-dark.jpg"
OUT_CUTOUT = ROOT / "public/assets/suman-cutout.png"

W, H = 1200, 1500


def cutout(image):
    import os

    from rembg import new_session, remove

    model = os.environ.get("MODEL", "bria-rmbg")
    print(f"removing background with {model}...", flush=True)
    return remove(image, session=new_session(model)).convert("RGBA")


def crop_to_subject(img):
    bbox = img.split()[-1].getbbox()
    return img.crop(bbox)


def clean_matte(img):
    """Drop the soft halo the model leaves on hair and shoulders."""
    rgb = img.convert("RGB")
    alpha = img.split()[-1]
    alpha = alpha.point(lambda v: 0 if v < 80 else (255 if v > 170 else v))
    alpha = alpha.filter(ImageFilter.MinFilter(3))
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.6))

    # fill enclosed gaps so the suit is solid, not see-through
    binary = alpha.point(lambda v: 255 if v > 120 else 0)
    probe = binary.copy()
    for corner in ((0, 0), (probe.width - 1, 0), (0, probe.height - 1), (probe.width - 1, probe.height - 1)):
        ImageDraw.floodfill(probe, corner, 128)
    filled = probe.point(lambda v: 255 if v != 128 else 0)
    alpha = ImageChops.lighter(alpha, filled)

    cleaned = rgb.copy()
    cleaned.putalpha(alpha)
    return cleaned


def fade_bottom(img, fraction=0.05):
    """Let the cut edge dissolve into the backdrop instead of ending in a line."""
    w, h = img.size
    mask = img.split()[-1].copy()
    start = int(h * (1 - fraction))
    grad = Image.new("L", (w, h), 255)
    draw = ImageDraw.Draw(grad)
    for y in range(start, h):
        t = (y - start) / max(1, h - start)
        draw.line([(0, y), (w, y)], fill=int(255 * (1 - t) ** 1.6))
    mask = Image.composite(mask, Image.new("L", (w, h), 0), grad.point(lambda v: v))
    mask = Image.composite(img.split()[-1].point(lambda v: v), mask, grad)
    out = img.copy()
    out.putalpha(mask)
    return out


def backdrop(top, bottom):
    canvas = Image.new("RGB", (W, H), top)
    draw = ImageDraw.Draw(canvas)
    for y in range(H):
        t = y / (H - 1)
        color = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        draw.line([(0, y), (W, y)], fill=color)
    return canvas


def glow(canvas, center, radius, color, strength):
    layer = Image.new("RGB", (W, H), (0, 0, 0))
    draw = ImageDraw.Draw(layer)
    x, y = center
    draw.ellipse([x - radius, y - radius, x + radius, y + radius], fill=color)
    layer = layer.filter(ImageFilter.GaussianBlur(radius * 0.55))
    return Image.blend(canvas, Image.blend(canvas, layer, strength), 0.6)


def compose(subject, out, top, bottom, glow_color=None):
    canvas = backdrop(top, bottom)
    if glow_color:
        canvas = glow(canvas, (W // 2, int(H * 0.34)), int(W * 0.52), glow_color, 0.5)

    target_h = int(H * 0.9)
    scale = min(target_h / subject.height, (W * 0.96) / subject.width)
    subject = subject.resize(
        (max(1, int(subject.width * scale)), max(1, int(subject.height * scale))), Image.LANCZOS
    )

    x = (W - subject.width) // 2
    y = H - subject.height

    # soft contact shadow behind the subject
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(shadow)
    draw.ellipse(
        [x + subject.width * 0.12, y + subject.height * 0.9, x + subject.width * 0.88, y + subject.height * 0.99],
        fill=(0, 0, 0, 70),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(40))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), shadow)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.alpha_composite(subject, (x, y))
    canvas = Image.alpha_composite(canvas, layer)

    canvas.convert("RGB").save(out, quality=88, optimize=True, progressive=True)
    print(f"saved {out.relative_to(ROOT)} {canvas.size}", flush=True)


def main():
    if not SOURCE or not SOURCE.exists():
        raise SystemExit("source image not found")
    original = Image.open(SOURCE).convert("RGB")
    subject = clean_matte(crop_to_subject(cutout(original)))
    subject = fade_bottom(subject, 0.06)
    subject.save(Path(tempfile.gettempdir()) / "suman-cutout.png")
    cut = subject.copy()
    cut.thumbnail((900, 1125), Image.LANCZOS)
    cut.save(OUT_CUTOUT, optimize=True)
    print(f"saved {OUT_CUTOUT.relative_to(ROOT)} {cut.size}", flush=True)

    compose(subject, OUT_LIGHT, (247, 241, 233), (233, 222, 209), glow_color=(255, 246, 235))
    compose(subject, OUT_DARK, (38, 31, 29), (20, 16, 15), glow_color=(96, 62, 48))


if __name__ == "__main__":
    main()
