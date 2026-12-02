"""Import horizontal Jwelpixel logo: knock out near-black bg + crop emblem."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

SRC = Path(
    r"C:\Users\Legion\.cursor\projects\e-model-jwellery\assets"
    r"\Jewel_Pixel_Logo_H-4cddde39-4f79-4858-9305-12841b6c3254.png"
)
OUT_DIR = Path(__file__).resolve().parents[1] / "public" / "brand"
LOGO = OUT_DIR / "jwelpixel-logo-v7.png"
EMBLEM = OUT_DIR / "jwelpixel-emblem-v7.png"


def knock_out_black(im: Image.Image, threshold: int = 28) -> Image.Image:
    im = im.convert("RGBA")
    pixels = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a < 8:
                continue
            if r <= threshold and g <= threshold and b <= threshold:
                pixels[x, y] = (r, g, b, 0)
    return im


def crop_content(im: Image.Image, pad: int = 8) -> Image.Image:
    alpha = im.split()[-1]
    bbox = alpha.getbbox()
    if not bbox:
        return im
    left, top, right, bottom = bbox
    left = max(0, left - pad)
    top = max(0, top - pad)
    right = min(im.width, right + pad)
    bottom = min(im.height, bottom + pad)
    return im.crop((left, top, right, bottom))


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    raw = Image.open(SRC)
    logo = crop_content(knock_out_black(raw))
    logo.save(LOGO, "PNG", optimize=True)
    print(f"logo {LOGO.name} {logo.size}")

    # Emblem is the left circular mark (~square crop of left portion).
    # Mark sits roughly in the left ~31% of the horizontal lockup.
    mark_w = max(1, int(logo.width * 0.31))
    emblem = crop_content(logo.crop((0, 0, mark_w, logo.height)), pad=4)
    # Pad to square canvas.
    side = max(emblem.width, emblem.height)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    ox = (side - emblem.width) // 2
    oy = (side - emblem.height) // 2
    square.paste(emblem, (ox, oy), emblem)
    square.save(EMBLEM, "PNG", optimize=True)
    print(f"emblem {EMBLEM.name} {square.size}")


if __name__ == "__main__":
    main()
