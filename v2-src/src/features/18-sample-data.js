/* ───────── sample data ───────── */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
function dstr(d) { return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` }
function genSample(existing = {}) {
  const R = rng(20260930); const pick = a => a[Math.floor(R() * a.length)];
  const names = '김민혁 이도형 안준영 한준호 윤창민 이정욱 이준현 김바우 박종현 강인호 양성필 손효석 이태명 김민준 지유균 손준민 이호열 이건 종현 오태훈 장영범'.split(' ');
  const docs = []; const pid = {};
  names.forEach((n, i) => { if (existing[n]) { pid[n] = existing[n]; return } const id = 'smp' + p2(i + 1); pid[n] = id; const guest = n === '장영범';
    docs.push(['players/' + id, { name: n, guest, status: guest ? 'guest' : 'active', createdAt: Date.now() - 864e5 * (90 - i), sample: true }]);
    docs.push(['contacts/' + id, { phone: `010-0000-${1001 + i}`, memo: guest ? '지인 소개' : '', sample: true }]) });
  const t = new Date(); t.setHours(0, 0, 0, 0); const back = ((t.getDay() - 2 + 7) % 7) || 7;
  const d1 = new Date(t); d1.setDate(t.getDate() - back); const d0 = new Date(d1); d0.setDate(d1.getDate() - 7); const dn = new Date(d1); dn.setDate(d1.getDate() + 7);
  const T = { ...DEF_TIMING }; const pairs = [['A', 'B'], ['B', 'C'], ['C', 'A']];
  const base = (sid, extra) => ({ date: sid, time: '21:00', venue: '용산 7구장', evpw: '3310*', notice: DEFAULTS.notice || '', capacity: 18, timing: T, mom: {}, order: [...K3], picks: [],
    captainTokens: { A: null, B: null, C: null }, applyOpen: shiftDate(sid, DEFAULTS.openDays, DEFAULTS.openTime), applyClose: shiftDate(sid, DEFAULTS.closeDays, DEFAULTS.closeTime), createdAt: Date.now(), sample: true, ...extra });
  const past = (sid, teams, colors, mom, scores) => {
    docs.push(['sessions/' + sid, base(sid, { stage: 'match', draftStatus: 'done', applicants: teams.flat().map(n => pid[n]),
      captains: { A: pid[teams[0][0]], B: pid[teams[1][0]], C: pid[teams[2][0]] }, teams: Object.fromEntries(K3.map((k, i) => [k, { players: teams[i].map(n => pid[n]), colorName: colors[i] }])),
      mom: Object.fromEntries(K3.map((k, i) => [k, pid[mom[i]]])) })]);
    let ev = 0;
    scores.forEach(([gh, ga], idx) => { const n = idx + 1, r = Math.floor(idx / 3) + 1, sl = idx % 3 + 1; const mid = `${sid}_${n}`;
      docs.push(['matches/' + mid, { session: sid, n, round: r, slot: sl, status: 'done', timer: { running: false, acc: 605, startedAt: 0 }, endedAt: 1, sample: true }]);
      const [h, a] = pairs[sl - 1];
      for (const [side, g] of [[h, gh], [a, ga]]) { const tm = teams[K3.indexOf(side)];
        for (let i = 0; i < g; i++) { const sc = pick(tm); const as = R() < .75 ? pick(tm.filter(x => x !== sc)) : null; const sec = 15 + Math.floor(R() * 585); ev++;
          docs.push([`events/smp${sid.replace(/-/g, '')}e${String(ev).padStart(3, '0')}`, { session: sid, match: mid, team: side, scorer: pid[sc], assist: as ? pid[as] : null, og: false, sec, half: sec < 300 ? 'h1' : 'h2', at: Date.now() + ev, sample: true }]) } } });
  };
  past(dstr(d0), [['김민혁', '종현', '이준현', '강인호', '이호열', '이건'], ['이태명', '이도형', '김바우', '양성필', '지유균', '오태훈'], ['박종현', '안준영', '한준호', '윤창민', '김민준', '손준민']], ['RED', 'BLACK', 'YELLOW'], ['종현', '김바우', '박종현'],
    [[2, 1], [1, 1], [3, 2], [0, 2], [2, 2], [1, 3], [2, 0], [3, 1], [1, 2]]);
  past(dstr(d1), [['김민혁', '이도형', '안준영', '한준호', '윤창민', '이정욱'], ['이준현', '김바우', '박종현', '강인호', '양성필', '손효석'], ['이태명', '김민준', '지유균', '손준민', '이호열', '이건']], ['BLUE', 'BLACK', 'WHITE'], ['이정욱', '박종현', '지유균'],
    [[1, 2], [2, 1], [2, 2], [0, 1], [3, 1], [2, 3], [1, 1], [2, 0], [1, 2]]);
  const nid = dstr(dn);
  docs.push(['sessions/' + nid, base(nid, { stage: 'apply', draftStatus: 'ready', applicants: ['종현', '김민혁', '이도형', '안준영', '이준현', '김바우', '박종현', '강인호', '이태명', '김민준', '지유균', '손준민', '오태훈', '장영범'].map(n => pid[n]),
    captains: { A: null, B: null, C: null }, teams: { A: { players: [] }, B: { players: [] }, C: { players: [] } } })]);
  return docs;
}
async function maybeSeed() {
  if (S.seedTried) return; S.seedTried = true;
  try { const m = await S.store.get('meta/app'); if (m) return;
    if (Object.keys(S.sessions).length || Object.keys(S.players).length) { await S.store.set('meta/app', { seeded: false, at: Date.now() }); return }
    await S.store.set('meta/app', { seeded: true, at: Date.now() });
    const docs = genSample(); for (let i = 0; i < docs.length; i += 12) await Promise.all(docs.slice(i, i + 12).map(([p, d]) => S.store.set(p, d)));
    toast('처음 실행이라 샘플 데이터를 넣음. 운영모드 설정에서 지울 수 있음.') } catch (e) { console.error(e) }
}
async function addSampleManual() {
  if (!confirm('샘플 데이터(가상 회원, 지난 경기 2개, 다음 경기 1개)를 넣을까요? 이미 있는 날짜의 경기와 같은 이름의 회원은 건드리지 않음.')) return;
  const existing = {}; for (const [id, p] of Object.entries(S.players)) existing[p.name] = id;
  const all = genSample(existing); const skipSid = new Set(all.filter(([p]) => p.startsWith('sessions/') && S.sessions[p.slice(9)]).map(([p]) => p.slice(9)));
  const docs = all.filter(([p, d]) => !(p.startsWith('sessions/') && skipSid.has(p.slice(9))) && !(d.session && skipSid.has(d.session)));
  const ok = await w(async () => { for (let i = 0; i < docs.length; i += 12) await Promise.all(docs.slice(i, i + 12).map(([p, d]) => S.store.set(p, d))) });
  if (ok) toast(skipSid.size ? `샘플을 넣음. ${[...skipSid].map(fmtDate).join(', ')}은 이미 경기가 있어서 건너뜀.` : '샘플 데이터를 넣음.');
}
function listCol(path) { return new Promise(res => { let un = null, done = false; const t = setTimeout(() => { if (!done) { done = true; try { un && un() } catch { } res([]) } }, 4000);
  un = S.store.watchCol(path, docs => { if (done) return; done = true; clearTimeout(t); setTimeout(() => { try { un && un() } catch { } }, 0); res(docs) }, null, () => { if (!done) { done = true; res([]) } }) }) }
function freeDate(from) { let d = from || today(); const x0 = () => { const x = new Date(d + 'T00:00'); x.setDate(x.getDate() + 1); d = `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}` }; while (S.sessions[d]) x0(); return d }
const SIM = { apply: ['신청접수', 'apply'], captain: ['도우미 지정', 'captain'], draft: ['드래프트', 'draft'], trade: ['팀원조정', 'trade'] };
function vtDoc(kind) {
  const pool = Object.entries(S.players).filter(([, p]) => !isOut(p)).map(([id]) => id);
  if (pool.length < 12) { toast('회원이 12명 이상 있어야 가상 테스트를 할 수 있음.'); return null }
  const tmr = new Date(); tmr.setDate(tmr.getDate() + 1); const d = freeDate(`${tmr.getFullYear()}-${p2(tmr.getMonth() + 1)}-${p2(tmr.getDate())}`);
  const mix = [...pool].sort(() => Math.random() - .5); const n = Math.min(18, mix.length - mix.length % 3); const pick = mix.slice(0, n);
  const now = Date.now(); const base = { simKind: kind, date: d, time: '21:00', venue: '용산 아이파크몰 The Base 7구장', evpw: '', notice: DEFAULTS.notice || '', capacity: 18, no: 0,
    captainTokens: { A: null, B: null, C: null }, order: [...K3], picks: [], pending: null, timing: { ...DEF_TIMING }, mom: {}, practice: true, vt: true, createdAt: now,
    teams: Object.fromEntries(KEYS.map(k => [k, { players: [], colorName: null }])), captains: { A: null, B: null, C: null } };
  let doc;
  if (kind === 'mm') { const d0 = freeDate(today()); const teams = {}, captains = {}; const per = n / 3; ['RED', 'BLUE', 'WHITE'].forEach((c, i) => { const ps = pick.slice(i * per, (i + 1) * per); teams[K3[i]] = { players: ps, colorName: c }; captains[K3[i]] = ps[0] });
    return [d0, { ...base, date: d0, simKind: 'mm', applyOpen: shiftDate(d0, DEFAULTS.openDays, DEFAULTS.openTime), applyClose: shiftDate(d0, DEFAULTS.closeDays, DEFAULTS.closeTime), capacity: n, stage: 'trade', draftStatus: 'done', applicants: pick, waitlist: [], teams, captains }] }
  if (kind === 'apply') { const aps = mix.slice(0, 12);
    doc = { ...base, applyOpen: today() + 'T00:00', applyClose: d + 'T18:00', stage: 'apply', draftStatus: 'ready', applicants: [], waitlist: [], p0: [mix[12]].filter(Boolean), ops: [],
      apps: aps.map((pid, i) => ({ k: 'sim' + i, pid, uid: 'sim', at: now - (12 - i) * 60000 })) } }
  else { const closed = { applyOpen: shiftDate(d, 6, '13:00'), applyClose: shiftDate(d, 2, '20:00') }; const per = n / 3;
    if (kind === 'captain') doc = { ...base, ...closed, capacity: n, stage: 'captain', draftStatus: 'ready', applicants: pick, waitlist: [], apps: pick.map((pid, i) => ({ k: 'sim' + i, pid, uid: 'sim', at: now - (n - i) * 60000 })) };
    else if (kind === 'draft') doc = { ...base, ...closed, capacity: n, stage: 'draft', draftStatus: 'ready', applicants: pick, waitlist: [], captains: { A: pick[0], B: pick[1], C: pick[2] },
      room: { open: true, A: { in: true, at: now }, B: { in: true, at: now }, C: { in: true, at: now }, admin: { in: true, name: S.me || '운영진', at: now } } };
    else { const teams = {}, captains = {}; ['RED', 'BLUE', 'WHITE'].forEach((c, i) => { const ps = pick.slice(i * per, (i + 1) * per); teams[K3[i]] = { players: ps, colorName: c }; captains[K3[i]] = ps[0] });
      doc = { ...base, ...closed, capacity: n, stage: 'trade', draftStatus: 'done', applicants: pick, waitlist: [], teams, captains } } }
  return [d, doc]
}
async function clearPractice(kind) {
  const sids = Object.entries(S.sessions).filter(([, s]) => s.practice && (!kind || s.simKind === kind)).map(([id]) => id); if (!sids.length) { toast('지울 연습 데이터가 없음.'); return }
  if (!confirm(`연습 경기 ${sids.length}개(${sids.map(fmtDate).join(', ')})와 그 경기의 신청, 드래프트, 채팅, 경기 기록을 모두 지울까요?`)) return;
  const chats = []; for (const sid of sids) for (const c of await listCol(sp(sid) + '/chat')) chats.push(sp(sid) + '/chat/' + c.id);
  const targets = [...chats, ...Object.entries(S.events).filter(([, e]) => sids.includes(e.session)).map(([id]) => 'events/' + id), ...Object.entries(S.matches).filter(([, m]) => sids.includes(m.session)).map(([id]) => 'matches/' + id), ...sids.map(id => 'sessions/' + id)];
  if (await w(async () => { for (const t of targets) await S.store.del(t) }, '연습 데이터를 모두 지움.')) { S.mmPick = null; if (sids.includes(S.sid)) S.sid = null; S.planSel = null; render() }
}
async function clearSample() {
  if (!confirm('샘플 데이터(가상 회원, 경기, 기록)를 모두 지울까요? 직접 입력한 데이터는 남음.')) return;
  const sids = Object.entries(S.sessions).filter(([, s]) => s.sample).map(([id]) => id);
  const targets = [...Object.entries(S.events).filter(([, e]) => e.sample || sids.includes(e.session)).map(([id]) => 'events/' + id),
    ...Object.entries(S.matches).filter(([, m]) => m.sample || sids.includes(m.session)).map(([id]) => 'matches/' + id),
    ...sids.map(id => 'sessions/' + id), ...Object.entries(S.players).filter(([, p]) => p.sample).map(([id]) => 'players/' + id),
    ...Object.entries(S.contacts || {}).filter(([, c]) => c.sample).map(([id]) => 'contacts/' + id)];
  const ok = await w(async () => { for (let i = 0; i < targets.length; i += 12) await Promise.all(targets.slice(i, i + 12).map(p => S.store.del(p))) });
  if (ok) toast(`샘플 데이터 ${targets.length}건을 지움.`);
}

/* ── 0.6.95 가상 테스트: 서버에 아무것도 만들지 않고, 이 기기 화면 안에서만 경기 한 개를 띄워 각 단계 화면을 눌러 봄 ──
   S.vt = { sid, kind, doc, m: 경기, e: 기록, col: 하위 모음(채팅 · 신청 대기열), w: 하위 모음 구독 }
   가상 경기와 관련된 저장은 이 기기 메모리에만 반영하고, 그 밖의 저장(실제 데이터 · 알림 등)은 가상 테스트 중에는 하지 않음 */
const vtClone = d => d == null ? null : JSON.parse(JSON.stringify(d));
function vtKind(p, d) { if (!S.vt) return null; p = String(p || '');
  const ms = /^sessions\/([^/]+)(\/.*)?$/.exec(p); if (ms && ms[1] === S.vt.sid) return ms[2] ? 'sub' : 'sess';
  if (/^(pres\/|accessLog)/.test(p)) return 'pass';
  const mm = /^(matches|events)(?:\/(.+))?$/.exec(p); if (mm) { const id = mm[2], box = mm[1] === 'matches' ? S.vt.m : S.vt.e; if (d?.session === S.vt.sid || (id && (box[id] || id.startsWith(S.vt.sid)))) return mm[1][0] }
  return 'drop' }
function vtGet(k, p) { const id = p.split('/').pop(); if (k === 'sess') return S.vt.doc; if (k === 'm' || k === 'e') return S.vt[k][id]; return S.vt.col[p.slice(0, p.lastIndexOf('/'))]?.[id] }
function vtPut(k, p, d) { const id = p.split('/').pop(); const cl = vtClone(d);
  if (k === 'sess') { if (!cl) { vtEnd(); return } S.vt.doc = cl; S.sessions[S.vt.sid] = cl }
  else if (k === 'm' || k === 'e') { const live = { ...(k === 'm' ? S.matches : S.events) }; if (cl) { S.vt[k][id] = cl; live[id] = cl } else { delete S.vt[k][id]; delete live[id] } if (k === 'm') S.matches = live; else S.events = live } /* 새 객체로 바꿔야 경기 목록 캐시(sessMatches)가 갱신됨 */
  else { const c = p.slice(0, p.lastIndexOf('/')); const o = S.vt.col[c] ||= {}; if (cl) o[id] = cl; else delete o[id]; vtNotify(c) }
  renderSoon() }
function vtList(c) { return Object.entries(S.vt?.col[c] || {}).map(([id, d]) => ({ id, ...vtClone(d) })) }
function vtNotify(c) { for (const [cb, opt] of S.vt?.w[c] || []) { let L = vtList(c); if (opt?.order) L = L.sort((a, b) => (a[opt.order] || 0) - (b[opt.order] || 0)).slice(-(opt.limit || 100)); try { cb(L) } catch (e) { console.error(e) } } }
function vtDrop() { if (Date.now() - (S.vtToast || 0) > 2500 && Date.now() - (S.lastTap || 0) < 1500) { S.vtToast = Date.now(); toast('가상 테스트 중이라 실제 데이터에는 저장하지 않음.') } }
function vtPatch(d, ops) { const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b); const at = path => { const ks = path.split('.'); let o = d; for (let i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]] } return [o, ks[ks.length - 1]] };
  Object.entries(ops.set || {}).forEach(([k, v]) => { const [o, key] = at(k); o[key] = v });
  Object.entries(ops.union || {}).forEach(([k, v]) => { const [o, key] = at(k); const arr = Array.isArray(o[key]) ? o[key] : []; v.forEach(x => { if (!arr.some(y => eq(x, y))) arr.push(x) }); o[key] = arr });
  Object.entries(ops.remove || {}).forEach(([k, v]) => { const [o, key] = at(k); if (Array.isArray(o[key])) o[key] = o[key].filter(y => !v.some(x => eq(x, y))) }); return d }
function vtWrap() { const st = S.store; if (!st || st.__vt) return; st.__vt = 1;
  const W = (m, fn) => { const f = st[m]; if (typeof f !== 'function') return; st[m] = (...a) => { const k = vtKind(a[0], m === 'set' || m === 'add' ? a[1] : null); if (!k || k === 'pass' || (k === 'drop' && (m === 'get' || m === 'query' || m === 'watchCol'))) return f.apply(st, a); return fn(k, ...a) } };
  W('set', async (k, p, d) => { if (k === 'drop') return vtDrop(); vtPut(k, p, d) });
  W('update', async (k, p, d) => { if (k === 'drop') return vtDrop(); const cur = vtGet(k, p); if (!cur) throw Object.assign(new Error('not-found'), { code: 'not-found' }); const n = vtClone(cur); for (const [kk, v] of Object.entries(d)) setDotted(n, kk, v); vtPut(k, p, n) });
  W('add', async (k, p, d) => { const id = 'vt' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); if (k === 'drop') { vtDrop(); return id } vtPut(k, p + '/' + id, d); return id });
  W('del', async (k, p) => { if (k === 'drop') return vtDrop(); vtPut(k, p, null) });
  W('txn', async (k, p, fn) => { if (k === 'drop') { vtDrop(); return } const nd = fn(vtClone(vtGet(k, p))); if (nd == null) throw new Error('aborted'); vtPut(k, p, nd) });
  W('patch', async (k, p, ops) => { if (k === 'drop') return vtDrop(); const cur = vtGet(k, p); if (!cur) throw Object.assign(new Error('not-found'), { code: 'not-found' }); vtPut(k, p, vtPatch(vtClone(cur), ops)) });
  W('get', async (k, p) => vtClone(vtGet(k, p)));
  W('query', async (k, p, where) => { const L = k === 'm' || k === 'e' ? Object.entries(S.vt[k]).map(([id, d]) => ({ id, ...vtClone(d) })) : vtList(p); return L.filter(d => (where || []).every(([f, op, v]) => op === '==' ? d[f] === v : op === '>=' ? d[f] >= v : true)) });
  W('watchCol', (k, p, cb, opt) => { if (k !== 'sub') return () => { }; const ent = [cb, opt]; (S.vt.w[p] ||= []).push(ent); setTimeout(() => vtNotify(p), 0); const vt = S.vt; return () => { const a = vt.w[p] || []; const i = a.indexOf(ent); if (i >= 0) a.splice(i, 1) } });
  { const q = st.query; if (typeof q === 'function') st.query = (p, where) => { if (S.vt && (p === 'matches' || p === 'events') && (where || []).some(w => w[0] === 'session' && w[2] === S.vt.sid)) return Promise.resolve(Object.entries(S.vt[p[0]]).map(([id, d]) => ({ id, ...vtClone(d) }))); return q.call(st, p, where) } }
  { const sf = st.stamp; if (typeof sf === 'function') st.stamp = () => S.vt ? Date.now() : sf.call(st) } }
function vtStart(kind) { if (S.vt) vtEnd(true); const r = vtDoc(kind); if (!r) return; const [d, doc] = r;
  S.vt = { sid: d, kind, doc, m: {}, e: {}, col: {}, w: {} }; S.sessions[d] = doc; S.sid = d; S.planSel = d; S.dIn = null; S.sheet = null;
  if (kind === 'mm') { S.mmPick = d; S.tab = 'mm' } else { S.tab = 'run'; S.step = SIM[kind][1] }
  try { S.unsubChat && S.unsubChat() } catch { } S.unsubChat = null; S.chat = []; S.chatSid = null; watchChat();
  toast(`가상 테스트 시작: ${kind === 'mm' ? '경기모드' : SIM[kind][0]}. 저장되지 않음.`); render(); window.scrollTo(0, 0) }
function vtEnd(quiet) { const v = S.vt; if (!v) return;
  /* 0.6.109 가상 경기에 예약해 둔 휘슬 · 알림을 모두 취소 (끝낸 뒤에도 하프타임 · 종료 휘슬이 울리던 문제) */
  Object.keys(v.m).forEach(id => { try { whOff(id, true) } catch { } try { const m = S.matches[id]; if (m && CAP()?.LocalNotifications) nativeSchedule({ ...m, id }, timing(S.sessions[v.sid] || {}), false) } catch { } delete S.schedSig?.[id] });
  if (S.mmSid === v.sid) S.mmSid = null; if (S.fs) { try { fsExit() } catch { } S.fs = false } if (S.openMatch && v.m[S.openMatch]) S.openMatch = null;
  S.vt = null; delete S.sessions[v.sid]; const M0 = { ...S.matches }, E0 = { ...S.events }; Object.keys(v.m).forEach(id => delete M0[id]); Object.keys(v.e).forEach(id => delete E0[id]); S.matches = M0; S.events = E0;
  if (S.sid === v.sid) { S.sid = null; try { S.unsubChat && S.unsubChat() } catch { } S.unsubChat = null; S.chat = []; S.chatSid = null } if (S.mmPick === v.sid) S.mmPick = null; S.step = null; S.dIn = null; S.sheet = null;
  if (!quiet) { S.tab = S.admin ? 'settings' : 'mhome'; S.setv = 'practice'; toast('가상 테스트를 끝냄.'); render(); window.scrollTo(0, 0) } }
function vtBar() { let b = document.getElementById('vtbar'); if (!S.vt) { b && b.remove(); document.body.classList.remove('vt-on'); return }
  if (!b) { b = document.createElement('div'); b.id = 'vtbar'; document.body.appendChild(b) } document.body.classList.add('vt-on');
  const n = S.vt.kind === 'mm' ? '경기모드' : SIM[S.vt.kind][0]; const html = `<span>🧪<br>가상<br>테스트</span><small>${n} · 저장 안 됨</small><button data-act="vtend" aria-label="가상 테스트 끝내기">끝내기</button>`; if (b.innerHTML !== html) b.innerHTML = html }
