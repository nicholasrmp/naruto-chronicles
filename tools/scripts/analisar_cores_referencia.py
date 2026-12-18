import urllib.request, struct, zlib, os

# Download the reference image
url = "https://backblaze.pixellab.ai/file/pixellab-characters/bcd483a0-3dfb-4243-b661-8d6cf9f7ea83/810f8d61-2263-4114-95aa-94fa41fc362c/rotations/east.png?t=1796237269"
# Actually we need the user's uploaded image 4.png from temp
src = "C:/Users/Niczin/AppData/Local/Temp/claude/64ac18a7124fb2f4/e072a597-de6e-4eb9-8aae-741dc81263b6/images/4.png"

def parse_png(path):
    with open(path, "rb") as f:
        data = f.read()
    pos = 8
    idat_data = b""
    width = height = 0
    while pos < len(data):
        length = struct.unpack(">I", data[pos:pos+4])[0]
        ctype = data[pos+4:pos+8]
        cdata = data[pos+8:pos+8+length]
        if ctype == b"IHDR":
            width = struct.unpack(">I", cdata[0:4])[0]
            height = struct.unpack(">I", cdata[4:8])[0]
        elif ctype == b"IDAT":
            idat_data += cdata
        pos += 12 + length
    raw = zlib.decompress(idat_data)
    pixels = []
    stride = width * 4 + 1
    for y in range(height):
        row_start = y * stride + 1
        for x in range(width):
            idx = row_start + x * 4
            r, g, b, a = raw[idx], raw[idx+1], raw[idx+2], raw[idx+3]
            if a > 128:
                pixels.append((r, g, b))
    return width, height, pixels

w, h, pixels = parse_png(src)
print(f"Original: {w}x{h}, opaque pixels: {len(pixels)}")

# Extract dominant colors for palette
from collections import Counter
# Quantize to reduce similar colors
quantized = []
for r, g, b in pixels:
    qr, qg, qb = (r // 16) * 16, (g // 16) * 16, (b // 16) * 16
    quantized.append(f"#{qr:02X}{qg:02X}{qb:02X}")

counts = Counter(quantized)
top_colors = counts.most_common(20)
print("Top 20 colors (quantized):")
for color, count in top_colors:
    pct = count / len(pixels) * 100
    print(f"  {color}: {count} ({pct:.1f}%)")

# Identify orange and blue specifically
orange_pixels = [(r,g,b) for r,g,b in pixels if r > 180 and g > 80 and g < 160 and b < 80]
blue_pixels = [(r,g,b) for r,g,b in pixels if r < 80 and g < 100 and b > 80]
print(f"\nOrange pixels: {len(orange_pixels)}")
print(f"Blue pixels: {len(blue_pixels)}")

if orange_pixels:
    oq = Counter([f"#{(r//16)*16:02X}{(g//16)*16:02X}{(b//16)*16:02X}" for r,g,b in orange_pixels])
    print("Orange shades:", oq.most_common(5))
if blue_pixels:
    bq = Counter([f"#{(r//16)*16:02X}{(g//16)*16:02X}{(b//16)*16:02X}" for r,g,b in blue_pixels])
    print("Blue shades:", bq.most_common(5))