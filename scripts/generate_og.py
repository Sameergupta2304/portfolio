"""Generate the Open Graph share image used by the portfolio.

Run from the repository root:
    .\\.venv\\Scripts\\python.exe scripts\\generate_og.py

Uses Georgia (present on Windows) so no extra font dependency is needed.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 1200, 630
IVORY = "#F7F5EF"
CHAMPAGNE = "#E9E4D9"
SAND = "#F0EDE5"
TAUPE = "#C4B69C"
GOLD = "#9C896A"
INK = "#292820"
MUTED = "#777368"

FONT_DIR = Path("C:/Windows/Fonts")
OUTPUT = Path(__file__).resolve().parent.parent / "public" / "og-cover.png"


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONT_DIR / name), size)


def spaced_text(draw, xy, text, typeface, fill, spacing=6):
    x, y = xy
    for character in text:
        draw.text((x, y), character, font=typeface, fill=fill)
        x += draw.textlength(character, font=typeface) + spacing
    return x


def main() -> None:
    image = Image.new("RGB", (WIDTH, HEIGHT), IVORY)
    draw = ImageDraw.Draw(image)

    # Soft layered washes.
    draw.ellipse((760, -260, 1500, 520), fill=SAND)
    draw.ellipse((900, -160, 1420, 360), fill=CHAMPAGNE)
    draw.ellipse((-260, 320, 420, 940), fill=SAND)
    draw.ellipse((-160, 430, 260, 830), fill=CHAMPAGNE)

    # Fine rings.
    for box in ((820, 40, 1440, 660), (890, 110, 1370, 590), (960, 180, 1300, 520)):
        draw.ellipse(box, outline="#FFFFFF", width=1)
    draw.ellipse((1010, 230, 1250, 470), outline=TAUPE, width=1)

    # Hairline frame.
    draw.rectangle((44, 44, WIDTH - 45, HEIGHT - 45), outline="#E5E0D5", width=1)

    # Monogram.
    draw.ellipse((88, 88, 148, 148), fill="#FFFFFF", outline="#E5E0D5")
    monogram = font("georgia.ttf", 22)
    sg = "SG"
    sg_width = draw.textlength(sg, font=monogram)
    draw.text((118 - sg_width / 2, 103), sg, font=monogram, fill=INK)

    spaced_text(draw, (178, 112), "SAMEER GUPTA", font("georgia.ttf", 14), MUTED, 4)

    # Headline.
    headline = font("georgia.ttf", 86)
    draw.text((88, 218), "Sameer", font=headline, fill=INK)
    draw.text((88, 308), "Gupta.", font=headline, fill=INK)

    draw.line((92, 428, 188, 428), fill=GOLD, width=2)

    tagline = font("georgiai.ttf", 27)
    draw.text((88, 452), "Developer. Builder. Creative Thinker.", font=tagline, fill=GOLD)

    body = font("georgia.ttf", 17)
    draw.text(
        (88, 508),
        "Building thoughtful digital experiences where engineering meets creativity.",
        font=body,
        fill=MUTED,
    )

    footer = font("georgia.ttf", 12)
    spaced_text(draw, (88, 556), "PORTFOLIO", footer, MUTED, 4)
    right = "REACT  /  DJANGO  /  AI & DS"
    draw.text(
        (WIDTH - 88 - draw.textlength(right, font=footer), 556),
        right,
        font=footer,
        fill=MUTED,
    )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUTPUT, optimize=True)
    print(f"Wrote {OUTPUT}")


if __name__ == "__main__":
    main()
