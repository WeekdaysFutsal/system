#!/usr/bin/env python3
"""기존 style.css의 다크(A안) 색상 규칙을 찾아 테마별 덮어쓰기 CSS를 생성.
사용: python3 scripts/gen-theme.py  (v2-src 폴더에서)  → src/styles/theme-e.gen.css
"""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = (ROOT / 'src/styles/base.css').read_text()
SRC = re.sub(r'/\*.*?\*/', '', SRC, flags=re.S)

def parse(s, i=0, end=None):
    """[(prelude, body_or_children, is_block)] 한 단계 @media 중첩 지원"""
    out = []; n = len(s) if end is None else end
    while i < n:
        j = s.find('{', i)
        if j < 0 or j >= n: break
        pre = s[i:j].strip()
        if pre.startswith('@media') or pre.startswith('@supports'):
            depth = 1; k = j + 1
            while depth:
                if s[k] == '{': depth += 1
                elif s[k] == '}': depth -= 1
                k += 1
            out.append((pre, parse(s, j + 1, k - 1), True)); i = k; continue
        if pre.startswith('@keyframes') or pre.startswith('@font-face') or pre.startswith('@-webkit-keyframes'):
            depth = 1; k = j + 1
            while depth:
                if s[k] == '{': depth += 1
                elif s[k] == '}': depth -= 1
                k += 1
            i = k; continue
        k = s.find('}', j)
        out.append((pre, s[j + 1:k], False)); i = k + 1
    return out

DARK = re.compile(r'#0B0D10|#15181D|#101317|#1C2026|#262B33|#C6FF3D|#F2F4F7|#C9D0D8|#8B95A1|#0F2A1B|#1D3B29|rgba\((?:11,13,16|255,255,255|0,0,0|198,255,61),\s*[.0-9]+\)', re.I)

def num(x): return float(x)
def f(a): return ('%.3f' % a).rstrip('0').rstrip('.') or '0'

def conv_val(prop, val, flags):
    p = prop.strip().lower()
    is_text = p in ('color', '-webkit-text-fill-color', 'caret-color')
    is_shadow = 'shadow' in p
    def rep(m):
        t = m.group(0); u = t.upper()
        if u == '#0B0D10': return '#FFFFFF' if (is_text and flags.get('lightbg')) else ('#0B2233' if is_text or p in ('fill', 'stroke') else 'rgba(255,255,255,.55)')
        if u == '#15181D': return 'rgba(255,255,255,.6)'
        if u == '#101317': return 'rgba(255,255,255,.42)'
        if u in ('#1C2026', '#262B33'): return 'rgba(11,34,51,.1)'
        if u == '#C6FF3D': return '#1C9DA1' if is_text else '#6FD0D0'
        if u == '#F2F4F7': return '#0B2233' if is_text else 'rgba(11,34,51,.86)'
        if u in ('#C9D0D8', '#8B95A1'): return '#5C7680'
        if u == '#0F2A1B': return '#2E8B57'
        if u == '#1D3B29': return '#3FA36A'
        a = num(t[t.rfind(',') + 1:-1])
        if t.startswith('rgba(11,13,16'):
            return f'rgba(255,255,255,{f(a*.7)})' if a >= .5 else f'rgba(11,34,51,{f(a)})'
        if t.startswith('rgba(198,255,61'):
            return f'rgba(111,208,208,{f(min(a*1.6,1))})'
        if t.startswith('rgba(0,0,0'):
            return f'rgba(11,34,51,{f(min(a*.22,.1))})' if is_shadow else (t if a > .45 else f'rgba(11,34,51,{f(a*.5)})')
        if t.startswith('rgba(255,255,255'):
            if is_text or 'text-shadow' in p or flags.get('keepwhite'): return t
            return f'rgba(11,34,51,{f(a*.9)})' if a <= .22 else t
        return t
    return DARK.sub(rep, val)

def scope(sel, cls):
    out = []
    for s in sel.split(','):
        s = s.strip()
        if not s: continue
        if 'xmas' in s: return None
        if s.startswith(':root'): s = 'html.' + cls + s[5:]
        elif s.startswith('html'): s = 'html.' + cls + s[4:]
        else: s = 'html.' + cls + ' ' + s
        out.append(s)
    return ','.join(out)

def emit(items, cls, ind=''):
    res = []
    for pre, body, blk in items:
        if blk:
            inner = emit(body, cls, ind + ' ')
            if inner: res.append(pre + '{\n' + inner + '\n}')
            continue
        if not DARK.search(body): continue
        sel = scope(pre, cls)
        if not sel: continue
        decls = [d for d in body.split(';') if ':' in d]
        flags = {'lightbg': any(re.search(r'background[^:]*:[^;]*#F2F4F7', d, re.I) for d in decls),
                 'keepwhite': any(k in pre for k in ('.felt', '.shd', '.tok', 'jersey', '.board-table', '.dmroot', '.pitch'))}
        outd = []
        for d in decls:
            if not DARK.search(d): continue
            if d.strip().startswith('--'): continue
            prop, val = d.split(':', 1)
            nv = conv_val(prop, val, flags)
            if nv != val: outd.append(prop.strip() + ':' + nv.strip())
        if outd: res.append(ind + sel + '{' + ';'.join(outd) + '}')
    return '\n'.join(res)

css = emit(parse(SRC), 'th-e')

# 시안 글꼴: Black Han Sans·Anton 자리를 Noto Sans KR 900 · Barlow Condensed 700으로
def emit_font(items, ind=''):
    res = []
    for pre, body, blk in items:
        if blk:
            inner = emit_font(body, ind + ' ')
            if inner: res.append(pre + '{\n' + inner + '\n}')
            continue
        w = '900' if 'var(--display)' in body else '700' if 'var(--latin)' in body else None
        if not w: continue
        sel = ','.join(x for x in (scope(pre, 'th-e'), scope(pre, 'th-xmas')) if x)
        if sel: res.append(ind + sel + '{font-weight:' + w + '}')
    return '\n'.join(res)
css += '\n' + emit_font(parse(SRC))
hdr = '/* 자동 생성: scripts/gen-theme.py — 직접 고치지 말 것 */\n'
(ROOT / 'src/styles/theme-e.gen.css').write_text(hdr + css + '\n')
print('rules', css.count('{'), 'bytes', len(css))
