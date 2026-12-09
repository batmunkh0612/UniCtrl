# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow", "numpy"]
# ///
"""Build every app icon from unictrl-icon-master.png (transparent background, any size).

  uv run src/apps/res/make_icons.py

Writes the macOS .icns (app and DMG volume), the Windows .ico, the Linux PNG, the Qt theme SVGs and the
icon the promo videos use. The tile is scaled onto Apple's 1024 grid (824 px artwork, 100 px margin).
"""

import base64
import io
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

RES = Path(__file__).resolve().parent
ROOT = RES.parents[2]
MASTER = RES / "unictrl-icon-master.png"


def tile_box(img: Image.Image) -> tuple[int, int, int, int]:
    """Bounds of the coloured tile, ignoring its faint outer glow."""
    a = np.asarray(img.convert("RGBA")).astype(int)
    sat = a[..., :3].max(-1) - a[..., :3].min(-1)
    ys, xs = np.nonzero((sat > 60) & (a[..., 3] > 200))
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def on_apple_grid(img: Image.Image) -> Image.Image:
    x0, y0, x1, y1 = tile_box(img)
    scale = 824 / max(x1 - x0, y1 - y0)
    art = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    cx, cy = (x0 + x1) / 2 * scale, (y0 + y1) / 2 * scale
    canvas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    canvas.alpha_composite(art, (round(512 - cx), round(512 - cy)))
    return canvas


def tight(img: Image.Image, pad: int = 8) -> Image.Image:
    x0, y0, x1, y1 = tile_box(img)
    side = max(x1 - x0, y1 - y0) + pad * 2
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    return img.crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2)).resize((1024, 1024), Image.LANCZOS)


def icns(icon: Image.Image, out: Path) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        iconset = Path(tmp) / "icon.iconset"
        iconset.mkdir()
        for size in (16, 32, 128, 256, 512):
            icon.resize((size, size), Image.LANCZOS).save(iconset / f"icon_{size}x{size}.png")
            icon.resize((size * 2, size * 2), Image.LANCZOS).save(iconset / f"icon_{size}x{size}@2x.png")
        subprocess.run(["iconutil", "-c", "icns", str(iconset), "-o", str(out)], check=True)


def theme_svg(icon: Image.Image) -> str:
    buf = io.BytesIO()
    icon.resize((256, 256), Image.LANCZOS).save(buf, "PNG", optimize=True)
    data = base64.b64encode(buf.getvalue()).decode()
    return (
        '<svg version="1.1" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">\n'
        f'<image width="64" height="64" xlink:href="data:image/png;base64,{data}"/>\n</svg>\n'
    )


def main() -> None:
    master = Image.open(MASTER).convert("RGBA")
    icon = on_apple_grid(master)
    icns(icon, RES / "UniCtrl.icns")
    icns(icon, ROOT / "deploy" / "mac" / "dmg-volume.icns")
    icon.save(RES / "deskflow.ico", sizes=[(s, s) for s in (16, 24, 32, 48, 64, 128, 256)])
    icon.resize((512, 512), Image.LANCZOS).save(ROOT / "deploy" / "linux" / "io.github.batmunkh0612.unictrl.png", optimize=True)
    svg = theme_svg(icon)
    for theme in ("unictrl-light", "unictrl-dark"):
        (RES / "icons" / theme / "apps" / "64" / "io.github.batmunkh0612.unictrl.svg").write_text(svg)
    promo = ROOT / "marketing" / "intro-reel" / "public" / "brand"
    promo.mkdir(parents=True, exist_ok=True)
    tight(master).save(promo / "unictrl-icon.png", optimize=True)
    print("icons written")


if __name__ == "__main__":
    main()
