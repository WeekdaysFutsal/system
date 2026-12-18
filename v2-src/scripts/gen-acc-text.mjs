// 어두운 테마(나이트 피치 · 크리스마스 · 전술판)에서 '포인트 색(var(--accent))을 글씨색으로 쓰는' 규칙을 모아,
// 어두운 바탕에서도 잘 보이는 밝은 포인트 글씨색(var(--acc-t))으로 바꾸는 규칙을 생성
// 사용: node scripts/gen-acc-text.mjs  → src/styles/dark-acc.gen.css (기본 CSS를 고친 뒤 다시 실행)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles');
const FILES = ['base.css', 'eg.css', 'e-layout.css', 'e-screens.css', 'pc-polish.css'];
function blocks(css) { css = css.replace(/\/\*[\s\S]*?\*\//g, ''); const out = []; let i = 0;
  while (i < css.length) { const j = css.indexOf('{', i); if (j < 0) break; const sel = css.slice(i, j).trim();
    if (sel.startsWith('@')) { let d = 1, k = j + 1; while (d) { if (css[k] === '{') d++; else if (css[k] === '}') d--; k++ }
      if (/^@(media|supports)/.test(sel)) out.push([sel, blocks(css.slice(j + 1, k - 1))]); i = k; continue }
    const k = css.indexOf('}', j); out.push([sel, css.slice(j + 1, k)]); i = k + 1 } return out }
function splitSel(sel) { const o = []; let d = 0, cur = ''; for (const ch of sel) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { o.push(cur.trim()); cur = '' } else cur += ch } return [...o, cur.trim()] }
const PRE = 'html.th-xmas.th-np:not(.th-nw)';
function emit(bl) { const o = [];
  for (const [sel, body] of bl) {
    if (Array.isArray(body)) { const inner = emit(body); if (inner.length) o.push(sel + '{' + inner.join('') + '}'); continue }
    const m = body.match(/(?:^|;)\s*color\s*:\s*var\(--accent\)\s*(!important)?/); if (!m) continue;
    const parts = splitSel(sel).filter(p => p && !/^html\.th-nw|th-nw/.test(p)).map(p => { const h = p.match(/^html((?:\.[\w-]+|:is\([^)]*\)|:not\([^)]*\))*)\s*(.*)$/); return h ? PRE + h[1] + (h[2] ? ' ' + h[2] : '') : PRE + ' ' + p });
    if (parts.length) o.push(parts.join(',') + '{color:var(--acc-t)' + (m[1] ? '!important' : '') + '}') }
  return o }
const res = ['/* 자동 생성: scripts/gen-acc-text.mjs — 어두운 테마의 포인트 글씨를 밝은 색(--acc-t)으로 */',
  'html.th-xmas.th-np{--acc-t:#B4A7FF}html.th-nx.th-xmas.th-np{--acc-t:#FF9A9D}html.th-nb.th-xmas.th-np{--acc-t:#F5E27A}'];
for (const f of FILES) res.push(...emit(blocks(fs.readFileSync(path.join(D, f), 'utf8'))));
fs.writeFileSync(path.join(D, 'dark-acc.gen.css'), res.join('\n') + '\n'); console.log('dark-acc.gen.css', res.length - 2, 'rules');
