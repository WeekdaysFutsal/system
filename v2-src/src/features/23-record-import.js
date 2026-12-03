/* ───────── record import (paste) ───────── */
const CMAP = { '흰': 'WHITE', '화': 'WHITE', '검': 'BLACK', '블': 'BLACK', '파': 'BLUE', '빨': 'RED', '레': 'RED', '노': 'YELLOW', '옐': 'YELLOW', '초': 'GREEN', '그': 'GREEN' };
function colorWord(w) { w = (w || '').trim(); const up = w.toUpperCase(); const p = PALETTE.find(x => up.startsWith(x.name)); if (p) return p.name; return CMAP[w[0]] || null }
function parseRecord(txt) {
  const sec = {}; let cur = null;
  for (const raw of txt.split(/\r?\n/)) { const l = raw.trim(); if (!l) continue; const m = l.match(/^\[(.+?)\]\s*(.*)$/);
    if (m) { cur = m[1].replace(/\s/g, ''); sec[cur] = sec[cur] || []; if (m[2]) sec[cur].push(m[2]); continue } if (cur) sec[cur].push(l) }
  const pick = (...keys) => { const k = Object.keys(sec).find(x => keys.some(y => x.includes(y))); return k ? sec[k] : [] };
  const names = lines => lines.join(' ').split(/[\s,]+/).map(x => x.trim()).filter(x => x && x !== '없음');
  const teams = []; for (const l of pick('팀')) { const m = l.match(/^(\S+)(?:\s+(\S+))?\s*[:：]\s*(.+)$/); if (!m) continue; const col = colorWord(m[2] || m[1]) || colorWord(m[1]); if (col) teams.push({ color: col, players: names([m[3]]) }) }
  const results = []; for (const l of pick('결과')) { const m = l.match(/^(\S+)\s+(\d+)\s+(\d+)\s+(\S+)$/); if (m) { const a = colorWord(m[1]), b = colorWord(m[4]); if (a && b) results.push({ home: a, hg: +m[2], ag: +m[3], away: b }) } }
  return { ops: names(pick('운영')), res: names(pick('예약')), t1: names(pick('1순위')), t2: names(pick('2순위')), t3: names(pick('3순위')), wait: names(pick('대기')), late: names(pick('마감', '취소')), teams, results };
}
function importTemplate() {
  return `[경기운영] 없음
[경기장 예약자] 김바우

[1순위]
손효석 이도형 김민혁 손준민 안준영 이호열
박종현 지유균

[2순위 참확정]
김민준 강인호 한준호 윤창민 이준현 양성필
이정욱 이태명 이건

[대기]
도현우 고광원 권순업 문태웅

[마감취소]
김동준

[팀] (맨 앞 이름이 주장)
파 BLUE: 김민혁 이도형 안준영 한준호 윤창민 이정욱
검 BLACK: 이준현 김바우 박종현 강인호 양성필 손효석
흰 WHITE: 이태명 김민준 지유균 손준민 이호열 이건

[경기결과]
흰 0 0 검
파 0 2 검
파 1 5 흰
파 2 1 검
흰 0 1 검
흰 4 1 파
흰 1 1 검
파 1 0 검
파 3 3 흰`;
}
async function importRecord(f) {
  const r = parseRecord(f.text); const sid = f.date;
  if (r.teams.length !== 3) { toast('[팀] 칸에 세 팀(색: 이름들)을 적어 주세요.'); return false }
  if (!r.results.length) { toast('[경기결과]를 찾지 못했어요.'); return false }
  const tcol = r.teams.map(t => t.color); const bad = r.results.find(x => !tcol.includes(x.home) || !tcol.includes(x.away)); if (bad) { toast(`결과의 색(${bad.home}/${bad.away})이 팀 색과 맞지 않아요.`); return false }
  if (S.sessions[sid] && !confirm(`${fmtDate(sid)} 경기 기록이 이미 있어요. 붙여넣은 내용으로 바꿀까요? (기존 대진과 골 기록은 지워져요)`)) return false;
  const id = async n => await ensurePlayer(n); const ids = async arr => { const o = []; for (const n of arr) { const x = await id(n); if (x && !o.includes(x)) o.push(x) } return o };
  const ops = await ids(r.ops), res = await ids(r.res), t1 = await ids(r.t1), t2 = await ids(r.t2), t3 = await ids(r.t3), wait = await ids(r.wait), late = await ids(r.late);
  const K = {}; const teams = {}; const captains = {};
  for (let i = 0; i < 3; i++) { const k = KEYS[i]; K[r.teams[i].color] = k; const ps = await ids(r.teams[i].players); teams[k] = { players: ps, colorName: r.teams[i].color }; captains[k] = ps[0] || null }
  const applicants = [...new Set([...res, ...ops, ...t1, ...t2, ...t3])]; const at0 = new Date(sid + 'T12:00').getTime();
  const tierOf = p => t1.includes(p) ? 1 : t3.includes(p) ? 3 : 2;
  const apps = applicants.filter(p => !res.includes(p) && !ops.includes(p)).concat(wait).map((p, i) => ({ k: 'imp' + i, pid: p, uid: 'import', at: at0 + i * 1000, tier: tierOf(p) }));
  const doc = { date: sid, time: f.time || DEFAULTS.time, venue: f.venue || DEFAULTS.venue, evpw: '', notice: DEFAULTS.notice || '', capacity: +f.capacity || DEFAULTS.capacity || 18,
    applyOpen: shiftDate(sid, DEFAULTS.openDays, DEFAULTS.openTime), applyClose: shiftDate(sid, DEFAULTS.closeDays, DEFAULTS.closeTime),
    stage: 'match', draftStatus: 'done', applicants, waitlist: wait, apps, p0: res, ops, late: Object.fromEntries(late.map(p => [p, at0])),
    captains, captainTokens: { A: null, B: null, C: null }, order: [...K3], picks: [], pending: null, teams, timing: DEF_TIMING, mom: {}, no: S.sessions[sid]?.no || 0, imported: true, createdAt: Date.now() };
  return await w(async () => {
    for (const [eid, e] of Object.entries(S.events)) if (e.session === sid) await S.store.del('events/' + eid);
    for (const m of sessMatches(sid)) await S.store.del(mp(m.id));
    await S.store.set(sp(sid), doc);
    let ev = 0;
    for (let i = 0; i < r.results.length; i++) { const x = r.results[i]; const n = i + 1; const mid = `${sid}_${n}`; const hk = K[x.home], ak = K[x.away];
      await S.store.set(mp(mid), { session: sid, n, round: Math.floor(i / 3) + 1, slot: i % 3 + 1, home: hk, away: ak, status: 'done', timer: { running: false, acc: 605, startedAt: 0 }, endedAt: at0 + n });
      for (const [tk, g] of [[hk, x.hg], [ak, x.ag]]) for (let j = 0; j < g; j++) { ev++; await S.store.set(`events/imp${sid.replace(/-/g, '')}e${String(ev).padStart(3, '0')}`, { session: sid, match: mid, team: tk, scorer: null, assist: null, og: false, sec: 60 * (j + 1), half: 'h1', at: at0 + ev }) } }
  }, `${fmtDate(sid)} 경기 기록을 넣었어요.`);
}
function importSheet() {
  const f = S.imp || (S.imp = { date: Object.keys(S.sessions).filter(id => id <= today() && !sessMatches(id).length).sort().pop() || today(), time: '21:00', venue: '용산 7구장', capacity: 18, text: importTemplate() });
  return `<h4>경기 기록 붙여넣기${ib(`정리해 둔 지난 경기 기록을 붙여넣으면 경기 기록으로 저장돼요. [팀] 칸은 "색 이름: 선수들" 형식이고, 맨 앞 이름이 주장이에요. 경기결과는 "흰 0 0 검"처럼 한 줄에 한 경기예요. 득점자는 비워 두고, 나중에 경기진행 → 경기에서 채울 수 있어요.`)}</h4>
  <div class="panel"><div class="field grid2c"><label>날짜<input class="inp" type="date" value="${esc(f.date)}" data-in="impf" data-f="date"></label><label>시간<input class="inp" type="time" value="${esc(f.time)}" data-in="impf" data-f="time"></label></div>
  <div class="field grid2c"><label>장소<input class="inp" type="text" value="${esc(f.venue)}" list="venue-list" data-in="impf" data-f="venue"></label><label>정원<input class="inp" type="number" value="${f.capacity}" data-in="impf" data-f="capacity"></label></div>
  <div class="field"><label>기록<textarea class="inp" style="min-height:300px;font-size:14px" data-in="impf" data-f="text">${esc(f.text)}</textarea></label></div></div>
  <div class="row" style="margin-top:12px"><button class="btn primary" data-act="impgo">기록 저장</button></div>`;
}

