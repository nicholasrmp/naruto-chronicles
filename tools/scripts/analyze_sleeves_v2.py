import urllib.request, struct, zlib

url = "https://backblaze.pixellab.ai/file/pixellab-characters/bcd483a0-3dfb-4243-b661-8d6cf9f7ea83/32e8ad43-db47-4b9d-bebc-f88cd6fe7d1a/rotations/east.png?t=1796235836"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
data = urllib.request.urlopen(req).read()

def parse_png(data):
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
            pixels.append((x, y, r, g, b, a))
    return width, height, pixels

w, h, pixels = parse_png(data)
print(f"Image size: {w}x{h}")

# Broader blue detection: any pixel where blue channel dominates
# and it's not skin (skin has R > G > B typically)
blue_pixels = []
for x, y, r, g, b, a in pixels:
    if a < 200:
        continue
    # Blue-dominant: B is highest channel and significantly above R
    if b > r + 20 and b > 60:
        blue_pixels.append((x, y, r, g, b))

print(f"Blue-dominant pixels found: {len(blue_pixels)}")

if blue_pixels:
    xs = [p[0] for p in blue_pixels]
    ys = [p[1] for p in blue_pixels]
    print(f"All blue bounding box: x={min(xs)}-{max(xs)}, y={min(ys)}-{max(ys)}")

    # Separate headband (top ~30%) from body/sleeves
    head_threshold = int(h * 0.30)
    sleeve_blue = [(x,y,r,g,b) for x,y,r,g,b in blue_pixels if y > head_threshold]
    headband_blue = [(x,y,r,g,b) for x,y,r,g,b in blue_pixels if y <= head_threshold]

    print(f"Headband area blue pixels: {len(headband_blue)}")
    print(f"Sleeve/body area blue pixels: {len(sleeve_blue)}")

    if sleeve_blue:
        sxs = [p[0] for p in sleeve_blue]
        sys_c = [p[1] for p in sleeve_blue]
        print(f"SLEEVE BLUE bounding box: x={min(sxs)}-{max(sxs)}, y={min(sys_c)}-{max(sys_c)}")

        # Sample some colors
        sample = sleeve_blue[:20]
        print("Sample sleeve blue RGB values:")
        for x,y,r,g,b in sample:
            print(f"  ({x},{y}): R={r} G={g} B={b}")

        pad = 8
        mx = max(0, min(sxs) - pad)
        my = max(0, min(sys_c) - pad)
        mw = min(w, max(sxs) + pad + 1) - mx
        mh = min(h, max(sys_c) + pad + 1) - my
        print(f"INPAINT MASK REGION: x={mx}, y={my}, w={mw}, h={mh}")
    else:
        print("No blue pixels found below head threshold!")
        # Try even broader: just check if B > R at all
        broad_blue = [(x,y,r,g,b) for x,y,r,g,b,a in pixels if a > 200 and b > r]
        print(f"Ultra-broad blue (B>R): {len(broad_blue)} pixels")
        if broad_blue:
            bxs = [p[0] for p in broad_blue]
            bys = [p[1] for p in broad_blue]
            print(f"Ultra-broad box: x={min(bxs)}-{max(bxs)}, y={min(bys)}-{max(bys)}")
            body_broad = [(x,y,r,g,b) for x,y,r,g,b in broad_blue if y > head_threshold]
            if body_broad:
                bsxs = [p[0] for p in body_broad]
                bsyc = [p[1] for p in body_broad]
                print(f"Body ultra-broad blue: x={min(bsxs)}-{max(bsxs)}, y={min(bsyc)}-{max(bsyc)}")
                print("Sample body blue RGB:")
                for x,y,r,g,b in body_broad[:20]:
                    print(f"  ({x},{y}): R={r} G={g} B={b}")