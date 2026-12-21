#!/usr/bin/env python3
"""Re-export every site image from the Figma file's embedded originals.

The Figma export in this repo keeps the design's source images in
``images/`` (extension-less files named by their Figma content hash --
these are the originals embedded in ``canvas.fig``).  The previously
used copies in ``assets/images/`` were stretched by CSS percentage
sizing (``--w``/``--h`` on ``.fig-img img``), which distorted several
pictures because the forced display ratio did not match the source
ratio (e.g. the portrait Dent Gitchel headshot and the eBook tablet
were both squeezed into crops measured for other images).

This script regenerates ``assets/images/*.jpg`` from the largest
original belonging to each picture in the design:

* no CSS stretching -- files are exported at (or cropped to) the
  aspect ratio of their slot, and displayed with ``object-fit: cover``;
* where the Figma fill zooms into a portrait image (the two 64x64
  quote avatars, the paperback card, the eReader), the exact Figma
  fill region is pre-cropped here so the export itself is undistorted;
* each file is resized to ~2x its display size and saved as JPEG.

Usage:  pip install Pillow && python3 scripts/export-figma-images.py
The smaller files in ``images/`` with the same aspect ratios are
lower-resolution duplicates of the same pictures and are not used.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FIGMA_ORIGINALS = ROOT / "images"
OUT_DIR = ROOT / "assets" / "images"

# output filename -> (figma hash, crop box as fractions of the source
#                     (left, top, right, bottom) or None, max width px,
#                     jpeg quality)
EXPORTS = {
    # Hero: the full 2803x4096 book-on-steps photograph.  It must stay
    # uncropped: the hero CSS in styles.css sizes and positions it
    # around the book using the source's aspect ratio and focal point.
    "book-mockup.jpg": (
        "9bfd21c0d12237e8c4a663eb63a425db9d5b0f76", None, 2000, 80),
    # Paperback card (407x549 portrait): Figma fill region of the
    # landscape laptop photograph (x 21.7%..78.3%, y 0..93.85%),
    # an exact 0.742-ratio slice matching the card.
    "paperback.jpg": (
        "299dcb096db1a3dcfd1d547d7eb2ed5826e8ed01",
        (0.217, 0.0, 0.783, 0.9385), 814, 85),
    # eBook card (same portrait slot): the tablet photograph is
    # already portrait at the slot's ratio -- export it whole
    # (previously it was forced into the paperback's landscape crop).
    "ebook.jpg": (
        "5abedd9be17bb4f38a4960f58e22de24e7691ef0", None, 1000, 85),
    # Table-of-contents photo (full screen): whole photograph at its
    # original 1920px width, object-fit: cover frames it.
    "toc-preview.jpg": (
        "6d2f110f10420521fafa97df8a927ad5093ff529", None, None, 85),
    # First-chapter eReader (281x389 portrait): a portrait slice of
    # the landscape photograph centred on the eReader
    # (its measured centre is at 41.6% of the width).
    "first-chapter.jpg": (
        "c02ac87a7e021fd224dba30e16110419084049c0",
        (0.1747, 0.0, 0.6563, 1.0), 720, 85),
    # Author portrait (280x352): whole photograph, CSS cover crops.
    "author-nathan.jpg": (
        "0b38d2aef4256155f3970b5ac67f53550e0d4296", None, None, 92),
    # Quote avatars (64x64 squares): exact Figma fill squares.
    # Alana Fournet -- Figma region x 22.3%..51.2%, y 4.5%..49.8%.
    "quote-alana.jpg": (
        "8913532ffb62e3b64742ad4afee4a82bdda17b81",
        (0.2233, 0.0445, 0.5124, 0.4980), None, 92),
    # Dent Gitchel -- square slice of the portrait headshot
    # (y 6%..86%).  The old file reused Alana's landscape fill
    # fractions and stretched his face sideways.
    "quote-dent.jpg": (
        "f866cfe91f76f07e18039c88b0199725101c35be",
        (0.0, 0.06, 1.0, 0.86), None, 92),
    # Praise portrait (62x62): source is already square.
    "praiser-natasha.jpg": (
        "4bf36b9515d753295f056735d1bab90dc901d847", None, None, 92),
}

def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for filename, (hash_name, crop, max_width, quality) in EXPORTS.items():
        source = FIGMA_ORIGINALS / hash_name
        if not source.is_file():
            raise SystemExit(f"missing Figma original: {source}")
        image = Image.open(source).convert("RGB")
        if crop is not None:
            w, h = image.size
            box = tuple(round(f * s) for f, s in
                        zip(crop, (w, h, w, h)))
            image = image.crop(box)
        if max_width is not None and image.width > max_width:
            height = round(image.height * max_width / image.width)
            image = image.resize((max_width, height), Image.LANCZOS)
        target = OUT_DIR / filename
        image.save(target, "JPEG", quality=quality, optimize=True)
        print(f"{source.name[:8]}... {source.stat().st_size // 1024}KB"
              f" -> {filename} {image.width}x{image.height}"
              f" ({target.stat().st_size // 1024}KB)")


if __name__ == "__main__":
    main()
