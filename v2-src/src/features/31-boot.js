/* ───────── boot ───────── */
function watchChat() {
  if (S.chatSid === S.sid) return; S.unsubChat && S.unsubChat(); S.chat = []; S.chatSid = S.sid;
  if (!S.sid || !S.store) return; S.unsubChat = S.store.watchCol(sp(S.sid) + '/chat', docs => { S.chat = docs; render() }, { order: 'at', limit: 150 });
}
const ADMIN_TABS = ['manage', 'run', 'notice', 'members', 'settings'], MEMBER_TABS = ['draft', 'mhome', 'sched', 'results', 'mm', 'settings'];
function saveNav() { if (S.ready < 3) return; const n = { tab: S.tab, sid: S.sid, step: S.step, sub: S.sub, detail: S.detail, admin: S.admin };
  const k = JSON.stringify(n); if (k === S.lastNav) return; S.lastNav = k; try { sessionStorage.setItem('wf:nav', k) } catch { } save('nav', { ...n, at: Date.now() }) }
function restoreNav() {
  if (window.WF_FRESH) { if (S.adminOn) { S.adminOn = false; save('admin', false) } S.tab = 'mhome'; S.sub = null; S.detail = null; S.step = null; S.sid = null; return } // 앱을 새로 열면 항상 홈에서 시작
  let n = null; try { n = JSON.parse(sessionStorage.getItem('wf:nav') || 'null') } catch { } if (!n) { const l = load('nav', null); if (l && Date.now() - (l.at || 0) < 6 * 3600e3) n = l }
  if (!n || !!n.admin !== !!S.admin) return;
  if (!(S.admin ? ADMIN_TABS : MEMBER_TABS).includes(n.tab)) return;
  S.tab = n.tab; S.sid = n.sid || null; S.step = n.step || null; S.sub = n.sub || null; S.detail = n.detail || null;
}
function resumeCaptain() {
  if (S.admin) return; for (const [sid, l] of Object.entries(S.capLinks || {})) { const s = S.sessions[sid]; if (!s || s.draftStatus === 'done' && s.stage !== 'trade') continue;
    if (s.captainTokens?.[l.k] === l.t && (s.room?.open || s.draftStatus === 'live' || s.draftStatus === 'done') && sid >= today()) { if (S.tab !== 'settings') { S.sid = sid; S.tab = 'draft' } return } }
}
/* 모바일 키보드: 화면은 그대로 두고 입력창만 키보드 위로 */
(() => { const vv = window.visualViewport; if (!vv) return; const fix = () => { const kb = Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)); document.documentElement.style.setProperty('--kb', kb + 'px'); document.body.classList.toggle('kb-on', kb > 80) };
  vv.addEventListener('resize', fix); vv.addEventListener('scroll', fix);
  document.addEventListener('focusin', e => { if (e.target?.id === 'chatin') setTimeout(() => { if (document.body.classList.contains('dm-on')) window.scrollTo(0, 0); fix() }, 60) });
  document.addEventListener('focusout', e => { if (e.target?.id === 'chatin') setTimeout(fix, 120) }) })();
let lastDesk = null; window.addEventListener('resize', () => { placeBall(); const d = isDesk(); if (d !== lastDesk) { lastDesk = d; render() } else if (document.querySelector('.dmroot')) { fitPool(); placeBubbles(); placeBall(); const ab = document.querySelector('.appbar'); if (ab) document.documentElement.style.setProperty('--abh', ab.offsetHeight + 'px') } });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => { if (!isDesk()) e.preventDefault() }, { passive: false });
function goResult(id, dir) { const ids = pastSids(); const o = ids.indexOf(S.detail), n = ids.indexOf(id); S.rdAnim = dir || (n < o ? 'fromR' : 'fromL'); S.detail = id; render(); window.scrollTo(0, 0); setTimeout(() => { S.rdAnim = '' }, 350) }
/* pull-to-refresh (home-screen apps have no browser refresh) */
let ptr = null; const PTR_GO = 72;
function ptrEl() { let e = document.getElementById('ptr'); if (!e) { e = document.createElement('div'); e.id = 'ptr'; e.innerHTML = '<i>↓</i><span>당겨서 새로고침</span>'; document.body.appendChild(e) } return e }
function scrolledParent(t) { for (let el = t; el && el !== document.body; el = el.parentElement) { if (el.scrollTop > 0 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return true } return false }
document.addEventListener('touchstart', e => { ptr = null; if (e.touches.length !== 1 || S.sheet || S.fs || window.scrollY > 0) return; if (S.tab === 'mm' && ((S.mmSid && sessMatches(S.mmSid).some(m => m.status === 'live')))) return; const t = e.target; if (t.closest('.scrim,input,textarea,select,.mm-cd') || scrolledParent(t)) return;
  ptr = { y: e.touches[0].clientY, x: e.touches[0].clientX, d: 0 } }, { passive: true });
document.addEventListener('touchmove', e => { if (!ptr) return; const dy = e.touches[0].clientY - ptr.y, dx = e.touches[0].clientX - ptr.x;
  if (ptr.d === 0 && (Math.abs(dx) > Math.abs(dy) || dy < 0)) { ptr = null; return } if (window.scrollY > 0) { ptr = null; return }
  ptr.d = Math.max(0, dy); const el = ptrEl(); const pull = Math.min(110, ptr.d * .55); el.style.transform = `translate(-50%, ${pull}px)`; el.style.opacity = Math.min(1, ptr.d / 40);
  el.classList.toggle('ready', ptr.d * .55 >= PTR_GO); el.querySelector('span').textContent = ptr.d * .55 >= PTR_GO ? '놓으면 새로고침' : '당겨서 새로고침' }, { passive: true });
document.addEventListener('touchend', () => { if (!ptr) return; const go = ptr.d * .55 >= PTR_GO; ptr = null; const el = document.getElementById('ptr'); if (!el) return;
  if (go) { el.classList.add('loading'); el.querySelector('span').textContent = '새로고침 중…'; el.style.transform = 'translate(-50%, 70px)'; setTimeout(() => location.reload(), 250) }
  else { el.style.transform = 'translate(-50%, 0)'; el.style.opacity = 0; el.classList.remove('ready') } }, { passive: true });
let swX = null, swY = null, swT = 0, swMode = null;
const NOSWIPE = '.sheetwrap,.tblwrap,.pool,.namegrid,.mm-list,.cd-log,.msgs,.scrim,input,textarea,select,.cswatch,.ocards,.board-table,.aflow,.rflow,.planwrap .scgrid';
document.addEventListener('touchstart', e => { swX = null; if (e.touches.length !== 1) return; const t = e.target;
  if (t.closest('.rdswipe')) swMode = 'result'; else if (!S.sheet && S.tab !== 'mm' && !t.closest(NOSWIPE) && !t.closest('.tabs')) swMode = 'tab'; else return;
  swX = e.touches[0].clientX; swY = e.touches[0].clientY; swT = Date.now() }, { passive: true });
document.addEventListener('touchend', e => { if (swX == null) return; const dx = e.changedTouches[0].clientX - swX, dy = e.changedTouches[0].clientY - swY, dt = Date.now() - swT; swX = null;
  if (swMode === 'result') { if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return; const ids = pastSids(); const i = ids.indexOf(S.detail);
    if (dx < 0 && ids[i - 1]) goResult(ids[i - 1], 'fromR'); else if (dx > 0 && ids[i + 1]) goResult(ids[i + 1], 'fromL'); else if (dt < 700 && Math.abs(dx) >= 70) swipeTab(dx < 0 ? 1 : -1); return }
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8 || dt > 700) return; swipeTab(dx < 0 ? 1 : -1) }, { passive: true });
function swipeTab(dir) {
  if (isDesk() || (!S.admin && !S.auth)) return; const order = [...document.querySelectorAll('.tabs [data-act=tab]')].map(b => b.dataset.v); if (order.length < 2) return;
  const i = order.indexOf(S.tab); const j = i < 0 ? 0 : i + dir; if (j < 0 || j >= order.length) return;
  S.tab = order[j]; S.sub = null; S.detail = S.tab === 'results' ? S.detail : null; S.step = S.admin && S.tab === 'run' ? S.step : S.step; S.swAnim = dir > 0 ? 'fromR' : 'fromL'; render(); window.scrollTo(0, 0);
  setTimeout(() => { S.swAnim = '' }, 350);
}
(async function boot() {
  setTimeout(nativeSetup, 1500);
  S.auth = loadAuth();
  restoreNav();
  const q = new URLSearchParams(location.search);
  if (q.get('d') && q.get('c') && q.get('t')) { S.capLinks[q.get('d')] = { k: q.get('c'), t: q.get('t') }; save('caplinks', S.capLinks); S.sid = q.get('d'); S.tab = 'draft'; S.adminOn = S.adminOn && false; S.pendingLink = q.get('d'); history.replaceState(null, '', location.pathname) }
  render();
  let why = '';
  try { S.store = (window.claude && await artifactStore()) || (CFG.firebase?.apiKey ? await firebaseStore(CFG.firebase) : null); if (!S.store) why = 'config.js에 Firebase 설정값(apiKey 등)이 비어 있음.' }
  catch (e) { console.error(e); const c = e?.code || '';
    why = c === 'auth/operation-not-allowed' || c === 'auth/admin-restricted-operation' ? 'Firebase Authentication에서 익명 로그인이 꺼져 있음.'
      : c === 'auth/invalid-api-key' || c === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.' ? 'config.js의 apiKey 값이 올바르지 않음.'
      : c === 'auth/unauthorized-domain' ? `Firebase 승인된 도메인에 ${location.hostname}을 추가하기.`
      : `오류 코드: ${c || e?.message || '알 수 없음'}` }
  if (!S.store) { hideBoot(); S.err = '데이터 서버에 연결하지 못함. ' + why; S.ready = 3; render(); return }
  const onErr = e => { const c = e?.code || ''; hideBoot(); S.err = '데이터를 불러오지 못함. ' + (c === 'permission-denied' ? 'Firestore 규칙이 게시되지 않았거나 익명 로그인이 꺼져 있음.' : c === 'not-found' || /does not exist/i.test(e?.message || '') ? 'Firestore Database가 아직 만들어지지 않음.' : `오류 코드: ${c || e?.message || '알 수 없음'}`); S.ready = 3; render() };
  let posterT; const sub = (p, key) => { let first = true; S.store.watchCol(p, docs => { const o = {}; docs.forEach(d => { const { id, ...rest } = d; o[id] = rest }); if (key === 'players' && isTest()) o[TEST_PID] = TEST_P; if (key === 'players' && isMaster()) o[MASTER_PID] = MASTER_P; if (key === 'sessions' && S.vt) o[S.vt.sid] = S.vt.doc; S[key] = o; if (first) { first = false; S.ready++; if (S.ready === 3) { setTimeout(maybeSeed, 300); verifyAuth(); syncClock(); setInterval(syncClock, 5 * 60 * 1000) } }
    if (key === 'sessions' && !S.resumed) { S.resumed = true; if (!S.pendingLink) { if (S.sid && !S.sessions[S.sid]) S.sid = null; if (S.tab !== 'draft' || !myTeam(S.sessions[S.sid])) resumeCaptain() } }
    if (key === 'sessions' && S.pendingLink) { const sid = S.pendingLink; S.pendingLink = null; S.sid = S.sessions[sid] ? sid : null; if (!S.sessions[sid] || !myTeam(S.sessions[sid])) { toast('만료되었거나 잘못된 주장 링크. 운영진에게 새 링크를 받기.'); S.tab = 'mhome' } else toast(`${team(S.sessions[sid], myTeam(S.sessions[sid])).name} 주장으로 드래프트에 참여함.`) }
    if (key === 'sessions' && S.tab === 'notice' && S.admin) S.schedImg = {};
    if (key === 'sessions' && S.sid && (S.tab === 'notice' || S.sub === 'poster')) { clearTimeout(posterT); posterT = setTimeout(refreshPoster, 300) }
    renderSoon() }, null, onErr) };
  guardTest(); vtWrap(); sub('players', 'players'); sub('sessions', 'sessions'); const CUT = (() => { const d = new Date(); d.setDate(d.getDate() - 90); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` })(); S.cut = CUT;
  { let first = true; S.store.watchCol('matches', docs => { const o = { ...(S.oldMatches || {}) }; docs.forEach(d => { const { id, ...rest } = d; o[id] = rest }); if (S.vt) Object.assign(o, S.vt.m); S.matches = o; if (first) { first = false; S.ready++; if (S.ready === 3) { setTimeout(maybeSeed, 300); verifyAuth(); syncClock(); setInterval(syncClock, 5 * 60 * 1000) } } renderSoon() }, { where: [['session', '>=', CUT]] }, onErr) }
  S.store.watchCol('meta', docs => { const o = {}; docs.forEach(d => { const { id, ...r } = d; o[id] = r }); S.meta = o; try { const L = Object.keys(o).filter(k => /^bootbg(_\d+)?$/.test(k)).sort().map(k => o[k]?.img).filter(Boolean).slice(0, 5); const js = JSON.stringify(L); if (L.length) { if (localStorage.getItem('wf:bootbgs') !== js) localStorage.setItem('wf:bootbgs', js) } else localStorage.removeItem('wf:bootbgs'); localStorage.removeItem('wf:bootbg') } catch { } if (S.tab === 'notice' && S.admin) { S.schedImg = {}; refreshSchedule() } }, null, () => { });
  S.store.watchCol('events', docs => { const o = { ...(S.oldEvents || {}) }; docs.forEach(d => { const { id, ...rest } = d; o[id] = rest }); if (S.vt) Object.assign(o, S.vt.e); S.events = o; renderSoon() }, { where: [['session', '>=', S.cut]] }, onErr);
  if (!IS_ARTIFACT && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(WF_BASE + 'sw.js', { updateViaCache: 'none', scope: WF_BASE }).then(r => r.update()).catch(() => { });
})();

// 화면 확대·축소 잠금: 두 손가락 확대(iOS 사파리는 viewport 설정을 무시함) · PC Ctrl+휠 · Ctrl +/-/0
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault() }, { passive: false });
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
window.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault() }, { passive: false });
window.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0', '_'].includes(e.key)) e.preventDefault() });
