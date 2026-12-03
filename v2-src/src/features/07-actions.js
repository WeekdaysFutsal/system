/* ───────── actions ───────── */
function findPlayer(name) { const n = name.trim(), k = normName(n); const E = Object.entries(S.players); return E.find(([, p]) => p.name === n)?.[0] || (k ? E.find(([, p]) => normName(p.name) === k)?.[0] : null) || null } // 띄어쓰기·(게) 차이도 같은 사람으로 봐요
async function ensurePlayer(raw) {
  const guest = /\(\s*게(스트)?\s*\)/.test(raw); const name = raw.replace(/\(\s*게(스트)?\s*\)/g, '').trim().slice(0, 20); if (!name) return null;
  const ex = findPlayer(name); if (ex) return ex;
  const id = await S.store.add('players', { name, guest, createdAt: Date.now() }); S.players[id] = { name, guest }; return id;
}
async function setStage(st) { const s = cur(); if (stageIdx(st) > stageIdx(s.stage)) await w(() => S.store.update(sp(S.sid), { stage: st })); if (st === 'notice') { S.tab = 'run'; S.step = 'trade'; render(); window.scrollTo(0, 0); return } S.step = st; render(); window.scrollTo(0, 0) }
async function addApplicants(names) {
  const s = cur(); const ids = [], rejected = [];
  for (const nm of names) { const guest = /\(\s*게(스트)?\s*\)/.test(nm); const name = nm.replace(/\(\s*게(스트)?\s*\)/g, '').trim(); if (!name) continue;
    const ex = findPlayer(name); if (ex && isGone(S.players[ex])) { rejected.push(name + `(${MSTAT[mstatus(S.players[ex])]})`); continue } if (ex) { ids.push(ex); continue }
    if (!guest) { rejected.push(name); continue } const id = await ensurePlayer(nm); if (id) ids.push(id) }
  S.rejNames = rejected.length ? rejected : null; if (rejected.length) toast(`회원 명단에 없는 이름이에요: ${rejected.join(', ')}. 오타가 아니라면 아래 "게스트로 추가"를 눌러 주세요.`);
  if (!ids.length) { render(); return }
  if (s.stage === 'apply') { let n = 0; if (await w(() => S.store.txn(sp(S.sid), d => { const apps = appsOf(d); n = 0; for (const id of ids) if (!apps.some(a => a.pid === id)) { apps.push({ k: rand() + rand(), pid: id, uid: 'admin', at: nowS() }); n++ } d.apps = apps; return d })) && !rejected.length) toast(n === ids.length ? `${n}명을 반영했어요.` : n ? `${n}명을 반영했어요. (${ids.length - n}명은 이미 신청돼 있어요)` : '이미 모두 신청돼 있어요.'); render(); return }
  const cur0 = [...(s.applicants || [])]; let n = 0; for (const id of ids) if (!cur0.includes(id)) { cur0.push(id); n++ }
  await w(() => S.store.update(sp(S.sid), { applicants: cur0 }), rejected.length ? null : `${n}명을 추가했어요.`); render();
}
async function sysChat(text) { if (!S.sid) return; try { await S.store.add(sp(S.sid) + '/chat', { name: '', uid: 'sys', text, at: Date.now() }) } catch { } }
async function undoPick(byCap) {
  if (!byCap && !needAdmin()) return; const s = cur(); if (!(s.picks || []).length) return;
  const last = s.picks[s.picks.length - 1];
  if (await w(() => S.store.txn(sp(S.sid), d => { const lp = (d.picks || []).slice(-1)[0]; if (!lp || lp.p !== last.p) return null; d.picks = (d.picks || []).slice(0, -1); d.draftStatus = 'live'; d.pending = null; if (d.stage === 'trade') d.stage = 'draft'; KEYS.forEach(t => { if (d.teams?.[t]) d.teams[t].players = [] }); return d })))
    { if (!byCap) sysChat(`운영진이 ${pname(last.p)} 지명을 되돌렸어요.`) }
}
async function swapPlayers(a, b) {
  const s = cur(); const ta = KEYS.find(k => teamPlayers(s, k).includes(a)), tb = KEYS.find(k => teamPlayers(s, k).includes(b));
  if (!ta || !tb || ta === tb) return;
  const pa = teamPlayers(s, ta).map(x => x === a ? b : x), pb = teamPlayers(s, tb).map(x => x === b ? a : x);
  if (await w(() => S.store.update(sp(S.sid), { [`teams.${ta}.players`]: pa, [`teams.${tb}.players`]: pb }), '선수를 맞바꿨어요.'))
    sysChat(`교환: ${pname(a)}(${team(s, ta).name}) ↔ ${pname(b)}(${team(s, tb).name})`);
}
async function createMatches() {
  const s = cur(); if (sessMatches(S.sid).length) { await setStage('match'); S.tab = 'run'; render(); return }
  const ok = await w(async () => { const jobs = []; let n = 0;
    if (nT(s) !== 3) { for (const g of genGames(s)) jobs.push(S.store.set('matches/' + S.sid + '_' + g.n, { session: S.sid, n: g.n, round: g.round, slot: g.slot, court: g.court || 1, home: g.home, away: g.away, status: 'pending', timer: { running: false, acc: 0, startedAt: 0 }, endedAt: 0 })); jobs.push(S.store.update(sp(S.sid), { 'mm.pairs': ['AB'] })) }
    else for (let k = 1; k <= NG(s); k++) { const r = Math.ceil(k / 3), sl = (k - 1) % 3 + 1; n++; jobs.push(S.store.set('matches/' + S.sid + '_' + n, { session: S.sid, n, round: r, slot: sl, status: 'pending', timer: { running: false, acc: 0, startedAt: 0 }, endedAt: 0 })) }
    await Promise.all(jobs); await S.store.update(sp(S.sid), { stage: 'match' }) }, `${NG(s)}경기 일정을 만들었어요.`);
  if (ok) { S.tab = 'run'; S.step = 'match'; render(); window.scrollTo(0, 0) }
}
const mp = id => 'matches/' + id;
async function startClock(m, at) { audio(); await w(() => S.store.update(mp(m.id), { status: 'live', timer: { running: true, startedAt: at || nowS(), acc: m.timer?.acc || 0 } })) } // 시작 휘슬이 울린 순간을 0초로
async function pauseClock(m) { await w(() => S.store.update(mp(m.id), { timer: { running: false, startedAt: 0, acc: Math.floor(elapsed(m)) } })) }
async function resetClock(m) { if (!confirm('타이머를 처음으로 되돌릴까요?')) return; await w(() => S.store.update(mp(m.id), { timer: { running: false, startedAt: 0, acc: 0 } })) }
async function endMatch(m) { await w(() => S.store.update(mp(m.id), { status: 'done', endedAt: nowS(), timer: { running: false, startedAt: 0, acc: Math.floor(elapsed(m)) } }), '경기를 종료했어요.') }
async function addGoal(m, t, scorer, assist, og) { let id = null; await w(async () => { id = await S.store.add('events', { session: m.session, match: m.id, team: t, scorer: scorer || null, assist: assist || null, og: !!og, sec: Math.floor(elapsed(m)), half: clockInfo(m).phase, at: Date.now() }) }, '골을 기록했어요.'); return id }

