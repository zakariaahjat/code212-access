# -*- coding: utf-8 -*-
"""Build a single-page A4 'Autorisation d'accès' certificate with ReportLab."""

from pathlib import Path

import qrcode
from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent

# Source assets supplied with the site. The requested names map to these files.
IMG = {
    "hero": ROOT / "assets" / "hero.jpg",
    "code212": ROOT / "assets" / "l212.png",
    "uca": ROOT / "assets" / "uca.png",
    "ministry": ROOT / "assets" / "men.png",
    "qr": ROOT / "qr.png",
}

VERIFY_URL = "http://localhost:4173/#/verify/kkvnsrn3u54tdusaw8gnrbnj"

OUT_PDF = ROOT / "AUT-2026-0001_v2.pdf"
OUT_PNG = ROOT / "AUT-2026-0001_v2_preview.png"

# Palette
DARK = HexColor("#1c0a1a")
PLUM = HexColor("#a02a78")
INK = HexColor("#1f2937")
MUTED = HexColor("#6b7280")
BORDER = HexColor("#e5e7eb")
GREEN = HexColor("#15803d")
CARD = HexColor("#faf7fa")
ORANGE_BG = HexColor("#fff7ed")
ORANGE_BORDER = HexColor("#fdba74")
ORANGE_INK = HexColor("#9a3412")
WHITE = HexColor("#ffffff")

W, H = A4
M = 44.0
CW = W - 2 * M
BANNER_H = 250.0
BANNER_BOTTOM = H - BANNER_H


def make_qr():
    """Generate a crisp QR image because no qr.png was supplied."""
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=12,
        border=4,
    )
    qr.add_data(VERIFY_URL)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#1c0a1a", back_color="#ffffff").convert("RGB")
    img.save(IMG["qr"])


def img_size(path):
    with Image.open(path) as im:
        return im.size


def draw_cover_image(c, path, x, y, w, h):
    """Draw image cropped to cover the target rectangle."""
    iw, ih = img_size(path)
    scale = max(w / iw, h / ih)
    dw, dh = iw * scale, ih * scale
    dx = x + (w - dw) / 2
    dy = y + (h - dh) / 2
    c.drawImage(str(path), dx, dy, width=dw, height=dh, preserveAspectRatio=True)


def draw_logo_fit(c, path, cx, cy, width=None, height=None):
    """Draw a supplied logo at natural aspect ratio, never redrawn."""
    iw, ih = img_size(path)
    if width is not None:
        w = width
        h = w * ih / iw
    else:
        h = height
        w = h * iw / ih
    c.drawImage(str(path), cx - w / 2, cy - h / 2, width=w, height=h, mask="auto")
    return w, h


def txt(c, s, x, y, size, font="Helvetica", color=INK, align="left"):
    c.setFont(font, size)
    c.setFillColor(color)
    if align == "center":
        c.drawCentredString(x, y, s)
    elif align == "right":
        c.drawRightString(x, y, s)
    else:
        c.drawString(x, y, s)


def fitted_size(c, s, max_w, size, font="Helvetica", min_size=6.4):
    while size > min_size:
        c.setFont(font, size)
        if c.stringWidth(s, font, size) <= max_w:
            return size
        size -= 0.2
    return min_size


def rounded_box(c, x, y, w, h, fill, stroke=BORDER, radius=10, lw=0.7):
    c.setFillColor(fill)
    c.setStrokeColor(stroke)
    c.setLineWidth(lw)
    c.roundRect(x, y, w, h, radius, stroke=1, fill=1)


def build():
    make_qr()
    c = canvas.Canvas(str(OUT_PDF), pagesize=A4)
    c.setTitle("Autorisation d'accès")
    c.setAuthor("Université Cadi Ayyad — Centre Code 212")
    c.setSubject("Document de démonstration — signature simulée")
    c.setCreator("ReportLab")

    # ---------------------------------------------------------------- 1. HERO
    c.saveState()
    clip = c.beginPath()
    clip.rect(0, BANNER_BOTTOM, W, BANNER_H)
    c.clipPath(clip, stroke=0, fill=0)
    draw_cover_image(c, IMG["hero"], 0, BANNER_BOTTOM, W, BANNER_H)

    # Dark plum vertical gradient overlay, clipped to the banner.
    for i in range(0, int(BANNER_H), 2):
        t = i / BANNER_H
        alpha = 0.56 + 0.30 * t
        c.setFillColor(DARK)
        c.setFillAlpha(alpha)
        c.rect(0, BANNER_BOTTOM + i, W, 2, stroke=0, fill=1)
    c.setFillAlpha(1)
    c.restoreState()

    txt(c, "ROYAUME DU MAROC · UNIVERSITÉ CADI AYYAD", W / 2, H - 30, 8.2,
        "Helvetica-Bold", WHITE, "center")

    draw_logo_fit(c, IMG["code212"], W / 2, H - 67, width=190)

    txt(c, "AUTORISATION D'ACCÈS", W / 2, H - 111, 27,
        "Helvetica-Bold", WHITE, "center")
    txt(c, "Centre Code 212 et/ou Bibliothèque numérique", W / 2, H - 133, 11.5,
        "Helvetica", WHITE, "center")

    # Green pill badge with a drawn white circle (no ● character).
    badge_w, badge_h = 122.0, 27.0
    badge_x = (W - badge_w) / 2
    badge_y = H - 169
    c.setFillColor(GREEN)
    c.setStrokeColor(GREEN)
    c.roundRect(badge_x, badge_y, badge_w, badge_h, badge_h / 2, stroke=0, fill=1)
    c.setFillColor(WHITE)
    c.circle(badge_x + 16, badge_y + badge_h / 2, 3.3, stroke=0, fill=1)
    txt(c, "AUTORISÉ", badge_x + 27, badge_y + 8.7, 9.8,
        "Helvetica-Bold", WHITE)

    # 4pt plum accent line along the bottom edge of the banner.
    c.setFillColor(PLUM)
    c.rect(0, BANNER_BOTTOM, W, 4, stroke=0, fill=1)

    # ------------------------------------------------------- 2/3. COLUMNS
    content_top = BANNER_BOTTOM - 26
    left_w = 318.0
    gap = 24.0
    right_x = M + left_w + gap
    right_w = CW - left_w - gap

    txt(c, "BÉNÉFICIAIRE", M, content_top - 10, 8.4, "Helvetica-Bold", MUTED)
    txt(c, "Yassine Alaoui", M, content_top - 36, 22, "Helvetica-Bold", INK)
    txt(c, "Université Mohammed V", M, content_top - 54, 10.2, "Helvetica", MUTED)

    rows = [
        ("N° d'autorisation", "AUT-2026-0001 (v1)"),
        ("Référence demande", "ACC-2026-00001"),
        ("Service(s)", "Code 212 + Bibliothèque"),
        ("Délivrée le", "30 octobre 2026"),
    ]
    row_top = content_top - 77
    row_h = 27.0
    label_x = M
    value_x = M + 132
    c.setStrokeColor(BORDER)
    c.setLineWidth(0.6)
    for i, (label, value) in enumerate(rows):
        ry = row_top - i * row_h
        txt(c, label, label_x, ry - 17, 8.8, "Helvetica", MUTED)
        txt(c, value, value_x, ry - 17, 9.4, "Helvetica-Bold", INK)
        c.line(M, ry - 24, M + left_w, ry - 24)

    # QR card
    qr_card_bottom = content_top - 182
    rounded_box(c, right_x, qr_card_bottom, right_w, 182, CARD, BORDER, 10, 0.7)
    qr_size = 112.0
    qr_x = right_x + (right_w - qr_size) / 2
    qr_y = qr_card_bottom + 45
    c.drawImage(str(IMG["qr"]), qr_x, qr_y, width=qr_size, height=qr_size, mask="auto")
    txt(c, "Scanner pour vérifier", right_x + right_w / 2, qr_card_bottom + 25,
        8.6, "Helvetica", MUTED, "center")

    # ------------------------------------------------- 4. VALIDITY CARD
    val_top = qr_card_bottom - 18
    val_h = 92.0
    val_bottom = val_top - val_h
    rounded_box(c, M, val_bottom, CW, val_h, WHITE, BORDER, 10, 0.7)
    txt(c, "PÉRIODE DE VALIDITÉ", M + 18, val_top - 20, 8.4,
        "Helvetica-Bold", MUTED)

    txt(c, "DÉBUT", M + 18, val_bottom + 52, 7.8, "Helvetica-Bold", MUTED)
    txt(c, "31 octobre 2026", M + 18, val_bottom + 29, 13, "Helvetica-Bold", INK)
    txt(c, "FIN", M + CW - 18, val_bottom + 52, 7.8,
        "Helvetica-Bold", MUTED, "right")
    txt(c, "29 janvier 2027", M + CW - 18, val_bottom + 29, 13,
        "Helvetica-Bold", INK, "right")

    line_y = val_bottom + 44
    gap_half = 31.0
    c.setStrokeColor(PLUM)
    c.setLineWidth(1.6)
    c.line(M + 150, line_y, W / 2 - gap_half, line_y)
    c.line(W / 2 + gap_half, line_y, M + CW - 150, line_y)
    from datetime import datetime
    dd = (datetime(2027,1,29)-datetime(2026,10,31)).days
    dm = round(dd/30.44)
    dur = f"{dm} mois" if dm >= 1 else f"{dd} jours"
    txt(c, dur, W / 2, line_y - 3, 8.6, "Helvetica-Bold", PLUM, "center")

    # ------------------------------------------------- 5. VERIFICATION
    ver_y = val_bottom - 24
    txt(c, "VÉRIFICATION", M, ver_y, 8.4, "Helvetica-Bold", MUTED)
    url_size = fitted_size(c, VERIFY_URL, CW, 8.2)
    txt(c, VERIFY_URL, M, ver_y - 16, url_size, "Helvetica", INK)

    # ------------------------------------------------- 6. DEMO NOTICE
    notice_top = ver_y - 32
    notice_h = 58.0
    notice_bottom = notice_top - notice_h
    rounded_box(c, M, notice_bottom, CW, notice_h, ORANGE_BG, ORANGE_BORDER, 10, 0.9)
    txt(c, "DOCUMENT DE DÉMONSTRATION", M + 16, notice_top - 21, 10.2,
        "Helvetica-Bold", ORANGE_INK)
    notice_line = (
        "Signature simulée – ceci n'est pas une autorisation officielle. "
        "(Demo document – simulated signature.)"
    )
    notice_size = fitted_size(c, notice_line, CW - 32, 8.4, min_size=7.0)
    txt(c, notice_line, M + 16, notice_top - 40, notice_size, "Helvetica", ORANGE_INK)

    # ------------------------------------------------- 7. FOOTER
    footer_line_y = notice_bottom - 26
    c.setStrokeColor(BORDER)
    c.setLineWidth(0.7)
    c.line(M, footer_line_y, W - M, footer_line_y)

    draw_logo_fit(c, IMG["uca"], M + 22, footer_line_y - 38, height=52)
    draw_logo_fit(c, IMG["ministry"], W - M - 27, footer_line_y - 38, height=44)

    txt(c, "AUT-2026-0001 · Code 212", W / 2, footer_line_y - 27, 8.2,
        "Helvetica-Bold", MUTED, "center")
    txt(c, "Université Cadi Ayyad – Marrakech", W / 2, footer_line_y - 43, 8.2,
        "Helvetica", MUTED, "center")

    c.showPage()
    c.save()
    print(f"PDF: {OUT_PDF}")
    print(f"QR:  {IMG['qr']}")


if __name__ == "__main__":
    build()
