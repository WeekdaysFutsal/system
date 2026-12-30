/* ───────── 경기 영상 (유튜브 재생목록 ↔ 경기 결과) ───────── */
const ytCfg = () => S.meta?.yt || {};
const ytCh = () => ytCfg().ch || '@Express_Zilpung';
const ytKw = () => ytCfg().kw ?? 'weekdays';
const YT_COL = [['RED', /\bred\b|레드|빨강|🔴|🟥|❤️/i], ['BLUE', /\bblue\b|블루|파랑|🔵|🟦|💙/i], ['BLACK', /\bblack\b|블랙|검정|⚫|⬛|🖤/i], ['WHITE', /\bwhite\b|화이트|흰색|하양|⚪|⬜|🤍/i], ['YELLOW', /\byellow\b|옐로|노랑|🟡|🟨|💛/i], ['GREEN', /\bgreen\b|그린|초록|🟢|🟩|💚/i], ['ORANGE', /\borange\b|오렌지|주황|🟠|🟧|🧡/i], ['PURPLE', /\bpurple\b|퍼플|보라|🟣|🟪|💜/i], ['PINK', /\bpink\b|핑크|분홍|🩷/i], ['NAVY', /\bnavy\b|네이비|남색/i], ['GRAY', /\bgr[ae]y\b|그레이|회색/i]];
function ytDate(t) { const m = String(t).match(/(20\d{2})\s*[년.\-/]\s*(\d{1,2})\s*[월.\-/]\s*(\d{1,2})/); return m ? `${m[1]}-${p2(+m[2])}-${p2(+m[3])}` : null }
// 경기일의 재생목록과 경기별 영상 { pl: 재생목록 id, v: { matchId: videoId } }
// 운영진이 유튜브 연결(지금 찾기) 전에도 보이도록 넣어 둔 기본 재생목록 (연결 후에는 자동으로 읽은 목록을 써요)
const YT_SEED = [
  { id: 'PLLE7B0AjPR9k', d: '2026-10-21', t: '[Weekdays Futsal] 2026년 10월 21일(수)', v: [['j6j_hcIBlO8', 'Round 01 Game 01 / Blue vs. Red'], ['VNR9lnPsIVQ', 'Round 01 Game 02 / Red vs. Black'], ['VPURB_85BIY', 'Round 01 Game 03 / Black vs. Blue'], ['CKoIQChyxpw', 'Round 02 Game 01 / Blue vs. Red'], ['5CJXfvDIVWM', 'Round 02 Game 02 / Red vs. Black'], ['HGq-1M1RKtk', 'Round 02 Game 03 / Blue vs. Black'], ['rQF-wlrxm-s', 'Round 03 Game 01 / Red vs. Blue'], ['_NgxH_fFyHg', 'Round 03 Game 02 / Red vs. Black'], ['_N9StffUzx4', 'Round 03 Game 03 / Black vs. Blue']] },
  { id: 'PLcymveartwmU', d: '2026-09-29', t: '[Weekdays Futsal] 2026년 9월 29일', v: [['vepgmSfr9fU', 'Game 01-02 / 🔵:⚫'], ['urbG7BCZUMI', 'Game 01-03 / ⚪:🔵'], ['A9q3kiCyN2w', 'Game 02-01 / ⚪:⚫'], ['RrnIUNTlv9k', 'Game 02-02 / 🔵:⚫'], ['0aFt46M2ISg', 'Game 02-03 / ⚪:🔵'], ['xYANr16GU00', 'Game 03-01 / ⚫:⚪'], ['fU90G8hwJz8', 'Game 03-02 / ⚫:🔵'], ['ZrZaBpPtjeM', 'Game 03-03 / ⚪:🔵']] }];
function ytParse(title) { let t = String(title).replace(/\[[^\]]*\]/g, ' ').replace(/(20\d{2})\s*[년.\-/]\s*\d{1,2}\s*[월.\-/]\s*\d{1,2}\s*일?(\s*\([^)]*\))?/g, ' ');
  let r = null, g = null, n = null, x;
  if ((x = t.match(/round\s*0*(\d+)\D{0,8}?game\s*0*(\d+)/i) || t.match(/(\d+)\s*라운드\D{0,8}?(\d+)\s*(?:경기|게임)/) || t.match(/(?:game|게임|경기)\s*0*(\d+)\s*[-–_.]\s*0*(\d+)/i) || t.match(/\bR\s*0*(\d+)\s*[-_ ]?\s*G\s*0*(\d+)\b/i))) { r = +x[1]; g = +x[2] }
  else if ((x = t.match(/(?:game|게임|경기)\s*0*(\d+)/i) || t.match(/(\d+)\s*(?:경기|게임)/))) n = +x[1];
  const cols = YT_COL.map(([k, re]) => { const m = t.match(re); return m ? [k, m.index] : null }).filter(Boolean).sort((p, q) => p[1] - q[1]).map(p => p[0]);
  return { r, g, n, pair: cols.length === 2 ? cols : null } }
function ytFor(s) { const sid = s?.date; if (!sid) return null; const L = (ytCfg().lists?.length ? ytCfg().lists : YT_SEED).filter(l => l.d === sid); if (!L.length) return null;
  const ms = sessMatches(sid); const out = {}; const used = new Set(); const nm = k => String(team(s, k).name || '').toUpperCase();
  const same = (m, pair) => { const a = [nm(m.home), nm(m.away)].sort().join('|'); return a === [...pair].sort().join('|') };
  const per = Math.max(1, ...ms.map(m => +m.slot || 0)); const rd = m => +m.round || Math.ceil(m.n / per); const sl = m => +m.slot || ((m.n - 1) % per) + 1;
  const vids = L.flatMap(l => l.v || []).map(x => Array.isArray(x) ? x : [x.i, x.t]).map(([v, t]) => ({ v, ...ytParse(t) }));
  const put = (m, x) => { if (!m || out[m.id] || used.has(x.v)) return false; out[m.id] = x.v; used.add(x.v); return true };
  // 1) 번호와 두 팀이 모두 맞는 영상
  vids.forEach(x => { const m = x.r ? ms.find(m => rd(m) === x.r && sl(m) === x.g) : x.n ? ms.find(m => m.n === x.n) : null; if (m && (!x.pair || same(m, x.pair))) put(m, x) });
  // 2) 같은 라운드 안에서 두 팀이 맞는 영상 (라운드 안 순서가 다르게 올라온 경우)
  vids.forEach(x => { if (used.has(x.v) || !x.pair) return; const c = ms.filter(m => !out[m.id] && same(m, x.pair) && (!x.r || rd(m) === x.r)); if (c.length === 1) put(c[0], x) });
  return { pl: L[0].id, v: out } }
const ytUrl = (id, list) => list ? `https://www.youtube.com/playlist?list=${id}` : `https://www.youtube.com/watch?v=${id}`;
function ytBtn(id, label, list, cls = '') { return `<a class="ytbtn ${cls}${label ? ' lb' : ''}" href="${ytUrl(id, list)}" target="_blank" rel="noopener" data-act="ytopen" aria-label="${esc(label || '경기 영상 보기')}" title="${esc(label || '경기 영상 보기')}"><i class="ytic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7.9 6.9c0-1 1.1-1.6 1.9-1.1l7.6 4.6c.8.5.8 1.7 0 2.2l-7.6 4.6c-.8.5-1.9-.1-1.9-1.1z" fill="#fff"/></svg></i>${label ? `<span>${esc(label)}</span>` : ''}</a>` }
// 휴대폰은 유튜브 앱, PC는 유튜브 사이트(새 탭)
function ytOpen(u) { const path = u.replace(/^https:\/\/(www\.|m\.)?youtube\.com\//, ''); const ua = navigator.userAgent;
  if (isIOS()) { let gone = false; const h = () => { if (document.hidden) gone = true }; document.addEventListener('visibilitychange', h);
    location.href = 'youtube://www.youtube.com/' + path; setTimeout(() => { document.removeEventListener('visibilitychange', h); if (!gone && !document.hidden) window.open(u, '_blank') }, 1600); return }
  if (/Android/i.test(ua)) { location.href = 'intent://www.youtube.com/' + path + '#Intent;scheme=https;package=com.google.android.youtube;S.browser_fallback_url=' + encodeURIComponent(u) + ';end'; return }
  window.open(u, '_blank', 'noopener') }
async function ytSync(manual) { if (S.ytBusy || !rcptCfg().exec) return; S.ytBusy = true; if (manual) render();
  try { const r = await fetch(rcptCfg().exec, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'yt', token: rcptCfg().token, ch: ytCh(), kw: ytKw() }) }); const j = await r.json();
    if (!j.ok) throw new Error(/auth\/youtube|권한이 없|permission/i.test(j.error || '') ? 'Apps Script 권한이 아직 없음. 편집기에서 authorize 함수를 실행해 허용한 뒤, 배포 관리 → 새 버전으로 다시 배포하기' : j.error === 'YT_SERVICE' ? 'Apps Script에 YouTube Data API 서비스를 추가하기' : /알 수 없는 요청/.test(j.error || '') ? 'Apps Script 코드를 새로 복사해 다시 배포하기' : j.error || '읽기 실패');
    const lists = j.lists.map(l => ({ id: l.id, t: l.t, d: ytDate(l.t), v: (l.v || []).map(([i, t]) => ({ i, t })) })).filter(l => l.d); // Firestore는 배열 안의 배열을 못 담아서 {i,t}로 저장
    const nx = { ...ytCfg(), cid: j.cid, lists, at: Date.now(), err: null }; S.meta = { ...(S.meta || {}), yt: nx }; await S.store.set('meta/yt', nx); S.ytErr = null;
    if (manual) toast(`재생목록 ${lists.length}개를 읽음.`) }
  catch (e) { S.ytErr = e.message; if (manual) toast('영상 찾기 오류: ' + e.message) }
  S.ytBusy = false; renderSoon() }
const YT_EVERY = 30 * 60e3; // 경기 결과 화면을 열 때 마지막 확인 후 30분이 지났으면 새로 읽음
function ytAuto() { if (S.ytBusy || !rcptCfg().exec) return; const now = Date.now(); if (now - (ytCfg().at || 0) < YT_EVERY || now - (S.ytTried || 0) < YT_EVERY) return; S.ytTried = now; setTimeout(() => ytSync(false), 800) }
function ytCard() { if (!S.admin) return ''; const c = ytCfg(); const on = !!rcptCfg().exec; const L = c.lists || [];
  const linked = L.filter(l => S.sessions[l.d]).map(l => { const y = ytFor(S.sessions[l.d]); return y ? Object.keys(y.v).length : 0 }); const nS = linked.length, nV = linked.reduce((p, q) => p + q, 0);
  return `<h2>경기 영상 (유튜브)${ib('유튜브 채널의 재생목록 중 키워드가 들어간 것을 읽어, 재생목록 제목의 날짜로 경기를 찾고 영상 제목의 라운드·게임 번호와 두 팀 색으로 게임을 맞춤. 맞는 영상만 경기 결과에 ▶ 버튼으로 붙음. 누군가 경기 결과 화면을 열 때 마지막 확인 후 30분이 지났으면 새 영상을 찾음.')}</h2><div class="panel pad sheetcard">
    <div class="sc-row"><span>채널</span><b class="url">${esc(ytCh())}</b><button class="btn sm" data-act="ytset" data-f="ch">변경</button></div>
    <div class="sc-row"><span>키워드</span><b>${esc(ytKw() || '(전체)')}</b><button class="btn sm" data-act="ytset" data-f="kw">변경</button></div>
    <div class="sc-row"><span>연결 현황</span><b>${!on ? '<em>위 영수증 저장을 먼저 연결하기</em>' : c.at ? `재생목록 ${L.length}개 · 경기 ${nS}회 · 영상 ${nV}개` : '<em>아직 안 읽음</em>'}</b><button class="btn sm" data-act="ytsync" ${on && !S.ytBusy ? '' : 'disabled'}>${S.ytBusy ? '찾는 중…' : '지금 찾기'}</button></div>
    ${S.ytErr ? `<p class="note bad">⚠️ ${esc(S.ytErr)}</p>` : c.at ? `<p class="note">마지막 확인 ${fmtDate(new Date(c.at).toISOString().slice(0, 10))} ${new Date(c.at).toTimeString().slice(0, 5)}</p>` : ''}</div>` }
function sheetCard() { if (!S.admin) return ''; const k = sheetKey(); const st = S.sheetPing; const ex = sheetUrl(), vw = sheetView(); const short = u => u ? esc(u.replace(/^https:\/\//, '').replace(/(.{34}).+(.{10})$/, '$1…$2')) : '<em>없음</em>';
  return `<h2>기록 시트 연동${ib(`경기 기록은 구글 시트에, 실시간 데이터는 Firebase에`)}</h2><div class="panel pad sheetcard">
    <div class="sc-row"><span>시트 원본</span><b class="url">${vw ? short(vw) : '<em>주소 없음</em>'}</b><span class="sc-btns">${sheetLink()}<button class="btn sm" data-act="sheeturl" data-f="view">${vw ? '수정' : '입력'}</button></span></div>
    <div class="sc-row"><span>웹 앱 주소</span><b class="url">${short(ex)}${sheetCfg().exec ? '' : ex ? ' <small class="muted">(기본값)</small>' : ''}</b><button class="btn sm" data-act="sheeturl" data-f="exec">수정</button></div>
    ${ex ? `<div class="sc-row"><span>시트 연결</span><b class="${st === true ? 'ok' : st === false ? 'bad' : ''}">${st === true ? `✅ 연결됨${S.sheetName ? ' · ' + esc(S.sheetName) : ''}` : st === false ? '⚠️ 연결 안 됨' : '확인 전'}</b><button class="btn sm" data-act="sheetping">연결 확인</button></div>` : ''}
    <div class="sc-row"><span>이 기기의 연동 키</span><b>${k ? '입력됨 ••••' + esc(k.slice(-4)) : '없음'}</b><button class="btn sm" data-act="sheetkey">${k ? '바꾸기' : '입력하기'}</button></div>
    ${ibm(`시트 주소는 모든 운영진 기기에 함께 적용되고, 연동 키는 기기마다 따로 넣음. 연동 키가 있는 운영진 기기에서 경기 기록(팀 구성·결과·골·출석)이 바뀌면 자동으로 시트에 저장됨.`)}<p class="note">${S.sheetLast ? ` 마지막 저장 ${new Date(S.sheetLast).toTimeString().slice(0, 5)}` : ''}${S.sheetErr ? ` · 오류: ${esc(S.sheetErr)}` : ''}</p>
    <div class="row stack2"><button class="btn primary" data-act="sheetmigrate" ${k && ex ? '' : 'disabled'}>⬆ 지금까지 기록 모두 시트로 옮기기</button><button class="btn" data-act="sheetsum" ${k && ex ? '' : 'disabled'}>선수기록 다시 계산</button></div>
    ${S.sheetMig ? `<p class="note">${esc(S.sheetMig)}</p>` : ''}</div>` }
// 내 정보: 시즌 기록 (출석률 · 골 · 도움 · 팀 우승 · 최근 팀 순위 · 경기별 기록)
function mySeason() { const me = myPid(); if (!me || !S.players[me]) return ''; const P = playerStats().find(r => r.id === me) || { days: 0, g: 0, a: 0, wins: 0 }; const SY = curSeason(); const WR = winRows(SY).rows.find(r => r.id === me), WR3 = rankMode() === 'rate' ? rateRows(SY).rows.find(r => r.id === me) : null; const GR = goalRows(SY).rows.find(r => r.id === me);
  let rate = null, an = 0, at = 0; try { const A = attRows(SY); const r = A.rows.find(x => x.id === me); if (r && A.total) { rate = r.rate; an = r.n; at = A.total } } catch { }
  const G = pastSids().filter(id => myTeamIn(S.sessions[id])).sort().reverse().map(id => { const s = S.sessions[id]; const k = myTeamIn(s); const rk = (standings(id).find(r => r.k === k) || {}).rank; let g = 0, a = 0; sessEvents(s).forEach(e => { if (e.og) return; if (e.scorer === me) g++; if (e.assist === me) a++ }); const tm = team(s, k); return { id, rk, g, a, name: tm.name, color: tm.color } });
  const C = 2 * Math.PI * 48; const pct = rate == null ? null : Math.round(rate * 100);
  const ring = `<svg class="ms-ring" viewBox="0 0 120 120" role="img" aria-label="${pct == null ? '출석 기록 없음' : `출석률 ${pct}%`}"><circle cx="60" cy="60" r="48" fill="none" stroke="var(--line)" stroke-width="14"/>${pct ? `<circle cx="60" cy="60" r="48" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C * rate).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''}<text x="60" y="64" text-anchor="middle">${pct == null ? '-' : pct + '%'}</text><text x="60" y="84" text-anchor="middle" class="s">${at ? `출석 ${an}/${at}` : '출석'}</text></svg>`;
  const num = (v, l, hl) => `<div><b class="${hl ? 'hl' : ''}">${v}</b><small>${l}</small></div>`;
  const form = G.slice(0, 5).reverse();
  return `<div class="panel ms-card">${ring}<div class="ms-nums">${num(GR ? GR.g : 0, '골')}${num(WR ? WR.r1 : 0, '팀 우승', true)}${rankMode() === 'rate' ? num(WR3 ? Math.round(WR3.rate * 100) + '<i>%</i>' : '-', '승률') : num(WR ? WR.pts : '-', '승점')}</div></div>
  ${form.length ? `<button class="panel ms-form ms-formbtn" data-act="myrec" aria-label="내 경기별 기록 전체 보기"><span>최근 ${form.length}경기 팀 순위</span><div>${form.map(x => `<i class="r${x.rk || 0}" title="${fmtDate(x.id)} ${x.rk || '-'}위">${x.rk || '-'}</i>`).join('')}</div><em aria-hidden="true">›</em></button>` : ''}` }
// 내 경기별 기록 전체 (팝업) — MY의 최근 5경기 카드를 누르면
function myRecSheet() { const me = myPid(); if (!me) return ''; const G = pastSids().filter(id => myTeamIn(S.sessions[id])).sort().reverse().map(id => { const s = S.sessions[id]; const k = myTeamIn(s); const rk = (standings(id).find(r => r.k === k) || {}).rank; let g = 0; sessEvents(s).forEach(e => { if (!e.og && e.scorer === me) g++ }); const tm = team(s, k); return { id, rk, g, name: tm.name, color: tm.color } });
  return `<h4>내 경기별 기록 <small class="muted">${G.length}경기</small></h4>${G.length ? `<div class="panel tblwrap ms-tbl rx-pop-l"><table><thead><tr><th class="l">날짜</th><th class="l">팀</th><th>순위</th><th>골</th></tr></thead><tbody>${G.map(x => `<tr><td class="l num">${md(x.id)}</td><td class="l"><span class="teamcell">${bib(x.color)}${esc(x.name)}</span></td><td>${x.rk ? x.rk + '위' : '-'}</td><td><b>${x.g || '-'}</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">아직 뛴 경기가 없음.</p>'}` }
/* 0.6.102 MY: 알림 · 테마 · 소리를 한 줄 칸으로, 누르면 팝업에서 설정 */
function notiState() { const sup = pushSupport(); if (sup !== 'ok') return '안내'; if (notiBlocked()) return '차단됨'; const on = typeof Notification !== 'undefined' && Notification.permission === 'granted' && !!load('pushToken', null) && S.np?.on !== false; return on ? 'ON' : 'OFF' }
function prefTiles() { const T = [];
  if (S.auth && !S.admin) T.push(['noti', '알림', notiState()]);
  T.push(['theme', '테마', (THEMES.find(x => x[0] === curTheme()) || THEMES_ALL.find(x => x[0] === curTheme()) || ['', '-'])[1]]);
  T.push(['sound', '소리', `휘슬 ${S.whistle ? 'ON' : 'OFF'}`]);
  const IC = { noti: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', theme: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', sound: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>' };
  return `<div class="qtiles" style="--n:${T.length}">${T.map(([k, l, v]) => `<button class="qtile" data-act="mypref" data-k="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg><b>${l}</b><small class="${v === 'ON' || /ON$/.test(v) ? 'on' : ''}">${esc(v)}</small></button>`).join('')}</div>` }
function prefSheet(k) {
  if (k === 'noti') return `<h4>알림</h4>${notiCard()}`;
  if (k === 'theme') return `<h4>테마</h4><div class="panel pad e-prefs qp-theme">${themeRow()}</div>${ibm('이 기기에만 적용됨.')}`;
  return `<h4>소리</h4><div class="panel pad e-prefs"><div class="e-pref"><span>휘슬</span>${egToggle('whistle', S.whistle, '휘슬')}</div></div>${ibm('웹에서는 휘슬이 울리려면 경기 화면을 켜 두어야 함.')}` }
function viewSettings() { const TABS = [['me', '내 정보'], ['ops', '운영'], ['sync', '기록 시트'], ['design', '꾸미기'], ['practice', '가상 테스트']]; const cur = TABS.some(x => x[0] === S.setv) ? S.setv : 'me';
  const sx = k => S.admin && k !== cur ? 'hidden' : ''; // 운영모드: 설정을 탭으로 나눠 한 번에 하나씩 보임
  return `${S.admin ? subnav(TABS, cur, 'setv') : ''}<div class="setwrap ${S.admin ? 'tabbed' : ''}"><div class="setsec" ${sx('me')}><h2 class="e-h2row">내 정보${ib(`이름 + 비밀번호 4자리로 로그인함`)}</h2>${loginCard()}${S.auth ? `<h2>내 시즌 기록</h2>${mySeason()}` : ''}
  </div><div class="setsec ss-quick" ${sx('me')}>${prefTiles()}
  </div><div class="setsec" ${sx('sync')}>${sheetCard()}${rcptCard()}${ytCard()}
    </div><div class="setsec" ${sx('ops')}>${S.admin ? `<h2>운영비 정산 규칙</h2><div class="panel pad stl-cfg">${(() => { const cf = stlCfg(); return STL_CFG.map(([k, l, d]) => `<label class="stl-f"><span><b>${l}</b>${ib(d)}</span><span class="stl-m"><input class="inp" inputmode="numeric" data-in="stlcfg" data-k="${k}" value="${(+cf[k] || 0).toLocaleString('ko-KR')}" aria-label="${l}"><em>원</em></span></label>`).join('') + [['bank', '입금 은행', '예: 카카오뱅크'], ['acct', '계좌번호', '예: 3333-01-1234567'], ['holder', '예금주', '예: 박종현']].map(([k, l, ph]) => `<label class="stl-f"><span><b>${l}</b>${k === 'bank' ? ib('정산 공지 이미지와 안내문에 나옴') : ''}</span><input class="inp stl-t" type="text" data-in="stlcfgt" data-k="${k}" value="${esc(cf[k] || '')}" placeholder="${ph}" aria-label="${l}"></label>`).join('') + `<div class="stl-f"><span><b>벌금 쓰임</b><small>보태면 구장 사용료에서 먼저 빼고 나눔</small></span><span class="stl-seg" role="group">${[[true, '운영비에 보태기'], [false, '회비로 적립']].map(([v, t]) => `<button class="${!!cf.penUse === v ? 'on' : ''}" data-act="stlpen" data-v="${v ? 1 : 0}" aria-pressed="${!!cf.penUse === v}">${t}</button>`).join('')}</span></div><p class="note" style="margin-bottom:0">예) ${[13180, 13260].map(x => `${wn(x)} → ${wn(stlRound(x, +cf.unit || 0, +cf.cut || 0))}`).join(' · ')}</p>` })()}</div>` : ''}
  </div><div class="setsec" ${sx('design')}>${S.admin ? (() => { const L = bootBgs(); const VG = 'linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.62))';
    return `<h2>로딩 화면 배경${ib(`최대 5장 · 앱을 열 때마다 무작위로 보임`)}</h2><div class="panel pad"><div class="bggrid">${Array.from({ length: 5 }, (_, i) => { const x = L[i];
      return x ? `<div class="bgslot" style="background-image:${VG},url('${x.img}')"><img src="${EMBLEM_SRC}" alt=""><button class="bgdel" data-act="bootbgdel" data-k="${x.id}" aria-label="${i + 1}번 배경 지우기">✕</button></div>` : `<label class="bgslot empty" style="cursor:pointer">＋<input type="file" accept="image/*" multiple data-in="bootbg" hidden></label>` }).join('')}</div>
    <p class="note" style="margin:8px 0 0">${L.length}/5장${ibm(`사진 속 주인공이 가운데 엠블럼에 가리지 않게 크기와 위치를 자동으로 맞추고, 전체를 어둡게 처리함. 여러 장을 한 번에 골라도 됨.`)}</p></div>` })() : ''}
  </div><div class="setsec" ${sx('ops')}>${S.admin ? `<h2>운영모드 비밀번호</h2><div class="panel pad"><div class="pinrow"><input id="apc-cur" class="inp pin" type="text" inputmode="numeric" maxlength="8" placeholder="현재"><input id="apc-new" class="inp pin" type="text" inputmode="numeric" maxlength="8" placeholder="새 번호"><input id="apc-new2" class="inp pin" type="text" inputmode="numeric" maxlength="8" placeholder="한 번 더"></div><button class="btn block" style="margin-top:8px" data-act="adminpinchange">비밀번호 변경</button>${ibm(`숫자 4~8자리. 바꾸면 모든 운영진이 새 번호로 들어옴.`)}</div>` : ''}
  </div><div class="setsec" ${sx('practice')}>${S.admin ? `<h2>가상 테스트${ib(`서버에 아무것도 만들지 않고 이 화면에서만 해 봄`)}</h2><div class="panel pad">${ibm(`실제 회원 명단으로 원하는 단계의 가상 경기를 이 기기 화면 안에서만 띄움. 누르고 바꾸는 모든 것이 서버에 저장되지 않고, 다른 사람에게도 보이지 않음. 위쪽 "끝내기"나 새로고침하면 사라짐.`)}
    <div class="simgrid vtgrid">${[...Object.entries(SIM).map(([k, [n]]) => [k, n, { apply: '신청 중인 경기, 신청자 12명', captain: '신청 마감, 18명 확정', draft: '주장 3명 입장한 드래프트 방', trade: '팀 구성이 끝난 상태' }[k]]), ['mm', '경기모드', '팀 구성 완료, 경기 진행']].map(([k, n, d]) => `<div class="simcell"><button class="btn ${S.vt?.kind === k ? 'primary' : ''}" data-act="vtstart" data-k="${k}"><b>${n}</b><small>${d}</small></button></div>`).join('')}</div>
    ${(() => { const n = Object.values(S.sessions).filter(x => x.practice && !x.vt).length; return n ? `<button class="btn danger block" style="margin-top:10px" data-act="clrpractice">예전에 만든 연습 데이터 지우기 (${n}개)</button>` : '' })()}</div>` : ''}
  </div><div class="setsec" ${sx('practice')}>${S.admin && isMaster() ? `<h2>숨김 접속 기록${ib('숨김 보기 권한으로 운영모드에 들어온 기록. 마스터만 볼 수 있음')}</h2><div class="panel pad"><button class="btn" data-act="hidlog">기록 보기</button></div>` : ''}${S.admin && isSuper() ? `<h2>샘플 데이터</h2><div class="panel pad">${ibm(`화면 확인용 가상 회원, 지난 경기 2개, 다음 경기 1개를 넣거나 지움. 직접 입력한 데이터는 건드리지 않음.`)}<div class="row stack2"><button class="btn" data-act="addsample">샘플 데이터 넣기</button><button class="btn danger" data-act="clearsample">샘플 데이터 모두 지우기</button></div></div>` : ''}
  </div><div class="setsec" ${sx('me')}><div class="verbox"><div><span>앱 버전</span><b>${APP_VERSION}</b>${ib(`새 기능이 안 보이면 "최신 버전 확인"을 누르기.`)}</div><div class="verbtns">${S.admin ? '<button class="btn sm" data-act="changelog">업데이트 내용</button>' : ''}<button class="btn sm" data-act="appreload">최신 버전 확인</button></div></div></div></div>`;
}
