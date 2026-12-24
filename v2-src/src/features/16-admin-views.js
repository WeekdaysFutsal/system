/* ───────── admin views ───────── */
async function deleteSessionBy(sid) { if (!confirm(fmtDate(sid) + ' 경기를 통째로 지울까요? 신청자, 경기 기록도 함께 지워지고 되돌릴 수 없음.')) return;
  const ok = await w(async () => { const evs = new Set(Object.entries(S.events).filter(([, ev]) => ev.session === sid).map(([eid]) => eid)), mts = new Set(sessMatches(sid).map(m => m.id));
    try { (await S.store.query('events', [['session', '==', sid]])).forEach(d => evs.add(d.id)); (await S.store.query('matches', [['session', '==', sid]])).forEach(d => mts.add(d.id)) } catch { } // 90일 지난 기록도 함께 지움
    for (const eid of evs) await S.store.del('events/' + eid); for (const id of mts) await S.store.del(mp(id)); await S.store.del(sp(sid)) }, '삭제함.');
  if (ok && S.sid === sid) S.sid = null; render() }
const RUN_STEPS = [['apply', '신청접수'], ['captain', '팀·도우미'], ['draft', '드래프트'], ['trade', '팀 확정·공지'], ['match', '경기진행'], ['result', '경기결과'], ['settle', '운영비 정산']];
// 운영비 정산은 2027년 경기부터 써요. 2026년까지 경기는 정산 단계를 건너뛰고(완료로 봐요) 화면에서도 숨겨요
const STL_FROM = '2027-01-01';
function stlOn(s) { return !!s && String(s.date || '') >= STL_FROM }
/* 0.6.115 물당 영수증 등록은 정산과 별개로 항상 켬 (2026년 경기도 등록 가능) */
function dbOn(s) { return !!s }
function runSteps(s) { return RUN_STEPS.filter(([k]) => k !== 'settle' || stlOn(s)) }
function stepDone(s, k) { if (k === 'settle') return !stlOn(s) || !!s.closed; if (k === 'result' || k === 'match') { const ms = sessMatches(s.date); return ms.length > 0 && ms.every(m => m.status === 'done') } if (k === 'notice') return stageIdx(s.stage) > stageIdx('notice'); return stageIdx(k) < stageIdx(s.stage) }
function shiftDate(sid, days, time) { const d = new Date(sid + 'T00:00'); d.setDate(d.getDate() - days); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${time || '12:00'}` }
function adminSid() { if (S.sid && S.sessions[S.sid]) return S.sid; return defaultSid() }
function viewManageList() {
  const t = today(); const f = S.mfilter || 'up';
  let ids = Object.keys(S.sessions).sort(); if (f === 'up') ids = ids.filter(id => id >= t); else if (f === 'past') ids = ids.filter(id => id < t).reverse();
  const all = Object.keys(S.sessions); const up = all.filter(id => id >= t).length;
  let h = `<div class="seg" role="tablist" style="margin-top:12px">${[['up', `예정 ${up}`], ['past', `지난 ${all.length - up}`], ['all', `전체 ${all.length}`]].map(([k, n]) => `<button role="tab" data-act="mfilter" data-k="${k}" aria-selected="${f === k}">${n}</button>`).join('')}</div>`;
  if (!ids.length) return h + `<div class="panel"><p class="empty">${f === 'up' ? '예정된 경기가 없음. 달력에서 경기를 추가해 보기.' : '경기가 없음.'}</p></div>`;
  h += `<div class="panel sheetwrap"><table class="grid"><thead><tr><th class="stick">날짜</th><th>회차</th><th>시간</th><th>장소</th><th>정원</th><th>예약자 · 운영자</th><th>예약비 · 사례금</th><th>신청</th><th>공당 · 물당</th><th>주차</th><th>신청 오픈</th><th>신청 마감</th><th>상태</th><th>관리</th></tr></thead><tbody>
  ${ids.map(id => { const s = S.sessions[id]; const st = sStatus(s); const movable = !sessMatches(id).length;
    return `<tr><td class="stick"><button class="cellbtn" data-act="calmove" data-id="${id}" ${movable ? '' : 'disabled'} title="${movable ? '눌러서 날짜 변경' : '경기 기록이 있어 날짜를 바꿀 수 없음'}"><b>${id.slice(5).replace('-', '.')}</b> <span class="dw${dow(id) === '일' ? ' sun' : dow(id) === '토' ? ' sat' : ''}">${dow(id)}</span></button></td>
      <td><input class="cell w-num" type="number" min="1" value="${s.no || ''}" placeholder="${(s._nn = nextNoFor(id)) || '-'}" title="비어 있으면 이전 회차 다음 번호(${s._nn || '없음'})를 추천함" data-in="cell" data-sid="${id}" data-f="no"></td>
      <td><input class="cell" type="time" value="${esc(s.time || '')}" data-in="cell" data-sid="${id}" data-f="time"></td>
      <td><input class="cell w-venue" type="text" value="${esc(venueTxt(s) || '')}" list="venue-list" data-in="cell" data-sid="${id}" data-f="venue"></td>
      <td><input class="cell w-num" type="number" min="3" max="60" value="${s.capacity || ''}" data-in="cell" data-sid="${id}" data-f="capacity"></td>
      <td><div class="cellbtn staffcell" role="button" tabindex="0" data-act="staffedit" data-id="${id}">${(s.p0 || []).length || (s.ops || []).length ? `<span>예약 ${xns(id, 'p0', s.p0)}</span><span>운영 ${xns(id, 'ops', s.ops)}</span>` : '<span class="muted">+ 지정</span>'}</div></td>
      <td>${(() => { const st = stlGet(id), L = stlPayList(s); const fee = st.fee + (nC(s) === 2 ? st.fee2 : 0); const paid = L.length && L.filter(x => x.amt > 0 || x.def > 0 || x.rw > 0).every(x => x.done); return `<button class="cellbtn staffcell" data-act="feeedit" data-id="${id}">${fee ? `<span>예약비 ${wn(fee)}${L.length ? (paid ? ' <b class="ok-t">✓지급</b>' : ' <b class="warn-t">미지급</b>') : ''}</span>` : '<span class="muted">예약비 + 입력</span>'}<span>사례금 ${wn(st.reward ?? (+stlCfg().reward || 0))}${st.reward == null ? ' <small class="muted">기본</small>' : ''}</span></button>` })()}</td>
      <td class="num"><b>${appTotal(s)}</b>${s.capacity ? `<small class="muted"> / ${s.capacity}</small>` : ''}</td>
      <td><div class="cellbtn staffcell" role="button" tabindex="0" data-act="dutyedit" data-id="${id}">${(s.duty?.ball || []).length || (s.duty?.drink || []).length ? `<span>공 ${xns(id, 'ball', s.duty?.ball)}</span><span>물 ${xns(id, 'drink', s.duty?.drink)}</span>` : `<span class="muted">${dutyReqLabel(s) || (applyClosed(s) ? '+ 지정' : '신청 없음')}</span>`}</div></td>
      <td><div class="cellbtn staffcell" role="button" tabindex="0" data-act="parkedit" data-id="${id}"><span>신청 ${parkApps(s).length}명</span><span>${(s.parkWin || []).length ? '당첨 ' + xns(id, 'parkWin', s.parkWin) : '<span class="muted">추첨 전</span>'}</span></div></td>
      <td><input class="cell w-dt" type="datetime-local" value="${esc(s.applyOpen || '')}" data-in="cell" data-sid="${id}" data-f="applyOpen"></td>
      <td><input class="cell w-dt" type="datetime-local" value="${esc(s.applyClose || '')}" data-in="cell" data-sid="${id}" data-f="applyClose"></td>
      <td><span class="st st-${st.k}">${st.label}</span></td>
      <td class="acts"><button class="btn sm" data-act="gorun" data-id="${id}">진행</button><button class="btn sm" data-act="gonotice" data-id="${id}">공지</button><button class="btn sm danger" data-act="delrow" data-id="${id}" aria-label="삭제">삭제</button></td></tr>` }).join('')}</tbody></table></div>
  ${ibm(`칸을 눌러 바로 고치면 저장됨. 날짜를 누르면 달력에서 바꿀 수 있음(경기 기록이 생기기 전까지). 표는 옆으로 밀어서 볼 수 있음.`)}`;
  return h;
}
function calendarHTML() {
  const c = S.cal; const first = new Date(c.y, c.m, 1); const pad = first.getDay(); const days = new Date(c.y, c.m + 1, 0).getDate(); const t = today();
  let cells = ''; for (let i = 0; i < pad; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) { const id = `${c.y}-${p2(c.m + 1)}-${p2(d)}`; const has = !!S.sessions[id]; const sel = c.sel.includes(id); const wd = (pad + d - 1) % 7;
    cells += `<button class="cd${sel ? ' sel' : ''}${has ? ' has' : ''}${id === t ? ' today' : ''}${id < t ? ' past' : ''}${wd === 0 ? ' sun' : wd === 6 ? ' sat' : ''}" data-act="calday" data-id="${id}" ${has ? 'disabled' : ''} aria-pressed="${sel}">${d}</button>` }
  return `<div class="cal"><div class="cal-hd"><button data-act="calnav" data-d="-1" aria-label="이전 달">‹</button><b>${c.y}년 ${c.m + 1}월</b><button data-act="calnav" data-d="1" aria-label="다음 달">›</button></div>
  <div class="cal-grid">${'일월화수목금토'.split('').map((x, i) => `<span class="cw${i === 0 ? ' sun' : i === 6 ? ' sat' : ''}">${x}</span>`).join('')}${cells}</div>
  <div class="cal-leg"><span><i class="lg-sel"></i>선택</span><span><i class="lg-has"></i>이미 있는 경기</span></div></div>`;
}
function calSheet() {
  const c = S.cal; const f = c.f;
  if (c.mode === 'move') return `<h4>${fmtDate(c.from)} 경기 날짜 변경</h4><p>새 날짜를 누르기.</p>${calendarHTML()}<div class="row" style="margin-top:12px"><button class="btn primary" data-act="calmovego" ${c.sel.length ? '' : 'disabled'}>${c.sel.length ? fmtDate(c.sel[0]) + '로 변경' : '날짜를 고르기'}</button></div>`;
  return `<h4>경기 추가${ib(`날짜를 여러 개 눌러서 한 번에 추가할 수 있음.`)}</h4>${calendarHTML()}
  <div class="panel" style="margin-top:12px"><div class="field grid2c"><label>시간<input class="inp" type="time" value="${esc(f.time)}" data-in="calf" data-f="time"></label><label>정원<input class="inp" type="number" min="3" max="60" value="${f.capacity}" data-in="calf" data-f="capacity"></label></div>
  <div class="field"><label>장소</label>${venuePicker(f.venueCustom ? (f.venue || '__custom') : f.venue, 'data-in="calfvenue"', 'data-in="calf" data-f="venue" id="calf-venue"')}</div>
  <div class="field"><label>회차 ${c.sel.length > 1 ? '(첫 경기, 이후 날짜 순으로 +1)' : ''}<input class="inp w-num" type="number" min="1" placeholder="${c.sel.length ? '이전 회차가 없음' : '날짜를 먼저 고르기'}" value="${f.no || ''}" data-in="calf" data-f="no" data-noauto="1"></label><span class="note" style="margin:0">${f.noAuto !== false && f.no ? '이전 회차에 이어서 자동으로 넣음. 고칠 수 있음.' : ''}</span></div>
  <div class="field"><label>구장 예약자 (신청하면 0순위)<input class="inp" type="text" list="mem-list" placeholder="이름 (여러 명은 쉼표로)" value="${esc(f.res || '')}" data-in="calf" data-f="res"></label></div>
  <p class="note" style="margin:-2px 0 10px">경기 운영자는 신청을 다 받은 뒤 ‘팀·도우미 지정’ 단계에서 참가자 중에서 정함.</p>
  <datalist id="mem-list">${memberNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
  ${feeFields({ fee: f.fee, paid: !!f.paid, reward: f.reward, attr: f => `data-in="calf" data-f="${f}"`, hasRes: true })}
  <div class="field"><span>신청 오픈</span><div class="offs">경기 <input class="inp w-num" type="number" min="0" max="30" value="${f.openD}" data-in="calf" data-f="openD">일 전 <input class="inp" type="time" value="${esc(f.openT)}" data-in="calf" data-f="openT"></div></div>
  <div class="field"><span>신청 마감</span><div class="offs">경기 <input class="inp w-num" type="number" min="0" max="30" value="${f.closeD}" data-in="calf" data-f="closeD">일 전 <input class="inp" type="time" value="${esc(f.closeT)}" data-in="calf" data-f="closeT"></div></div></div>
  ${c.sel.length ? `<div class="np-rep"><span>${dow(c.sel.slice().sort()[0])}요일 매주 반복</span>${[4, 8, 12].map(n => `<button class="chip" data-act="calrep" data-v="${n}">${n}주</button>`).join('')}</div><p class="note">${c.sel.slice().sort().map(id => fmtDate(id)).join(', ')}</p>` : ''}
  <div class="row" style="margin-top:12px"><button class="btn primary" data-act="caladdgo" ${c.sel.length ? '' : 'disabled'}>${c.sel.length ? `${c.sel.length}개 경기 추가` : '날짜를 고르기'}</button></div>`;
}
// 경기 등록·수정: 구장 예약비(+예약자에게 지급했는지)와 예약자 사례금 — 정산 화면에 그대로 불러와요
function feeFields({ fee, paid, reward, attr, hasRes, two, fee2, paid2 }) { const m = v => v != null && v !== '' && +v ? (+v).toLocaleString('ko-KR') : ''; const dflt = wn(+stlCfg().reward || 0);
  const row = (lab, f, v, pf, pv) => `<div class="fee-it"><span class="fee-t">${lab}</span><div class="fee-ctl"><span class="stl-m"><input class="inp" inputmode="numeric" placeholder="0" value="${m(v)}" ${attr(f)} aria-label="${lab}"><em>원</em></span><label class="fee-paid ${hasRes ? '' : 'off'}"><input type="checkbox" ${pv ? 'checked' : ''} ${hasRes ? '' : 'disabled'} ${attr(pf)}><span>예약자에게 지급 완료 <small>(예약비 + 사례금)</small></span></label></div></div>`;
  return `<div class="field"><span>구장 예약비 · 예약자 사례금${ib('여기 넣은 금액이 경기 정산에 그대로 불러와짐. 예약비는 구장을 예약하며 먼저 낸 예약자에게 모임 돈으로 보내 주는 돈. 사례금(운영진이 예약하면 없음)도 그때 함께 보냄. 보냈으면 “지급 완료”를 체크함. 경기 정산에서는 사례금을 참가자가 나눠 내고(예약자 제외), 미리 받았으니 예약자에게 다시 빼 주지 않음.')}</span><div class="fee-box">
    ${two ? row('1구장 예약비', 'fee', fee, 'paid', paid) + row('2구장 예약비', 'fee2', fee2, 'paid2', paid2) : row('구장 예약비', 'fee', fee, 'paid', paid)}
    ${hasRes ? '' : '<small class="muted">지급 완료 체크는 구장 예약자를 정하면 할 수 있음.</small>'}
    <div class="fee-it"><span class="fee-t">예약자 사례금 <small>1인당 · 예약비와 함께 미리 지급 · 참가자가 나눠 냄(예약자 제외) · 운영진이 예약하면 없음</small></span><div class="fee-ctl"><span class="stl-m"><input class="inp" inputmode="numeric" placeholder="${dflt}" value="${reward != null && reward !== '' ? (+reward).toLocaleString('ko-KR') : ''}" ${attr('reward')} aria-label="예약자 사례금 1인당"><em>원</em></span>${reward == null || reward === '' ? `<small class="muted">비우면 기본 ${dflt}원</small>` : ''}</div></div></div></div>` }
// 운영모드: 게스트 정보 고치기 (이름·연락처·메모, 정회원 전환, 이미 있는 회원과 합치기)
function guestEditSheet(sh) { const id = sh.pid; const p = S.players[id]; if (!p) return '<h4>게스트</h4><p>정보를 찾지 못함.</p>'; const c = S.contacts?.[id] || {}; const d = S.gDraft || {};
  const mem = byName(Object.keys(S.players).filter(x => x !== id && !isGone(S.players[x]) && mstatus(S.players[x]) !== 'guest'));
  return `<h4>✏️ 게스트 정보 <small class="muted">${esc(pname(id))}</small></h4>
  <div class="field"><label for="ge-name">이름</label><input id="ge-name" class="inp" maxlength="20" value="${esc(d.name ?? p.name)}"></div>
  <div class="field"><label for="ge-phone">연락처 <small class="muted">(선택)</small></label><input id="ge-phone" class="inp" inputmode="tel" maxlength="20" value="${esc(d.phone ?? c.phone ?? '')}" placeholder="010-0000-0000"></div>
  <div class="field"><label for="ge-memo">메모 <small class="muted">(선택 · 예: 홍길동 지인)</small></label><input id="ge-memo" class="inp" maxlength="40" value="${esc(d.memo ?? c.memo ?? '')}"></div>
  <div class="ge-chk"><label><input type="checkbox" id="ge-member" ${d.member ? 'checked' : ''}><span>정회원으로 바꾸기<small>이름 뒤 (게) 표시가 빠짐</small></span></label></div>
  <div class="row" style="margin-top:8px"><button class="btn primary block" data-act="gesave" data-id="${id}">저장</button></div>
  <details class="ge-merge"><summary>이미 있는 회원이었나요? 회원과 합치기</summary><p class="note">게스트로 들어간 사람이 사실 회원이면, 그 회원으로 합침. 신청·팀·경기 기록·골이 모두 회원 쪽으로 옮겨지고 게스트는 지워짐.</p>
    <div class="stl-add"><input id="ge-to" class="inp" list="ge-list" placeholder="회원 이름"><datalist id="ge-list">${mem.map(x => `<option value="${esc(S.players[x].name)}">`).join('')}</datalist><button class="btn sm" data-act="gemerge" data-id="${id}">합치기</button></div></details>` }
function feeEditSheet(sid) { const s = S.sessions[sid]; if (!s) return ''; const st = stlGet(sid); const L = stlPayList(s); const two = nC(s) === 2; const d = S.feeDraft || {};
  const pd = i => d['paid' + (i ? 2 : '')] ?? !!L[i]?.done;
  return `<h4>💰 ${fmtDate(sid)} 구장 예약비 · 사례금</h4><p class="muted" style="margin-top:-4px">예약자: ${esc(idsToNames(s.p0) || '없음')}</p>
  ${feeFields({ fee: d.fee ?? st.fee, fee2: d.fee2 ?? st.fee2, paid: pd(0), paid2: pd(1), reward: d.reward !== undefined ? d.reward : st.reward, two, hasRes: L.length > 0, attr: f => `data-in="feef" data-f="${f}"` })}
  ${s.closed ? '<p class="stl-warn">정산이 끝나 잠긴 경기라 금액은 바꿀 수 없음. 지급 완료 체크만 바꿀 수 있음.</p>' : ''}
  <div class="row" style="margin-top:12px"><button class="btn primary block" data-act="feesave" data-id="${sid}">저장</button></div>` }
function nextNoFor(date) { const prev = Object.keys(S.sessions).filter(id => id < date && +S.sessions[id].no).sort().pop(); if (prev) return +S.sessions[prev].no + 1;
  const after = Object.keys(S.sessions).filter(id => id > date && +S.sessions[id].no).sort()[0]; if (after) { const k = Object.keys(S.sessions).filter(id => id >= date && id < after).length; return Math.max(1, +S.sessions[after].no - k - 1) } return '' }
async function fillNos() { const ids = Object.keys(S.sessions).sort(); let n = 0; const todo = [];
  for (const id of ids) { const v = +S.sessions[id].no; if (v) { n = v; continue } if (n) { n++; todo.push([id, n]) } }
  if (!todo.length) { toast(Object.values(S.sessions).some(x => +x.no) ? '비어 있는 회차가 없음.' : '먼저 한 경기에 회차를 입력하면 그 뒤로 이어서 채워짐.'); return }
  if (!confirm(`회차가 빈 ${todo.length}경기에 이전 회차에 이어서 번호를 넣을까요?\n${todo.slice(0, 6).map(([id, v]) => `${fmtDate(id)} → ${v}회`).join('\n')}${todo.length > 6 ? '\n…' : ''}`)) return;
  await w(async () => { for (const [id, v] of todo) await S.store.update(sp(id), { no: v }) }, '회차를 채움.') }
const numOf = v => { const r = String(v ?? '').replace(/[^\d]/g, ''); return r === '' ? null : +r };
function feeInit(f, res) { const fee = numOf(f.fee) || 0, rw = numOf(f.reward); const settle = {}; if (fee) settle.fee = fee; if (rw != null) settle.reward = rw; if (f.paid && res[0]) settle.payout = { [res[0]]: { done: true, amt: fee, at: Date.now(), by: S.me || '운영진', paidAt: null } }; return Object.keys(settle).length ? { settle } : {} }
async function addSessions() {
  const c = S.cal; const f = c.f; let n = 0; const res = await namesToIds(f.res), ops = []; const sorted = c.sel.slice().sort(); let no0 = +f.no || 0;
  const ok = await w(async () => { for (const sid of c.sel.slice().sort()) { if (S.sessions[sid]) continue;
    await S.store.set(sp(sid), { date: sid, time: f.time || DEFAULTS.time, venue: f.venue || DEFAULTS.venue, evpw: '', notice: DEFAULTS.notice || '', capacity: +f.capacity || 18,
      applyOpen: shiftDate(sid, +f.openD || 0, f.openT), applyClose: shiftDate(sid, +f.closeD || 0, f.closeT),
      stage: 'apply', applicants: [], captains: { A: null, B: null, C: null }, captainTokens: { A: null, B: null, C: null }, order: [...K3], picks: [], draftStatus: 'ready',
      teams: { A: { players: [] }, B: { players: [] }, C: { players: [] } }, timing: DEF_TIMING, mom: {}, p0: res, ops, no: no0 ? no0 + sorted.indexOf(sid) : 0, createdAt: Date.now(), ...feeInit(f, res) }); n++ } });
  if (ok && f.paid && !res[0]) setTimeout(() => toast('구장 예약자가 없어 “지급 완료”는 기록하지 않음.'), 600);
  if (ok) { if (c.sel.some(id => id < today())) S.mfilter = 'all'; S.sheet = null; S.cal = null; toast(n ? `${n}개 경기를 추가함.` : '이미 경기가 있는 날짜라 추가하지 않음.'); render() }
}
async function moveSession() {
  const c = S.cal; const from = c.from, to = c.sel[0]; if (!to || S.sessions[to]) return; const s = S.sessions[from];
  const ok = await w(async () => { const d = JSON.parse(JSON.stringify(s)); d.date = to;
    if (s.applyOpen) { const diff = (new Date(to) - new Date(from)) / 864e5; const mv = x => { const t = new Date(x); t.setDate(t.getDate() + diff); return `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}T${p2(t.getHours())}:${p2(t.getMinutes())}` }; d.applyOpen = mv(s.applyOpen); if (s.applyClose) d.applyClose = mv(s.applyClose) }
    await S.store.set(sp(to), d); await S.store.del(sp(from)) });
  if (ok) { if (S.sid === from) S.sid = to; S.sheet = null; S.cal = null; toast(`${fmtDate(to)}로 옮김.`); render() }
}
function aDraftBar(s) { const host = !!s.room?.admin?.in; return `<div class="e-dbar"><button class="e-dback" data-act="dexit" aria-label="나가기">‹</button><b>드래프트${s.no ? ` · ${s.no}회` : ''}</b><span class="e-dhost ${host ? 'on' : ''}">${host ? '운영진 입장' : '운영진 대기'}</span></div>` }
function dEntry(s) { const ks = KEYS.filter(k => s.captains?.[k]); const np = (s.picks || []).length; const st = s.draftStatus === 'done' ? '드래프트 완료' : s.draftStatus === 'live' ? `진행 중 · ${np}픽` : s.cardgame && !s.cardgame.doneAt ? '카드 뽑는 중' : '시작 전';
  const caps = ks.map(k => { const t = team(s, k); const on = !!s.room?.[k]?.in; return `<li class="${t.picked ? 'tgr' : ''}" style="--tc:${t.color || '#888'};--ti:${inkOn(t.color || '#888')}">${t.picked ? `<img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true">` : ''}<i></i><b>${esc(pname(s.captains[k]))}</b><small>${t.picked ? esc(t.name) : k + '팀'}${on ? ' · 입장' : ''}</small></li>` }).join('');
  return `<div class="dentry"><div class="de-hd"><b>드래프트</b><span class="de-st ${s.draftStatus || ''}">${st}</span></div>${caps ? `<ul class="de-caps">${caps}</ul>` : ''}<button class="btn primary de-go" data-act="denter">드래프트 입장 ›</button><small class="de-tip">드래프트 전용 화면으로 들어갑니다</small></div>` }
function viewRun() {
  const sid = adminSid(); if (!sid) return `<div class="panel" style="margin-top:14px"><p class="empty">경기가 없음. 일정 메뉴에서 먼저 추가하기.</p></div>`;
  S.sid = sid; const s = S.sessions[sid]; const ms = sessMatches(sid);
  let step = S.step || (s.stage === 'match' && ms.length && ms.every(m => m.status === 'done') ? 'result' : s.stage);
  if (step === 'draft' && S.dm) return S.dIn === sid ? `<div class="dmroot">${aDraftBar(s)}${vDraft(s)}</div>${s.draftStatus === 'done' ? nextBar(s, 'draft') : ''}` : adminBar() + draftRestoreBar(s) + dEntry(s) + (s.draftStatus === 'done' ? nextBar(s, 'draft') : ''); // 0.6.93 휴대폰: 입장 버튼 → 드래프트 전용 화면
  let h = adminBar();
  if (step === 'notice') step = 'trade';
  // 지금 할 일 안내 카드는 0.6.27부터 숨김 (단계 표시줄 · 아래 버튼으로 충분)
  if (step === 'settle') h += stlOn(s) ? vSettle(s) : '<div class="panel pad"><p class="note" style="margin:0">운영비 정산은 2027년 경기부터 사용함.</p></div>';
  else if (step === 'result') h += ms.length ? vResultDetail(s) + `` : `<div class="panel pad" style="margin-top:14px"><p class="empty" style="padding:8px 0">아직 경기 기록이 없음. 팀 확정 단계에서 경기 일정을 만들거나, "기록 붙여넣기"로 지난 기록을 넣을 수 있음.</p><button class="btn sm" style="margin-top:8px" data-act="impopen">📋 기록 붙여넣기</button></div>`;
  else h += ({ apply: vApply, captain: vCaptain, draft: vDraft, trade: vTrade, match: vMatchDay })[step](s);
  return h + nextBar(s, step);
}
// 운영 단계마다 같은 자리(PC 오른쪽 아래 · 휴대폰 아래 메뉴 위)에 '다음 단계' 버튼을 둬요. 할 일이 남아 있으면 버튼이 잠기고 남은 항목이 왼쪽에 보여요.
function nextBar(s, step) { if (!S.admin) return ''; const ms = sessMatches(s.date); const st = stageIdx(s.stage); const go = v => `data-act="flowgo" data-v="${v}"`;
  let items = [], btn = '', label = '', on = true, sec = '';
  const chk = (ok, txt) => items.push([!!ok, txt]);
  if (step === 'apply') { const c = appCounts(s);
    if (s.stage === 'apply') { chk(c.sel >= 3, `선발 ${c.sel}명`); chk(applyClosed(s), applyClosed(s) ? '신청 마감' : '신청 받는 중'); on = c.sel >= 3 && applyClosed(s); btn = 'data-act="gostage" data-v="captain"'; label = '신청 확정 · 팀·도우미로';
      if (sStatus(s).k === 'open') sec = '<button class="btn" data-act="closenow">지금 마감</button>' }
    else { btn = go('captain'); label = '팀·도우미로' } }
  else if (step === 'captain') { const nOp = (s.ops || []).filter(p => p && S.players[p]).length, nCap = TK(s).filter(k => s.captains?.[k]).length; const pk = parkApps(s).length, pw = (s.parkWin || []).length;
    chk(nOp >= nC(s), `운영자 ${Math.min(nOp, nC(s))}/${nC(s)}`); chk(nCap === nT(s), `주장 ${nCap}/${nT(s)}`); chk((s.duty?.ball || []).length, '공당'); chk((s.duty?.drink || []).length, '물당'); chk(!parkN(s) || !pk || pw >= Math.min(pk, parkN(s)), !parkN(s) ? '주차 없음' : pk ? `주차 ${pw}/${Math.min(pk, parkN(s))}` : '주차 신청 없음');
    if ((s.draftStatus || 'ready') !== 'ready' || s.room?.open) { btn = go('draft'); label = '드래프트로'; items = [] } // 주장이 먼저 '입장'만 눌러 둔 경우(room은 있지만 열리지 않음)에는 아직 방 열기
    else { on = items.every(x => x[0]); btn = 'data-act="openroom"'; label = '드래프트 방 열기'; if (!on) sec = `<button class="btn" data-act="autoroles" data-id="${s.date}">추천으로 채우기</button>` } }
  else if (step === 'draft') { const tot = (s.applicants || []).length, picked = TK(s).reduce((a, k) => a + teamPlayers(s, k).length, 0);
    if (s.draftStatus === 'done') { btn = go('trade'); label = '팀 확정·공지로' } else { chk(false, s.draftStatus === 'live' ? `지명 ${picked}/${tot}` : '드래프트 시작 전'); on = false; btn = go('trade'); label = '팀 확정·공지로' } }
  else if (step === 'trade') { chk(s.draftStatus === 'done', '드래프트 완료'); chk(!!s.teamNoticeAt, s.teamNoticeAt ? '팀 발표 알림 보냄' : '팀 발표 알림 (선택)'); items = items.map((x, i) => i === 1 ? [true, x[1], !s.teamNoticeAt] : x);
    on = s.draftStatus === 'done' && allPicked(s); if (ms.length) { btn = go('match'); label = '경기진행으로' } else { btn = 'data-act="mkmatches"'; label = '팀 확정 · 경기진행으로' } }
  else if (step === 'match') { const d = ms.filter(m => m.status === 'done').length; chk(ms.length && d === ms.length, `경기 ${d}/${ms.length || NG(s)}`); on = !!ms.length && d === ms.length; btn = go('result'); label = '경기결과로' }
  else if (step === 'result') { if (stlOn(s)) { btn = go('settle'); label = '운영비 정산으로' } else { btn = ''; label = '모든 단계 완료 ✓' } }
  else if (step === 'settle') { if (s.closed) { const k = stlStepOf(s); if (k < 1) { btn = 'data-act="stlstep" data-v="1"'; label = '공지·입금 확인'; on = true } else { const R = stlRecv(s, stlCalc(s)); on = false; label = R.todo.length ? `입금 확인 ${R.done}/${R.todo.length}` : '정산 완료됨 ✓'; btn = '' } }
    else if (S.stlConfirm === s.date) { btn = 'data-act="stlclose" data-v="1"'; label = '정말 정산 완료'; sec = '<button class="btn" data-act="stlclose" data-v="0">취소</button>' }
    else { const C = stlCalc(s); const k = stlStepOf(s); chk(C.F > 0, '구장 사용료'); if (k < 1) { btn = `data-act="stlstep" data-v="${k + 1}"`; label = `다음: ${STL_STEPS[k + 1][1]}`; on = true } else { btn = 'data-act="stlclose"'; label = '정산 확정하고 잠그기'; on = C.F > 0 } } }
  else return '';
  const chips = items.map(([ok, txt, opt]) => `<span class="nb-c ${ok ? (opt ? 'opt' : 'ok') : ''}">${ok && !opt ? '✓' : '○'} ${esc(txt)}</span>`).join('');
  setTimeout(() => { const d = document.querySelector('.chatdock'); document.documentElement.style.setProperty('--cdh', (d && d.getClientRects().length ? Math.round(d.getBoundingClientRect().height) : 0) + 'px') }, 0);
  return `<div class="nb-sp"></div><div class="nextbar ${step === 'draft' ? 'up' : ''}" role="region" aria-label="다음 단계"><div class="nb-in"><div class="nb-left">${chips}</div>${sec}<button class="btn primary nb-go ${S.stlConfirm === s.date && step === 'settle' ? 'danger' : ''}" ${btn} ${on && btn ? '' : 'disabled'}>${esc(label)}${btn && !/v="1"/.test(btn) && step !== 'settle' ? ' →' : ''}</button></div></div>` }
