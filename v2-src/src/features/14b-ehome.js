/* ───────── v2 E home ───────── */
// v2 회원 홈 (E안 레이아웃): 경기 카드 → 상태 카드(신청 / 신청 후 / 팀 발표 후) → 다가오는 경기 → 지난 경기
// 신청·취소·도우미·주차 등 동작은 기존 함수(applyBox·parkBox·dutyBox·data-act)를 그대로 써요.
// 시안(EgHome·EgApplied·EgMatchday) 구조와 값을 그대로 옮긴 마크업. 스타일은 styles/eg.css
const EG_WX = { cloud: '<path d="M7 16a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.6 9 3.6 3.6 0 0 1 17.5 16z"/>',
  rain: '<path d="M7 15a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.6 8 3.6 3.6 0 0 1 17.5 15z"/><path d="M8.5 18.5 7.5 21M12.5 18.5l-1 2.5M16.5 18.5l-1 2.5"/>',
  drizzle: '<path d="M7 15a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.6 8 3.6 3.6 0 0 1 17.5 15z"/><path d="M9 18.5 8.5 20M13 18.5l-.5 1.5M17 18.5l-.5 1.5"/>',
  storm: '<path d="M7 15a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.6 8 3.6 3.6 0 0 1 17.5 15z"/><path d="m13 15-2.5 3.5h3L11 22"/>',
  snow: '<path d="M7 14a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.6 7 3.6 3.6 0 0 1 17.5 14z"/><circle cx="8" cy="18.5" r=".9" fill="currentColor"/><circle cx="12" cy="20.5" r=".9" fill="currentColor"/><circle cx="16" cy="18.5" r=".9" fill="currentColor"/>',
  fog: '<path d="M4 9h16M6 13h12M4 17h16M8 21h8"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  partly: '<path d="M8 4.5v1.3M3.5 9h1.3M4.8 5.8l.9.9M11.2 5.8l-.9.9"/><path d="M5.6 11a3 3 0 0 1 5-2.6"/><path d="M8.5 19a3.8 3.8 0 1 1 1-7.4 4.6 4.6 0 0 1 8.8 1.4 3 3 0 0 1-.8 6z"/>' };
// 경기일 날씨 효과: 시안처럼 화면 전체 배경(유리판 뒤)에 비·눈
const EG_PIN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
function eRing(n, cap) { const p = cap ? Math.min(100, Math.round(n / cap * 100)) : 0;
  return `<div class="eg-ring" role="img" aria-label="신청 ${n} / ${cap || '-'}" style="--p:${p}%"><div class="eg-ring-bar" aria-hidden="true"></div><div class="eg-ring-n"><span class="bc tn">${n}</span><small class="bc">/ ${cap || '-'}</small></div></div>` }
function eRow(act, id, label, cls = '', extra = '') { return `<button class="eg-row ${cls}" data-act="${act}" data-id="${id}" ${extra}><span>${label}</span><i aria-hidden="true">›</i></button>` }
// 주차·공당·물당·캘린더: 가로 한 줄 타일 — 글자 설명 없이 아이콘 + 이름, 신청하면 금색 + 체크
const EG_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>';
function eTile(act, id, ico, label, st = '', extra = '', note = '') { const inner = `<span class="eg-ti">${ico}</span><b>${label}</b>${note ? `<small>${note}</small>` : ''}${st === 'on' ? '<i class="eg-tck" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></i>' : ''}`;
  return act ? `<button class="gl eg-tile ${st}" data-act="${act}" data-id="${id}" ${extra}>${inner}</button>` : `<div class="gl eg-tile info ${st}" role="note" aria-label="${label} ${st === 'on' ? '확정' : '제외'}">${inner}</div>` }
function eExtraRows(s, sid) { const me = myPid(); if (!me) return ''; let h = ''; const open = sStatus(s).k === 'open';
  if (parkN(s) || s.park?.[me]?.car) { const mine = s.park?.[me]; const won = (s.parkWin || []).includes(me);
    if (s.parkDrawAt) { if (mine?.car) h += eTile('', '', EG_RI.park, '주차', won ? 'on' : 'off', '', won ? '당첨' : participants(s).includes(me) ? '미당첨' : '추첨 제외') }
    else if (mine?.car) h += open ? eTile('parkcancel', s.date, EG_RI.park, '주차', 'on', 'aria-pressed="true" aria-label="주차 신청 취소"') : eTile('', '', EG_RI.park, '주차', 'on');
    else if (open) h += eTile('parkapply', s.date, EG_RI.park, '주차', '', 'aria-pressed="false" aria-label="주차 신청"') }
  if (s.stage !== 'match') { const d = s.duty || {}, rq = s.dutyReq || {};
    for (const [k, nm] of [['ball', '공 당번'], ['drink', '물 당번']]) { const set = d[k] || [];
      if (set.length) { const mine = set.includes(me); h += eTile('', '', EG_RI[k], nm, mine ? 'on' : 'off', '', mine && k === 'drink' && drinkTaskOf(s, me) ? esc(drinkTaskOf(s, me)) : ''); continue }
      const on = !!rq[k]?.[me]; h += eTile('dutyreq', s.date, EG_RI[k], nm, on ? 'on' : '', `data-k="${k}" aria-pressed="${on}" aria-label="${nm} ${on ? '신청 취소' : '신청'}"`) } }
  if (sid) h += eTile('caladd2', sid, EG_CAL, '캘린더', '', 'aria-label="캘린더에 추가"');
  return h ? `<div class="eg-tiles">${h}</div>` : '' }
function eHero(s, sid, st, inner = '', o = {}) { const [, m, d] = sid.split('-'); const isToday = sid === today(); const md = ['teams', 'live'].includes(st.k) || s.draftStatus === 'done'; const wx = wxGet(s);
  const v = venueTxt(s) || '장소 미정'; const vm = v.match(/^(.*?)\s*(The Base.*|[^\s]*구장.*)$/); const vMain = vm ? vm[2] : v, vSub = [vm ? vm[1] : '', o.cap && s.capacity ? `정원 ${s.capacity}명` : ''].filter(Boolean).join(' · ');
  const ko = isToday && !(st.k === 'live') ? eKick(s, sid) : 0;
  const big = isToday && md ? `<div class="eg-big"><span class="bc tn">${esc(s.time || '--:--')}</span><div><span>오늘</span><span class="bc tn ko">KICK OFF</span></div>${ko ? `<div class="egm-ko"><small>킥오프까지</small><b class="bc tn" data-cd="${ko}">${cdTxt(ko - nowS())}</b></div>` : ''}</div>`
    : `<div class="eg-big"><span class="bc tn">${+m}.${p2(+d)}</span><div><span>${dow(sid)}요일</span><span class="bc tn">${esc(s.time || '')}</span></div><span class="eg-dday3 bc tn">${dday(sid)}</span></div>`; // D-day는 날짜 오른쪽 빈 곳에
  const lab = o.lab || (isToday ? 'TODAY' : 'NEXT MATCH');
  return `<section class="gl eg-hero ${inner ? 'eg-mcard' : ''} ${wx ? 'has-wx' : ''}" aria-label="${isToday ? '오늘 경기' : '다음 경기'}">${wxLayer(wx)}${wx ? `<span class="eg-hero-tr">${wxChip(wx)}</span>` : ''}<span class="eg-lab">${lab}${s.no ? ` · ${s.no}회` : ''}</span>${big}<div class="eg-venue">${EG_PIN}<span><b>${esc(vMain)}</b>${vSub ? `<span>${esc(vSub)}</span>` : ''}</span></div>${inner ? `<div class="egm-body">${inner}</div>` : ''}</section>` }
// 경기 카드 안쪽: 팀 발표 후엔 내 팀(색 이름 크게 · 아래 팀원) · 미션 · 버튼 / 신청 오픈 전엔 신청 일정 · 남은 시간 / 그 밖엔 신청 상태 카드
function eListBtn(s, sid) { return `<button class="eg-mini" data-act="applist" data-id="${sid}">신청자 <b class="tn">${appTotal(s)}</b>명 ›</button>` }
// 신청이 열린 뒤 경기가 끝날 때까지 어느 단계든 신청자 목록 버튼을 둠 (카드 안에 이미 있으면 그대로)
function eMatchBody(s, sid, st) { const h = eMatchBody0(s, sid, st); return ['soon', 'done'].includes(st.k) || !appTotal(s) || h.includes('data-act="applist"') ? h : h + `<div class="eg-aplast">${eListBtn(s, sid)}</div>` }
function eMatchBody0(s, sid, st) { const me = myPid(); const d = s.duty || {};
  if (['teams', 'live'].includes(st.k) || (s.draftStatus === 'done' && st.k !== 'done')) { const mt = myTeamIn(s); const live = sessMatches(s.date).some(m => m.status === 'live'); let h = '';
    const roleIco = id => [(d.ball || []).includes(id) && ['ball', '공 당번'], (d.drink || []).includes(id) && ['drink', '물 당번'], (s.parkWin || []).includes(id) && ['park', '주차']].filter(Boolean).map(([k, n]) => `<i class="eg-ri" role="img" aria-label="${n}" title="${n}">${EG_RI[k]}</i>`).join('');
    if (mt) { const t = team(s, mt); const ps = teamPlayers(s, mt); const cap0 = captainOf(s, mt);
      h += `<div class="egm-team" style="--tc:${t.color};--ti:${inkOn(t.color)}"><img src="${EMBLEM_SRC}" alt=""><span class="egm-tlab">내 팀</span><b class="bc egm-tn">${esc(t.name)}</b><div class="eg-chips">${ps.map(id => `<span class="${id === me ? 'me' : ''}">${id === cap0 ? '<i class="cb" aria-label="주장">C</i>' : ''}${esc(pname(id))}${roleIco(id)}</span>`).join('')}</div></div>` }
    if (me) { const L = [(d.ball || []).includes(me) && ['ball', '공 당번', '공 챙기기'], (d.drink || []).includes(me) && ['drink', '물 당번', drinkTaskOf(s, me) || '물·음료 준비']].filter(Boolean);
      if (L.length) h += `<div class="egm-mis">${L.map(([k, n, t]) => `<div class="np-mrow"><i class="eg-ri">${EG_RI[k]}</i><span>${n}</span><b>${esc(t)}</b></div>`).join('')}</div>` }
    h += `<div class="eg-btns"><button class="gl" data-act="rosters" data-id="${sid}">전체 팀</button><button class="eg-cta" data-act="sub" data-v="match">${live ? '<i class="eg-dot"></i>LIVE' : '경기 현황'}</button></div>`;
    return h + (me && dbOn(s) && (d.drink || []).includes(me) ? `<div class="eg-menu">${eRow('dbopen', s.date, `물·음료 구입 ${s.drinkBuy?.[me]?.amt ? `${wn(+s.drinkBuy[me].amt)}원 등록됨` : '영수증 등록'}`)}</div>` : '') }
  if (st.k === 'soon' && s.applyOpen && s.stage === 'apply') { const oT = new Date(s.applyOpen).getTime();
    const steps = [['신청 오픈', fmtDT(s.applyOpen)], ['신청 마감', s.applyClose ? fmtDT(s.applyClose) : '-'], ['팀 발표', '마감 후 드래프트']];
    return `<div class="egm-apl"><ol class="egm-tl">${steps.map(([k, t], i) => `<li class="${i ? '' : 'now'}"><i aria-hidden="true"></i><b>${k}</b><span class="tn">${t}</span></li>`).join('')}</ol></div>` } // 신청 오픈까지 남은 시간은 신청 당일 아래 떠 있는 신청 바에서
  return eState(s, sid, st) }
// 지난 경기 카드: 가장 최근에 끝난 경기의 팀 순위 · 내 결과 · 득점왕 (누르면 경기 결과)
function ePrev(before) { const sid = pastSids().find(id => { if (before && id >= before) return false; const ms = sessMatches(id); return ms.length && ms.every(m => m.status === 'done') }); if (!sid) return '';
  const s = S.sessions[sid]; const rows = standings(sid); if (!rows.length) return ''; const me = myPid(); const mt = me ? myTeamIn(s) : null;
  const myG = me ? Object.values(S.events).filter(e => e.session === sid && e.scorer === me && !e.og).length : 0; const rk = scorerRank(s); const top = rk[0] && rk[0].g > 0 ? rk.filter(r => r.g === rk[0].g) : [];
  const mine = mt && rows.find(r => r.k === mt); const w0 = rows[0]; const W = team(s, w0.k); const gd = r => { const v = r.gf - r.ga; return v > 0 ? '+' + v : String(v) };
  const rec = r => `${r.w}승 ${r.d}무 ${r.l}패`;
  // 0.6.130 지난 경기 카드: 우승 팀을 크게(팀 색 · 트로피 · 반짝임), 나머지 팀은 괘선 목록, 득점왕 배지
  return `<button class="gl egp egp2" data-act="result" data-id="${sid}" aria-label="지난 경기 결과 보기" style="--wc:${W.color};--wi:${inkOn(W.color)}"><span class="egp-hd"><span class="eg-lab">LAST MATCH${s.no ? ` · ${s.no}회` : ''}</span><small>${fmtDate(sid)}</small></span>
    <span class="egp-win"><span class="egp-cf" aria-hidden="true"></span><span class="egp-wt"><span class="egp-crown"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="egpg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset=".55" stop-color="#F5B921"/><stop offset="1" stop-color="#B9780B"/></linearGradient></defs><path fill="url(#egpg1)" d="M18 6h28v6h10v6c0 8-6 14-13 15-2 5-6 8-9 9v8h8c2 0 4 2 4 4v4H18v-4c0-2 2-4 4-4h8v-8c-3-1-7-4-9-9C14 32 8 26 8 18v-6h10V6zm-4 12c0 5 3 8 6 9-1-3-2-6-2-9h-4zm32 0c0 3-1 6-2 9 3-1 6-4 6-9h-4z"/><path fill="#fff" opacity=".45" d="M24 10h4v14c0 3 1 6 3 8-4-1-7-5-7-10V10z"/></svg>WINNER${w0.k === mt ? ' · 내 팀' : ''}</span><b class="egp-wn bc">${esc(W.name)}</b><span class="egp-ws"><b class="bc tn">${w0.pts}</b><small>점</small><span>${rec(w0)} · 득실 ${gd(w0)}</span></span></span><span class="egp-tro" aria-hidden="true"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="egpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset=".55" stop-color="#F5B921"/><stop offset="1" stop-color="#B9780B"/></linearGradient></defs><path fill="url(#egpg)" d="M18 6h28v6h10v6c0 8-6 14-13 15-2 5-6 8-9 9v8h8c2 0 4 2 4 4v4H18v-4c0-2 2-4 4-4h8v-8c-3-1-7-4-9-9C14 32 8 26 8 18v-6h10V6zm-4 12c0 5 3 8 6 9-1-3-2-6-2-9h-4zm32 0c0 3-1 6-2 9 3-1 6-4 6-9h-4z"/><path fill="#fff" opacity=".45" d="M24 10h4v14c0 3 1 6 3 8-4-1-7-5-7-10V10z"/></svg></span></span>
    <span class="egp-rest">${rows.slice(1).map(r => { const T = team(s, r.k); return `<span class="egp-q ${r.k === mt ? 'mine' : ''}"><i class="rk">${r.rank}</i><i class="egp-dot" style="--tc:${T.color}"></i><b class="bc">${esc(T.name)}</b>${r.k === mt ? '<em class="egp-me">내 팀</em>' : ''}<small>${rec(r)}</small><span class="tn">${r.pts}점</span></span>` }).join('')}</span>
    <span class="egp-ft">${top.length ? `<span class="egp-boot"><i aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff" stroke="#1A1400" stroke-width="1.6"/><path fill="#1A1400" d="M12 7.2l3.6 2.6-1.4 4.2H9.8L8.4 9.8z"/><path stroke="#1A1400" stroke-width="1.3" fill="none" d="M12 7.2V3M15.6 9.8l4-1.4M14.2 14l2.5 3.5M9.8 14l-2.5 3.5M8.4 9.8l-4-1.4"/></svg></i><small>득점왕</small><b>${top.length <= 2 ? top.map(x => esc(pname(x.id))).join(' · ') : top.length + '명'}</b><em class="tn">${top[0].g}골</em></span>` : ''}${mine ? `<span class="egp-mine">내 팀 <b>${mine.rank}위</b> · 승점 +${dayPts(mine.rank, nT(s))}${myG ? ` · ${myG}골` : ''}</span>` : ''}<i aria-hidden="true">›</i></span></button>` }
// 당번·주차 아이콘 (내 팀 카드 칩)
const EG_RI = { ball: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m12 7.5 4 2.9-1.5 4.7h-5L8 10.4z"/><path d="M12 3v4.5M21 10l-5 .4M17.5 19.5l-3-4.4M6.5 19.5l3-4.4M3 10l5 .4"/></svg>', drink: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h5M10 2.5v3L7.5 9v11a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5V9L14 5.5v-3"/><path d="M7.5 13h9"/></svg>', park: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M10 16.5v-9h3a2.75 2.75 0 0 1 0 5.5h-3"/></svg>' };
function eState(s, sid, st) { let a = applyState(s); if (s.stage !== 'apply' && ['in', 'wait'].includes(a.k)) { const r = classify(s).rows.find(x => x.pid && x.pid === myPid()); if (r) a = { ...a, n: a.n || r.n, tier: r.tier, auto: !!r.auto } } // 명단 확정 뒤에도 신청 순번·순위를 그대로 보임
  const c = appCounts(s); const cap = s.capacity || 0;
  // 1) 신청 중 · 아직 신청 안 함 (EgHome)
  if (st.k === 'open' && !['in', 'wait'].includes(a.k)) { const full = cap && c.sel >= cap; const left = Math.max(0, cap - c.sel); const cm = s.applyClose ? new Date(s.applyClose).getTime() : 0; const busy = S.applyBusy === s.date;
    return `<section class="gl eg-apply" aria-label="신청"><div class="eg-aprow">${eRing(c.sel, cap)}<div class="eg-apinfo"><span class="eg-pill">신청 중</span><span class="eg-left">${full ? `대기 ${c.wait}` : `남은 자리 ${left}`}</span>${cm ? `<span class="eg-close">마감 ${fmtDT(s.applyClose)}</span><span class="bc tn eg-cd" data-cd="${cm}">${cdTxt(cm - nowS())}</span>` : ''}</div></div><button class="eg-cta applybtn" data-act="apply" data-id="${s.date}" ${busy ? 'disabled aria-busy="true"' : ''}>${busy ? '신청 저장 중…' : full ? '대기 신청하기' : '신청하기'}</button></section>` }
  // 2) 신청 후 (선발 / 대기) · 팀 발표 전 (EgApplied)
  if (['in', 'wait'].includes(a.k) && a.n && !a.noname && !a.auto && !['teams', 'live'].includes(st.k) && s.draftStatus !== 'done') { const w = a.k === 'wait'; const canC = st.k === 'open' || w || ((s.draftStatus || 'ready') === 'ready' && ['apply', 'captain'].includes(s.stage) && st.k !== 'done');
    const tier = a.tier != null && isBase(s) ? ` · <button class="tierlink" data-act="tierwhy">${TIER[a.tier]}</button>` : '';
    return `<section class="gl eg-done ${w ? 'wait' : ''}" aria-label="내 신청"><div class="eg-check" aria-hidden="true">${w ? `<span class="bc tn">${a.n}</span>` : '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'}</div><div class="eg-doneinfo"><span class="eg-st">${w ? '대기' : '선발'}</span><span class="tn">신청 ${a.n}번째${tier}</span><span>${st.k === 'open' && s.applyClose ? `팀 발표 ${fmtDT(s.applyClose).replace(/ \d+:\d+$/, '')}` : w ? '자리가 나면 알림' : '팀 발표 대기'}</span></div><div class="eg-doneact">${eListBtn(s, sid)}${canC ? `<button class="eg-mini danger" data-act="applycancel" data-id="${sid}">${w ? '대기 취소' : st.k === 'open' ? '신청 취소' : '참가 취소'}</button>` : ''}</div></section>
${canC && !w ? '<p class="np-warn">마감 후 취소 시 다음 경기 신청 순위 맨 뒤</p>' : ''}${eExtraRows(s, sid)}` }
  // 3) 팀 발표 후 ~ 경기 중 (EgMatchday)
  if (['teams', 'live'].includes(st.k) || (s.draftStatus === 'done' && st.k !== 'done')) { const mt = myTeamIn(s); const me = myPid(); const d = s.duty || {};
    const roleIco = id => [(d.ball || []).includes(id) && ['ball', '공 당번'], (d.drink || []).includes(id) && ['drink', '물 당번'], (s.parkWin || []).includes(id) && ['park', '주차']].filter(Boolean).map(([k, n]) => `<i class="eg-ri" role="img" aria-label="${n}" title="${n}">${EG_RI[k]}</i>`).join('');
    const live = sessMatches(s.date).some(m => m.status === 'live');
    let h = '';
    if (mt) { const t = team(s, mt); const ps = teamPlayers(s, mt); const cap0 = captainOf(s, mt);
      h += `<section class="eg-team" aria-label="내 팀" style="--tc:${t.color};--ti:${inkOn(t.color)}"><img src="${EMBLEM_SRC}" alt=""><div class="eg-team-in"><span class="bc eg-tn">${esc(t.name)}</span><div class="eg-chips">${ps.map(id => `<span class="${id === me ? 'me' : ''}">${id === cap0 ? '<i class="cb" aria-label="주장">C</i>' : ''}${esc(pname(id))}${roleIco(id)}</span>`).join('')}</div></div></section>` }
    h += eMatchday(s, sid, mt, live);
    h += `<div class="eg-btns"><button class="gl" data-act="rosters" data-id="${sid}">전체 팀</button><button class="eg-cta" data-act="sub" data-v="match">${live ? '<i class="eg-dot"></i>LIVE' : '경기 현황'}</button></div>`;
    return h + (me && dbOn(s) && (d.drink || []).includes(me) ? `<section class="gl eg-menu">${eRow('dbopen', s.date, `물·음료 구입 ${s.drinkBuy?.[me]?.amt ? `${wn(+s.drinkBuy[me].amt)}원 등록됨` : '영수증 등록'}`)}</section>` : '') }
  // 4) 그 밖의 단계(신청 전·마감 후·드래프트 중·자동 신청 등): 기존 카드
  const ab = applyBox(s, true, true); S.heroEx = ''; const act = ab && ['open', 'soon'].includes(st.k) ? '' : homeAction(s, st, false); // 신청 상태 카드는 한 번만
  return `${ab ? `<section class="gl eg-misc">${ab}</section>` : ''}${act && !act.includes('apbig') ? `<section class="gl eg-misc">${act}</section>` : ''}` }
function eUpcoming(sid) { const ids = Object.keys(S.sessions).filter(id => id > sid && !S.sessions[id]?.practice && !isComplete(id)).sort().slice(0, 2);
  return (!ids.length ? '' : `<section class="eg-up" aria-label="다가오는 경기">${ids.map(id => { const x = S.sessions[id]; const [, m, d] = id.split('-'); const o = x.applyOpen ? new Date(x.applyOpen) : null;
    return `<button class="gl" data-act="tab" data-v="sched" data-id="${id}"><b>${+m}.${p2(+d)} ${dow(id)}</b><span>${x.no ? x.no + '회 · ' : ''}${o ? `${o.getMonth() + 1}.${p2(o.getDate())} 신청` : esc(x.time || '')}</span></button>` }).join('')}</section>`) }
// 경기 당일 (재정립 3단계): 킥오프 카운트다운 · 내 미션(공 당번·물 당번)
function eKick(s, sid) { if (sid !== today() || !s.time) return 0; const t = new Date(`${sid}T${s.time}`).getTime(); return t > nowS() ? t : 0 }
function eMatchday(s, sid, mt, live) { const me = myPid(); const d = s.duty || {}; let h = '';
  const ko = live ? 0 : eKick(s, sid); if (ko) h += `<section class="gl np-kick"><small>킥오프까지</small><b class="bc tn" data-cd="${ko}">${cdTxt(ko - nowS())}</b><span>${esc(s.time)} · ${esc(venueTxt(s) || '')}</span></section>`;
  if (me) { const L = [(d.ball || []).includes(me) && ['ball', '공 당번', '공 챙기기'], (d.drink || []).includes(me) && ['drink', '물 당번', drinkTaskOf(s, me) || '물·음료 준비']].filter(Boolean);
    if (L.length) h += `<section class="gl np-mis"><small>내 미션</small>${L.map(([k, n, t]) => `<div class="np-mrow"><i class="eg-ri">${EG_RI[k]}</i><span>${n}</span><b>${esc(t)}</b></div>`).join('')}</section>` }
  return h }
// 경기 결과 카드 (재정립 4단계): 경기 끝난 뒤 3일 동안 홈 맨 위에 내 결과
function eMyResult() { const me = myPid(); if (!me) return ''; const sid = pastSids().find(id => { const ms = sessMatches(id); return ms.length && ms.every(m => m.status === 'done') }); if (!sid) return ''; const t0 = new Date(today() + 'T00:00').getTime(), t1 = new Date(sid + 'T00:00').getTime(); if (t0 - t1 > 3 * 864e5) return '';
  const s = S.sessions[sid]; const mt = myTeamIn(s); if (!mt) return ''; const rw = standings(sid).find(r => r.k === mt); if (!rw) return ''; const pt = dayPts(rw.rank, nT(s)); const T = team(s, mt);
  const myG = Object.values(S.events).filter(e => e.session === sid && e.scorer === me && !e.og).length; const rk = scorerRank(s); const top = rk[0] && rk[0].g > 0 ? rk.filter(r => r.g === rk[0].g) : [];
  const SY = sid.slice(0, 4); const W = winRows(SY).rows; const mine = W.find(r => r.id === me); let chg = '';
  if (mine) { const p0 = r => r.pts - ((r.days || []).find(d => d.sid === sid)?.pt || 0); const before = 1 + W.filter(r => r.id !== me && p0(r) > p0(mine)).length; chg = before !== mine.rank ? `${before}위 → <b>${mine.rank}위</b>` : `<b>${mine.rank}위</b> 유지` }
  return `<section class="gl np-res" style="--tc:${T.color}"><div class="np-res-hd"><small>${fmtDate(sid)} 경기 결과</small><b><i class="rx-dot" style="--tc:${T.color}"></i>${esc(T.name)} ${rw.rank}위</b></div>
    <div class="np-res-n"><div><small>승점</small><b class="bc tn">+${pt}</b></div><div><small>내 골</small><b class="bc tn">${myG}</b></div><div><small>시즌 순위</small><span>${chg || '-'}</span></div></div>
    ${top.length ? `<div class="np-res-k"><span class="np-card"><b>${top[0].g}</b><small>골</small></span><span><small>오늘의 득점왕</small><b>${top.length <= 2 ? top.map(x => esc(pname(x.id))).join(' · ') : top.length + '명'}</b></span></div>` : ''}
    <button class="eg-mini" data-act="result" data-id="${sid}">경기 결과 전체 보기 ›</button></section>` }
// 내 시즌 카드: 금색 카드에 시즌 승점 순위 · 누르면 개인 승점 순위로
function eMyCard() { const me = myPid(); if (!me || !S.players[me] || isGuest(me)) return ''; const SY = curSeason(); const r = winRows(SY).rows.find(x => x.id === me); const g = goalRows(SY).rows.find(x => x.id === me);
  if (!r) return '';
  return `<button class="gl np-me" data-act="gorank" aria-label="내 시즌 기록 보기"><span class="np-card"><b>${r.rank}</b><small>위</small></span><span class="np-me-t"><small>${SY} 시즌 · 내 기록</small><b>승점 ${r.pts} · ${r.n}경기${g ? ` · ${g.g}골` : ''}</b></span><i aria-hidden="true">›</i></button>` }
// 홈: 경기 하나 = 카드 하나. PC는 왼쪽 = 이번 경기, 오른쪽 = 다음 경기 · 내 시즌 기록 · 지난 경기
// 0.6.129 경기 탭 첫 화면 「홈」: 지난 경기 · 오늘 경기(경기 날만) · 다음 경기 1개
function viewEMain() { const t = today(); let h = '';
  const dd = myDrinkDue(); if (dd) h += `<button class="dbnudge" data-act="dbopen" data-id="${dd}">🥤 <span><b>${fmtDate(dd)} 물당 구입 금액 등록</b></span><em>등록 ›</em></button>`;
  const ids = Object.keys(S.sessions).sort(); const tod = S.sessions[t] ? t : null; const nx = ids.find(id => id > t && !isComplete(id)) || null;
  h += ePrev(t);
  S.sid = tod || nx || S.sid; S.naTopSid = null; S.heroEx = '';
  if (tod) { const s = S.sessions[tod]; const st = sStatus(s); h += eHero(s, tod, st, eMatchBody(s, tod, st), { cap: !['teams', 'live'].includes(st.k) }) }
  if (nx) { const s2 = S.sessions[nx]; const st2 = sStatus(s2); h += eHero(s2, nx, st2, eMatchBody(s2, nx, st2), tod ? { lab: 'NEXT MATCH', cap: true } : { cap: !['teams', 'live'].includes(st2.k) }) }
  if (!tod && !nx) h += `<section class="gl eg-hero"><span class="eg-lab">NEXT MATCH</span><div class="eg-empty">예정된 경기 없음</div></section>`;
  [tod, nx].forEach(x => x && closePush(S.sessions[x]));
  return `<div class="e-home eg eg-v3">${h}</div>` }
// 0.6.129 「다가오는 경기」: 오늘 이후 예정된 경기를 모두 카드로
function viewEUpcoming() { const t = today(); const ids = Object.keys(S.sessions).sort().filter(id => id >= t && !isComplete(id));
  if (!ids.length) return `<div class="e-home eg eg-v3"><section class="gl eg-hero"><span class="eg-lab">UPCOMING</span><div class="eg-empty">예정된 경기 없음</div></section></div>`;
  const h = ids.map((id, i) => { const s = S.sessions[id]; const st = sStatus(s); return eHero(s, id, st, eMatchBody(s, id, st), i ? { lab: 'UPCOMING', cap: true } : { cap: !['teams', 'live'].includes(st.k) }) }).join('');
  ids.forEach(x => closePush(S.sessions[x])); return `<div class="e-home eg eg-v3">${h}</div>` }
function viewEHome() { const sid = nextSid(); let main = '', side = '';
  const dd = myDrinkDue(); if (dd) main += `<button class="dbnudge" data-act="dbopen" data-id="${dd}">🥤 <span><b>${fmtDate(dd)} 물당 구입 금액 등록</b></span><em>등록 ›</em></button>`;
  const na = nextApplySid(sid);
  if (!sid) main += `<section class="gl eg-hero"><span class="eg-lab">NEXT MATCH</span><div class="eg-empty">예정된 경기 없음</div></section>`;
  else { S.sid = sid; S.naTopSid = null; S.heroEx = ''; const s = S.sessions[sid]; const st = sStatus(s); main += eHero(s, sid, st, eMatchBody(s, sid, st), { cap: !['teams', 'live'].includes(st.k) }) }
  if (na && na !== sid) { const s2 = S.sessions[na]; const st2 = sStatus(s2); side += eHero(s2, na, st2, eMatchBody(s2, na, st2), { lab: sid === today() ? 'NEXT MATCH' : 'UPCOMING', cap: true }) }
  [sid, na].forEach(x => x && closePush(S.sessions[x]));
  /* 지난 경기 카드는 홈에서 뺌 (기록 탭 경기 결과에서 봄) */
  if (isDesk() && S.admin) return `<div class="e-home eg eg-2c eg-v3"><div class="eg-cell c-main">${main}</div><div class="eg-cell c-side">${side}</div></div>`;
  return `<div class="e-home eg eg-v3">${main}${side}</div>` }
// 드래프트 방 상단 바 (E안): ‹ 드래프트 · 42회 · 운영진 상태
// 신청 당일 · 신청 기간: 아래 메뉴 바로 위에 떠 있는 신청 바 (오픈 전 = 남은 시간, 오픈 후 = 신청 버튼) — 앱을 열자마자 어느 화면에서든 바로 누를 수 있게
function applyFloat() { if (S.admin || !S.auth || S.tab === 'mm' || S.tab === 'draft' || S.openMatch || S.sheet) return '';
  const ok = id => { const x = S.sessions[id]; if (!x || x.stage !== 'apply' || isComplete(id)) return false; const k = sStatus(x).k; return (k === 'open' || (k === 'soon' && (x.applyOpen || '').slice(0, 10) === today())) && !['in', 'wait'].includes(applyState(x).k) };
  const n0 = nextSid(); const na = [n0, nextApplySid(n0)].find(id => id && ok(id)); if (!na) return ''; const s = S.sessions[na]; /* 맨 위 경기 → 그다음 신청 경기 순서로, 신청 당일(오픈 전 포함) · 신청 기간이면서 내가 아직 신청 안 한 첫 경기 */
  const st = sStatus(s); const [, m, d] = na.split('-'); const lab = `${+m}.${+d} (${dow(na)}) ${esc(s.time || '')} 경기 신청`;
  if (st.k === 'soon') { const oT = new Date(s.applyOpen).getTime(); const hm = new Date(oT); return `<div class="apfloat soon" role="status"><div class="apf-t"><small>${lab}</small><span>오픈까지 <b class="bc tn" data-cd="${oT}">${cdTxt(oT - nowS())}</b></span></div><button class="eg-cta" disabled>${p2(hm.getHours())}:${p2(hm.getMinutes())} 오픈</button></div>` }
  if (st.k !== 'open') return ''; const c = appCounts(s); const cap = s.capacity || 0; const full = cap && c.sel >= cap; const busy = S.applyBusy === s.date;
  return `<div class="apfloat open"><div class="apf-t"><small>${lab}</small><span>${full ? `대기 <b class="tn">${c.wait}</b>명` : `남은 자리 <b class="tn">${Math.max(0, cap - c.sel)}</b>${cap ? ` / ${cap}` : ''}`}</span></div><button class="eg-cta applybtn" data-act="apply" data-id="${na}" ${busy ? 'disabled aria-busy="true"' : ''}>${busy ? '저장 중…' : full ? '대기 신청' : '신청하기'}</button></div>` }
function eDraftBar(s) { if (!s) return ''; const host = !!s.room?.admin?.in; return `<div class="e-dbar"><button class="e-dback" data-act="${S.tab === 'draft' ? 'gohome' : 'sub'}" data-v="" aria-label="나가기">‹</button><b>드래프트${s.no ? ` · ${s.no}회` : ''}</b><span class="e-dhost ${host ? 'on' : ''}">${host ? '운영진 입장' : '운영진 대기'}</span></div>` }
