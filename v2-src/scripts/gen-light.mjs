// 밝은 스킨(리소매거진 th-rz · 클레이코트 th-cc · 버블트랙 th-bb): 화이트(th-nw) 규칙 중 보라 포인트 색이 들어간 선언만 뽑아 각 테마 포인트 색으로 바꿔 생성
// 사용: node scripts/gen-light.mjs  → src/styles/theme-light.gen.css (화이트를 고친 뒤 다시 실행)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles');
const COL = /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\([^)]*\)/g;
function rgb(c) { if (c[0] === '#') { let h = c.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), null] }
  const n = c.slice(c.indexOf('(') + 1, -1).split(',').map(x => x.trim()); return [+n[0], +n[1], +n[2], n[3] ?? null] }
function hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l] }
const isViolet = c => { const [h, s, l] = hsl(rgb(c)); return s >= .25 && h >= 240 && h <= 275 && l > .15 && l < .92 };
const BGV = new Set(['--accent', '--rf-acc', '--eg-ring', '--eg-nav', '--cta', '--eg-danger', '--accent-soft', '--rf-done', '--eg-pill']);
const TEXT = p => /^(color|fill|stroke|caret-color|-webkit-text-fill-color|text-decoration-color)$/.test(p) || (p.startsWith('--') && !BGV.has(p) && /ink|txt|sub|mut|dim|fg|text|-t$|acc|pilli|on$|ck$/.test(p));
let P; function mapc(c, prop) { const [, , , a] = rgb(c); const [, , l] = hsl(rgb(c)); const t = TEXT(prop);
  const base = t ? P.text : l > .8 ? P.soft : P.fill; return a != null ? `rgba(${base.join(',')},${a})` : '#' + base.map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase() }
function splitSel(sel) { const o = []; let d = 0, cur = ''; for (const ch of sel) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { o.push(cur.trim()); cur = '' } else cur += ch } return [...o, cur.trim()] }
function blocks(css) { css = css.replace(/\/\*[\s\S]*?\*\//g, ''); const out = []; let i = 0;
  while (i < css.length) { const j = css.indexOf('{', i); if (j < 0) break; const sel = css.slice(i, j).trim();
    if (sel.startsWith('@')) { let d = 1, k = j + 1; while (d) { if (css[k] === '{') d++; else if (css[k] === '}') d--; k++ }
      if (/^@(media|supports)/.test(sel)) out.push([sel, blocks(css.slice(j + 1, k - 1))]); i = k; continue }
    const k = css.indexOf('}', j); out.push([sel, css.slice(j + 1, k)]); i = k + 1 } return out }
function emit(bl) { const o = [];
  for (const [sel, body] of bl) {
    if (Array.isArray(body)) { const inner = emit(body); if (inner.length) o.push(sel + '{' + inner.join('') + '}'); continue }
    const parts = splitSel(sel).filter(p => /^html[.:]/.test(p) && p.includes('.th-nw')).map(p => p.replace(/^html/, 'html.' + P.cls + '.th-sk')); if (!parts.length) continue;
    const ds = body.split(';').filter(d => d.includes(':')).map(d => { const i = d.indexOf(':'); const prop = d.slice(0, i).trim(); const val = d.slice(i + 1).trim();
      if (![...val.matchAll(COL)].some(m => isViolet(m[0]))) return null; return prop + ':' + val.replace(COL, m => isViolet(m) ? mapc(m, prop) : m) }).filter(Boolean);
    if (ds.length) o.push(parts.join(',') + '{' + ds.join(';') + '}') }
  return o }
const THEMES = [
  { cls: 'th-rz', text: [168, 34, 20], soft: [251, 228, 222], fill: [200, 42, 28] },   // 리소매거진: 주홍
  { cls: 'th-cc', text: [168, 44, 20], soft: [246, 222, 210], fill: [168, 44, 20] },   // 클레이코트: 테라코타
  { cls: 'th-bb', text: [194, 24, 91], soft: [255, 214, 228], fill: [0, 87, 217] },    // 버블트랙: 글씨 핑크 · 바탕 블루
];
const res = ['/* 자동 생성: scripts/gen-light.mjs — 직접 고치지 말고 생성기를 고쳐 다시 실행 */'];
for (P of THEMES) for (const f of ['theme-nw.gen.css', 'theme-nw.css', 'pc-polish.css']) res.push(...emit(blocks(fs.readFileSync(path.join(D, f), 'utf8'))));
fs.writeFileSync(path.join(D, 'theme-light.gen.css'), res.join('\n') + '\n'); console.log('theme-light.gen.css', res.length - 1, 'rules')
