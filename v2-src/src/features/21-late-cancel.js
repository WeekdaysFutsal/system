/* ───────── late cancel (3순위) ───────── */
function fmtTSh(ms) { const t = fmtTS(ms); const [d, hm] = t.split(' '); const [hms, fr] = hm.split('.'); return `<span class="ts"><span class="tsd">${d} </span><b>${hms}</b><small>.${fr}</small></span>` }
// 신청 시각: 서버 시각은 마이크로초(소수점 6자리)까지, 그 외는 밀리초(3자리)까지 보여 줘요
function fmtTS(ms) { const d = new Date(Math.floor(ms)); const us = Math.round((ms - Math.floor(ms)) * 1000); return `${d.getMonth() + 1}.${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}${Number.isInteger(ms) ? '' : String(Math.min(us, 999)).padStart(3, '0')}` }
// 마감 후 취소: 구장과 상관없이 바로 앞 경기에서 마감 후 취소했으면 이번 경기에서 맨 뒤 순위
function lateSet(s) { const p = prevAnyId(s); return new Set(Object.entries((p && S.sessions[p].late) || {}).filter(([, v]) => v).map(([k]) => k)) }
// 팀 확정 후 불참 교체: 불참자는 마감 후 취소(다음 경기 3순위)로 기록하고, 같은 팀 같은 자리에 회원 또는 게스트를 넣어요.
function substSheet() { const s = cur(); const f = S.subst ||= { mode: 'member' }; const inTeams = new Set(TK(s).flatMap(k => teamPlayers(s, k)));
  const pool = byName(Object.keys(S.players).filter(id => !inTeams.has(id) && !isGone(S.players[id]) && !S.players[id]?.guest));
  return `<h4>🔁 불참 교체</h4><p>불참하는 사람을 고르고, 대신 들어올 사람을 정하기. 불참자는 <b>마감 후 취소</b>로 처리돼 다음 경기 신청 때 3순위가 됨.</p>
  <h5 class="sb-h">① 불참하는 사람</h5><div class="sb-teams" style="--n:${nT(s)}">${TK(s).map(k => { const t = team(s, k); return `<div class="sb-col" style="--tc:${t.color};--ti:${inkOn(t.color)}"><b class="sb-tn">${esc(t.name)}</b>${teamPlayers(s, k).map(id => `<button class="sb-p ${f.out === id ? 'on' : ''}" data-act="substout" data-id="${id}">${esc(pname(id))}${captainOf(s, k) === id ? '<em>C</em>' : ''}</button>`).join('')}</div>` }).join('')}</div>
  <h5 class="sb-h">② 대신 들어올 사람</h5><div class="seg sb-seg"><button class="${f.mode === 'member' ? 'on' : ''}" data-act="substmode" data-v="member">회원에서 선택</button><button class="${f.mode === 'guest' ? 'on' : ''}" data-act="substmode" data-v="guest">게스트 추가</button></div>
  ${f.mode === 'member' ? `<label class="sr" for="sb-mem">회원 선택</label><select id="sb-mem" class="inp" data-in="substin"><option value="">회원을 고르기 (${pool.length}명)</option>${pool.map(id => `<option value="${id}" ${f.in === id ? 'selected' : ''}>${esc(pname(id))}</option>`).join('')}</select>`
    : `<label class="sr" for="sb-g">게스트 이름</label><input id="sb-g" class="inp" type="text" maxlength="12" placeholder="게스트 이름 (예: 홍길동)" value="${esc(f.guest || '')}" data-in="substguest">`}
  <button class="btn primary block sb-go" data-act="substdo" ${f.out ? '' : 'disabled'}>${f.out ? `${esc(pname(f.out))} 대신 넣기` : '불참하는 사람을 먼저 고르기'}</button>` }
async function substDo() { const s = cur(); const f = S.subst || {}; const out = f.out; if (!out) return; const k = TK(s).find(x => teamPlayers(s, x).includes(out)); if (!k) { toast('팀에서 찾을 수 없음.'); return }
  let inId = f.mode === 'member' ? (document.getElementById('sb-mem')?.value || f.in || '') : '';
  if (f.mode === 'guest') { const nm = (document.getElementById('sb-g')?.value || f.guest || '').trim(); if (!nm) { toast('게스트 이름을 입력하기.'); return } const ex = findPlayer(nm); inId = ex && !isGone(S.players[ex]) ? ex : await ensurePlayer(nm + '(게)') }
  if (!inId) { toast('대신 들어올 사람을 고르기.'); return } if (TK(s).some(x => teamPlayers(s, x).includes(inId))) { toast(`${pname(inId)} 님은 이미 팀에 있음.`); return }
  const tn = team(s, k).name; if (!confirm(`${pname(out)} (${tn}) 불참 → ${pname(inId)} 님으로 교체할까요?\n${pname(out)} 님은 마감 후 취소로 처리됨.`)) return;
  const now = Date.now(); const rp = a => (a || []).map(x => x === out ? inId : x);
  const ok = await w(() => S.store.txn(sp(S.sid), d => { if (!d) return null; const pl = d.teams?.[k]?.players; if (Array.isArray(pl) && pl.length) d.teams[k].players = rp(pl); else if (d.picks) d.picks = d.picks.map(x => x.p === out ? { ...x, p: inId } : x);
    if (d.captains?.[k] === out) d.captains[k] = inId; d.applicants = (d.applicants || []).includes(out) ? rp(d.applicants) : [...(d.applicants || []), inId];
    d.late = { ...(d.late || {}), [out]: now }; if (d.duty) { d.duty.ball = (d.duty.ball || []).filter(x => x !== out); d.duty.drink = (d.duty.drink || []).filter(x => x !== out) } d.parkWin = (d.parkWin || []).filter(x => x !== out); if (d.ops) d.ops = d.ops.map(x => x === out ? null : x).filter((x, i, a) => x || a.length > 1);
    d.subs = [...(d.subs || []), { out, in: inId, team: k, at: now }]; return d }), `${pname(out)} → ${pname(inId)} 교체함.`);
  if (ok) { sysChat(`교체: ${pname(out)}(${tn}) 불참 → ${pname(inId)}`); delete S.poster[S.sid]; S.subst = null; S.sheet = null; render() } }
async function cancelApp(sid, pid, key, byAdmin, force) {
  const s = S.sessions[sid]; if (!s) return; const selBefore = selSet(s); const closed = applyClosed(s);
  const wasSel = s.stage === 'apply' ? classify(s).sel.some(r => (key && r.k === key) || (pid && r.pid === pid)) : (s.applicants || []).includes(pid);
  // 대기자는 팀 구성과 상관없어서 마감·드래프트 뒤에도 언제든 대기를 취소할 수 있어요. 선발된 사람만 드래프트 뒤 앱 취소를 막아요.
  if (wasSel && ((s.draftStatus || 'ready') !== 'ready' || !['apply', 'captain'].includes(s.stage))) { toast(byAdmin ? '드래프트가 시작된 뒤에는 여기서 취소할 수 없음.' : '드래프트가 시작돼서 앱에서 취소할 수 없음. 운영진에게 알리기.'); return }
  const penal = !force && closed && wasSel && pid;
  const markCancel = () => { if (!force && !penal && pid) S.store.update(sp(sid), { [`cancels.${pid}`]: nowS(), [`cancelW.${pid}`]: wasSel ? null : true }).catch(() => { }) }; // 일반 취소 기록 — 선발·대기 모두 (신청 현황 표에 보임)
  if (force ? !confirm(`${pid ? pname(pid) + ' 님의 ' : '이름 입력 전 '}신청을 삭제할까요?\n주차·공당·물당 신청도 함께 취소되고, 마감 후 취소(3순위) 기록은 남지 않음.`) : !confirm(penal ? `${byAdmin ? pname(pid) + ' 님의 ' : ''}신청 마감 후 취소. 취소하면 다음 경기 신청 때 3순위가 됨. 그래도 취소할까요?` : '신청을 취소할까요?')) return;
  const qdel = Object.entries(S.q?.[sid] || {}).filter(([qi, d]) => (pid && d.pid === pid) || (key && 'q' + qi === key)).map(([qi]) => qi);
  if (qdel.length && !Array.isArray(s.apps)) { if (!(await w(() => Promise.all(qdel.map(qi => withTimeout(S.store.del(sp(sid) + '/q/' + qi), 10000)))))) return; if (!(s.applicants || []).includes(pid) && !appsOf0(s).some(a => a.pid === pid)) { if (penal) await w(() => S.store.update(sp(sid), { [`late.${pid}`]: Date.now() })); if (key && s.tierOv?.[key] != null) S.store.update(sp(sid), { [`tierOv.${key}`]: null }).catch(() => { }); if (pid) await clearExtras(sid, pid); markCancel(); toast(force ? '삭제함.' : penal ? '취소함. 마감 후 취소로 기록됨.' : '취소함.'); watchPromote(sid, selBefore, [pid]); render(); return } }
  if (s.stage === 'apply' && Array.isArray(s.apps)) {
    const vals = s.apps.filter(a => a && ((key && a.k === key) || (pid && a.pid === pid))); const set = {};
    if (pid && s.park?.[pid]) set[`park.${pid}`] = null; if (penal) set[`late.${pid}`] = Date.now();
    for (const kk of new Set([key, ...vals.map(a => a.k), ...appsOf(s).filter(a => pid && a.pid === pid).map(a => a.k)])) if (kk && s.tierOv?.[kk] != null) set[`tierOv.${kk}`] = null;
    const remove = { apps: vals }; if (pid && (s.duty?.ball || []).includes(pid)) remove['duty.ball'] = [pid]; if (pid && (s.duty?.drink || []).includes(pid)) remove['duty.drink'] = [pid];
    if (pid && s.dutyReq?.ball?.[pid]) set[`dutyReq.ball.${pid}`] = null; if (pid && s.dutyReq?.drink?.[pid]) set[`dutyReq.drink.${pid}`] = null;
    const qids = Object.entries(S.q?.[sid] || {}).filter(([qi, d]) => (pid && d.pid === pid) || (key && 'q' + qi === key)).map(([qi]) => qi);
    const ok2 = await w(async () => { await Promise.all(qids.map(qi => withTimeout(S.store.del(sp(sid) + '/q/' + qi), 10000))); if (vals.length || Object.keys(set).length || remove['duty.ball'] || remove['duty.drink']) await withTimeout(S.store.patch(sp(sid), { set, remove }), 10000) });
    if (ok2) { markCancel(); toast(force ? '삭제함.' : penal ? '취소함. 마감 후 취소로 기록됨.' : '취소함.'); watchPromote(sid, selBefore, [pid]) } render(); return }
  const ok = await w(() => S.store.txn(sp(sid), d => { if (!d || (((d.draftStatus || 'ready') !== 'ready' || !['apply', 'captain'].includes(d.stage)) && (d.applicants || []).includes(pid))) return null;
    d.apps = appsOf(d).filter(a => !((key && a.k === key) || (pid && a.pid === pid)));
    if (d.stage !== 'apply') { const was = (d.applicants || []).includes(pid); d.applicants = (d.applicants || []).filter(x => x !== pid); d.waitlist = (d.waitlist || []).filter(x => x !== pid); if (was && d.waitlist.length) d.applicants.push(d.waitlist.shift()); KEYS.forEach(k => { if (d.captains?.[k] === pid) d.captains[k] = null }) }
    if (pid && d.park?.[pid]) d.park[pid] = null;
    if (pid && d.duty) ['ball', 'drink'].forEach(k => { if (d.duty[k]) d.duty[k] = d.duty[k].filter(x => x !== pid) });
    if (pid && d.dutyReq) ['ball', 'drink'].forEach(k => { if (d.dutyReq[k]?.[pid]) d.dutyReq[k][pid] = null });
    if (penal) d.late = { ...(d.late || {}), [pid]: Date.now() };
    return d }));
  if (ok) watchPromote(sid, selBefore, [pid]);
  if (ok) markCancel();
  if (ok) { const s2 = S.sessions[sid]; if (!byAdmin && pid && isBase(s) && autoIds(s2 || s).includes(pid)) toast(`신청은 취소했지만 ${roleOf(s2 || s, pid)}(이)라 자동 참가로 남아 있음. 운영진에게 해제를 요청하기.`); else toast(force ? '삭제함.' : penal ? '취소함. 마감 후 취소로 기록됨.' : '취소함.') }
}
const TIER_DESC = ['직접 신청한 구장 예약자, 정원과 상관없이 선발', '직전 용산 경기 미참여자', '그 외 선착순', '직전 경기(구장 상관없이) 마감 후 취소자'];
function tierSheet(sh) { const ss = S.sessions[sh.sid]; const r = ss && classify(ss).rows.find(x => x.k === sh.k); if (!r) return '<h4>순위 변경</h4><p>신청자를 찾지 못함. 이미 삭제됐을 수 있음.</p>';
  return `<h4>순위 변경 · ${r.pid ? esc(pname(r.pid)) : '이름 입력 대기'}</h4><p class="tier-why">💡 ${esc(r.why0)}</p><p>지금 ${TIER[r.tier]}${r.tierOv ? ' (직접 지정)' : ''} · 자동 계산이면 ${TIER[r.tier0]}. 바꾸면 선발·대기가 바로 다시 계산됨.</p><div class="tierpick">${[0, 1, 2, 3].map(t => `<button class="btn${r.tier === t ? ' primary' : ''}" data-act="tierpick" data-v="${t}"><b class="t${t}">${TIER[t]}</b><small>${TIER_DESC[t]}</small></button>`).join('')}</div>${r.tierOv ? '<div class="row" style="margin-top:12px"><button class="btn block" data-act="tierpick" data-v="auto">↺ 자동 계산으로 되돌리기</button></div>' : ''}` }
// 신청접수 표: 아래 버튼 줄까지 한 화면에 보이도록 표 높이를 맞춰요(제목 줄은 고정)
function stickyTopH() { let h = 0; document.querySelectorAll('.appbar, .tabs, .abar, .subnav').forEach(e => { const cs = getComputedStyle(e); if (cs.position !== 'sticky' && cs.position !== 'fixed') return; const r = e.getBoundingClientRect(); if (r.top < innerHeight / 2 && r.height < innerHeight / 3) h = Math.max(h, parseFloat(cs.top || 0) + r.height) }); return h }
// 표 높이 맞추기: 표와 그 아래 내용이 한 화면에 들어가면 화면은 고정하고 표 안에서만 스크롤.
// 안 들어가면 표 안 스크롤을 없애고(이중 스크롤 방지) 화면 스크롤만 쓰며, 제목 줄은 위쪽 고정 메뉴 바로 아래에 붙어요.
function fitOne(w, minH, top0, nav) { const de = document.documentElement; w.style.maxHeight = 'none'; w.style.overflow = ''; w.style.removeProperty('--sth'); w.style.removeProperty('--sfb');
  const top = w.getBoundingClientRect().top + scrollY; const below = de.scrollHeight - (top + w.offsetHeight); const fit = Math.floor(innerHeight - top - below - 2);
  if (w.scrollHeight <= fit) return; // 표가 짧으면 그대로
  if (fit >= minH) { w.style.maxHeight = fit + 'px'; return }
  const t = w.querySelector('table'); if (t && t.scrollWidth <= w.clientWidth + 1) { w.style.overflow = 'visible'; w.style.setProperty('--sth', top0 + 'px'); w.style.setProperty('--sfb', nav + 'px') } }
function fitTables() { const nav = innerWidth < 900 ? (document.querySelector('.tabs')?.offsetHeight || 64) : 0; const top0 = stickyTopH();
  const ws = [...document.querySelectorAll('.sheetwrap:not(.apscroll):not(.memwrap), .tblwrap, .stl-tw')]; ws.forEach(w => { w.style.maxHeight = 'none' });
  ws.forEach(w => fitOne(w, ws.length === 1 ? 220 : 1e9, top0, nav)) }
function fitAp() { setTimeout(pcFit, 0); fitTables(); const nav = innerWidth < 900 ? (document.querySelector('.tabs')?.offsetHeight || 64) : 0; const top0 = stickyTopH();
  ['.apscroll', '.memwrap'].forEach(sel => { const w = document.querySelector(sel); if (w) fitOne(w, innerWidth < 900 ? 200 : 220, top0, nav) }) }
addEventListener('resize', () => { clearTimeout(S.fitT); S.fitT = setTimeout(fitAp, 120) });
function vApplyTable(s) {
  const ad = S.admin; const c = classify(s); const frozen = s.stage !== 'apply'; const closed = applyClosed(s); const late = lateSet(s); const prevAny = prevAnyId(s);
  let rows = [...c.sel, ...c.wait];
  const byTime = ad && !frozen && S.aview === 'time'; if (byTime) rows = rows.slice().sort((a, b) => (a.auto ? 0 : 1) - (b.auto ? 0 : 1) || (a.n || 0) - (b.n || 0));
  const mvOn = ad && !frozen && betaOn() && !byTime;
  if (frozen) { const A = s.applicants || [], W = s.waitlist || []; rows = [...A.map(pid => ({ ...(c.rows.find(r => r.pid === pid) || { k: 'f' + pid, pid, tier: 2, n: '-' }), sel: true })), ...W.map((pid, i) => ({ ...(c.rows.find(r => r.pid === pid) || { k: 'w' + pid, pid, tier: 2, n: '-' }), sel: false, wn: i + 1 }))] }
  const tb = t => c.base ? `<b class="t${t}">${TIER[t]}</b>` : '<b class="t2">선착순</b>';
  const canTier = ad && !frozen && c.base; const canRm = ad && (s.draftStatus || 'ready') === 'ready' && ['apply', 'captain'].includes(s.stage);
  const tcell = r => canTier && !r.auto ? `<button class="tierbtn t${r.tier}${r.tierOv ? ' ov' : ''}" data-act="tierset" data-k="${r.k}" title="순위 변경">${TIER[r.tier]}${r.tierOv ? ' ✎' : ''}</button>` : tb(r.tier);
  const dline = (k, ico, nm) => { const req = Object.entries(s.dutyReq?.[k] || {}).filter(([, v]) => v).sort((a, b) => a[1] - b[1]).map(([p]) => p);
    return `<span class="dcnt-i"><b>${ico} ${nm} 신청</b>${req.length ? `<span class="ibc" role="button" tabindex="0" aria-label="${nm} 신청자 보기" data-t="${esc(`<b>${ico} ${nm} 신청 ${req.length}명</b><br>${req.map((p, i) => `${i + 1}. ${esc(pname(p))}`).join('<br>')}`)}">${req.length}명</span>` : '<span class="dcnt0">0명</span>'}</span>` };
  const dlineP = (k, ico, nm) => { const req = Object.entries(s.dutyReq?.[k] || {}).filter(([, v]) => v).sort((a, b) => a[1] - b[1]).map(([p]) => p); const fix = s.duty?.[k] || [];
    return `<div class="dsum-row"><b>${ico} ${nm}</b><span>${fix.length ? `<em class="ok">지정</em> ${fix.map(p => esc(pname(p))).join(', ')}` : '<em class="muted">미지정</em>'}</span><span>${req.length ? `🙋 신청 ${req.length}명 · ${req.map(p => esc(pname(p))).join(', ')}` : '<span class="muted">신청 없음</span>'}</span>${ad ? `<button class="btn sm" data-act="dutyedit" data-id="${s.date}">${applyClosed(s) ? '지정하기' : '신청 현황'}</button>` : ''}</div>` }; // PC: 지정·신청 명단을 한눈에
  const stale = ad ? staleExtraPids(s) : [];
  const dsum = `<div class="dcnt">${dline('ball', '⚽', '공당')}${dline('drink', '🥤', '물당')}</div><div class="panel dsum dsum-pc">${dlineP('ball', '⚽', '공당')}${dlineP('drink', '🥤', '물당')}</div>${stale.length ? `<div class="panel dsum">` : ''}${stale.length ? `<div class="dsum-row stale"><b>⚠️ 정리</b><span>신청자가 아닌 ${stale.map(p => esc(pname(p))).join(', ')} 님의 주차·공당·물당 기록이 남아 있음.</span><span></span><button class="btn sm danger" data-act="stalefix">정리하기</button></div></div>` : ''}`;
  const betaNote = ad && !frozen && betaOn() ? `<div class="betatools"><button class="btn sm primary" data-act="kakaopaste">📷 카톡 투표 명단 반영</button>${Array.isArray(s.appOrder) && s.appOrder.length ? '<button class="btn sm" data-act="orderreset">↺ 실제 신청 순서로 되돌리기</button>' : ''}</div>${ibm(`🧪 베타테스트 기간이라 신청 순번을 바꿀 수 있음. ▲▼로 한 칸씩, #으로 원하는 자리로 옮김. 0~3순위 규칙은 그대로라 같은 순위 안에서만 옮겨짐. (설정에서 정식 오픈하면 잠김)`)}` : '';
  const vtog = ad && !frozen ? `<div class="vtog" role="group" aria-label="정렬"><button class="btn sm${byTime ? '' : ' primary'}" data-act="aview" data-v="rank">순위순</button><button class="btn sm${byTime ? ' primary' : ''}" data-act="aview" data-v="time">신청순</button><small>${byTime ? `신청이 들어온 순서대로 보임. 상태 칸에서 선발·대기를 확인하기.${betaOn() ? ' (▲▼ 순번 변경은 순위순에서 할 수 있음)' : ''}` : '순위(0~3순위)에 따라 선발 → 대기 순으로 보임.'}</small></div>` : '';
  const h = dsum + (betaNote || vtog ? `<div class="aptools">${betaNote}${vtog}</div>` : '') + `<div class="panel sheetwrap apscroll"><table class="grid atbl"><thead><tr><th class="seq">No.</th><th>신청순</th><th class="stick">이름</th><th>순위</th><th>구분</th><th>신청 시각</th>${mvOn ? '<th>순번 변경</th>' : ''}<th>주차</th><th>공당</th><th>물당</th><th>상태</th><th>마감 후 취소</th>${ad ? '<th>관리</th>' : ''}</tr></thead><tbody>
  ${rows.length ? rows.map((r, i) => { const pk = r.pid && s.park?.[r.pid]?.car;
    return `<tr class="${r.sel ? '' : 'wrow'}"><td class="num seq">${i + 1}</td><td class="num">${r.auto ? '자동' : r.n}</td><td class="stick"><b>${r.pid ? esc(pname(r.pid)) : '<i class="nn">이름 입력 대기</i>'}</b>${r.pid && S.players[r.pid]?.guest ? `<button class="gedit-b" data-act="gedit" data-id="${r.pid}" title="게스트 정보 고치기" aria-label="${esc(pname(r.pid))} 게스트 정보 고치기">✏️</button>` : ''}${(() => { const [k, t] = appSrc(s, r); return k === 'auto' ? '' : `<span class="src src-${k}">${t}</span>` })()}${!c.base && r.tier === 3 ? `<button class="metag late" data-act="tierwhy" data-k="${esc(r.k)}" title="사유 보기">후순위</button>` : ''}</td><td>${tcell(r)}</td>
      <td class="muted">${r.auto ? roleOf(s, r.pid) + ' (자동)' : r.pid ? (roleOf(s, r.pid) || (late.has(r.pid) ? '지난 경기 마감 후 취소' : '')) : ''}</td>
      <td class="num muted">${r.at ? fmtTS(r.at) : '-'}</td>
      ${mvOn ? `<td class="mv">${r.auto ? '' : `<button class="btn sm" data-act="appmove" data-k="${r.k}" data-d="-1" aria-label="위로">▲</button><button class="btn sm" data-act="appmove" data-k="${r.k}" data-d="1" aria-label="아래로">▼</button><button class="btn sm" data-act="appmoveto" data-k="${r.k}" aria-label="순번 입력">#</button>`}</td>` : ''}
      <td class="muted">${pk ? `🚗 ${esc(pk)}` : ''}</td>${['ball', 'drink'].map(k => { const fixed = r.pid && (s.duty?.[k] || []).includes(r.pid), req = r.pid && s.dutyReq?.[k]?.[r.pid]; return `<td class="num">${fixed ? '<b class="ok">✓ 지정</b>' : req ? '<span class="dreq">🙋 신청</span>' : ''}</td>` }).join('')}<td>${r.sel ? '<b class="ok">선발</b>' : `<b class="tw">대기 ${r.wn}</b>`}</td>
      <td class="num"><input type="checkbox" class="staffck" ${ad && closed && r.pid && !r.auto ? `data-in="latetoggle" data-id="${r.pid}"` : 'disabled'} aria-label="마감 후 취소"></td>
      ${ad ? `<td class="acts">${r.pid && !r.auto ? `<button class="btn sm" data-act="p0toggle" data-id="${r.pid}">${(s.p0 || []).includes(r.pid) ? '예약자 해제' : '예약자'}</button>` : ''}${r.auto ? `<button class="btn sm" data-act="staffedit" data-id="${s.date}">변경</button>` : ''}${!r.pid ? `<button class="btn sm" data-act="appnameadmin" data-id="${r.k}">이름</button>` : ''}${closed && r.pid && !r.auto ? `<button class="btn sm danger" data-act="latecancel" data-id="${r.pid}">${r.sel ? '마감 후 취소' : '대기 취소'}</button>` : ''}${canRm && !r.auto ? `<button class="btn sm danger" data-act="apprm" data-id="${r.k}" data-pid="${r.pid || ''}" aria-label="삭제" title="신청 삭제 (3순위 기록 없음)">삭제</button>` : ''}</td>` : ''}</tr>` }).join('') : `<tr><td colspan="${11 + (mvOn ? 1 : 0) + (ad ? 1 : 0)}" class="empty">아직 신청자가 없음.</td></tr>`}${Object.entries(s.late || {}).filter(([, v]) => v).map(([pid, t]) => `<tr class="lrow"><td class="num seq"></td><td class="num">-</td><td class="stick"><b>${esc(pname(pid))}</b></td><td></td><td class="muted">신청 마감 후 취소</td><td class="num muted">${fmtTS(t)}</td>${mvOn ? '<td></td>' : ''}<td></td><td></td><td></td><td><b class="t3">취소</b></td><td class="num"><input type="checkbox" class="staffck" checked ${ad ? `data-in="lateuntoggle" data-id="${pid}"` : 'disabled'} aria-label="마감 후 취소 해제"></td>${ad ? '<td></td>' : ''}</tr>`).join('')}${(() => { const inL = new Set(rows.map(r => r.pid).filter(Boolean)); const cc = Object.entries(s.cancels || {}).filter(([p0, v]) => v && S.players[p0] && !inL.has(p0) && !s.late?.[p0]).sort((x, y) => x[1] - y[1]); const cols = 11 + (mvOn ? 1 : 0) + (ad ? 1 : 0);
    return cc.length ? `<tr class="offhd"><td colspan="${cols}">취소 ${cc.length}명 <small>신청했다가 취소한 사람 (선발·대기 모두)</small></td></tr>` + cc.map(([pid, t]) => `<tr class="offrow"><td class="num seq"></td><td class="num">-</td><td class="stick">${esc(pname(pid))}</td><td></td><td class="muted">취소</td><td class="num muted">${fmtTS(t)}</td>${mvOn ? '<td></td>' : ''}<td></td><td></td><td></td><td><b class="muted">${s.cancelW?.[pid] ? '대기 취소' : '취소'}</b></td><td></td>${ad ? '<td></td>' : ''}</tr>`).join('') : '' })()}</tbody></table></div>`;
  const tip = ad && (canTier || canRm) ? `<p>🛠 운영진 도움말${ibm(`${canTier ? '순위 칸을 누르면 0~3순위를 직접 바꿀 수 있음(✎ 표시는 직접 바꾼 순위). ' : ''}${canRm ? '“삭제”는 마감 후 취소(3순위) 기록 없이 명단에서 지움. 다음 경기 3순위로 남기려면 “마감 후 취소”를 쓰기.' : ''}`)}</p>` : '';
  const prevB = c.base ? prevSessionId(s) : null; return h + `<div class="apnotes"><details class="rules-d"><summary>신청 ${c.sel.length + c.wait.length}${s.capacity ? ' / ' + s.capacity : ''}명 (선발 ${c.sel.length}명, 대기 ${c.wait.length}명)${c.base ? '' : ' · <b>선착순 구장</b>'} · 순위 규칙·운영 도움말 보기</summary>${c.base ? '' : '<p><b>The Base 구장이 아니라서 순위 없이 신청 순서대로(선착순) 선발함.</b></p>'}<p>0순위 구장 예약자·경기 운영자(정원 무관) → 1순위 직전 용산 경기${prevB ? `(${fmtDate(prevB)})` : ''} 미참여 → 2순위 선착순 → 3순위 직전 경기(구장 상관없이) 신청 마감 후 취소자. 같은 순위 안에서는 신청 순서대로. 1순위는 다른 구장 경기를 따지지 않음. (순위는 The Base 구장에만 적용 · 다른 구장도 마감 후 취소자는 맨 뒤)</p>${tip}</details></div>`;
}


// PC: 전체 화면 스크롤 없이 — 2단은 두 열 높이를 같게(화면 높이 안), 긴 목록만 그 안에서 스크롤. 그 밖의 화면은 가장 긴 블록 하나(또는 몇 개)를 줄여 그 블록만 스크롤
const PCFIT_SEL = '.hgrid, .board-table, .tcards, .rx-list, .tblwrap, .sheetwrap, .memwrap, .apscroll, .stl-groups, .rx-teams, .setsec, .capgrid, .ms-tbl, div:has(>table)';
function pcFit() { document.querySelectorAll('[data-pcfit]').forEach(e => { e.style.maxHeight = ''; e.style.overflowY = ''; e.removeAttribute('data-pcfit') }); document.querySelectorAll('.rx-cols.pcf').forEach(c => { c.classList.remove('pcf'); c.style.height = '' });
  if (!isDesk() || S.fs || S.dm || S.tab === 'mm' || document.querySelector('.dmroot,.mmfs')) return;
  // 설정(MY·운영 설정): 왼쪽 = 첫 묶음(내 정보·시즌 기록), 오른쪽 = 나머지 — 빈 묶음은 숨김
  document.querySelectorAll('.setwrap:not(.st2)').forEach(w => { const secs = [...w.children].filter(x => x.classList.contains('setsec')); if (secs.length < 2) return; const L = document.createElement('div'), R = document.createElement('div'); L.className = 'rx-l'; R.className = 'rx-r'; L.appendChild(secs[0]); secs.slice(1).forEach(x => { if (x.children.length) R.appendChild(x); else x.remove() }); [...w.children].forEach(x => R.appendChild(x)); w.append(L, R); w.classList.add('st2', 'rx-cols') });
  const nav = document.querySelector('.tabs nav'); const bottom = (nav ? nav.getBoundingClientRect().top : innerHeight) - 14;
  document.querySelectorAll('.rx-cols').forEach(c => { const cols = [...c.children]; const top = c.getBoundingClientRect().top + scrollY; const nat = Math.max(...cols.map(x => x.scrollHeight)); const h = Math.max(260, Math.min(bottom + scrollY - top, nat)); c.style.height = h + 'px'; c.classList.add('pcf'); const over = document.documentElement.scrollHeight - innerHeight; if (over > 0) c.style.height = Math.max(260, h - over) + 'px' });
  const docH = () => document.documentElement.scrollHeight; const lim = () => Math.round(bottom + 14 + (innerHeight - (nav ? nav.getBoundingClientRect().top : innerHeight)) - 0);
  for (let k = 0; k < 6; k++) { const over = docH() - innerHeight; if (over <= 2) break;
    const C = [...document.querySelectorAll('.wrap ' + PCFIT_SEL.split(', ').join(', .wrap '))].filter(e => !e.closest('.rx-cols.pcf') && !e.hasAttribute('data-pcfit') && e.scrollHeight > 200 && !e.querySelector('[data-pcfit]'))
      .sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height);
    const e = C.find(x => !C.some(y => y !== x && x.contains(y) && y.getBoundingClientRect().height > x.getBoundingClientRect().height - over)); if (!e) break;
    const h = e.getBoundingClientRect().height; e.style.maxHeight = Math.max(160, Math.round(h - over)) + 'px'; e.style.overflowY = 'auto'; e.setAttribute('data-pcfit', '1') }
  const left = document.documentElement.scrollHeight - innerHeight; if (left > 2) { const F = [...document.querySelectorAll('[data-pcfit]')].sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0]; if (F) F.style.maxHeight = Math.max(120, Math.round(F.getBoundingClientRect().height - left)) + 'px' } }
