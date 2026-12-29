// 스킨 테마 8종(0.6.135~): 공통 뼈대 규칙(th-sk) + 테마별 값(CSS 변수) + 테마별 포인트 연출을 한 파일로 생성
// 밝은 스킨(rz·cc·bb)은 화이트(th-nw) 위에, 어두운 스킨(tt·tk·aw·tm·cr)은 나이트 피치(th-np) 위에 덧입힘
// 보라 포인트 색 변환: 밝은 쪽 scripts/gen-light.mjs, 어두운 쪽 scripts/gen-dark.py
// 사용: node scripts/gen-skins.mjs  → src/styles/theme-skins.gen.css  (이 파일을 고친 뒤 다시 실행)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles');
const S = 'html' + '.th-sk'.repeat(9) + '.th-xmas.th-np body';           // 공통 뼈대 (화이트·나이트 피치 규칙보다 강하게)
const L = 'html' + '.th-sk'.repeat(9) + '.th-nw.th-xmas.th-np body';   // 밝은 스킨 공통
const T = id => 'html' + ('.th-' + id).repeat(3) + '.th-sk'.repeat(9) + '.th-xmas.th-np body';   // 테마별 연출
const CARDS = ':is(.gl,.panel,.card,.hp-card,.hero,.notice,.kpi,.apbox,.e-card,.inbox,.rx-list,.rx-me,.tcard,.verbox)';
const INNER = ':is(.gl,.panel,.card,.hp-card,.hero,.e-card,.tcard)';
const FONTS = `@font-face{font-family:'Galmuri11';font-weight:700;font-display:swap;src:url(https://cdn.jsdelivr.net/npm/galmuri@latest/dist/Galmuri11-Bold.woff2) format('woff2')}
@font-face{font-family:'Tenada';font-display:swap;src:url(https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2210-2@1.0/Tenada.woff2) format('woff2')}
@font-face{font-family:'Paperlogy';font-weight:800;font-display:swap;src:url(https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2) format('woff2')}
@font-face{font-family:'MaruBuri';font-weight:700;font-display:swap;src:url(https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-Bold.woff2) format('woff2')}`;

const BASE = `
html.th-sk.th-sk.th-sk.th-sk.th-xmas.th-np,html.th-sk.th-sk.th-sk.th-sk.th-xmas.th-np body,html.th-sk.th-sk.th-sk.th-sk.th-xmas.th-np #boot{min-height:100%;background:var(--sk-page)!important;background-attachment:fixed!important}
${S}::before,${S}::after{display:none!important}
${S} ${CARDS}{background:var(--sk-card)!important;border:var(--sk-card-bd)!important;border-radius:var(--sk-rad)!important;box-shadow:var(--sk-sh)!important;outline:var(--sk-ol,0 solid transparent)!important;outline-offset:var(--sk-olo,0)!important}
${S} ${INNER} ${INNER}{background:var(--sk-card2)!important;border:var(--sk-card2-bd)!important;border-radius:var(--sk-rad2,var(--sk-rad))!important;box-shadow:none!important;outline:0!important}
${S} :is(.sheet,.cappop){background:var(--sk-sheet)!important}
${S} .appbar{background:var(--sk-bar)!important;border-bottom:var(--sk-bar-bd)!important;box-shadow:none!important}
${S} .appbar::after{display:none!important}
${S} .appbar .ttl b{color:var(--sk-bar-ink)!important}
${S} nav.subnav{background:transparent!important;border:0!important;box-shadow:none!important;gap:6px!important}
${S} nav.subnav.subnav.subnav button[role=tab]:not([aria-selected="true"]){background:var(--sk-seg)!important;border:var(--sk-seg-bd)!important;color:var(--sk-seg-ink)!important;border-radius:var(--sk-seg-rad)!important;box-shadow:none!important;text-shadow:none!important}
${S} nav.subnav.subnav.subnav button[role=tab][aria-selected="true"]{background:var(--sk-seg-on)!important;color:var(--sk-seg-on-ink)!important;border:var(--sk-seg-on-bd,var(--sk-seg-bd))!important;border-radius:var(--sk-seg-rad)!important;box-shadow:var(--sk-seg-on-sh,none)!important;text-shadow:none!important}
${S} .tabs nav{background:var(--sk-nav)!important;border:var(--sk-nav-bd)!important;border-radius:var(--sk-nav-rad)!important;box-shadow:var(--sk-nav-sh)!important}
${S} .tabs nav>button:not(.mmtab){border-radius:var(--sk-nav-brad)!important}
${S} .tabs nav>button:not(.mmtab):not([aria-current=page]){background:transparent!important;color:var(--sk-nav-ink)!important}
${S} .tabs nav>button:not(.mmtab):not([aria-current=page]):hover{background:var(--sk-nav-hv)!important;color:var(--sk-nav-ink-hv,var(--sk-nav-ink))!important}
${S} .tabs nav>button :is(svg,i){color:inherit!important;stroke:currentColor}
${S} .tabs nav>button[aria-current=page]:not(.mmtab){background:var(--sk-nav-on)!important;color:var(--sk-nav-on-ink)!important;box-shadow:none!important}
${S} :is(.eg-cta,.btn.primary,.applybtn){background:var(--sk-cta)!important;color:var(--sk-cta-ink)!important;border:var(--sk-cta-bd)!important;box-shadow:var(--sk-cta-sh)!important;border-radius:var(--sk-cta-rad)!important}
${S} :is(.eg-lab,.eg-pill,.np-up-st){color:var(--sk-lab)!important}
${S} :is(.np-kick b,.np-kick .bc,.eg-cd b,.rx-row.me .rx-nm b,.rx-me-t em,.rx-me-hl span.hi b,.tierlink,.np-me em,.np-ver){color:var(--sk-pt)!important}
${S} .rx-gb:not(.on){background:var(--sk-card2)!important;color:var(--sk-ink)!important;border:var(--sk-card2-bd)!important}
${S} .rx-gb:not(.on) small{color:var(--sk-mu)!important}
${S} .rx-gb.on{background:var(--sk-on)!important;color:var(--sk-on-ink)!important;border:var(--sk-on-bd)!important}
${S} .rx-gb.on :is(b,small,span){color:inherit!important}
${S} .apfloat{background:var(--sk-card)!important;border:var(--sk-card-bd)!important;box-shadow:var(--sk-sh)!important}
${S} .dday{background:var(--sk-dday)!important;color:var(--sk-dday-ink)!important;border:0!important}
${S} .eg-dday3{color:var(--sk-dd)!important}
${S} .gl.eg-tile.on{background:var(--sk-on)!important;border:var(--sk-on-bd)!important;box-shadow:none!important;outline:0!important}
${S} .eg-tile.on :is(b,small,span,svg,i){color:var(--sk-on-ink)!important}
${S} .eg-tile.on .eg-tck{background:var(--sk-tck)!important;color:var(--sk-tck-ink)!important}
${S} .eg-mini.danger{color:var(--sk-danger)!important;border-color:var(--sk-danger-bd)!important;background:var(--sk-danger-bg)!important}
${S} .ib{color:var(--sk-mu)!important}
html.th-sk.th-xmas.th-np{--sk-danger:#FF9A90;--sk-danger-bd:rgba(255,154,144,.45);--sk-danger-bg:rgba(255,154,144,.08)}
html.th-sk.th-nw.th-xmas.th-np{--sk-danger:#B42318;--sk-danger-bd:rgba(180,35,24,.4);--sk-danger-bg:rgba(180,35,24,.06)}
${L} :is(.scw .sun,.scd.sun .dn){color:#B42318!important}
${L} .egp2 .egp-boot>em{color:#92400E!important}
${S} :is(.appbar .ttl b,.egp-wn,.eg-big>.bc,.eg-dday3,.egp-ws>b.bc){font-family:var(--sk-disp)!important;font-weight:var(--sk-disp-w,400)!important;font-style:var(--sk-disp-st,normal)!important;letter-spacing:var(--sk-disp-ls,0)!important}
`;

/* 밝은 스킨은 화이트, 어두운 스킨은 나이트 피치 변수 위에 덮어씀 */
const LIGHT_VARS = (a, ai, t, soft) => `color-scheme:light;--accent:${a};--accent-ink:${ai};--accent-soft:${soft};--np-t:${t};--rf-acc:${a};--rf-on:${t};--rf-done:${soft};--rf-ck:${a};--eg-acc:${t};--eg-pilli:${t};--e-t:${t};--eg-ring:${a};--eg-nav:${a};--cta:${a}`;
const DARK_VARS = (o) => `color-scheme:dark;--bg:${o.bg};--surface:${o.sf};--surface2:${o.sf2};--ink:${o.ink};--muted:${o.mu};--line:${o.line};--line2:${o.line};
  --accent:${o.fill};--accent-ink:#FFFFFF;--accent-soft:${o.soft};--np-t:${o.t};--rf-acc:${o.fill};--rf-on:${o.t};--rf-ck:${o.t};--rf-done:${o.soft};--rf-mut:${o.mu};--rf-line:${o.line};
  --eg-ink:${o.ink};--eg-acc:${o.t};--eg-pilli:${o.t};--e-t:${o.t};--eg-sub:${o.sub};--eg-dim:${o.sub};--eg-mute:${o.mu};--eg-line:${o.line};--eg-hair:${o.line};--eg-track:${o.line};--eg-pill:${o.soft};--eg-seg:${o.soft};
  --eg-ring:${o.t};--eg-nav:${o.fill};--cta:${o.fill};--glass:${o.sf};--acc-t:${o.t}`;

const TH = [
 /* ───── 1 텔레텍스트: 90년대 TV 문자방송 · CRT 스캔라인 · 도트 글꼴 ───── */
 { id: 'tt', dark: 1, vars: DARK_VARS({ bg: '#080A0C', sf: '#10151C', sf2: '#0B1016', ink: '#F5F7FA', mu: '#96B0C4', sub: '#B7CAD8', line: '#24303C', fill: '#007C8A', soft: 'rgba(0,229,255,.12)', t: '#00E5FF' }) + `;
  --sk-page:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px),radial-gradient(rgba(0,229,255,.07) 1px,transparent 1.3px) 0 0/6px 6px,radial-gradient(60% 30% at 50% 0%,rgba(0,229,255,.10),transparent 70%),#080A0C;
  --sk-card:#10151C;--sk-card-bd:1px solid #2E3B48;--sk-rad:0;--sk-sh:4px 4px 0 #00B8CC;--sk-card2:#0B1016;--sk-card2-bd:1px solid #24303C;--sk-sheet:#10151C;
  --sk-bar:#080A0C;--sk-bar-bd:2px solid #00E5FF;--sk-bar-ink:#FFB800;
  --sk-seg:transparent;--sk-seg-bd:1px solid #2A3644;--sk-seg-ink:#B7CAD8;--sk-seg-rad:0;--sk-seg-on:#FFB800;--sk-seg-on-ink:#000000;--sk-seg-on-bd:1px solid #FFB800;
  --sk-nav:#080A0C;--sk-nav-bd:1px solid #00E5FF;--sk-nav-rad:0;--sk-nav-brad:0;--sk-nav-sh:4px 4px 0 rgba(0,184,204,.45);--sk-nav-ink:#B7CAD8;--sk-nav-hv:rgba(0,229,255,.14);--sk-nav-ink-hv:#FFFFFF;--sk-nav-on:#00E5FF;--sk-nav-on-ink:#06131A;
  --sk-cta:#FFB800;--sk-cta-ink:#000000;--sk-cta-bd:0;--sk-cta-sh:3px 3px 0 #00B8CC;--sk-cta-rad:0;
  --sk-lab:#00E5FF;--sk-pt:#FFB800;--sk-ink:#F5F7FA;--sk-mu:#96B0C4;--sk-dd:#00E5FF;
  --sk-on:#0A1F26;--sk-on-bd:1px solid #00E5FF;--sk-on-ink:#00E5FF;--sk-tck:#00E5FF;--sk-tck-ink:#06131A;--sk-dday:#00E5FF;--sk-dday-ink:#06131A;
  --sk-disp:'Galmuri11','Black Han Sans',monospace;--sk-disp-w:700;--sk-disp-ls:.04em`,
  extra: P => `${P} .eg-lab::before{content:'▶ '!important;display:inline!important;background:none!important;-webkit-mask:none!important;mask:none!important;width:auto!important;height:auto!important}
${P} .appbar .ttl b::after{content:'LIVE';margin-left:8px;padding:1px 5px;font:700 10px/1.4 'Galmuri11',monospace;background:#D0004A;color:#FFFFFF;vertical-align:3px;animation:skBlink 1.2s steps(1) infinite}
@keyframes skBlink{50%{background:#06131A;color:#FF7AA8}}
${P} :is(.eg-big>.bc,.egp-wn){color:#FFB800!important}
${P} .egp2 .egp-win{border:1px solid #FFB800!important;border-radius:0!important}
${P} .eg-dday3{background:linear-gradient(#1C2530 50%,#141B23 50%);padding:4px 8px;box-shadow:inset 0 0 0 1px #2E3B48}` },

 /* ───── 2 리소매거진: 독립 축구 잡지 · 리소 인쇄 망점 · 주홍 그림자 ───── */
 { id: 'rz', dark: 0, vars: LIGHT_VARS('#C82A1C', '#FFFFFF', '#A82214', 'rgba(200,42,28,.10)') + `;
  --sk-page:radial-gradient(rgba(200,42,28,.30) 1.2px,transparent 1.7px) 0 0/7px 7px,radial-gradient(rgba(25,71,194,.22) 1.2px,transparent 1.7px) 3px 2px/9px 9px,#F7EFE2;
  --sk-card:#FFFDF7;--sk-card-bd:1.5px solid #161B33;--sk-rad:3px;--sk-sh:3px 3px 0 #C82A1C;--sk-card2:#FBF6EC;--sk-card2-bd:1px solid rgba(22,27,51,.35);--sk-rad2:2px;--sk-sheet:#FFFDF7;
  --sk-bar:#FFFDF7;--sk-bar-bd:2px solid #161B33;--sk-bar-ink:#161B33;
  --sk-seg:#FFFDF7;--sk-seg-bd:1.5px solid #161B33;--sk-seg-ink:#161B33;--sk-seg-rad:3px;--sk-seg-on:#161B33;--sk-seg-on-ink:#FFFDF7;
  --sk-nav:#161B33;--sk-nav-bd:0;--sk-nav-rad:6px;--sk-nav-brad:4px;--sk-nav-sh:3px 3px 0 #C82A1C;--sk-nav-ink:#E9E2D4;--sk-nav-hv:rgba(255,255,255,.14);--sk-nav-ink-hv:#FFFFFF;--sk-nav-on:#C82A1C;--sk-nav-on-ink:#FFFFFF;
  --sk-cta:#C82A1C;--sk-cta-ink:#FFFFFF;--sk-cta-bd:1.5px solid #161B33;--sk-cta-sh:3px 3px 0 #161B33;--sk-cta-rad:3px;
  --sk-lab:#B3261A;--sk-pt:#1947C2;--sk-ink:#161B33;--sk-mu:#524B42;--sk-dd:#C82A1C;
  --sk-on:#FFFDF7;--sk-on-bd:2px solid #C82A1C;--sk-on-ink:#A82214;--sk-tck:#C82A1C;--sk-tck-ink:#FFFFFF;--sk-dday:#C82A1C;--sk-dday-ink:#FFFFFF;
  --sk-disp:'MaruBuri','Noto Serif KR',serif;--sk-disp-w:700`,
  extra: P => `${P} .egp-wn{text-shadow:3px 2px 0 rgba(200,42,28,.8)}
${P} .eg-tile.on{transform:rotate(-2deg)}
${P} :is(.eg-big>.bc){color:#161B33!important}` },

 /* ───── 3 테라스니트: 서포터즈 니트 머플러 · 금실 박음질 · 클래식 세리프 ───── */
 { id: 'tk', dark: 1, vars: DARK_VARS({ bg: '#0B291E', sf: '#12382A', sf2: '#0E3023', ink: '#FBF5E6', mu: '#A8C9B8', sub: '#C9DDD2', line: '#24503E', fill: '#8F6512', soft: 'rgba(232,185,72,.14)', t: '#E8B948' }) + `;
  --sk-page:repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 2px,transparent 2px 6px),repeating-linear-gradient(-45deg,rgba(0,0,0,.2) 0 2px,transparent 2px 6px),radial-gradient(60% 35% at 50% 0%,rgba(232,185,72,.12),transparent 70%),#0B291E;
  --sk-card:#12382A;--sk-card-bd:0;--sk-rad:10px;--sk-sh:inset 0 2px 8px rgba(0,0,0,.35),0 6px 16px -8px rgba(0,0,0,.6);--sk-ol:1.5px dashed rgba(232,185,72,.6);--sk-olo:-6px;--sk-card2:#0E3023;--sk-card2-bd:1px solid rgba(232,185,72,.28);--sk-rad2:6px;--sk-sheet:#12382A;
  --sk-bar:#06190F;--sk-bar-bd:2px solid #E8B948;--sk-bar-ink:#FBF5E6;
  --sk-seg:transparent;--sk-seg-bd:1px solid rgba(232,185,72,.45);--sk-seg-ink:#C9DDD2;--sk-seg-rad:4px;--sk-seg-on:#E8B948;--sk-seg-on-ink:#1A1204;--sk-seg-on-bd:1px solid #E8B948;--sk-seg-on-sh:inset 0 3px 0 #0B291E,inset 0 -3px 0 #0B291E,inset 0 6px 0 #FF8570,inset 0 -6px 0 #FF8570;
  --sk-nav:#06190F;--sk-nav-bd:1.5px solid #E8B948;--sk-nav-rad:12px;--sk-nav-brad:8px;--sk-nav-sh:0 8px 20px -8px rgba(0,0,0,.7);--sk-nav-ink:#C9DDD2;--sk-nav-hv:rgba(232,185,72,.14);--sk-nav-ink-hv:#FBF5E6;--sk-nav-on:#E8B948;--sk-nav-on-ink:#1A1204;
  --sk-cta:#E8B948;--sk-cta-ink:#1A1204;--sk-cta-bd:0;--sk-cta-sh:none;--sk-cta-rad:8px;
  --sk-lab:#E8B948;--sk-pt:#FF8570;--sk-ink:#FBF5E6;--sk-mu:#A8C9B8;--sk-dd:#FF8570;
  --sk-on:#E8B948;--sk-on-bd:0;--sk-on-ink:#1A1204;--sk-tck:#12382A;--sk-tck-ink:#E8B948;--sk-dday:#E8B948;--sk-dday-ink:#1A1204;
  --sk-disp:'Noto Serif KR',serif;--sk-disp-w:900`,
  extra: P => `${P} .eg-big>.bc{color:#E8B948!important}
${P} .egp2 .egp-win{border:1px solid #E8B948!important}
${P} .gl.eg-tile:not(.on){background:#FBF5E6!important;outline:1.5px dashed #12382A!important;outline-offset:-5px!important;border:0!important}
${P} .eg-tile:not(.on) :is(b,small,span,svg){color:#12382A!important}` },

 /* ───── 4 클레이코트: 테라코타 클레이 바닥 · 흰 코트 라인 · 스텐실 ───── */
 { id: 'cc', dark: 0, vars: LIGHT_VARS('#A82C14', '#FFF8F2', '#A82C14', 'rgba(168,44,20,.10)') + `;
  --sk-page:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='900'%3E%3Cg fill='none' stroke='%23fff' stroke-opacity='.5' stroke-width='3'%3E%3Ccircle cx='210' cy='450' r='72'/%3E%3Cline x1='0' y1='450' x2='420' y2='450'/%3E%3Cpath d='M120 0a90 90 0 0 0 180 0M120 900a90 90 0 0 1 180 0'/%3E%3C/g%3E%3C/svg%3E") 50% 0/420px 900px repeat-y,url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .2 0'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E"),#E8C5B0;
  --sk-card:#FAF0E8;--sk-card-bd:1.5px solid #26130C;--sk-rad:18px 4px 18px 4px;--sk-sh:0 8px 18px rgba(120,60,30,.2);--sk-card2:#F4E6DA;--sk-card2-bd:1px solid rgba(38,19,12,.3);--sk-rad2:12px 3px 12px 3px;--sk-sheet:#FAF0E8;
  --sk-bar:#FAF0E8;--sk-bar-bd:1.5px solid #26130C;--sk-bar-ink:#26130C;
  --sk-seg:rgba(250,240,232,.85);--sk-seg-bd:1.5px solid #26130C;--sk-seg-ink:#26130C;--sk-seg-rad:14px 3px 14px 3px;--sk-seg-on:#26130C;--sk-seg-on-ink:#FAF0E8;
  --sk-nav:#26130C;--sk-nav-bd:0;--sk-nav-rad:20px 6px 20px 6px;--sk-nav-brad:14px 4px 14px 4px;--sk-nav-sh:0 10px 22px -8px rgba(80,30,10,.55);--sk-nav-ink:#EAD3C4;--sk-nav-hv:rgba(255,255,255,.12);--sk-nav-ink-hv:#FFFFFF;--sk-nav-on:#A82C14;--sk-nav-on-ink:#FFF8F2;
  --sk-cta:#A82C14;--sk-cta-ink:#FFF8F2;--sk-cta-bd:1.5px solid #26130C;--sk-cta-sh:none;--sk-cta-rad:14px 4px 14px 4px;
  --sk-lab:#A82C14;--sk-pt:#0A574C;--sk-ink:#26130C;--sk-mu:#5E3A2C;--sk-dd:#A82C14;
  --sk-on:#0A574C;--sk-on-bd:1.5px solid #26130C;--sk-on-ink:#FFFFFF;--sk-tck:#A82C14;--sk-tck-ink:#FFF8F2;--sk-dday:#A82C14;--sk-dday-ink:#FFF8F2;
  --sk-disp:'Tenada','Black Han Sans',sans-serif;--sk-disp-w:400`,
  extra: P => `${P} .eg-big>.bc{color:#26130C!important}` },

 /* ───── 5 애시드라인: 평일 밤 형광 조끼 · LED 전광판 · 하이퍼컬러 ───── */
 { id: 'aw', dark: 1, vars: DARK_VARS({ bg: '#070805', sf: '#11140C', sf2: '#0C0F08', ink: '#F2FFCC', mu: '#A4B878', sub: '#C6D6A0', line: '#2A3218', fill: '#4D6600', soft: 'rgba(200,255,0,.12)', t: '#C8FF00' }) + `;
  --sk-page:radial-gradient(70% 30% at 50% -6%,rgba(200,255,0,.22),transparent 60%),repeating-linear-gradient(115deg,rgba(200,255,0,.05) 0 2px,transparent 2px 14px),#070805;
  --sk-card:#11140C;--sk-card-bd:1.5px solid #C8FF00;--sk-rad:0;--sk-sh:0 0 18px -6px rgba(200,255,0,.45);--sk-card2:#0C0F08;--sk-card2-bd:1px solid #3A4420;--sk-sheet:#11140C;
  --sk-bar:#070805;--sk-bar-bd:2px solid #C8FF00;--sk-bar-ink:#C8FF00;
  --sk-seg:transparent;--sk-seg-bd:1.5px solid #3A4420;--sk-seg-ink:#F2FFCC;--sk-seg-rad:0;--sk-seg-on:#C8FF00;--sk-seg-on-ink:#0B0F00;--sk-seg-on-bd:1.5px solid #C8FF00;
  --sk-nav:#000000;--sk-nav-bd:1.5px solid #C8FF00;--sk-nav-rad:0;--sk-nav-brad:0;--sk-nav-sh:0 0 22px -6px rgba(200,255,0,.5);--sk-nav-ink:#C6D6A0;--sk-nav-hv:rgba(200,255,0,.14);--sk-nav-ink-hv:#FFFFFF;--sk-nav-on:#C8FF00;--sk-nav-on-ink:#0B0F00;
  --sk-cta:#C8FF00;--sk-cta-ink:#0B0F00;--sk-cta-bd:0;--sk-cta-sh:4px 4px 0 #FF5CAD;--sk-cta-rad:0;
  --sk-lab:#C8FF00;--sk-pt:#FF5CAD;--sk-ink:#F2FFCC;--sk-mu:#A4B878;--sk-dd:#0B0F00;
  --sk-on:#C8FF00;--sk-on-bd:0;--sk-on-ink:#0B0F00;--sk-tck:#0B0F00;--sk-tck-ink:#C8FF00;--sk-dday:#FF5CAD;--sk-dday-ink:#0B0F00;
  --sk-disp:'Black Han Sans',sans-serif;--sk-disp-w:400`,
  extra: P => `${P} nav.subnav.subnav.subnav button[role=tab]{transform:skewX(-10deg)}
${P} .egp-wn{color:#C8FF00!important}
${P} .egp2 .egp-win{border:1.5px solid #FF5CAD!important;border-radius:0!important}
${P} .eg-dday3{background:#FF5CAD;padding:2px 10px;transform:skewX(-10deg);display:inline-block}` },

 /* ───── 6 버블트랙: 공기 넣은 3D 비닐 트랙 · 젤리 버튼 · 통통한 글꼴 ───── */
 { id: 'bb', dark: 0, vars: LIGHT_VARS('#0057D9', '#FFFFFF', '#C2185B', 'rgba(255,110,156,.16)') + `;
  --sk-page:repeating-radial-gradient(ellipse at 50% 115%,transparent 0 42px,rgba(255,255,255,.7) 42px 47px),linear-gradient(#D6E8FF,#EAF4FF);
  --sk-card:#FFFFFF;--sk-card-bd:0;--sk-rad:26px;--sk-sh:inset 0 3px 0 #FFFFFF,inset 0 -6px 0 rgba(17,28,68,.07),0 12px 24px rgba(0,87,217,.16);--sk-card2:#EEF5FF;--sk-card2-bd:0;--sk-rad2:18px;--sk-sheet:#FFFFFF;
  --sk-bar:#FFFFFF;--sk-bar-bd:0;--sk-bar-ink:#0057D9;
  --sk-seg:#FFFFFF;--sk-seg-bd:0;--sk-seg-ink:#111C44;--sk-seg-rad:999px;--sk-seg-on:#0057D9;--sk-seg-on-ink:#FFFFFF;--sk-seg-on-sh:inset 0 -4px 0 rgba(0,0,0,.25),inset 0 2px 0 rgba(255,255,255,.35);
  --sk-nav:#FFFFFF;--sk-nav-bd:0;--sk-nav-rad:999px;--sk-nav-brad:999px;--sk-nav-sh:0 10px 24px rgba(0,87,217,.25),inset 0 -5px 0 rgba(17,28,68,.07);--sk-nav-ink:#3D4E80;--sk-nav-hv:#EEF5FF;--sk-nav-ink-hv:#111C44;--sk-nav-on:#FF6E9C;--sk-nav-on-ink:#111C44;
  --sk-cta:#FF6E9C;--sk-cta-ink:#111C44;--sk-cta-bd:0;--sk-cta-sh:inset 0 -4px 0 rgba(0,0,0,.15),inset 0 2px 0 rgba(255,255,255,.5),0 6px 14px rgba(255,110,156,.35);--sk-cta-rad:999px;
  --sk-lab:#C2185B;--sk-pt:#0057D9;--sk-ink:#111C44;--sk-mu:#3D4E80;--sk-dd:#111C44;
  --sk-on:#FFD6E4;--sk-on-bd:0;--sk-on-ink:#111C44;--sk-tck:#FF6E9C;--sk-tck-ink:#111C44;--sk-dday:#FF6E9C;--sk-dday-ink:#111C44;
  --sk-disp:'Bagel Fat One','Black Han Sans',sans-serif;--sk-disp-w:400`,
  extra: P => `${P} .eg-dday3{background:#FF6E9C;padding:4px 12px;border-radius:999px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.15),inset 0 2px 0 rgba(255,255,255,.6)}
${P} nav.subnav.subnav.subnav button[role=tab]:not([aria-selected="true"]){box-shadow:inset 0 -3px 0 rgba(17,28,68,.1)!important}
${P} .egp-wn{text-shadow:0 3px 0 #FF6E9C}
${P} .eg-big>.bc{color:#111C44!important}` },

 /* ───── 7 레이더허브: 프로팀 분석실 계기판 · 좌표 그리드 · 조준 모서리 ───── */
 { id: 'tm', dark: 1, vars: DARK_VARS({ bg: '#0C1013', sf: '#151B20', sf2: '#10161A', ink: '#E6EDF2', mu: '#8CA0AE', sub: '#B3C2CC', line: '#26313B', fill: '#C2410C', soft: 'rgba(255,107,44,.14)', t: '#FF8A50' }) + `;
  --sk-page:repeating-radial-gradient(circle at 88% 22%,transparent 0 46px,rgba(46,229,157,.06) 46px 47px),linear-gradient(rgba(140,160,174,.07) 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,rgba(140,160,174,.07) 1px,transparent 1px) 0 0/24px 24px,#0C1013;
  --sk-card:linear-gradient(#FF6B2C,#FF6B2C) 0 0/14px 2px no-repeat,linear-gradient(#FF6B2C,#FF6B2C) 0 0/2px 14px no-repeat,linear-gradient(#FF6B2C,#FF6B2C) 100% 0/14px 2px no-repeat,linear-gradient(#FF6B2C,#FF6B2C) 100% 0/2px 14px no-repeat,linear-gradient(#FF6B2C,#FF6B2C) 0 100%/14px 2px no-repeat,linear-gradient(#FF6B2C,#FF6B2C) 0 100%/2px 14px no-repeat,linear-gradient(#FF6B2C,#FF6B2C) 100% 100%/14px 2px no-repeat,linear-gradient(#FF6B2C,#FF6B2C) 100% 100%/2px 14px no-repeat,#151B20;
  --sk-card-bd:1px solid #26313B;--sk-rad:2px;--sk-sh:none;--sk-card2:#10161A;--sk-card2-bd:1px solid #26313B;--sk-sheet:#151B20;
  --sk-bar:#0C1013;--sk-bar-bd:1px solid #FF6B2C;--sk-bar-ink:#E6EDF2;
  --sk-seg:transparent;--sk-seg-bd:1px solid #2A3540;--sk-seg-ink:#B3C2CC;--sk-seg-rad:0;--sk-seg-on:#FF6B2C;--sk-seg-on-ink:#120702;--sk-seg-on-bd:1px solid #FF6B2C;
  --sk-nav:#0C1013;--sk-nav-bd:1px solid #2A3540;--sk-nav-rad:2px;--sk-nav-brad:0;--sk-nav-sh:0 10px 24px -10px rgba(0,0,0,.8);--sk-nav-ink:#B3C2CC;--sk-nav-hv:rgba(255,107,44,.14);--sk-nav-ink-hv:#FFFFFF;--sk-nav-on:#FF6B2C;--sk-nav-on-ink:#120702;
  --sk-cta:#FF6B2C;--sk-cta-ink:#120702;--sk-cta-bd:0;--sk-cta-sh:none;--sk-cta-rad:2px;
  --sk-lab:#2EE59D;--sk-pt:#FF8A50;--sk-ink:#E6EDF2;--sk-mu:#8CA0AE;--sk-dd:#FF8A50;
  --sk-on:#0E2A20;--sk-on-bd:1px solid #2EE59D;--sk-on-ink:#2EE59D;--sk-tck:#2EE59D;--sk-tck-ink:#04150D;--sk-dday:#FF6B2C;--sk-dday-ink:#120702;
  --sk-disp:'Orbit',monospace;--sk-disp-w:400;--sk-disp-ls:.02em`,
  extra: P => `${P} .eg-lab{font-family:Consolas,'D2Coding',monospace!important}
${P} .eg-lab::before{content:'// '!important;display:inline!important;background:none!important;-webkit-mask:none!important;mask:none!important;width:auto!important;height:auto!important}
${P} .gl.eg-tile.on{box-shadow:inset 0 -3px 0 #2EE59D!important}` },

 /* ───── 8 크롬플래시: Y2K 메탈릭 · 브러시드 스틸 · 크롬 반사 숫자 ───── */
 { id: 'cr', dark: 1, vars: DARK_VARS({ bg: '#111317', sf: '#1D2028', sf2: '#23262F', ink: '#F2F4F8', mu: '#A3AAB8', sub: '#C3C9D3', line: '#3A404C', fill: '#0369A1', soft: 'rgba(56,189,248,.14)', t: '#7DD3FC' }) + `;
  --sk-page:radial-gradient(70% 35% at 30% 0%,#2C323E,transparent 60%),repeating-linear-gradient(135deg,transparent 0 30px,rgba(255,255,255,.03) 30px 32px),repeating-linear-gradient(0deg,rgba(255,255,255,.022) 0 1px,transparent 1px 3px),#111317;
  --sk-card:linear-gradient(#1D2028,#1D2028) padding-box,linear-gradient(180deg,#E6EBF2,#4A5160 50%,#B8C0CC) border-box;--sk-card-bd:1px solid transparent;--sk-rad:14px;--sk-sh:0 10px 24px rgba(0,0,0,.5);--sk-card2:#23262F;--sk-card2-bd:1px solid #3A404C;--sk-rad2:10px;--sk-sheet:#1D2028;
  --sk-bar:linear-gradient(180deg,#2A2F38,#16181D);--sk-bar-bd:1px solid #4A5160;--sk-bar-ink:#F2F4F8;
  --sk-seg:transparent;--sk-seg-bd:1px solid #3A404C;--sk-seg-ink:#C3C9D3;--sk-seg-rad:10px;--sk-seg-on:linear-gradient(180deg,#F5F7FA,#C3CBD7 55%,#9EA7B5);--sk-seg-on-ink:#0D1017;--sk-seg-on-bd:1px solid #FFFFFF;
  --sk-nav:linear-gradient(180deg,#2A2F38,#16181D);--sk-nav-bd:1px solid #4A5160;--sk-nav-rad:18px;--sk-nav-brad:12px;--sk-nav-sh:0 10px 24px -8px rgba(0,0,0,.7);--sk-nav-ink:#C3C9D3;--sk-nav-hv:rgba(255,255,255,.08);--sk-nav-ink-hv:#FFFFFF;--sk-nav-on:linear-gradient(180deg,#F5F7FA,#9EA7B5);--sk-nav-on-ink:#0D1017;
  --sk-cta:linear-gradient(180deg,#F5F7FA,#C3CBD7 55%,#9EA7B5);--sk-cta-ink:#0D1017;--sk-cta-bd:1px solid #FFFFFF;--sk-cta-sh:0 6px 16px rgba(0,0,0,.45);--sk-cta-rad:12px;
  --sk-lab:#38BDF8;--sk-pt:#7DD3FC;--sk-ink:#F2F4F8;--sk-mu:#A3AAB8;--sk-dd:#D4DCE8;
  --sk-on:#0E2533;--sk-on-bd:1px solid #38BDF8;--sk-on-ink:#7DD3FC;--sk-tck:#38BDF8;--sk-tck-ink:#04121A;--sk-dday:linear-gradient(180deg,#F5F7FA,#9EA7B5);--sk-dday-ink:#0D1017;
  --sk-disp:'Paperlogy','Pretendard',sans-serif;--sk-disp-w:800;--sk-disp-st:italic`,
  extra: P => `${P} :is(.eg-big>.bc,.appbar .ttl b){background:linear-gradient(180deg,#FFFFFF 0%,#D5DCE6 44%,#8A93A3 52%,#EEF2F7 70%,#B5BDC9 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;padding-right:.2em!important;margin-right:-.2em!important}
${P} .eg-big>.bc:first-child{margin-right:-.1em!important}
@media (max-width:379px){${P} .eg-big>.bc:first-child{font-size:50px!important}${P} .appbar .ttl b{font-size:12px!important}}
${P} .gl.eg-tile.on{box-shadow:inset 0 0 12px rgba(56,189,248,.25)!important}` },
];

const out = ['/* 자동 생성: scripts/gen-skins.mjs — 직접 고치지 말고 생성기를 고쳐 다시 실행 */', FONTS, BASE.trim()];
for (const t of TH) {
  out.push(`/* ── ${t.id} ── */`);
  out.push(`html.th-${t.id}.th-${t.id}.th-sk.th-xmas.th-np${t.dark ? '' : '.th-nw'}{${t.vars}}`);
  out.push(t.extra(T(t.id)));
}
fs.writeFileSync(path.join(D, 'theme-skins.gen.css'), out.join('\n') + '\n');
console.log('theme-skins.gen.css', TH.length, 'themes');
export const SKINS = TH.map(t => [t.id, t.dark]);
