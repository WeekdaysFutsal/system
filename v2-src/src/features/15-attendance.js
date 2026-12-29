/* ───────── 출석 현황 ───────── */
function attPids(s) { const ps = new Set(); KEYS.forEach(k => (s.teams?.[k]?.players || []).forEach(p => p && ps.add(p))); if (!ps.size) (s.applicants || []).forEach(p => p && ps.add(p)); return [...ps] }
function attFind(n) { const id = findPlayer(n); if (id) return id; const k = normName(String(n).replace(/\(M\)|\d+/gi, '')); if (!k) return null; const hit = Object.entries(S.players).filter(([, p]) => normName(String(p.name || '').replace(/\(M\)|\d+/gi, '')) === k); return hit.length === 1 ? hit[0][0] : null }
function attUp() { return S.meta?.att || {} } // 업로드한 지난 출석 기록 { dates: {날짜: [pid]}, base: {pid: 횟수}, baseTotal }
function attEntries(period) { const t = today(); const up = attUp().dates || {}; const E = {};
  Object.keys(S.sessions).forEach(id => { const s = S.sessions[id]; if (id <= t && (s.stage === 'match' || s.imported)) { const ps = attPids(s); if (ps.length) E[id] = ps } });
  loadSheetRec(); const seed = sheetAttNamed(); const nm0 = attUp().named || {}; const nm = {}; Object.keys(seed).forEach(d => { if (!up[d] && !nm0[d]) nm[d] = seed[d] }); Object.assign(nm, nm0);
  [...new Set([...Object.keys(up), ...Object.keys(nm)])].forEach(d => { if (d > t || E[d]) return; const ps = new Set((up[d] || []).filter(p => S.players[p])); (nm[d] || []).forEach(n => { const id = attFind(n); if (id) ps.add(id) }); if ((up[d] || []).length || (nm[d] || []).length) E[d] = [...ps] });
  let ids = Object.keys(E).sort();
  if (period !== 'all') { const y = seasonOf(period); ids = ids.filter(id => id.startsWith(y)) }
  return { ids, E } }
function attRows(period, noGuest) { const { ids, E } = attEntries(period); const m = {}; ids.forEach(id => E[id].forEach(p => (m[p] ??= []).push(id)));
  const up = attUp(); const useBase = period === 'all'; const base = useBase ? (up.base || {}) : {}; const total = ids.length + (useBase ? (+up.baseTotal || 0) : 0);
  const pids = new Set([...Object.keys(m), ...Object.keys(base).filter(p => S.players[p]), ...Object.keys(S.players).filter(id => !['guest', 'dormant', 'left', 'expelled'].includes(mstatus(S.players[id])))]);
  const rows = [...pids].filter(id => S.players[id] && !(noGuest && mstatus(S.players[id]) === 'guest')).map(id => { const a = m[id] || []; const b = +base[id] || 0; let st = 0; for (let i = ids.length - 1; i >= 0 && a.includes(ids[i]); i--) st++; const n = a.length + b;
    return { id, n, base: b, rate: total ? Math.min(1, n / total) : 0, last: a[a.length - 1] || '', dates: a, streak: st, guest: mstatus(S.players[id]) === 'guest' } });
  rows.sort((x, y) => y.n - x.n || (y.last > x.last ? 1 : y.last < x.last ? -1 : 0) || pname(x.id).localeCompare(pname(y.id), 'ko'));
  let rk = 0, prev = -1; rows.forEach((r, i) => { if (r.n !== prev) { rk = i + 1; prev = r.n } r.rank = rk }); return { ids, rows, total } }
/* 지난 출석 기록 붙여넣기: ① 표(첫 줄 날짜, 각 줄 이름+O/X) ② 날짜 줄(날짜 이름 이름…) ③ 요약(이름 횟수) */
function attDate(t) { t = String(t || '').trim().replace(/[년월]/g, '.').replace(/일/g, '').replace(/\s+/g, ''); let m = t.match(/^(\d{2,4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})\.?$/); let y, mo, d;
  if (m) { y = +m[1]; if (y < 100) y += 2000; mo = +m[2]; d = +m[3] } else { m = t.match(/^(\d{1,2})[.\-\/](\d{1,2})\.?$/); if (!m) return null; mo = +m[1]; d = +m[2]; y = +today().slice(0, 4); if (`${y}-${p2(mo)}-${p2(d)}` > today()) y-- }
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null; return `${y}-${p2(mo)}-${p2(d)}` }
function attParse(text, total) { const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean); const res = { kind: '', dates: {}, base: {}, unknown: new Set(), baseTotal: 0 }; if (!lines.length) return res;
  const split = l => l.includes('\t') ? l.split('\t') : l.includes(',') ? l.split(',') : l.split(/\s+/); const pid = n => { n = String(n || '').trim(); if (!n) return null; const id = findPlayer(n); if (!id) res.unknown.add(n); return id };
  const head = split(lines[0]).map(x => x.trim()); const hd = head.slice(1).map(attDate);
  if (hd.filter(Boolean).length >= 1 && hd.filter(Boolean).length >= hd.length / 2) { res.kind = 'table'; const yes = /^(o|ㅇ|○|●|◯|v|✓|✔|y|yes|1|출|출석|참|참석|true)$/i;
    lines.slice(1).forEach(l => { const cs = split(l).map(x => x.trim()); const id = pid(cs[0]); if (!id) return; hd.forEach((d, i) => { if (d && yes.test(cs[i + 1] || '')) (res.dates[d] ??= []).push(id) }) }); return res }
  if (attDate(split(lines[0])[0])) { res.kind = 'dates'; lines.forEach(l => { const cs = split(l).map(x => x.trim()).filter(Boolean); const d = attDate(cs[0]); if (!d) return; cs.slice(1).forEach(n => { const id = pid(n); if (id && !(res.dates[d] ??= []).includes(id)) res.dates[d].push(id) }) }); return res }
  res.kind = 'summary'; res.baseTotal = Math.max(0, +total || 0); lines.forEach(l => { const cs = split(l).map(x => x.trim()).filter(Boolean); const num = cs.find(x => /^\d+$/.test(x)); const nm = cs.filter(x => !/^\d+$/.test(x)).join(''); if (!num || !nm) return; const id = pid(nm); if (id) res.base[id] = +num }); return res }
/* 엑셀(.xlsx) 읽기: 외부 라이브러리 없이 압축을 풀고 시트 XML을 읽음 */
async function readXlsx(buf) { const u8 = new Uint8Array(buf), dv = new DataView(buf); let eocd = -1; for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break }
  if (eocd < 0) throw new Error('엑셀 파일이 아님'); const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true); const files = {};
  for (let k = 0; k < n; k++) { const meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)); files[name] = { meth, csz, lo }; p += 46 + nl + xl + cl }
  const get = async name => { const f = files[name]; if (!f) return null; const ds = f.lo + 30 + dv.getUint16(f.lo + 26, true) + dv.getUint16(f.lo + 28, true); const raw = u8.subarray(ds, ds + f.csz);
    if (f.meth === 0) return new TextDecoder().decode(raw); const s = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return await new Response(s).text() };
  const X = t => new DOMParser().parseFromString(t || '<x/>', 'application/xml'); const ss = [...X(await get('xl/sharedStrings.xml')).getElementsByTagName('si')].map(e => e.textContent);
  const wb = X(await get('xl/workbook.xml')), rel = X(await get('xl/_rels/workbook.xml.rels')); const rmap = {}; [...rel.getElementsByTagName('Relationship')].forEach(r => rmap[r.getAttribute('Id')] = r.getAttribute('Target'));
  const out = []; for (const sh of wb.getElementsByTagName('sheet')) { const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'); let tg = rmap[rid] || ''; tg = tg.replace(/^\/?xl\//, ''); const doc = X(await get('xl/' + tg)); const rows = [];
    for (const c of doc.getElementsByTagName('c')) { const ref = c.getAttribute('r') || ''; const m = ref.match(/^([A-Z]+)(\d+)$/); if (!m) continue; let col = 0; for (const ch of m[1]) col = col * 26 + ch.charCodeAt(0) - 64; const row = +m[2] - 1; const t = c.getAttribute('t'); const v = c.getElementsByTagName('v')[0]?.textContent;
      let val = t === 's' ? ss[+v] : t === 'inlineStr' ? c.textContent : t === 'b' ? v === '1' : t === 'str' ? v : v != null && v !== '' ? +v : null; (rows[row] ??= [])[col - 1] = val }
    out.push({ name: sh.getAttribute('name'), rows }) } return out }
function attFromSheets(sheets) { const res = { kind: 'xlsx', dates: {}, named: {}, unknown: new Set(), sheets: [], base: {}, baseTotal: 0 }; const yes = /^(o|ㅇ|○|●|◯|v|✓|✔|y|1|출|출석|참|참석|주|당|true)$/i;
  const toD = v => { if (typeof v === 'number' && v > 30000 && v < 70000) { const d = new Date(Date.UTC(1899, 11, 30) + v * 864e5); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}` } return typeof v === 'string' ? attDate(v) : null };
  const pick = sheets.filter(s => /출결|출석/.test(s.name) && !/용어|설정|test/i.test(s.name)); for (const sh of (pick.length ? pick : sheets.filter(s => !/test/i.test(s.name)))) { const R = sh.rows; let hi = -1, dcols = []; for (let i = 0; i < Math.min(R.length, 15); i++) { const ds = (R[i] || []).map((v, j) => [j, toD(v)]).filter(x => x[1]); if (ds.length >= 3) { hi = i; dcols = ds; break } } if (hi < 0) continue;
    const first = dcols[0][0]; let nc = 0, best = -1; for (let j = 0; j < first; j++) { const cnt = R.slice(hi + 1).filter(r => typeof r?.[j] === 'string' && r[j].trim()).length; if (cnt > best) { best = cnt; nc = j } }
    const yr = {}; dcols.forEach(([, d]) => yr[d.slice(0, 4)] = (yr[d.slice(0, 4)] || 0) + 1); const Y = Object.entries(yr).sort((a, b) => b[1] - a[1])[0][0]; const got = {};
    R.slice(hi + 1).forEach(r => { const raw = r?.[nc]; if (typeof raw !== 'string') return; if (/총인원|표기법|^\s*[(\-]/.test(raw)) return; const nm = raw.replace(/\(M\)|\(m\)|\d+|\?/g, '').trim(); if (!nm) return;
      dcols.forEach(([j, d]) => { const v = r[j]; if ((typeof v === 'number' && v > 0) || (typeof v === 'string' && yes.test(v.trim()))) (got[d] ??= new Set()).add(nm) }) });
    let used = 0; Object.entries(got).forEach(([d, set]) => { const dd = d.slice(0, 4) === Y ? d : Y + d.slice(4); used++; set.forEach(nm => { const id = attFind(nm); if (id) { if (!(res.dates[dd] ??= []).includes(id)) res.dates[dd].push(id) } else { res.unknown.add(nm); if (!(res.named[dd] ??= []).includes(nm)) res.named[dd].push(nm) } }) });
    if (used) res.sheets.push(`${sh.name} ${used}경기`) }
  return res }
function attImpSheet() { const st = S.attImp || {}; const r = st.res; const up = attUp(); const nd = new Set([...Object.keys(up.dates || {}), ...Object.keys(up.named || {})]).size, nb = Object.keys(up.base || {}).length;
  return `<h4>⬆ 지난 출석 기록 올리기${ib(`엑셀·구글시트에서 복사해서 붙여넣으면 됨. 아래 세 가지 형식을 자동으로 알아봄.`)}</h4>
  <div class="panel pad att-fmt"><b>① 출석표</b> 첫 줄에 날짜, 각 줄에 이름과 O/X (1, ✓, 출석도 됨)<pre>이름	9.1	9.14	9.28\n김일	O		O\n이이	O	O	O</pre>
    <b>② 날짜별 명단</b> 줄마다 날짜와 그날 온 사람<pre>2026.09.01 김일 이이 박삼\n2026.09.14 이이 정오</pre>
    <b>③ 횟수 요약</b> 이름과 출석 횟수 (날짜 없이 합계만 있을 때)<pre>김일 12\n이이 15</pre></div>
  <div class="panel pad att-file"><b>📄 엑셀 파일로 올리기</b>${ib(`출석부 엑셀(.xlsx)을 고르면 '출결' 시트들을 읽어서 날짜별로 넣음. 이름 뒤 생년월일·(M) 표시는 자동으로 빼고 맞춤.`)}<input type="file" id="att-file" accept=".xlsx"></div>
  <label class="field"><span>또는 붙여넣기</span><textarea id="att-txt" class="inp" rows="8" placeholder="여기에 붙여넣기">${esc(st.text || '')}</textarea></label>
  <label class="field"><span>③ 요약일 때 전체 경기 수 (출석률 계산용)</span><input id="att-tot" class="inp" type="number" min="0" value="${esc(st.total || '')}" placeholder="예: 20"></label>
  <div class="row"><button class="btn" data-act="attparse">확인하기</button></div>
  ${r ? `<div class="panel pad att-prev"><b>${{ xlsx: `엑셀 파일(${esc(st.fname || '')})을`, table: '① 출석표로', dates: '② 날짜별 명단으로', summary: '③ 횟수 요약으로' }[r.kind] || '알 수 없는 형식. 예시를 확인하기'}${r.kind ? ' 읽음' : ''}</b>${r.kind === 'xlsx' ? `<p class="muted" style="margin:4px 0 0">${r.sheets.map(esc).join(' · ') || '출결 시트를 찾지 못함'}</p>` : ''}
    <p>${r.kind === 'summary' ? `${Object.keys(r.base).length}명의 출석 횟수 · 전체 경기 ${r.baseTotal || '(입력 안 함)'}회` : `${new Set([...Object.keys(r.dates), ...Object.keys(r.named || {})]).size}경기 · 출석 ${Object.values(r.dates).reduce((a, b) => a + b.length, 0) + Object.values(r.named || {}).reduce((a, b) => a + b.length, 0)}건 (${Object.keys(r.dates).sort()[0] || '-'} ~ ${Object.keys(r.dates).sort().slice(-1)[0] || '-'})`}</p>
    ${r.unknown.size && r.kind === 'xlsx' ? `<p class="warn">ℹ️ 지금 회원 명단에 없는 이름 ${r.unknown.size}명도 이름으로 저장해 둠. 나중에 같은 이름으로 회원을 추가하면 자동으로 출석이 이어짐: ${[...r.unknown].slice(0, 20).map(esc).join(', ')}${r.unknown.size > 20 ? ' …' : ''}</p>` : ''}${r.unknown.size && r.kind !== 'xlsx' ? `<p class="warn">⚠️ 회원 명단에 없는 이름 ${r.unknown.size}개는 빼고 저장함: ${[...r.unknown].slice(0, 12).map(esc).join(', ')}${r.unknown.size > 12 ? ' …' : ''}</p>` : ''}
    <button class="btn primary block" data-act="attsave" ${(r.kind === 'summary' ? Object.keys(r.base).length : Object.keys(r.dates).length + Object.keys(r.named || {}).length) ? '' : 'disabled'}>저장하기</button></div>` : ''}
  ${nd || nb ? `<div class="panel pad" style="margin-top:10px"><b>지금 올라가 있는 기록</b><p class="muted" style="margin:4px 0 8px">${nd ? `날짜별 ${nd}경기` : ''}${nd && nb ? ' · ' : ''}${nb ? `횟수 요약 ${nb}명 (전체 ${up.baseTotal || 0}경기)` : ''}</p><button class="btn sm danger" data-act="attclear">올린 기록 모두 지우기</button></div>` : ''}
  ${ibm(`같은 날짜를 다시 올리면 새 내용으로 바뀜. 앱에서 진행한 경기와 날짜가 겹치면 앱 기록이 우선. 횟수 요약은 '전체' 기간에만 더해짐.`)}` }
function attPersonSheet(id) { const { rows, total } = attRows('all'); const r = rows.find(x => x.id === id) || { n: 0, rate: 0, dates: [], base: 0 }; const md = d => { const [y, mm, dd] = d.split('-'); return `${y.slice(2)}.${+mm}.${+dd}` };
  return `<h4>${esc(pname(id))} 출석 현황</h4><div class="att-me"><div class="am-top"><span>전체 출석</span><b>${r.n}<small>/${total}경기</small></b><em>${Math.round(r.rate * 100)}%</em></div><div class="att-bar big"><i style="width:${Math.round(r.rate * 100)}%"></i></div>
    <div class="am-sub">${r.last ? `최근 출석 ${fmtDate(r.last)}` : '날짜가 있는 출석 기록이 없음'}${r.streak > 1 ? ` · 🔥 ${r.streak}경기 연속` : ''}${r.base ? ` · 이전 기록 ${r.base}회 포함` : ''}</div></div>
    ${r.dates.length ? `<b class="dk">참석한 경기 ${r.dates.length}회</b><div class="att-dates list">${r.dates.slice().reverse().map(d => `<span>${md(d)}</span>`).join('')}</div>` : ''}` }
/* 주장 이력: 팀이 확정된 지난 경기(오늘 포함)에서 주장을 맡은 날. 가상 테스트 경기는 뺌. 최근 날짜가 앞 */
function capMap() { const t = today(), M = {}; Object.keys(S.sessions).sort().reverse().forEach(id => { const s = S.sessions[id]; if (!s || s.practice || id > t || !(s.stage === 'match' || s.imported)) return; KEYS.forEach(k => { const p = captainOf(s, k); if (p) (M[p] ??= []).push({ sid: id, k }) }) }); return M }
const ymd = d => { const [y, m, dd] = d.split('-'); return `${y.slice(2)}.${+m}.${+dd}` };
const capTxt = L => L?.length ? `${CAPC} ${rxMd(L[0].sid)} · ${L.length}회` : '주장 없음';
function capLine(id, CM) { return id ? `<button class="capl${CM[id] ? '' : ' no'}" data-act="caph" data-id="${id}" aria-label="${esc(pname(id))} 주장 이력 보기">${capTxt(CM[id])}</button>` : '' } // 이름 아래 최근 주장 (운영모드 신청자 명단)
// 팀·도우미 「주장」 팝업: 신청자(선발)의 주장 현황. 주장을 안 해 본 사람 → 맡은 지 오래된 사람 순
function capStat(s) { const CM = capMap(); const L = byName([...selSet(s)].filter(id => S.players[id])).sort((a, b) => (CM[a]?.[0].sid || '').localeCompare(CM[b]?.[0].sid || '')); const no = L.filter(id => !CM[id]).length; return { L, CM, no } }
function capStatBox(s) { const { L, CM, no } = capStat(s); if (!L.length) return '<p class="hp-empty">아직 신청자가 없음</p>';
  return `<div class="cst"><div class="cst-h"><b>신청자 주장 현황</b><small>${L.length}명 중 ${no}명은 주장 없음 · 맡은 지 오래된 순</small></div><div class="cst-g">${L.map(id => { const k = TK(s).find(t => s.captains?.[t] === id); return `<button class="cst-i${k ? ' on' : ''}" data-act="caph" data-id="${id}" aria-label="${esc(pname(id))} 주장 이력 보기"><b>${esc(pname(id))}${k ? `<i>${k}팀 주장</i>` : ''}</b><small class="${CM[id] ? '' : 'no'}">${capTxt(CM[id])}</small></button>` }).join('')}</div></div>` }
function capSheet(id) { const L = capMap()[id] || []; const last = L[0]?.sid; const past = Object.keys(S.sessions).filter(d => { const s = S.sessions[d]; return d <= today() && !s.practice && (s.stage === 'match' || s.imported) && attPids(s).includes(id) }); const since = last ? past.filter(d => d > last).length : 0;
  return `<h4>${esc(pname(id))} 주장 이력</h4><div class="att-me"><div class="am-top"><span>주장</span><b>${L.length}<small>회 / 9월 22일 이후 참가 ${past.length}경기</small></b></div>
    <div class="am-sub">${last ? `최근 주장 ${fmtDate(last)} · ${since ? `그 뒤 ${since}경기 참가` : '그 뒤 참가한 경기 없음'}` : '아직 주장을 맡은 기록이 없음'}</div></div>
    ${L.length ? `<ul class="caph">${L.map(({ sid, k }) => { const s = S.sessions[sid]; const r = isComplete(sid) ? standings(sid).find(x => x.k === k)?.rank : 0; return `<li><span class="caph-d"><b>${ymd(sid)}</b><small>${s.no ? s.no + '회 · ' : ''}${esc((venueTxt(s) || '').replaceAll('용산 아이파크몰 ', ''))}</small></span>${tag(team(s, k))}<em>${r ? (r === 1 ? '🏆 1위' : r + '위') : '-'}</em></li>` }).join('')}</ul>` : ''}
    ${ibm('앱에서 팀을 확정한 경기만 셈 (2026년 9월 22일부터). 그 전 경기는 누가 주장이었는지 기록이 없음.')}` }
/* 개인 승률: 경기를 끝까지 마친 날 중 우리 팀이 그날 1위(공동 1위 포함)를 한 날의 비율 */
const WIN_MIN = 3; // 이 경기일 수 미만이면 순위에서 빼고 아래에 따로 보임
/* 기록실 개인 순위(승률·승점·득점) 공통: 앱 사용을 시작한 2026-09-22 이후 끝난 경기만 셈. 경기 수 = 그 사람이 참가한 경기(경기일) 수 */
const APP_START = '2026-09-22';
/* 시즌: 매년 1월 1일에 새 시즌이 시작됨. 기록실은 시즌(연도) 드롭다운으로 봄 */
const curSeason = () => today().slice(0, 4);
const seasonOf = v => /^\d{4}$/.test(v || '') ? v : curSeason();
function seasonSel(cur, years, key) { const Y = [...new Set([...years, curSeason()])].sort().reverse(); return `<label class="season-sel"><span class="sr">시즌</span><select class="inp" data-in="season" data-k="${key}" aria-label="시즌 선택">${Y.map(y => `<option value="${y}" ${y === cur ? 'selected' : ''}>${y} 시즌</option>`).join('')}</select></label>` }
const rankYears = () => [...new Set(Object.keys(S.sessions).filter(id => id >= APP_START && id <= today()).map(id => id.slice(0, 4)))];
function recSids(period) { const t = today(); const y = period === 'all' ? '' : seasonOf(period);
  return Object.keys(S.sessions).filter(id => (!y || id.startsWith(y)) && id <= t && id >= APP_START && isComplete(id)).sort() }
// 경기 진행 화면에서 골을 기록한 경기일
const isGuest = id => mstatus(S.players[id]) === 'guest'; // 게스트는 기록실 개인 기록(출석·승점·승률·득점)에서 뺌
function teamGames(sid, k) { return sessMatches(sid).filter(x => x.status === 'done' && (x.home === k || x.away === k)).length } // 그날 그 팀이 뛴 경기 수
function rateRows(period) {
  const ids = recSids(period); const m = {};
  ids.forEach(sid => { const s = S.sessions[sid]; const st = standings(sid); KEYS.forEach(k => { const rk = (st.find(r => r.k === k) || {}).rank; teamPlayers(s, k).forEach(pid => { if (!S.players[pid] || isGuest(pid)) return; const r = m[pid] ??= { id: pid, n: 0, w: 0, days: [] }; r.n++; if (rk === 1) r.w++; r.days.push({ sid, rk: rk || 0, tn: team(s, k).name }) }) }) });
  const rows = Object.values(m).map(r => ({ ...r, rate: r.n ? r.w / r.n : 0, ok: r.n >= WIN_MIN }));
  rows.sort((x, y) => (y.ok - x.ok) || (y.rate - x.rate) || (y.w - x.w) || (y.n - x.n) || pname(x.id).localeCompare(pname(y.id), 'ko'));
  let rk = 0, pv = null; rows.forEach((r, i) => { if (!r.ok) { r.rank = 0; return } const key = r.rate + '/' + r.w; if (key !== pv) { rk = i + 1; pv = key } r.rank = rk }); return { ids, rows } }
/* 개인 승점: 경기를 끝까지 마친 날마다 내가 뛴 팀의 그날 순위로 승점을 받음. 3팀 이상 1위 3 · 2위 1 · 그 아래 0 / 2팀 1위 3 · 2위 0 (공동 순위는 같은 점수) */
function dayPts(rk, nt) { return rk === 1 ? 3 : rk === 2 && nt >= 3 ? 1 : 0 }
function winRows(period) {
  const ids = recSids(period); const m = {};
  ids.forEach(sid => { const s = S.sessions[sid]; const st = standings(sid); const ks = KEYS.filter(k => teamPlayers(s, k).length); const nt = ks.length; ks.forEach(k => { const rk = (st.find(r => r.k === k) || {}).rank || 0; const pt = dayPts(rk, nt); const gn = teamGames(sid, k); teamPlayers(s, k).forEach(pid => { if (!S.players[pid] || isGuest(pid)) return; const r = m[pid] ??= { id: pid, n: 0, gn: 0, pts: 0, r1: 0, r2: 0, c3: 0, c1: 0, c0: 0, days: [] }; r.n++; r.gn += gn; r.pts += pt; if (rk === 1) r.r1++; else if (rk === 2) r.r2++; if (pt === 3) r.c3++; else if (pt === 1) r.c1++; else r.c0++; r.days.push({ sid, rk, pt, nt, tn: team(s, k).name }) }) }) });
  const rows = Object.values(m).map(r => ({ ...r, avg: r.n ? r.pts / r.n : 0 }));
  rows.sort((x, y) => (y.pts - x.pts) || (y.r1 - x.r1) || (y.avg - x.avg) || pname(x.id).localeCompare(pname(y.id), 'ko'));
  let rk = 0, pv = null; rows.forEach((r, i) => { const key = r.pts + '/' + r.r1 + '/' + r.avg; if (key !== pv) { rk = i + 1; pv = key } r.rank = rk }); return { ids, rows } }
/* 경기당 평균 승점 순위: 승점 ÷ 뛴 경기일. WIN_MIN 경기 미만은 순위에서 빼고 아래에 따로 보임 */
const winBy = () => S.winBy === 'avg' ? 'avg' : 'pts';
function avgRows(period) {
  const { ids, rows: R } = winRows(period); const rows = R.map(r => ({ ...r, ok: r.n >= WIN_MIN }));
  rows.sort((x, y) => (y.ok - x.ok) || (y.avg - x.avg) || (y.pts - x.pts) || (y.r1 - x.r1) || pname(x.id).localeCompare(pname(y.id), 'ko'));
  let rk = 0, pv = null; rows.forEach((r, i) => { if (!r.ok) { r.rank = 0; return } const key = r.avg + '/' + r.pts + '/' + r.r1; if (key !== pv) { rk = i + 1; pv = key } r.rank = rk }); return { ids, rows } }
/* 개인 득점 순위: 경기 기록의 골(자책골 제외) 합계. 경기 수 = 내 팀이 뛴 끝난 경기(게임) 수. 같으면 경기당 골이 높은 순 */
function goalRows(period) {
  const sids = recSids(period); const m = {}; const g = id => m[id] ??= { id, g: 0, a: 0, n: 0, days: {} };
  sids.forEach(sid => { const s = S.sessions[sid]; KEYS.forEach(k => teamPlayers(s, k).forEach(pid => { if (S.players[pid] && !isGuest(pid)) g(pid).n++ })); sessEvents(s).forEach(e => { if (e.og) return; if (e.scorer && S.players[e.scorer] && !isGuest(e.scorer)) { const r = g(e.scorer); r.g++; r.days[sid] = (r.days[sid] || 0) + 1 } if (e.assist && S.players[e.assist]) g(e.assist).a++ }) });
  const rows = Object.values(m).filter(r => r.g).map(r => ({ ...r, gpd: r.n ? r.g / r.n : 0 }));
  rows.sort((x, y) => (y.g - x.g) || (y.gpd - x.gpd) || pname(x.id).localeCompare(pname(y.id), 'ko'));
  let rk = 0, pv = null; rows.forEach((r, i) => { const key = r.g + '/' + r.gpd; if (key !== pv) { rk = i + 1; pv = key } r.rank = rk }); return { sids, rows } }
/* 화면 상단 하위 메뉴 (모든 화면 공통 모양) */
function subnav(items, cur, act) { return `<nav class="subnav" role="tablist">${items.map(([k, n]) => `<button role="tab" data-act="${act}" data-k="${k}" aria-selected="${cur === k}">${n}</button>`).join('')}</nav>` }
function viewResults() { const rv = ['att', 'win', 'goal'].includes(S.resv) ? S.resv : 'res'; const tg = subnav([['res', '경기 결과'], ['att', '출석 현황'], ['win', rankMode() === 'rate' ? '개인 승률' : '개인 승점'], ['goal', '득점 순위']], rv, 'resv');
  const lk = S.admin && sheetView() ? `<div class="reslink">${sheetLink('linkbtn')}</div>` : ''; if (rv === 'att') return tg + lk + viewAttendance(); if (rv === 'win') return tg + viewWinRate(); if (rv === 'goal') return tg + viewGoalRank(); return tg + lk + viewResults0() }

function viewApplicants() { const s = cur(); const me = myPid(); const base = isBase(s); const c = classify(s); const frozen = s.stage !== 'apply';
  let rows = [...c.sel, ...c.wait];
  if (frozen) { const find = pid => c.rows.find(r => r.pid === pid) || { pid, n: '-', tier: 2 }; rows = [...(s.applicants || []).map(pid => ({ ...find(pid), sel: true })), ...(s.waitlist || []).map((pid, i) => ({ ...find(pid), sel: false, wn: i + 1 }))] }
  const byTime = S.apord === 'time'; if (byTime) rows = rows.slice().sort((a, b) => (a.auto ? 0 : 1) - (b.auto ? 0 : 1) || ((typeof a.n === 'number' ? a.n : 1e9) - (typeof b.n === 'number' ? b.n : 1e9)));
  const inList = new Set(rows.map(r => r.pid).filter(Boolean)); const late = Object.entries(s.late || {}).filter(([, v]) => v);
  const lateSet = new Set(late.map(([p0]) => p0)); const canc = Object.entries(s.cancels || {}).filter(([p0, v]) => v && !inList.has(p0) && !lateSet.has(p0));
  const off = [...late.map(([p0, t]) => ({ pid: p0, t, k: 'late' })), ...(S.admin ? canc.map(([p0, t]) => ({ pid: p0, t, k: 'cancel' })) : [])].filter(x => S.players[x.pid]).sort((a, b) => a.t - b.t);
  const mine = rows.find(r => r.pid && r.pid === me) || (!frozen && myApp(s) && rows.find(r => r.k === myApp(s).k));
  const myLine = mine ? `<div class="mypos ${mine.sel ? 'in' : 'wt'}">${mine.sel ? `✓ 나는 <b>선발</b>${base ? ` · ${TIER[mine.tier]}` : ''}${typeof mine.n === 'number' ? ` · ${mine.n}번째 신청` : mine.auto ? ' · 자동 신청' : ''}` : `⏳ 나는 <b>대기 ${mine.wn}번</b>${base ? ` · ${TIER[mine.tier]}` : ''}`}</div>` : '';
  const tr = r => `<tr class="${r.sel ? 'srow' : 'wrow'} ${mine && r === mine ? 'me' : ''}"><td class="num">${r.auto ? '자동' : r.n}</td><td class="nm"><b>${r.pid ? esc(pname(r.pid)) : '<i class="muted">이름 입력 대기</i>'}</b>${mine && r === mine ? '<i class="metag">나</i>' : ''}${!base && r.tier >= 3 ? `<button class="metag late" data-act="tierwhy" data-k="${esc(r.k)}" title="사유 보기">후순위</button>` : ''}</td><td class="num muted">${r.at ? fmtTSh(r.at) : '-'}</td>${base ? `<td><button class="tb ${tierCls(r.tier)} tbw" data-act="tierwhy" data-k="${esc(r.k)}" title="순위 사유 보기">${TIER[r.tier]}</button></td>` : ''}<td>${r.sel ? '<b class="ok">선발</b>' : `<b class="tw">대기 ${r.wn}</b>`}</td></tr>`;
  const cols = base ? 5 : 4;
  return '<div class="apwrap">' + backbar('홈으로') + myLine + `<h2>신청 현황<small>신청 ${rows.length}${s.capacity ? ' / ' + s.capacity : ''}명 · 선발 ${rows.filter(r => r.sel).length} · 대기 ${rows.filter(r => !r.sel).length}</small></h2>
  <div class="vtog" role="group" aria-label="정렬"><button class="btn sm${byTime ? '' : ' primary'}" data-act="apord" data-v="rank">순위순</button><button class="btn sm${byTime ? ' primary' : ''}" data-act="apord" data-v="time">신청순</button><small>${byTime ? '신청이 들어온 순서대로 보임.' : '선발 → 대기 순서로 보임.'}</small></div><div class="panel sheetwrap"><table class="grid aptbl"><colgroup><col class="c-n"><col class="c-nm"><col class="c-t">${base ? '<col class="c-r">' : ''}<col class="c-s"></colgroup><thead><tr><th>신청순</th><th>이름</th><th>신청 시각</th>${base ? '<th>순위</th>' : ''}<th>상태</th></tr></thead><tbody>
  ${rows.length ? (byTime ? rows.map(tr).join('') : (() => { const sel = rows.filter(r => r.sel), wt = rows.filter(r => !r.sel);
    return `<tr class="aphd in"><td colspan="${cols}">✅ 선발 ${sel.length}명</td></tr>${sel.map(tr).join('')}${wt.length ? `<tr class="apcut"><td colspan="${cols}"><span>✂ 여기까지 선발 · 아래는 대기</span></td></tr><tr class="aphd wt"><td colspan="${cols}">⏳ 대기 ${wt.length}명 <small>선발자가 취소하면 순서대로 올라감</small></td></tr>${wt.map(tr).join('')}` : ''}` })()) : `<tr><td colspan="${cols}" class="empty">아직 신청자가 없음.</td></tr>`}
  ${off.length ? `<tr class="offhd"><td colspan="${cols}">취소 ${off.length}명</td></tr>${off.map(x => `<tr class="offrow"><td class="num">-</td><td class="nm">${esc(pname(x.pid))}${x.pid === me ? '<i class="metag">나</i>' : ''}</td><td class="num muted">${fmtTSh(x.t)}</td>${base ? '<td></td>' : ''}<td>${x.k === 'late' ? '<b class="t3">마감 후 취소</b>' : s.cancelW?.[x.pid] ? '<b class="muted">대기 취소</b>' : '<b class="muted">취소</b>'}</td></tr>`).join('')}` : ''}
  </tbody></table></div>
  ${ibm(`${base ? '순위: 0순위 구장 예약자(직접 신청한 경우) → 1순위 직전 용산 경기 미참여 → 2순위 그 외 선착순 → 3순위 직전 경기(구장 상관없이) 마감 후 취소자 → 4순위 게스트. 1순위는 다른 구장 경기를 따지지 않음. 같은 순위 안에서는 신청 순서대로 선발됨. ' : '이 구장은 신청한 순서대로 선발하되, 직전 경기(구장 상관없이)에서 마감 후 취소한 사람은 뒤로, 게스트는 맨 뒤로 밀림. '}신청 시각은 서버에 도착한 시각. 취소한 시각은 이 버전부터 기록됨.`)}</div>` }
