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

navy_pixels = [(x,y,r,g,b) for x,y,r,g,b,a in pixels if a > 200 and r < 50 and g < 70 and b > 80]
print(f"Navy blue pixels found: {len(navy_pixels)}")

if navy_pixels:
    xs = [p[0] for p in navy_pixels]
    ys = [p[1] for p in navy_pixels]
    print(f"Navy blue bounding box: x={min(xs)}-{max(xs)}, y={min(ys)}-{max(ys)}")
    head_threshold = int(h * 0.35)
    sleeve_pixels = [(x,y,r,g,b) for x,y,r,g,b in navy_pixels if y > head_threshold]
    headband_pixels = [(x,y,r,g,b) for x,y,r,g,b in navy_pixels if y <= head_threshold]
    print(f"Headband area navy pixels: {len(headband_pixels)}")
    print(f"Sleeve/body area navy pixels: {len(sleeve_pixels)}")
    if sleeve_pixels:
        sxs = [p[0] for p in sleeve_pixels]
        sys_coords = [p[1] for p in sleeve_pixels]
        print(f"SLEEVE bounding box: x={min(sxs)}-{max(sxs)}, y={min(sys_coords)}-{max(sys_coords)}")
        pad = 5
        mx = max(0, min(sxs) - pad)
        my = max(0, min(sys_coords) - pad)
        mw = min(w, max(sxs) + pad + 1) - mx
        mh = min(h, max(sys_coords) + pad + 1) - my
        print(f"INPAINT MASK REGION: x={mx}, y={my}, w={mw}, h={mh}")