"""Prepare English-named, responsive portfolio imagery from the supplied photo set.

Run from the project root with the original photos present in the same folder.
The production build only reads files from public/assets; original names never enter Vite.
"""
from pathlib import Path
from PIL import Image, ImageOps, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "photos"
OUT.mkdir(parents=True, exist_ok=True)

# One-based order of the source JPEGs sorted by filename. These are the landscape,
# distance, and back-view frames selected for the site's visual archive.
PHOTOS = {
    20: "mountain-solstice",
    22: "snowline-pines",
    24: "valley-hiker",
    31: "forest-light",
    32: "glass-threshold",
    33: "open-horizon",
    38: "meadow-still",
    40: "green-drift",
    41: "sun-camp",
    44: "pale-horizon",
    46: "lake-mirror",
    47: "river-bend",
    48: "ridge-witness",
    62: "rooftop-dusk",
}
WIDTHS = (640, 1200, 2000)


def main() -> None:
    files = sorted(ROOT.glob("*.jpg"))
    if len(files) < max(PHOTOS):
        raise SystemExit("Expected the original photo set beside the scripts folder.")

    hero_source = None
    for number, slug in PHOTOS.items():
        image = ImageOps.exif_transpose(Image.open(files[number - 1])).convert("RGB")
        image = ImageEnhance.Color(image).enhance(0.92)
        for width in WIDTHS:
            if width > image.width:
                continue
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.Resampling.LANCZOS)
            resized.save(OUT / f"{slug}-{width}.webp", quality=84, method=6)
        if number == 38:
            hero_source = image

    # A 16:9 cinematic poster for the generated hero reel.
    assert hero_source is not None
    poster = ImageOps.fit(hero_source, (1920, 1080), Image.Resampling.LANCZOS, centering=(0.5, 0.53))
    poster = ImageEnhance.Brightness(poster).enhance(0.86)
    poster = ImageEnhance.Color(poster).enhance(0.88)
    poster.save(OUT / "hero-poster.jpg", quality=88, optimize=True)


if __name__ == "__main__":
    main()
