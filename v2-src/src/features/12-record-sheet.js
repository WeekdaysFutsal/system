/* ───────── 기록 시트(구글 시트) 연동: 경기 기록은 시트, 실시간 데이터는 Firebase ───────── */
// 시트 주소: 운영모드 → 설정에서 바꿀 수 있어요 (Firebase meta/sheet). 비어 있으면 config.js 값
const sheetCfg = () => S.meta?.sheet || {};
const sheetUrl = () => String(sheetCfg().exec || CFG.recordSheet || '').trim();
const sheetView = () => String(sheetCfg().view || CFG.recordSheetView || '').trim();
const sheetLink = (cls = 'btn sm') => sheetView() ? `<a class="${cls} sheetlink" href="${esc(sheetView())}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>시트 원본 열기<span class="ext">↗</span></a>` : '';
const sheetKey = () => load('sheetKey', '');
async function sheetGet(q) { if (!sheetUrl()) throw new Error('시트 주소가 없어요'); const r = await fetch(sheetUrl() + '?' + new URLSearchParams(q)); const j = await r.json(); if (!j.ok) throw new Error(j.error || '시트 오류'); return j.data }
async function sheetPost(body) { if (!sheetUrl()) throw new Error('시트 주소가 없어요'); const r = await fetch(sheetUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: sheetKey(), ...body }) }); const j = await r.json(); if (!j.ok) throw new Error(j.error || '시트 오류'); return j.result }
// 시트에 있는 기록 읽기 (기기에 10분 저장)
function loadSheetRec(force) { if (!sheetUrl() || (S.sheetRecP && !force)) return; const c = load('sheetRec', null); if (c && !force) { S.sheetRec = c.d; if (Date.now() - c.at < 6e5) { S.sheetRecP = Promise.resolve(); return } }
  S.sheetRecP = sheetGet({ action: 'all' }).then(d => { S.sheetRec = d; save('sheetRec', { at: Date.now(), d }); render() }).catch(() => { }) }
function sheetAttNamed() { const out = {}; (S.sheetRec?.attendance || []).forEach(r => { if (!r.date || !r.name) return; (out[r.date] ??= []); if (!out[r.date].includes(r.name)) out[r.date].push(r.name) }); return out }
// 한 경기(날짜)의 기록 묶음
function sheetPayload(sid) { const s = S.sessions[sid]; if (!s) return null; const ms = sessMatches(sid); const nm = id => pname(id) || '';
  const rosters = []; KEYS.forEach(k => { const t = team(s, k); teamPlayers(s, k).forEach(pid => { const pk = (s.picks || []).findIndex(x => x.p === pid); rosters.push({ team: k, color: t.name, pid, name: nm(pid), captain: captainOf(s, k) === pid, pickNo: pk >= 0 ? pk + 1 : '' }) }) });
  const caps = new Set(KEYS.map(k => captainOf(s, k)).filter(Boolean));
  const attendance = attPids(s).map(pid => ({ pid, name: nm(pid), type: caps.has(pid) ? '주장' : (s.duty?.ball || []).includes(pid) ? '공당' : (s.duty?.drink || []).includes(pid) ? '물당' : '참석' }));
  const matches = ms.map(m => { const [a, b] = score(m); return { id: m.id, n: m.n, round: m.round || '', home: team(s, m.home).name, away: team(s, m.away).name, homeScore: a, awayScore: b, status: m.status } });
  const events = Object.entries(S.events).filter(([, e]) => e.session === sid).map(([id, e]) => ({ id, match: e.match, team: team(s, e.team).name, scorerId: e.scorer || '', scorer: e.scorer ? nm(e.scorer) : '', assistId: e.assist || '', assist: e.assist ? nm(e.assist) : '', ownGoal: !!e.og, minute: e.sec ? Math.floor(e.sec / 60) : '' }));
  const names = a => (a || []).map(nm).join(', ');
  return { session: { date: sid, no: s.no || '', time: s.time || '', venue: s.venue || '', capacity: s.capacity || '', stage: s.stage || '', players: attPids(s).length, ball: names(s.duty?.ball), drink: names(s.duty?.drink), park: names(s.parkWin) }, rosters, attendance, matches, events } }
async function sheetSyncDate(sid) { const p = sheetPayload(sid); if (!p) return; return sheetPost({ action: 'batch', ops: [{ action: 'saveSession', session: p.session, rosters: p.rosters, attendance: p.attendance }, { action: 'saveMatches', date: sid, matches: p.matches }, { action: 'saveEvents', date: sid, events: p.events }] }) }
// 운영진 기기: 경기 기록이 바뀌면 조용히 시트에 저장 (같은 내용은 다시 안 보냄)
function sheetAutoSync() { if (!S.admin || !sheetUrl() || !sheetKey() || S.ready < 3) return; clearTimeout(S.sheetT); S.sheetT = setTimeout(async () => { const t = today(); const H = load('sheetHash', {});
  for (const sid of Object.keys(S.sessions)) { const s = S.sessions[sid]; if (sid > t || !(s.stage === 'match' || s.draftStatus === 'done')) continue; const p = sheetPayload(sid); if (!p || (!p.matches.length && !p.rosters.length)) continue;
    const h = JSON.stringify(p).length + ':' + [...JSON.stringify(p)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 0); if (H[sid] === h) continue;
    try { await sheetSyncDate(sid); H[sid] = h; save('sheetHash', H); S.sheetLast = Date.now() } catch (e) { S.sheetErr = e.message; break } } }, 4000) }
// 물당 영수증은 구글 드라이브에 저장해요 (Firebase 용량 절약). 운영진이 만든 '영수증 업로드' Apps Script 웹 앱으로 올려요
const rcptCfg = () => S.meta?.receipt || {};
const rcptOn = () => !!(rcptCfg().exec && rcptCfg().token);
const rcptThumb = id => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1600`;
async function rcptUpload(sid, pid, dataUrl, no) { const r = await fetch(rcptCfg().exec, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'upload', token: rcptCfg().token, sid, pid, name: (pname(pid) || pid) + (no ? '_' + no : ''), data: dataUrl }) }); const j = await r.json(); if (!j.ok) throw new Error(j.error || '드라이브 업로드 실패'); return j }
const RCPT_MANIFEST = JSON.stringify({ timeZone: 'Asia/Seoul', dependencies: { enabledAdvancedServices: [{ userSymbol: 'YouTube', version: 'v3', serviceId: 'youtube' }] }, exceptionLogging: 'STACKDRIVER', runtimeVersion: 'V8', oauthScopes: ['https://www.googleapis.com/auth/drive', 'https://www.googleapis.com/auth/youtube.readonly'], webapp: { executeAs: 'USER_DEPLOYING', access: 'ANYONE_ANONYMOUS' } }, null, 2);
function rcptScript(token) { return `// WD_FUTSAL 물당 영수증 → 구글 드라이브 저장용 (새 Apps Script 프로젝트에 그대로 붙여 넣으세요)
const TOKEN = '${token}';
const FOLDER = 'WD_FUTSAL 영수증';
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.token !== TOKEN) return out({ ok: false, error: '토큰이 맞지 않아요' });
    if (b.action === 'upload') {
      const m = String(b.data || '').match(/^data:(image\\/[a-z+]+);base64,(.+)$/);
      if (!m) return out({ ok: false, error: '이미지가 아니에요' });
      const bytes = Utilities.base64Decode(m[2]);
      if (bytes.length > 4 * 1024 * 1024) return out({ ok: false, error: '사진이 너무 커요' });
      const sub = folder(String(b.sid || '기타').replace(/[^0-9-]/g, ''), folder(FOLDER, DriveApp.getRootFolder()));
      const name = String(b.sid) + '_' + String(b.name || b.pid).replace(/[\\/:*?"<>|]/g, '') + '.jpg';
      const old = sub.getFilesByName(name); while (old.hasNext()) old.next().setTrashed(true);
      const f = sub.createFile(Utilities.newBlob(bytes, m[1], name));
      f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return out({ ok: true, id: f.getId(), url: f.getUrl() });
    }
    if (b.action === 'ping') return out({ ok: true, yt: typeof YouTube !== 'undefined' });
    if (b.action === 'yt') return out(ytLists(String(b.ch || ''), String(b.kw || '').toLowerCase()));
    return out({ ok: false, error: '알 수 없는 요청' });
  } catch (err) { return out({ ok: false, error: String(err) }) }
}
function doGet() { return out({ ok: true, app: 'wd-receipts' }) }
// 처음 한 번(또는 서비스를 추가한 뒤) 편집기에서 이 함수를 선택해 실행 → 권한 허용
function authorize() { DriveApp.getRootFolder(); if (typeof YouTube !== 'undefined') YouTube.Channels.list('id', { forHandle: 'Express_Zilpung' }); return '권한 확인 완료' }
// 유튜브 채널의 재생목록과 영상 제목 읽기 (서비스에 YouTube Data API v3 추가 필요)
function ytLists(ch, kw) {
  if (typeof YouTube === 'undefined') return { ok: false, error: 'YT_SERVICE' };
  let cid = ch.replace(/^@/, '');
  if (!/^UC[0-9A-Za-z_-]{20,}$/.test(cid)) { const c = YouTube.Channels.list('id', { forHandle: cid }); if (!c.items || !c.items.length) return { ok: false, error: '채널을 찾지 못했어요' }; cid = c.items[0].id }
  const lists = []; let pt;
  do { const r = YouTube.Playlists.list('snippet', { channelId: cid, maxResults: 50, pageToken: pt });
    (r.items || []).forEach(p => { if (!kw || p.snippet.title.toLowerCase().indexOf(kw) >= 0) lists.push({ id: p.id, t: p.snippet.title, v: [] }) }); pt = r.nextPageToken } while (pt);
  lists.forEach(l => { let q; do { const r = YouTube.PlaylistItems.list('snippet,status', { playlistId: l.id, maxResults: 50, pageToken: q });
    (r.items || []).forEach(i => { const s = i.snippet; if (s.resourceId && s.resourceId.videoId && (!i.status || i.status.privacyStatus !== 'private')) l.v.push([s.resourceId.videoId, s.title]) }); q = r.nextPageToken } while (q) });
  return { ok: true, cid: cid, lists: lists };
}
function folder(n, parent) { const it = parent.getFoldersByName(n); return it.hasNext() ? it.next() : parent.createFolder(n) }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON) }` }
function rcptCard() { if (!S.admin) return ''; const c = rcptCfg(); const on = rcptOn(); const left = S.rcptLeft;
  return `<h2>물당 영수증 저장${ib('영수증 사진을 Firebase 대신 운영진 구글 드라이브의 “WD_FUTSAL 영수증” 폴더에 경기별로 저장해요. Firebase 용량을 쓰지 않아요.')}</h2><div class="panel pad sheetcard">
    <div class="sc-row"><span>저장 위치</span><b>${on ? '☁️ 구글 드라이브' : '⚠️ Firebase (드라이브 연결 전)'}</b>${on ? '<button class="btn sm" data-act="rcptping">연결 확인</button>' : ''}</div>
    <div class="sc-row"><span>업로드 주소</span><b class="url">${c.exec ? esc(c.exec.replace(/^https:\/\//, '').replace(/(.{30}).+(.{10})$/, '$1…$2')) : '<em>없음</em>'}</b><button class="btn sm" data-act="rcptsetup">${c.exec ? '다시 설정' : '연결하기'}</button></div>
    ${on ? `<div class="sc-row"><span>예전 영수증</span><b>${left == null ? '<em>확인 전</em>' : left ? `Firebase에 ${left}장` : '모두 드라이브로 옮겼어요'}</b><button class="btn sm" data-act="rcptmigrate" ${left === 0 || S.rcptBusy ? 'disabled' : ''}>${S.rcptBusy ? esc(S.rcptBusy) : left == null ? '확인' : '드라이브로 옮기기'}</button></div>` : ''}</div>` }
function rcptSetupSheet() { const tok = S.rcptTok || (S.rcptTok = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6));
  return `<h4>☁️ 영수증을 구글 드라이브에 저장하기</h4><ol class="rs-steps">
    <li><a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener"><b>script.google.com</b></a>에서 <b>새 프로젝트</b>를 만들어요 (운영진 구글 계정).</li>
    <li>아래 <b>코드 복사</b>를 눌러 편집기 내용을 지우고 붙여 넣은 뒤 저장해요.</li>
    <li><b>프로젝트 설정(⚙)</b> → <b>“appsscript.json” 매니페스트 파일 표시</b> 체크 → 편집기의 <b>appsscript.json</b> 내용을 지우고 아래 <b>설정 파일 복사</b>로 붙여 넣고 저장 (드라이브·유튜브 권한).</li>
    <li>위쪽 함수 선택에서 <b>authorize</b>를 고르고 <b>실행</b> → 권한 검토 → 허용.</li>
    <li><b>배포 → 새 배포 → 웹 앱</b> · 실행: <b>나</b> · 액세스: <b>모든 사용자</b> → 배포 → 권한 허용.</li>
    <li>나온 <b>웹 앱 URL</b>(…/exec)을 아래에 붙여 넣고 저장해요.</li></ol>
    <div class="row stack2"><button class="btn" data-act="rcptcopy">📋 코드 복사</button><button class="btn" data-act="rcptcopy" data-f="m">⚙ 설정 파일 복사</button></div>
    <div class="field" style="margin-top:12px"><label for="rc-url">웹 앱 URL</label><input id="rc-url" class="inp" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(rcptCfg().exec || '')}"></div>
    <button class="btn primary block" data-act="rcptsave">저장하고 연결 확인</button>` }
