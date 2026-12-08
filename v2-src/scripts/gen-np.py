# 나이트 피치(th-np) 테마 생성: 크리스마스 다크 레이아웃 규칙을 그대로 쓰고 색만 네이비 + 톤다운 아쿠아로 바꿔요
import re, colorsys, os
D = os.path.join(os.path.dirname(__file__), '..', 'src', 'styles')
FILES = ['theme-xmas.css', 'eg.css', 'e-layout.css', 'e-screens.css']
COL = re.compile(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\([^)]*\)')
def parse(c):
    if c.startswith('#'):
        h = c[1:]; h = ''.join(x*2 for x in h) if len(h) == 3 else h
        return int(h[0:2],16), int(h[2:4],16), int(h[4:6],16), None
    n = [x.strip() for x in c[c.index('(')+1:-1].split(',')]
    return int(float(n[0])), int(float(n[1])), int(float(n[2])), (n[3] if len(n) > 3 else None)
def fmt(r,g,b,a): return f'rgba({r},{g},{b},{a})' if a is not None else '#%02X%02X%02X' % (r,g,b)
TEAL = {0: (52,38,140), 1: (98,72,230), 2: (124,101,245), 3: (183,170,255)}  # 0.6.105 아쿠아 → 바이올렛
def remap(c):
    r,g,b,a = parse(c); h,l,s = colorsys.rgb_to_hls(r/255,g/255,b/255)
    if s < .12 or (r == g == b): return c
    if l > .85: return fmt(242,245,250,a)                      # 밝은 크림 글씨 → 흰 글씨                      # 흰·검·회색 그대로
    if l < .16:                                                 # 어두운 바탕 → 네이비
        R,G,B = (10,15,28) if l < .09 else (14,21,36) if l < .13 else (18,26,43)
        return fmt(R,G,B,a)
    k = 3 if l > .7 else 2 if l > .45 else 1 if l > .25 else 0  # 빨강·초록·금색 포인트 → 아쿠아
    return fmt(*TEAL[k], a)
def split_sel(sel):
    out, d, cur = [], 0, ''
    for ch in sel:
        if ch == '(': d += 1
        elif ch == ')': d -= 1
        if ch == ',' and d == 0: out.append(cur.strip()); cur = ''
        else: cur += ch
    return out + [cur.strip()]
def blocks(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S); i = 0; out = []
    while i < len(css):
        j = css.find('{', i)
        if j < 0: break
        sel = css[i:j].strip()
        if sel.startswith('@media') or sel.startswith('@supports'):
            d, k = 1, j+1
            while d:
                d += {'{':1,'}':-1}.get(css[k],0); k += 1
            out.append((sel, blocks(css[j+1:k-1]))); i = k; continue
        k = css.find('}', j); out.append((sel, css[j+1:k])); i = k+1
    return out
def emit(bl):
    o = []
    for sel, body in bl:
        if isinstance(body, list):
            inner = emit(body)
            if inner: o.append(sel + '{' + ''.join(inner) + '}')
            continue
        if sel.startswith('@'): continue
        parts = split_sel(sel)
        keep = [p for p in parts if re.search(r'html\.th-xmas(?![-\w])', p) and ':is(.th-e,.th-xmas)' not in p]
        if not keep: continue
        decls = [d for d in body.split(';') if COL.search(d)]
        if not decls: continue
        sel2 = ','.join(re.sub(r'html\.th-xmas(?![-\w])', 'html.th-xmas.th-np', p) for p in keep)
        o.append(sel2 + '{' + ';'.join(COL.sub(lambda m: remap(m.group(0)), d.strip()) for d in decls) + '}')
    return o
def green(c):
    r,g,b,a = parse(c); h,l,s = colorsys.rgb_to_hls(r/255,g/255,b/255); return s >= .25 and 55/360 <= h <= 170/360
def emit_base(bl):
    # base.css(공통 다크 규칙)의 라임·초록 포인트 → 아쿠아 (다른 색은 그대로)
    o = []
    for sel, body in bl:
        if isinstance(body, list):
            inner = emit_base(body)
            if inner: o.append(sel + '{' + ''.join(inner) + '}')
            continue
        if sel.startswith('@') or ':root' in sel or 'html.' in sel or not sel: continue
        decls = [d for d in body.split(';') if any(green(m.group(0)) for m in COL.finditer(d))]
        if not decls: continue
        sel2 = ','.join('html.th-xmas.th-np ' + p for p in split_sel(sel))
        o.append(sel2 + '{' + ';'.join(COL.sub(lambda m: remap(m.group(0)) if green(m.group(0)) else m.group(0), d.strip()) for d in decls) + '}')
    return o
res = ['/* 자동 생성: scripts/gen-np.py — 직접 고치지 말고 theme-np.css에 덧붙여요 */']
res += emit_base(blocks(open(os.path.join(D, 'base.css')).read()))
for f in FILES: res += emit(blocks(open(os.path.join(D, f)).read()))
open(os.path.join(D, 'theme-np.gen.css'), 'w').write('\n'.join(res) + '\n')
print(len(res), 'rules')
