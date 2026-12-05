#!/usr/bin/env python3
"""Tiny PNG writer for the PWA icons. No third-party packages."""

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int, painter) -> None:
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(painter(x, y, size))
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(4))


def icon(x, y, size):
    sage = (109, 143, 114, 255)
    cream = (244, 239, 230, 255)
    clay = (224, 122, 95, 255)
    ink = (44, 51, 48, 255)
    leaf = (80, 122, 86, 255)
    gold = (240, 193, 74, 255)
    u = x / (size - 1)
    v = y / (size - 1)
    # Rounded square mask.
    inset = 0.08
    dx = abs(u - 0.5) * 2
    dy = abs(v - 0.5) * 2
    corner = max(dx - 0.72, 0) ** 2 + max(dy - 0.72, 0) ** 2
    if corner > 0.08:
        return (0, 0, 0, 0)
    # Gate posts and arch.
    col = sage
    if 0.18 < u < 0.30 and v > 0.28:
        col = cream
    elif 0.70 < u < 0.82 and v > 0.28:
        col = cream
    arch = (u - 0.5) ** 2 * 3.2 + (v - 0.62) ** 2 * 2.4
    if 0.32 < u < 0.68 and 0.34 < v < 0.78 and arch > 0.18:
        col = cream
    # Flower in the gateway.
    cx, cy = 0.5, 0.58
    if (u - cx) ** 2 + (v - cy) ** 2 < 0.004:
        col = gold
    for i in range(6):
        ang = i / 6 * 6.28318
        px = cx + 0.045 * __import__("math").cos(ang)
        py = cy + 0.055 * __import__("math").sin(ang)
        if (u - px) ** 2 * 1.2 + (v - py) ** 2 < 0.0016:
            col = clay
    # Little leaf.
    if (u - 0.5) ** 2 * 8 + (v - 0.72) ** 2 * 40 < 0.01 and v > 0.68:
        col = leaf
    # Ground.
    if v > 0.84:
        col = ink if (int(u * 40) + int(v * 40)) % 7 == 0 else (90, 122, 96, 255)
    return col


for size, name in (
    (32, "favicon-32.png"),
    (180, "apple-touch-icon.png"),
    (192, "icon-192.png"),
    (512, "icon-512.png"),
):
    write_png(OUT / name, size, icon)
    print("wrote", name)
