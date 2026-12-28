/* ───────── members (admin) ───────── */
/* ───────── 같은 이름 회원 합치기 (기록 데이터까지 한 사람으로) ───────── */
function dupGroups() { const g = {}; for (const [id, p] of Object.entries(S.players)) { const k = normName(p.name); if (k) (g[k] ??= []).push(id) } return Object.values(g).filter(a => a.length > 1) }
function refCount(id) { let n = 0; for (const s of Object.values(S.sessions)) { if (JSON.stringify(s).includes('"' + id + '"')) n++ } for (const e of Object.values(S.events)) if (e.scorer === id || e.assist === id) n++; return n }
function pickCanon(ids) { const rank = id => [S.authMap?.[id] ? 1 : 0, S.contacts?.[id]?.phone ? 1 : 0, refCount(id), -(S.players[id]?.createdAt || 9e15)]; return [...ids].sort((a, b) => { const A = rank(a), B = rank(b); for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return B[i] - A[i]; return 0 })[0] }
function remapSession(s, map) { const R = id => map[id] || id; const arr = a => Array.isArray(a) ? [...new Set(a.map(R))] : a; const keys = o => { if (!o || typeof o !== 'object') return o; const r = {}; for (const [k, v] of Object.entries(o)) { const nk = R(k); if (!(nk in r) || (v && (!r[nk] || (typeof v === 'number' && v < r[nk])))) r[nk] = v } return r };
  const out = {}; const put = (f, v) => { if (JSON.stringify(v) !== JSON.stringify(s[f])) out[f] = v };
  for (const f of ['applicants', 'waitlist', 'p0', 'ops', 'viewers', 'parkWin']) if (s[f]) put(f, arr(s[f]));
  if (s.captains) put('captains', Object.fromEntries(Object.entries(s.captains).map(([k, v]) => [k, v ? R(v) : v])));
  if (s.mom) put('mom', Object.fromEntries(Object.entries(s.mom).map(([k, v]) => [k, v ? R(v) : v])));
  if (s.teams) put('teams', Object.fromEntries(Object.entries(s.teams).map(([k, t]) => [k, { ...t, players: arr(t?.players || []) }])));
  if (Array.isArray(s.picks)) put('picks', s.picks.map(x => ({ ...x, p: R(x.p) })));
  if (s.pending?.p) put('pending', { ...s.pending, p: R(s.pending.p) });
  if (Array.isArray(s.apps)) { const seen = new Set(); put('apps', s.apps.filter(a => a).map(a => a.pid ? { ...a, pid: R(a.pid) } : a).sort((a, b) => (a.at || 0) - (b.at || 0)).filter(a => { if (!a.pid) return true; if (seen.has(a.pid)) return false; seen.add(a.pid); return true })) }
  for (const f of ['park', 'late', 'cancels']) if (s[f]) put(f, keys(s[f]));
  if (s.duty) put('duty', Object.fromEntries(Object.entries(s.duty).map(([k, v]) => [k, arr(v || [])])));
  if (s.dutyReq) put('dutyReq', Object.fromEntries(Object.entries(s.dutyReq).map(([k, v]) => [k, keys(v)])));
  if (s.mmCtl?.pid && map[s.mmCtl.pid]) put('mmCtl', { ...s.mmCtl, pid: R(s.mmCtl.pid) });
  return out }
/* 회원 합치기 핵심: map = { 지울id: 남길id } — 신청·팀·경기 기록·골·연락처·로그인·알림을 모두 옮기고 지울 쪽을 삭제 */
async function applyMerge(map) {
    for (const [sid, ss] of Object.entries(S.sessions)) { const up = remapSession(ss, map); if (Object.keys(up).length) await S.store.update(sp(sid), up);
      const q = S.q?.[sid]; if (q) for (const [qid, d] of Object.entries(q)) { const np = d.pid && map[d.pid]; if (!np) continue; if (q[np] || Object.values(q).some(x => x.pid === np)) { await S.store.del(sp(sid) + '/q/' + qid) } else if (qid === d.pid) { await S.store.set(sp(sid) + '/q/' + np, { ...d, pid: np }); await S.store.del(sp(sid) + '/q/' + qid) } else await S.store.update(sp(sid) + '/q/' + qid, { pid: np }) } }
    for (const d of Object.keys(map)) { const evs = new Map(); Object.entries(S.events).forEach(([id, e]) => { if (e.scorer === d || e.assist === d) evs.set(id, e) });
      for (const f of ['scorer', 'assist']) { try { (await S.store.query('events', [[f, '==', d]])).forEach(e => evs.set(e.id, e)) } catch { } }
      for (const [id, e] of evs) { const up = {}; if (e.scorer === d) up.scorer = map[d]; if (e.assist === d) up.assist = map[d]; if (Object.keys(up).length) await S.store.update('events/' + id, up) }
      const c = map[d]; const P = S.players[c] || {}, D = S.players[d] || {}; const order = ['staff', 'special', 'active', 'guest', 'dormant', 'left', 'expelled']; const st = [mstatus(P), mstatus(D)].sort((a, b) => order.indexOf(a) - order.indexOf(b))[0];
      await S.store.update('players/' + c, { status: st, staff: st === 'staff', guest: st === 'guest', createdAt: Math.min(P.createdAt || 9e15, D.createdAt || 9e15) });
      const cc = S.contacts?.[c] || {}, dc = S.contacts?.[d]; if (dc) { const m = { ...dc, ...Object.fromEntries(Object.entries(cc).filter(([, v]) => v)) }; await S.store.set('contacts/' + c, m); await S.store.del('contacts/' + d) }
      for (const col of ['auth', 'notifPrefs']) { try { const dv = await S.store.get(col + '/' + d); if (dv) { const cv = await S.store.get(col + '/' + c); if (!cv) await S.store.set(col + '/' + c, dv); await S.store.del(col + '/' + d) } } catch { } }
      try { for (const t of await S.store.query('pushTokens', [['pid', '==', d]])) await S.store.update('pushTokens/' + t.id, { pid: c }) } catch { }
      await S.store.del('players/' + d) } }
async function mergeDups() { const groups = dupGroups(); if (!groups.length) { toast('같은 이름의 회원이 없음.'); return }
  const plan = groups.map(ids => { const c = pickCanon(ids); return { canon: c, dups: ids.filter(x => x !== c) } }); const map = {}; plan.forEach(g => g.dups.forEach(d => map[d] = g.canon));
  if (!confirm(`같은 이름 회원 ${plan.length}명을 한 사람으로 합칠까요?\n${plan.map(g => `· ${S.players[g.canon].name} (${g.dups.length + 1}개 → 1개)`).join('\n')}\n\n신청·팀·경기 기록·골/도움·연락처가 모두 합쳐지고, 되돌릴 수 없음.`)) return;
  S.merging = true; toast('합치는 중… 잠시만 기다리기.');
  const ok = await w(() => applyMerge(map));
  S.merging = false; if (ok) toast(`${plan.length}명의 중복 회원을 합침.`); render() }
const MSTAT = { staff: '운영진', special: '특별회원', active: '정회원', dormant: '장불회원', guest: '게스트', left: '탈퇴', expelled: '제명' };
const GONE = new Set(['left', 'expelled']); const OUTST = new Set(['dormant', 'left', 'expelled']); // 탈퇴·제명: 로그인 불가, 신청·명단에서 빠지고 회원 정보와 지난 기록은 남음
const isGone = p => GONE.has(mstatus(p)); const isOut = p => OUTST.has(mstatus(p));
const MISS_N = 10; // 정회원이 이만큼 연속으로 불참하면 회원 관리에서 표시함
function missStreaks() { const { ids, E } = attEntries('all'); const o = {}; Object.entries(S.players).forEach(([id, p]) => { if (mstatus(p) !== 'active') return; const first = ids.find(d => (E[d] || []).includes(id)) || ''; const cr = p.createdAt ? tsDay(p.createdAt) : ''; const c0 = first && cr ? (first < cr ? first : cr) : first || cr; let n = 0; for (let i = ids.length - 1; i >= 0; i--) { if (c0 && ids[i] < c0) break; if ((E[ids[i]] || []).includes(id)) break; n++ } o[id] = n }); return o } // 운영진·특별회원은 운영모드에 들어갈 수 있음. (신청 0순위는 경기별 구장 예약자·경기 운영자만)
function mstatus(p) { const st = p?.status || (p?.guest ? 'guest' : 'active'); return st === 'active' && p?.staff ? 'staff' : st }
function stopAdminWatch() { for (const k of ['unsubAuth', 'unsubContacts', 'unRules']) { try { S[k]?.() } catch { } S[k] = null } }
function watchContacts() { if (!S.admin || S.unsubContacts || !S.store) return; S.unsubAuth = S.store.watchCol('auth', docs => { const o = {}; docs.forEach(d => o[d.id] = true); S.authMap = o; render() }); S.unsubContacts = S.store.watchCol('contacts', docs => { const o = {}; docs.forEach(d => { const { id, ...r } = d; o[id] = r }); S.contacts = o; render() }) }
function memberRows() {
  const st = {}; for (const r of playerStats()) st[r.id] = r;
  const last = {}; for (const [sid, s] of Object.entries(S.sessions)) { if (!sessMatches(sid).some(m => m.status === 'done')) continue; for (const k of KEYS) for (const id of teamPlayers(s, k)) if (!last[id] || last[id] < sid) last[id] = sid }
  const AT = {}; attRows('all').rows.forEach(r => AT[r.id] = r); const CM = capMap();
  return Object.entries(S.players).map(([id, p]) => ({ att: AT[id]?.n || 0, attr: Math.round((AT[id]?.rate || 0) * 100), attLast: AT[id]?.last || '', caps: CM[id]?.length || 0, capLast: CM[id]?.[0].sid || '', id, name: p.name, status: mstatus(p), phone: S.contacts?.[id]?.phone || '', memo: S.contacts?.[id]?.memo || '', days: st[id]?.days || 0, g: st[id]?.g || 0, a: st[id]?.a || 0, last: last[id] || '', created: p.createdAt || 0 }));
}
const MCOLS = [
  ['name', '이름', r => r.name, 't'], ['status', '회원 유형', r => MSTAT[r.status] || r.status, 't'],
  ['login', '로그인', r => S.authMap?.[r.id] ? '등록됨' : '미등록', 't'], ['birth', '생년월일', r => S.contacts?.[r.id]?.birth || '', 't'], ['phone', '연락처', r => r.phone || '', 't'],
  ['memo', '메모', r => r.memo || '', 't'], ['days', '참가', r => r.days || 0, 'n'], ['last', '최근 참가', r => r.last || '', 't'], ['att', '출석', r => r.att || 0, 'n'], ['attr', '출석률', r => r.attr || 0, 'n'], ['attLast', '최근 출석', r => r.attLast || '', 't'], ['capLast', '최근 주장', r => r.capLast || '', 't']];
const mcol = k => MCOLS.find(c => c[0] === k);
function mApplyCols(rows) { const F = S.colF || {}; for (const [k, vals] of Object.entries(F)) { if (!vals) continue; const c = mcol(k); const set = new Set(vals); rows = rows.filter(r => set.has(String(c[2](r)))) }
  const so = S.colSort || { k: 'name', d: 1 }; const c = mcol(so.k) || MCOLS[0]; const g = c[2];
  return rows.sort((a, b) => { const x = g(a), y = g(b); if (c[3] === 'n') return (x - y) * so.d; if (x === '' && y !== '') return 1; if (y === '' && x !== '') return -1; return String(x).localeCompare(String(y), 'ko', { numeric: true }) * so.d }) }
function mTh(k, cls) { const c = mcol(k); const so = S.colSort || { k: 'name', d: 1 }; const on = !!S.colF?.[k]; const sorted = so.k === k;
  return `<th class="${cls || ''}"><button class="thf ${on ? 'on' : ''} ${sorted ? 'sorted' : ''}" data-act="colf" data-k="${k}" aria-label="${c[1]} 정렬·필터">${c[1]}<i>${sorted ? (so.d > 0 ? '▲' : '▼') : ''}${on ? '●' : '▾'}</i></button></th>` }
function colFilterSheet(k) { const c = mcol(k); const all = memberRows(); const cnt = {}; all.forEach(r => { const v = String(c[2](r)); cnt[v] = (cnt[v] || 0) + 1 });
  let vals = Object.keys(cnt).sort((a, b) => c[3] === 'n' ? b - a : (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b, 'ko', { numeric: true })));
  const tmp = S.colTmp; const q = (S.colQ || '').trim(); const shown = q ? vals.filter(v => v.includes(q)) : vals;
  return `<h4>${c[1]}</h4><div class="cf-sort"><button class="btn sm" data-act="colsort" data-k="${k}" data-d="1">${c[3] === 'n' ? '작은 수부터 ▲' : '오름차순 ▲ (ㄱ→ㅎ)'}</button><button class="btn sm" data-act="colsort" data-k="${k}" data-d="-1">${c[3] === 'n' ? '큰 수부터 ▼' : '내림차순 ▼ (ㅎ→ㄱ)'}</button></div>
    <input class="inp" type="search" placeholder="값 검색" value="${esc(S.colQ || '')}" data-in="colq" style="margin:10px 0 6px">
    <div class="cf-all"><button class="linkbtn" data-act="colall">모두 선택</button><button class="linkbtn" data-act="colnone">모두 해제</button><span class="muted">${tmp.length}/${vals.length}개 선택</span></div>
    <div class="cf-list">${shown.map(v => `<label class="cf-item"><input type="checkbox" data-in="colfv" value="${esc(v)}" ${tmp.includes(v) ? 'checked' : ''}><span>${v === '' ? '<i class="muted">(비어 있음)</i>' : esc(v)}</span><small>${cnt[v]}</small></label>`).join('') || '<p class="muted">맞는 값이 없음.</p>'}</div>
    <div class="row" style="margin-top:12px"><button class="btn" data-act="colclear" data-k="${k}">필터 해제</button><button class="btn primary" data-act="colapply" data-k="${k}" ${tmp.length ? '' : 'disabled'}>적용</button></div>` }
/* 모바일 회원 관리: 목록은 이름 · 회원 유형 · 상세보기만, 나머지는 이 팝업에서 보고 고침 (칸을 고치면 바로 저장) */
function mDetailSheet(id) { const p = S.players[id]; if (!p) return '<p class="empty">회원 정보가 없음.</p>'; const r = memberRows().find(x => x.id === id) || {}; const c = S.contacts?.[id] || {}; const st = mstatus(p); const ms = missStreaks()[id] || 0;
  const fd = (l, v) => `<div class="md-f"><span>${l}</span><div>${v}</div></div>`;
  return `<h4>${esc(p.name)}${ms >= MISS_N ? ` <small class="ml-warn">⚠️ ${ms}회 연속 불참</small>` : ''}</h4><div class="mdet">
    ${fd('이름', `<input class="inp" type="text" value="${esc(p.name)}" data-in="mcell" data-id="${id}" data-f="name">`)}
    ${fd('회원 유형', `<select class="inp st-${st}" data-in="mcell" data-id="${id}" data-f="status">${Object.entries(MSTAT).map(([k, n]) => `<option value="${k}" ${st === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}
    ${fd('로그인', S.authMap?.[id] ? `<span class="muted">등록됨</span> <button class="btn sm" data-act="pinreset" data-id="${id}">초기화</button>` : '<span class="muted">미등록</span>')}
    ${fd('생년월일', `<input class="inp" type="text" inputmode="numeric" maxlength="8" value="${esc(c.birth || '')}" placeholder="예: 900101" data-in="mcell" data-id="${id}" data-f="birth">`)}
    ${fd('연락처', `<div class="md-tel"><input class="inp" type="tel" value="${esc(c.phone || '')}" placeholder="010-0000-0000" data-in="mcell" data-id="${id}" data-f="phone">${c.phone ? `<a class="btn sm" href="tel:${esc(c.phone.replace(/[^0-9+]/g, ''))}">📞 전화</a>` : ''}</div>`)}
    ${fd('메모', `<input class="inp" type="text" value="${esc(c.memo || '')}" placeholder="메모" data-in="mcell" data-id="${id}" data-f="memo">`)}
    ${fd('출석', `<button class="btn sm" data-act="attp" data-id="${id}">${r.att || 0}회 · 출석률 ${r.attr || 0}% ›</button>`)}
    ${fd('최근 출석', r.attLast ? r.attLast.replace(/-/g, '.') : '-')}
    ${fd('주장', `<button class="btn sm" data-act="caph" data-id="${id}">${r.caps ? `${r.caps}회 · 최근 ${r.capLast.replace(/-/g, '.')}` : '이력 없음'} ›</button>`)}
  </div><div class="row" style="margin-top:14px"><button class="btn danger" data-act="mdel" data-id="${id}">회원 삭제</button></div>` }
function viewMembers() { const mv = ['att', 'out'].includes(S.memv) ? S.memv : 'list'; const nOut = Object.values(S.players).filter(isGone).length; const tg = subnav([['list', '회원 관리'], ['att', '출석 관리'], ['out', `탈퇴·제명${nOut ? ' ' + nOut : ''}`]], mv, 'memv'); if (mv === 'att') return tg + viewAttendance(); if (mv === 'out') return tg + viewOut(); return tg + viewMembers0() }
function viewOut() { const ids = Object.keys(S.players).filter(id => isGone(S.players[id])).sort((a, b) => (S.players[b].outAt || '').localeCompare(S.players[a].outAt || '') || pname(a).localeCompare(pname(b), 'ko'));
  const cand = byName(Object.keys(S.players).filter(id => !isGone(S.players[id]))); const AT = {}; attRows('all').rows.forEach(r => AT[r.id] = r); const kd = S.outKind || 'left';
  return `<section class="panel pad out-add"><h3 class="stl-h">탈퇴 · 제명 등록${ib(`등록하면 로그인할 수 없고, 신청·명단에서 빠짐. 회원 정보와 지난 경기 기록은 그대로 남음.`)}</h3>
    <div class="out-f"><input id="out-name" class="inp" list="out-list" placeholder="회원 이름"><datalist id="out-list">${cand.map(id => `<option value="${esc(pname(id))}">`).join('')}</datalist>
    <span class="stl-seg" role="group">${['left', 'expelled'].map(k => `<button class="${kd === k ? 'on' : ''}" data-act="outkind" data-v="${k}" aria-pressed="${kd === k}">${MSTAT[k]}</button>`).join('')}</span>
    <input id="out-date" class="inp" type="date" value="${today()}" aria-label="처리일"><input id="out-why" class="inp" placeholder="사유 (운영진만 보임)"><button class="btn sm primary" data-act="outadd">등록</button></div></section>
  ${ids.length ? `<div class="panel sheetwrap" style="margin-top:12px"><table class="grid out-tbl"><thead><tr><th>이름</th><th>구분</th><th>처리일</th><th>사유</th><th>연락처</th><th>출석</th><th>최근 출석</th><th>관리</th></tr></thead><tbody>
    ${ids.map(id => { const p = S.players[id], c = S.contacts?.[id] || {}, st = mstatus(p); return `<tr class="out-${st}"><td><b>${esc(p.name)}</b></td><td><span class="out-tag ${st}">${MSTAT[st]}</span></td><td><input class="cell" type="date" value="${esc(p.outAt || '')}" data-in="outcell" data-id="${id}" data-f="outAt" style="width:140px"></td><td><input class="cell w-memo" type="text" value="${esc(c.outReason || '')}" placeholder="사유" data-in="outcell" data-id="${id}" data-f="outReason"></td><td>${esc(c.phone || '')}</td><td class="num">${AT[id]?.n || 0}회</td><td class="num">${AT[id]?.last ? AT[id].last.slice(2).replace(/-/g, '.') : '-'}</td><td class="acts"><button class="btn sm" data-act="outundo" data-id="${id}">정회원으로 되돌리기</button></td></tr>` }).join('')}</tbody></table></div>`
  : '<div class="panel" style="margin-top:12px"><p class="empty">탈퇴·제명 처리된 회원이 없음.</p></div>'}
  ${ibm(`탈퇴·제명 회원은 회원 관리의 '전체' 목록에서 빠지고, 위 표에서만 관리함. 되돌리면 다시 로그인할 수 있음.`)}` }
function viewMembers0() {
  const q = (S.mq || '').trim(); const f = S.mstat || 'all';
  const allRows = memberRows(); let rows = allRows.filter(r => !GONE.has(r.status)); const cnt = k => allRows.filter(r => r.status === k).length; const MS = missStreaks(); const nMiss = Object.values(MS).filter(n => n >= MISS_N).length;
  if (f === 'miss') rows = rows.filter(r => (MS[r.id] || 0) >= MISS_N); else if (f !== 'all') rows = allRows.filter(r => r.status === f);
  if (q) rows = rows.filter(r => r.name.includes(q) || r.phone.replace(/-/g, '').includes(q.replace(/-/g, '')) || r.memo.includes(q));
  rows = mApplyCols(rows); const fk = Object.keys(S.colF || {}).filter(k => S.colF[k]);
  let h = `<div class="mg-top subact"><h2 style="margin:0">회원 ${allRows.filter(r => !GONE.has(r.status)).length}명</h2><div class="row" style="flex-wrap:nowrap"><button class="btn sm" data-act="mbulk">명단 붙여넣기</button><button class="btn sm" data-act="mcsv">CSV 저장</button><button class="btn primary sm" data-act="madd">＋ 회원 추가</button></div></div>
  <div class="mtools"><input class="inp" type="search" id="mq" placeholder="이름, 연락처, 메모 검색" value="${esc(q)}" data-in="mq">
  <div class="seg">${[['all', `전체 ${allRows.filter(r => !GONE.has(r.status)).length}`], ...Object.entries(MSTAT).filter(([k]) => !GONE.has(k)).map(([k, n]) => [k, `${n} ${cnt(k)}`]), ...(nMiss ? [['miss', `⚠️ ${MISS_N}회 연속 불참 ${nMiss}`]] : [])].map(([k, n]) => `<button role="tab" data-act="mstat" data-k="${k}" aria-selected="${f === k}">${n}</button>`).join('')}</div>
</div>${fk.length || S.colSort ? `<div class="cf-bar">${fk.map(k => `<button class="chip sel" data-act="colclear" data-k="${k}">${mcol(k)[1]}: ${S.colF[k].length > 2 ? S.colF[k].slice(0, 2).map(v => esc(v || '(빈칸)')).join(', ') + ` 외 ${S.colF[k].length - 2}` : S.colF[k].map(v => esc(v || '(빈칸)')).join(', ')} ✕</button>`).join('')}${S.colSort ? `<span class="chip">정렬: ${mcol(S.colSort.k)[1]} ${S.colSort.d > 0 ? '▲' : '▼'}</span>` : ''}<button class="linkbtn" data-act="colreset">모두 초기화</button><span class="muted">${rows.length}명 표시</span></div>` : ''}`;
  { const dg = dupGroups(); if (dg.length) h += `<div class="panel pad dupbar"><div><b>⚠️ 같은 이름 회원 ${dg.length}명</b><p class="note" style="margin:4px 0 0">${dg.map(ids => esc(S.players[ids[0]].name) + ` ×${ids.length}`).join(', ')}${ibm(`한 사람으로 합치면 신청·팀·경기 기록·골/도움·연락처가 모두 합쳐짐.`)}</p></div><button class="btn primary" data-act="mergedups" ${S.merging ? 'disabled' : ''}>${S.merging ? '합치는 중…' : '한 사람으로 합치기'}</button></div>` }
  const nsel = Object.values(S.msel || {}).filter(Boolean).length;
  if (nsel) h += `<div class="bulkbar"><b>${nsel}명 선택</b><button class="btn sm" data-act="mselclear">선택 해제</button><button class="btn sm danger" data-act="mbulkdel">선택 삭제</button></div>`;
  if (!rows.length) return h + `<div class="panel"><p class="empty">${q || fk.length ? '조건에 맞는 회원이 없음.' : '회원이 없음. 회원 추가나 명단 붙여넣기로 등록하기.'}</p></div>`;
  h += `<div class="panel sheetwrap memwrap"><table class="grid"><thead><tr><th class="ck"><input type="checkbox" class="staffck" data-in="mselall" aria-label="모두 선택" ${rows.length && rows.every(r => S.msel?.[r.id]) ? 'checked' : ''}></th>${mTh('name', 'stick')}${mTh('status')}${mTh('login')}${mTh('birth')}${mTh('phone')}${mTh('memo')}${mTh('att')}${mTh('attr')}${mTh('attLast')}${mTh('capLast')}<th>관리</th></tr></thead><tbody>
  ${rows.map(r => `<tr class="${S.msel?.[r.id] ? 'msel' : ''} ${(MS[r.id] || 0) >= MISS_N ? 'miss10' : ''}" ${(MS[r.id] || 0) >= MISS_N ? `title="${MS[r.id]}회 연속 불참"` : ''}><td class="ck"><input type="checkbox" class="staffck" data-in="msel" data-id="${r.id}" ${S.msel?.[r.id] ? 'checked' : ''} aria-label="${esc(r.name)} 선택"></td><td class="stick"><div class="nmcell ${(MS[r.id] || 0) >= MISS_N ? 'miss' : ''}"><input class="cell w-name" type="text" value="${esc(r.name)}" data-in="mcell" data-id="${r.id}" data-f="name" ${(MS[r.id] || 0) >= MISS_N ? `style="width:calc(${[...r.name].reduce((a, ch) => a + (/[가-힣]/.test(ch) ? 1.05 : .62), 0).toFixed(2)}em + 14px)"` : ''}>${(MS[r.id] || 0) >= MISS_N ? `<button type="button" class="misswarn" data-tip="${MS[r.id]}회 연속 불참" aria-label="${MS[r.id]}회 연속 불참" title="${MS[r.id]}회 연속 불참">⚠️</button>` : ''}</div></td>
    <td><select class="cell w-st st-${r.status}" data-in="mcell" data-id="${r.id}" data-f="status">${Object.entries(MSTAT).map(([k, n]) => `<option value="${k}" ${r.status === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
    <td>${S.authMap?.[r.id] ? `<span class="muted" style="font-size:12px">등록됨</span> <button class="btn sm" data-act="pinreset" data-id="${r.id}">초기화</button>` : '<span class="muted" style="font-size:12px">미등록</span>'}</td>
    <td><input class="cell w-num" type="text" inputmode="numeric" maxlength="8" value="${esc(S.contacts?.[r.id]?.birth || '')}" placeholder="-" data-in="mcell" data-id="${r.id}" data-f="birth" style="width:84px"></td>
    <td><div class="telcell"><input class="cell w-tel" type="tel" value="${esc(r.phone)}" placeholder="010-0000-0000" data-in="mcell" data-id="${r.id}" data-f="phone">${r.phone ? `<a class="tel" href="tel:${esc(r.phone.replace(/[^0-9+]/g, ''))}" aria-label="${esc(r.name)}에게 전화">📞</a>` : ''}</div></td>
    <td><input class="cell w-memo" type="text" value="${esc(r.memo)}" title="${esc(r.memo)}" placeholder="메모" data-in="mcell" data-id="${r.id}" data-f="memo"></td>
    <td class="num"><button class="attcell" data-act="attp" data-id="${r.id}"><b>${r.att}</b>회</button></td><td class="num"><div class="att-rate sm"><div class="att-bar"><i style="width:${r.attr}%"></i></div><span>${r.attr}%</span></div></td><td class="num">${r.attLast ? r.attLast.slice(5).replace('-', '.') : '-'}</td><td class="num"><button class="attcell" data-act="caph" data-id="${r.id}" title="주장 이력 보기">${r.caps ? `<b>${rxMd(r.capLast)}</b> · ${r.caps}회` : '<span class="muted">없음</span>'}</button></td>
    <td class="acts"><button class="btn sm danger" data-act="mdel" data-id="${r.id}">삭제</button></td></tr>`).join('')}</tbody></table></div>
  <div class="mlist">${rows.map(r => { const ms = (MS[r.id] || 0) >= MISS_N; return `<div class="ml-row ${ms ? 'miss10' : ''}"><b class="ml-nm">${esc(r.name)}${ms ? `<i class="ml-warn" title="${MS[r.id]}회 연속 불참">⚠️</i>` : ''}</b><span class="ml-st st-${r.status}">${MSTAT[r.status] || r.status}</span><button class="btn sm" data-act="mdetail" data-id="${r.id}">상세보기</button></div>` }).join('')}</div>
  ${ibm(`칸을 눌러 바로 고치면 저장됨. 회원 유형: 운영진(운영모드) · 특별회원(일반 모드) · 정회원 · 장불회원(쉬는 회원, 신청·명단에서 빠짐) · 게스트. 장불회원으로 바꿔도 지난 기록은 그대로 남음. 탈퇴·제명은 위 '탈퇴·제명' 메뉴에서 관리함. 정회원이 ${MISS_N}회 연속 불참하면 줄이 주황색이 되고 이름 옆에 ⚠️가 뜸. ⚠️를 누르거나 마우스를 올리면 몇 회 연속 불참인지 보임. 연락처와 메모는 운영모드에서만 보임.`)}`;
  return h;
}
function parseMemberLines(txt) {
  const out = []; for (const line of txt.split(/\r?\n/)) { const l = line.trim(); if (!l) continue; const ph = (l.match(/01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}/) || [])[0] || '';
    const guest = /\(\s*게\s*\)/.test(l); const name = l.replace(ph, '').replace(/\(\s*게\s*\)/g, '').replace(/^\s*\d+[.)]\s*/, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/)[0] || '';
    const rest = l.replace(ph, ''); const mm = rest.match(/^\s*(?:\d+[.)]\s*)?([\p{L}]+?)\s*(\d{2}(?:\d{2}){0,2})?\s*(?:\(\s*게\s*\))?\s*$/u); const birth = mm && mm[2] ? mm[2] : '';
    const nm = mm ? mm[1] : name;
    if (nm) out.push({ name: nm.slice(0, 20), phone: ph.replace(/[\s.]/g, '-').replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3'), guest, birth }) }
  return out;
}
async function saveMember(m) {
  let id = findPlayer(m.name);
  if (!id) id = await S.store.add('players', { name: m.name, guest: !!m.guest, status: m.guest ? 'guest' : 'active', createdAt: Date.now() });
  if (m.phone || m.memo || m.birth) await S.store.set('contacts/' + id, { ...(S.contacts?.[id] || {}), ...(m.phone ? { phone: m.phone } : {}), ...(m.memo ? { memo: m.memo } : {}), ...(m.birth ? { birth: m.birth } : {}) });
  return id;
}
async function exportMembersCSV() {
  const rows = memberRows().sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\ufeff' + [['이름', '회원 유형', '연락처', '메모', '출석', '출석률(%)', '최근 출석', '골'], ...rows.map(r => [r.name, MSTAT[r.status], r.phone, r.memo, r.att, r.attr, r.attLast, r.g])].map(r => r.map(q).join(',')).join('\n');
  const name = `WD_FUTSAL_회원명단_${today().replace(/-/g, '')}.csv`; const blob = new Blob([csv], { type: 'text/csv' });
  if (S.store?.dl) { try { await S.store.dl.save({ filename: name, data: blob }); toast('회원 명단을 저장함.') } catch (e) { if (e?.code !== 'declined') toast('이 화면에서는 저장할 수 없음.') } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000); toast('회원 명단을 저장함.');
}

async function sendChat() { if (isMaster()) { const i = document.getElementById('chatin'); if (i) i.value = ''; return } if (!S.admin && !myTeam(cur()) && quietView()) return;
  const inp = document.getElementById('chatin'); if (!inp) return; const text = inp.value.trim(); if (!text) return;
  const mk = myTeam(cur()); let name = mk ? pname(cur().captains[mk]) : S.admin ? (S.me || '운영진') : S.me;
  if (!name) { const n = prompt('채팅에 표시할 이름을 입력하기'); if (!n || !n.trim()) return; S.me = n.trim().slice(0, 12); save('me', S.me); name = S.me }
  /* 0.6.139 앞 메시지의 서버 응답을 기다리느라 다음 메시지가 막히지 않게 함. 응답이 늦으면 연결을 다시 붙임 (메시지는 기기에 남아 있다가 자동으로 전송됨) */
  inp.value = ''; inp.focus(); const slow = setTimeout(() => { toast('인터넷 연결이 느림. 메시지는 연결되면 자동으로 전송됨.'); S.store.reconnect?.() }, 6000);
  const sent = await w(() => S.store.add(sp(S.sid) + '/chat', { name, uid: myUid(), team: mk || null, admin: !mk && S.admin, text: text.slice(0, 300), at: Math.round(nowS()) })); clearTimeout(slow);
  if (!sent) { const i2 = document.getElementById('chatin'); if (i2 && !i2.value) i2.value = text }
}
document.addEventListener('pointerdown', e => { if (e.target.closest?.('[data-act="apply"]')) S.applyTap = { srv: nowS(), local: Date.now() } }, { capture: true, passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ap-pin') { e.preventDefault(); document.querySelector('[data-act=adminpinok]')?.click(); return } if (e.key === 'Enter' && e.target.dataset?.act === 'gohome') { e.target.click(); return } if (e.key === 'Enter' && (e.target.id === 'lg-pin' || e.target.id === 'lg-name')) { e.preventDefault(); document.querySelector('[data-act=login]')?.click(); return } if (e.target.id !== 'chatin' || e.key !== 'Enter' || e.shiftKey) return; e.preventDefault();
  if (e.isComposing) { S.sendAfterCompose = true; setTimeout(() => { if (!S.sendAfterCompose) return; document.getElementById('chatin')?.blur(); setTimeout(() => { if (S.sendAfterCompose) { S.sendAfterCompose = false; S.composing = false; sendChat() } }, 60) }, 250); return } /* 조합 끝 신호가 오지 않는 키보드도 전송되게 */ sendChat() }, true);
document.addEventListener('scroll', e => { const t = e.target; if (t && t.classList && t.classList.contains('msgs') && !S.autoScrolling) S.chatUp = t.scrollHeight - t.scrollTop - t.clientHeight > 40 }, true);
document.addEventListener('input', e => { if (e.target.dataset?.in === 'pnq') { S.pnQ = e.target.value; const tmp = document.createElement('div'); tmp.innerHTML = pushComposer(); for (const sel of ['.pnchips', '.chotabs', '.chotools']) { const nl = tmp.querySelector(sel), ol = document.querySelector(sel); if (nl && ol) ol.replaceWith(nl); else if (ol && !nl) ol.remove(); else if (nl && !ol) document.querySelector('.pnchips')?.after(nl) } return }
  if (e.target.dataset?.in === 'colq' && S.sheet?.type === 'colf') { S.colQ = e.target.value; const tmp = document.createElement('div'); tmp.innerHTML = colFilterSheet(S.sheet.k); const nl = tmp.querySelector('.cf-list'), ol = document.querySelector('.cf-list'); if (nl && ol) ol.replaceWith(nl); return }
  if (/-name$/.test(e.target.id || '')) document.querySelectorAll('.lgerr').forEach(x => x.hidden = true); if (e.target.classList?.contains('pin')) { const v = e.target.value.replace(/\D/g, ''); if (v !== e.target.value) e.target.value = v } }, true);
document.addEventListener('compositionstart', e => { if (e.target.id === 'chatin') S.composing = true });
document.addEventListener('compositionend', e => { if (e.target.id !== 'chatin') return; S.composing = false;
  if (S.sendAfterCompose) { S.sendAfterCompose = false; setTimeout(sendChat, 0) } else if (S.pending) setTimeout(() => { if (!S.composing) render() }, 0) });
