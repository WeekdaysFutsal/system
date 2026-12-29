/* ───────── admin: 공지 (posters & texts) ───────── */
function pushGroups(s0) { if (!s0) return {}; const c = s0.stage === 'apply' ? classify(s0) : null;
  const all = c ? c.rows.map(r => r.pid) : [...(s0.applicants || []), ...(s0.waitlist || [])]; const sel = c ? c.sel.map(r => r.pid) : (s0.applicants || []);
  const duty = k => { const fix = s0.duty?.[k] || []; return fix.length ? fix : Object.entries(s0.dutyReq?.[k] || {}).filter(([, v]) => v).map(([p0]) => p0) };
  const uniq = a => [...new Set(a.filter(p0 => p0 && S.players[p0]))];
  return { apps: uniq(all), sel: uniq(sel), ball: uniq(duty('ball')), drink: uniq(duty('drink')), park: uniq(Object.keys(s0.park || {}).filter(p0 => s0.park[p0])) } }
const RULE_TARGETS = [['all', '전체 회원'], ['apps', '신청자 (대기 포함)'], ['unapplied', '아직 신청 안 한 회원'], ['sel', '참가자 (대기 제외)'], ['ball', '⚽ 공당'], ['drink', '🥤 물당'], ['park', '🚗 주차 신청자']];
const RULE_EVENTS = [['applyOpen', '신청 오픈'], ['applyClose', '신청 마감'], ['match', '경기 시작']];
const SYS_RULES = {
  sys_open: { sys: 'open', ptype: 'open', kind: 'event', event: 'applyOpen', offsetMin: 0, target: 'all', title: '📢 경기 신청 Open', body: '{날짜} {시간} · {구장}\n지금 앱에서 신청하기! (선착순)' },
  sys_closing: { sys: 'closing', ptype: 'closing', kind: 'event', event: 'applyClose', offsetMin: -120, target: 'unapplied', title: '⏰ 신청 마감 2시간 전', body: '{날짜} {시간} · {구장}\n아직 신청하지 않음.' },
  sys_day: { sys: 'day', ptype: 'day', kind: 'event', event: 'match', offsetMin: -540, target: 'sel', title: '⚽ 오늘 {시간} 경기가 있음', body: '{구장}\n공당 {공당} · 물당 {물당}' },
  sys_promote: { sys: 'promote', ptype: 'promote', kind: 'trigger', trigger: 'promote', title: '🎉 선발됨!', body: '{날짜} 경기 대기에서 선발로 올라감. 꼭 참석하기!' },
  sys_captain: { sys: 'captain', ptype: 'captain', kind: 'trigger', trigger: 'captain', title: 'Ⓒ 주장으로 지정됨', body: '{날짜} 경기 주장. 앱에서 드래프트에 참여하기.' },
  sys_team: { sys: 'team', ptype: 'team', kind: 'trigger', trigger: 'team', title: '📣 팀 발표! 내 팀은 {팀}', body: '{날짜} 경기 · 주장 {주장}\n팀원 {팀원}' } };
const TRIGGER_DESC = { promote: ['누군가 취소해서 대기에서 선발로 올라갔을 때', '올라간 회원 본인', '{날짜} {시간} {구장}'], captain: ['운영진이 주장으로 지정했을 때', '주장이 된 회원', '{날짜} {시간} {구장} {팀} {주장}'], team: ['드래프트가 끝났을 때', '각 팀원', '{날짜} {시간} {구장} {팀} {주장} {팀원}'] };
// 저장된 주장 지정 알림 제목의 왕관을 C로 한 번만 바꿈 (문구는 그대로)
async function fixCapRule() { const t = S.rules?.sys_captain?.title; if (!S.admin || S.capRuleFix || !t?.includes('👑')) return; S.capRuleFix = true; try { await S.store.update('pushRules/sys_captain', { title: t.replaceAll('👑', 'Ⓒ') }) } catch (e) { console.warn(e) } }
async function seedSysRules() { if (S.sysSeeding || !S.rules || !S.admin) return; const miss = Object.keys(SYS_RULES).filter(id => !S.rules[id]); if (!miss.length) return; S.sysSeeding = true;
  try { for (const id of miss) { const def = SYS_RULES[id]; const sentFor = {}; if (def.kind === 'event') Object.entries(S.sessions).forEach(([sid, x]) => { const n = x.notified || {}; if (n[def.sys]) sentFor[sid] = n[def.sys] });
      await S.store.set('pushRules/' + id, { ...def, on: true, sentFor, createdAt: 1 }) } } catch (e) { console.warn(e) } S.sysSeeding = false }
function ruleDesc(R) { if (R.kind === 'trigger') { const d = TRIGGER_DESC[R.trigger] || ['', '']; return `${d[0]} · ${d[1]}` } const tg = (RULE_TARGETS.find(x => x[0] === R.target) || [, '전체 회원'])[1];
  if (R.kind === 'date') return `${R.at ? R.at.replace('T', ' ') : '-'} 한 번 · ${tg}${R.sentAt ? ' · ✓ 보냄' : ''}`;
  const m = Math.abs(+R.offsetMin || 0), h = Math.floor(m / 60), mm = m % 60; const off = m ? `${h ? h + '시간' : ''}${mm ? ' ' + mm + '분' : ''} ${+R.offsetMin < 0 ? '전' : '후'}` : '그 시각';
  return `경기마다 · ${(RULE_EVENTS.find(x => x[0] === R.event) || [, '-'])[1]} ${off.trim()} · ${tg}` }
const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'], CHO_BASE = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
const CHO_TABS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
function choOf(name) { const c = String(name || '').trim().charCodeAt(0); if (c >= 0xAC00 && c <= 0xD7A3) { const k = CHO[Math.floor((c - 0xAC00) / 588)]; return CHO_BASE[k] || k } return '기타' }
function pushComposer() { const ids = Object.keys(S.sessions).filter(id => !S.sessions[id].practice).sort().reverse().slice(0, 12); if (!S.pnSid || !S.sessions[S.pnSid]) S.pnSid = runSid() || ids[0] || null;
  const s0 = S.pnSid ? S.sessions[S.pnSid] : null; const G = pushGroups(s0); S.pnSel ??= [];
  const members = byName(Object.keys(S.players).filter(id => !isOut(S.players[id])));
  const grp = [['all', '전체 회원', members.length], ['apps', '신청자 (대기 포함)', G.apps?.length || 0], ['sel', '참가자 (대기 제외)', G.sel?.length || 0], ['ball', '⚽ 공당', G.ball?.length || 0], ['drink', '🥤 물당', G.drink?.length || 0], ['park', '🚗 주차 신청자', G.park?.length || 0]];
  const sel = new Set(S.pnSel); const q = (S.pnQ || '').trim();
  const byCho = {}; members.forEach(id => { const k = choOf(pname(id)); (byCho[k] ??= []).push(id) }); const tabs = [...CHO_TABS, ...(byCho['기타'] ? ['기타'] : [])];
  if (!S.pnTab || (S.pnTab !== 'sel' && !byCho[S.pnTab])) S.pnTab = tabs.find(t => byCho[t]) || 'ㄱ';
  const shown = q ? members.filter(id => pname(id).includes(q)) : S.pnTab === 'sel' ? members.filter(id => sel.has(id)) : (byCho[S.pnTab] || []);
  const choTabs = `<div class="chotabs" role="tablist"><button role="tab" class="cho sel-tab" data-act="pntab" data-k="sel" aria-selected="${S.pnTab === 'sel' && !q}">선택됨<b>${sel.size}</b></button>${tabs.map(t => { const n = (byCho[t] || []).length, m = (byCho[t] || []).filter(id => sel.has(id)).length; return `<button role="tab" class="cho" data-act="pntab" data-k="${t}" aria-selected="${S.pnTab === t && !q}" ${n ? '' : 'disabled'}>${t}${m ? `<i>${m}</i>` : ''}</button>` }).join('')}</div>`;
  seedSysRules(); const order = Object.keys(SYS_RULES); const all = Object.entries(S.rules || {}); const delSys = all.filter(([id, R]) => R.sys && R.deleted);
  const rules = all.filter(([, R]) => !R.deleted).sort((x, y) => { const a = order.indexOf(x[0]), b = order.indexOf(y[0]); if (a >= 0 || b >= 0) return (a < 0 ? 99 : a) - (b < 0 ? 99 : b); return (y[1].createdAt || 0) - (x[1].createdAt || 0) });
  return `<div class="pnwrap"><div class="pncol">
    <section class="panel pad"><h3 class="pnh">① 발송 그룹</h3><label class="pf"><span>기준 경기</span><select class="inp" data-in="pnsid">${ids.map(id => `<option value="${id}" ${id === S.pnSid ? 'selected' : ''}>${fmtDate(id)} ${esc(S.sessions[id].time || '')} · ${esc(S.sessions[id].venue || '')}</option>`).join('')}</select></label>
      <div class="pngrp">${grp.map(([k, n, c]) => `<button class="pgbtn" data-act="pngrp" data-k="${k}" ${c ? '' : 'disabled'}><span>${n}</span><b>${c}</b></button>`).join('')}</div>${ibm(`그룹을 누르면 아래 회원 목록에 그 사람들이 선택됨.`)}</section>
    <section class="panel pad"><div class="pnh2"><h3 class="pnh">② 회원 목록 <small>${sel.size}명 선택</small></h3><button class="linkbtn" data-act="pngrp" data-k="none">선택 해제</button></div>
      <input class="inp" type="search" placeholder="이름 검색 (전체에서 찾기)" value="${esc(S.pnQ || '')}" data-in="pnq" style="margin:8px 0">${choTabs}
      <div class="dpick pnchips">${shown.map(id => `<button class="chip ${sel.has(id) ? 'sel' : ''}" data-act="pntog" data-id="${id}">${sel.has(id) ? '✓ ' : ''}${esc(pname(id))}</button>`).join('') || `<span class="muted">${S.pnTab === 'sel' && !q ? '아직 선택한 회원이 없음.' : '맞는 회원이 없음.'}</span>`}</div>${!q && S.pnTab !== 'sel' && shown.length ? `<div class="chotools"><button class="linkbtn" data-act="pnchoall">${S.pnTab} 모두 선택</button><button class="linkbtn" data-act="pnchonone">${S.pnTab} 모두 해제</button></div>` : ''}</section></div>
  <div class="pncol pnright"><section class="panel pad pnmsg"><h3 class="pnh">③ 메시지</h3>
    <input id="pn-title" class="inp" maxlength="40" placeholder="제목 (예: 이번 주 구장 변경 안내)" value="${esc(S.pnTitle || '')}"><textarea id="pn-body" class="inp" rows="6" maxlength="200" placeholder="내용" style="margin-top:8px">${esc(S.pnBody || '')}</textarea>
    <div class="pnto">받는 사람 <b>${sel.size}명</b>${sel.size ? ` · ${[...sel].slice(0, 4).map(id => esc(pname(id))).join(', ')}${sel.size > 4 ? ` 외 ${sel.size - 4}명` : ''}` : ''}</div>
    <button class="btn primary block" data-act="pushsend" ${sel.size ? '' : 'disabled'}>${sel.size ? `${sel.size}명에게 지금 보내기` : '받는 사람을 고르기'}</button></section>
  <section class="panel pad"><div class="pnh2"><h3 class="pnh">⏰ 자동 알림 <small>${rules.length}개</small></h3><button class="btn sm primary" data-act="rulenew">＋ 새 자동 알림</button></div>
    ${ibm(`정해 둔 때가 되면 서버가 자동으로 보냄(5분 단위). <b>기본</b> 표시는 앱에 처음부터 있던 알림이고, 내용·대상·시기를 고치거나 끌 수 있음.`)}
    ${rules.length ? `<div class="rules">${rules.map(([id, R]) => `<div class="rule ${R.on === false ? 'off' : ''}"><div><b>${R.sys ? '<em class="sysb">기본</em>' : ''}${esc(R.title)}</b><small>${esc(ruleDesc(R))}</small></div><label class="sw"><input type="checkbox" data-in="ruleon" data-id="${id}" ${R.on === false ? '' : 'checked'}><i></i></label><button class="btn sm" data-act="ruleedit" data-id="${id}">수정</button><button class="btn sm danger" data-act="ruledel" data-id="${id}" aria-label="삭제">×</button></div>`).join('')}</div>` : '<p class="muted" style="margin:0">아직 자동 알림이 없음.</p>'}${delSys.length ? `<button class="linkbtn" style="margin-top:8px" data-act="sysrestore">지운 기본 알림 ${delSys.length}개 되살리기</button>` : ''}</section></div></div>` }
function ruleSheet() { const R = S.ruleF || {}; const kind = R.kind || 'event';
  if (kind === 'trigger') { const d = TRIGGER_DESC[R.trigger] || ['', '', ''];
    return `<h4>기본 알림 수정</h4><p class="note" style="margin:0 0 10px"><b>보내는 때</b> ${d[0]}<br><b>받는 사람</b> ${d[1]}</p>
    <label class="pf"><span>제목</span><input class="inp" id="rf-title" maxlength="40" value="${esc(R.title || '')}"></label>
    <label class="pf"><span>내용</span><textarea class="inp" id="rf-body" rows="3" maxlength="200">${esc(R.body || '')}</textarea></label>
    ${ibm(`쓸 수 있는 글자: <b>${d[2].split(' ').join('</b> <b>')}</b>`)}
    <div class="row" style="margin-top:8px"><button class="btn" data-act="rulereset">처음 내용으로</button><button class="btn primary" data-act="rulesave">저장</button></div>` }
  return `<h4>${S.ruleId ? '자동 알림 수정' : '새 자동 알림'}</h4>
    <label class="pf"><span>제목</span><input class="inp" id="rf-title" maxlength="40" value="${esc(R.title || '')}" placeholder="예: {날짜} 경기 신청이 곧 마감"></label>
    <label class="pf"><span>내용</span><textarea class="inp" id="rf-body" rows="3" maxlength="200" placeholder="예: {시간} {구장} · 아직 신청 안 했다면 서두르기">${esc(R.body || '')}</textarea></label>
    ${ibm(`글 속에 <b>{날짜}</b> <b>{시간}</b> <b>{구장}</b> <b>{마감}</b> <b>{공당}</b> <b>{물당}</b>을 쓰면 그 경기 정보로 바뀜.`)}
    <label class="pf"><span>받는 대상</span><select class="inp" id="rf-target">${RULE_TARGETS.map(([k, n]) => `<option value="${k}" ${(R.target || 'all') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <div class="pf"><span>보내는 때</span><div class="seg"><button role="tab" data-act="rulekind" data-k="event" aria-selected="${kind === 'event'}">경기마다 반복</button><button role="tab" data-act="rulekind" data-k="date" aria-selected="${kind === 'date'}">특정 날짜·시간</button></div></div>
    ${kind === 'date' ? `<label class="pf"><span>날짜·시간</span><input class="inp" type="datetime-local" id="rf-at" value="${esc(R.at || '')}"></label>${ibm(`경기 관련 대상(신청자, 공당 등)은 가장 가까운 다음 경기 기준.`)}`
      : `<div class="rf-ev"><select class="inp" id="rf-event">${RULE_EVENTS.map(([k, n]) => `<option value="${k}" ${(R.event || 'applyClose') === k ? 'selected' : ''}>${n}</option>`).join('')}</select><input class="inp" id="rf-h" type="number" min="0" max="168" step="1" value="${Math.floor(Math.abs(+R.offsetMin || 120) / 60)}"><span>시간</span><input class="inp" id="rf-m" type="number" min="0" max="59" step="5" value="${Math.abs(+R.offsetMin || 120) % 60}"><span>분</span><select class="inp" id="rf-dir"><option value="-1" ${(+R.offsetMin || -1) < 0 ? 'selected' : ''}>전</option><option value="1" ${(+R.offsetMin || -1) > 0 ? 'selected' : ''}>후</option></select></div>${ibm(`예: "신청 마감 · 3시간 0분 · 전" → 매 경기 마감 3시간 전에 보냄.`)}`}
    <div class="row" style="margin-top:8px">${R.sys ? '<button class="btn" data-act="rulereset">처음 내용으로</button>' : ''}<button class="btn primary" data-act="rulesave">저장</button></div>` }
function readRuleForm() { const g = id => document.getElementById(id); const R = { ...(S.ruleF || {}) }; if (g('rf-title')) R.title = g('rf-title').value.trim(); if (g('rf-body')) R.body = g('rf-body').value.trim(); if (g('rf-target')) R.target = g('rf-target').value;
  if (g('rf-at')) R.at = g('rf-at').value; if (g('rf-event')) { R.event = g('rf-event').value; R.offsetMin = (+g('rf-dir').value) * ((+g('rf-h').value || 0) * 60 + (+g('rf-m').value || 0)) } return R }
/* 운영 → 경기별 입출금: 경기마다 들어온 돈·나간 돈·남는 돈만 모아 봄 (통장 잔액은 다루지 않음) */
function viewFee() { const ids = Object.keys(S.sessions).filter(id => { const s = S.sessions[id]; return s && (s.closed || +s.settle?.fee > 0 || +s.settle?.fee2 > 0 || (s.settle?.extra || []).length || (gameEnded(s) && sessMatches(id).length)) }).sort().reverse();
  const rows = ids.map(id => { const s = S.sessions[id]; const L = ledgerOf(s); return { id, s, L } }).filter(r => r.s.closed || r.L.tin || r.L.tout); const months = {}; rows.forEach(r => (months[r.id.slice(0, 7)] ??= []).push(r));
  const mk = Object.keys(months); const sel = S.feeMonth && months[S.feeMonth] ? S.feeMonth : 'all'; const shown = sel === 'all' ? rows : months[sel];
  const T = k => shown.reduce((a, r) => a + r.L[k], 0);
  return `<div class="fee">
  <div class="fee-kpi"><div class="kpi"><small>들어온 돈 (매입)</small><b class="pos">${wn(T('tin'))}<em>원</em></b><i>${shown.length}경기</i></div><div class="kpi"><small>나간 돈 (지출)</small><b class="neg">${wn(T('tout'))}<em>원</em></b><i>구장비·사례금·환급·기타</i></div><div class="kpi hl"><small>${T('net') < 0 ? '모자라는 돈' : '남는 돈'}</small><b class="${T('net') < 0 ? 'neg' : ''}">${T('net') < 0 ? '−' : ''}${wn(Math.abs(T('net')))}<em>원</em></b><i>들어온 돈 − 나간 돈</i></div></div>
  ${mk.length > 1 ? `<div class="stl-seg fee-ft" role="group" aria-label="달">${[['all', '전체'], ...mk.map(m => [m, +m.slice(5) + '월'])].map(([k, t]) => `<button class="${sel === k ? 'on' : ''}" data-act="feemonth" data-v="${k}">${t}</button>`).join('')}</div>` : ''}
  <div class="fee-games">${shown.map(({ id, s, L }) => `<section class="panel pad lg fg"><div class="fg-hd"><button class="linkbtn" data-act="gosettle" data-id="${id}">${fmtDate(id)} 경기</button><small>${esc(venueTxt(s) || '')} · ${s.closed ? '정산 완료' : '정산 전'}</small><b class="${L.net < 0 ? 'neg' : 'pos'}">${L.net < 0 ? '모자람 ' : '남음 '}${sgn(L.net)}</b>${L.pending ? `<small class="lg-wait" style="flex-basis:100%">아직 받을 돈 ${wn(L.pending)}원 · 다 받으면 ${sgn(L.expNet)}</small>` : ''}</div>
    <div class="lg-cols"><div class="lg-col in"><div class="lg-hd"><b>＋ 들어온 돈</b><em>${wn(L.tin)}</em></div><ul>${L.IN.map(x => `<li><span>${esc(x.memo)}${x.wait ? ` <small class="lg-wait">받을 돈 ${wn(x.wait)}원 남음</small>` : ''}</span><b>${wn(x.amt)}</b></li>`).join('') || '<li class="muted"><span>없음</span></li>'}</ul></div>
    <div class="lg-col out"><div class="lg-hd"><b>− 나간 돈</b><em>${wn(L.tout)}</em></div><ul>${L.OUT.map(x => `<li><span>${esc(x.memo)}${x.left ? ' <b class="warn-t">송금 전</b>' : ''}</span><b>${wn(x.amt)}</b></li>`).join('') || '<li class="muted"><span>없음</span></li>'}</ul></div></div></section>`).join('') || '<p class="note">아직 정리할 경기가 없음. 경기 일정에 구장 예약비를 넣으면 여기에 나옴.</p>'}</div>
  ${ibm('경기 날짜를 누르면 그 경기의 정산 화면으로 감. 기타 매입·지출은 정산 화면의 “이 경기 입출금”에서 넣음. 회원 입금은 정산 ④ 단계에서 입금 확인한 돈만 들어온 돈으로 잡힘.')}</div>` }
function viewNoticeMenu() {
  const nt = S.noticeTab && S.noticeTab !== 'recruit' ? S.noticeTab : 'team';
  let h = subnav([['team', '팀 공지'], ['month', '월간 일정표'], ['push', '알림'], ['fee', '정산']], nt, 'ntab');
  if (nt === 'fee') return h + viewFee();
  if (nt === 'push') return h + pushComposer();
  if (nt === 'month') return h + (Object.keys(S.sessions).length ? schedPanel() : `<div class="panel"><p class="empty">경기를 먼저 추가하기.</p></div>`);
  if (nt === 'recruit') { const up = Object.keys(S.sessions).filter(id => id >= today()).sort(); if (!up.length) return h + `<div class="panel"><p class="empty">예정된 경기가 없음.</p></div>`;
    if (!up.includes(S.nsid)) S.nsid = up.includes(S.sid) ? S.sid : up[0]; const s = S.sessions[S.nsid];
    return h + `<select class="inp" style="margin-top:12px;max-width:460px" data-in="nsid">${up.map(id => `<option value="${id}" ${id === S.nsid ? 'selected' : ''}>${fmtDate(id)} ${esc(S.sessions[id].time || '')} · ${esc(S.sessions[id].venue || '')}</option>`).join('')}</select><div class="panel pad" style="margin-top:10px;max-width:760px"><pre class="pre">${esc(recruitText(s))}</pre><button class="btn primary block" data-act="copyrecruit">신청 안내 글 복사</button></div>` }
  const done = Object.keys(S.sessions).filter(id => S.sessions[id].draftStatus === 'done').sort().reverse();
  if (!done.length) return h + `<div class="panel pad"><p class="empty" style="padding:10px 0">아직 팀 선정이 끝난 경기가 없음. 경기 메뉴에서 드래프트를 마치면 여기서 팀 공지 이미지를 만들 수 있음.</p></div>`;
  if (!done.includes(S.sid)) { const up = done.filter(id => id >= today()); S.sid = up.length ? up[up.length - 1] : done[0] }
  return h + `<select class="inp" style="margin-top:12px;max-width:460px" data-in="sidpick">${done.map(id => `<option value="${id}" ${id === S.sid ? 'selected' : ''}>${fmtDate(id)} ${esc(S.sessions[id].time || '')} · ${esc(S.sessions[id].venue || '')}</option>`).join('')}</select>` + vNotice(S.sessions[S.sid], true);
}
