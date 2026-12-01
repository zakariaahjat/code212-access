# -*- coding: utf-8 -*-
"""Render and geometrically validate the generated authorization PDF."""

from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent
PDF = ROOT / "AUT-2026-0001_v2.pdf"
PNG = ROOT / "AUT-2026-0001_v2_preview.png"

EXPECTED = [
    "ROYAUME DU MAROC",
    "AUTORISATION D'ACCÈS",
    "Centre Code 212 et/ou Bibliothèque numérique",
    "AUTORISÉ",
    "BÉNÉFICIAIRE",
    "Yassine Alaoui",
    "Université Mohammed V",
    "AUT-2026-0001 (v1)",
    "ACC-2026-00001",
    "Code 212 + Bibliothèque",
    "30 octobre 2026",
    "Scanner pour vérifier",
    "PÉRIODE DE VALIDITÉ",
    "31 octobre 2026",
    "29 janvier 2027",
    "3 mois",
    "VÉRIFICATION",
    "kkvnsrn3u54tdusaw8gnrbnj",
    "DOCUMENT DE DÉMONSTRATION",
    "simulated signature",
    "Université Cadi Ayyad – Marrakech",
]


def main():
    doc = pymupdf.open(PDF)
    assert len(doc) == 1, f"Expected 1 page, got {len(doc)}"
    page = doc[0]
    rect = page.rect

    text = page.get_text()
    missing = [s for s in EXPECTED if s not in text]
    assert not missing, f"Missing text: {missing}"

    spans = []
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            for span in line.get("spans", []):
                if span["text"].strip():
                    spans.append((span["text"], pymupdf.Rect(span["bbox"])))

    clipped = [(s, tuple(r)) for s, r in spans if not rect.contains(r)]
    assert not clipped, f"Clipped text: {clipped}"

    overlaps = []
    for i, (a, ra) in enumerate(spans):
        for b, rb in spans[i + 1:]:
            inter = ra & rb
            if inter.is_empty:
                continue
            # Allow tiny antialiasing/leading overlaps only.
            if inter.width > 1.5 and inter.height > 1.5:
                overlaps.append((a, b, tuple(inter)))
    assert not overlaps, f"Overlapping text: {overlaps[:10]}"

    image_rects = []
    for info in page.get_images(full=True):
        xref = info[0]
        for r in page.get_image_rects(xref):
            image_rects.append(r)
    assert len(image_rects) >= 5, f"Expected 5 placed images, got {len(image_rects)}"

    # The hero is deliberately over-scaled and clipped to the banner.
    hero = max(image_rects, key=lambda r: r.width * r.height)
    banner = pymupdf.Rect(0, 0, rect.width, 250)
    assert abs(hero.width - rect.width) < 1, "Hero should cover full page width"
    assert hero.intersects(banner), "Hero should cover the banner"

    other_images = [r for r in image_rects if r != hero]
    outside = [tuple(r) for r in other_images if not rect.contains(r)]
    assert not outside, f"Image outside page: {outside}"

    # 4x render = 288 DPI, kept large for visual inspection.
    pix = page.get_pixmap(matrix=pymupdf.Matrix(4, 4), alpha=False)
    pix.save(PNG)

    with Image.open(PNG) as im:
        size = im.size

    print(f"PDF pages: {len(doc)}")
    print(f"Page size: {rect.width:.2f} x {rect.height:.2f} pt")
    print(f"Text spans checked: {len(spans)}")
    print(f"Placed images checked: {len(image_rects)}")
    print(f"Clipped text: 0")
    print(f"Text overlaps: 0")
    print(f"Preview: {PNG} ({size[0]} x {size[1]} px, 4x / 288 DPI)")


if __name__ == "__main__":
    main()
