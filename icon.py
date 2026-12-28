# Draws the launcher icon: vector adaptive icon (Android 8+) and sharp PNGs for older phones.
# Usage: python3 -I icon.py      (needs fontTools, Pillow, playwright)
import os, io
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image
from playwright.sync_api import sync_playwright

font = TTFont('assets/f.ttf')
glyphs = font.getGlyphSet()
name = font.getBestCmap()[ord('ক')]
bp = BoundsPen(glyphs)
glyphs[name].draw(bp)
x0, y0, x1, y1 = bp.bounds

# 108 x 108 canvas; launchers show roughly the middle 72 x 72
H = 24.0
s = H / (y1 - y0)
cx, cy = 54.0, 51.2
pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
glyphs[name].draw(TransformPen(pen, (s, 0, 0, -s, cx - s * (x0 + x1) / 2, cy + s * (y0 + y1) / 2)))
KA = pen.getCommands()

BUBBLE = ('M35,32.5 H73 C76.3,32.5 79,35.2 79,38.5 V64 C79,67.3 76.3,70 73,70 H48 '
          'L37.4,79.2 C36.2,80.2 34.6,79.4 34.6,77.9 V70 C31.6,69.8 29,67.2 29,64 V38.5 C29,35.2 31.7,32.5 35,32.5 Z')
SHADOW = 'translate(0,1.8)'
BG, BG2, YELLOW, NAVY = '#2F46D8', '#4A66F5', '#FFC531', '#151F5C'

def vector(body):
    return ('<?xml version="1.0" encoding="utf-8"?>\n'
            '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" '
            'android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n' + body + '</vector>\n')

def path(d, fill, extra=''):
    return f'  <path android:fillColor="{fill}" android:pathData="{d}"{extra}/>\n'

os.makedirs('res/drawable', exist_ok=True)
os.makedirs('res/mipmap-anydpi-v26', exist_ok=True)
# background: blue with two soft water rings
rings = ''.join(f'  <path android:strokeColor="#22FFFFFF" android:strokeWidth="{w}" android:fillColor="#00000000" '
                f'android:pathData="M{54 - r},54 a{r},{r} 0 1,0 {2 * r},0 a{r},{r} 0 1,0 {-2 * r},0"/>\n'
                for r, w in ((34, 1.4), (44, 1.0)))
open('res/drawable/ic_bg.xml', 'w').write(vector(path('M0,0h108v108h-108z', BG) + rings))
open('res/drawable/ic_fg.xml', 'w', encoding='utf-8').write(vector(
    f'  <group android:translateY="1.8">\n  {path(BUBBLE, "#33000A3C")}  </group>\n'
    + path(BUBBLE, YELLOW)
    + path(KA, NAVY, f' android:strokeColor="{NAVY}" android:strokeWidth="2.1" android:strokeLineJoin="round"')))
open('res/mipmap-anydpi-v26/ic.xml', 'w').write(
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
    '  <background android:drawable="@drawable/ic_bg"/>\n'
    '  <foreground android:drawable="@drawable/ic_fg"/>\n'
    '</adaptive-icon>\n')

# PNG fallbacks: render once at 1152 px, then downscale
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="1152" viewBox="18 18 72 72">'
       f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{BG2}"/>'
       f'<stop offset="1" stop-color="{BG}"/></linearGradient></defs>'
       f'<rect x="19" y="19" width="70" height="70" rx="16" fill="url(#g)"/>'
       f'<path d="{BUBBLE}" transform="{SHADOW}" fill="#000A3C" opacity=".22"/><path d="{BUBBLE}" fill="{YELLOW}"/>'
       f'<path d="{KA}" fill="{NAVY}" stroke="{NAVY}" stroke-width="2.1" stroke-linejoin="round"/></svg>')
with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={'width': 1152, 'height': 1152})
    g.set_content('<body style="margin:0">' + svg)
    big = Image.open(io.BytesIO(g.screenshot(omit_background=True)))
    b.close()
for d, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    os.makedirs(f'res/mipmap-{d}', exist_ok=True)
    big.resize((px, px), Image.LANCZOS).save(f'res/mipmap-{d}/ic.png')
big.resize((512, 512), Image.LANCZOS).save('../icon-512.png')

# preview as an adaptive-icon launcher would show it (squircle mask)
prev = (svg.replace('<rect x="19" y="19" width="70" height="70" rx="16" fill="url(#g)"/>',
                    f'<rect x="0" y="0" width="108" height="108" fill="{BG}"/>'
                    '<circle cx="54" cy="54" r="34" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1.4"/>'
                    '<circle cx="54" cy="54" r="44" fill="none" stroke="#fff" stroke-opacity=".13"/>'))
with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={'width': 1152, 'height': 1152})
    g.set_content('<body style="margin:0"><div style="width:1152px;height:1152px;border-radius:36%;overflow:hidden">' + prev)
    Image.open(io.BytesIO(g.screenshot(omit_background=True))).resize((384, 384), Image.LANCZOS).save('../icon-preview.png')
    b.close()
