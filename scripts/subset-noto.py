#!/usr/bin/env python3
"""Regenerate the self-hosted Noto Sans SC subset after content changes.

Requires: pip install fonttools brotli
Source:   npm pack @fontsource/noto-sans-sc  (extract package/files/noto-sans-sc-chinese-simplified-{400,500,600}-normal.woff2)
Usage:    python3 scripts/subset-noto.py [--src-dir /tmp/noto-pkg/package/files]

Collects every character used in docs/data/*.json, src/** and build.cjs,
subsets the three weights to that charset, and writes fonts/noto/noto-sans-sc-{w}.woff2.
Glyphs added later by new content fall back to system CJK until this script is re-run.
"""
import os
import argparse
from fontTools import subset

R = os.path.join(os.path.dirname(__file__), '..')
ap = argparse.ArgumentParser()
ap.add_argument('--src-dir', default='/tmp/noto-pkg/package/files')
args = ap.parse_args()

chars = set()
for root in (os.path.join(R, 'docs/data'), os.path.join(R, 'src')):
    for dp, _, fns in os.walk(root):
        for fn in fns:
            if fn.endswith(('.json', '.html')):
                with open(os.path.join(dp, fn), encoding='utf-8') as f:
                    chars.update(f.read())
with open(os.path.join(R, 'build.cjs'), encoding='utf-8') as f:
    chars.update(f.read())
text = ''.join(sorted(chars))
print('charset size:', len(chars))

out = os.path.join(R, 'docs', 'public', 'fonts', 'noto')
os.makedirs(out, exist_ok=True)
for w in (400, 500, 600):
    src = os.path.join(args.src_dir, f'noto-sans-sc-chinese-simplified-{w}-normal.woff2')
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.no_hinting = True
    opts.layout_features = ['kern', 'liga', 'locl', 'ccmp', 'mark', 'mkmk']
    font = subset.load_font(src, opts)
    s = subset.Subsetter(options=opts)
    s.populate(text=text)
    s.subset(font)
    dst = os.path.join(out, f'noto-sans-sc-{w}.woff2')
    subset.save_font(font, dst, opts)
    font.close()
    print(w, '->', dst, os.path.getsize(dst), 'bytes')
