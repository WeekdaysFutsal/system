/* ───────── v2 기록 (간결한 카드 목록) ───────── */
// 기존 기록실 함수(viewResults0·vResultDetail·viewAttendance·viewWinRate·viewGoalRank)를 같은 이름으로 다시 정의해요.
// 계산은 기존 함수(standings·attRows·winRows·goalRows·scorerRank)를 그대로 쓰고, 화면만 표 대신 카드 목록으로 바꿔요.
function rxMd(id) { const [, mm, dd] = id.split('-'); return `${+mm}.${+dd}` }
function rxHd(title, sub, sel) { return `<div class="rx-hd"><div><b>${title}</b><small>${sub}</small></div>${sel || ''}</div>` }
function rxRank(n) { return `<span class="rx-rk ${n >= 1 && n <= 3 ? 'top t' + n : ''} bc tn">${n || '-'}</span>` }
function rxBar(p) { return `<span class="rx-bar" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></span>` }
function rxMe(label, big, unit, right, pct, sub, chips, hist) {
  return `<section class="gl rx-me"><div class="rx-me-t"><span>${label}</span><em class="bc tn">${right}</em></div><div class="rx-me-n"><b class="bc tn">${big}</b><small>${unit}</small></div>${rxBar(pct)}${sub ? `<p>${sub}</p>` : ''}${chips || ''}${hist || ''}</section>` }
/* 내 경기별 기록: [[날짜id, 값html, 강조]] 최신순 */
function rxHist(list, title) { if (!list.length) return ''; return `<div class="rx-me-h"><div class="rx-me-ht"><span>${title || '경기별 기록'}</span><small>${list.length}경기</small></div><div class="rx-me-hl ${list.every(x => !x[1]) ? 'dt' : ''}">${list.map(([d, v, hi]) => `<span class="${hi ? 'hi' : ''}"><i class="tn">${rxMd(d)}</i>${v ? `<b>${v}</b>` : ''}</span>`).join('')}</div></div>` }
// 시상대: 1~3위 카드 (가운데 1위)
function rxPod(rows, val, unit, hide) { const t = rows.filter(r => r.rank >= 1 && r.rank <= 3).slice(0, 3); if (!hide && t.length < 3) return ''; const me = myPid(); // hide: 회원에게 비공개면 1~3위를 ?로
  const c = (r, cls, rk) => hide ? `<div class="np-pc ${cls} np-q"><span class="np-card ${cls}"><b>?</b><small>${unit}</small></span><b>?</b><em class="bc tn">${rk}위</em></div>`
    : `<div class="np-pc ${cls} ${r.id === me ? 'me' : ''}"><span class="np-card ${cls}"><b>${val(r)}</b><small>${unit}</small></span><b>${esc(pname(r.id))}</b><em class="bc tn">${r.rank}위</em></div>`;
  const sc = i => 's' + (hide ? i + 1 : t[i].rank); // 색·높이는 자리가 아니라 순위대로: 공동 1위는 둘 다 금색
  return `<section class="np-pod" aria-label="1~3위">${c(t[1], sc(1), 2)}${c(t[0], sc(0), 1)}${c(t[2], sc(2), 3)}</section>` }
// PC 2단: 왼쪽(시상대·내 기록) · 오른쪽(순위 목록). 모바일은 그대로 한 줄 (CSS display:contents)
function rxCols(h) { const i0 = h.indexOf('<!--L-->'), i1 = h.indexOf('<section class="gl rx-list">'); if (i0 < 0 || i1 < 0) return h; const i2 = h.lastIndexOf('</section>') + 10;
  return h.slice(0, i0) + '<div class="rx-cols"><div class="rx-l">' + h.slice(i0 + 8, i1) + '</div><div class="rx-r">' + h.slice(i1, i2) + '</div></div>' + h.slice(i2) }
function rxChips(list) { return list.length ? `<div class="rx-chips">${list.join('')}</div>` : '' }
function rxRow(o) { // o: {act,id,rank,name,me,tag,val,unit,sub,open,more,cls}
  return `<button class="rx-row ${o.me ? 'me' : ''} ${o.cls || ''}" ${o.act ? `data-act="${o.act}" data-id="${o.id}" aria-expanded="${!!o.open}"` : ''}>${rxRank(o.rank)}<span class="rx-nm"><b>${o.name}</b>${o.me ? '<i class="rx-metag">나</i>' : ''}${o.tag || ''}${o.sub ? `<small>${o.sub}</small>` : ''}</span><span class="rx-val"><b class="bc tn">${o.val}</b>${o.unit ? `<small>${o.unit}</small>` : ''}</span></button>${o.open && o.more ? `<div class="rx-more">${o.more}</div>` : ''}` }

/* 경기 결과 */
function viewResults0() {
  const ids = pastSids(); if (!ids.length) return `<section class="gl rx-empty">아직 끝난 경기가 없음.</section>`;
  if (!S.detail || !ids.includes(S.detail)) S.detail = ids[0];
  const i = ids.indexOf(S.detail); const s = S.sessions[S.detail]; S.sid = S.detail; loadOld(S.detail); const older = ids[i + 1], newer = ids[i - 1];
  return `<div class="rdswipe rx ${S.rdAnim || ''}"><section class="gl rx-dnav"><button data-act="rdgo" data-id="${older || ''}" ${older ? '' : 'disabled'} aria-label="이전 경기">‹</button><div><b><span class="bc tn">${rxMd(S.detail)}</span> ${dow(S.detail)}${s.no ? ` · ${s.no}회` : ''}</b><small>${esc(venueTxt(s) || '')}</small></div><button data-act="rdgo" data-id="${newer || ''}" ${newer ? '' : 'disabled'} aria-label="이후 경기">›</button></section>${vResultDetail(s)}</div>` }
function vResultDetail(s) {
  const sid = s.date; const ms = sessMatches(sid); const done = ms.filter(m => m.status === 'done').length; const rows = standings(sid); const me = myPid(); const myK = pTeamK(s, me);
  const fin = done === ms.length && ms.length; const rk = scorerRank(s); const top = rk[0]; const tops = top && top.g > 0 ? rk.filter(r => r.g === top.g) : [];
  let h = '';
  // 팀 순위: 1 · 2 · 3위를 가로 한 칸씩, 승점은 아래에
  h += `<div class="rx-sec">팀 순위${fin ? ' · 최종' : ''}</div><section class="rx-rankh n${rows.length}">${rows.map(r => { const t = team(s, r.k); const gd = r.gf - r.ga;
    return `<div class="rx-champ rx-rh ${r.k === myK ? 'me' : ''}" style="--tc:${t.color};--ti:${inkOn(t.color)}"><img src="${EMBLEM_SRC}" alt=""><span class="rx-pill">${r.p ? r.rank + '위' : '-'}</span><b class="bc rx-rh-nm">${esc(t.name)}</b><span class="rx-rh-pt"><b class="bc tn">${r.pts}</b><small>점</small></span><small class="rx-rh-sub">${r.w}승 ${r.d}무 ${r.l}패 · 득실 ${gd > 0 ? '+' : ''}${gd}</small></div>` }).join('')}</section>`;
  // 개인 득점 · 팀 구성은 버튼 → 팝업
  h += `<div class="rx-pops"><button class="gl rx-pop" data-act="rxpop" data-id="${sid}" data-v="score"><i aria-hidden="true">${EG_RI.ball}</i><span><b>개인 득점</b><small>${rk.length ? `${rk.length}명${rk.ogN ? ` · 자책 ${rk.ogN}` : ''}${tops.length ? ` · 최다 ${esc(pname(tops[0].id))}${tops.length > 1 ? ` 외 ${tops.length - 1}명` : ''} ${top.g}골` : ''}` : '기록 없음'}</small></span><em aria-hidden="true">›</em></button><button class="gl rx-pop" data-act="rxpop" data-id="${sid}" data-v="teams"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.2c2.7.2 4.5 2.6 4.5 5.8"/></svg></i><span><b>팀 구성</b><small>${nT(s)}팀 · ${TK(s).reduce((n, k) => n + teamPlayers(s, k).length, 0)}명</small></span><em aria-hidden="true">›</em></button></div>`;
  // 경기별 결과
  const yt = ytFor(s); ytAuto();
  const gmin = e => e.sec != null ? `${Math.floor(e.sec / 60) + 1}'` : '';
  const side = (evs, k) => { const mp = new Map(); evs.filter(e => e.team === k).forEach(e => { const key = (e.og ? 'og:' : '') + (e.scorer || '-'); const o = mp.get(key) || { n: 0, e, t: [] }; o.n++; if (gmin(e)) o.t.push(gmin(e)); mp.set(key, o) });
    return [...mp.values()].map(({ n, e, t }) => `<span class="${e.og ? 'og' : ''}">${e.scorer ? esc(pname(e.scorer)) : '미지정'}${t.length ? ` <i>${t.join(' ')}</i>` : n > 1 ? ` ×${n}` : ''}${e.og ? ' (자책)' : ''}</span>`).join('') };
  const grow = m => { const H = team(s, m.home), A = team(s, m.away); const [a, b] = score(m); const pend = m.status === 'pending'; const w = m.status === 'done' ? (a > b ? 'h' : a < b ? 'a' : 'd') : ''; const v = yt?.v[m.id];
    const evs = Object.values(S.events).filter(e => e.match === m.id).sort((x, y) => (x.sec ?? 0) - (y.sec ?? 0)); const hs = side(evs, m.home), as = side(evs, m.away);
    return `<div class="rx-g w-${w}"><div class="rx-g-r"><span class="rx-gno bc tn">${m.n}</span><span class="rx-gt h"><b>${esc(H.name)}</b><i class="rx-dot" style="--tc:${H.color};--ti:${inkOn(H.color)}"></i></span><span class="rx-gs bc tn">${pend ? 'vs' : `<b class="sh">${a}</b>:<b class="sa">${b}</b>`}</span><span class="rx-gt a"><i class="rx-dot" style="--tc:${A.color};--ti:${inkOn(A.color)}"></i><b>${esc(A.name)}</b></span>${m.status === 'live' ? '<em class="rx-live">LIVE</em>' : v ? ytBtn(v, '', false, 'row') : '<span class="rx-yt0"></span>'}</div>${hs || as ? `<div class="rx-g-sc"><div class="h">${hs}</div><div class="a">${as}</div></div>` : ''}</div>` };
  // 경기 카드 (K리그 스코어보드 형식): 팀 이름 · 팀 엠블럼 · 점수 · 상태 / 아래 칸 나눠 득점자
  const gCard = m => { const H = team(s, m.home), A = team(s, m.away); const [a, b] = score(m); const pend = m.status === 'pending', live = m.status === 'live'; const v = yt?.v[m.id];
    const evs = Object.values(S.events).filter(e => e.match === m.id).sort((x, y) => (x.sec ?? 0) - (y.sec ?? 0));
    const scl = k => evs.filter(e => e.team === k).map(e => `<span class="${e.og ? 'og' : ''}"><i class="gc-ball" aria-hidden="true">${EG_RI.ball}</i>${e.scorer ? esc(pname(e.scorer)) : '미지정'}${e.og ? ' (자책)' : ''}${gmin(e) ? ` <em>${gmin(e)}</em>` : ''}</span>`).join('');
    const emb = T => `<i class="gc-emb" style="--tc:${T.color};--ti:${inkOn(T.color)}" aria-hidden="true"></i>`;
    const hs = scl(m.home), as = scl(m.away);
    return `<div class="gc"><div class="gc-hd"><b>${m.n}경기</b>${v ? ytBtn(v, '', false, 'row') : ''}</div>
      <div class="gc-sb"><div class="gc-t h"><b>${esc(H.name)}</b>${emb(H)}</div><b class="gc-s bc tn ${!pend && a > b ? 'w' : ''}">${pend ? '-' : a}</b><span class="gc-st ${live ? 'live' : ''}">${pend ? '경기 전' : live ? 'LIVE' : '경기종료'}</span><b class="gc-s bc tn ${!pend && b > a ? 'w' : ''}">${pend ? '-' : b}</b><div class="gc-t a">${emb(A)}<b>${esc(A.name)}</b></div></div>
      <div class="gc-sc"><div class="h">${hs}</div><div class="a">${as}</div></div></div>` }; // 0.6.97 득점자 없어도 같은 모양
  // 경기별 결과: 위에 경기 번호 버튼(1~N), 누른 경기 하나만 아래에 크게
  const all = [...ms].sort((x, y) => x.n - y.n);
  if (S.rxGd !== sid) { S.rxGd = sid; S.rxG = (all.find(m => m.status === 'live') || all[0] || {}).n }
  const cur = all.find(m => m.n === S.rxG) || all[0];
  const btn = m => { const [a, b] = score(m); const H = team(s, m.home), A = team(s, m.away); const w = m.status === 'done' ? (a > b ? H.color : a < b ? A.color : '') : '';
    return `<button class="rx-gb ${m === cur ? 'on' : ''} st-${m.status}" data-act="rxg" data-v="${m.n}" aria-pressed="${m === cur}" aria-label="${m.n}경기 ${esc(H.name)} ${m.status === 'pending' ? '대' : a + '대' + b} ${esc(A.name)}" style="--wc:${w || 'transparent'}"><b class="bc tn">${m.n}</b><small class="bc tn">${m.status === 'pending' ? '-' : m.status === 'live' ? 'LIVE' : a + ':' + b}</small></button>` };
  const h0 = h; h = '';
  h += `<div class="rx-sec">경기별 결과${yt ? ytBtn(yt.pl, '전체 영상', true, 'h2') : ''}</div>${all.length ? `<div class="rx-gbs" style="--n:${Math.min(all.length, 9)}">${all.map(btn).join('')}</div><section class="gl rx-list rx-games rx-one">${gCard(cur)}</section>` : '<section class="gl rx-empty">경기 기록이 없음.</section>'}`;
  const gS = h; h = '';
  // PC: 왼쪽 = 우승·팀 순위·팀 구성, 오른쪽 = 경기별 결과·득점 / 모바일: 우승 → 팀 순위 → 경기별 결과 → 득점 → 팀 구성
  return `<div class="rx-v1">${h0}${gS}</div>` }
// 경기 결과 팝업: 개인 득점 / 팀 구성
function rxPopSheet(sh) { const s = S.sessions[sh.sid]; if (!s) return ''; const me = myPid(); const rows = standings(s.date);
  if (sh.v === 'score') { const rk = scorerRank(s);
    return `<h4>개인 득점 · ${fmtDate(s.date)}${rk.ogN ? ` <small class="muted">자책 ${rk.ogN}</small>` : ''}</h4>${rk.length ? `<section class="gl rx-list rx-pop-l">${rk.map(r => rxRow({ rank: r.rank, name: esc(pname(r.id)), me: r.id === me, tag: r.tname ? `<i class="rx-dot" style="--tc:${r.color};--ti:${inkOn(r.color)}" title="${esc(r.tname)}"></i>` : '', val: r.g, unit: '골' })).join('')}</section>` : '<section class="gl rx-empty">이름으로 기록된 골이 없음.</section>'}` }
  return `<h4>팀 구성 · ${fmtDate(s.date)}</h4><div class="rx-teams rx-pop-t n${nT(s)}">${TK(s).map(k => { const t = team(s, k); const ps = teamPlayers(s, k); const rr = rows.find(r => r.k === k);
    return `<section class="gl rx-tm" style="--tc:${t.color};--ti:${inkOn(t.color)}"><div class="rx-tm-hd"><b class="bc">${esc(t.name)}</b><small>${rr && rr.p ? rr.rank + '위' : ''}</small></div><ul>${ps.map(id => `<li class="${id === me ? 'me' : ''}">${esc(pname(id))}${captainOf(s, k) === id ? '<em>C</em>' : ''}</li>`).join('')}</ul></section>` }).join('')}</div>` }

/* 기록 화면 공통: 위 1~3위 카드 → 나의 기록 → 전체 순위 보기(팝업) */
const RX_MEDAL = ['#D9A92B', '#9AA6B8', '#B8733F'];
function rxTop3(rows, val, unit, sub) { const t = rows.filter(r => r.rank >= 1 && r.rank <= 3).slice(0, 3); if (!t.length) return ''; const me = myPid();
  return `<section class="rx-rankh rx-top3 n${t.length}" aria-label="1~3위">${t.map((r, i) => { const c = RX_MEDAL[Math.min(2, r.rank - 1)];
    return `<div class="rx-champ rx-rh ${r.id === me ? 'me' : ''}" style="--tc:${c};--ti:${inkOn(c)}"><img src="${EMBLEM_SRC}" alt=""><span class="rx-pill">${r.rank}위</span><b class="rx-rh-nm">${esc(pname(r.id))}</b><span class="rx-rh-pt"><b class="bc tn">${val(r)}</b><small>${unit(r)}</small></span>${sub ? `<small class="rx-rh-sub">${sub(r)}</small>` : ''}</div>` }).join('')}</section>` }
function rxAllBtn(v, n, label) { return `<button class="gl rx-pop rx-allbtn" data-act="rxall" data-v="${v}"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg></i><span><b>${label || '전체 순위 보기'}</b><small>${n}명</small></span><em aria-hidden="true">›</em></button>` }
// 전체 순위 목록 (팝업 안)
function rxAllList(v) { const me = myPid();
  if (v === 'att') { const per = seasonOf(S.attPer); const { rows } = attRows(per, true); const pct = r => Math.round(r.rate * 100);
    return { t: `출석 현황 · ${per} 시즌`, n: rows.length, h: `<section class="gl rx-list">${rows.map(r => rxRow({ act: 'attopen', id: r.id, rank: r.n ? r.rank : 0, name: esc(pname(r.id)), me: r.id === me, cls: r.n ? '' : 'zero', tag: r.streak > 2 ? `<i class="rx-stk">${r.streak}연속</i>` : '', sub: rxBar(pct(r)), val: `${pct(r)}%`, unit: `${r.n}회`, open: S.attOpen === r.id, more: r.dates.length ? rxChips(r.dates.slice().reverse().map(id => `<span>${rxMd(id)}</span>`)) : '<small>출석한 경기가 없음.</small>' })).join('')}</section>${ibm('팀에 들어가 경기를 뛴 날을 출석으로 셈. 이름을 누르면 출석한 날짜가 나옴.')}` } }
  if (v === 'win') { const per = seasonOf(S.winPer); const av = winBy() === 'avg'; const { rows } = av ? avgRows(per) : winRows(per);
    const row = r => rxRow({ act: 'winopen', id: r.id, rank: r.rank, name: esc(pname(r.id)), me: r.id === me, cls: av && !r.ok ? 'zero' : '', sub: av ? `${r.n}경기 · 총 ${r.pts}점` : `${r.n}경기 · 경기당 ${r.avg.toFixed(2)}점`, val: av ? r.avg.toFixed(2) : r.pts, unit: '점', open: S.winOpen === r.id, more: rxChips(r.days.slice().reverse().map(d => `<span class="${d.rk === 1 ? 'w1' : ''}">${rxMd(d.sid)} <b>${d.rk ? d.rk + '위' : '-'}</b> +${d.pt}</span>`)) });
    const A = av ? rows.filter(r => r.ok) : rows, B = av ? rows.filter(r => !r.ok) : [];
    return { t: `${av ? '경기당 평균 승점' : '개인 승점'} · ${per} 시즌`, n: rows.length, h: `<section class="gl rx-list">${A.map(row).join('')}${B.length ? `<div class="rx-sep">${WIN_MIN}경기 미만 · 순위 제외 ${B.length}명</div>${B.map(row).join('')}` : ''}</section>${ibm(`경기일마다 내가 뛴 팀의 순위로 승점을 받음. 3팀 이상이면 1위 3점 · 2위 1점, 2팀이면 1위 3점. ${av ? `경기당 평균 = 총 승점 ÷ 뛴 경기 수. ${WIN_MIN}경기 이상 뛰면 순위에 들어감. 평균이 같으면 총 승점, 1위 횟수 순.` : '승점이 같으면 1위 횟수, 평균 순.'} 이름을 누르면 날짜별 순위가 나옴.`)}` } }
  if (v === 'rate') { const per = seasonOf(S.winPer); const { rows } = rateRows(per); const pct = r => Math.round(r.rate * 100);
    const row = r => rxRow({ act: 'winopen', id: r.id, rank: r.ok ? r.rank : 0, name: esc(pname(r.id)), me: r.id === me, cls: r.ok ? '' : 'zero', sub: `${r.w} / ${r.n}경기`, val: `${pct(r)}%`, open: S.winOpen === r.id, more: rxChips(r.days.slice().reverse().map(d => `<span class="${d.rk === 1 ? 'w1' : ''}">${rxMd(d.sid)} <b>${d.rk ? d.rk + '위' : '-'}</b></span>`)) });
    const A = rows.filter(r => r.ok), B = rows.filter(r => !r.ok);
    return { t: `개인 승률 · ${per} 시즌`, n: rows.length, h: `<section class="gl rx-list">${A.map(row).join('')}${B.length ? `<div class="rx-sep">${WIN_MIN}경기 미만 · 순위 제외 ${B.length}명</div>${B.map(row).join('')}` : ''}</section>` } }
  const per = seasonOf(S.goalPer); const { rows } = goalRows(per);
  return { t: `득점 순위 · ${per} 시즌`, n: rows.length, h: `<section class="gl rx-list">${rows.map(r => { const ds = Object.entries(r.days).sort((a, b) => b[0].localeCompare(a[0]));
    return rxRow({ act: 'goalopen', id: r.id, rank: r.rank, name: esc(pname(r.id)), me: r.id === me, sub: `${r.n}경기 · 경기당 ${r.gpd.toFixed(2)}`, val: r.g, unit: '골', open: S.goalOpen === r.id, more: rxChips(ds.map(([d, n]) => `<span class="w1">${rxMd(d)} <b>${n}골</b></span>`)) }) }).join('')}</section>` } }
function rxAllSheet(sh) { const L = rxAllList(sh.v); return `<h4>${L.t} <small class="muted">${L.n}명</small></h4><div class="rx-pop-l">${L.h}</div>` }

/* 출석 현황 */
function viewAttendance() { const per = seasonOf(S.attPer); const { ids, rows, total } = attRows(per, true); const me = myPid(); const mine = rows.find(r => r.id === me);
  const pct = r => Math.round(r.rate * 100); void ids;
  let h = `<div class="rx rx-v1">${rxHd('출석 현황', `${per} 시즌 · 끝난 경기 ${total}회`, seasonSel(per, attEntries('all').ids.map(id => id.slice(0, 4)), 'attPer'))}`;
  const admH = `<section class="gl rx-adm"><div class="e-pref"><span>회원에게 공개${ib(attPublic() ? '회원도 모든 사람의 출석 순위를 볼 수 있음.' : '회원은 자기 출석 기록만 볼 수 있음.')}</span>${egToggle('attpub', attPublic(), '회원에게 출석 현황 공개')}</div><div class="rx-adm-b"><button class="btn sm" data-act="attimp">지난 출석 기록 올리기</button>${sheetLink()}</div>${sheetUrl() && S.sheetRec && !(S.sheetRec.attendance || []).length ? '<p class="notice warn">기록 시트에 아직 출석 기록이 없음. 설정 → 기록 시트에서 기록을 옮기거나 출석부 엑셀을 다시 올리기.</p>' : ''}</section>`;
  if (!total) return h + (S.admin ? admH : '') + `<section class="gl rx-empty">이 기간에 끝난 경기가 없음.</section></div>`;
  const priv = !S.admin && !attPublic(); const m2 = mine || (priv && me ? { n: 0, rate: 0, dates: [], last: null, streak: 0 } : null);
  h += rxPod(rows.filter(r => r.n), r => pct(r), '%', priv); // 0.6.89 위 1~3위는 예전 시상대(육각 카드) · 회원 비공개면 ?
  if (m2 && !S.admin) h += rxMe('나의 출석', m2.n, `/ ${total}경기`, `${pct(m2)}%`, pct(m2), `${m2.last ? `최근 ${rxMd(m2.last)}` : '아직 출석 기록이 없음'}${m2.streak > 1 ? ` · ${m2.streak}경기 연속` : ''}`, '', rxHist(m2.dates.slice().reverse().map(id => [id, '']), '출석한 날'));
  if (priv) return h + `<section class="gl rx-empty">다른 회원의 출석 기록은 운영진만 볼 수 있음.</section></div>`;
  h += rxAllBtn('att', rows.length);
  if (S.admin) { /* 운영진: 관리 · 시즌 요약 · 경기별 출석 인원 */ const cnt = {}; rows.forEach(r => r.dates.forEach(d => { cnt[d] = (cnt[d] || 0) + 1 })); const ds = Object.keys(cnt).sort().reverse(); const mx = Math.max(1, ...ds.map(d => cnt[d]));
    const avg = ds.length ? ds.reduce((a, d) => a + cnt[d], 0) / ds.length : 0; const act = rows.filter(r => r.n).length; const ar = act ? Math.round(rows.filter(r => r.n).reduce((a, r) => a + r.rate, 0) / act * 100) : 0;
    h += admH + `<section class="gl rx-sum"><div><small>끝난 경기</small><b class="bc tn">${total}<i>회</i></b></div><div><small>평균 출석</small><b class="bc tn">${avg.toFixed(1)}<i>명</i></b></div><div><small>참여 회원</small><b class="bc tn">${act}<i>명</i></b></div><div><small>평균 출석률</small><b class="bc tn">${ar}<i>%</i></b></div></section>`;
    if (ds.length) h += `<div class="rx-sec">경기별 출석 인원</div><section class="gl rx-list rx-attm">${ds.map(d => `<div class="rx-row"><span class="rx-nm"><b class="tn">${rxMd(d)}</b>${rxBar(cnt[d] / mx * 100)}</span><span class="rx-val"><b class="bc tn">${cnt[d]}</b><small>명</small></span></div>`).join('')}</section>` }
  return h + '</div>' }

/* 개인 승점 (승률 방식이면 아래 viewRateRank) */
function viewWinRate() { if (rankMode() === 'rate') return viewRateRank(); const per = seasonOf(S.winPer); const { ids, rows } = winRows(per); const me = myPid();
  let h = `<div class="rx rx-v1">${rxHd('개인 승점', `${per} 시즌 · 경기 ${ids.length}회 · 1위 3점 · 2위 1점`, seasonSel(per, rankYears(), 'winPer'))}`;
  if (!rows.length) return h + `<section class="gl rx-empty">이 기간에 끝난 경기가 없음.</section></div>`;
  const by = winBy(), av = by === 'avg'; const hist = r => rxHist(r.days.slice().reverse().map(d => [d.sid, `${d.rk ? d.rk + '위' : '-'} <small>+${d.pt}</small>`, d.rk === 1]));
  h += `<div class="seg rx-by" role="tablist" aria-label="승점 보기 방식">${[['pts', '총 승점'], ['avg', '경기당 평균']].map(([k, l]) => `<button role="tab" data-act="winby" data-k="${k}" aria-selected="${by === k}">${l}</button>`).join('')}</div>`;
  if (av) { const R = avgRows(per).rows, ok = R.filter(r => r.ok); const m = R.find(r => r.id === me);
    h += ok.length ? rxPod(ok, r => r.avg.toFixed(2), '점') : `<section class="gl rx-empty">${WIN_MIN}경기 이상 뛴 사람이 아직 없음.</section>`;
    if (m) h += rxMe('나의 경기당 평균', m.avg.toFixed(2), `점 · ${m.n}경기`, m.ok ? `${m.rank}위` : '-', m.avg / 3 * 100, m.ok ? `총 ${m.pts}점 · ${ok.length}명 중 ${m.rank}위` : `총 ${m.pts}점 · ${WIN_MIN}경기 이상 뛰면 순위에 들어감`, '', hist(m));
    return h + rxAllBtn('win', rows.length) + '</div>' }
  const mine = rows.find(r => r.id === me); const top = Math.max(1, ...rows.map(r => r.pts));
  h += rxPod(rows, r => r.pts, '승점');
  if (mine) h += rxMe('나의 승점', mine.pts, `점 · ${mine.n}경기`, `${mine.rank}위`, mine.pts / top * 100, `경기당 평균 ${mine.avg.toFixed(2)}점 · 3점 ${mine.c3}회 · 1점 ${mine.c1}회 · 0점 ${mine.c0}회`, '', hist(mine));
  return h + rxAllBtn('win', rows.length) + '</div>' }
function viewRateRank() { const per = seasonOf(S.winPer); const { ids, rows } = rateRows(per); const me = myPid(); const pct = r => Math.round(r.rate * 100);
  let h = `<div class="rx rx-v1">${rxHd('개인 승률', `${per} 시즌 · 경기 ${ids.length}회 · 그날 1위 = 승`, seasonSel(per, rankYears(), 'winPer'))}`;
  if (!rows.length) return h + `<section class="gl rx-empty">이 기간에 끝난 경기가 없음.</section></div>`;
  const mine = rows.find(r => r.id === me);
  h += rxPod(rows.filter(r => r.ok), r => pct(r), '%');
  if (mine) h += rxMe('나의 승률', mine.w, `/ ${mine.n}경기`, `${pct(mine)}%`, pct(mine), mine.ok ? `${rows.filter(r => r.ok).length}명 중 ${mine.rank}위` : `${WIN_MIN}경기 이상 뛰면 순위에 들어감`, '', rxHist(mine.days.slice().reverse().map(d => [d.sid, d.rk === 1 ? '승' : (d.rk ? d.rk + '위' : '-'), d.rk === 1])));
  return h + rxAllBtn('rate', rows.length) + '</div>' }

/* 득점 순위 */
function viewGoalRank() { const per = seasonOf(S.goalPer); const { sids, rows } = goalRows(per); const me = myPid();
  let h = `<div class="rx rx-v1">${rxHd('득점 순위', `${per} 시즌 · 경기 ${sids.length}회 · 자책골 제외`, seasonSel(per, rankYears(), 'goalPer'))}`;
  if (!rows.length) return h + `<section class="gl rx-empty">이 기간에 기록된 골이 없음.</section></div>`;
  const top = Math.max(1, ...rows.map(r => r.g)); const mine = rows.find(r => r.id === me);
  h += rxPod(rows, r => r.g, '골');
  if (mine) h += rxMe('나의 득점', mine.g, `골 · ${mine.n}경기`, `${mine.rank}위`, mine.g / top * 100, `경기당 ${mine.gpd.toFixed(2)}골`, '', rxHist(Object.entries(mine.days).sort((a, b) => b[0].localeCompare(a[0])).map(([d, n]) => [d, `${n}골`, n >= 3]), '득점한 날'));
  return h + rxAllBtn('goal', rows.length) + '</div>' }
// 0.6.96 경기별 결과 카드: 화면 남은 높이에 맞춘 고정 높이 → 득점자가 많아도 페이지는 스크롤되지 않고, 득점자 칸만 터치·휠로 스크롤
function fitRx() { const el = document.querySelector('.rx-one'); if (!el) return; el.style.removeProperty('height');
  const nv = document.querySelector('.tabs nav'); const nb = nv && nv.offsetParent !== null ? nv.getBoundingClientRect().top : innerHeight;
  const top = el.getBoundingClientRect().top + window.scrollY; let h = Math.floor(nb + window.scrollY - top - 10);
  const hd = el.querySelector('.gc-hd'), sb = el.querySelector('.gc-sb'); const minH = (hd?.offsetHeight || 0) + (sb?.offsetHeight || 0) + 26; if (h < minH) h = minH; if (isDesk()) { el.style.height = ((hd?.offsetHeight || 0) + (sb?.offsetHeight || 0) + 190) + 'px'; h = 0 } // 0.6.97 PC: 화면 끝까지 늘리지 않고 적당한 고정 크기
  if (h) el.style.height = h + 'px'; const over = document.scrollingElement.scrollHeight - innerHeight; if (h && over > 0 && h - over >= minH) el.style.height = (h - over) + 'px';
  const sc = el.querySelector('.gc-sc'); if (sc) { const f = () => sc.classList.toggle('more', sc.scrollTop + sc.clientHeight < sc.scrollHeight - 4); f(); if (!sc.__f) { sc.__f = 1; sc.addEventListener('scroll', f, { passive: true }) } } }
addEventListener('resize', () => fitRx());
