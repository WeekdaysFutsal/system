/* ───────── duties & parking ───────── */
const PARK_SLOTS = +(CFG.parkingSlots || 2);
const parkN = s => { const v = s?.parkN; return v == null || v === '' ? PARK_SLOTS : Math.max(0, +v || 0) }; // 경기마다 주차 자리 수 (0 = 이번 경기 주차 없음)
function participants(s) { if (s.stage === 'apply') return classify(s).sel.map(r => r.pid).filter(Boolean); return [...(s.applicants || [])] }
function applyClosed(s) { const st = sStatus(s); return st.k !== 'soon' && st.k !== 'open' }
function prevAnyId(s) { return Object.keys(S.sessions).filter(id => id < s.date).sort().pop() || null }
// 주차 추첨: 지난 경기 당첨자도 신청은 할 수 있어요. 신청자가 자리보다 많으면 지난 당첨자는 추첨에서 빠지고, 남는 자리가 있을 때만 들어가요
function parkPlan(s) { const ps = new Set(participants(s)); const base = parkApps(s).filter(a => ps.has(a.pid)).map(a => a.pid); const prev = base.filter(id => parkBanned(s, id)), fresh = base.filter(id => !parkBanned(s, id));
  const SL = parkN(s); if (base.length <= SL) return { base, cands: base, seats: base.length, auto: [], excluded: [] };
  if (fresh.length >= SL) return { base, cands: fresh, seats: SL, auto: [], excluded: prev };
  return { base, cands: prev, seats: SL - fresh.length, auto: fresh, excluded: [] } }
function parkBanned(s, pid) { const p = prevAnyId(s); return !!(p && (S.sessions[p].parkWin || []).includes(pid)) }
function parkApps(s) { return Object.entries(s.park || {}).filter(([, v]) => v && v.car).map(([pid, v]) => ({ pid, ...v })).sort((a, b) => (a.at || 0) - (b.at || 0)) }
function dutyTiles(s) { const d = s.duty || {}; const me = myPid(); const tile = (ico, nm, ids) => `<div class="mdr-t ${ids.includes(me) ? 'mine' : ''}"><span class="mdr-h">${XICO[ico] || ''}<b>${nm}</b></span><span class="mdr-n">${ids.length ? ids.map(id => `<i class="${id === me ? 'me' : ''}">${esc(pname(id))}</i>`).join('') : '<em>미정</em>'}</span></div>`;
  return `<div class="mdr-duty">${tile('ball', '공당', d.ball || [])}${tile('drink', '물당', d.drink || [])}${tile('park', '주차', s.parkWin || [])}</div>` }
function dutyLine(s) { const d = s.duty || {}; if (!(d.ball || []).length && !(d.drink || []).length && !(s.parkWin || []).length) return ''; return dutyTiles(s) }
function dutyReqs(s, k) { return Object.entries(s.dutyReq?.[k] || {}).filter(([, v]) => v).sort((a, b) => a[1] - b[1]).map(([pid]) => pid) }
function drinkEditor(s, sid) { const items = drinkItems(s); const can = (s.draftStatus || 'ready') === 'ready' || true;
  return `<div class="di-ed"><span class="hc-lab">구입 목록</span><div class="di-list">${items.map((t, i) => `<span class="di-chip">${esc(t)}<button data-act="drinkitemdel" data-i="${i}" data-id="${sid}" aria-label="${esc(t)} 빼기">×</button></span>`).join('') || '<span class="hp-empty">없으면 인원만큼 그냥 뽑음</span>'}</div>${can ? `<div class="di-add"><input id="di-in" class="inp" placeholder="예: 물 3개, 음료 2개" maxlength="20" enterkeyhint="done"><button class="btn sm" data-act="drinkitemadd" data-id="${sid}">추가</button></div>` : ''}</div>` }
function dutyN(s, kind) { if (kind === 'drink' && drinkItems(s).length) return drinkItems(s).length; return Math.max(1, +(kind === 'drink' ? s.drinkN : s.ballN) || 1) }
/* 물당 구입 목록: 운영진이 "물 3개 · 음료 2개 · 물 4개"처럼 먼저 정하면, 뽑힌 물당에게 하나씩 임의로 배정함 (물당 인원 = 목록 수) */
const drinkItems = s => (s?.drinkItems || []).map(x => String(x || '').trim()).filter(Boolean);
const drinkTaskOf = (s, pid) => (s?.drinkTask || {})[pid] || '';
function drinkAssign(s, people, keep) { const items = drinkItems(s); if (!items.length || !people.length) return {}; const out = {}; const left = items.slice();
  if (keep) people.forEach(p => { const t = (s.drinkTask || {})[p]; const i = t ? left.indexOf(t) : -1; if (i >= 0) { out[p] = t; left.splice(i, 1) } });
  const sh = left.sort(() => Math.random() - .5); const free = people.filter(p => !out[p]).sort(() => Math.random() - .5);
  free.forEach((p, i) => { if (sh[i]) out[p] = sh[i] }); sh.slice(free.length).forEach((t, i) => { const p = people[i % people.length]; out[p] = out[p] ? out[p] + ' + ' + t : t }); return out }
function dutyPool(s, kind) { const d = s.duty || {}; const other = kind === 'drink' ? (d.ball || []) : (d.drink || []); return participants(s).filter(id => !other.includes(id)) }
function dutyPick(s, kind) { const n = dutyN(s, kind); const pool = dutyPool(s, kind); const req = dutyReqs(s, kind).filter(id => pool.includes(id)); const sh = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b };
  if (req.length >= n) return sh(req).slice(0, n); return [...req, ...sh(pool.filter(id => !req.includes(id))).slice(0, n - req.length)] }
// 추첨 연출: 신청자가 인원보다 적으면 신청자는 고정(확정)으로 켜 두고 나머지 자리만 돌려요. 신청자가 인원 이상이면 신청자끼리만 돌려요.
function dutySpin(sid, kind, done) { const ss = S.sessions[sid]; const pool = dutyPool(ss, kind); const n0 = dutyN(ss, kind); const req = dutyReqs(ss, kind).filter(id => pool.includes(id)); const pick = dutyPick(ss, kind); const n = pick.length; const t0 = Date.now();
  const fixed = req.length < n0 ? req : []; const rollFrom = req.length >= n0 ? req : pool.filter(id => !req.includes(id)); const rollN = Math.max(0, n - fixed.length);
  S.dspin = { sid, kind, hl: [...fixed], fixed, show: [...new Set([...req, ...rollFrom])] };
  clearInterval(S.dspinT); S.dspinT = setInterval(() => { if (Date.now() - t0 > 1300) { clearInterval(S.dspinT); S.dspin = null; done(pick); return } S.dspin.hl = [...fixed, ...rollFrom.slice().sort(() => Math.random() - .5).slice(0, rollN)]; render() }, 110) }
function dutyReqLabel(s) { const b = dutyReqs(s, 'ball').length, d = dutyReqs(s, 'drink').length; return b || d ? `신청 공 ${b} · 물 ${d}` : '' }
function dutyBox(s) {
  const me = myPid(); if (!me || s.stage === 'match') return ''; const d = s.duty || {}; const rq = s.dutyReq || {};
  const one = (k, ico, nm) => { const set = d[k] || []; if (set.length) return set.includes(me) ? `<span class="xpill fixed"><b>${XICO[k] || ico} ${nm}</b><small>${k === 'drink' && drinkTaskOf(s, me) ? esc(drinkTaskOf(s, me)) + ' 사 오기' : '지정됨'}</small></span>` : '';
    const on = !!rq[k]?.[me]; return `<button class="xpill ${on ? 'on' : ''}" data-act="dutyreq" data-k="${k}" data-id="${s.date}" aria-pressed="${on}"><b>${XICO[k] || ico} ${nm}</b><small>${on ? '신청함 ✓' : '신청하기'}</small></button>` };
  return one('ball', '⚽', '공당') + one('drink', '🥤', '물당');
}
function parkBox(s) {
  const me = myPid(); if (!me) return ''; if (!parkN(s) && !s.park?.[me]?.car) return ''; /* 주차 자리 0 = 주차 없음 */ const mine = s.park?.[me]; const won = (s.parkWin || []).includes(me); const drawn = !!s.parkDrawAt; const open = sStatus(s).k === 'open';
  const pill = (cls, sub, attrs) => `<${attrs ? 'button' : 'span'} class="xpill ${cls}" ${attrs || ''}><b>${XICO.park} 주차</b><small>${sub}</small></${attrs ? 'button' : 'span'}>`;
  if (drawn) return mine?.car ? pill(won ? 'fixed' : 'off', won ? `당첨! ${esc(mine.car)}` : participants(s).includes(me) ? '추첨 미당첨' : '대기라 추첨 제외') : '';
  if (mine?.car) return open ? pill('on', `신청함 ✓ ${esc(mine.car)}`, `data-act="parkcancel" data-id="${s.date}" aria-pressed="true"`) : pill('on', `신청함 ✓ ${esc(mine.car)}`);
  if (!open) return '';
  return pill('', '신청하기', `data-act="parkapply" data-id="${s.date}"`);
}
function parkFields(s, pid) { const banned = false; if (!parkN(s)) return '';
  return `<div class="field parkf"><label class="ck"><input type="checkbox" id="pk-on" ${banned ? 'disabled' : ''}> 🚗 주차 신청 (선택사항)</label>${banned ? '<span class="note" style="margin:0">지난 경기 주차 당첨자는 이번 경기 주차를 신청할 수 없음.</span>' : `<input id="pk-car" class="inp" type="text" maxlength="12" placeholder="차량번호 (예: 12가3456)" value="${esc(myCar())}">${ibm(`신청자 중 ${parkN(s)}명을 추첨함. 차량번호는 운영진만 볼 수 있음.`)}`}</div>` }
async function saveParking(sid, pid, car) {
  if (car) save('car', (car || '').replace(/\s+/g, '').slice(0, 12));
  const s = S.sessions[sid]; car = (car || '').replace(/\s+/g, '').slice(0, 12); if (!car) { toast('차량번호를 입력하기.'); return false }
  return await w(() => S.store.update(sp(sid), { [`park.${pid}`]: { car, at: Date.now() } }), '주차 신청을 받음.');
}
function dutySheet(sid) {
  const s = S.sessions[sid]; const ps = byName(participants(s)); const d = s.duty || {};
  if (!applyClosed(s)) { const lst = k => { const ids = dutyReqs(s, k); return (ids.length ? `<div class="dpick">${ids.map((id, i) => `<span class="chip req"><small class="muted">${i + 1}</small> ${esc(pname(id))}${participants(s).includes(id) ? '' : ' <small class="muted">대기</small>'}</span>`).join('')}</div>` : '<p class="muted" style="margin:6px 0 0">아직 신청한 회원이 없음.</p>') + ((d[k] || []).length ? `<div class="dset"><small class="muted">이미 지정됨 · × 누르면 바로 빠짐</small> ${xns(sid, k, d[k])}</div>` : '') };
    return `<h4>${fmtDate(sid)} 공당 · 물당 신청 현황${ib(`회원들이 신청한 순서. 대기자의 신청은 선발되면 후보에 들어감. 경기 신청이 마감되면 이 창에서 신청자 중에서 확정할 수 있음.`)}</h4>
    <div class="panel pad"><b class="dk">⚽ 공 당번 신청 <small>${dutyReqs(s, 'ball').length}명</small></b>${lst('ball')}</div><div style="height:10px"></div>
    <div class="panel pad"><b class="dk">🥤 음료 당번 신청 <small>${dutyReqs(s, 'drink').length}명</small></b>${lst('drink')}</div>` }
  const rq = s.dutyReq || {}; const vol = kind => ps.filter(id => rq[kind]?.[id]);
  const row = kind => `<div class="dpick">${[...vol(kind), ...ps.filter(id => !rq[kind]?.[id])].map(id => `<button class="chip ${(d[kind] || []).includes(id) ? 'sel' : ''} ${rq[kind]?.[id] ? 'req' : ''}" data-act="dutytog" data-kind="${kind}" data-id="${id}">${rq[kind]?.[id] ? '🙋 ' : ''}${esc(pname(id))}</button>`).join('') || '<span class="muted">선발된 신청자가 없음.</span>'}</div>${vol(kind).length ? `<button class="btn sm" style="margin-top:8px" data-act="dutyfill" data-kind="${kind}" data-id="${sid}">🙋 신청자 ${vol(kind).length}명으로 지정</button>` : ''}`;
  return `<h4>${fmtDate(sid)} 공당 · 물당${ib(`선발된 신청자 중에서 눌러서 고르기. 🙋 표시는 직접 신청한 회원. 여러 명을 고를 수 있고, 다시 누르면 빠짐.`)}</h4>
    <div class="panel pad"><b class="dk">⚽ 공 당번 <small>${(d.ball || []).length}명</small></b>${row('ball')}</div><div style="height:10px"></div>
    <div class="panel pad"><b class="dk">🥤 음료 당번 <small>${(d.drink || []).length}명</small></b>${row('drink')}</div>`;
}
function parkSheet(sid) {
  const s = S.sessions[sid]; const list = parkApps(s).sort((a, b) => pname(a.pid).localeCompare(pname(b.pid), 'ko')); const ps = new Set(participants(s)); const win = s.parkWin || [];
  const P = parkPlan(s); const elig = P.cands; const exc = new Set(P.excluded), auto = new Set(P.auto);
  const spin = S.parkSpin && S.parkSpin.sid === sid;
  let h = `<h4>${fmtDate(sid)} 주차 추첨</h4><p>${P.auto.length ? `${P.auto.length}명 확정 + ` : ''}대상 ${elig.length}명 중 ${P.seats}명 추첨${ib('선발된 신청자만 추첨함. 신청자가 자리보다 많으면 지난 경기 당첨자는 추첨에서 빠지고, 자리가 남을 때만 지난 당첨자끼리 추첨함.')}</p>`;
  h += `<div class="panel plist ${spin ? 'spin' : ''}">${list.length ? list.map(a => { const ok = ps.has(a.pid) && !exc.has(a.pid); const w0 = win.includes(a.pid);
    return `<div class="prow ${ok ? '' : 'x'} ${w0 ? 'won' : ''} ${spin && S.parkSpin.hl === a.pid ? 'hl' : ''}"><div class="pnm"><b>${esc(pname(a.pid))}</b><small>${w0 ? '🎉 당첨' : !ps.has(a.pid) ? '신청 대기 중 · 선발되면 추첨 대상' : exc.has(a.pid) ? '지난 경기 당첨 · 이번엔 제외' : auto.has(a.pid) ? '자리 확정' : parkBanned(s, a.pid) && P.base.length > parkN(s) ? '지난 당첨 · 남는 자리 추첨' : '추첨 대상'}</small></div><span class="car">${esc(a.car)}</span><button class="btn sm" data-act="parkwin" data-id="${a.pid}">${w0 ? '당첨 취소' : '당첨'}</button><button class="btn sm danger" data-act="parkdel" data-id="${a.pid}" aria-label="삭제">×</button></div>` }).join('') : '<p class="empty">아직 주차 신청자가 없음.</p>'}</div>`;
  h += `<div class="panel pad" style="margin-top:10px"><b class="dk">직접 추가</b><div style="display:flex;gap:6px;flex-wrap:wrap"><input id="pk-nm" class="inp" style="flex:1;min-width:110px" type="text" list="pk-list" placeholder="이름"><datalist id="pk-list">${byName(participants(s)).map(id => `<option value="${esc(pname(id))}">`).join('')}</datalist><input id="pk-cr" class="inp" style="flex:1;min-width:110px" type="text" placeholder="차량번호"><button class="btn" data-act="parkadd" data-id="${sid}">추가</button></div></div>`;
  if (!applyClosed(s)) h += `<p class="note">마감 후 추첨할 수 있음.${ibm(`당첨자는 목록의 "당첨" 버튼으로 직접 정할 수도 있음.`)}</p>`;
  else h += `<div class="row" style="margin-top:12px"><button class="btn primary" data-act="parkdraw" data-id="${sid}" ${P.base.length && !spin ? '' : 'disabled'}>${win.length ? '🎲 다시 추첨' : `🎲 ${Math.min(PARK_SLOTS, P.base.length)}명 추첨하기`}</button></div>`;
  return h;
}
// 주차 추첨: 사다리타기. 위에 신청자, 아래에 '당첨' 칸을 무작위로 놓고 다리를 따라 내려가요.
function parkLadderMake(names, seats = PARK_SLOTS) { const n = names.length; const rows = Math.max(8, n * 2); const rungs = [];
  for (let r = 0; r < rows; r++) { if (n < 2) break; const c = Math.floor(Math.random() * (n - 1)); if (Math.random() < .85) rungs.push({ r, c }) } /* Firestore는 배열 안의 배열을 저장 못 함 → {r,c} */
  const slots = Array.from({ length: n }, (_, i) => i < Math.min(seats, n)); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]] }
  return { names, rows, rungs, slots, at: Date.now() } }
function parkLadderPaths(L, W, top, bot, pad = 40) { const n = L.names.length; const X = i => n < 2 ? W / 2 : pad + i * (W - pad * 2) / (n - 1); const ry = r => top + (bot - top) * (r + 1) / (L.rows + 1);
  return L.names.map((pid, c0) => { let c = c0; const pts = [[X(c), top]]; for (let r = 0; r < L.rows; r++) { const g = rungList(L).map(x => [x.r, x.c]).find(x => x[0] === r && (x[1] === c || x[1] === c - 1)); if (g) { const y = ry(r); pts.push([X(c), y]); c = g[1] === c ? c + 1 : c - 1; pts.push([X(c), y]) } } pts.push([X(c), bot]); return { pid, to: c, pts, win: !!L.slots[c] } }) }
const PL_COL = ['#C6FF3D', '#6EA8FF', '#FFB547', '#FF7A9A', '#7FE3F0', '#B9C3FF', '#F5C400', '#9BE8A0', '#FF9F6E', '#D9A6FF'];
function parkLadderSVG(s) { const L = s.parkLadder; if (!L) return ''; const n = L.names.length; const W = Math.max(320, n * 74), top = 46, bot = 46 + Math.max(220, L.rows * 22), H = bot + 50; const P = parkLadderPaths(L, W, top, bot);
  const X = i => n < 2 ? W / 2 : 40 + i * (W - 80) / (n - 1); const ry = r => top + (bot - top) * (r + 1) / (L.rows + 1);
  const len = pts => pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
  return `<svg class="pl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="주차 사다리 결과: ${P.filter(p => p.win).map(p => esc(pname(p.pid))).join(', ')} 당첨">
    ${L.names.map((_, i) => `<line x1="${X(i)}" y1="${top}" x2="${X(i)}" y2="${bot}" class="pl-v"/>`).join('')}
    ${rungList(L).map(({ r, c }) => `<line x1="${X(c)}" y1="${ry(r)}" x2="${X(c + 1)}" y2="${ry(r)}" class="pl-v"/>`).join('')}
    ${P.map((p, i) => { const l = len(p.pts).toFixed(0); return `<polyline points="${p.pts.map(q => q.join(',')).join(' ')}" fill="none" stroke="${PL_COL[i % PL_COL.length]}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" style="stroke-dasharray:${l};stroke-dashoffset:${l};animation:pl-draw 1.1s ease ${(i * .45).toFixed(2)}s forwards"/>` }).join('')}
    ${L.names.map((pid, i) => `<text x="${X(i)}" y="${top - 16}" text-anchor="middle" class="pl-nm" fill="${PL_COL[i % PL_COL.length]}">${esc(pname(pid))}</text>`).join('')}
    ${L.slots.map((w, i) => `<g><rect x="${X(i) - 30}" y="${bot + 10}" width="60" height="28" rx="8" class="${w ? 'pl-win' : 'pl-lose'}"/><text x="${X(i)}" y="${bot + 29}" text-anchor="middle" class="${w ? 'pl-wt' : 'pl-lt'}">${w ? '당첨' : '꽝'}</text></g>`).join('')}
  </svg>` }
function parkLadderSheet(sid) { const s = S.sessions[sid]; if (!s?.parkLadder) return '<p class="empty">사다리 결과가 없음.</p>'; const win = (s.parkWin || []);
  return `<h4>🚗 ${fmtDate(sid)} 주차 사다리</h4><div class="pl-wrap">${parkLadderSVG(s)}</div>${(s.parkLadder.auto || []).length ? `<p class="note" style="margin:8px 0 0">${s.parkLadder.auto.map(pname).map(esc).join(', ')} 님은 자리가 남아 바로 확정됐고, 남은 자리를 지난 경기 당첨자끼리 사다리로 정함.</p>` : ''}<div class="pl-res"><b>당첨</b>${win.map(id => `<span class="hp-pill win"><b>${esc(pname(id))}</b>${(s.park || {})[id]?.car ? `<small>${esc(s.park[id].car)}</small>` : ''}</span>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn primary" data-act="parkimg" data-id="${sid}" data-v="dl">이미지로 저장</button><button class="btn" data-act="parkimg" data-id="${sid}" data-v="share">이미지 공유</button></div>` }
async function drawParkImg(sid) { const s = S.sessions[sid]; const L = s.parkLadder; const n = L.names.length; const W = Math.max(760, n * 140), top = 150, bot = top + Math.max(360, L.rows * 34), H = bot + 220; const PD = 100; const P = parkLadderPaths(L, W, top, bot, PD);
  try { await document.fonts?.ready } catch { }
  const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'); g.scale(2, 2); const F = '"Noto Sans KR","Apple SD Gothic Neo",sans-serif';
  g.fillStyle = '#0B0D10'; g.fillRect(0, 0, W, H); g.fillStyle = '#C6FF3D'; g.font = `900 30px ${F}`; g.textAlign = 'left'; g.fillText(`${fmtDate(sid)} 주차 추첨`, 40, 64); g.fillStyle = '#9AA3AE'; g.font = `500 18px ${F}`; g.fillText(`${venueTxt(s) || ''} · 신청 ${n}명 · ${PARK_SLOTS}자리`, 40, 96);
  const X = i => n < 2 ? W / 2 : PD + i * (W - PD * 2) / (n - 1); const ry = r => top + (bot - top) * (r + 1) / (L.rows + 1);
  g.strokeStyle = '#3D4450'; g.lineWidth = 4; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(X(i), top); g.lineTo(X(i), bot); g.stroke() } rungList(L).forEach(({ r, c: cc }) => { g.beginPath(); g.moveTo(X(cc), ry(r)); g.lineTo(X(cc + 1), ry(r)); g.stroke() });
  P.forEach((p, i) => { g.strokeStyle = PL_COL[i % PL_COL.length]; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); p.pts.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.fillStyle = PL_COL[i % PL_COL.length]; g.font = `800 20px ${F}`; g.textAlign = 'center'; g.fillText(pname(p.pid), X(i), top - 16) });
  L.slots.forEach((w, i) => { g.fillStyle = w ? '#C6FF3D' : '#262B33'; rr(g, X(i) - 44, bot + 14, 88, 40, 10); g.fill(); g.fillStyle = w ? '#0B0D10' : '#9AA3AE'; g.font = `900 20px ${F}`; g.textAlign = 'center'; g.fillText(w ? '당첨' : '꽝', X(i), bot + 41) });
  g.textAlign = 'left'; g.fillStyle = '#F2F4F7'; g.font = `900 24px ${F}`; g.fillText('당첨', 40, bot + 110); let x = 110; (s.parkWin || []).forEach(id => { const tx = pname(id) + ((s.park || {})[id]?.car ? `  ${s.park[id].car}` : ''); g.font = `800 20px ${F}`; const w = g.measureText(tx).width + 28; g.fillStyle = '#C6FF3D'; rr(g, x, bot + 86, w, 36, 18); g.fill(); g.fillStyle = '#0B0D10'; g.fillText(tx, x + 14, bot + 110); x += w + 10 });
  g.fillStyle = '#5D6878'; g.font = `500 14px ${F}`; g.fillText('WEEKDAYS FUTSAL CLUB', 40, H - 28); return c }
async function drawParking(sid) {
  const s = S.sessions[sid]; const P = parkPlan(s); const elig = P.cands;
  if (!P.base.length) return; if ((s.parkWin || []).length && !confirm('이미 추첨 결과가 있음. 사다리를 다시 탈까요?')) return;
  const L = parkLadderMake(elig, P.seats); L.auto = P.auto; const win = [...P.auto, ...parkLadderPaths(L, 400, 0, 100).filter(p => p.win).map(p => p.pid)];
  if (await w(() => S.store.update(sp(sid), { parkWin: win, parkDrawAt: Date.now(), parkLadder: L }))) { S.sheet = { type: 'parkladder', sid }; render(); setTimeout(() => toast(`주차 당첨: ${win.map(pname).join(', ')}`), Math.min(6000, 1100 + elig.length * 450)) }
}


// 마감 후 역할 추천 (재정립: 반복은 기본값으로): 빈자리만 채움 — 운영자는 이번 시즌 운영 횟수 적은 순 · 출석 많은 순, 주장은 시즌 승점 높은 순, 당번은 자원한 사람
function autoRoles(s) { const ps = participants(s).filter(p => p && S.players[p] && !isGuest(p)); const up = {}; const SY = s.date.slice(0, 4);
  const past = Object.values(S.sessions).filter(x => x && x.date < s.date && x.date.startsWith(SY));
  const opN = p => past.filter(x => (x.ops || []).includes(p)).length, attN = p => past.filter(x => (x.applicants || []).includes(p)).length;
  const caps = TK(s).map(k => s.captains?.[k]).filter(Boolean); let ops = (s.ops || []).filter(p => p && S.players[p]);
  if (ops.length < nC(s)) { const add = ps.filter(p => !ops.includes(p) && !caps.includes(p)).sort((a, b) => opN(a) - opN(b) || attN(b) - attN(a)).slice(0, nC(s) - ops.length); if (add.length) { ops = [...ops, ...add]; up.ops = ops } }
  const miss = TK(s).filter(k => !s.captains?.[k]);
  if (miss.length) { const pts = Object.fromEntries(winRows(SY).rows.map(r => [r.id, r.pts])); const cand = ps.filter(p => !ops.includes(p) && !caps.includes(p)).sort((a, b) => (pts[b] || 0) - (pts[a] || 0) || attN(b) - attN(a));
    miss.forEach((k, i) => { if (cand[i]) { up['captains.' + k] = cand[i]; up['captainTokens.' + k] = rand() } }) }
  for (const k of ['ball', 'drink']) { if ((s.duty?.[k] || []).length) continue; const vol = ps.filter(p => s.dutyReq?.[k]?.[p]); if (!vol.length) continue; up['duty.' + k] = vol; if (k === 'drink') { const tk = drinkAssign(s, vol); if (tk) up.drinkTask = tk } }
  return up }

/* 공당·물당 처리 기록: 누가 언제 뽑기·다시 뽑기·직접 넣고 빼기·물품 재배정을 했는지 남김 (마스터 계정만 봄) */
function dutyLog(sid, kind, act, before, after, extra) { if (isTest()) return; const s = S.sessions[sid] || {}; const me = myPid();
  const e = { sid, kind, act, before: (before || []).slice(), after: (after || []).slice(), req: dutyReqs(s, kind), pool: dutyPool(s, kind).length, n: dutyN(s, kind), by: me || null, byName: me ? pname(me) : (S.me || '운영진'), at: Date.now(), ...(extra || {}) };
  S.store.add('dutyLog', e).catch(() => { }) }
const DLOG_ACT = { draw: '뽑기', redraw: '다시 뽑기', add: '직접 추가', del: '직접 제외', shuffle: '물품 다시 배정', auto: '추천으로 채우기' };
function dutyLogSheet(sh) { const L = sh.list; let h = `<h4>🔒 공당·물당 처리 기록 <small class="muted">${rxMd(sh.sid)} · 마스터 전용</small></h4>`;
  if (!L) return h + '<p class="muted">불러오는 중…</p>'; if (!L.length) return h + '<p class="muted">기록 없음. 이 기능(v0.6.58) 이후 처리부터 남음.</p>';
  const nm = ids => (ids || []).length ? ids.map(p => esc(pname(p))).join(', ') : '-'; const tm = t => { const d = new Date(t); return `${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}` };
  return h + `<div class="dlog">${L.map(e => `<div class="dlog-r ${['add', 'del'].includes(e.act) ? 'man' : ''}"><div class="dlog-h"><b>${e.kind === 'drink' ? '물당' : '공당'} · ${DLOG_ACT[e.act] || e.act}${e.who ? ` <em>${esc(pname(e.who))}</em>` : ''}</b><small class="tn">${tm(e.at)} · ${esc(e.byName || '-')}</small></div>
    <p>결과: <b>${nm(e.after)}</b>${e.task ? ` <small>(${Object.entries(e.task).map(([p, t]) => `${esc(pname(p))} ${esc(t)}`).join(' · ')})</small>` : ''}</p><p class="muted">이전: ${nm(e.before)} · 신청자 ${(e.req || []).length}명${(e.req || []).length ? `(${nm(e.req)})` : ''} · 후보 ${e.pool}명 · 인원 ${e.n}명</p></div>`).join('')}</div>` }

/* 0.6.121 지정 이름 옆 ×: 누르면 확인 없이 바로 빠짐 (구장 예약자 · 경기 운영자 · 공당 · 물당 · 주차 당첨 · 주장) */
function xCan() { return !!S.admin && !hiddenRO() }
function xb(sid, f, id) { return xCan() && id ? `<button type="button" class="xn-x" data-act="xdel" data-sid="${sid}" data-f="${f}" data-id="${id}" aria-label="${esc(pname(id))} 빼기" title="빼기">×</button>` : '' }
function xns(sid, f, ids, empty = '-') { const L = (ids || []).filter(p => p && S.players[p]); return L.length ? `<span class="xns">${L.map(id => `<span class="xn"><b>${esc(pname(id))}</b>${xb(sid, f, id)}</span>`).join('')}</span>` : empty }
async function xDel(sid, f, id) { const ss = S.sessions[sid]; if (!ss || !id) return; let up, lg = null;
  if (f.startsWith('cap:')) { const k = f.slice(4); if (ss.captains?.[k] !== id) return; up = { [`captains.${k}`]: null, [`captainTokens.${k}`]: null } }
  else if (f === 'ball' || f === 'drink') { const b0 = (ss.duty?.[f] || []).slice(); const nx = b0.filter(x => x !== id); up = { [`duty.${f}`]: nx }; if (f === 'drink' && drinkItems(ss).length) { const tk = drinkAssign(ss, nx, true); if (tk) up.drinkTask = tk } lg = [b0, nx] }
  else if (f === 'p0' || f === 'ops' || f === 'parkWin') { const a0 = ss[f] || []; up = { [f]: nC(ss) === 2 && f !== 'parkWin' ? a0.map(x => x === id ? '' : x) : a0.filter(x => x !== id) } }
  else return;
  if (await w(() => S.store.update(sp(sid), up), `${pname(id)} 님을 뺌.`) && lg) dutyLog(sid, f, 'del', lg[0], lg[1], { who: id }) }
