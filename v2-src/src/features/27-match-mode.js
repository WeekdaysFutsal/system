/* ───────── 경기모드 (match mode) ───────── */
/* 일정 경기는 [시작 1시간 전 ~ 끝 예정 시각 + 1시간] 사이에만 고를 수 있어요 (연습 경기·진행 중인 경기는 예외) */
function mmHasTeams(id) { const s = S.sessions[id]; return s && TK(s).every(k => teamPlayers(s, k).length) }
function mmWindow(s) { const st = new Date(`${s.date}T${s.time || '21:00'}`).getTime(); const T = timing(s); const n = Math.ceil((sessMatches(s.date).length || 9) / nC(s)); const dur = n * (T.h1 + T.gk + T.h2 + 0) * 1000; const ms = sessMatches(s.date); const done = ms.length && ms.every(m => m.status === 'done'); const endA = done ? Math.max(...ms.map(m => m.endedAt || 0)) : 0; const end = endA || st + dur; return { open: st - 3600e3, start: st, end, close: end + 1800e3 } } // 경기모드: 시작 1시간 전 ~ 경기 끝난 뒤 30분
function mmOpenNow() { return Object.keys(S.sessions).some(id => !S.sessions[id].practice && mmHasTeams(id) && mmAvail(id) === 'ok') || liveAny() } // 경기모드 버튼: 시작 1시간 전 ~ 끝나고 30분 뒤
function mmAvail(id) { const s = S.sessions[id]; if (!s) return 'none'; if (s.practice || sessMatches(id).some(m => m.status === 'live')) return 'ok'; const w0 = mmWindow(s), now = nowS(); return now < w0.open ? 'soon' : now > w0.close ? 'past' : 'ok' }
function mmSid() {
  const ids = Object.keys(S.sessions).filter(mmHasTeams).sort(); if (!ids.length) return null;
  const ok = ids.filter(id => mmAvail(id) === 'ok'); if (S.mmPick && ok.includes(S.mmPick)) return S.mmPick;
  return ok.find(id => !S.sessions[id].practice) || ok[0] || null;
}
function pairsOf(s) { return (s.mm?.pairs || []).map(p => Array.isArray(p) ? p : String(p).split('')) }
function mmReady(s) { return !!s.mm?.pairs && sessMatches(s.date).length === NG(s) }
const roundsOf = ms => [...new Set(ms.map(m => m.round || 1))].sort((a, b) => a - b);
const roundTitle = (s, r) => nT(s) === 2 ? `${esc(team(s, 'A').name)} vs ${esc(team(s, 'B').name)} 맞대결` : nT(s) === 4 ? `${r}바퀴` : r + '라운드';
const CTL_STALE = 60000;
function mmCtl(s, ct) { const c = s?.[CK('mmCtl', ct || mmC(s))]; const me = myUid(); if (!c || !c.uid) return { free: true }; return { mine: c.uid === me, stale: nowS() - (c.beat || 0) > CTL_STALE, name: c.name || '회원' } }
// 경기 기록 권한: 일정 경기는 그 경기의 경기 운영자(또는 운영자가 넘겨준 사람)만 기록해요. 운영자를 정하지 않은 경기는 누구나 기록할 수 있어요.
function mmAuthIds(s, ct) { if (!s) return []; const c = ct || mmC(s); const a = s[CK('mmAuth', c)]; if (a && S.players[a]) return [a]; return courtOps(s, c) }
function mmCanRec(s, ct) { if (S.admin || isSuper()) return true; const ids = mmAuthIds(s, ct); if (!ids.length) return true; const me = myPid(); return !!me && ids.includes(me) }
// 이 기기 사람이 이 구장의 지정 기록 담당인지 (운영진이라도 다른 사람에게 넘겼으면 아님) — 자동으로 진행을 맡는 건 지정 담당만
function mmDesig(s, ct) { const ids = mmAuthIds(s, ct); if (!ids.length) return true; const me = myPid(); return !!me && ids.includes(me) }
const mmCanGrab = (s, ct) => S.admin || isSuper() || mmIsOps(s, ct);
async function mmGrab(sid) { const s = S.sessions[sid]; if (!s || !mmCanGrab(s)) return; const c = mmC(s); const cur0 = s[CK('mmCtl', c)]; const prev = cur0 && cur0.uid !== myUid() ? cur0 : null;
  const holder = prev?.name || mmAuthIds(s, c).map(pname).join(', ') || '';
  if (!confirm(`${holder ? holder + ' 님의 ' : ''}기록 권한을 가져올까요?\n상대가 수락하지 않아도 바로 내 기기로 넘어와요.`)) return;
  const me = myPid(); const ok = await w(() => S.store.update(sp(sid), { [CK('mmAuth', c)]: me || null, [CK('mmReq', c)]: null, [CK('mmCtl', c)]: { uid: myUid(), pid: me || null, name: S.me || pname(me) || '운영자', at: nowS(), beat: nowS() } }), '기록 권한을 가져왔어요. 이제 내가 기록해요.');
  if (!ok) return; S.mmBeat = Date.now(); if (S.mmRel) S.mmRel[sid + c] = null;
  if (prev?.pid && prev.pid !== me) { try { await S.store.add(`inbox/${prev.pid}/items`, { kind: 'notice', title: '경기 기록 권한 이동', body: `${S.me || pname(me) || '운영자'} 님이 ${fmtDate(sid)}${nC(s) === 2 ? ' ' + c + '구장' : ''} 경기 기록 권한을 가져갔어요.`, at: nowS(), read: false }) } catch { } } }
function mmIsOps(s, ct) { const me = myPid(); return !!me && courtOps(s, ct || mmC(s)).includes(me) }
function mmReqFor(s, ct) { const r = s?.[CK('mmReq', ct || mmC(s))]; return r && r.pid && !r.denied && S.players[r.pid] ? r : null }
async function mmAskRec(sid) { const s = S.sessions[sid]; const me = myPid(); if (!s || !me) { toast('로그인한 회원만 요청할 수 있어요.'); return }
  const c = mmC(s); const r = { pid: me, name: pname(me), at: nowS(), court: c }; if (await w(() => S.store.update(sp(sid), { [CK('mmReq', c)]: r }), '기록 권한을 요청했어요. 담당자가 수락하면 바로 기록할 수 있어요.')) {
    for (const to of mmAuthIds(s, c)) { try { await S.store.add(`inbox/${to}/items`, { kind: 'notice', title: '경기 기록 권한 요청', body: `${pname(me)} 님이 ${fmtDate(sid)}${nC(s) === 2 ? ' ' + c + '구장' : ''} 경기 기록 권한을 요청했어요. 경기모드에서 수락하거나 거절해 주세요.`, at: nowS(), read: false }) } catch { } } } }
async function mmAnswerRec(sid, ok, ct) { const s = S.sessions[sid]; const c = ct || mmC(s); const r = mmReqFor(s, c); if (!r) return;
  if (!ok) { await w(() => S.store.update(sp(sid), { [CK('mmReq', c)]: { ...r, denied: true } }), '요청을 거절했어요.'); return }
  await w(() => S.store.update(sp(sid), { [CK('mmAuth', c)]: r.pid, [CK('mmReq', c)]: null, [CK('mmCtl', c)]: null }), `${r.name} 님에게 경기 기록 권한을 넘겼어요.`) }
function mmReqBar(s, ct) { const c = ct || mmC(s); const r = mmReqFor(s, c); if (!r || !mmCanRec(s, c) || !myPid() || r.pid === myPid()) return '';
  return `<div class="mm-reqbar"><span>🙋 <b>${esc(r.name)}</b> 님이 ${nC(s) === 2 ? c + '구장 ' : ''}경기 기록 권한을 요청했어요</span><div class="row"><button class="btn sm" data-act="mmrecno" data-id="${s.date}" data-c="${c}">거절</button><button class="btn sm primary" data-act="mmrecok" data-id="${s.date}" data-c="${c}">수락하고 넘기기</button></div></div>` }
function mmReqGlobal() { if (S.tab === 'mm' || !myPid()) return ''; const t = today(); let hc = 1; const hit = Object.values(S.sessions).find(x => x && x.date >= t && [1, 2].slice(0, nC(x)).some(c => { const ok = mmReqFor(x, c) && mmCanRec(x, c) && !S.admin && mmReqFor(x, c).pid !== myPid(); if (ok) hc = c; return ok })); return hit ? `<div class="mm-reqglobal">${mmReqBar(hit, hc)}</div>` : '' }
function mmIsCtl() { const s = S.sessions[S.mmSid]; return !!(s && [1, 2].slice(0, nC(s)).some(c => mmCtl(s, c).mine)) }
async function mmTake(sid, force) { const me = myUid(); let ok = false; const s0 = S.sessions[sid]; if (!mmCanRec(s0)) return false; const K = CK('mmCtl', mmC(s0));
  await w(() => S.store.txn(sp(sid), d => { if (!d) return null; const c = d[K]; if (c && c.uid && c.uid !== me && nowS() - (c.beat || 0) <= CTL_STALE && !force) return null; d[K] = { uid: me, pid: myPid() || null, name: S.me || '회원', at: nowS(), beat: nowS() }; ok = true; return d }));
  if (ok) S.mmBeat = Date.now(); return ok }
async function mmRelease(sid) { const me = myUid(); const K = CK('mmCtl', mmC(S.sessions[sid])); await w(() => S.store.txn(sp(sid), d => { if (!d || d[K]?.uid !== me) return null; d[K] = null; return d }), '진행을 내려놓았어요. 다른 사람이 진행할 수 있어요.') }
function mmCtlBar(s) { const c = mmCtl(s); const rq = mmReqBar(s);
  if (!mmCanRec(s)) { const who = mmAuthIds(s).map(pname).join(', '); const r = s.mmReq; const mineReq = r && r.pid === myPid();
    return `<div class="mm-cbar view"><span><b>👀 보기 전용 · 기록 담당 ${esc(who)}</b><small>${c.free ? '아직 기록을 시작하지 않았어요' : esc(c.name) + ' 님 기기에서 진행 중'} · ${mmIsOps(s) ? '경기 운영자는 수락 없이 바로 가져올 수 있어요' : mineReq ? (r.denied ? '요청이 거절됐어요' : '권한 요청을 보냈어요. 수락을 기다리는 중') : '기록하려면 담당자에게 권한을 요청하세요'}</small></span>${mmIsOps(s) ? `<button class="btn sm primary" data-act="mmgrab">기록 가져오기</button>` : myPid() ? `<button class="btn sm ${mineReq && !r.denied ? '' : 'primary'}" data-act="mmrecask" ${mineReq && !r.denied ? 'disabled' : ''}>${mineReq && !r.denied ? '요청 보냄' : mineReq ? '다시 요청' : '🙋 기록 권한 요청'}</button>` : ''}</div>` }
  if (rq) return rq + mmCtlBar0(s, c) ; return mmCtlBar0(s, c) }
function mmCtlBar0(s, c) {
  if (c.mine) return `<div class="mm-cbar me"><span><b>🎛 내가 경기를 진행 중</b><small>다른 회원은 보기만 할 수 있어요</small></span><button class="btn sm" data-act="mmrelease">진행 넘기기</button></div>`;
  if (c.free) return `<div class="mm-cbar free"><span><b>👀 보기 전용</b><small>아직 진행하는 사람이 없어요</small></span><button class="btn sm primary cta" data-act="${mmDesig(s) ? 'mmtake' : 'mmgrab'}">내가 진행하기</button></div>`;
  if (c.stale) return `<div class="mm-cbar warn"><span><b>⚠️ ${esc(c.name)} 님과 연결이 끊긴 것 같아요</b><small>1분 넘게 응답이 없어요</small></span><button class="btn sm primary cta" data-act="mmtake">진행 가져오기</button></div>`;
  return `<div class="mm-cbar view"><span><b>👀 ${esc(c.name)} 님이 진행 중</b><small>보기 전용 · 점수와 시간은 실시간으로 바뀌어요</small></span>${mmCanGrab(s) ? '<button class="btn sm primary" data-act="mmgrab">기록 가져오기</button>' : ''}</div>` }
function courtTabs(s) { if (nC(s) !== 2) return ''; const c0 = mmC(s);
  return `<div class="mm-courts">${[1, 2].map(c => { const ms = courtMs(s, c); const lv = ms.find(m => m.status === 'live'); const dn = ms.filter(m => m.status === 'done').length; const op = courtOps(s, c).map(pname).join(', ');
    return `<button class="${c === c0 ? 'on' : ''}" data-act="mmcourt" data-v="${c}"><b>${c}구장${lv ? ' <span class="dot"></span>' : ''}</b><small>${esc(courtShort(s, c))}</small><small>운영자 ${esc(op || '미지정')} · ${dn}/${ms.length}경기</small></button>` }).join('')}</div>` }
function viewMatchMode() {
  return viewMatchModeSched('');
}
function viewMatchModeSched(sw) {
  const all = Object.keys(S.sessions).filter(mmHasTeams).sort(); const sid = mmSid();
  const optLabel = id => { const a = mmAvail(id); const x = S.sessions[id]; return `${fmtDate(id)} ${esc(x.time || '')}${x.practice ? ' · 연습' : ''}${a === 'soon' ? ' · 1시간 전부터' : a === 'past' ? ' · 종료' : ''}` };
  const picker = cur => all.length ? `<select class="inp mm-pick" data-in="mmpick" aria-label="경기 일정 선택">${cur ? '' : '<option value="" selected>경기 일정 선택</option>'}${all.slice().reverse().map(id => `<option value="${id}" ${id === cur ? 'selected' : ''} ${mmAvail(id) === 'ok' ? '' : 'disabled'}>${optLabel(id)}</option>`).join('')}</select>` : '';
  if (!sid) { const next = all.find(id => mmAvail(id) === 'soon'); const nw = next && mmWindow(S.sessions[next]);
    return `<div class="mm">${sw}${all.some(id => mmAvail(id) === 'ok') ? `<div class="mm-hd"><div><b>⚽ 경기모드</b><small>일정 경기</small></div>${picker(null)}</div>` : ''}<div class="mm-empty">⚽<b>${all.length ? '지금 고를 수 있는 경기가 없어요' : '일정 경기 없음'}</b><p>${next ? `다음 경기 <b>${fmtDate(next)} ${esc(S.sessions[next].time || '')}</b>는<br><b>${p2(new Date(nw.open).getHours())}:${p2(new Date(nw.open).getMinutes())}</b>부터(시작 1시간 전) 고를 수 있어요.` : all.length ? '지난 경기는 끝나고 1시간이 지나면 고를 수 없어요.' : '팀 구성이 끝난 경기가 아직 없어요.'}<br>바로 해야 하면 직접 설정으로 시작하세요.</p><button class="btn primary" style="margin-top:14px" data-act="mmmode" data-v="1">✏️ 직접 설정으로 시작</button></div></div>` }
  S.mmSid = sid; const s = S.sessions[sid]; const ids = all;
  const head = sw + `<div class="mm-hd"><div><b>⚽ 경기모드${s.practice ? ' <span class="prac">연습</span>' : ''}</b><small>${esc(venueTxt(s) || '')}</small></div>${picker(sid)}</div>`;
  const ctl = mmCtl(s).mine; const cb = courtTabs(s) + mmCtlBar(s);
  { const kk = sid + mmC(s); const was = (S.mmWas ??= {})[kk]; S.mmWas[kk] = ctl; const c1 = mmCtl(s); if (was && !ctl && !c1.free && S.tab === 'mm') toast(`${c1.name} 님이 기록 권한을 가져갔어요. 이제 보기 전용이에요.`) }
  // 지정 기록 담당이면 비어 있는 진행을 자동으로 맡아요 (내가 직접 '진행 넘기기'한 뒤에는 권한이 바뀔 때까지 자동으로 다시 맡지 않아요)
  { const kk = sid + mmC(s), av = s[CK('mmAuth', mmC(s))] || 'ops'; if (!ctl && S.tab === 'mm' && mmCtl(s).free && mmDesig(s) && (S.mmRel ??= {})[kk] !== av) { const ago = Date.now() - ((S.mmTryAt ??= {})[kk] || 0); if (ago > 2000) { S.mmTryAt[kk] = Date.now(); setTimeout(() => mmTake(sid), 50) } else setTimeout(renderSoon, 2100 - ago) } }
  let stage = S.mmStage || (!mmReady(s) ? 'pair' : !s.mm?.timed ? 'time' : 'play'); if (!ctl && stage !== 'play') stage = mmReady(s) ? 'play' : 'wait';
  if (stage === 'wait') return `<div class="mm">${head}${cb}<div class="mm-card"><h3>대진 준비 중${ib(`진행자가 대진과 경기 시간을 정하면 여기에 경기 화면이 나와요.`)}</h3></div></div>`;
  if (stage === 'pair') return `<div class="mm">${head}${cb}${mmPairView(s)}</div>`;
  if (stage === 'time') return `<div class="mm">${head}${cb}${mmTimeView(s)}</div>`;
  if (stage === 'setup') return `<div class="mm">${head}${cb}${mmSetupView(s)}</div>`;
  return `<div class="mm${ctl ? '' : ' ro'}">${head}${cb}${mmPlayView(s, ctl)}${S.fs ? fsSched(s, ctl) : ''}</div>`;
}
function teamBtn(s, k, act, sel, dis) { const t = team(s, k); return `<button class="mm-tb ${sel ? 'on' : ''}" style="--tc:${t.color};--ti:${inkOn(t.color)}" data-act="${act}" data-k="${k}" ${dis ? 'disabled' : ''}>${esc(t.name)}</button>` }
// 2팀 맞대결: 같은 두 팀이 N경기를 해요(기본 6경기, 경기마다 좌우를 번갈아). 경기 수와 좌우를 정해요.
// 2팀·4팀 대진: 2팀은 같은 두 팀이 N경기(경기마다 좌우 교대), 4팀은 풀리그 1바퀴 6경기 × 바퀴 수 (바퀴마다 좌우 교대)
function genGames(s, o = {}) { const sw = o.swap || {}; const out = [];
  if (nT(s) === 2) { const G = o.n ?? NG(s); for (let n = 1; n <= G; n++) { const flip = (n % 2 === 0) !== !!sw[n]; out.push({ n, round: 1, slot: n, home: flip ? 'B' : 'A', away: flip ? 'A' : 'B' }) } }
  else if (nT(s) === 4) { const Rn = o.r ?? R4(s); for (let r = 0; r < Rn; r++) RR4.forEach(([a, b], j) => { const n = r * 6 + j + 1; const flip = (r % 2 === 1) !== !!sw[n]; out.push({ n, round: r + 1, slot: j + 1, court: j % 2 + 1, home: flip ? b : a, away: flip ? a : b }) }) }
  return out }
function mmNPairView(s) { const four = nT(s) === 4; const d = S.mmDraft || (S.mmDraft = { n: nT(s) === 2 ? NG(s) : null, r: four ? R4(s) : null, swap: { ...(s.mm?.swap || {}) } }); if (!four && d.n == null) d.n = NG(s); if (four && d.r == null) d.r = R4(s); if (!d.swap) d.swap = {};
  const games = genGames(s, { n: d.n, r: d.r, swap: d.swap }); const cnt = four ? d.r : d.n;
  return `<div class="mm-card"><h3>① ${four ? '4팀 풀리그 바퀴 수' : '2팀 맞대결 경기 수'}${ib(`${four ? '네 팀이 서로 한 번씩 붙으면 1바퀴(6경기)예요. 한 팀이 연달아 뛰지 않는 순서로 짜고, 바퀴마다 좌우를 바꿔요.' : `${esc(team(s, 'A').name)}와 ${esc(team(s, 'B').name)}가 정한 경기 수만큼 맞붙어요. 경기마다 좌우를 번갈아 바꿔요.`}`)}</h3>
    <div class="mm-row mm-gn"><span class="mm-lab">${four ? '바퀴 수' : '경기 수'}</span><div class="stepper"><button class="btn sm" data-act="mmgn" data-d="-1" ${cnt <= 1 ? 'disabled' : ''} aria-label="줄이기">−</button><b>${four ? `${cnt}바퀴 · ${cnt * 6}경기` : `${cnt}경기`}</b><button class="btn sm" data-act="mmgn" data-d="1" ${cnt >= (four ? 3 : 15) ? 'disabled' : ''} aria-label="늘리기">＋</button></div></div></div>
  <div class="mm-card"><h3>전체 대진${ib(`⇄ 로 좌우 위치를 바꿀 수 있어요`)}</h3><div class="mm-games">${games.map(g => { const A = team(s, g.home), B = team(s, g.away); return `<div class="mm-g"><em>${g.n}경기</em><span>${bib(A.color)}${esc(A.name)}</span><button class="btn sm" data-act="mmsw" data-n="${g.n}" aria-label="좌우 바꾸기">⇄</button><span>${esc(B.name)}${bib(B.color)}</span></div>` }).join('')}</div>
    <button class="btn primary block cta" data-act="mmpairsave" style="margin-top:10px">이 대진으로 정하기</button></div>` }
function mmPairView(s) { if (nT(s) !== 3) { S.mmPairs = [['A', 'B']]; return mmNPairView(s) }
  // 1경기 대진만 먼저 골라요. 2경기부터는 앞 경기가 끝난 뒤 경기 화면에서 하나씩 골라요(진행 중에도 바꿀 수 있어요).
  const pp = pairsOf(s); const d = S.mmDraft || (S.mmDraft = { p1: [...(pp[0] || [])], p2: [], swap: { ...(s.mm?.swap || {}) } }); if (d.n == null) d.n = NG(s); const started = sessMatches(s.date).some(m => m.status !== 'pending');
  const p1 = d.p1; const ok1 = p1.length === 2; const third = ok1 ? K3.find(k => !p1.includes(k)) : null;
  const pairs = ok1 ? [p1, [p1[1], third], [third, p1[0]]] : null; if (pairs) S.mmPairs = pairs;
  return `<div class="mm-card"><h3>경기 수${ib('세 팀이 돌아가며 붙어요. 1·2경기 대진을 고르면 3경기는 남은 두 팀, 4경기부터는 1·2·3경기 순서를 되풀이해요.')}</h3><div class="mm-row mm-gn"><span class="mm-lab">경기 수</span><div class="stepper"><button class="btn sm" data-act="mmgn" data-d="-1" ${d.n <= 3 ? 'disabled' : ''} aria-label="줄이기">−</button><b>${d.n}경기</b><button class="btn sm" data-act="mmgn" data-d="1" ${d.n >= 15 ? 'disabled' : ''} aria-label="늘리기">＋</button></div></div></div>
  ${started ? `<div class="mm-card"><button class="btn primary block mm-go cta" data-act="mmcntsave">${d.n}경기로 정하기</button><p class="mm-sum">이미 진행한 경기는 그대로 두고, 아직 안 한 경기만 늘리거나 줄여요.</p></div>` : `<div class="mm-card"><h3>① 1경기 대진 정하기${ib('1경기에 뛸 두 팀만 고르면 돼요. 2경기부터는 앞 경기가 끝나면 경기 화면에서 그때그때 골라요. 경기 중에도 대진을 바꿀 수 있어요.')}</h3>
    <div class="mm-row"><span class="mm-lab">1경기</span><div class="mm-tbs">${K3.map(k => teamBtn(s, k, 'mmpk', p1.includes(k), false)).join('').replace(/data-act="mmpk"/g, 'data-act="mmpk" data-w="1"')}</div><small>${ok1 ? `${esc(team(s, p1[0]).name)} vs ${esc(team(s, p1[1]).name)}` : '두 팀을 고르세요'}</small></div>
    ${ok1 ? `<p class="mm-sum">쉬는 팀: <b>${esc(team(s, third).name)}</b> · 2경기 대진은 1경기가 끝나면 골라요</p><button class="btn primary block mm-go cta" data-act="mmpairsave">1경기 대진 확정</button>` : ''}</div>`}`;
}
/* 오늘 경기 설정: 경기 수 · 전반/후반 시간 · 하프타임(GK 교체) — 기본 3파전 9경기 · 전후반 6분 · 하프타임 3초 */
function mmSetupView(s, inSheet) { const T = timing(s); const four = nT(s) === 4; const ms = sessMatches(s.date); const played = ms.filter(m => m.status !== 'pending').length;
  const f = S.mmSet || (S.mmSet = { n: four ? R4(s) : NG(s), h1: T.h1 / 60, h2: T.h2 / 60, gk: T.gk });
  const lo = four ? 1 : Math.max(nT(s) === 3 ? 3 : 1, played), hi = four ? 3 : 15;
  const st = (k, lab, unit, step, mn, mx, show) => `<div class="mm-st"><span>${lab}</span><div class="stp"><button data-act="mmsetadj" data-k="${k}" data-d="-${step}" data-min="${mn}" data-max="${mx}" ${f[k] <= mn ? 'disabled' : ''} aria-label="${lab} 줄이기">−</button><b>${show || f[k]}<small>${unit}</small></b><button data-act="mmsetadj" data-k="${k}" data-d="${step}" data-min="${mn}" data-max="${mx}" ${f[k] >= mx ? 'disabled' : ''} aria-label="${lab} 늘리기">+</button></div></div>`;
  const per = f.h1 * 60 + f.gk + f.h2 * 60, games = four ? f.n * 6 : f.n;
  return `<div class="mm-card"><h3>⚙️ 오늘 경기 설정${ib(`${nT(s)}팀 경기예요. 그날 사정에 맞게 경기 수와 시간을 바꾸고 시작해요.${played ? ` 이미 ${played}경기를 했으면 그보다 줄일 수는 없어요.` : ''}`)}</h3>
    ${four ? st('n', '바퀴 수', `바퀴 · ${f.n * 6}경기`, 1, 1, 3) : st('n', '경기 수', '경기', 1, lo, hi)}
    ${st('h1', '전반', '분', 0.5, 1, 45)}${st('gk', '하프타임', '초', 1, 0, 600)}${st('h2', '후반', '분', 0.5, 1, 45)}
    <p class="mm-sum">한 경기 ${Math.floor(per / 60)}분 ${Math.round(per % 60)}초 · 모두 ${games}경기 약 ${Math.round(per * games / 60)}분</p>
    <button class="btn block mm-dflt" data-act="mmsetdef">기본값으로 (${nT(s) === 3 ? '9경기 · ' : ''}전후반 6분 · 하프타임 3초)</button>
    <button class="btn primary block mm-go cta" data-act="mmsetsave">이대로 정하기</button>${inSheet ? '' : '<button class="btn block mm-back" data-act="mmstage" data-v="">← 경기 화면</button>'}</div>` }
async function mmSetupSave() { const s = S.sessions[S.mmSid]; const f = S.mmSet; if (!s || !f) return; const four = nT(s) === 4, t3 = nT(s) === 3; const ms = sessMatches(s.date); const by = {}; ms.forEach(m => by[m.n] = m);
  const N = four ? f.n * 6 : f.n; const gen = !t3 ? genGames(s, four ? { r: f.n, swap: s.mm?.swap || {} } : { n: N, swap: s.mm?.swap || {} }) : null;
  const ok = await w(async () => {
    for (let n = 1; n <= N; n++) { const ex = by[n]; if (ex && ex.status !== 'pending') continue; let g;
      if (t3) { if (ex) continue; const src = by[(n - 1) % 3 + 1] || {}; g = { n, round: Math.ceil(n / 3), slot: (n - 1) % 3 + 1, court: 1, ...(src.home ? { home: src.home, away: src.away } : {}) } } else g = gen[n - 1];
      if (ex && ex.home === g.home && ex.away === g.away) continue;
      const { id: _i, ...rest } = ex || {}; await S.store.set(mp(`${s.date}_${n}`), { ...JSON.parse(JSON.stringify(rest)), session: s.date, n, round: g.round, slot: g.slot, court: g.court || 1, ...(g.home ? { home: g.home, away: g.away } : {}), status: 'pending', timer: ex?.timer || { running: false, acc: 0, startedAt: 0 }, endedAt: 0 }) }
    for (const m of ms) if (m.n > N && m.status === 'pending') await S.store.del(mp(m.id));
    await S.store.update(sp(s.date), { timingV: 2, timing: { ...timing(s), h1: Math.round(f.h1 * 60), gk: +f.gk, h2: Math.round(f.h2 * 60) }, 'mm.timed': true, ...(four ? { rounds4: f.n } : t3 ? { games3: N } : { games2: N }) }) }, `${N}경기 · 전후반 ${f.h1}/${f.h2}분 · 하프타임 ${f.gk}초로 정했어요.`);
  if (ok) { S.mmSet = null; S.mmStage = null; if (S.sheet?.type === 'mmsetup') S.sheet = null; render(); if (!S.admin || S.tab === 'mm') window.scrollTo(0, 0) } }
function mmTimeView(s) {
  const T = timing(s); const f = S.mmT || (S.mmT = { h1: Math.round(T.h1 / 60 * 10) / 10, gk: T.gk, h2: Math.round(T.h2 / 60 * 10) / 10 });
  const st = (k, lab, unit, step) => `<div class="mm-st"><span>${lab}</span><div class="stp"><button data-act="mmtadj" data-k="${k}" data-d="-${step}" aria-label="${lab} 줄이기">−</button><b>${f[k]}<small>${unit}</small></b><button data-act="mmtadj" data-k="${k}" data-d="${step}" aria-label="${lab} 늘리기">+</button></div></div>`;
  return `<div class="mm-card"><h3>② 경기 시간 설정${ib(`한 경기는 전반 → GK 교체 → 후반으로 진행돼요. 시작, 전반 종료, 후반 시작, 경기 종료 때 휘슬이 울려요.`)}</h3>
    ${st('h1', '전반', '분', 0.5)}${st('gk', 'GK 교체', '초', 1)}${st('h2', '후반', '분', 0.5)}
    <p class="mm-sum">한 경기 ${Math.floor((f.h1 * 60 + f.gk + f.h2 * 60) / 60)}분 ${Math.round((f.h1 * 60 + f.gk + f.h2 * 60) % 60)}초</p>
    <button class="btn primary block mm-go cta" data-act="mmtimesave">설정 완료</button><button class="btn block mm-back" data-act="mmstage" data-v="pair">← 이전 화면</button>${mmReady(s) ? '<button class="btn danger block mm-reset" data-act="mmreset">⟲ 경기 셋팅 초기화</button>' : ''}</div>`;
}
/* ── 경기모드 전체화면 점수판 (가로 화면 지원) ── */
/* 시계 글자 크기를 화면 남는 공간에 꽉 차게 자동 맞춤 (글꼴·화면 방향과 상관없이) */
function fsScale() { const el = document.querySelector('.mmfs'); if (!el) return; const W = innerWidth, H = innerHeight; const land = W >= H; const rw = land ? 844 : 390, rh = land ? 390 : 844; // 스마트폰 화면 기준 크기
  const k = Math.max(1, Math.min(W / rw, H / rh)); const vw = W / k, vh = H / k;
  Object.assign(el.style, { inset: 'auto', top: '0', left: '0', width: vw + 'px', height: vh + 'px', transform: k > 1 ? `scale(${k})` : '', transformOrigin: '0 0' }); el.style.setProperty('--fvw', vw / 100 + 'px'); el.style.setProperty('--fvh', vh / 100 + 'px') }
function fsFit() { fsScale(); const box = document.querySelector('.fs-cl'), el = box?.querySelector('.fs-clock'); if (!box || !el) return; const bw = box.clientWidth, bh = box.clientHeight; if (!bw || !bh) return;
  el.style.fontSize = '100px'; const w = el.scrollWidth || 1, h = el.offsetHeight || 1; const k = Math.min(bw * 0.96 / w, bh * 0.94 / h); /* 글자가 넘쳐 위쪽 버튼과 겹치지 않게 상자 안에만 맞춰요 */ el.style.fontSize = Math.max(40, Math.floor(100 * k)) + 'px' }
addEventListener('resize', () => requestAnimationFrame(fsFit)); addEventListener('orientationchange', () => setTimeout(fsFit, 250)); document.fonts?.ready?.then(() => fsFit());
async function fsEnter() { S.fs = true; if (S.whistle) { try { const c = audio(); if (c && c.state !== 'running') c.resume().then(() => render()).catch(() => { }) } catch { } } render(); try { const el = document.documentElement; if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' }) } catch { } try { await screen.orientation?.lock?.('landscape') } catch { } }
async function fsExit() { S.fs = false; try { screen.orientation?.unlock?.() } catch { } try { if (document.fullscreenElement) await document.exitFullscreen() } catch { } render() }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && S.fs) { S.fs = false; try { screen.orientation?.unlock?.() } catch { } render() } });
// 전체화면: 이 기기 휘슬 상태 (휘슬 켜짐 + 소리 재생 가능 상태여야 실제로 울려요)
function fsWhOn() { if (!S.whistle) return false; if (CAP()?.LocalNotifications) return true; return !!(AC && AC.state === 'running') }
function fsWhBtn() { const on = fsWhOn(); return `<button class="fs-flip fs-wh ${on ? 'on' : 'off'}" data-act="fswh" aria-pressed="${on}" title="이 기기에서 휘슬 소리">${on ? '🔊<span class="fs-lt"> 휘슬 켜짐</span>' : '🔇<span class="fs-lt"> 휘슬 꺼짐 ·</span> 켜기'}</button>` }
function fsBoard({ H, A, hs, as, clockAttr, phaseAttr, time, label, phase, ctl, goals, goal, ungoal, ctlBtns, title }) {
  const side = (T, sc, k) => `<div class="fs-team fs-${k}" style="--tc:${T.color};--ti:${inkOn(T.color)}"><div class="fs-tx"><b class="fs-nm">${esc(T.name)}</b><em class="fs-sc">${sc}</em></div>${goals ? `<div class="fs-gb"><button class="fs-g" ${goal(k)}>+ 골</button><button class="fs-ug" ${ungoal(k)} ${sc ? '' : 'disabled'} aria-label="${esc(T.name)} 골 취소">−</button></div>` : ''}</div>`;
  return `<div class="mmfs" role="dialog" aria-label="전체화면 점수판"><div class="fs-top"><span class="fs-tt">${title}</span><span class="fs-ph" ${phaseAttr}>${label}</span>${fsWhBtn()}<button class="fs-flip ${S.fsFlip ? 'on' : ''}" data-act="fsflip" aria-pressed="${!!S.fsFlip}" title="이 기기 화면에서만 두 팀 자리를 바꿔요">⇄<span class="fs-lt"> ${S.fsFlip ? '좌우 바뀜' : '좌우 바꾸기'}</span></button><button class="fs-x" data-act="fsoff" aria-label="전체화면 닫기">✕</button></div>
    <div class="fs-main${S.fsFlip ? ' flip' : ''}"><div class="fs-cl"><div class="fs-clock mm-clock ${phase}" ${clockAttr}>${time}</div></div>${side(H, hs, 'h')}<div class="fs-mid">${ctl && ctlBtns ? `<div class="fs-ctl">${ctlBtns}</div>` : ''}</div>${side(A, as, 'a')}</div></div>` }
function fsSched(s, ctl) { const ms = sessMatches(s.date); const curM = ms.find(x => x.status === 'live') || ms.find(x => x.status === 'pending') || ms[ms.length - 1]; if (!curM) return ''; const m = (ctl && S.mmSel && ms.find(x => x.id === S.mmSel)) || curM;
  const H = team(s, m.home), A = team(s, m.away); const [hs, as] = score(m); const ci = clockInfo(m); const run = !!m.timer?.running; const key = k => k === 'h' ? m.home : m.away;
  const ctlBtns = m.status === 'pending' ? `<button class="fs-b go" data-act="mmstart" data-id="${m.id}">▶ 시작</button>` : m.status === 'live' ? `${run ? `<button class="fs-b" data-act="mmpause" data-id="${m.id}">일시정지</button>` : `<button class="fs-b go" data-act="mmresume" data-id="${m.id}">▶ 재개</button>`}<button class="fs-b" data-act="mmend" data-id="${m.id}">종료</button>` : '';
  return fsBoard({ H, A, hs, as, clockAttr: `data-bigclock="${m.id}"`, phaseAttr: `data-phase="${m.id}"`, time: ci.time, label: ci.label, phase: ci.phase, ctl, goals: ctl && (m.status === 'live' || (m.status === 'done' && S.mmSel === m.id)), goal: k => `data-act="mmgoal" data-id="${m.id}" data-k="${key(k)}"`, ungoal: k => `data-act="mmungoal" data-id="${m.id}" data-k="${key(k)}"`, ctlBtns, title: `${m.round}라운드 · ${m.n}경기 / 9` }) }
/* 경기모드: 게임별 양팀 선수 목록 → 이름을 눌러 득점(자책골 포함), 아래 득점자 버튼을 눌러 취소, 시작 전 팀(색) 바꾸기 */
function mmRoster(s, m, ctl, canGoal) { const evs = Object.entries(S.events).filter(([, e]) => e.match === m.id).sort((a, b) => (a[1].sec || 0) - (b[1].sec || 0) || (a[1].at || 0) - (b[1].at || 0));
  const og = (S.mmOg || {})[m.id]; const pend = m.status === 'pending';
  const side = (k, pos) => { const t = team(s, k); const other = k === m.home ? m.away : m.home; const ogMode = og === k; const ps = teamPlayers(s, k); const cap = captainOf(s, k);
    const goals = id => evs.filter(([, e]) => e.scorer === id && !e.og).length;
    const pick = ctl && pend && nT(s) <= 2 ? `<div class="mr-pick" role="group" aria-label="${pos === 'h' ? '왼쪽' : '오른쪽'} 팀 색 고르기">${TK(s).map(x => { const T = team(s, x); return `<button class="mr-sw ${x === k ? 'on' : ''}" style="--tc:${T.color};--ti:${inkOn(T.color)}" data-act="mmteam" data-id="${m.id}" data-side="${pos}" data-k="${x}" aria-pressed="${x === k}" aria-label="${esc(T.name)}">${esc(T.name)}</button>` }).join('')}</div>` : '';
    return `<div class="mr-col ${ogMode ? 'og' : ''}" style="--tc:${t.color};--ti:${inkOn(t.color)}">${pick}<div class="mr-hd"><b>${esc(t.name)}</b><span>${ps.length}명</span></div>
      ${ogMode ? `<p class="mr-ogt">자책골을 넣은 선수를 누르세요 · ${esc(team(s, other).name)} 득점</p>` : ''}
      <div class="mr-ps">${ps.map(id => { const g = goals(id); return `<button class="mr-p" ${canGoal ? `data-act="mmpg" data-id="${m.id}" data-k="${k}" data-p="${id}"` : 'disabled'}>${id === cap ? '<i class="cb">C</i>' : ''}<span>${esc(pname(id))}</span>${g ? `<em class="mr-g">${'⚽'.repeat(Math.min(g, 3))}${g > 3 ? g : ''}</em>` : ''}</button>` }).join('')}</div>
      ${canGoal ? `<div class="mr-ft"><button class="mr-og ${ogMode ? 'on' : ''}" data-act="mmog" data-id="${m.id}" data-k="${k}">${ogMode ? '자책골 취소' : '자책골'}</button><button class="mr-ng" data-act="mmgoal" data-id="${m.id}" data-k="${k}">미지정 골</button></div>` : ''}</div>` };
  const chip = ([id, e]) => { const T = team(s, e.team); const who = e.scorer ? pname(e.scorer) : '선수 미지정'; const min = e.sec != null ? `${Math.floor(e.sec / 60) + 1}'` : '';
    return `<button class="mr-chip ${e.og ? 'og' : ''}" style="--tc:${T.color};--ti:${inkOn(T.color)}" ${ctl ? `data-act="mmdelg" data-e="${id}"` : 'disabled'} aria-label="${esc(who)} 골 ${ctl ? '취소' : ''}"><i></i>${min ? `<em>${min}</em>` : ''}<b>${esc(who)}</b>${e.og ? '<small>자책</small>' : ''}${ctl ? '<span class="x" aria-hidden="true">✕</span>' : ''}</button>` };
  void chip; const A = ctl && S.mmAst && S.mmAst.m === m.id && S.events[S.mmAst.eid] && !S.events[S.mmAst.eid].assist ? S.mmAst : null;
  const ast = A ? `<div class="mm-ast"><b><em>${esc(pname(A.p))}</em> 골! 도움은?</b><div>${teamPlayers(s, A.k).filter(p => p !== A.p).map(p => `<button class="btn sm" data-act="mmast" data-p="${p}">${esc(pname(p))}</button>`).join('')}<button class="btn sm primary" data-act="mmast">도움 없음</button></div></div>` : '';
  const log = evs.slice().reverse();
  return `${ast}<div class="mm-roster">${side(m.home, 'h')}${side(m.away, 'a')}</div>
    <div class="mm-scorers"><div class="ms-hd"><b>골 기록</b><small>${evs.length}골</small></div>${evs.length ? `<table class="mm-log"><thead><tr><th class="l">시간</th><th>팀</th><th class="l">골</th>${ctl ? '<th><span class="sr">취소</span></th>' : ''}</tr></thead><tbody>${log.map(([id, e]) => { const T = team(s, e.team); return `<tr><td class="l num">${e.sec != null ? `${Math.floor(e.sec / 60)}:${p2(e.sec % 60)}` : '-'}</td><td>${bib(T.color)}</td><td class="l"><b>${e.scorer ? esc(pname(e.scorer)) : '미지정'}</b>${e.og ? ' <small>자책</small>' : ''}</td>${ctl ? `<td><button class="mm-x" data-act="mmdelg" data-e="${id}" aria-label="이 골 취소">✕</button></td>` : ''}</tr>` }).join('')}</tbody></table>` : '<p class="ms-empty">아직 골이 없어요</p>'}</div>` }
async function mmSetTeams(m, nh, na) { const s = S.sessions[m.session]; const ms = sessMatches(s.date); const key = (a, b) => [a, b].sort().join('');
  if (nh === na) return; const oldK = key(m.home, m.away), newK = key(nh, na); const same = (x) => x.home === m.home; // 원래 방향과 같은지
  const upd = {}; const rounds = m.round === 1 ? [1, 2, 3] : [m.round];
  for (const r of rounds) { const g = ms.find(x => x.round === r && x.slot === m.slot); if (!g || g.status !== 'pending') continue;
    if (r === m.round) upd[g.id] = { home: nh, away: na }; else if (key(g.home, g.away) === oldK) upd[g.id] = same(g) ? { home: nh, away: na } : { home: na, away: nh }; else continue;
    if (oldK !== newK) { const o = ms.find(x => x.round === r && x.id !== g.id && key(x.home, x.away) === newK); if (o && o.status === 'pending') upd[o.id] = { home: g.home, away: g.away } } }
  const ok = await w(async () => { for (const [id, v] of Object.entries(upd)) await S.store.update(mp(id), v);
    const r1 = ms.filter(x => x.round === 1).sort((a, b) => a.slot - b.slot).map(x => upd[x.id] || { home: x.home, away: x.away }); if (r1.length === 3) await S.store.update(sp(s.date), { 'mm.pairs': r1.map(p => p.home + p.away) }) });
  if (ok) toast(m.round === 1 && nT(s) === 3 ? '팀을 바꿨어요. 2·3라운드 같은 순서 경기도 함께 바뀌어요.' : '팀을 바꿨어요.') }
// 경기 화면의 대진 고르기: 시작 전 경기는 바로 바꾸고, 진행 중인 경기는 확인 후 바꿔요(빠진 팀의 골은 새 팀으로 옮겨져요)
function mmPairPick(s, m) { const ks = TK(s); const combos = []; for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) combos.push([ks[i], ks[j]]);
  const cur0 = [m.home, m.away].sort().join(''); const prev = sessMatches(s.date).filter(x => x.n < m.n && x.status === 'done').sort((x, y) => y.n - x.n)[0];
  const rest = nT(s) === 3 ? ks.find(k => k !== m.home && k !== m.away) : null;
  return `<div class="mm-pp ${m.status === 'live' ? 'live' : ''}"><div class="mm-pp-h"><b>⇅ ${m.status === 'pending' ? `${m.n}경기 대진 선택` : `${m.n}경기 대진 변경`}</b><small>${m.status === 'pending' ? (prev ? `${prev.n}경기 끝 · 이번 경기에 뛸 두 팀을 골라요` : '이번 경기에 뛸 두 팀을 골라요') : '진행 중 · 바꾸면 빠진 팀의 골이 새 팀으로 옮겨져요'}${rest ? ` · 쉬는 팀 ${esc(team(s, rest).name)}` : ''}</small></div>
    <div class="mm-pp-l">${combos.map(([x, y]) => { const on = [x, y].sort().join('') === cur0; const X = team(s, x), Y = team(s, y); return `<button class="mm-pc ${on ? 'on' : ''}" data-act="mmsetpair" data-id="${m.id}" data-v="${x}${y}" ${on ? 'aria-pressed="true"' : ''}>${bib(X.color)}<b>${esc(X.name)}</b><i>vs</i><b>${esc(Y.name)}</b>${bib(Y.color)}</button>` }).join('')}</div></div>` }
async function mmSetPair(mid, v) { const m = M(mid); if (!m) return; const [x, y] = v.split(''); if ([m.home, m.away].sort().join('') === [x, y].sort().join('')) return;
  const keepH = [x, y].includes(m.home) ? m.home : null; const nh = keepH || x, na = nh === x ? y : x; const od = [m.home, m.away], nw = [nh, na]; const add = nw.find(t => !od.includes(t)); const map = Object.fromEntries(od.map(t => [t, nw.includes(t) ? t : add]));
  if (m.status !== 'pending' && !confirm(`진행 중인 ${m.n}경기 대진을 ${team(cur(), nh).name} vs ${team(cur(), na).name}(으)로 바꿀까요?\n빠진 팀의 골 기록은 새로 들어온 팀으로 옮겨져요.`)) return;
  await w(async () => { await withTimeout(S.store.update(mp(mid), { home: nh, away: na }), 10000); if (m.status !== 'pending') for (const e of evsOf(mid)) if (map[e.team] && map[e.team] !== e.team) await withTimeout(S.store.update('events/' + e.id, { team: map[e.team] }), 10000);
    for (const [id, v] of Object.entries(mmCyclePlan(m, nh, na))) await withTimeout(S.store.update(mp(id), v), 10000) }, `${m.n}경기: ${team(cur(), nh).name} vs ${team(cur(), na).name}`) }
/* 3팀 경기 순서: 1경기·2경기 대진을 고르면 3경기는 남은 두 팀, 4경기부터는 1·2·3경기 순서를 되풀이해요.
   (4경기 이후를 직접 바꾸면 그 뒤의 같은 순번 경기에만 반영) — 아직 시작 안 한 경기만 바꿔요 */
function mmCyclePlan(m, nh, na) { const s = S.sessions[m.session]; if (!s || nT(s) !== 3 || nC(s) === 2) return {}; const ms = courtMs(s, mcourt(m)).slice().sort((a, b) => a.n - b.n);
  const P = {}; ms.forEach(x => P[x.n] = { id: x.id, home: x.home, away: x.away, st: x.status }); P[m.n] = { ...P[m.n], home: nh, away: na }; const up = {};
  const key = p => [p.home, p.away].sort().join(''); const set = (n, h, aw) => { const g = P[n]; if (!g || g.st !== 'pending' || (g.home === h && g.away === aw)) return; P[n] = { ...g, home: h, away: aw }; up[g.id] = { home: h, away: aw } };
  if (m.n <= 2 && P[1] && P[2] && P[3]) { const all = ['AB', 'AC', 'BC'].filter(k => TK(s).join('').includes(k[0]) && TK(s).join('').includes(k[1])); const used = new Set([key(P[1]), key(P[2])]); const miss = all.filter(k => !used.has(k));
    const k3 = miss.length === 1 ? miss[0] : miss.includes(key(P[3])) ? key(P[3]) : miss[0];
    if (k3 && key(P[3]) !== k3) { const h = [...k3].find(t => t === P[2].home || t === P[2].away) || k3[0]; set(3, h, k3.replace(h, '')) } }
  for (const x of ms) { if (x.n <= 3 && m.n <= 3) continue; if (x.n <= m.n && m.n > 3) continue; const src = m.n <= 3 ? P[((x.n - 1) % 3) + 1] : (x.n - m.n) % 3 === 0 ? P[m.n] : null; if (src) set(x.n, src.home, src.away) }
  return up }
/* 점수판이 화면 위로 지나가면 위쪽에 작은 점수·시간 바를 고정해서 보여 줘요 */
function mmMiniTop() { return Math.max(0, ...[...document.querySelectorAll('.appbar,.tabs,.mmtab')].map(e => { const r = e.getBoundingClientRect(), p = getComputedStyle(e).position; return (p === 'fixed' || p === 'sticky') && r.top < 150 && r.height < 200 ? r.bottom : 0 })) }
function mmMiniWire() { const bd = document.querySelector('.mm-play .mm-board'), mini = document.querySelector('.mm-play .mm-mini'); if (!bd || !mini) return;
  const top = mmMiniTop(), box = bd.getBoundingClientRect(); mini.style.top = top + 'px'; mini.style.left = box.left + 'px'; mini.style.width = box.width + 'px'; mini.classList.toggle('show', box.top + box.height * .55 < top) }
addEventListener('scroll', () => { if (S.tab === 'mm') mmMiniWire() }, { passive: true });
addEventListener('resize', () => { clearTimeout(S.mmMiniT); S.mmMiniT = setTimeout(mmMiniWire, 150) });
/* 경기모드 아래쪽: 골 기록 · 경기별 기록 · 현재 순위를 한 화면에 */
function mmDash(s, m, ms, curM, ctl) { const evs = Object.entries(S.events).filter(([, e]) => e.match === m.id).sort((a, b) => (b[1].sec || 0) - (a[1].sec || 0) || (b[1].at || 0) - (a[1].at || 0)); const me = myTeamIn(s);
  const glog = `<section class="md-box md-goal"><div class="md-hd"><b>⚽ ${m.n}경기 골 기록</b><small>${evs.length}골</small></div>${evs.length ? `<ul class="md-gl">${evs.map(([id, e]) => { const T = team(s, e.team); return `<li><em>${e.sec != null ? `${Math.floor(e.sec / 60)}:${p2(e.sec % 60)}` : '-'}</em>${bib(T.color)}<b>${e.scorer ? esc(pname(e.scorer)) : '선수 미지정'}</b>${e.og ? '<small>자책</small>' : ''}${ctl ? `<button class="mm-x" data-act="mmdelg" data-e="${id}" aria-label="이 골 취소">✕</button>` : ''}</li>` }).join('')}</ul>` : `<p class="ms-empty">${m.status === 'pending' ? '경기 시작 전이에요' : '아직 골이 없어요'}</p>`}</section>`;
  const games = `<section class="md-box md-games"><div class="md-hd"><b>📋 경기별 기록</b><small>${ms.filter(x => x.status === 'done').length}/${ms.length}</small></div><div class="md-gm">${ms.map(x => { const [a, b] = score(x); const X = team(s, x.home), Y = team(s, x.away); const can = ctl && (x.status === 'done' || x.id === curM.id);
    return `<button class="md-g ${x.id === m.id ? 'cur' : ''} st-${x.status}" ${can ? `data-act="mmsel" data-id="${x.status === 'done' ? x.id : ''}"` : 'disabled'} aria-label="${x.n}경기"><em>${x.n}</em><i class="dt" style="--tc:${X.color}" title="${esc(X.name)}"></i><b>${x.status === 'pending' ? 'vs' : `${a}<i>:</i>${b}`}</b><i class="dt" style="--tc:${Y.color}" title="${esc(Y.name)}"></i>${x.status === 'live' ? '<small class="lv">LIVE</small>' : ''}</button>` }).join('')}</div></section>`;
  const st = `<section class="md-box md-st"><div class="md-hd"><b>🏆 현재 순위</b><small>${ms.some(x => x.status === 'live') ? 'LIVE 포함' : '승점'}</small></div><table class="md-tb"><tbody>${standings(s.date, true).map(r => { const T = team(s, r.k); return `<tr class="${me === r.k ? 'me' : ''}"><td class="mrk">${r.p ? r.rank : '-'}</td><td class="l"><span class="teamcell">${bib(T.color)}${esc(T.name)}</span></td><td class="sm">${r.w}승${r.d}무${r.l}패</td><td class="sm">${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</td><td class="pts">${r.pts}</td></tr>` }).join('')}</tbody></table></section>`;
  return `<div class="mm-dash">${glog}${st}${games}</div>` }
function mmGoalSheet(sh) { const m = M(sh.mid); const s = m && S.sessions[m.session]; if (!m || !s) return '<p>경기를 찾지 못했어요.</p>'; const k = sh.k, o = k === m.home ? m.away : m.home; const T = team(s, k), O = team(s, o);
  const cnt = id => Object.values(S.events).filter(e => e.match === m.id && e.scorer === id && !e.og).length;
  const btns = (tk, og) => teamPlayers(s, tk).map(id => `<button class="gp-p ${og ? 'og' : ''}" data-act="mmgsel" data-id="${m.id}" data-k="${k}" data-p="${id}" data-og="${og ? 1 : ''}">${id === captainOf(s, tk) ? '<i class="cb">C</i>' : ''}<span>${esc(pname(id))}</span>${!og && cnt(id) ? `<em>${'⚽'.repeat(Math.min(cnt(id), 3))}</em>` : ''}</button>`).join('');
  return `<h4 class="gp-h" style="--tc:${T.color};--ti:${inkOn(T.color)}"><span>⚽ ${esc(T.name)} 골!</span><small>누가 넣었나요?</small></h4>
    <div class="gp-sec" style="--tc:${T.color};--ti:${inkOn(T.color)}"><div class="gp-l">${bib(T.color)}<b>${esc(T.name)}</b> 선수 <small>득점</small></div><div class="gp-ps">${btns(k, false)}</div></div>
    <div class="gp-sec og" style="--tc:${O.color};--ti:${inkOn(O.color)}"><div class="gp-l">${bib(O.color)}<b>${esc(O.name)}</b> 선수 <small>누르면 자책골 → ${esc(T.name)} 득점</small></div><div class="gp-ps">${btns(o, true)}</div></div>
    <button class="btn block gp-ng" data-act="mmgsel" data-id="${m.id}" data-k="${k}" data-p="">선수 미지정 골로 기록</button>` }
function mmPlayView(s, ctl) {
  const ms = courtMs(s, mmC(s)); const curM = ms.find(x => x.status === 'live') || ms.find(x => x.status === 'pending') || ms[ms.length - 1]; const m = (ctl && S.mmSel && ms.find(x => x.id === S.mmSel)) || curM; const editing = m.status === 'done' && m.id !== curM.id || (m.status === 'done' && S.mmSel === m.id);
  const H = team(s, m.home), A = team(s, m.away); const [hs, as] = score(m); const ci = clockInfo(m); const run = !!m.timer?.running; const T = timing(s);
  const allDone = ms.every(x => x.status === 'done'); const canPair = ctl && !editing && nT(s) > 2 && (m.status === 'pending' || m.status === 'live'); const canGoal = ctl && (m.status === 'live' || editing);
  const tbtn = (k, sc, side) => { const T = team(s, k); return canGoal ? `<button class="mm-team goal" style="--tc:${T.color};--ti:${inkOn(T.color)}" data-act="mmgpop" data-id="${m.id}" data-k="${k}" aria-label="${esc(T.name)} 골 기록"><b>${esc(T.name)}</b><em>${sc}</em><small>＋ 골</small></button>` : `<div class="mm-team" style="--tc:${T.color};--ti:${inkOn(T.color)}"><b>${esc(T.name)}</b><em>${sc}</em></div>` };
  const fresh = ms.every(x => x.status === 'pending');
  const setup = ctl && !editing ? (fresh ? `<div class="mm-setup"><div><b>⚙️ 오늘 경기 설정</b><small>${NG(s)}경기 · 전반 ${T.h1 / 60}분 · 하프타임 ${T.gk}초 · 후반 ${T.h2 / 60}분</small></div><div class="mm-setup-b"><button class="btn sm primary" data-act="mmsetup" data-v="setup">바꾸기</button></div></div>` : '') : '';
  let h = `<div class="mm-play">${setup}${editing ? `<div class="mm-edit">✏️ <b>${m.n}경기(종료) 점수 수정 중</b><button class="btn sm" data-act="mmsel" data-id="">현재 경기로 ›</button></div>` : ''}<div class="mm-meta"><span>${nT(s) === 2 ? '' : nC(s) === 2 ? mcourt(m) + '구장 · ' : m.round + '라운드 · '}${m.n}경기 <small>/ ${NG(s)}</small> <button class="fsbtn" data-act="fson">⛶ 크게 보기</button></span>${ctl ? `<span class="mm-setl"><button class="linkbtn" data-act="mmsetup" data-v="setup">⚙ ${NG(s)}경기 · ${T.h1 / 60}+${T.gk}″+${T.h2 / 60}</button></span>` : `<span class="muted">⏱ ${T.h1 / 60}+${T.gk}″+${T.h2 / 60}</span>`}</div>
    <div class="mm-board ${canGoal ? 'gl' : ''}">${canPair ? `<button class="mm-pptag ${m.status}" data-act="mmpp" data-id="${m.id}">⇅ ${m.status === 'pending' ? '대진 선택' : '대진 변경'}</button>` : ''}${canGoal ? '<span class="mm-gtip">골이 들어가면 그 팀 점수를 눌러요</span>' : ''}${tbtn(m.home, hs)}
      <div class="mm-mid"><div class="mm-clock ${ci.phase}" data-bigclock="${m.id}">${ci.time}</div><div class="mm-ph" data-phase="${m.id}">${ci.label}</div>
        <div class="mm-bar">${[0, 1, 2].map(i => `<i class="${i === 1 ? 'gk' : ''}"><b data-seg="${m.id}:${i}"></b></i>`).join('')}</div>${ctl && m.status === 'pending' ? `<button class="mm-side" data-act="mmsidesw" data-id="${m.id}" aria-label="양 팀 좌우 위치 바꾸기">⇄ 진영 변경</button>` : ''}</div>
      ${tbtn(m.away, as)}</div>
    <div class="mm-mini"><span class="mmi-t" style="--tc:${H.color};--ti:${inkOn(H.color)}" ${canGoal ? `data-act="mmgpop" data-id="${m.id}" data-k="${m.home}" role="button"` : ''}><b>${esc(H.name)}</b><em>${hs}</em></span><span class="mmi-c"><i class="mm-clock ${ci.phase}" data-bigclock="${m.id}">${ci.time}</i><small data-phase="${m.id}">${ci.label}</small></span><span class="mmi-t r" style="--tc:${A.color};--ti:${inkOn(A.color)}" ${canGoal ? `data-act="mmgpop" data-id="${m.id}" data-k="${m.away}" role="button"` : ''}><em>${as}</em><b>${esc(A.name)}</b></span></div>
    <div class="mm-ctl">${!ctl ? (allDone ? `<div class="mm-done">🎉 ${nC(s) === 2 ? mmC(s) + '구장 ' + ms.length : '오늘 ' + NG(s)}경기가 모두 끝났어요!</div>` : '') : editing ? '' : m.status === 'pending' ? `<button class="btn primary mm-big cta" data-act="mmstart" data-id="${m.id}">▶ 경기 시작</button>`
      : m.status === 'live' ? `${run ? `<button class="btn mm-big" data-act="mmpause" data-id="${m.id}">⏸ 일시정지</button>` : `<button class="btn primary mm-big" data-act="mmresume" data-id="${m.id}">▶ 재개</button>`}<button class="btn ${ci.phase === 'full' ? 'primary' : ''} mm-big" data-act="mmend" data-id="${m.id}">경기 종료</button>`
      : allDone ? `<div class="mm-done">🎉 ${nC(s) === 2 ? mmC(s) + '구장 ' + ms.length : '오늘 ' + NG(s)}경기가 모두 끝났어요!</div>` : ''}</div>
    ${mmDash(s, m, ms, curM, ctl)}
    ${ctl ? '<button class="btn danger block mm-reset" data-act="mmreset">⟲ 경기 셋팅 초기화</button>' : ''}
    ${ibm(`${ctl ? '골이 들어가면 그 팀 점수를 눌러 넣은 선수를 골라요(상대 선수를 고르면 자책골). 끝난 경기는 경기별 기록에서 눌러 고칠 수 있어요. ' : ''}경기모드 화면에 있는 동안은 화면이 꺼지지 않아요. ${ctl ? '다른 메뉴로 가도 시간과 휘슬은 계속 이어져요.' : '휘슬은 진행자 폰에서 울려요.'}`)}</div>`;
  return h;
}
// 3팀: 경기를 시작한 뒤 경기 수만 바꾸기 — 진행한 경기는 그대로, 뒤에 새 경기는 1·2·3경기 순서를 되풀이
async function mmCountSave3() { const s = S.sessions[S.mmSid]; const N = Math.max(3, Math.min(15, S.mmDraft?.n || NG(s))); const ms = sessMatches(s.date); const by = {}; ms.forEach(m => by[m.n] = m);
  const ok = await w(async () => { for (let n = 1; n <= N; n++) { if (by[n]) continue; const src = by[(n - 1) % 3 + 1] || {}; await S.store.set(mp(`${s.date}_${n}`), { session: s.date, n, round: Math.ceil(n / 3), slot: (n - 1) % 3 + 1, ...(src.home ? { home: src.home, away: src.away } : {}), status: 'pending', timer: { running: false, acc: 0, startedAt: 0 }, endedAt: 0 }) }
    for (const m of ms) if (m.n > N && m.status === 'pending') await S.store.del(mp(m.id)); await S.store.update(sp(s.date), { games3: N }) }, `${N}경기로 정했어요.`);
  if (ok) { S.mmStage = null; S.mmDraft = null; render() } }
async function mmSavePairs() {
  const s = S.sessions[S.mmSid]; const pairs = S.mmPairs, sw = S.mmDraft?.swap || {}; if (!pairs) return;
  const ms = sessMatches(s.date); if (ms.some(m => m.status !== 'pending') && !confirm('이미 진행된 경기가 있어요. 진행 전인 경기의 대진만 바꿀까요?')) return;
  if (nT(s) !== 3) { const D = S.mmDraft || {}; const list = genGames(s, { n: D.n, r: D.r, swap: sw }); const N = list.length;
    const ok2 = await w(async () => { for (const g of list) { const id = `${s.date}_${g.n}`; const ex = S.matches[id]; if (ex && ex.status !== 'pending') continue;
        const { id: _i, home: _h, away: _a, ...rest } = ex || {}; await S.store.set(mp(id), { ...JSON.parse(JSON.stringify(rest)), session: s.date, n: g.n, round: g.round, slot: g.slot, court: g.court || 1, home: g.home, away: g.away, status: 'pending', timer: { running: false, acc: 0, startedAt: 0 }, endedAt: 0 }) }
      for (const m of ms) if (m.n > N && m.status === 'pending') await S.store.del(mp(m.id));
      await S.store.update(sp(s.date), { mm: { pairs: ['AB'], swap: Object.fromEntries(Object.entries(sw).filter(([, v]) => v)), timed: !!s.mm?.timed }, ...(nT(s) === 2 ? { games2: N } : { rounds4: N / 6 }), stage: 'match' }) }, `${N}경기 대진을 정했어요.`);
    if (ok2) { S.mmStage = null; S.mmDraft = null; if (!s.mm?.timed) S.mmStage = 'time'; render() } return }
  const N3 = Math.max(3, Math.min(15, S.mmDraft?.n || NG(s)));
  const ok = await w(async () => { for (let n = 1; n <= N3; n++) { const r = Math.floor((n - 1) / 3), j = (n - 1) % 3; const id = `${s.date}_${n}`; const ex = S.matches[id]; if (ex && ex.status !== 'pending') continue;
      const [a, b] = sw[n] ? [pairs[j][1], pairs[j][0]] : pairs[j];
      const { id: _i, home: _h, away: _a, ...rest } = ex || {};
      await S.store.set(mp(id), { ...JSON.parse(JSON.stringify(rest)), session: s.date, n, round: r + 1, slot: j + 1, home: a, away: b, status: 'pending', timer: { running: false, acc: 0, startedAt: 0 }, endedAt: 0 }) }
    for (const m of ms) if (m.n > N3 && m.status === 'pending') await S.store.del(mp(m.id));
    await S.store.update(sp(s.date), { mm: { pairs: pairs.map(p => p.join('')), swap: Object.fromEntries(Object.entries(sw).filter(([, v]) => v)), timed: !!s.mm?.timed }, games3: N3, stage: 'match' }) }, `${N3}경기 대진을 정했어요.`);
  if (ok) { S.mmStage = null; S.mmDraft = null; if (!s.mm?.timed) S.mmStage = 'time'; render() }
}
function beepAt(t, freq, dur) { const ctx = AC; const nodes = []; const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = freq; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .01); g.gain.setValueAtTime(.9, t + dur - .03); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + dur + .02); nodes.push(o); return nodes }
function mmCountdown(m) {
  if (S.cdBusy && Date.now() - S.cdBusy < 5000) return; S.cdBusy = Date.now(); setTimeout(() => { S.cdBusy = 0 }, 3700);
  keepAwake(true); const SW = startWhistleAt(3.05); const startAt = SW.at; let n = 3; const ov = document.createElement('div'); ov.className = 'mm-cd'; document.body.appendChild(ov);
  const step = () => { if (n > 0) { ov.innerHTML = `<b>${n}</b>`; try { navigator.vibrate?.(80) } catch { } n--; setTimeout(step, 1000) } else { ov.innerHTML = '<b class="go">START</b>'; setTimeout(() => ov.remove(), 600); S.startBlown[m.id] = Date.now(); if (!SW.ok) whistle([.9]); startClock(m, startAt) } };
  step();
}
/* native app (Capacitor) hooks: system alarms play the whistle even when the screen is off or the app sleeps */
const CAP = () => (window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins) || null;
async function nativeSetup() { const P = CAP(); if (!P?.LocalNotifications) return; try { await P.LocalNotifications.requestPermissions();
  await P.LocalNotifications.createChannel({ id: 'whistle', name: '경기 휘슬', description: '전반 종료, 후반 시작, 경기 종료 알림', importance: 5, sound: 'whistle.wav', vibration: true, visibility: 1 }) } catch (e) { console.warn(e) } }
async function nativeSchedule(m, T, run) {
  const P = CAP(); if (!P?.LocalNotifications) return false; const base = 5000 + (m.n || 0) * 10; const ids = [0, 1, 2, 3, 4].map(i => ({ id: base + i }));
  try { await P.LocalNotifications.cancel({ notifications: ids }) } catch { }
  if (!run || !S.whistle) return true; const e = elapsed(m); const a = T.h1, b = a + T.gk, c = b + T.h2; const now = Date.now(); const list = [];
  const add = (i, at, title, body) => { const dt = at - e; if (dt > .5) list.push({ id: base + i, title, body, channelId: 'whistle', sound: 'whistle.wav', schedule: { at: new Date(now + dt * 1000), allowWhileIdle: true } }) };
  add(0, a, `⚽ ${m.n}경기 전반 종료`, 'GK 교체 시간이에요'); add(1, b, `⚽ ${m.n}경기 후반 시작`, '후반전이 시작됐어요'); add(2, c, `⚽ ${m.n}경기 종료`, '경기가 끝났어요. 점수를 확인하세요');
  try { if (list.length) await P.LocalNotifications.schedule({ notifications: list }) } catch (err) { console.warn(err); return false }
  return true;
}
/* background-safe whistles: schedule on the audio clock so they still sound when the screen is off */
let KEEP = null;
function blowN(t, d) { const ctx = AC; const nodes = []; const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o1.type = 'square'; o2.type = 'sawtooth'; o1.frequency.value = 2900; o2.frequency.value = 2980;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 34; const fm = ctx.createGain(); fm.gain.value = 180; lfo.connect(fm); fm.connect(o1.frequency); fm.connect(o2.frequency);
  const amp = ctx.createGain(); amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(.95, t + .02); amp.gain.setValueAtTime(.95, t + d - .05); amp.gain.linearRampToValueAtTime(0, t + d);
  o1.connect(amp); o2.connect(amp); amp.connect(MASTER); [o1, o2, lfo].forEach(o => { o.start(t); o.stop(t + d + .05); nodes.push(o) }); return nodes }
/* 휘슬 예약: 오디오 시계(ctx.currentTime)와 경기 시계(elapsed)를 매 0.25초 비교해서 어긋나면(화면 꺼짐·오디오 일시정지·서버 시간 보정 등) 다시 맞춰 예약해요 */
const WH_DRIFT = 0.12;
function whPlan(T) { const a = T.h1, b = a + T.gk, c = b + T.h2; const L = [];
  for (const k of [3, 2, 1]) { const at = b - k; if (at >= a + .9) L.push({ k: 'bp' + k, at, beep: true }) }
  L.push({ k: 'gk', at: a, pat: [.3, .3] }, { k: 'h2', at: b, pat: [.9] }, { k: 'full', at: c, pat: [.3, .3, 1.3] }); return L }
/* 휘슬 엔진: 경기 시계(경과 초) → 오디오 시계로 바꿔 각 휘슬을 '항목별'로 예약해요.
   · 매 틱(0.25초)마다 계획을 다시 맞춰 보되, 이미 울리기 시작했거나 0.03초 안에 울릴 휘슬은 절대 끊거나 다시 울리지 않아요
   · 경기 중 시간을 바꾸거나(전반·GK·후반), 일시정지·재개·서버 시간 보정으로 시계가 움직이면 아직 안 울린 휘슬만 새 시각으로 옮겨요
   · 0.25초 안쪽으로 살짝 지나친 휘슬은 바로 울려 주고, 그보다 오래 지난 휘슬은 건너뛰어요
   · 스피커/블루투스 출력 지연(outputLatency)만큼 먼저 예약해서, 소리가 들리는 순간이 화면 시계와 맞아요 */
const WH = {}; let WH_LAT = 0;
function whLat(ctx) { const l = Math.max(0, Math.min(.5, Number(ctx?.outputLatency) || Number(ctx?.baseLatency) || 0)); if (Math.abs(l - WH_LAT) > .03) WH_LAT = l; return WH_LAT }
function whStopIt(it) { it.nodes.forEach(n => { try { n.stop() } catch { } }) }
function whPlay(ctx, x, t, nodes) { if (x.beep) { nodes.push(...beepAt(t, 1320, .18)); return t + .2 } for (const d of x.pat) { nodes.push(...blowN(t, d)); t += d + .14 } return t }
function whOff(key, all) { const st = WH[key]; if (!st) return; const now = AC ? AC.currentTime : 0; for (const [k, it] of Object.entries(st.items)) if (all || it.t0 > now + .03) { whStopIt(it); delete st.items[k] } st.on = false; st.anchor = null }
function whSync(key, ctx, e, plan, sig) { const st = WH[key] ??= { on: false, anchor: null, sig: '', items: {}, last: {} };
  if (!ctx || ctx.state !== 'running' || e == null) { if (st.on) whOff(key); return false }
  const now = ctx.currentTime; const want = now - e - whLat(ctx); // 경기 시계 0초가 들리는 오디오 시각
  for (const [k, it] of Object.entries(st.items)) if (it.end < now) { st.last[k] = it.t0; delete st.items[k] }
  if (!st.on || st.sig !== sig || st.anchor == null || Math.abs(want - st.anchor) >= WH_DRIFT) st.anchor = want; // 작은 흔들림은 무시, 실제로 어긋나면 새 기준
  st.on = true; st.sig = sig; const keep = new Set();
  for (const x of plan) { keep.add(x.k); const t0 = st.anchor + x.at; const it = st.items[x.k];
    if (it) { if (it.t0 <= now + .03 || Math.abs(it.t0 - t0) < WH_DRIFT) continue; whStopIt(it); delete st.items[x.k] }
    if (st.last[x.k] != null && Math.abs(st.last[x.k] - t0) < 2) continue; // 이미 울린 휘슬
    let t = t0; if (t < now + .03) { if (t < now - .25) continue; t = now + .03 }
    const nodes = []; const end = whPlay(ctx, x, t, nodes); st.items[x.k] = { t0: t, end, nodes } }
  for (const [k, it] of Object.entries(st.items)) if (!keep.has(k) && it.t0 > now + .03) { whStopIt(it); delete st.items[k] }
  return true }
function scheduleWhistles() {
  const sid = S.mmSid || S.sid; if (!sid || !S.sessions[sid]) return; let anyRun = false;
  const canBlow = mmIsCtl() || (S.admin && !!S.openMatch); const T = timing(S.sessions[sid]); const tsig = T.h1 + '/' + T.gk + '/' + T.h2;
  const s0w = S.sessions[sid]; for (const m of sessMatches(sid)) { const run = (S.admin && !!S.openMatch || (nC(s0w) === 2 ? mmCtl(s0w, mcourt(m)).mine : canBlow) || (S.fs && S.tab === 'mm' && (nC(s0w) !== 2 || mcourt(m) === mmC(s0w)))) && m.status === 'live' && m.timer?.running; if (run) anyRun = true;
    if (CAP()?.LocalNotifications) { const sig = run ? m.timer.startedAt + ':' + (m.timer.acc || 0) + ':' + (S.whistle ? 1 : 0) + ':' + (S.skew || 0) + ':' + tsig : ''; if ((S.schedSig[m.id] || '') !== sig) { S.schedSig[m.id] = sig; nativeSchedule(m, T, run) } continue }
    const ctx = run && S.whistle ? audio() : null; if (ctx && ctx.state !== 'running') { try { ctx.resume() } catch { } }
    S.schedSig[m.id] = whSync(m.id, ctx, run && S.whistle ? elapsed(m) : null, whPlan(T), tsig) ? tsig : '' }
  const ctx = AC; if (anyRun && ctx && !KEEP) { try { KEEP = ctx.createOscillator(); const g = ctx.createGain(); g.gain.value = .0008; KEEP.frequency.value = 40; KEEP.connect(g); g.connect(ctx.destination); KEEP.start() } catch { KEEP = null } }
  if (!anyRun && KEEP) { try { KEEP.stop() } catch { } KEEP = null }
}
/* 시작 휘슬: 지금부터 lead초 뒤에 들리도록 예약하고, 그 순간(서버 시계 기준 ms)을 경기 시계 0초로 돌려줘요 */
function startWhistleAt(lead) { const ctx = audio(); if (ctx && ctx.state === 'suspended') { try { ctx.resume() } catch { } } const L = ctx ? whLat(ctx) : 0;
  if (ctx && S.whistle) { const t0 = ctx.currentTime + lead; if (lead >= 3) { beepAt(t0 - 3, 1320, .18); beepAt(t0 - 2, 1320, .18); beepAt(t0 - 1, 1320, .18) } blowN(t0, .9) }
  return { at: nowS() + (lead + L) * 1000, local: Date.now() + (lead + L) * 1000, ok: !!(ctx && S.whistle) } }


