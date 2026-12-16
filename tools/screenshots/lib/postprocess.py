#!/usr/bin/env python3
"""
Post-processor for Orbeon Forms documentation screenshots.

Modes:
  - standard: Convert PNG to WebP with sharp, crisp settings.
  - dialog:   Implement Orbeon's dialog screenshot specification:
              1. Flood-fill chroma-key pure green (#00ff00) backdrop starting from
                 the outer border (preserving any green inside dialog content).
              2. De-matte anti-aliased border/corner pixels against #00ff00 into
                 clean partial transparency without green halos.
              3. Expand transparent canvas margin and composite a subtle drop shadow
                 behind the dialog silhouette so alpha tapers cleanly to 0.
              4. Encode to WebP preserving full alpha.

Outputs JSON on stdout: {"width": W, "height": H, "path": "..."}
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
from collections import deque
from PIL import Image, ImageFilter


def encode_webp(img: Image.Image, out_path: str, quality: int, lossless: bool) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    cwebp = shutil.which("cwebp")
    if cwebp:
        tmp_png = out_path + ".tmp.png"
        img.save(tmp_png, format="PNG")
        try:
            cmd = [cwebp, "-quiet"]
            if lossless:
                cmd += ["-lossless", "-z", "6"]
            else:
                cmd += ["-q", str(quality), "-m", "6", "-alpha_q", "100"]
            cmd += [tmp_png, "-o", out_path]
            subprocess.run(cmd, check=True)
        finally:
            if os.path.exists(tmp_png):
                os.remove(tmp_png)
    else:
        img.save(out_path, format="WEBP", quality=quality, lossless=lossless, method=6)


def is_green_bg(r: int, g: int, b: int) -> bool:
    """Detect pure or near-pure green backdrop pixels (#00ff00)."""
    return g >= 200 and r <= 60 and b <= 60 and (g - max(r, b)) >= 150


def is_green_spill(r: int, g: int, b: int) -> bool:
    """Detect anti-aliased edge pixels blended with pure green (#00ff00)."""
    return g > max(r, b) + 18 and g >= 80


def process_dialog(img: Image.Image, scale: int) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    # Step 1: Flood-fill from outer border through pure green backdrop pixels
    bg_mask = [[False] * w for _ in range(h)]
    q = deque()

    def try_seed(x: int, y: int) -> None:
        if not bg_mask[y][x]:
            r, g, b, _ = px[x, y]
            if is_green_bg(r, g, b):
                bg_mask[y][x] = True
                q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg_mask[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_green_bg(r, g, b):
                    bg_mask[ny][nx] = True
                    q.append((nx, ny))

    # Clear pure green background pixels
    for y in range(h):
        for x in range(w):
            if bg_mask[y][x]:
                px[x, y] = (0, 0, 0, 0)

    # Step 2: De-matte a 3px-deep fringe adjacent to the keyed background
    # to cleanly handle anti-aliased rounded corners without green halo
    fringe_depth = 3 * max(1, scale)
    visited_fringe = [row[:] for row in bg_mask]
    frontier = []
    for y in range(h):
        for x in range(w):
            if bg_mask[y][x]:
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and not visited_fringe[ny][nx]:
                        visited_fringe[ny][nx] = True
                        frontier.append((nx, ny))

    for _ in range(fringe_depth):
        next_frontier = []
        for x, y in frontier:
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            if is_green_spill(r, g, b):
                # Estimate green background contribution (bg = (0, 255, 0)):
                # Assuming foreground near dialog border is roughly neutral/grayish,
                # excess green = g - max(r, b) estimates (1 - alpha) * 255.
                rb_max = max(r, b)
                bg_frac = min(1.0, max(0.0, (g - rb_max) / 255.0))
                fg_alpha = max(0.0, 1.0 - bg_frac)
                if fg_alpha <= 0.04:
                    px[x, y] = (0, 0, 0, 0)
                else:
                    # Recover unpremultiplied foreground color
                    nr = min(255, max(0, int(round(r / fg_alpha))))
                    nb = min(255, max(0, int(round(b / fg_alpha))))
                    # Clamp green to neutral/border level so zero green tint remains
                    ng = min(255, max(0, int(round((g - 255.0 * bg_frac) / fg_alpha))))
                    ng = min(ng, max(nr, nb) + 4)
                    px[x, y] = (nr, ng, nb, int(round(fg_alpha * 255)))
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and not visited_fringe[ny][nx]:
                        visited_fringe[ny][nx] = True
                        next_frontier.append((nx, ny))
        frontier = next_frontier
        if not frontier:
            break

    # Tightly crop to non-transparent dialog silhouette
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    dw, dh = rgba.size

    # Step 3: Add subtle drop shadow with generous transparent margin so alpha tapers to 0
    s = max(1, scale)
    blur_radius = 6 * s
    offset_y = 2 * s
    pad = blur_radius * 3 + offset_y  # >= 3*sigma guarantees alpha=0 at edge

    canvas_w = dw + pad * 2
    canvas_h = dh + pad * 2

    # Build shadow alpha from dialog alpha channel
    alpha_ch = rgba.getchannel("A")
    shadow_alpha = Image.new("L", (canvas_w, canvas_h), 0)
    shadow_alpha.paste(alpha_ch, (pad, pad + offset_y))
    shadow_alpha = shadow_alpha.filter(ImageFilter.GaussianBlur(radius=blur_radius))
    # Subtle shadow strength (~22% opacity) so dialog stands out cleanly on white
    shadow_alpha = shadow_alpha.point(lambda v: int(round(v * 0.22)))

    shadow_layer = Image.new("RGBA", (canvas_w, canvas_h), (15, 23, 42, 0))
    shadow_layer.putalpha(shadow_alpha)

    # Composite dialog over shadow
    result = Image.alpha_composite(shadow_layer, Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0)))
    fg_layer = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    fg_layer.paste(rgba, (pad, pad))
    result = Image.alpha_composite(result, fg_layer)

    # Trim any completely transparent outer rows/cols while keeping 2px safety margin
    final_bbox = result.getbbox()
    if final_bbox:
        x0 = max(0, final_bbox[0] - 2 * s)
        y0 = max(0, final_bbox[1] - 2 * s)
        x1 = min(canvas_w, final_bbox[2] + 2 * s)
        y1 = min(canvas_h, final_bbox[3] + 2 * s)
        result = result.crop((x0, y0, x1, y1))

    return result


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--mode", choices=["standard", "dialog"], default="standard")
    parser.add_argument("--scale", type=int, default=2)
    parser.add_argument("--quality", type=int, default=90)
    parser.add_argument("--lossless", action="store_true")
    args = parser.parse_args()

    img = Image.open(args.input)
    if args.mode == "dialog":
        img = process_dialog(img, scale=args.scale)
    else:
        img = img.convert("RGBA") if img.mode in ("RGBA", "LA", "P") else img.convert("RGB")

    encode_webp(img, args.output, quality=args.quality, lossless=args.lossless)
    w, h = img.size
    print(json.dumps({"width": w, "height": h, "path": args.output}))


if __name__ == "__main__":
    main()
