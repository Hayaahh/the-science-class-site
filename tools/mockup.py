#!/usr/bin/env python3
"""Build the single-file mockup: index.html with every CSS and JS file inlined and the
flower photos embedded as data URIs, so the one file works when opened on its own.

    python3 tools/mockup.py   ->  mockup/The Science Class (mockup).html
"""
import base64, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "mockup", "The Science Class (mockup).html")


def rd(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()


html = rd("index.html")

# the flower photos, as data URIs, read by assets/js/flowers.js
fdir = os.path.join(ROOT, "assets", "flowers")
imgs = {}
for name in sorted(os.listdir(fdir)):
    if name.endswith(".webp"):
        with open(os.path.join(fdir, name), "rb") as f:
            imgs[name[:-5]] = "data:image/webp;base64," + base64.b64encode(f.read()).decode()
img_js = "window.TSC_FLOWER_IMG = {" + ",".join(f'"{k}":"{v}"' for k, v in imgs.items()) + "};"


def css(m):
    return "<style>\n" + rd(m.group(1)) + "\n</style>"


def js(m):
    src = m.group(1)
    body = rd(src).replace("</script", "<\\/script")
    pre = f"<script>\n{img_js}\n</script>\n" if src.endswith("flowers.js") else ""
    return pre + "<script>\n" + body + "\n</script>"


html = re.sub(r'<link rel="stylesheet" href="((?:assets|data)/[^"]+)">', css, html)
html = re.sub(r'<script src="((?:assets|data)/[^"]+)"></script>', js, html)
assert 'src="assets/' not in html and 'href="assets/' not in html, "something was not inlined"

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    f.write(html)
print(f"made {os.path.relpath(OUT, ROOT)} ({os.path.getsize(OUT) / 1024 / 1024:.2f} MB, {len(imgs)} photos)")
