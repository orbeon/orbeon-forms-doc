#!/usr/bin/env python3
"""
Deterministic Pillow + cwebp compositor for the Orbeon Forms documentation
homepage Trio hero image:
  - Back layer:   Form Builder (Light mode)
  - Middle layer: Form Runner Detail (Dark mode)
  - Front layer:  Form Runner Mobile (Light mode, sleek device bezel)

Outputs JSON on stdout: {"width": W, "height": H, "path": "..."}
"""

import argparse
import json
import os
import shutil
import subprocess
from PIL import Image, ImageDraw, ImageFilter


def make_rounded_mask(size: tuple[int, int], radius: int, ss: int = 4) -> Image.Image:
    """Supersampled anti-aliased rounded-rectangle alpha mask."""
    w, h = size
    big = Image.new("L", (w * ss, h * ss), 0)
    draw = ImageDraw.Draw(big)
    draw.rounded_rectangle((0, 0, w * ss - 1, h * ss - 1), radius=radius * ss, fill=255)
    return big.resize((w, h), Image.Resampling.LANCZOS)


def frame_window(
    img: Image.Image,
    target_w: int,
    radius: int,
    border_rgba: tuple[int, int, int, int],
    border_px: int = 2,
) -> Image.Image:
    """Resize screenshot smoothly, apply anti-aliased rounded corners and hairline border."""
    aspect = img.height / img.width
    target_h = int(round(target_w * aspect))
    resized = img.convert("RGBA").resize((target_w, target_h), Image.Resampling.LANCZOS)

    mask = make_rounded_mask((target_w, target_h), radius)
    framed = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    framed.paste(resized, (0, 0), mask)

    # Draw crisp anti-aliased border using 2x supersampling
    ss = 2
    border_layer = Image.new("RGBA", (target_w * ss, target_h * ss), (0, 0, 0, 0))
    draw = ImageDraw.Draw(border_layer)
    draw.rounded_rectangle(
        (border_px, border_px, target_w * ss - border_px - 1, target_h * ss - border_px - 1),
        radius=radius * ss,
        outline=border_rgba,
        width=border_px * ss,
    )
    border_layer = border_layer.resize((target_w, target_h), Image.Resampling.LANCZOS)
    return Image.alpha_composite(framed, border_layer)


def frame_phone(img: Image.Image, target_w: int) -> Image.Image:
    """Wrap mobile screenshot in a clean, minimal modern phone bezel."""
    bezel = 16
    screen_w = target_w - bezel * 2
    aspect = img.height / img.width
    screen_h = int(round(screen_w * aspect))
    outer_w = target_w
    outer_h = screen_h + bezel * 2

    outer_radius = 48
    inner_radius = 34

    # Outer dark slate-indigo shell
    shell = Image.new("RGBA", (outer_w, outer_h), (0, 0, 0, 0))
    outer_mask = make_rounded_mask((outer_w, outer_h), outer_radius)
    shell_fill = Image.new("RGBA", (outer_w, outer_h), (24, 28, 42, 255))
    shell.paste(shell_fill, (0, 0), outer_mask)

    # Subtle outer metallic highlight rim
    ss = 2
    rim = Image.new("RGBA", (outer_w * ss, outer_h * ss), (0, 0, 0, 0))
    draw = ImageDraw.Draw(rim)
    draw.rounded_rectangle(
        (2, 2, outer_w * ss - 3, outer_h * ss - 3),
        radius=outer_radius * ss,
        outline=(255, 255, 255, 45),
        width=3,
    )
    rim = rim.resize((outer_w, outer_h), Image.Resampling.LANCZOS)
    shell = Image.alpha_composite(shell, rim)

    # Screen content with rounded inner mask
    screen_img = img.convert("RGBA").resize((screen_w, screen_h), Image.Resampling.LANCZOS)
    inner_mask = make_rounded_mask((screen_w, screen_h), inner_radius)
    screen_layer = Image.new("RGBA", (outer_w, outer_h), (0, 0, 0, 0))
    screen_layer.paste(screen_img, (bezel, bezel), inner_mask)

    return Image.alpha_composite(shell, screen_layer)


def paste_with_shadow(
    canvas: Image.Image,
    layer: Image.Image,
    pos: tuple[int, int],
    *,
    blur: int = 28,
    offset_y: int = 14,
    opacity: float = 0.24,
) -> Image.Image:
    """Composite a layer onto canvas with a dual-stage realistic drop shadow."""
    cw, ch = canvas.size
    x, y = pos
    alpha = layer.getchannel("A")

    # Broad soft ambient shadow
    amb_alpha = Image.new("L", (cw, ch), 0)
    amb_alpha.paste(alpha, (x, y + offset_y))
    amb_alpha = amb_alpha.filter(ImageFilter.GaussianBlur(radius=blur))
    amb_alpha = amb_alpha.point(lambda v: int(round(v * opacity)))
    amb_layer = Image.new("RGBA", (cw, ch), (15, 23, 42, 0))
    amb_layer.putalpha(amb_alpha)

    # Tighter contact shadow for crisp separation
    tight_alpha = Image.new("L", (cw, ch), 0)
    tight_alpha.paste(alpha, (x, y + max(2, offset_y // 3)))
    tight_alpha = tight_alpha.filter(ImageFilter.GaussianBlur(radius=max(4, blur // 3)))
    tight_alpha = tight_alpha.point(lambda v: int(round(v * (opacity * 0.55))))
    tight_layer = Image.new("RGBA", (cw, ch), (15, 23, 42, 0))
    tight_layer.putalpha(tight_alpha)

    out = Image.alpha_composite(canvas, amb_layer)
    out = Image.alpha_composite(out, tight_layer)

    fg = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    fg.paste(layer, (x, y))
    return Image.alpha_composite(out, fg)


def encode_webp(img: Image.Image, out_path: str, quality: int = 92) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    cwebp = shutil.which("cwebp")
    if cwebp:
        tmp_png = out_path + ".tmp.png"
        img.save(tmp_png, format="PNG")
        try:
            subprocess.run(
                [cwebp, "-quiet", "-q", str(quality), "-m", "6", "-alpha_q", "100", tmp_png, "-o", out_path],
                check=True,
            )
        finally:
            if os.path.exists(tmp_png):
                os.remove(tmp_png)
    else:
        img.save(out_path, format="WEBP", quality=quality, method=6)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--back", required=True, help="Form Builder (Light) PNG")
    parser.add_argument("--mid", required=True, help="Form Runner Detail (Dark) PNG")
    parser.add_argument("--front", required=True, help="Form Runner Mobile (Light) PNG")
    parser.add_argument("--output", required=True, help="Output WebP path")
    parser.add_argument("--quality", type=int, default=92)
    args = parser.parse_args()

    back_raw = Image.open(args.back)
    mid_raw = Image.open(args.mid)
    front_raw = Image.open(args.front)

    # Target 2x Retina composition (~2060px wide)
    back_layer = frame_window(back_raw, target_w=1560, radius=20, border_rgba=(15, 23, 42, 34), border_px=2)
    mid_layer = frame_window(mid_raw, target_w=1140, radius=20, border_rgba=(255, 255, 255, 38), border_px=2)
    front_layer = frame_phone(front_raw, target_w=420)

    # Generous working canvas to prevent any shadow clipping
    pad = 96
    back_pos = (pad, pad)
    mid_pos = (pad + 370, pad + 350)
    front_pos = (pad + 1495, pad + 310)

    max_x = max(
        back_pos[0] + back_layer.width,
        mid_pos[0] + mid_layer.width,
        front_pos[0] + front_layer.width,
    ) + pad
    max_y = max(
        back_pos[1] + back_layer.height,
        mid_pos[1] + mid_layer.height,
        front_pos[1] + front_layer.height,
    ) + pad

    canvas = Image.new("RGBA", (max_x, max_y), (0, 0, 0, 0))
    canvas = paste_with_shadow(canvas, back_layer, back_pos, blur=24, offset_y=12, opacity=0.18)
    canvas = paste_with_shadow(canvas, mid_layer, mid_pos, blur=32, offset_y=16, opacity=0.30)
    canvas = paste_with_shadow(canvas, front_layer, front_pos, blur=34, offset_y=18, opacity=0.32)

    bbox = canvas.getbbox()
    if bbox:
        x0 = max(0, bbox[0] - 6)
        y0 = max(0, bbox[1] - 6)
        x1 = min(canvas.width, bbox[2] + 6)
        y1 = min(canvas.height, bbox[3] + 6)
        canvas = canvas.crop((x0, y0, x1, y1))

    encode_webp(canvas, args.output, quality=args.quality)
    w, h = canvas.size
    print(json.dumps({"width": w, "height": h, "path": args.output}))


if __name__ == "__main__":
    main()
