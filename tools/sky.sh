#!/bin/bash
set -euo pipefail
mkdir -p work
g++ -std=c++17 -O3 tools/skybake.cpp -o work/skybake
work/skybake | python3 -c 'from PIL import Image;import sys,base64,io; im=Image.frombytes("RGB",(4096,768),sys.stdin.buffer.read());b=io.BytesIO();im.save(b,format="WEBP",quality=94,method=6);open("src/sky-data.js","w").write("export default \"data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()+"\";\n")'
