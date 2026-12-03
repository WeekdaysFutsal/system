/* ───────── v2 E home ───────── */
// v2 회원 홈 (E안 레이아웃): 경기 카드 → 상태 카드(신청 / 신청 후 / 팀 발표 후) → 다가오는 경기 → 지난 경기
// 신청·취소·도우미·주차 등 동작은 기존 함수(applyBox·parkBox·dutyBox·data-act)를 그대로 써요.
function eRing(n, cap) { const r = 44, c = 2 * Math.PI * r, p = cap ? Math.min(1, n / cap) : 0;
  return `<div class="e-ring" role="img" aria-label="정원 ${cap}명 중 ${n}명 신청"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" class="e-ring-bg"/><circle cx="50" cy="50" r="${r}" class="e-ring-fg" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><b>${n}</b><small>/ ${cap || '-'}</small></div>` }
function eExtras(s) { const x = parkBox(s) + dutyBox(s); return x ? `<div class="extras e-extras">${x}</div>` : '' }
function eAct(act, id, label, cls = '') { return `<button class="e-act ${cls}" data-act="${act}" data-id="${id}">${label}</button>` }
function eRow(act, id, label, cls = '') { return `<button class="e-row ${cls}" data-act="${act}" data-id="${id}"><span>${label}</span><i aria-hidden="true">›</i></button>` }
function eHero(s, sid, st) { const [, m, d] = sid.split('-'); const isToday = sid === today(); const md = ['teams', 'live'].includes(st.k) || s.draftStatus === 'done'; const wx = wxGet(s);
  const v = venueTxt(s) || '장소 미정'; const vm = v.match(/^(.*?)\s*(The Base.*|[^\s]*구장.*)$/); const vMain = vm ? vm[2] : v, vSub = vm ? vm[1] : '';
  const big = isToday && md ? `<div class="e-big"><b>${esc(s.time || '--:--')}</b><span><small>오늘</small><em>KICK OFF</em></span></div>`
    : `<div class="e-big"><b>${+m}.${p2(+d)}</b><span><small>${dow(sid)}요일</small><em>${esc(s.time || '')}</em></span></div>`;
  return `<section class="e-card e-hero ${wx ? 'has-wx' : ''}">${wxLayer(wx)}<div class="e-lab"><span>${isToday ? 'TODAY' : 'NEXT MATCH'}${s.no ? ` · ${s.no}회` : ''}</span><span class="e-tr">${wxChip(wx)}${isToday ? '' : `<em class="e-dday">${dday(sid)}</em>`}</span></div><div class="e-hrow">${big}<div class="e-venue"><span class="e-pin">${XICO.pin}</span><span><b>${esc(vMain)}</b>${vSub ? `<small>${esc(vSub)}</small>` : ''}</span></div></div></section>` }
function eState(s, sid, st) { const a = applyState(s); const c = appCounts(s); const cap = s.capacity || 0;
  // 1) 신청 중 · 아직 신청 안 함
  if (st.k === 'open' && !['in', 'wait'].includes(a.k)) { const full = cap && c.sel >= cap; const left = Math.max(0, cap - c.sel); const cm = s.applyClose ? new Date(s.applyClose).getTime() : 0; const busy = S.applyBusy === s.date;
    return `<section class="e-card e-apply"><div class="e-aprow">${eRing(c.sel, cap)}<div class="e-apinfo"><span class="e-pill">신청 중</span><b>${full ? `대기 ${c.wait}` : `남은 자리 ${left}`}</b>${cm ? `<small>마감 ${fmtDT(s.applyClose)}</small><strong data-cd="${cm}">${cdTxt(cm - nowS())}</strong>` : ''}${appTotal(s) ? `<button class="e-link" data-act="applist" data-id="${sid}">신청자 ${appTotal(s)}명 ›</button>` : ''}</div></div>
      <button class="btn primary block applybtn cta e-cta" data-act="apply" data-id="${s.date}" ${busy ? 'disabled aria-busy="true"' : ''}>${busy ? '신청 저장 중…' : full ? '대기 신청하기' : '신청하기'}</button>
</section>` }
  // 2) 신청 후 (선발 / 대기) · 팀 발표 전
  if (['in', 'wait'].includes(a.k) && a.n && !a.noname && !a.auto && !['teams', 'live'].includes(st.k) && s.draftStatus !== 'done') { const w = a.k === 'wait'; const canC = st.k === 'open' || w || ((s.draftStatus || 'ready') === 'ready' && ['apply', 'captain'].includes(s.stage) && st.k !== 'done');
    const tier = a.tier != null && isBase(s) ? ` · <button class="tierlink" data-act="tierwhy">${TIER[a.tier]}</button>` : '';
    return `<section class="e-card e-done ${w ? 'wait' : ''}"><div class="e-check" aria-hidden="true">${w ? `<b>${a.n}</b>` : '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'}</div>
      <div class="e-doneinfo"><b>${w ? '대기' : '선발'}</b><small>신청 ${a.n}번째${tier}</small><small>${st.k === 'open' && s.applyClose ? `팀 발표 ${fmtDT(s.applyClose).replace(/ \d+:\d+$/, '')}` : w ? '자리가 나면 알려 드려요' : '팀 발표 대기'}</small></div>
      <div class="e-acts">${eAct('applist', sid, `신청자 ${appTotal(s)}`)}${eAct('caladd2', sid, '캘린더')}${canC ? eAct('applycancel', sid, w ? '대기 취소' : st.k === 'open' ? '신청 취소' : '참가 취소', 'danger') : ''}</div></section>${eExtras(s)}` }
  // 3) 팀 발표 후 ~ 경기 중
  if (['teams', 'live'].includes(st.k) || (s.draftStatus === 'done' && st.k !== 'done')) { const mt = myTeamIn(s); const me = myPid(); const d = s.duty || {};
    const role = id => [(d.ball || []).includes(id) && '공 당번', (d.drink || []).includes(id) && '물 당번', (s.parkWin || []).includes(id) && '주차'].filter(Boolean).join(' · ');
    const live = sessMatches(s.date).some(m => m.status === 'live');
    let h = '';
    if (mt) { const t = team(s, mt); const ps = teamPlayers(s, mt); const cap0 = captainOf(s, mt);
      h += `<section class="e-team" style="--tc:${t.color};--ti:${inkOn(t.color)}"><div class="e-team-hd"><b>${esc(t.name)}</b><small>${ps.length}명</small></div><div class="e-chips">${ps.map(id => `<span class="${id === me ? 'me' : ''}">${esc(pname(id))}${id === cap0 ? ' · 주장' : ''}${id === me ? ` (나)${role(id) ? ' · ' + role(id) : ''}` : ''}</span>`).join('')}</div><img class="e-team-em" src="${EMBLEM_SRC}" alt=""></section>` }
    h += `<div class="e-btns"><button class="e-card e-btn" data-act="rosters" data-id="${sid}">전체 팀</button>${live ? `<button class="e-btn e-live" data-act="sub" data-v="match"><i class="dot"></i>LIVE</button>` : `<button class="e-btn e-live" data-act="sub" data-v="match">경기 현황</button>`}</div>`;
    return h + `<div class="e-card e-md">${mdHelpers(s)}</div>` }
  // 4) 그 밖의 단계(신청 전·마감 후·드래프트 중·자동 신청 등): 기존 카드
  const ab = applyBox(s, true, true); const act = homeAction(s, st, false);
  return `${ab ? `<section class="e-card e-misc">${ab}</section>` : ''}${act && !act.includes('apbig') ? `<section class="e-card e-misc">${act}</section>` : ''}` }
function eUpcoming(sid) { const ids = Object.keys(S.sessions).filter(id => id > sid && !S.sessions[id]?.practice && !isComplete(id)).sort().slice(0, 2);
  return `<div class="e-sec"><span>다가오는 경기</span><button class="e-link" data-act="tab" data-v="sched">전체 일정 ›</button></div>` + (!ids.length ? '' : `<div class="e-up">${ids.map(id => { const x = S.sessions[id]; const [, m, d] = id.split('-'); const o = x.applyOpen ? new Date(x.applyOpen) : null;
    return `<button class="e-card e-upc" data-act="tab" data-v="sched" data-id="${id}"><b>${+m}.${p2(+d)} <small>${dow(id)}</small></b><span>${x.no ? x.no + '회 · ' : ''}${o ? `${o.getMonth() + 1}.${p2(o.getDate())} 신청` : esc(x.time || '')}</span></button>` }).join('')}</div>`) }
function eReview(sid) { const last = pastSids().find(id => id !== sid); if (!last) return ''; const s = S.sessions[last]; const rows = standings(last); const mt = myTeamIn(s);
  return `<div class="e-sec"><span>지난 경기</span><small>${fmtDate(last)}</small></div><button class="e-card e-review" data-act="result" data-id="${last}">${rows.map(r => { const t = team(s, r.k); return `<span class="e-rv ${mt === r.k ? 'mine' : ''}"><em>${r.rank}</em>${bib(t.color)}<b>${esc(t.name)}</b><i>${r.w}승 ${r.d}무 ${r.l}패</i><strong>${r.pts}점</strong></span>` }).join('')}</button>` }
function viewEHome() { const sid = nextSid(); let h = '<div class="e-home">';
  const dd = myDrinkDue(); if (dd) h += `<button class="dbnudge" data-act="dbopen" data-id="${dd}">🥤 <span><b>${fmtDate(dd)} 물당 구입 금액 등록</b></span><em>등록 ›</em></button>`;
  const na = nextApplySid(sid);
  if (!sid) h += `<section class="e-card e-hero"><div class="e-lab"><span>NEXT MATCH</span></div><div class="e-empty">예정된 경기 없음</div></section>`;
  else { S.sid = sid; S.naTopSid = null; S.heroEx = ''; const s = S.sessions[sid]; const st = sStatus(s); h += eHero(s, sid, st) + eState(s, sid, st) }
  if (na && na !== sid) { const s2 = S.sessions[na]; const st2 = sStatus(s2); h += `<div class="e-sec"><span>다음 신청</span><small>${fmtDate(na)}</small></div>` + eState(s2, na, st2) }
  h += eUpcoming(na && na > sid ? na : (sid || today()));
  h += eReview(sid);
  return h + '</div>' }
// 드래프트 방 상단 바 (E안): ‹ 드래프트 · 42회 · 운영진 상태
function eDraftBar(s) { if (!s) return ''; const host = !!s.room?.admin?.in; return `<div class="e-dbar"><button class="e-dback" data-act="${S.tab === 'draft' ? 'gohome' : 'sub'}" data-v="" aria-label="나가기">‹</button><b>드래프트${s.no ? ` · ${s.no}회` : ''}</b><span class="e-dhost ${host ? 'on' : ''}">${host ? '운영진 입장' : '운영진 대기'}</span></div>` }
