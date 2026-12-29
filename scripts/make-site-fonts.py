#!/usr/bin/env python3
"""사이트에 실제로 쓰인 글자만 담은 글꼴 만들기 (Pretendard · 노토산스).

왜: 통글꼴은 한 파일이 2~10MB, 글자 묶음판(dynamic subset)도 한 페이지에 13~19개 · 330~500KB 를 받았다.
    우리 사이트가 쓰는 글자(한글 800여 자)만 담으면 두 파일 · 110KB 안팎이고, 모양은 똑같다.

언제: 새 글자가 많이 늘었을 때. 다시 만들지 않아도 화면은 멀쩡하다 — 담기지 않은 글자는
      public/fonts/pretendard-1.3.9 의 묶음판이 대신 그린다(그만큼 더 받을 뿐). e2e 의 seo 테스트가 빠진 글자가 많아지면 알려 준다.

방법:
    npx vite build                          # 1) 지금 글로 dist 를 만든다
    pip install fonttools brotli            # 2) 처음 한 번
    python3 scripts/make-site-fonts.py      # 3) 아래 세 가지를 새로 쓴다
      public/fonts/site/*.woff2 · src/site-fonts.css · src/data/siteFonts.json
"""
import collections, glob, hashlib, html, io, json, os, re, urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST, OUT = f'{ROOT}/dist', f'{ROOT}/public/fonts/site'
CACHE = f'{ROOT}/node_modules/.cache/fonts'
NOTO_URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf'
FONTS = {
    # 이름: (CSS 이름, 원본, CSS 에 적는 굵기 범위) — Pretendard 의 범위는 묶음판과 같아야 새 파일이 이긴다
    'pretendard': ('Pretendard Variable', f'{ROOT}/e2e/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2', '45 920'),
    'noto': ('Noto Sans KR', f'{CACHE}/NotoSansKR.ttf', '100 900'),
}
MANY = 10  # 이만큼의 페이지에 나오는 글자는 첫 파일(a)에 — 미리 받게 한다


def words(path):
    s = re.sub(r'<(script|style)[\s\S]*?</\1>', ' ', open(path, encoding='utf-8').read())
    return set(html.unescape(re.sub(r'<[^>]+>', ' ', s)))


def hangul(s):
    return {c for c in s if '\uac00' <= c <= '\ud7a3'}


def ranges(chars):
    """U+AC00-AC01, … 모양으로 줄여 쓴다"""
    out = []
    for n in sorted(map(ord, chars)):
        if out and out[-1][1] == n - 1:
            out[-1][1] = n
        else:
            out.append([n, n])
    return ', '.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in out)


def make(src, chars):
    font = TTFont(src)
    have = {c for c in chars if ord(c) in font.getBestCmap()}
    o = subset.Options()
    o.layout_features = [*o.layout_features, 'tnum']  # 숫자 폭 맞추기(tabular-nums)
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]  # 저작권 · 라이선스 글은 남긴다
    s = subset.Subsetter(o)
    s.populate(unicodes=map(ord, have))
    s.subset(font)
    font = instancer.instantiateVariableFont(font, {'wght': (400, 900)})  # 사이트는 400~900 만 쓴다
    font.flavor = 'woff2'
    buf = io.BytesIO()
    font.save(buf)
    return have, buf.getvalue()


pages = [words(p) for p in glob.glob(f'{DIST}/**/index.html', recursive=True)]
assert len(pages) > 40, '먼저 npx vite build 로 dist 를 만들어 주세요'
seen = collections.Counter(c for p in pages for c in p)
# 창 · 메뉴 · 진단 질문처럼 눌러야 나오는 글은 코드 안에 있다
code = hangul(''.join(open(p, encoding='utf-8').read() for p in glob.glob(f'{DIST}/assets/*.js')))
signs = {c for c in seen if 0x20 <= ord(c) <= 0xFFFF and not hangul(c)} | {chr(n) for n in range(0x20, 0x7F)} | set('·…–—‘’“”※×→←↑↓①②③④⑤⑥⑦⑧⑨✓✕')
first = hangul(c for c, n in seen.items() if n >= MANY) | signs
rest = (hangul(seen) | code) - first

if not os.path.exists(FONTS['noto'][1]):
    os.makedirs(CACHE, exist_ok=True)
    urllib.request.urlretrieve(NOTO_URL, FONTS['noto'][1])
os.makedirs(OUT, exist_ok=True)
for old in glob.glob(f'{OUT}/*.woff2'):
    os.remove(old)

css = ['/* scripts/make-site-fonts.py 가 만든 파일 — 손으로 고치지 않는다.',
       '   사이트에 쓰인 글자만 담은 글꼴. 같은 이름의 묶음판(index.html)보다 뒤에 와서 먼저 쓰이고, 여기 없는 글자만 묶음판이 그린다. */']
files = {}
for name, (family, src, weight) in FONTS.items():
    for part, chars in (('a', first), ('b', rest)):
        have, data = make(src, chars)
        file = f'{name}-{part}.{hashlib.sha256(data).hexdigest()[:8]}.woff2'
        open(f'{OUT}/{file}', 'wb').write(data)
        files[f'{name}-{part}'] = f'/fonts/site/{file}'
        css.append(f"@font-face {{\n  font-family: '{family}';\n  font-style: normal;\n  font-display: swap;\n  font-weight: {weight};\n  src: url(/fonts/site/{file}) format('woff2');\n  unicode-range: {ranges(have)};\n}}")
        print(f'{file}  글자 {len(have)}  {len(data) // 1024}KB')
open(f'{ROOT}/src/site-fonts.css', 'w', encoding='utf-8').write('\n'.join(css) + '\n')
json.dump({'files': files, 'hangul': ''.join(sorted(hangul(first | rest)))}, open(f'{ROOT}/src/data/siteFonts.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
