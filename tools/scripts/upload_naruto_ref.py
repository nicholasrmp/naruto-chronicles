"""
Upload da imagem de referência do Naruto clássico para o PixelLab.
A imagem está em: C:\Users\Niczin\AppData\Local\Temp\claude\64ac18a7124fb2f4\e072a597-de6e-4eb9-8aae-741dc81263b6\images\6.png
"""
import subprocess
import json
import sys

# Caminho da imagem de referência
image_path = r"C:\Users\Niczin\AppData\Local\Temp\claude\64ac18a7124fb2f4\e072a597-de6e-4eb9-8aae-741dc81263b6\images\6.png"

# Upload usando curl
curl_cmd = [
    "curl",
    "-X", "POST",
    "https://api.pixellab.ai/v1/upload",
    "-H", "Content-Type: multipart/form-data",
    "-F", f"file=@{image_path}"
]

print(f"Uploading {image_path}...")
result = subprocess.run(curl_cmd, capture_output=True, text=True)

if result.returncode != 0:
    print(f"Error: {result.stderr}")
    sys.exit(1)

print(f"Response: {result.stdout}")