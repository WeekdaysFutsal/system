/* ───────── helpers ───────── */
const p2 = n => String(n).padStart(2, '0');
function nowLocal() { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}` }
function today() { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) }

// ⓘ 설명: 화면에는 아이콘만 두고, 누르면(마우스는 올리면) 설명이 떠요
const ib = h => h ? `<span class="ib" role="button" tabindex="0" aria-label="설명 보기" data-t="${esc(h)}">i</span>` : '';
const ibm = h => h ? `<i class="ibm" data-t="${esc(h)}"></i>` : ''; // 바로 앞 제목 옆으로 옮겨 붙음
function ibPlace(root) { (root || document).querySelectorAll('i.ibm').forEach(m => { const h = m.dataset.t; let tgt = null, el = m;
  for (let up = 0; up < 3 && !tgt && el && el !== document.body; up++) { let p = el.previousElementSibling, k = 0;
    while (p && k < 6 && !tgt) { if (p.matches('h1,h2,h3,h4')) tgt = p; else if (p.matches('.hp-hd,.pnh2,.stl-head,.redobar,.resetbar,.dupbar,.field,.row')) tgt = p.querySelector('h1,h2,h3,h4,b,label'); p = p.previousElementSibling; k++ }
    el = el.parentElement; if (!tgt && el && el.matches('.panel,.redobar,.resetbar,.dupbar,.sheet,.field')) { const f = el.querySelector('h1,h2,h3,h4,b'); if (f && f.compareDocumentPosition(m) & 4) tgt = f } }
  const s = document.createElement('span'); s.className = 'ib'; s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', '설명 보기'); s.dataset.t = h; s.textContent = 'i';
  if (tgt && !tgt.querySelector(':scope > .ib')) { const sm = tgt.querySelector(':scope > small'); sm ? tgt.insertBefore(s, sm) : tgt.appendChild(s); m.remove() } else { s.classList.add('inl'); m.replaceWith(s) } }) }
let IBP = null; function ibClose() { if (IBP) { IBP.remove(); IBP = null } }
function ibOpen(b) { ibClose(); const p = document.createElement('div'); p.className = 'ibpop'; p.innerHTML = b.dataset.t; document.body.appendChild(p); IBP = p; p._b = b;
  const r = b.getBoundingClientRect(), vw = innerWidth, w = Math.min(300, vw - 24); p.style.maxWidth = w + 'px'; const pw = p.offsetWidth, ph = p.offsetHeight;
  let x = Math.max(12, Math.min(vw - pw - 12, r.left + r.width / 2 - pw / 2)), y = r.bottom + 8; if (y + ph > innerHeight - 8) y = Math.max(8, r.top - ph - 8); p.style.left = x + 'px'; p.style.top = y + 'px' }
document.addEventListener('click', e => { const b = e.target.closest?.('.ib,.ibc'); if (!b) { if (IBP && !e.target.closest('.ibpop')) ibClose(); return } e.preventDefault(); e.stopPropagation(); IBP && IBP._b === b ? ibClose() : ibOpen(b) }, true);
document.addEventListener('keydown', e => { const b = e.target.closest?.('.ib,.ibc'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ibOpen(b) } else if (e.key === 'Escape') ibClose() });
if (matchMedia('(hover:hover)').matches) { document.addEventListener('mouseover', e => { const b = e.target.closest?.('.ib'); if (b && (!IBP || IBP._b !== b)) ibOpen(b) }); document.addEventListener('mouseout', e => { const b = e.target.closest?.('.ib'); if (b && IBP?._b === b && !e.relatedTarget?.closest?.('.ibpop')) ibClose() }) }
addEventListener('scroll', ibClose, true); addEventListener('resize', ibClose);
new MutationObserver(ms => { if (IBP && !IBP._b.isConnected) ibClose(); if (ms.some(x => x.addedNodes.length) && document.querySelector('i.ibm')) ibPlace() }).observe(document.documentElement, { childList: true, subtree: true });
function inkOn(hex) { const h = (hex || '#888888').replace('#', ''); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4) };
  const L = .2126 * f(parseInt(h.substr(0, 2), 16)) + .7152 * f(parseInt(h.substr(2, 2), 16)) + .0722 * f(parseInt(h.substr(4, 2), 16)); const cw = 1.05 / (L + .05), cd = (L + .05) / .0611;
  return cd > cw * 1.5 ? '#131C2B' : '#FFFFFF' } // 배경색에 따라 더 잘 보이는 글자색 (흰색 우선)
const DOW = '일월화수목금토';
function dow(id) { const [y, m, d] = id.split('-'); return DOW[new Date(+y, +m - 1, +d).getDay()] }
function fmtDate(id) { const [, m, d] = id.split('-'); return `${+m}월 ${+d}일 (${dow(id)})` }
function fmt(s) { s = Math.max(0, s); return p2(Math.floor(s / 60)) + ':' + p2(Math.floor(s % 60)) }
// 화면에 그린 뒤 이름 뒤 "(게)"를 이름 오른쪽 G 아이콘으로 바꿈 (드래프트 유니폼 G 견장과 같은 모양) — 입력칸 · 선택 목록은 그대로
function gBadges(root) { if (!root) return; const re = /([^\s(])\(게\)/; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => re.test(n.nodeValue) && !n.parentElement?.closest('textarea,option,select,script,style,svg,title,.no-gb') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP }); const L = []; while (w.nextNode()) L.push(w.currentNode);
  L.forEach(n => { const parts = n.nodeValue.split(/\(게\)/); if (parts.length < 2) return; const f = document.createDocumentFragment(); parts.forEach((t, i) => { if (t) f.appendChild(document.createTextNode(t)); if (i < parts.length - 1) { if (/[^\s(]$/.test(t)) { const b = document.createElement('i'); b.className = 'gbadge'; b.textContent = 'G'; b.setAttribute('aria-label', '게스트'); f.appendChild(b) } else f.appendChild(document.createTextNode('(게)')) } }); n.replaceWith(f) }) }
function pname(id) { if (!id) return '미지정'; const p = S.players[id]; if (!p) return '(삭제됨)'; return p.name + (p.guest ? '(게)' : '') }
function team(s, k) { const t = s?.teams?.[k] || {}; const p = PALETTE.find(x => x.name === t.colorName); if (p) return { name: p.name, color: p.color, picked: true };
  return { name: k + '팀', color: NEUTRAL[k], picked: false } }
function allPicked(s) { return TK(s).every(k => team(s, k).picked) }
const memberNames = () => Object.values(S.players).map(p => p.name).sort((a, b) => a.localeCompare(b, 'ko'));
const DEV_NAMES = []; // (예전 개발자 계정은 일반 회원으로 바뀜. 모든 권한은 마스터 계정이 가짐)
const MASTER_PID = '__master', MASTER_P = { name: '마스터', status: 'staff', master: true }; const isMaster = () => S.auth?.pid === MASTER_PID; // 앱 Master: 모든 기능 + 비밀번호 없이 운영모드 + 드래프트 접속자 보기
// 앱 마스터 회원: 마스터 계정과 같은 권한(비밀번호 없이 운영모드, 드래프트·접속자 보기, 경기 기록 강제 가져오기)을 가진 실제 회원 — 신청·채팅 등 회원 활동은 그대로
// 권한: 마스터(마스터 계정) = 앱의 모든 기능 열람·수정 · 운영진 = 운영모드 추가 · 나머지 회원 = 일반 모드만
const isSuper = () => isMaster();
const nhash = s => [...String(s || '')].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36);
const HID_H = ['1nlx987', '1i6o2ep']; const isHidden = () => !!S.auth && !isTest() && !isMaster() && HID_H.includes(nhash(S.players[myPid()]?.name)) && !(S.players[myPid()]?.staff || S.players[myPid()]?.status === 'staff'); // 0.6.120 운영진으로 지정되면 숨김 보기 대신 일반 운영모드
const hiddenRO = () => !!S.admin && isHidden(); // 숨김 운영모드: 화면은 다 보되 저장은 막음
const canOp = () => S.admin || !S.auth || isSuper() || isHidden() || mstatus(S.players[myPid()]) === 'staff'; // 운영모드: 마스터 · 운영진 · 숨김 보기 (특별회원도 일반 모드)
const FIG_SVG = '<svg class="pfs" viewBox="0 0 80 72" aria-hidden="true"><path class="pf-body" d="M27 4Q40 11 53 4L66 7Q73 9 76 17L79 33L65 35L64 67Q40 71 16 67L15 35L1 33L4 17Q7 9 14 7Z"/><path class="pf-cuff" d="M1.9 28.6L15 30.6V35L1 33ZM78.1 28.6L65 30.6V35L79 33Z"/><path class="pf-seam" d="M15 31V21M65 31V21"/><path class="pf-colw" d="M27 4Q40 12.5 53 4"/><path class="pf-coll" d="M27 4Q40 11 53 4M25.5 5.4Q40 15.5 54.5 5.4"/></svg>';
// 반팔 유니폼 아이콘 + 가슴에 이름: 모든 이름 같은 글씨 크기(3글자 기준), 더 긴 이름은 가로로만 좁혀 유니폼 안에 맞춤
// 게스트 "(게)"는 이름에서 빼고 왼쪽 어깨에 G 견장, 선택 취소 " ✕"는 오른쪽 어깨 작은 동그라미
const figHTML = n => { let t = String(n); const x = / ✕$/.test(t); if (x) t = t.replace(/ ✕$/, ''); const g = /\(게\)$/.test(t); if (g) t = t.replace(/\(게\)$/, '');
  const L = [...t].length; const sq = L > 3 ? ` sq" style="--sq:${(3 / L).toFixed(3)}` : '';
  return `${FIG_SVG}<b class="pfn${sq}">${esc(t)}</b>${g ? '<i class="pfg" aria-label="게스트">G</i>' : ''}${x ? '<i class="pfx" aria-hidden="true">✕</i>' : ''}` };
const PICO = '<i class="pico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="4.3"/><path d="M3.6 21.5c0-4.6 3.8-8 8.4-8s8.4 3.4 8.4 8z"/></svg></i>'; // 드래프트 이름표의 사람 아이콘
const DKC = {}; // 어두운 팀 색(예: BLACK)은 어두운 배경에서 안 보여서 밝은 테두리를 붙임
function isDarkC(c) { c = String(c || '').trim(); if (c in DKC) return DKC[c]; let r = null;
  const m = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i); if (m) { let h = m[1]; if (h.length === 3) h = [...h].map(x => x + x).join(''); r = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)) }
  else { const q = c.match(/^rgba?\(([^)]+)\)/i); if (q) { const v = q[1].split(/[ ,\/]+/).map(Number); if (v.length < 4 || v[3] > .5) r = v.slice(0, 3) } }
  const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4) };
  return DKC[c] = r ? (.2126 * f(r[0]) + .7152 * f(r[1]) + .0722 * f(r[2])) < .03 : null }
function markDark(root) { if (!root || root.nodeType !== 1) return; const els = root.matches?.('[style]') ? [root, ...root.querySelectorAll('[style]')] : root.querySelectorAll('[style]');
  for (const el of els) { const st = el.style; const c = st.getPropertyValue('--tc') || (st.background || st.backgroundColor ? st.backgroundColor : ''); if (!c) continue; const d = isDarkC(c); if (d === null) continue; el.classList.toggle('tdk', d); el.classList.toggle('tnd', !d) } }
(() => { const go = () => { const app = document.getElementById('app'); if (!app) return setTimeout(go, 50); markDark(app);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'attributes') markDark(m.target); else m.addedNodes.forEach(markDark) } }).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] }) }; go() })();
function bib(c) { return `<span class="bib" style="background:${c}"></span>` }
/* 주장 표시: 캡틴 완장처럼 노란 바탕에 C */
const CAPC = '<span class="capc" role="img" aria-label="주장">C</span>';
function tag(t) { return `<span class="teamtag" style="background:${t.color};color:${inkOn(t.color)}">${esc(t.name)}</span>` }
function timing(s) { const t = s?.timingV === 2 ? (s.timing || {}) : {}; return { ...DEF_TIMING, ...t, rest: 0 } } // 이전에 저장된 경기별 시간은 무시하고 새 기본값 사용
function cur() { return S.sid ? S.sessions[S.sid] : null }
function stageIdx(st) { return STAGES.findIndex(x => x[0] === st) }
let toastT; function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); clearTimeout(toastT); toastT = setTimeout(() => d.remove(), Math.min(7000, Math.max(2600, String(t).length * 75))) }
function needAdmin() { if (!S.admin) { toast('운영진만 할 수 있음.'); return false } return true }
function rand() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let o = ''; for (let i = 0; i < 6; i++) o += A[Math.floor(Math.random() * A.length)]; return o }
const WF_BASE = window.WF_BASE || '../'; /* 기존 주소(/system/)에서 열면 './', v2(/system/v2/)에서는 '../' */
const EMBLEM_SRC = window.WF_EMBLEM || WF_BASE + 'assets/emblem.png';
const IS_ARTIFACT = !!window.WF_ARTIFACT;
function isMe(id) { const me = myPid(); if (!me || !id) return false; if (id === me) return true; const a = normName(S.players[id]?.name), b = normName(S.players[me]?.name); return !!a && a === b } // 같은 이름이면 같은 사람(주장 코드 없이 입장)
function myTeam(s) { if (!s) return null; const me = myPid(); if (me) { const k = KEYS.find(k => isMe(s.captains?.[k])); if (k) return k } const l = S.capLinks[s.date || S.sid]; if (!l) return null; return s.captainTokens?.[l.k] && s.captainTokens[l.k] === l.t ? l.k : null }
function byName(ids) { return [...ids].sort((a, b) => pname(a).localeCompare(pname(b), 'ko')) }
function quietView() { return isMaster() } // 마스터: 드래프트·접속자 목록·채팅에 흔적을 남기지 않고 모두 볼 수 있음
function viewSid() { const me = myPid(); if (!me) return null; const t = today(); const q = quietView() || isSuper(); return Object.keys(S.sessions).sort().find(id => { const s = S.sessions[id]; return id >= t && (q && (s.room?.open || s.draftStatus === 'live')) && (s.draftStatus !== 'done' || s.stage === 'trade') }) || null }
function teamsPublic(s) { return !!s && (S.admin || stageIdx(s.stage) >= stageIdx('notice')) } // 팀 확정·공개 전에는 주장·팀 구성을 일반 회원에게 보여주지 않음
function canDraftView(s) { if (!s) return false; if (S.admin) return true; const me = myPid(); if (!me) return false; return KEYS.some(k => isMe(s.captains?.[k])) || quietView() || isSuper() }
function capSid() { const me = myPid(); if (!me) return null; const t = today(); return Object.keys(S.sessions).sort().find(id => { const s = S.sessions[id]; return id >= t && KEYS.some(k => isMe(s.captains?.[k])) && (s.draftStatus !== 'done' || s.stage === 'trade') }) || null }
/* 운영모드 경기 메뉴의 기본 경기: 진행이 시작된(신청이 열렸거나 그 이후 단계) 가장 가까운 다음 경기 → 없으면 오늘 이후 첫 경기 → 없으면 가장 최근 경기 */
function rankMode() { return S.meta?.flags?.rankMode === 'rate' ? 'rate' : 'pts' } // 기록실 개인 순위 방식: 승점(기본) · 승률 — 운영모드 설정에서 고름
function attPublic() { return S.meta?.flags?.attPublic !== false } // 출석 현황 공개(기본 공개). 끄면 회원은 자기 출석만 봄
function betaOn() { return S.meta?.flags?.beta !== false }
/* ── 카톡 투표 명단 붙여넣기 (베타) ── */
const normName = t => String(t || '').replace(/\(게\)|\(게스트\)/g, '').replace(/[^0-9A-Za-z가-힣]/g, '').trim();
function editDist(a, b) { const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n] }
const KK_PRE = /^\s*(?:F\s*\.\s*M\s*\.?|FM\s*\.)\s*/i; // 카톡 이름 앞의 'F.M.' 같은 머리말은 떼고 봄
const kkStrip = t => String(t || '').replace(KK_PRE, '').trim();
function kkAlias() { const o = {}; Object.entries(S.meta?.kakaoAlias || {}).forEach(([k, id]) => { if (S.players[id]) o[k] = id }); return o } // 카톡 별명 → 회원 (한 번 골라 주면 기억함)
function kkSuffix(n) { if (n.length < 2) return null; const c = Object.keys(S.players).filter(id => { const k = normName(S.players[id].name); return k.length > n.length && k.endsWith(n) }); return c.length === 1 ? c[0] : null } // '창민' → '김창민'처럼 이름만 쓴 경우
function parseKakao(text) { const byN = {}; Object.entries(S.players).forEach(([id, p]) => { const k = normName(p.name); if (k) (byN[k] ??= []).push(id) }); const al = kkAlias();
  const toks = String(text || '').split(/[\n,，、;\t]+/).map(kkStrip).flatMap(l => l.split(/\s+/)).map(t => t.replace(/^\d+[.)\]]?/, '')).map(t => ({ raw: t.trim(), n: normName(t) })).filter(t => t.n.length >= 2 && !/^(투표|참여|명|님|선택|완료|명단|기타)$/.test(t.n));
  const seen = new Set(); const out = [];
  for (const t of toks) { let pid = byN[t.n]?.[0] || al[t.n] || null, guess = null;
    if (!pid) guess = kkSuffix(t.n);
    if (!pid && !guess) { let best = null, bd = 9; for (const [k, ids] of Object.entries(byN)) { const dd = editDist(t.n, k); if (dd < bd) { bd = dd; best = ids[0] } } if (bd <= 1 && t.n.length >= 2) guess = best }
    const key = pid || 'x:' + t.n; if (seen.has(key)) continue; seen.add(key);
    if (pid) out.forEach(o => { if (!o.pid && o.use === pid) { o.use = ''; o.guess = null } }); else if (guess && out.some(o => o.use === guess)) guess = null; // 정확히 맞는 이름이 '혹시?' 추측보다 먼저
    out.push({ raw: t.raw, pid, guess, use: pid || guess || '' }) }
  return out }
/* ── 캡처 이미지 글자 읽기(OCR): 기기 안에서 Tesseract로 읽고, 회원 이름과 맞춤 ── */
let OCR_W = null;
function loadScript(src) { return new Promise((res, rej) => { if ([...document.scripts].some(x => x.src === src)) return res(); const sc = document.createElement('script'); sc.src = src; sc.onload = res; sc.onerror = () => rej(new Error('스크립트를 불러오지 못함')); document.head.appendChild(sc) }) }
let OCR_PROG = null;
async function ocrWorker(onProg) { OCR_PROG = onProg; if (OCR_W) return OCR_W; await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
  OCR_W = await window.Tesseract.createWorker('kor', 1, { logger: m => { if (m.status === 'recognizing text') OCR_PROG?.(m.progress) } }); return OCR_W }
async function prepImage(file) { const url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file) });
  const im = await new Promise((res, rej) => { const g = new Image(); g.onload = () => res(g); g.onerror = rej; g.src = url });
  const sc = Math.min(2, 1400 / im.width); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc); const c = cv.getContext('2d'); c.drawImage(im, 0, 0, cv.width, cv.height);
  const d = c.getImageData(0, 0, cv.width, cv.height); const a = d.data; let sum = 0; for (let i = 0; i < a.length; i += 4) sum += .299 * a[i] + .587 * a[i + 1] + .114 * a[i + 2]; const dark = sum / (a.length / 4) < 110;
  for (let i = 0; i < a.length; i += 4) { let v = .299 * a[i] + .587 * a[i + 1] + .114 * a[i + 2]; if (dark) v = 255 - v; v = v < 150 ? Math.max(0, v * .6) : 255; a[i] = a[i + 1] = a[i + 2] = v } c.putImageData(d, 0, 0); return cv }
function matchLine(line, names) { const L = normName(line); if (L.length < 2) return null; let best = null;
  for (const [n, id] of names) { if (L.includes(n)) { const sc = 100 + n.length; if (!best || sc > best.sc) best = { id, sc, exact: true } } }
  if (best) return best; for (const [n, id] of names) { if (n.length < 2) continue; for (let w0 = n.length - 1; w0 <= n.length + 1; w0++) for (let i = 0; i + w0 <= L.length; i++) { const dd = editDist(L.slice(i, i + w0), n); const lim = n.length >= 3 ? 1 : 0; if (dd <= lim) { const sc = 50 + n.length - dd * 10; if (!best || sc > best.sc) best = { id, sc, exact: false } } } }
  return best }
async function ocrKakao(files, onStep) { const names = [...Object.entries(S.players).map(([id, p]) => [normName(p.name), id]), ...Object.entries(kkAlias())].filter(([n]) => n.length >= 2).sort((x, y) => y[0].length - x[0].length);
  const out = [], seen = new Set(); const W0 = await ocrWorker(p => onStep?.(S.ocrI, p));
  for (let i = 0; i < files.length; i++) { S.ocrI = i; onStep?.(i, 0); const cv = await prepImage(files[i]); const { data } = await W0.recognize(cv);
    const lines = (data.lines || []).map(l => l.text).filter(Boolean); const texts = lines.length ? lines : String(data.text || '').split('\n');
    for (const t0 of texts) { const t = kkStrip(t0); const m = matchLine(t, names); const raw = t.trim(); if (m) { if (m.exact) { if (seen.has(m.id)) continue; seen.add(m.id); out.forEach(o => { if (!o.pid && o.use === m.id) { o.use = ''; o.guess = null } }); out.push({ raw, pid: m.id, guess: null, use: m.id }) } else { if (seen.has('r:' + normName(raw))) continue; seen.add('r:' + normName(raw)); const taken = out.some(o => o.use === m.id); out.push({ raw, pid: null, guess: taken ? null : m.id, use: taken ? '' : m.id }) } }
      else { const h = normName(t); if ((/^[가-힣]{2,4}$/.test(h) || /^[A-Za-z][A-Za-z0-9]{1,11}$/.test(h)) && !/^(투표|참여|완료|선택|오전|오후|어제|오늘|참석|불참|명단)$/.test(h) && !seen.has('x:' + h)) { seen.add('x:' + h); { const g = kkSuffix(h); out.push({ raw, pid: null, guess: g, use: g || '' }) } } } } }
  return out }
async function applyKakao(sid, list) { const picks = list.map(x => x.use).filter(Boolean); const uniq = [...new Set(picks)]; if (!uniq.length) { toast('반영할 회원이 없음.'); return false }
  const now = nowS(); let added = 0;
  const ok = await w(() => S.store.txn(sp(sid), d => { added = 0; if (!d || d.stage !== 'apply') return null; const merged = appsOf({ ...d, date: sid }); const base = Array.isArray(d.apps) ? [...d.apps] : appsOf0(d);
    const keyOf = {}; merged.forEach(a => { if (a.pid && !keyOf[a.pid]) keyOf[a.pid] = a.k });
    uniq.forEach((pid, i) => { if (!keyOf[pid]) { const k = 'kk' + rand(); base.push({ k, pid, uid: 'kakao', at: now + i }); keyOf[pid] = k; added++ } });
    const head = uniq.map(pid => keyOf[pid]); const rest = merged.map(a => a.k).filter(k => !head.includes(k)); d.apps = base; d.appOrder = [...head, ...rest]; return d }));
  if (ok) { toast(`카톡 투표 순서대로 ${uniq.length}명을 반영함${added ? ` (새로 추가 ${added}명)` : ''}.`);
    const al = { ...(S.meta?.kakaoAlias || {}) }; let ch = 0; list.forEach(x => { if (!x.use) return; const k = normName(kkStrip(x.raw)); if (k.length >= 2 && k !== normName(pname(x.use)) && al[k] !== x.use) { al[k] = x.use; ch++ } });
    if (ch) S.store.set('meta/kakaoAlias', al).catch(() => { }) } return ok }
/* 신청이 취소되거나 명단에서 빠지면 주차·공당·물당 신청과 지정도 함께 정리 */
function extrasFor(s0, pid) { const set = {}, remove = {}; if (!pid || !s0) return null;
  if (s0.park?.[pid]) set[`park.${pid}`] = null; if (s0.dutyReq?.ball?.[pid]) set[`dutyReq.ball.${pid}`] = null; if (s0.dutyReq?.drink?.[pid]) set[`dutyReq.drink.${pid}`] = null;
  if ((s0.duty?.ball || []).includes(pid)) remove['duty.ball'] = [pid]; if ((s0.duty?.drink || []).includes(pid)) remove['duty.drink'] = [pid];
  return Object.keys(set).length || Object.keys(remove).length ? { set, remove } : null }
async function clearExtras(sid, pid) { const ops = extrasFor(S.sessions[sid], pid); if (!ops) return; try { await withTimeout(S.store.patch(sp(sid), ops), 10000) } catch (e) { console.warn(e) } }
/* 예전 버전에서 취소했는데 남아 있는 주차·공당·물당 기록 찾기 */
function staleExtraPids(s0) { if (!s0 || !['apply', 'captain', 'draft', 'trade', 'notice', 'match'].includes(s0.stage)) return [];
  const live = new Set([...appsOf(s0).map(a => a.pid), ...(s0.applicants || []), ...(s0.waitlist || []), ...autoIds(s0)].filter(Boolean));
  const cand = new Set([...Object.keys(s0.park || {}).filter(k => s0.park[k]), ...['ball', 'drink'].flatMap(k => [...Object.keys(s0.dutyReq?.[k] || {}).filter(p => s0.dutyReq[k][p]), ...(s0.duty?.[k] || [])])]);
  return [...cand].filter(p => !live.has(p)) }
function appSrc(s0, r) { if (r.auto) return ['auto', '자동']; const a = appsOf(s0).find(x => x.k === r.k) || {};
  if (a.srv || a.q) return ['self', '본인 신청']; if (a.uid === 'admin') return ['admin', '운영진 추가']; if (a.uid === 'kakao') return ['kakao', '카톡 반영']; if (a.uid === 'sim') return ['sim', '연습'];
  if (String(r.k || '').startsWith('L') || String(r.k || '').startsWith('f') || String(r.k || '').startsWith('w')) return ['list', '명단']; return ['self', '본인 신청'] }
function dispRows(s0) { const c = classify(s0); return [...c.sel, ...c.wait].filter(r => !r.auto && r.k) }
async function moveApp(sid, key, to) { const s0 = S.sessions[sid]; if (!s0 || s0.stage !== 'apply' || !betaOn()) return;
  const rows = dispRows(s0); const i = rows.findIndex(r => r.k === key); if (i < 0) return; const me = rows[i];
  const lo = rows.findIndex(r => r.tier === me.tier), hi = rows.length - 1 - [...rows].reverse().findIndex(r => r.tier === me.tier);
  let j = Math.max(0, Math.min(rows.length - 1, to)); let clamped = false; if (j < lo) { j = lo; clamped = true } if (j > hi) { j = hi; clamped = true }
  if (i === j) { toast(clamped ? `${TIER[me.tier] || '같은 순위'} 안에서만 순서를 바꿀 수 있음.` : '이미 그 자리.'); return }
  const keys = rows.map(r => r.k); keys.splice(j, 0, keys.splice(i, 1)[0]); const rest = appsOf(s0).map(a => a.k).filter(k => !keys.includes(k));
  if (await w(() => S.store.update(sp(sid), { appOrder: [...keys, ...rest] }))) toast(clamped ? `${TIER[me.tier] || '같은 순위'} 안에서만 옮길 수 있어서, 그 순위의 ${j === lo ? '맨 앞' : '맨 뒤'}으로 옮김.` : '순번을 바꿈.') }
function runSid() { const ids = Object.keys(S.sessions).filter(id => !S.sessions[id].practice).sort(); const t = today(); const now = nowS();
  const started = id => { const x = S.sessions[id]; if (!x) return false; if (x.stage && x.stage !== 'apply') return true; return !x.applyOpen || new Date(x.applyOpen).getTime() <= now };
  const live = id => sessMatches(id).some(m => m.status !== 'done') || !sessMatches(id).length;
  return ids.find(id => id >= t && started(id) && live(id)) || ids.find(id => id >= t) || ids[ids.length - 1] || defaultSid() }
function defaultSid() { const ids = Object.keys(S.sessions).sort(); const t = today(); return ids.find(id => id >= t) || ids[ids.length - 1] || null }
function errMsg(e) { const c = String(e?.code || ''), m = String(e?.message || '');
  if (c.includes('permission-denied') || /permission/i.test(m)) return '저장 권한이 없음. 운영진에게 알리기 (Firebase 보안 규칙 확인 필요).';
  if (c.includes('deadline') || /timeout/i.test(m)) return '서버 응답이 늦음. 인터넷 연결을 확인하기.';
  if (c.includes('unavailable') || /offline|network/i.test(m)) return '인터넷 연결이 불안정함. 연결을 확인하고 다시 누르기.';
  if (c.includes('aborted') || c.includes('failed-precondition') || /contention|busy/i.test(m)) return '동시에 여러 명이 저장하고 있음. 잠시 후 다시 누르기.';
  if (c.includes('invalid-argument')) return '저장할 수 없는 값이 있음. 운영진에게 알리기.';
  return `저장하지 못함 (오류: ${c || m.slice(0, 40) || '알 수 없음'}). 잠시 후 다시 시도하기.` }
async function w(fn, ok) { S.lastErr = null; try { await fn(); if (ok) toast(ok); return true } catch (e) { console.error(e); S.lastErr = e; if (String(e?.message) === 'aborted') return false; toast(errMsg(e)); return false } }
const sp = sid => 'sessions/' + sid;
/* server-corrected clock: every open/close check and every application timestamp uses this, never the raw phone clock */
function nowS() { return Date.now() + (S.skew || 0) }
async function syncClock() { if (!S.store?.serverNow) return; try { let best = null; for (let i = 0; i < 2; i++) { const r = await S.store.serverNow(myUid()); if (r && (!best || r.rtt < best.rtt)) best = r }
  if (best) { S.skew = Math.round(best.st - best.mid); S.skewAt = Date.now() } } catch (e) { console.warn('clock sync', e) } }

