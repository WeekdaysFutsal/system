# 나이트 피치(th-np) 색 규칙을 모아 화이트(th-nw) · 크리스마스(th-nx) 테마 색으로 바꿔 생성
# 사용: python3 scripts/gen-variants.py  → src/styles/theme-nw.gen.css, theme-nx.gen.css
import re, colorsys, os
D = os.path.join(os.path.dirname(__file__), '..', 'src', 'styles')
COL = re.compile(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\([^)]*\)')
def parse(c):
    if c.startswith('#'):
        h = c[1:]; h = ''.join(x*2 for x in h) if len(h) == 3 else h
        return int(h[0:2],16), int(h[2:4],16), int(h[4:6],16), None
    n = [x.strip() for x in c[c.index('(')+1:-1].split(',')]
    return int(float(n[0])), int(float(n[1])), int(float(n[2])), (n[3] if len(n) > 3 else None)
def fmt(r,g,b,a=None): return f'rgba({r},{g},{b},{a})' if a is not None else '#%02X%02X%02X' % (r,g,b)
def hls2(h,l,s,a=None): r,g,b = colorsys.hls_to_rgb(h,l,s); return fmt(round(r*255),round(g*255),round(b*255),a)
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
        if sel.startswith('@'):
            d, k = 1, j+1
            while d:
                d += {'{':1,'}':-1}.get(css[k],0); k += 1
            i = k; continue
        k = css.find('}', j); out.append((sel, css[j+1:k])); i = k+1
    return out
HEAD = re.compile(r'^html((?:\.[\w-]+|:is\([^)]*\)|:not\([^)]*\))*)')
SKIP = ('.mm', 'mmfs', 'dmroot', '.felt', 'board-table', '.e-dm', '#xsnow', 'poster', '.pth')   # 경기모드·드래프트 판·포스터는 그대로
def prune_is(p):
    def f(m):
        items = [x for x in split_sel(m.group(1)) if not any(t in x for t in SKIP)]
        return ':is(' + ','.join(items) + ')' if items else ':is(.__none__)'
    return re.sub(r':is\(((?:[^()]|\([^()]*\))*)\)', f, p)
def conv_part(p, cls, all_np):
    p = prune_is(p)
    if '.__none__' in p or any(t in p for t in SKIP): return None
    m = HEAD.match(p)
    if m:
        c = m.group(1)
        if re.search(r'\.xmas(?![-\w])', c) or ('th-e' in c and 'th-xmas' not in c): return None
        if not all_np and 'th-xmas' not in c and 'th-np' not in c: return None
        return 'html.' + cls + '.th-xmas.th-np' + p[m.end():]
    if not all_np: return None
    return 'html.' + cls + '.th-xmas.th-np ' + p
TEXTP = ('color', 'fill', 'stroke', 'caret-color', '-webkit-text-fill-color', 'text-decoration-color')
def gen(cls, mapc, files_all, files_scoped):
    def emit(bl):
        o = []
        for sel, body in bl:
            if isinstance(body, list):
                inner = emit(body)
                if inner: o.append(sel + '{' + ''.join(inner) + '}')
                continue
            parts = [conv_part(p, cls, emit.all) for p in split_sel(sel)]
            parts = [p for p in parts if p]
            if not parts: continue
            global KW
            lasts = [re.split(r'\s+|>|\+|~', x.strip())[-1] for x in split_sel(sel)]
            satbg = any(('background' in d.split(':')[0]) and any(sat(m.group(0)) for m in COL.finditer(d)) for d in body.split(';') if ':' in d)
            def items(L):
                m = re.search(r':is\(((?:[^()]|\([^()]*\))*)\)', L)
                return split_sel(m.group(1)) if m else [L]
            KW = satbg or all(any(k in it for k in KEEPW) for L in lasts for it in items(L))
            ds = []
            for d in body.split(';'):
                if ':' not in d or not COL.search(d): continue
                prop, val = d.split(':', 1); prop = prop.strip()
                ds.append(prop + ':' + COL.sub(lambda m: mapc(m.group(0), prop, sel), val.strip()))
            if ds: o.append(','.join(parts) + '{' + ';'.join(ds) + '}')
        return o
    res = []
    for f in files_scoped: emit.all = False; res += emit(blocks(open(os.path.join(D, f)).read()))
    for f in files_all: emit.all = True; res += emit(blocks(open(os.path.join(D, f)).read()))
    return res
KEEPW = ('primary', 'cta', '.on', 'champ', 'tchd', 'gc-', 'np-card', '.top', 'metag', '.win', 'hc-go', 'nb-go', 'eg-team', 'rx-tm-hd', 'danger', 'rx-gb', 'dday', 'np-pc', 'seat', 'tcard', 'sv2', 'hostbox', 'att-dot', 'rx-dot', 'eg-tg', '.cur', 'pres-pill', 'rx-pill', 'gc ', '.gc', 'jersey', 'fig', 'bib', 'cc-tag', 'st-', '.ok', 'hc-st', 'nb-c', 'np-warn', 'toast')
def sat(c):
    r,g,b,a = parse(c); h,l,s = colorsys.rgb_to_hls(r/255,g/255,b/255); return s >= .3 and .22 < l < .86 and (a is None or float(a) > .5)
KW = False
def isText(prop): return prop in TEXTP or (prop.startswith('--') and any(k in prop for k in ('ink', 'txt', 'sub', 'mut', 'fg', 'text')))
def mapW(c, prop, sel):
    r,g,b,a = parse(c); h,l,s = colorsys.rgb_to_hls(r/255,g/255,b/255)
    t = isText(prop); kw = (prop in ('--accent-ink', '--eg-navi')) if prop.startswith('--') else KW; shadow = 'shadow' in prop
    if min(r,g,b) >= 225:                                       # 흰색 계열
        if t: return c if kw else (fmt(17,24,39,a) if a is not None else '#111827')
        if a is not None: return c if kw else fmt(15,23,42,round(min(1,float(a)*1.15),3))
        return c
    if max(r,g,b) <= 24:                                        # 검정 계열 (그림자·막)
        if shadow: return fmt(15,23,42,round(float(a)*.3,3)) if a is not None else 'rgba(15,23,42,.12)'
        if t: return c
        return c if a is not None else '#FFFFFF'
    neutral = s < .3 or l < .22 or l > .86
    if neutral:
        if t:
            if kw and l > .8: return c
            v = '#111827' if l > .85 else '#374151' if l > .62 else '#5B6577' if l > .4 else '#4B5563'
            return v if a is None else fmt(*parse(v)[:3], a)
        if shadow: return fmt(15,23,42,.10) if a is None else fmt(15,23,42,round(float(a)*.3,3))
        if 'border' in prop or 'outline' in prop: v = '#DDE3EA'
        elif l < .085: v = '#EEF1F5'
        elif l < .15: v = '#FFFFFF'
        elif l < .22: v = '#F1F4F8'
        elif l < .4: v = '#E3E8EF'
        elif l < .7: v = '#C4CCD8'
        else: v = c if a is None else c
        if v == c: return c
        return v if a is None else fmt(*parse(v)[:3], a)
    if t and l > .5 and not kw: return hls2(h, .34, min(1, s), a)      # 밝은 포인트 글씨 → 진하게
    return c
def mapX(c, prop, sel):
    r,g,b,a = parse(c); h,l,s = colorsys.rgb_to_hls(r/255,g/255,b/255); H = h*360
    if l < .3 and 80 <= H <= 175 and s >= .15:                  # 어두운 초록(예전 크리스마스 바탕) → 밤 네이비
        return hls2(228/360, max(.05, l * .9), .5, a)
    if s >= .25 and (160 <= H <= 200 or 245 <= H <= 262) and .2 < l < .9:   # 포인트(아쿠아 · 0.6.105부터 바이올렛) → 빨강(바탕) · 금색(글씨)
        t = isText(prop)
        if t: return hls2(43/360, .66 if l > .45 else .55, .75, a)
        return hls2(356/360, .44 if l < .6 else .62, .62, a)
    if (s < .5 and l < .3 and 200 <= H <= 240) or (l < .2 and s >= .2 and 200 <= H <= 240):   # 네이비 → 짙은 숲색
        return hls2(228/360, l * .88, min(.55, s + .12), a)   # 네이비 → 더 짙은 밤 네이비
    return c
FILES_ALL = ['theme-np.gen.css', 'theme-np.css']   # 실제 적용 순서: gen이 theme-np.css 맨 앞에 import됨
FILES_SC = ['theme-xmas.css', 'eg.css', 'e-layout.css', 'e-screens.css', 'base.css']
for cls, fn, mp in [('th-nw', 'theme-nw.gen.css', mapW), ('th-nx', 'theme-nx.gen.css', mapX)]:
    res = ['/* 자동 생성: scripts/gen-variants.py — 직접 고치지 말고 theme-' + cls[3:] + '.css에 덧붙여요 */'] + gen(cls, mp, FILES_ALL, FILES_SC)
    open(os.path.join(D, fn), 'w').write('\n'.join(res) + '\n'); print(fn, len(res), 'rules')
