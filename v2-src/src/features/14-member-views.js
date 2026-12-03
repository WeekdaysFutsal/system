/* ───────── member views ───────── */
function dt(str) { return str ? new Date(str) : null }
function fmtDT(str) { const d = dt(str); if (!d || isNaN(d)) return '-'; return `${d.getMonth() + 1}.${d.getDate()} (${DOW[d.getDay()]}) ${p2(d.getHours())}:${p2(d.getMinutes())}` }
/* ───────── 경기일 날씨 예보 (Open-Meteo, 키 없음) → 다음 경기 카드 배경 애니메이션 ─────────
   구장 이름으로 좌표를 찾고, 킥오프 시각의 날씨 코드·기온·강수확률을 30분마다 새로 받아요. */
const WX_SPOTS = [[/the base|아이파크|용산/i, 37.5294, 126.9648], [/월드컵/, 37.5682, 126.8972], [/토모|답십리/, 37.5669, 127.0567]];
function wxSpot(s) { const v = String(s?.venue || ''); const m = WX_SPOTS.find(x => x[0].test(v)); return m ? [m[1], m[2]] : [37.5665, 126.978] }
function wxKind(c) { return c == null ? null : c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? (c <= 57 ? 'drizzle' : 'rain') : c === 45 || c === 48 ? 'fog' : c === 3 ? 'cloud' : c === 1 || c === 2 ? 'partly' : 'clear' }
const WX_LAB = { clear: ['☀️', '맑음', '🌙'], partly: ['⛅', '구름 조금', '☁️'], cloud: ['☁️', '흐림'], fog: ['🌫', '안개'], drizzle: ['🌦', '이슬비'], rain: ['🌧', '비'], snow: ['🌨', '눈'], storm: ['⛈', '뇌우'] };
function wxGet(s) { if (!s?.date || s.date < today() || s.date > shiftDate(today(), -15).slice(0, 10)) return null; /* 예보는 오늘부터 15일 뒤까지 */ const ttl = s.date === today() ? 30 * 60e3 : 3 * 3600e3; const [la, lo] = wxSpot(s); const key = `wx:${s.date}:${la},${lo}`; S.wx ??= {};
  let c = S.wx[key]; if (!c) { try { c = JSON.parse(localStorage.getItem(key) || 'null') } catch { c = null } if (c) S.wx[key] = c }
  if ((!c || Date.now() - c.at > ttl) && !S.wxBusy?.[key] && typeof fetch === 'function') { (S.wxBusy ??= {})[key] = 1;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&hourly=temperature_2m,precipitation_probability,weathercode,is_day&timezone=Asia%2FSeoul&start_date=${s.date}&end_date=${s.date}`).then(r => r.json()).then(j => { const H = j.hourly || {}; const hh = Math.min(23, Math.max(0, parseInt(String(s.time || '20').slice(0, 2), 10) || 20)); const i = (H.time || []).findIndex(t => +t.slice(11, 13) === hh);
      if (i < 0) return; const v = { at: Date.now(), code: H.weathercode?.[i], temp: H.temperature_2m?.[i], pop: H.precipitation_probability?.[i], day: H.is_day?.[i] === 1 }; S.wx[key] = v; try { localStorage.setItem(key, JSON.stringify(v)) } catch { } if (S.tab === 'mhome' || S.tab === 'home') render() }).catch(() => { }).finally(() => { delete S.wxBusy[key] }) }
  if (!c || c.code == null) return null; const k = wxKind(c.code); const L = WX_LAB[k]; return { k, night: !c.day, ico: !c.day && L[2] ? L[2] : L[0], lab: L[1], temp: c.temp, pop: c.pop } }
function wxLayer(w) { if (!w) return ''; const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join(''); const r = i => ((i * 37) % 100);
  const fx = w.k === 'rain' || w.k === 'storm' ? n(w.k === 'storm' ? 46 : 38, i => `<i class="wx-d" style="left:${r(i)}%;animation-delay:${-(i * 0.13 % 1.1).toFixed(2)}s;animation-duration:${(0.55 + (i % 5) * 0.07).toFixed(2)}s"></i>`)
    : w.k === 'drizzle' ? n(22, i => `<i class="wx-d sm" style="left:${r(i)}%;animation-delay:${-(i * 0.17 % 1.4).toFixed(2)}s"></i>`)
    : w.k === 'snow' ? n(30, i => `<i class="wx-s" style="left:${r(i)}%;animation-delay:${-(i * 0.47 % 7).toFixed(2)}s;animation-duration:${(5 + (i % 4)).toFixed(1)}s;--sz:${3 + (i % 3) * 2}px"></i>`)
    : w.k === 'clear' || w.k === 'partly' ? (w.night ? n(26, i => `<i class="wx-st" style="left:${(i * 53) % 100}%;top:${(i * 29) % 70}%;animation-delay:${-(i * 0.37 % 3).toFixed(2)}s"></i>`) + '<i class="wx-moon"></i>' : '<i class="wx-sun"></i>') : '';
  const clouds = ['partly', 'cloud', 'drizzle', 'rain', 'storm', 'snow', 'fog'].includes(w.k) ? n(w.k === 'partly' ? 2 : 4, i => `<i class="wx-c c${i}"></i>`) : '';
  return `<div class="wx wx-${w.k} ${w.night ? 'night' : 'day'}" aria-hidden="true">${clouds}${fx}${w.k === 'storm' ? '<i class="wx-fl"></i>' : ''}${w.k === 'fog' ? '<i class="wx-fog"></i><i class="wx-fog f2"></i>' : ''}</div>` }
function wxChip(w) { return w ? `<span class="wx-chip" title="경기일 킥오프 시각 예보 (Open-Meteo)">${w.ico} ${w.lab}${w.temp != null ? ` ${Math.round(w.temp)}°` : ''}${w.pop >= 20 ? ` · ☔${w.pop}%` : ''}</span>` : '' }
function dday(id) { const [y, m, d] = id.split('-'); const t = new Date(); const a = new Date(+y, +m - 1, +d), b = new Date(t.getFullYear(), t.getMonth(), t.getDate()); const n = Math.round((a - b) / 864e5); return n === 0 ? 'D-DAY' : n > 0 ? `D-${n}` : `D+${-n}` }
// 신청 오픈·마감 시각에 맞춰 정확히 화면을 바꿔요(서버 시계 기준, 0.01초 단위로 다음 경계에 맞춰 예약)
function scheduleFlip() { const now = nowS(); let nx = Infinity; for (const x of Object.values(S.sessions)) { if (!x || x.stage !== 'apply') continue; for (const v of [x.applyOpen, x.applyClose]) { if (!v) continue; const t = new Date(v).getTime(); if (t > now && t < nx) nx = t } }
  if (nx === Infinity || nx - now > 6 * 3600e3) return;
  if (nx - now < 90e3 && Date.now() - (S.skewAt || 0) > 45e3 && !S.syncing) { S.syncing = true; syncClock().finally(() => { S.syncing = false }) } // 오픈 직전에 서버 시계를 다시 맞춰요
  if (nx - now > 90e3) { clearTimeout(S.preSyncT); S.preSyncT = setTimeout(() => { try { render() } catch { } }, nx - now - 85e3) }
  if (S.flipAt === nx && S.flipT) return; clearTimeout(S.flipT); S.flipAt = nx;
  S.flipT = setTimeout(function fire() { const d = S.flipAt - nowS(); if (d > 4) { S.flipT = setTimeout(fire, d); return } S.flipT = null; S.flipAt = 0; render() }, Math.max(0, nx - now)) }
function sStatus(s) {
  const ms = sessMatches(s.date); const now = nowS();
  if (ms.length && ms.every(m => m.status === 'done')) return { k: 'done', label: '경기 종료' };
  if (ms.some(m => m.status !== 'pending')) return { k: 'live', label: '경기 중' };
  if (stageIdx(s.stage) >= stageIdx('notice')) return { k: 'teams', label: '팀 발표' };
  if (s.draftStatus === 'live') return { k: 'draft', label: '드래프트 중' };
  if (s.room?.open && (s.draftStatus || 'ready') === 'ready') return { k: 'draft', label: '드래프트 준비' };
  if (s.draftStatus === 'done') return { k: 'draft', label: '팀 구성 중' };
  const o = s.applyOpen ? dt(s.applyOpen).getTime() : 0, c = s.applyClose ? dt(s.applyClose).getTime() : Infinity;
  if (now < o) return { k: 'soon', label: '신청 예정' };
  if (now < c) return { k: 'open', label: '신청 중' };
  return { k: 'closed', label: '신청 마감' };
}
// 오늘 경기가 있는 날에도 다음 경기 신청(오픈 24시간 전부터·신청 중)을 홈에서 바로 할 수 있게 해요
function nextApplySid(sid) { if (!sid) return null; return Object.keys(S.sessions).sort().find(id => { if (id < sid || isComplete(id)) return false; const s = S.sessions[id]; if (s.stage !== 'apply') return false; const k = sStatus(s).k; return k === 'open' || (k === 'soon' && !!s.applyOpen) }) || null }
function nextSid() { const t = today(); const ids = Object.keys(S.sessions).sort(); return ids.find(id => id >= t && !isComplete(id)) || null }
function pastSids() { const t = today(); return Object.keys(S.sessions).filter(id => sessMatches(id).some(m => m.status === 'done') || (S.cut && id < S.cut && id < t && (S.sessions[id].stage === 'match' || S.sessions[id].imported))).sort().reverse() }
async function loadOld(sid) { if (!S.cut || sid >= S.cut || (S.oldLoaded ??= {})[sid] || !S.store?.query) return; S.oldLoaded[sid] = 1;
  try { const [ms, ev] = await Promise.all([S.store.query('matches', [['session', '==', sid]]), S.store.query('events', [['session', '==', sid]])]);
    S.oldMatches ??= {}; S.oldEvents ??= {}; ms.forEach(d => { const { id, ...r } = d; S.oldMatches[id] = r; S.matches[id] = r }); ev.forEach(d => { const { id, ...r } = d; S.oldEvents[id] = r; S.events[id] = r }); render() } catch (e) { S.oldLoaded[sid] = 0; console.warn(e) } }
// 테스트 계정: 회원 명단에 넣지 않고 이 기기에서만 일반 회원처럼 보여요. 보기 전용이라 데이터는 저장되지 않아요.
const TEST_PID = '__test', TEST_P = { name: '테스트', status: 'active', test: true };
function isTest() { return S.auth?.pid === TEST_PID }
function guardTest() { if (!S.store || S.store.__tg) return; S.store.__tg = 1; const st = S.store; ['set', 'update', 'add', 'del', 'txn', 'patch'].forEach(m => { const f = st[m]; if (typeof f !== 'function') return; st[m] = (...a) => { if (!isTest()) return f.apply(st, a); if (Date.now() - (S.lastTap || 0) < 1500 && Date.now() - (S.testToast || 0) > 1500) { S.testToast = Date.now(); toast('테스트 계정은 보기만 할 수 있어요. 저장되지 않아요.') } return Promise.reject(new Error('aborted')) } }) }
addEventListener('pointerdown', () => { S.lastTap = Date.now() }, true);
function myPid() { return S.auth?.pid && S.players[S.auth.pid] ? S.auth.pid : null }
function myTeamIn(s) { const me = myPid(); return me ? KEYS.find(k => teamPlayers(s, k).includes(me)) || null : null }
function backbar(label) { return `<button class="backlink" data-act="sub" data-v="">‹ ${label}</button>` }

const XICO = { park: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17h14M6 17V11l2-5h8l2 5v6"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/></svg>', ball: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m12 7 4.5 3.3-1.7 5.2H9.2L7.5 10.3z"/></svg>', drink: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l-1 18H8z"/><path d="M7.5 9h9"/></svg>', pin: '<svg class="xi xpin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>', clock: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', bell: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>', home: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>', cal: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>', chart: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>', user: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>', run: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4v16M5 5h11l-2 4 2 4H5"/></svg>', mega: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11v2l13 5V6zM16 9.5a3 3 0 0 1 0 5M7 13.5V19h3v-4.3"/></svg>', users: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c1.8.6 3 2.4 3.5 5.5"/></svg>', gear: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>', mm: '<svg class="xi mmi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m12 7 4.5 3.3-1.7 5.2H9.2L7.5 10.3z"/></svg>' }; // A안 선 아이콘
function viewMHome() {
  if (S.sub) { const s = cur(); if (!s) { S.sub = null } else {
    if (S.sub === 'draft' && s.draftStatus !== 'done' && !canDraftView(s)) { S.sub = null; return viewMHome() }
    const body = S.sub === 'draft' ? (s.draftStatus === 'done' ? vTrade(s) : vDraft(s)) : S.sub === 'poster' ? vNotice(s) : vMatchDay(s);
    if (S.sub === 'draft' && S.dm && s.draftStatus !== 'done') return `<div class="dmroot">${eDraftBar(s)}${vDraft(s)}</div>`;
    return backbar('홈으로') + body } }
  if (!S.sub) return viewEHome();
  const sid = nextSid(); let h = ''; const fit = S.dm; let dock = '';
  const rvDown0 = fit && !!sid && S.sessions[sid]?.draftStatus !== 'done' && (applyState(S.sessions[sid]).k !== 'none' || ['open', 'soon'].includes(sStatus(S.sessions[sid]).k)); const dd = myDrinkDue();
  const na = nextApplySid(sid); let naCard = '', naTop = false;
  if (na) { const s2 = S.sessions[na]; const [, m2, d2] = na.split('-'); const k2 = sStatus(s2).k; const openDay = (s2.applyOpen || '').slice(0, 10) === today(); const infoOnly = k2 === 'soon' && !openDay; const od = s2.applyOpen ? new Date(s2.applyOpen) : null;
    // 신청 당일 전: 안내 한 줄만 (오픈 일시) · 당일: 맨 위에 카운트다운 + 신청 버튼 대기
    naCard = `<div class="nxapply${infoOnly ? ' info' : ''}"><div class="nxa-hd"><span class="st st-${k2}">${sStatus(s2).label}</span><b>${+m2}.${+d2} (${dow(na)}) ${esc(s2.time || '')} 경기 신청</b><small>${s2.no ? s2.no + '회 · ' : ''}${esc(venueTxt(s2) || '')}</small></div>${infoOnly && od ? `<div class="nxa-open"><span>신청 오픈</span><b>${od.getMonth() + 1}.${od.getDate()} (${DOW[od.getDay()]}) ${p2(od.getHours())}:${p2(od.getMinutes())}</b>${s2.capacity ? `<small>정원 ${s2.capacity}명</small>` : ''}</div>` : ''}${infoOnly ? '' : applyBox(s2, fit)}${k2 === 'open' && !['in', 'wait'].includes(applyState(s2).k) ? `<button class="nxa-list" data-act="applist" data-id="${na}"><span>📋 신청 현황 보기</span><em>${appTotal(s2)}${s2.capacity ? ' / ' + s2.capacity : ''}명 ›</em></button>` : ''}</div>`;
    naTop = openDay } // 경기 신청 카드: 신청이 열리는 당일에만 홈 맨 위, 평소에는 다음 경기 안내 아래
  S.naTopSid = naTop ? na : null;
  h += `${fit ? `<div class="homefit${rvDown0 || dd || nextApplySid(sid) ? ' hf-scroll' : ''}">` : ''}${naTop ? `<div class="nxtop"><div class="sec-lab"><span>NEXT APPLY</span></div>${naCard}</div>` : ''}<div class="dgrid homegrid"><section>`;
  { if (dd) h += `<button class="dbnudge" data-act="dbopen" data-id="${dd}">🥤 <span><b>${fmtDate(dd)} 물당 구입 금액을 등록해 주세요</b></span><em>등록 ›</em></button>` }

  // ── MATCH REVIEW ──
  const mdOn = !!(sid && S.sessions[sid]?.draftStatus === 'done'); // 팀 확정 후: 휴대폰에서는 오늘 경기 정보가 먼저 보이게 지난 경기 요약은 숨겨요
  const last = fit && mdOn ? null : pastSids().find(id => id !== sid);
  // 휴대폰에서 이미 신청했으면 신청 상태·주차·공당·물당 버튼이 먼저 보이게, 지난 경기는 아래로 내려요
  const rvDown = rvDown0 && !!last; let rv = '';
  if (!(fit && mdOn)) rv += `<div class="sec-lab"><span>MATCH REVIEW</span>${last ? `<small>${fmtDate(last)}</small>` : ''}</div>`;
  if (fit && mdOn) { }
  else if (!last) rv += `<div class="review empty-r">아직 지난 경기가 없어요.</div>`;
  else { const s = S.sessions[last]; const rows = standings(last); const mt = myTeamIn(s); const done = sessMatches(last).filter(m => m.status === 'done').length;
    rv += `<button class="review" data-act="result" data-id="${last}">${done < NG(S.sessions[last]) ? `<div class="rv-note">${done}/${NG(S.sessions[last])}경기 기준</div>` : ''}
      <div class="rv-rows">${rows.map(r => { const t = team(s, r.k); return `<div class="rc-row ${mt === r.k ? 'mine' : ''} ${r.rank === 1 ? 'first' : ''}"><em class="rk rk${r.rank}">${r.rank === 1 ? '🏆' : r.rank}</em>${bib(t.color)}<span class="rcn"><b>${esc(t.name)}</b>${mt === r.k ? '<i class="mytag" title="내 팀">MY</i>' : ''}</span><span class="wdl"><i class="w">${r.w}승</i><i class="d">${r.d}무</i><i class="l">${r.l}패</i></span><span class="pt">${r.pts}점</span></div>` }).join('')}</div>
      ${(() => { const ms = sessMatches(last); if (!ms.length) return ''; return `<div class="rv-games">${ms.map(m => { const [a, b] = score(m); const H = team(s, m.home), A = team(s, m.away); return `<span class="rg ${m.status === 'done' ? '' : 'pend'}"><em class="gno">${gno(m.n)}</em>${bib(H.color)}<b>${m.status === 'pending' ? '-' : a}</b><i>:</i><b>${m.status === 'pending' ? '-' : b}</b>${bib(A.color)}</span>` }).join('')}</div>` })()}
      <span class="more">경기 결과 자세히 보기 ›</span></button>` }
  if (!rvDown) h += rv;
  h += '</section><section>';
  // ── NEXT MATCH ──
  h += `<div class="sec-lab"><span>${sid && sid === today() ? 'TODAY MATCH' : 'NEXT MATCH'}</span></div>`;
  h += '<div class="nextwrap">';
  if (!sid) h += `<div class="hero"><div class="hero-empty">예정된 경기가 없어요</div><p>새 경기일이 열리면 여기에 보여요.</p></div>`;
  else { S.sid = sid; const s = S.sessions[sid]; const st = sStatus(s); const n = appTotal(s); const cap = s.capacity || 0; const [, m, d] = sid.split('-');
    // 신청 마감 후: 내 신청 상태를 경기 카드 안에 (신청했으면 '신청 완료', 아니면 '신청 마감') — 따로 있던 마감 안내·신청자 보기 카드는 없앴어요
    const myA = (st.k === 'closed' || st.k === 'open') ? applyState(s) : null; const mine = myA && (myA.k === 'in' || myA.k === 'wait');
    const myW = ['draft', 'teams'].includes(st.k) && applyState(s).k === 'wait'; /* 드래프트·팀 발표 뒤에도 대기자는 대기 카드(대기 취소)가 보여요 */
    const inH = S.naTopSid === sid ? '' : st.k === 'open' ? (fit ? applyBox(s, true) : '') : (mine || myW) ? applyBox(s, true, true) : ''; const cutX = inH.indexOf('<div class="extras">'); const heroAp = fit ? inH : ''; S.heroEx = fit ? '' : inH; void cutX; // PC는 오른쪽 칸에 내 신청 카드
    const PH = { soon: ['pre', '신청 전'], none: ['pre', '신청 전'], open: ['open', '신청 중'], closed: ['before', '경기 전'], draft: ['before', '경기 전'], teams: ['before', '경기 전'], live: ['live', '경기 중'], done: ['done', '경기 종료'] }; const ph = PH[st.k] || ['before', '경기 전'];
    const pill = `<span class="st st-ph st-ph-${ph[0]}">${ph[0] === 'live' ? '<i class="dot"></i>' : ''}${ph[1]}</span>`; void mine; // 다음 경기 카드: 경기 단계(신청 전 → 신청 중 → 경기 전 → 경기 중)
    const wx = wxGet(s); h += `<div class="hero ${s.draftStatus === 'done' ? 'md' : ''} ${wx ? 'has-wx' : ''}">${wxLayer(wx)}<div class="hero-top">${pill}<span class="hero-tr">${wxChip(wx)}<span class="dday">${dday(sid)}</span></span></div>
      <div class="hero-date">${m}.${d}<small>${dow(sid)}요일</small></div><div class="hero-info"><div class="hi-row hi-time"><span class="hi-ico">${XICO.clock}</span><b>${esc(s.time || '시간 미정')}</b><small>킥오프</small></div>
      <div class="hi-row hi-venue"><span class="hi-ico">${XICO.pin}</span><b>${esc(venueTxt(s) || '장소 미정')}</b></div></div>
      ${memFlow(s, st)}
      ${st.k === 'open' || S.naTopSid === sid ? '' : `<div class="cap capbtn" role="button" tabindex="0" data-act="applist" data-id="${sid}" aria-label="신청 현황 보기"><div class="cap-row"><span>신청 인원${appCounts(s).wait ? ` · 대기 ${appCounts(s).wait}` : ''}<em class="caplink">신청 현황 ›</em></span><b>${n}<small> / ${cap || '-'}명</small></b></div>${cap ? `<div class="bar"><i style="width:${Math.min(100, n / cap * 100)}%"></i></div>` : ''}</div>`}${heroAp ? `<div class="hero-ap">${heroAp}</div>` : ''}</div>`;
    h += homeAction(s, st, fit);
    void na;
  }
  if (naCard && !naTop && na !== sid) h += `</div><div class="sec-lab nxa-lab"><span>NEXT APPLY</span></div>${naCard}<div class="nx-dummy">`;
  if (rvDown) h += `</div><div class="rv-down">${rv}`;
  return h + `</div></section></div>${fit ? '</div>' : ''}${dock}`;
}
// 회원 홈: 신청 → 마감 → 팀 발표 → 경기 4단계 막대
function memFlow(s, st) { const k = st.k; const cur = k === 'soon' ? -1 : k === 'open' ? 0 : k === 'closed' ? 1 : k === 'draft' ? 2 : k === 'teams' ? 2 : 3;
  const F = [['신청', s.applyOpen ? fmtDT(s.applyOpen).replace(/ \(.\)/, '') : '-'], ['마감', s.applyClose ? fmtDT(s.applyClose).replace(/ \(.\)/, '') : '-'], ['팀 발표', '마감 후'], ['경기', `${md(s.date).replace(/\(.\)/, '')} ${esc(s.time || '')}`]];
  return `<ol class="mflow">${F.map(([n, w], i) => `<li class="${i < cur ? 'done' : i === cur ? 'now' : ''}"><i></i><b>${n}</b><small>${w}</small></li>`).join('')}</ol>` }
function homeAction(s, st, fit) {
  const mt = myTeamIn(s); const AB = fit ? () => '' : applyBox;
  if (fit && (st.k === 'open' || st.k === 'soon')) return '';
  if ((st.k === 'open' || st.k === 'soon') && S.naTopSid === s.date) return ''; // 신청 당일: 맨 위 신청 카드에서 처리
  if (st.k === 'soon') return `<div class="act">${AB(s)}</div>`;
  if (st.k === 'open') { const ap = ['in', 'wait'].includes(applyState(s).k); return `<div class="act${ap ? ' act-closed' : ''}">${ap && !fit ? '<b class="act-h">내 신청</b>' : ''}${AB(s)}${appTotal(s) && !ap ? `<button class="btn sm" data-act="applist">신청자 보기</button>` : ''}</div>` }
  const capHint = '';
  const dl = dutyLine(s);
  if (st.k === 'closed') { const cl = fit ? '' : capsLine(s); const ex = fit ? '' : (S.heroEx || ''); void dl; void capHint; return ex || cl ? `<div class="act act-closed">${ex ? '<b class="act-h">내 신청</b>' + ex : ''}${cl}</div>` : '' }
  if (st.k === 'draft') { const done = s.draftStatus === 'done'; return canDraftView(s) ? draftSteps(s, `<button class="btn sm primary mdr-act" data-act="sub" data-v="draft">${done ? '팀 구성 보기' : '드래프트 보기'}</button>`, fit ? '' : capsLine(s)) : draftSteps(s) }
  if (st.k === 'teams') return matchdayCard(s, fit);
  const live = sessMatches(s.date).filter(m => m.status === 'live');
  return `<div class="act live"><b><span class="dot"></span> 경기 진행 중</b>${live.map(m => { const [a, b] = score(m); return `<div class="lv">${bib(team(s, m.home).color)}${esc(team(s, m.home).name)} <b>${a} : ${b}</b> ${esc(team(s, m.away).name)}${bib(team(s, m.away).color)} <span data-clock="${m.id}"></span></div>` }).join('')}<button class="btn primary block" data-act="sub" data-v="match">경기 현황과 순위 보기</button></div>${matchdayCard(s, fit, true)}`;
}
/* 팀 확정 후 ~ 경기 끝: 홈에서 공당·물당·주차와 팀 명단을 바로 보여줘요 */
function mdHelpers(s) { const d = s.duty || {}; const me = myPid(); const car = me ? (s.park || {})[me]?.car : '';
  const tile = (k, nm, ids, sub) => { const mine = ids.includes(me); return `<div class="mdt ${mine ? 'mine' : ''} ${ids.length ? '' : 'none'}"><div class="mdt-hd">${XICO[k]}<b>${nm}</b>${mine ? '<i class="mdt-me">나</i>' : ''}</div><div class="mdt-ns">${ids.length ? ids.map(id => `<span class="${id === me ? 'me' : ''}">${esc(pname(id))}${k === 'drink' && drinkTaskOf(s, id) ? `<small class="mdt-task">${esc(drinkTaskOf(s, id))}</small>` : ''}</span>`).join('') : '<em>미정</em>'}</div>${mine && sub ? `<small>${sub}</small>` : ''}</div>` };
  return `<div class="mdh">${tile('ball', '공당', d.ball || [], '공을 챙겨 와 주세요')}${tile('drink', '물당', d.drink || [], drinkTaskOf(s, me) ? `${esc(drinkTaskOf(s, me))} 사 와 주세요` : '물을 챙겨 와 주세요')}${tile('park', '주차', s.parkWin || [], car ? `내 차 ${esc(car)}` : '주차 등록돼요')}</div>${me && (d.drink || []).includes(me) ? `<button class="btn sm block dbbtn" data-act="dbopen" data-id="${s.date}">🥤 물·음료 구입 금액 ${s.drinkBuy?.[me]?.amt ? `${wn(+s.drinkBuy[me].amt)}원 등록됨 · 수정` : '· 영수증 등록하기'}</button>` : ''}` }
function rosterGrid(s) { const me = myPid(); const mt = myTeamIn(s); const ks = mt ? [mt, ...TK(s).filter(k => k !== mt)] : TK(s);
  return `<div class="rgrid">${ks.map(k => { const t = team(s, k); const ps = teamPlayers(s, k); const cap = captainOf(s, k);
    return `<div class="rcard ${k === mt ? 'mine' : ''}" style="--tc:${t.color};--ti:${inkOn(t.color)}"><div class="rcard-hd"><b>${esc(t.name)}</b><span>${ps.length}명</span></div><ol>${ps.map(id => `<li class="${id === me ? 'me' : ''}">${id === cap ? '<i class="cb">C</i>' : ''}<span>${esc(pname(id))}</span>${id === me ? '<i class="mdt-me">나</i>' : ''}</li>`).join('')}</ol></div>` }).join('')}</div>` }
function matchdayCard(s, fit, live) { const mt = myTeamIn(s); const t = mt && team(s, mt);
  return `<div class="mdcard"><div class="md-lab"><span>MATCHDAY · ${fmtDate(s.date)}</span>${live ? '<i class="mdlive">LIVE</i>' : s.draftStatus === 'done' && s.stage === 'trade' ? '<i class="mdadj">팀 조정 중</i>' : ''}</div>
    ${mdHelpers(s)}
    <div class="md-team">${t ? `<div class="md-my" style="--tc:${t.color};--ti:${inkOn(t.color)}"><span>내 팀</span><b>${esc(t.name)}</b><small>주장 ${esc(pname(captainOf(s, mt)) || '-')} · ${teamPlayers(s, mt).length}명</small></div>` : '<div class="md-my none"><span>팀 명단</span><b>3팀</b></div>'}
    ${fit ? `<button class="btn md-rbtn" data-act="rosters" data-id="${s.date}">팀 결과 보기</button>` : ''}</div>
    ${fit ? '' : rosterGrid(s)}</div>` }
function draftSteps(s, act = '', extra = '') { const k = s.draftStatus === 'done' ? 2 : s.draftStatus === 'live' ? 1 : 0; const L = [['대기', '드래프트 대기 중…'], ['진행', '드래프트 진행 중…'], ['완료', '드래프트 완료 · 팀 밸런스 조정 중']];
  const note = act ? (k === 2 ? '운영진이 팀 밸런스를 마지막으로 맞추고 있어요.' : '주장과 지정된 참관자만 드래프트 테이블을 볼 수 있어요.') : k === 2 ? '팀 밸런스를 조정하고 확정되면 팀 결과를 볼 수 있어요.' : '팀이 확정되기 전까지 주장과 팀 구성은 공개되지 않아요.';
  return `<section class="mdraft"><div class="mdr-top">${k < 2 ? '<span class="dot"></span>' : ''}<b>${L[k][1]}</b>${act}</div>
    <ol class="mdr-steps">${L.map(([n], i) => `<li class="${i < k ? 'done' : i === k ? 'now' : ''}"><i></i><span>${n}</span></li>`).join('')}</ol>
    <p class="mdr-note">${note}</p>${extra}${dutyTiles(s)}</section>` }
function capsLine(s) { if (!teamsPublic(s) && !canDraftView(s)) return ''; const ks = TK(s); if (!ks.some(k => s.captains?.[k])) return ''; const me = myPid(); return `<div class="cap-tiles" style="--n:${ks.length}">${ks.map(k => { const c = s.captains?.[k]; return `<div class="mdr-t cap-t ${c && c === me ? 'mine' : ''}"><span class="mdr-h">${tag(team(s, k))}</span><span class="mdr-n">${c ? `<i class="${c === me ? 'me' : ''}">👑 ${esc(pname(c))}</i>` : '<em>미정</em>'}</span></div>` }).join('')}</div>` }

function calEvent(id) { const s = S.sessions[id] || {}; const st = new Date(`${id}T${s.time || '21:00'}:00+09:00`), en = new Date(st.getTime() + 2 * 3600e3);
  const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); const club = CFG.club?.short || 'WF';
  return { title: `${club} 풋살${s.no ? ` ${s.no}회` : ''}`, loc: s.venue || '', desc: `${CFG.club?.name || 'WEEKDAYS FUTSAL CLUB'} 경기${s.applyClose ? `\n신청 마감: ${fmtDT(s.applyClose)}` : ''}\n${location.origin + location.pathname}`, start: z(st), end: z(en) } }
function calIcs(id) { const e = calEvent(id); const x = t => String(t).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WD_FUTSAL//KO', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:wf-${id}@weekdaysfutsal`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`, `DTSTART:${e.start}`, `DTEND:${e.end}`, `SUMMARY:${x(e.title)}`, `LOCATION:${x(e.loc)}`, `DESCRIPTION:${x(e.desc)}`, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:${x(e.title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') }
function calGoogle(id) { const e = calEvent(id); return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${e.start}/${e.end}&location=${encodeURIComponent(e.loc)}&details=${encodeURIComponent(e.desc)}` }
async function calDownload(id) { const b = new Blob([calIcs(id)], { type: 'text/calendar' }); const name = `WF_경기_${id.slice(5).replace('-', '')}.ics`;
  if (S.store?.dl) { try { await S.store.dl.save({ filename: name, data: b }); return } catch { } }
  const file = new File([b], name, { type: 'text/calendar' }); if (isIOS() && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return } catch (e) { if (e.name === 'AbortError') return } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500); toast('일정 파일을 받았어요. 파일을 열면 캘린더에 추가돼요.') }
function schedCard(id, noApply) { let h = '';
  const ids = [id];
  for (const id of ids) { const s = S.sessions[id]; const st = sStatus(s); const now = Date.now();
    const steps = [['신청 오픈', s.applyOpen, s.applyOpen && dt(s.applyOpen) <= now], ['신청 마감', s.applyClose, s.applyClose && dt(s.applyClose) <= now], ['팀 발표', null, stageIdx(s.stage) >= stageIdx('notice')], ['경기', `${id}T${s.time || '00:00'}`, st.k === 'live' || st.k === 'done']];
    const curI = steps.findIndex(x => !x[2]);
    h += `<div class="panel sched"><div class="sched-hd"><div><b>${fmtDate(id)} ${esc(s.time || '')}</b><span>📍 ${esc(venueTxt(s) || '')}</span></div><span class="dday sm">${dday(id)}</span></div>
      <ol class="tl">${steps.map(([l, v, done], i) => `<li class="${done ? 'done' : i === curI ? 'now' : ''}"><i></i><span>${l}</span><em>${v ? fmtDT(v) : done ? '완료' : i === 2 ? '신청 마감 후' : '-'}</em></li>`).join('')}</ol>
      <div class="sched-ft"><span class="st st-${st.k}">${st.label}</span><button class="linkbtn appcnt" data-act="applist" data-id="${id}">신청 ${appTotal(s)}${s.capacity ? ' / ' + s.capacity : ''}명${appCounts(s).wait ? `, 대기 ${appCounts(s).wait}` : ''} ›</button>${id >= today() ? `<button class="btn sm calbtn" data-act="caladd2" data-id="${id}">📅 캘린더에 추가</button>` : ''}</div>${noApply ? '' : (st.k === 'open' || applyState(s)?.k === 'in' ? `<div style="margin-top:10px">${applyBox(s, true)}</div>` : '')}</div>` }
  return h }
// 달력에 신청 개시(📢)·신청 마감(⏰) 표시
function applyMarks() { const M = {}; Object.values(S.sessions).forEach(x => { if (!x || x.practice) return; [['open', x.applyOpen], ['close', x.applyClose]].forEach(([k, v]) => { if (!v) return; const d = String(v).slice(0, 10); (M[d] ??= []).push({ k, sid: x.date, t: String(v).slice(11, 16) }) }) }); return M }
const markHtml = (L) => L ? `<span class="amk">${L.map(x => `<i class="amk-${x.k}" title="${fmtDate(x.sid)} 경기 신청 ${x.k === 'open' ? '개시' : '마감'} ${x.t}">${x.k === 'open' ? '📢' : '⏰'}<small>${x.k === 'open' ? '신청' : '마감'}${x.t ? ' ' + x.t : ''}</small></i>`).join('')}</span>` : '';
function viewSchedule() {
  const all = Object.keys(S.sessions).sort(); const nx = nextSid(); const fit = S.dm;
  if (!S.schSel || !S.sessions[S.schSel]) S.schSel = nx || all[all.length - 1] || today();
  const ym = S.schM || S.schSel.slice(0, 7); const [y, m] = ym.split('-').map(Number);
  const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), pad = first.getDay(), t = today(); const rows = Math.ceil((pad + days) / 7); const AM = applyMarks();
  let cells = ''; for (let i = 0; i < pad; i++) cells += '<span class="scd blank"></span>';
  for (let d = 1; d <= days; d++) { const id = `${y}-${p2(m)}-${p2(d)}`; const s = S.sessions[id]; const wd = (pad + d - 1) % 7; const st = s ? sStatus(s) : null;
    cells += `<button class="scd${s ? ' has st-' + st.k : ''}${AM[id] ? ' mk' : ''}${id === t ? ' today' : ''}${id === S.schSel ? ' sel' : ''}${id < t ? ' past' : ''}${wd === 0 ? ' sun' : wd === 6 ? ' sat' : ''}" data-act="schday" data-id="${id}" aria-pressed="${id === S.schSel}"><span class="dn">${d}</span>${s ? `<em class="ev"><b>${esc((s.time || '').slice(0, 5))}</b><small>${esc(venueShort(s))}</small></em>` : ''}${markHtml(AM[id])}</button>` }
  for (let i = pad + days; i < rows * 7; i++) cells += '<span class="scd blank"></span>';
  const cnt = all.filter(id => id.startsWith(ym)).length;
  const cal = `<div class="scal panel"><div class="cal-hd"><button data-act="schm" data-d="-1" aria-label="이전 달">‹</button><b>${y}년 ${m}월<small>${cnt ? ` · 경기 ${cnt}회` : ''}</small></b><button data-act="schm" data-d="1" aria-label="다음 달">›</button></div>
    <div class="scw">${'일월화수목금토'.split('').map((x, i) => `<span class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${x}</span>`).join('')}</div>
    <div class="scgrid" style="grid-template-rows:repeat(${rows},minmax(0,1fr))">${cells}</div>
    <div class="cal-leg"><span><i class="lg-open"></i>신청 중</span><span><i class="lg-game"></i>경기</span><span><i class="lg-done"></i>종료</span><span>📢 신청 개시</span><span>⏰ 신청 마감</span></div></div>`;
  const sel = S.sessions[S.schSel];
  const det = sel ? schedCard(S.schSel, fit) : `<div class="panel sched"><p class="empty">${fmtDate(S.schSel)}에는 경기가 없어요.<br>색칠된 날짜를 눌러 보세요.</p></div>`;
  const dock = '';
  return `<div class="schwrap${fit ? ' schfit' : ''}">${cal}<div class="schdetail">${det}</div></div>${dock}`;
}

function sessEvents(s) { const ids = new Set(sessMatches(s.date).map(m => m.id)); return Object.entries(S.events).filter(([, e]) => ids.has(e.match)).map(([id, e]) => ({ id, ...e })).sort((a, b) => (a.sec ?? 0) - (b.sec ?? 0)) }
function pTeamK(s, id) { return KEYS.find(k => (s.teams?.[k]?.players || []).includes(id)) }
function scorerRank(s) { const R = {}; let ogN = 0; const g = id => (R[id] ??= { id, g: 0, a: 0 });
  sessEvents(s).forEach(e => { if (e.og) { ogN++; return } if (e.scorer) g(e.scorer).g++; if (e.assist) g(e.assist).a++ });
  const list = Object.values(R).filter(r => r.g > 0).sort((x, y) => y.g - x.g || y.a - x.a || pname(x.id).localeCompare(pname(y.id), 'ko'));
  list.forEach((r, i) => { r.rank = i && list[i - 1].g === r.g && list[i - 1].a === r.a ? list[i - 1].rank : i + 1; const k = pTeamK(s, r.id); if (k) { const t = team(s, k); r.color = t.color; r.tname = t.name } });
  list.ogN = ogN; return list }
function rdScorers(s, m) { const evs = Object.values(S.events).filter(e => e.match === m.id).sort((a, b) => (a.sec ?? 0) - (b.sec ?? 0)); if (!evs.length) return '';
  const col = k => { const map = new Map(); evs.filter(e => e.team === k).forEach(e => { const key = e.og ? 'og:' + (e.scorer || '') : (e.scorer || '-'); const o = map.get(key) || { n: 0, e }; o.n++; map.set(key, o) });
    return [...map.values()].map(({ n, e }) => `<span class="${e.og ? 'og' : ''}">${e.scorer ? esc(pname(e.scorer)) : '미지정'}${n > 1 ? ` <b>×${n}</b>` : ''}${e.og ? ' <small>자책</small>' : ''}</span>`).join('') };
  return `<div class="rdsc"><div class="h">${col(m.home)}</div><i aria-hidden="true">⚽</i><div class="a">${col(m.away)}</div></div>` }
function vResultDetail_v1(s) {
  const sid = s.date; const ms = sessMatches(sid); const done = ms.filter(m => m.status === 'done').length; const rows = standings(sid); const me = myPid();
  const st = `<div class="panel tblwrap"><table class="rdst"><thead><tr><th>순위</th><th class="l">팀</th><th>경기</th><th>승</th><th>무</th><th>패</th><th>득</th><th>실</th><th>득실</th><th>승점</th></tr></thead><tbody>
    ${rows.map(r => { const t = team(s, r.k); return `<tr class="${r.rank === 1 && done === ms.length && ms.length ? 'champ' : ''}"><td class="rank"><em class="rk rk${r.p ? r.rank : 0}">${r.p ? r.rank : '-'}</em></td><td class="l"><span class="teamcell">${bib(t.color)}<b>${esc(t.name)}</b></span></td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf}</td><td>${r.ga}</td><td>${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</td><td class="pts">${r.pts}</td></tr>` }).join('')}</tbody></table></div>
    ${ibm(`승 3점, 무 1점. 승점이 같으면 골득실, 다득점, 승자승 순.`)}`;
  const tm = `<div class="rdteams${' n' + nT(s)}">${TK(s).map(k => { const t = team(s, k); const ps = teamPlayers(s, k); const rk = rows.find(r => r.k === k);
    return `<div class="rdt" style="--tc:${t.color};--ti:${inkOn(t.color)}"><div class="rdt-hd"><b>${esc(t.name)}</b><small>${rk && rk.p ? rk.rank + '위' : ''}</small></div><ul>${ps.map((id, i) => `<li class="${id === me ? 'me' : ''}"><span>${esc(pname(id))}</span>${i === 0 && captainOf(s, k) === id ? '<em title="주장">C</em>' : ''}</li>`).join('')}</ul></div>` }).join('')}</div>`;
  const mrowR = m => { const H = team(s, m.home), A = team(s, m.away); const [a, b] = score(m); const win = m.status === 'done' ? (a > b ? 'win-h' : a < b ? 'win-a' : '') : '';
    return `<button class="mrow ${win}" data-act="open" data-id="${m.id}"><span class="side">${bib(H.color)}<span>${esc(H.name)}</span></span><span class="mid">${nC(s) === 2 ? `<span class="ctag c${mcourt(m)}">${mcourt(m)}구장</span>` : ''}<span class="sc">${m.status === 'pending' ? 'vs' : a + ' : ' + b}</span><span class="st">${m.n}경기${m.status === 'done' ? '' : m.status === 'live' ? ' · 진행 중' : ' · 예정'}</span></span><span class="side r"><span>${esc(A.name)}</span>${bib(A.color)}</span></button>${rdScorers(s, m)}` };
  const cell = m => { const H = team(s, m.home), A = team(s, m.away); const [a, b] = score(m); return `<button class="rgc st-${m.status}" data-act="open" data-id="${m.id}" aria-label="${m.n}경기 ${esc(H.name)} ${m.status === 'pending' ? '대' : a + '대' + b} ${esc(A.name)}"><em class="gno">${gno(m.n)}</em>${bib(H.color)}<b>${m.status === 'pending' ? 'vs' : a + ':' + b}</b>${bib(A.color)}</button>` };
  const yt = ytFor(s); ytAuto();
  // 경기별 결과: 왼쪽 게임 번호 · 가운데 두 팀과 점수 · 오른쪽 끝 유튜브 버튼(영상 있을 때만)
  const grow = m => { const H = team(s, m.home), A = team(s, m.away); const [a, b] = score(m); const pend = m.status === 'pending'; const w = m.status === 'done' ? (a > b ? 'h' : a < b ? 'a' : 'd') : ''; const v = yt?.v[m.id];
    const evs = Object.values(S.events).filter(e => e.match === m.id).sort((x, y) => (x.sec ?? 0) - (y.sec ?? 0));
    const gmin = e => e.sec != null ? `${Math.floor(e.sec / 60) + 1}'` : ''; // 득점 시간: 축구식 분 표기(0:00~0:59 → 1')
    const side = k => { const mp = new Map(); evs.filter(e => e.team === k).forEach(e => { const key = (e.og ? 'og:' : '') + (e.scorer || '-'); const o = mp.get(key) || { n: 0, e, t: [] }; o.n++; if (gmin(e)) o.t.push(gmin(e)); mp.set(key, o) });
      return [...mp.values()].map(({ n, e, t }) => `<span class="${e.og ? 'og' : ''}">${e.scorer ? esc(pname(e.scorer)) : '미지정'}${t.length ? `<i class="gmin">${t.join(', ')}</i>` : n > 1 ? `<b>×${n}</b>` : ''}${e.og ? '<small>자책</small>' : ''}</span>`).join('') };
    const hs = side(m.home), as = side(m.away);
    return `<div class="grow st-${m.status} w-${w}${hs || as ? ' has-sc' : ''}"><div class="grow-b" aria-label="${m.n}경기 ${esc(H.name)} ${pend ? '대' : a + '대' + b} ${esc(A.name)}"><em class="gno">${gno(m.n)}</em><span class="gtm h">${hs ? `<span class="gsi">${hs}</span>` : ''}<b>${esc(H.name)}</b>${bib(H.color)}</span><span class="gs">${pend ? '<i>vs</i>' : `<b class="sh">${a}</b><i>:</i><b class="sa">${b}</b>`}${m.status === 'live' ? '<i class="glive">LIVE</i>' : ''}</span><span class="gtm a">${bib(A.color)}<b>${esc(A.name)}</b>${as ? `<span class="gsi">${as}</span>` : ''}</span></div>${hs || as ? `<div class="grow-sc"><div class="h">${hs}</div><i aria-hidden="true">⚽</i><div class="a">${as}</div></div>` : ''}${v ? ytBtn(v, '', false, 'row') : '<span class="yt-ph" aria-hidden="true"></span>'}</div>` };
  const rounds = `<div class="grows">${[...ms].sort((x, y) => x.n - y.n).map(grow).join('')}</div>`; void mrowR;
  const rk = scorerRank(s); const myRank = rk.find(r => r.id === me);
  const rkHtml = rk.length ? `<div class="panel tblwrap rdrank2"><table><thead><tr><th>순위</th><th class="l">이름</th><th class="l">팀</th><th>골</th></tr></thead><tbody>${rk.map(r => `<tr class="${r.id === me ? 'me' : ''}"><td class="rank"><em class="rkn ${r.rank <= 3 ? 'top' : ''}">${r.rank}</em></td><td class="l"><b>${esc(pname(r.id))}</b></td><td class="l">${r.tname ? `<span class="teamcell">${bib(r.color)}${esc(r.tname)}</span>` : '-'}</td><td><b>${r.g}</b></td></tr>`).join('')}</tbody></table></div>` : '<div class="panel"><p class="empty">선수 이름으로 기록된 골이 없어요.</p></div>';
  const fin = done === ms.length && ms.length; const ch = fin ? rows.filter(r => r.rank === 1) : []; const top = rk[0]; const tops = top && top.g > 0 ? rk.filter(r => r.g === top.g) : []; /* 득점 1위가 여럿이면 3명까지 이름, 더 많으면 “n명 공동 1위” */
  const champ = ch.length ? `<div class="rdchamp"><span class="rcb">1</span><div><b>${ch.map(r => esc(team(s, r.k).name)).join(' · ')} 우승</b><small>${ch.length === 1 ? `${ch[0].w}승 ${ch[0].d}무 ${ch[0].l}패 · 승점 ${ch[0].pts} · 득실 ${ch[0].gf - ch[0].ga > 0 ? '+' : ''}${ch[0].gf - ch[0].ga}` : '공동 1위'}</small></div>${tops.length ? `<div class="r ${tops.length > 1 ? 'multi' : ''}" title="${esc(tops.map(r => pname(r.id)).join(', '))}"><small>득점왕${tops.length > 1 ? ` · 공동 ${tops.length}명` : ''}</small><b>${tops.length <= 3 ? tops.map(r => `<span>${esc(pname(r.id))}</span>`).join('') : `<span>${tops.length}명 공동 1위</span>`} <em>${top.g}</em></b></div>` : ''}</div>` : '';
  return `${champ}<div class="rdgrid"><div class="rd-l"><section class="rd-st"><h2>팀 순위${done === ms.length && ms.length ? '<span class="final">최종</span>' : ''}</h2>${st}</section>
  <section class="rd-ms"><h2>경기별 결과${yt ? ytBtn(yt.pl, '전체 영상', true, 'h2') : ''}</h2>${ms.length ? rounds : '<div class="panel"><p class="empty">경기 기록이 없어요.</p></div>'}</section></div>
  <div class="rd-r"><section class="rd-rk"><h2>득점 순위${myRank ? `<small>나 ${myRank.rank}위 · ${myRank.g}골</small>` : ''}</h2>${rkHtml}</section>
  <section class="rd-tm"><h2>팀 구성</h2>${tm}</section></div></div>`;
}
