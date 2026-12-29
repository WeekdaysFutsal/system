/* ───────── rendering ───────── */
const DESK_Q = '(min-width:1024px) and (hover:hover) and (pointer:fine)';
function isDesk() { try { return matchMedia(DESK_Q).matches } catch { return false } }
function isTyping() { const a = document.activeElement; if (a && a.id === 'chatin') return false; /* 채팅 입력칸은 화면을 다시 그려도 그대로 남음 (mountChat) */ return a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /text|search|tel|password|number|time|datetime-local/.test(a.type))) && document.getElementById('app').contains(a) }
/* 0.6.139 채팅창은 #app 밖에 한 번만 만들어 두고 내용만 바꿈.
   예전에는 다른 사람이 지명·채팅할 때마다 입력칸과 보내기 버튼이 새로 만들어져, 누르는 순간 갱신되면 전송이 안 되고 한글 조합·키보드가 끊겼음 */
function mountChat() { let H = document.getElementById('chatHost'); if (!H) { H = document.createElement('div'); H.id = 'chatHost'; document.getElementById('app').after(H) }
  const nw = document.querySelector('#app .chatdock'), old = H.firstElementChild; if (!nw) { if (old) old.remove(); return } gBadges(nw); markDark(nw);
  const sig = d => S.sid + '|' + d.className + '|' + !!d.querySelector('#chatin') + '|' + !!d.querySelector('.cd-out'); const k = sig(nw);
  if (!old || H.dataset.k !== k) { const v = old?.querySelector('#chatin')?.value, f = document.activeElement?.id === 'chatin'; const same = H.dataset.sid === String(S.sid); nw.remove(); H.replaceChildren(nw); H.dataset.k = k; H.dataset.sid = String(S.sid); const n = nw.querySelector('#chatin'); if (n && same && v) n.value = v; if (n && f) n.focus({ preventScroll: true }); return }
  const a = old.querySelector('.cd-log'), b = nw.querySelector('.cd-log'); if (a && b && a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML;
  const i = old.querySelector('#chatin'), j = nw.querySelector('#chatin'); if (i && j && i.placeholder !== j.placeholder) i.placeholder = j.placeholder; nw.remove() }
window.addEventListener('error', e => { try { toast('오류가 생김: ' + (e.message || '알 수 없음')) } catch { } });
window.addEventListener('unhandledrejection', e => { try { console.error(e.reason); toast('처리 중 오류: ' + (e.reason?.message || e.reason?.code || '알 수 없음')) } catch { } });
/* ── 특별 인증(이벤트) ── */
const BOOT_T0 = performance.now();
/* 스타일 파일이 옛 버전이면(서버 반영 지연·폰 저장본) 최신 파일을 다시 받음 */
setTimeout(() => { try { const v = getComputedStyle(document.documentElement).getPropertyValue('--cssv').replace(/["'\s]/g, ''); if (false && v !== APP_VERSION) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `style.css?v=${APP_VERSION}&r=${Date.now()}`; document.head.appendChild(l); console.warn('style.css 다시 받기', v, '→', APP_VERSION) } } catch { } }, 1500);
function hideBoot() { const b = document.getElementById('boot'); if (!b || b.dataset.out) return; b.dataset.out = '1'; const wait = Math.max(0, 1100 - (performance.now() - BOOT_T0)); setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 500) }, wait) }
(() => { const im = document.querySelector('#boot img'); if (im) im.src = EMBLEM_SRC })();
let RENDER_Q = 0; function renderSoon() { if (RENDER_Q) return; RENDER_Q = requestAnimationFrame(() => { RENDER_Q = 0; render() }) }
/* 드래프트: 이름표가 주장 카드 안으로 날아 들어가는 애니메이션 */
function draftSnap() { if (S.flySnap && Date.now() - S.flySnap.at < 600) return; const pool = document.querySelectorAll('.namegrid [data-id]'); const stk = document.querySelectorAll('.seat [data-pid]'); if (!pool.length && !stk.length) { S.flySnap = null; return }
  const r = {}; pool.forEach(b => { const q = b.getBoundingClientRect(); if (q.width) r[b.dataset.id] = { x: q.left, y: q.top, w: q.width, h: q.height, cs: getComputedStyle(b) } }); S.flySnap = { at: Date.now(), pool: r, had: new Set([...stk].map(e => e.dataset.pid)) } }
function draftFly() { const snap = S.flySnap; S.flySnap = null; if (!snap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.seat [data-pid]').forEach(el => { const pid = el.dataset.pid, from = snap.pool[pid]; if (snap.had.has(pid) || !from) return; const to = el.getBoundingClientRect(); if (!to.width) return;
    const f = document.createElement('div'); f.className = 'flytag jf'; f.innerHTML = figHTML(pname(pid)); Object.assign(f.style, { left: from.x + 'px', top: from.y + 'px', width: from.w + 'px', height: from.h + 'px' });
    const seat = el.closest('.seat'); const tc = seat ? getComputedStyle(seat).getPropertyValue('--tc').trim() : ''; const ti = seat ? getComputedStyle(seat).getPropertyValue('--ti').trim() : ''; if (tc) { f.style.setProperty('--tc', tc); f.style.setProperty('--ti', ti || '#fff') } document.body.appendChild(f); setTimeout(() => f.classList.add('vest'), 280); el.style.visibility = 'hidden';
    const dx = to.left + to.width / 2 - (from.x + from.w / 2), dy = to.top + to.height / 2 - (from.y + from.h / 2), sc = Math.max(.45, Math.min(1.2, to.height / from.h)), lift = -Math.min(140, 60 + Math.abs(dx) * .15);
    const an = f.animate([{ transform: 'translate(0,0) scale(1) rotate(0deg)', offset: 0 }, { transform: `translate(${dx * .5}px,${dy * .5 + lift}px) scale(1.18) rotate(${dx > 0 ? 8 : -8}deg)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(${sc}) rotate(0deg)`, offset: 1 }], { duration: 720, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
    const done = () => { f.remove(); el.style.visibility = ''; el.animate?.([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }) }; an.onfinish = done; setTimeout(() => { if (f.isConnected) done() }, 1200) }) }
/* 채팅 말풍선: 최상위 레이어로 옮겨서 다른 요소에 가려지지 않게 */
function liftBubbles() { let L = document.getElementById('bubLayer'); if (!L) { L = document.createElement('div'); L.id = 'bubLayer'; L.setAttribute('aria-live', 'polite'); document.body.appendChild(L) } L.innerHTML = ''; S.bubA = [];
  document.querySelectorAll('#app .bubble').forEach(b => { const a = b.parentElement; b.remove(); L.appendChild(b); S.bubA.push({ a, b }) }); placeBubbles() }
function placeBubbles() { const vw = innerWidth, top0 = (document.querySelector('.appbar')?.offsetHeight || 0) + 4, placed = [];
  (S.bubA || []).forEach(({ a, b }) => { if (!a.isConnected) { b.remove(); return } let r = a.getBoundingClientRect(); if (!r.width && a.classList?.contains('hostbox')) r = document.querySelector('.dmroot .e-dhost')?.getBoundingClientRect() || r; /* 휴대폰 드래프트 방은 운영진 칸을 숨기므로 위쪽 「운영진 입장」 표시 아래에 띄움 */ if (!r.width) { b.style.display = 'none'; return } b.style.display = '';
    const w = b.offsetWidth, h = b.offsetHeight, cx = r.left + r.width / 2, left = Math.max(8, Math.min(vw - w - 8, cx - w / 2)); const toField = a.classList?.contains('hostbox') || !!a.closest?.('.tradehost'); let top = r.top - h - 10; const below = toField || top < top0; if (below) top = r.bottom + 10;
    for (let k = 0; k < 6; k++) { const hit = placed.find(q => left < q.l + q.w + 4 && left + w + 4 > q.l && top < q.t + q.h + 4 && top + h + 4 > q.t); if (!hit) break; top = below ? hit.t + hit.h + 6 : hit.t - h - 6 } placed.push({ l: left, t: top, w, h });
    b.classList.toggle('below', below); b.style.left = left + 'px'; b.style.top = top + 'px'; b.style.setProperty('--ax', Math.max(16, Math.min(w - 16, cx - left)) + 'px') }) }
window.addEventListener('scroll', () => { if (S.bubA?.length) placeBubbles(); if (S.ballK) placeBall() }, { passive: true, capture: true });
/* 차례 축구공: 차례인 팀 카드 위에서 통통 튀고, 차례가 넘어가면 다음 팀으로 패스 */
const BALL_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="#fff" stroke="#131C2B" stroke-width="2"/><path d="M20 12.5l7 5.1-2.7 8.2h-8.6L13 17.6z" fill="#131C2B"/><path d="M20 12.5V3.2M27 17.6l8.6-2.9M24.3 25.8l5.4 7.4M15.7 25.8l-5.4 7.4M13 17.6l-8.6-2.9" stroke="#131C2B" stroke-width="2" fill="none"/><path d="M14.5 2.6L20 3.2l5.5-.6M35.6 14.7l2 5.3-.9 5.6M29.7 33.2l-4.7 3-5.4.9M10.3 33.2l4.7 3M4.4 14.7l-2 5.3.9 5.6" stroke="#131C2B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function placeBall() { const seat = document.querySelector('.board-table .seat.balltgt'); let el = document.getElementById('turnBall');
  if (!seat) { if (el) el.remove(); S.ballK = null; S.ballPos = null; clearInterval(S.ballT); S.ballT = null; return }
  if (!S.ballT) S.ballT = setInterval(() => { if (!document.querySelector('#turnBall.passing')) placeBall() }, 400); // 레이아웃이 나중에 바뀌어도 카드 위에 붙어 있게
  if (!el) { el = document.createElement('div'); el.id = 'turnBall'; el.innerHTML = `<i class="tb-sh"></i><b class="tb-b">${BALL_SVG}</b>`; document.body.appendChild(el) }
  const r = seat.getBoundingClientRect(); const sz = S.dm ? 26 : 32; const x = r.left + r.width / 2 - sz / 2, y = r.top - sz + 5; const k = seat.dataset.k;
  el.style.width = el.style.height = sz + 'px'; el.style.left = x + 'px'; el.style.top = y + 'px';
  if (S.ballK && S.ballK !== k && S.ballPos && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const dx = S.ballPos.x - x, dy = S.ballPos.y - y, lift = -Math.min(150, 70 + Math.abs(dx) * .3);
    const N = 18, D = 760, kf = []; for (let i = 0; i <= N; i++) { const t = i / N; kf.push({ transform: `translate(${dx * (1 - t)}px,${dy * (1 - t) + lift * 4 * t * (1 - t)}px)` }) }
    el.classList.add('passing'); S.ballAn?.cancel(); S.ballSpin?.cancel();
    S.ballAn = el.animate(kf, { duration: D, easing: 'linear' });
    S.ballSpin = el.querySelector('.tb-b').animate([{ transform: 'scale(1.15,.85)', rotate: '0deg', offset: 0 }, { transform: 'scale(1,1)', offset: .08 }, { transform: 'scale(1,1)', rotate: (dx > 0 ? '-' : '') + '360deg', offset: .92 }, { transform: 'scale(1.18,.82)', rotate: (dx > 0 ? '-' : '') + '360deg', offset: 1 }], { duration: D, easing: 'linear' });
    S.ballAn.onfinish = () => { el.classList.remove('passing'); el.querySelectorAll('.tb-b,.tb-sh').forEach(n => { n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; n.style.animationDelay = '-.42s' }) } }
  S.ballK = k; S.ballPos = { x, y } }
/* 드래프트 접속자: 각 접속 화면이 15초마다 표시를 남기고, Master만 목록을 봄 */
function presRole() { const s = cur(); if (hiddenRO()) return '숨김 참관'; if (S.admin) return '운영진'; const k = s && myTeam(s); if (k) return `${team(s, k).name} 주장`; if (quietView()) return '숨김 참관'; if (isMaster()) return 'Master'; return '보는 중' }
function presTick() { const on = !!document.querySelector('.board-table') && !!S.sid && !!S.store; const sid = S.sid;
  if (on && !isMaster()) { const id = `${sid}__${myUid()}`; if (S.presId && S.presId !== id) { S.store.del('pres/' + S.presId).catch(() => { }) } S.presId = id;
    const beat = () => S.store.set('pres/' + id, { sid, uid: myUid(), name: S.me || pname(myPid()) || '(이름 없음)', role: presRole(), at: Date.now(), dev: /Mobi/i.test(navigator.userAgent) ? '📱' : '💻' }).catch(() => { });
    if (!S.presT || S.presSid !== sid || S.presRole !== presRole()) { clearInterval(S.presT); S.presSid = sid; S.presRole = presRole(); beat(); S.presT = setInterval(beat, 15000) } }
  else if (S.presT) { clearInterval(S.presT); S.presT = null; if (S.presId) S.store.del('pres/' + S.presId).catch(() => { }); S.presId = null }
  // Master: 접속자 목록
  if (on && !S.unPres) S.unPres = S.store.watchCol('pres', docs => { S.presAll = docs; const a = presAdmins().join('|'); if (a !== S.presAdm) { S.presAdm = a; renderSoon() } drawPres() });
  if (!on && S.unPres) { try { S.unPres() } catch { } S.unPres = null }
  const el = document.getElementById('presBox'); if (!(on && isSuper())) { if (el) el.remove(); return } drawPres() }
function presAdmins() { const now = Date.now(); return [...new Set((S.presAll || []).filter(d => d.sid === S.sid && d.role === '운영진' && now - (d.at || 0) < 45000).map(d => d.name || '운영진'))].sort() }
function drawPres() { if (!isSuper() || !document.querySelector('.board-table')) return; const now = Date.now(); const list = (S.presAll || []).filter(d => d.sid === S.sid && now - (d.at || 0) < 45000).sort((a, b) => (a.role > b.role ? 1 : -1));
  let el = document.getElementById('presBox'); if (!el) { el = document.createElement('div'); el.id = 'presBox'; document.body.appendChild(el) }
  el.innerHTML = `<button class="pres-pill" data-act="presopen">👥 접속 ${list.length}</button>${S.presOpen ? `<div class="pres-list"><b>지금 드래프트 화면에 있는 사람 <small>Master 전용</small></b>${list.length ? list.map(d => `<div class="pres-row ${d.role === '숨김 참관' ? 'hid' : ''}"><span>${d.dev || ''} ${esc(d.name || '')}${d.uid === myUid() ? ' <i>(나)</i>' : ''}</span><em>${esc(d.role || '')}</em><small>${Math.max(0, Math.round((now - d.at) / 1000))}초 전</small></div>`).join('') : '<p>아무도 없음</p>'}</div>` : ''}` }
window.addEventListener('pagehide', () => { if (S.presId) try { S.store.del('pres/' + S.presId) } catch { } });
function fitPool() { { const dm = document.querySelector('.dmroot'), dk = document.querySelector('.chatdock'); if (dm && dk && getComputedStyle(dm).position === 'fixed') { const top = dk.getBoundingClientRect().top; if (top > 200) dm.style.setProperty('bottom', Math.round(innerHeight - top + 6) + 'px', 'important') } } // 0.6.92 드래프트 화면 아래 빈 공간 없이 채팅창 바로 위까지
  const short = innerHeight < 760; const sr = document.querySelector('.dmroot .seatrow'); if (sr) { const hd = sr.querySelector('.seat .sv2'); if (hd) sr.style.setProperty('--seatmin', Math.ceil(hd.offsetHeight + (short ? 52 : 100)) + 'px'); const fe = document.querySelector('.dmroot .dmbt .felt'); if (fe && fe.offsetHeight < 200) { const lack = 200 - fe.offsetHeight; sr.style.setProperty('--seatmin', Math.max(hd.offsetHeight, Math.ceil(hd.offsetHeight + (short ? 52 : 100) - lack)) + 'px') } } // 0.6.92 화면이 짧으면 팀 칸을 줄여 가운데 경기장(카드 뽑기 · 선수 고르기)이 눌리지 않게
  const g = document.querySelector('.dmroot .felt .pool .namegrid'); if (g && g.children.length) { let fw = 52; g.style.setProperty('--pfw', fw + 'px'); while (fw > 34 && g.scrollHeight > g.clientHeight + 1) { fw -= 3; g.style.setProperty('--pfw', fw + 'px') } }
}
function render() { { const t = S.sheet?.type; if (t === 'hcard') S.hcRet = null; else if (t && S.lastSheet?.type === 'hcard') S.hcRet = { ...S.lastSheet, tab: S.tab }; else if (!t && S.hcRet) { if (S.hcRet.tab === S.tab && S.sessions[S.hcRet.sid]) S.sheet = S.hcRet; S.hcRet = null } S.lastSheet = S.sheet } // 팀·도우미 카드 팝업에서 연 작은 팝업을 닫으면 카드 팝업으로 돌아감
  applyTheme(); scheduleFlip(); if (S.tab === 'mm' && !S.admin && S.ready >= 3 && !mmOpenNow()) { S.tab = 'mhome'; keepAwake(false) } setTimeout(fitAp, 0); setTimeout(mmMiniWire, 0); if (S.auth && !S.admin && S.players[S.auth.pid] && isGone(S.players[S.auth.pid])) { S.auth = null; saveAuth(null); setTimeout(() => toast('탈퇴·제명 처리되어 로그아웃됨.'), 0) }
  if (isTyping()) { S.pending = true; return } S.pending = false; draftSnap();
  S.dm = !isDesk();
  if (S.ready >= 3 || S.err) hideBoot();
  if (S.ready >= 3) ensureQueues();
  if (S.admin && S.ready >= 3 && !S.fixP0 && S.store && S.meta && !S.meta.fixes?.p0_1021) { S.fixP0 = true; S.store.set('meta/fixes', { ...(S.meta.fixes || {}), p0_1021: true }).catch(() => { }); const ss = S.sessions['2026-10-21'], pid = findPlayer('도현우'); // 10/21 경기 예약자 바로잡기 (딱 한 번만 · 이후에는 운영진이 바꾼 값을 그대로 둠)
    if (ss && pid && !((ss.p0 || []).length === 1 && ss.p0[0] === pid)) S.store.update(sp('2026-10-21'), { p0: [pid] }).then(() => toast('10월 21일 경기 예약자를 도현우 님으로 바로잡음.')).catch(() => { S.fixP0 = false }) }
  document.body.classList.toggle('fs-on', !!S.fs); /* 0.6.107 크게 보기: 하단 메뉴 숨김 · 팝업은 점수판 위로 */
  if (S.fs) requestAnimationFrame(() => { fsFit(); setTimeout(fsFit, 120) });
  if (S.ready >= 3 && S.auth && !S.admin) { loadPrefs(); pushListen(); watchInbox() }
  else if (S.ready >= 3 && S.auth && S.admin && !PUSH_SYNCED) { loadPrefs() }
  if (!S.admin && S.auth && S.ready >= 3) { const cs = capSid(); if (cs && S.tab !== 'draft' && !(S.capPop ??= {})[cs] && !S.sheet) { S.capPop[cs] = 1; S.sheet = { type: 'cappop', sid: cs } } }
  if (!S.admin && !S.auth && S.ready >= 3) { document.body.classList.remove('dm-on'); document.getElementById('app').innerHTML = loginScreen() + (S.sheet ? viewSheet() : ''); mountChat(); return }
  if (S.ready >= 3 && (!S.sid || !S.sessions[S.sid])) S.sid = defaultSid();
  if (S.store && S.chatSid !== S.sid) watchChat();
  if (S.admin) { watchContacts(); if (!S.unRules && S.store) S.unRules = S.store.watchCol('pushRules', docs => { const o = {}; docs.forEach(d => { const { id, ...r } = d; o[id] = r }); S.rules = o; fixCapRule(); renderSoon() }, null, () => { }) }
  const ov = document.querySelector('.overlay')?.scrollTop;
  let h = appbar() + '<div class="wrap">';
  if (S.err) h += `<div class="notice warn">${esc(S.err)}</div>`;
  if (S.ready < 3) h += '<p class="empty">불러오는 중…</p>';
  else if (S.tab === 'todo') h += viewTodo();
  else if (S.tab === 'manage') h += viewPlan();
  else if (S.tab === 'run') h += viewRun();
  else if (S.tab === 'notice') h += viewNoticeMenu();
  else if (S.tab === 'members') h += viewMembers();
  else if (S.tab === 'draft' && (capSid() || viewSid()) && (S.sid = capSid() || viewSid()) && S.dm && cur().draftStatus !== 'done') h += `<div class="dmroot">${eDraftBar(cur())}${myTeam(cur()) ? '' : '<div class="viewbar">👀 참관 중 · 보기만 할 수 있음</div>'}${vDraft(cur())}</div>`;
  else if (S.tab === 'draft' && !capSid() && viewSid() && (S.sid = viewSid()) && cur().draftStatus !== 'done') h += `<div class="viewbar">👀 참관 중 · 보기만 할 수 있음</div>${vDraft(cur())}`; // PC 참관자
  else if (S.tab === 'draft') h += withSession(s => myTeam(s) ? (s.draftStatus === 'done' ? vTrade(s) : vDraft(s)) : vMemberNotice(s));
  else if (S.tab === 'mhome') h += S.sub === 'applist' && cur() ? viewApplicants() : viewMHome();
  else if (S.tab === 'sched') h += viewSchedule();
  else if (S.tab === 'results') h += viewResults();
  else if (S.tab === 'mm') h += viewMatchMode();
  else h += viewSettings();
  h += '</div>' + applyFloat() + tabs();
  if (S.openMatch && S.matches[S.openMatch]) h += viewMatch();
  if (S.sheet) h += viewSheet();
  document.getElementById('app').innerHTML = h + (S.admin ? venueList() : ''); mountChat(); gBadges(document.getElementById('app')); fitPool(); liftBubbles(); placeBall(); presTick(); sheetAutoSync(); { const tb = isDesk() && document.querySelector('.tabs'); document.documentElement.style.setProperty('--tabsb', tb ? tb.getBoundingClientRect().bottom + 'px' : (() => { const ab = document.querySelector('.appbar'); return ab && ['sticky', 'fixed'].includes(getComputedStyle(ab).position) ? ab.offsetHeight + 'px' : 'env(safe-area-inset-top, 0px)' })()) } if (S.flySnap) requestAnimationFrame(draftFly);
  if (S.slideDir) { const wr = document.querySelector('.wrap'); if (wr) { wr.classList.add('tabslide-' + S.slideDir) } }
  const nNow = S.chat.length ? S.chat[S.chat.length - 1].id || S.chat.length : 0; const grew = nNow !== S.lastChatN; S.lastChatN = nNow; if (grew) S.chatUp = false;
  const toBottom = () => document.querySelectorAll('.msgs').forEach(nb => { if (!S.chatUp) nb.scrollTop = nb.scrollHeight });
  toBottom(); requestAnimationFrame(toBottom);
  const dock = document.querySelector('.chatdock'); if (dock) document.documentElement.style.setProperty('--dockh', dock.offsetHeight + 'px');
  const ad = document.querySelector('.applydock'); document.documentElement.style.setProperty('--adock', (ad ? ad.offsetHeight : 0) + 'px');
  if (ov) document.querySelector('.overlay')?.scrollTo(0, ov);
  scheduleBubbles();
  saveNav(); vtBar(); fitRx();
  if (S.swAnim) { const tgt = document.querySelector('.homefit, .schfit, .dmroot') || document.querySelector('.wrap'); if (tgt) { tgt.classList.remove('sw-fromR', 'sw-fromL'); void tgt.offsetWidth; tgt.classList.add('sw-' + S.swAnim) } S.swAnim = '' }
  const dmOn = !!document.querySelector('.dmroot, .homefit, .schfit'); document.body.classList.toggle('dm-on', dmOn); document.body.classList.toggle('e-dm', !!document.querySelector('.dmroot .e-dbar')); if (S.bubA?.length) placeBubbles(); /* 화면 배치가 정해진 뒤 말풍선 자리를 다시 맞춤 */ document.body.classList.toggle('hasmm', !!document.querySelector('.mmtab')); document.body.classList.toggle('pc1', isDesk() && !S.admin); /* PC 회원 화면: 세로 한 줄 */
  { const ab = document.querySelector('.appbar'); if (ab) document.documentElement.style.setProperty('--abh', ab.offsetHeight + 'px') }
  setNavb(); // 떠 있는 신청 바 위치 (아래 메뉴 바로 위)
  tick();
}

/* 0.6.133: 떠 있는 신청 바가 아래 메뉴와 겹치지 않게 — 메뉴 윗선 + 14px 위에 놓고, 화면 크기 · 주소창 · 글꼴이 바뀔 때도 다시 잼 */
function setNavb() { const nv = document.querySelector('.tabs nav'); if (!nv) return; const vh = window.visualViewport ? Math.max(innerHeight, visualViewport.height) : innerHeight; document.documentElement.style.setProperty('--navb', Math.round(vh - nv.getBoundingClientRect().top + 14) + 'px') }
{ const f = () => requestAnimationFrame(setNavb); addEventListener('resize', f); window.visualViewport?.addEventListener('resize', f); document.fonts?.ready.then(f); addEventListener('orientationchange', () => setTimeout(setNavb, 300)) }

const WHO = { ops: ['운영진', 'w-ops'], mem: ['회원', 'w-mem'], cap: ['주장', 'w-cap'], op: ['경기 운영자', 'w-op'] };
const who = k => `<em class="who ${WHO[k][1]}">${WHO[k][0]}</em>`;
function attState(s) { const ids = s.applicants || []; let late = 0, ab = 0; ids.forEach(p => { const r = stlRoles(s, p); if (r.late) late++; if (r.absent) ab++ }); return { late, ab, n: ids.length } }
const FLOW = [
  ['일정 등록', 'ops', '경기 며칠 전', '날짜·시간·구장·정원·신청 오픈/마감·구장 예약자 입력 (반복 일정 가능)'],
  ['참가 신청', 'mem', '오픈 ~ 마감', '신청·취소. 순번은 서버 도착 시각으로 정해지고 대기자는 자동 승격'],
  ['신청 마감·확정', 'ops', '마감 직후', '명단 확인 → 확정. 인원에 맞춰 팀 수 추천 (12명↓ 2팀 · 13~21명 3팀 · 22명↑ 4팀)'],
  ['팀·도우미 지정', 'ops', '확정 직후', '팀 수(2·3·4) → 경기 운영자 → 주장 → 공당·물당. 4팀은 구장 2면: 구장마다 경기 운영자·구장 예약자 1명씩'],
  ['드래프트', 'cap', '경기 전날 ~ 당일', '사다리/카드로 순서 → 주장이 스네이크 순서로 지명'],
  ['팀 확정·공지', 'ops', '드래프트 직후', '밸런스 조정 → 팀 공지 이미지 → 팀 발표 알림 → 경기 일정 생성'],
  ['경기 진행', 'op', '경기 당일', '경기 시작 1시간 전 경기모드 열림. 출석(지각·불참) 체크, 타이머·휘슬, 골·어시 기록'],
  ['경기 결과', 'mem', '경기 직후', '순위·기록 확인 (회원), 물당 영수증 금액 입력, 기록 수정 (경기 운영자)'],
  ['운영비 정산', 'ops', '경기 후', '구장비(일정 등록 때 넣은 금액, 4팀은 두 구장 합산)·음료 계산 → 확정 → 정산 이미지 공유 · 이 경기 입출금(매입·지출) 정리 (예약자 사례금은 정산에 안 넣고 입출금의 지출로만)'],
];
function flowSheet() { return `<h4>경기 운영 흐름</h4><p>기본은 3팀 풀리그(9경기)이고, 인원에 따라 2팀 맞대결·4팀 리그로 바꿀 수 있음.</p><ol class="flowtl">${FLOW.map(([t, w, when, d], i) => `<li><i>${i + 1}</i><div><b>${t}</b>${who(w)}<small>${when}</small><p>${d}</p></div></li>`).join('')}</ol>
  <table class="fmt"><thead><tr><th>팀 수</th><th>방식</th><th>경기 수</th></tr></thead><tbody><tr><td>2팀</td><td>맞대결 반복 (홈/원정 교대)</td><td>1~15 (기본 6)</td></tr><tr><td>3팀</td><td>풀리그 3라운드</td><td>9</td></tr><tr><td>4팀</td><td>구장 2면 동시 · 풀리그 (1~3바퀴)</td><td>6 × 바퀴 (구장마다 3 × 바퀴)</td></tr></tbody></table>` }
function attPanel(s) { if (!S.admin) return ''; const at = attState(s); const lock = !!s.closed;
  const rows = teamData(s).map(T => `<div class="att-t"><b><i class="att-dot" style="background:${T.color}"></i>${esc(T.name)}</b>${T.list.map(p => { const r = stlRoles(s, p);
    return `<div class="att-r ${r.absent ? 'ab' : r.late ? 'lt' : ''}"><span>${esc(pname(p))}</span><button class="stl-chip r-late" data-act="stlrole" data-id="${p}" data-k="late" aria-pressed="${!!r.late}" ${lock ? 'disabled' : ''}>지각</button><button class="stl-chip r-absent" data-act="stlrole" data-id="${p}" data-k="absent" aria-pressed="${!!r.absent}" ${lock ? 'disabled' : ''}>불참</button></div>` }).join('')}</div>`).join('');
  return `<details class="panel attp" ${S.attOpen ? 'open' : ''}><summary data-act="atttog"><b>출석 체크</b>${ib('지각·불참은 정산에 그대로 반영됨')}<small>지각 ${at.late} · 불참 ${at.ab}</small></summary><div class="att-g n${nT(s)}">${rows}</div></details>` }
function adminBar() {
  if (!S.admin || S.ready < 3 || S.tab !== 'run') return ''; const ids = Object.keys(S.sessions).sort(); if (!ids.length) return '';
  if (!S.sid || !S.sessions[S.sid]) S.sid = defaultSid(); const sid = S.sid, s = S.sessions[sid]; const i = ids.indexOf(sid); const st = sStatus(s); const c = appCounts(s);
  const ms = sessMatches(sid); const cur0 = S.tab === 'run' ? (S.step || (s.stage === 'match' && ms.length && ms.every(m => m.status === 'done') ? 'result' : s.stage)) : null;
  const RS = runSteps(s); const flow = RS.map(([k, n], j) => { const done = stepDone(s, k); const now = cur0 ? cur0 === k : (!done && RS.slice(0, j).every(([kk]) => stepDone(s, kk)));
    const SH = { apply: '신청', captain: '팀·도우미', draft: '드래프트', trade: '팀 확정', match: '경기', result: '결과', settle: '정산' };
    return `<li class="${done ? 'done' : ''} ${now ? 'now' : ''}"><button data-act="flowgo" data-v="${k}" title="${n}" ${now ? 'aria-current="step"' : ''} aria-label="${j + 1}단계 ${n}${done ? ' (완료)' : now ? ' (지금)' : ''}"><i>${done && !now ? '<svg class="rf-ck" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' : j + 1}</i><span class="rf-l">${n}</span><span class="rf-s">${SH[k] || n}</span></button></li>` }).join('');
  setTimeout(() => { const n = document.querySelector('.rflow li.now'); if (n && !isDesk()) { const p = n.parentElement; if (p.scrollWidth > p.clientWidth) p.scrollLeft = n.offsetLeft - p.clientWidth / 2 + n.offsetWidth / 2 } }, 0); // 지금 단계가 화면 가운데 보이게
  return `<div class="abar"><div class="actx"><button class="navb sm" data-act="ctxgo" data-id="${ids[i - 1] || ''}" ${ids[i - 1] ? '' : 'disabled'} aria-label="이전 경기">‹</button>
    <label class="actx-t"><b>${fmtDate(sid)} ${esc(s.time || '')}${s.no ? ` · ${s.no}회` : ''}</b><small>📍 ${esc(venueTxt(s) || '-')} · <span class="st st-${st.k}">${st.label}</span> 신청 ${c.sel + c.wait}${s.capacity ? '/' + s.capacity : ''}${c.wait ? ` · 대기 ${c.wait}` : ''}</small>
      <select data-in="ctxpick" aria-label="경기 선택">${ids.slice().reverse().map(id => `<option value="${id}" ${id === sid ? 'selected' : ''}>${fmtDate(id)} ${esc(S.sessions[id].time || '')}${S.sessions[id].no ? ` · ${S.sessions[id].no}회` : ''} · ${esc(S.sessions[id].venue || '')}</option>`).join('')}</select><em class="actx-dd">▾</em></label>
    <button class="navb sm" data-act="ctxgo" data-id="${ids[i + 1] || ''}" ${ids[i + 1] ? '' : 'disabled'} aria-label="다음 경기">›</button></div>
    <ol class="rflow" role="list">${flow}</ol></div>`;
}
function capStrip() { if (S.admin || S.tab === 'draft') return ''; const cs = capSid(); if (!cs) return ''; const s = S.sessions[cs]; const k = myTeam(s);
  return `<button class="capstrip" data-act="gocap" data-id="${cs}">${CAPC} ${fmtDate(cs)} 경기 <b>${esc(team(s, k).name)} 주장</b> · ${s.room?.open && s.draftStatus !== 'done' ? (s.draftStatus === 'live' ? '드래프트 진행 중…' : '드래프트 대기 중…') : s.draftStatus === 'done' ? '밸런스 조정 중' : '팀 선정 준비 중'} <span>팀 선정 화면 ›</span></button>` }
function appbar() {
  const s = S.sid ? S.sessions[S.sid] : null; const back = false;
  return `<header class="appbar"><div class="in">${back ? '<button class="back" data-act="home" aria-label="경기일 목록">‹</button>' : `<img src="${EMBLEM_SRC}" alt="홈으로" data-act="gohome" style="cursor:pointer">`}
  <div class="ttl" data-act="gohome" role="button" tabindex="0" aria-label="홈으로"><b>WD FUTSAL</b></div>
  ${!S.dm && !S.admin && S.auth && mmOpenNow() ? `<button class="mmtop ${S.tab === 'mm' ? 'on' : ''}" data-act="mmtoggle" aria-label="${S.tab === 'mm' ? '일반모드로 돌아가기' : '경기모드 열기'}"><span class="mmball">${XICO.mm}</span><b>${S.tab === 'mm' ? '일반모드' : '경기모드'}</b>${liveAny() ? '<i class="mmlive"></i>' : ''}</button>` : ''}${!S.admin && installable() ? `<button class="instbtn" data-act="appinstall" aria-label="앱으로 설치" title="홈 화면에 앱으로 설치">📲<b>앱 설치</b></button>` : ''}${!S.admin && capSid() ? `<button class="capico" data-act="gocap" data-id="${capSid()}" aria-label="팀 드래프트 입장" title="팀 드래프트 입장">${CAPC}<b>드래프트</b></button>` : ''}${S.admin ? `<span class="np-ver" aria-label="앱 버전">v${APP_VERSION}</span><span class="hd-op" title="운영모드"><small>운영</small>${egToggle('opmode', true, '운영모드 끄기')}</span>${S.auth ? bellBtn() : ''}` : S.auth ? (() => { const n = (S.inbox || []).filter(x => !x.read).length; return `<span class="np-ver" aria-label="앱 버전">v${APP_VERSION}</span>${canOp() ? `<span class="hd-op" title="운영모드"><small>운영</small>${egToggle('opmode', false, '운영모드 켜기')}</span>` : ''}${bellBtn()}` })() : canOp() ? `<button class="opbtn" data-act="opmode">운영모드</button>` : ''}</div>${capStrip()}${mmReqGlobal()}</header>`;
}
// 위 오른쪽 알림(받은 알림함) 아이콘 — 회원 화면 · 운영모드 모두
function bellBtn() { const n = (S.inbox || []).filter(x => !x.read).length; return `<button class="gl e-bell" data-act="inbox" aria-label="받은 알림${n ? ' ' + n + '개 안 읽음' : ''}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>${n ? `<i>${n > 9 ? '9+' : n}</i>` : ''}</button>` }
function tabs() {
  const t = S.admin ? [['todo', '할 일'], ['manage', '일정'], ['run', '경기'], ['notice', '운영'], ['members', '회원'], ['settings', '설정']] : [['mhome', '경기'], ...(isDesk() || !mmOpenNow() ? [] : [['mm', '경기모드']]), ['results', '기록'], ['settings', 'MY']]; // 아래 메뉴는 항상 고정 — 드래프트는 오른쪽 위 버튼으로 입장
  return `<div class="tabs"><nav style="grid-template-columns:repeat(${t.length},1fr)">${t.map(([k, n]) => k === 'mm' ? `<button class="mmtab ${S.tab === 'mm' ? 'on' : ''}" data-act="mmtoggle" ${S.tab === 'mm' ? 'aria-current="page"' : ''}><span class="mmball">${XICO.mm}</span><span>${S.tab === 'mm' ? '일반모드' : n}</span>${liveAny() ? '<i class="mmlive"></i>' : ''}</button>` : `<button data-act="tab" data-v="${k}" ${S.tab === k || false || (!S.admin && k === 'mhome' && ['sched', 'draft'].includes(S.tab)) ? 'aria-current="page"' : ''}>${XICO[S.admin && k === 'settings' ? 'gear' : TAB_ICO[k]] || ''}<span>${n}</span></button>`).join('')}</nav></div>` }
const TAB_ICO = { todo: 'check', mhome: 'home', sched: 'cal', results: 'chart', settings: 'user', draft: 'run', manage: 'cal', run: 'run', notice: 'mega', members: 'users' }; // 하단 메뉴 아이콘
function liveAny() { return Object.values(S.matches).some(m => m.status === 'live' && m.timer?.running) }
function sessionPicker() { const ids = Object.keys(S.sessions).sort().reverse(); if (ids.length < 2) return '';
  return `<label class="sr" for="sidpick">경기일 선택</label><select id="sidpick" class="inp" style="margin-top:12px" data-in="sidpick">${ids.map(id => `<option value="${id}" ${id === S.sid ? 'selected' : ''}>${fmtDate(id)} ${esc(S.sessions[id].time || '')}</option>`).join('')}</select>` }
function withSession(fn) { const s = cur(); if (!s) return `<p class="empty">아직 경기일이 없음. 운영진이 만들면 여기에 보임.</p>`; return sessionPicker() + fn(s) }
function vMemberNotice(s) {
  if (stageIdx(s.stage) >= stageIdx('notice')) return vNotice(s);
  if (!canDraftView(s) && (s.draftStatus === 'live' || s.draftStatus === 'done' || s.room?.open)) return draftSteps(s);
  if (s.draftStatus === 'live') return `<div class="notice"><span class="dot"></span> 지금 드래프트가 진행 중. 실시간으로 볼 수 있음.</div>` + vDraft(s);
  if (s.draftStatus === 'done') return `<div class="notice">드래프트가 끝나고 팀 밸런스를 조정하는 중. 곧 공지가 올라옴.</div>` + vTrade(s);
  const ids = s.applicants || []; const caps = KEYS.filter(k => s.captains?.[k]);
  return `<h2>${fmtDate(s.date)} 경기</h2><div class="panel list2"><div><span>시간</span><b>${esc(s.time || '-')}</b></div><div><span>장소</span><b>${esc(venueTxt(s) || '-')}</b></div><div><span>진행 단계</span><b>${STAGES[stageIdx(s.stage)][1]}</b></div></div>
  ${caps.length && canDraftView(s) ? `<h2>주장</h2><div class="panel list2">${caps.map(k => `<div><span>${tag(team(s, k))}</span><b>${CAPC} ${esc(pname(s.captains[k]))}</b></div>`).join('')}</div>` : ''}
  <h2>신청자<small>${ids.length}명</small></h2><div class="panel"><div class="chips">${byName(ids).map(id => `<span class="chip ${id === myPid() ? 'sel' : ''}">${esc(pname(id))}</span>`).join('') || '<span class="muted">아직 신청자가 없음.</span>'}</div></div>
  ${ibm(`드래프트가 시작되면 이 화면에서 실시간으로 볼 수 있음.`)}` + chatPanel();
}

function vApply(s) {
  const ad = S.admin; const ids = s.applicants || [];
  const cc0 = appCounts(s); const cap0 = s.capacity || 0; const st0 = sStatus(s); const C0 = 2 * Math.PI * 50; const fill0 = cap0 ? Math.min(1, cc0.sel / cap0) : 0;
  const tgt = st0.k === 'soon' ? s.applyOpen : st0.k === 'open' ? s.applyClose : null; const tms = tgt ? new Date(tgt).getTime() : 0;
  const span0 = s.applyOpen && s.applyClose ? Math.max(1, new Date(s.applyClose) - new Date(s.applyOpen)) : 0; const prog0 = span0 && st0.k === 'open' ? Math.min(1, Math.max(0, (nowS() - new Date(s.applyOpen)) / span0)) : st0.k === 'soon' ? 0 : 1;
  let h = `<div class="apkpi"><div class="panel ak-g"><svg viewBox="0 0 120 120" role="img" aria-label="정원 ${cap0 || '-'}명 중 ${cc0.sel}명 신청"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="14"/>${fill0 ? `<circle cx="60" cy="60" r="50" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C0 * fill0).toFixed(1)} ${C0.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''}<text x="60" y="70" text-anchor="middle">${cc0.sel}</text></svg><div><small>신청 / 정원</small><b>${cc0.sel}<em> / ${cap0 || '-'}</em></b><span>${cap0 ? `<i class="g">남은 자리 ${Math.max(0, cap0 - cc0.sel)}</i>` : ''}<i>대기 ${cc0.wait}</i></span></div></div>
    <div class="panel ak-t"><small>${st0.k === 'soon' ? '신청 오픈까지' : st0.k === 'open' ? '마감까지' : '신청'}</small><b>${tms ? `<span data-cd="${tms}">${cdTxt(tms - nowS())}</span>` : '마감됨'}</b><div class="ak-bar"><i style="width:${Math.round(prog0 * 100)}%"></i></div><div class="ak-se"><span>오픈 ${s.applyOpen ? fmtDT(s.applyOpen) : '-'}</span><span>마감 ${s.applyClose ? fmtDT(s.applyClose) : '-'}</span></div></div>
    <div class="panel ak-i"><div><small>순위 규칙</small><b>${isBase(s) ? 'The Base 0~4순위' : '선착순'}</b></div><div><small>구장 예약자</small><b>${xns(s.date, 'p0', s.p0)}${ad ? ` <button class="btn sm apedit" data-act="staffedit" data-id="${s.date}" data-v="p0" title="구장 예약자 변경">변경</button>` : ''}</b></div></div></div>`;
  const ast = sStatus(s); const cc = appCounts(s);
  h += `<h2 class="aph">신청자<small>신청 ${cc.sel + cc.wait}${s.capacity ? ' / ' + s.capacity : ''}명${cc.wait ? `, 대기 ${cc.wait}명` : ''}</small><span class="st st-${ast.k}">${ast.label}</span></h2>`;
  const tb0 = vApplyTable(s); const ni = tb0.indexOf('<div class="apnotes">'); const tbl = ni < 0 ? tb0 : tb0.slice(0, ni), notes = ni < 0 ? '' : tb0.slice(ni);
  h += tbl;
  if (ad && s.stage === 'apply') { const okN = cc.sel >= 3;
    h += `<div class="apbar"><div class="apadd"><input class="inp" type="text" placeholder="한 명씩 추가 (게스트는 이름(게))" data-in="addone" id="addone"><button class="btn" data-act="addone">추가</button></div></div>` }
  if (ad && S.rejNames?.length && ['apply', 'captain'].includes(s.stage)) h += `<div class="panel pad rejbox"><span>명단에 없는 이름: <b>${S.rejNames.map(esc).join(', ')}</b></span><div class="row"><button class="btn sm primary" data-act="rejguest">게스트로 추가</button><button class="btn sm" data-act="rejclose">닫기</button></div></div>`;
  if (ad && ast.k === 'open' && s.stage !== 'apply') h += `<div class="row" style="margin-top:10px"><button class="btn" data-act="closenow">지금 신청 마감하기</button></div>`;
  { const nT = TK(s).length; if (s.stage !== 'apply' && ids.length % nT && ids.length) h += `<p class="note">${ids.length}명은 ${nT}팀으로 딱 나눠지지 않아서 ${TK(s).map((_, i) => Math.floor(ids.length / nT) + (i < ids.length % nT ? 1 : 0)).join('·')}명으로 나뉨.</p>` }
  h += notes;
  if (ad && s.stage !== 'apply') h += resetBar(s);
  return h;
}
function courtSec(s) { const ad = S.admin; const ap = new Set(s.applicants || []);
  const pool = Object.keys(S.players).filter(p => !isGone(S.players[p])).sort((a, b) => (ap.has(b) - ap.has(a)) || pname(a).localeCompare(pname(b), 'ko'));
  const opt = cur => `<option value="">선택</option>` + pool.map(p => `<option value="${p}" ${p === cur ? 'selected' : ''}>${esc(pname(p))}${ap.has(p) ? '' : ' (미신청)'}</option>`).join('');
  const row = c => { const op = (s.ops || [])[c - 1] || '', rs = (s.p0 || [])[c - 1] || '';
    return `<div class="ct-row"><b class="ct-n">${c}구장</b><label class="ct-v"><small>구장</small><input class="inp" data-in="ctvenue" data-c="${c}" value="${esc(c === 1 ? s.venue || '' : s.venue2 || '')}" placeholder="${c === 2 ? '예: The Base 8구장' : ''}" ${ad ? '' : 'disabled'}></label><label><small>경기 운영자</small><select class="inp ${op ? '' : 'need'}" data-in="ctset" data-c="${c}" data-f="ops" ${ad ? '' : 'disabled'}>${opt(op)}</select></label><label><small>구장 예약자</small><select class="inp ${rs ? '' : 'need'}" data-in="ctset" data-c="${c}" data-f="p0" ${ad ? '' : 'disabled'}>${opt(rs)}</select></label></div>` };
  return `<section class="hp-sec hp-courts"><div class="hp-hd"><b>🏟 구장 2면 운영${ib(`4팀은 두 구장에서 동시에 경기함. 구장마다 경기 운영자(정산 0원)와 구장 예약자(사례금)를 1명씩 정함`)}</b></div>${row(1)}${row(2)}</section>` }
function vCaptain(s, only) {
  const ad = S.admin && (s.draftStatus || 'ready') === 'ready' && !s.ladder; const sid = s.date; const closed = applyClosed(s);
  // 팀·도우미: 여섯 영역을 같은 모양의 카드로 나눠요 (번호 · 제목 · 상태 · 내용 · 버튼)
  // 0.6.81 화면에는 카드마다 정한 결과만 (같은 크기), 카드를 누르면 팝업에서 세부 설정
  const C = {}; const card = (n, cls, title, tip, ok, stTxt, body, sum) => { C[n] = { cls, title, tip, ok, stTxt, body, sum }; return '' };
  const hd = (n, c, tip) => `<header><span class="hc-n">${n}</span><b>${c.title}</b>${tip ? ib(c.tip) : ''}<span class="hc-st ${c.ok ? 'ok' : ''}">${c.ok ? '✓ ' : ''}${c.stTxt}</span></header>`;
  const full = n => { const c = C[n]; return c ? `<section class="hc hc-full ${c.cls}">${hd(n, c, c.tip)}<div class="hc-b">${c.body}</div></section>` : '' };
  const sumCard = n => { const c = C[n]; return `<div class="hc hc-sum ${c.cls}" role="button" tabindex="0" data-act="hcopen" data-v="${n}" data-id="${sid}">${hd(n, c, '')}<div class="hc-b hs-b">${c.sum || ''}</div><em class="hs-go" aria-hidden="true">›</em></div>` };
  const chips = L => `<div class="hs-chips">${L.join('')}</div>`;
  const nA = (s.applicants || []).length || appCounts(s).sel; const cur = nT(s); const rec = recTeams(nA); const split = n => Array.from({ length: n }, (_, i) => Math.floor(nA / n) + (i < nA % n ? 1 : 0)).join('·');
  const OPT = [[2, '2팀 맞대결', `${split(2)}명</small><small>경기 수 직접`], [3, '3팀 풀리그', `${split(3)}명</small><small>9경기`], [4, '4팀 풀리그', `${split(4)}명</small><small>구장 2면`]];
  const teamCard = card(1, 'hc-nt', '팀 구성', `팀 수는 드래프트 방을 열기 전까지 바꿀 수 있음. 신청 ${nA}명 기준 ${rec}팀을 추천함.`, true, `${cur}팀${cur !== rec ? ` · 추천 ${rec}팀` : ''}`,
    `<div class="nt-opts">${OPT.map(([v, tt, d]) => `<button class="nt-opt ${cur === v ? 'on' : ''}" data-act="nteams" data-v="${v}" aria-pressed="${cur === v}" ${ad ? '' : 'disabled'}><span class="ntc">${['#2F5BEA', '#E5483B', '#F2F4F7', '#F5C400'].slice(0, v).map(c => `<i style="background:${c}"></i>`).join('')}</span><b>${tt}${v === rec ? '<i>추천</i>' : ''}</b><small>${d}</small></button>`).join('')}</div>`,
    `<b class="hs-big">${(OPT.find(o => o[0] === cur) || [0, cur + '팀'])[1]}</b><small class="hs-sub">${split(cur)}명${cur === 3 ? ' · 9경기' : cur === 4 ? ' · 구장 2면' : ''}</small>`);
  const nOp = (s.ops || []).filter(p => p && S.players[p]).length;
  const opsCard = nC(s) === 2 ? card(2, 'hc-ops', '구장 2면 운영', '4팀은 두 구장에서 동시에 경기함. 구장마다 경기 운영자(정산 0원)와 구장 예약자(사례금)를 1명씩 정함', nOp >= 2, `운영자 ${Math.min(nOp, 2)}/2`, courtSec(s).replace(/<div class="hp-hd">.*?<\/div>/, ''), chips([1, 2].map(c => `<span><i>${c}구장</i>${(s.ops || [])[c - 1] && S.players[(s.ops || [])[c - 1]] ? esc(pname(s.ops[c - 1])) + xb(sid, 'ops', s.ops[c - 1]) : '미정'}</span>`)))
    : card(2, 'hc-ops', '경기 운영자', '참가자 중에서 정함. 신청 마감 전에도 미리 지정할 수 있음. 운영비 정산에서 0원', nOp > 0, nOp ? `${nOp}명` : '미지정',
      `<div class="hc-row"><span class="hc-names ${nOp ? '' : 'muted'}">${xns(sid, 'ops', s.ops, '아직 지정하지 않음')}</span>${S.admin ? `<button class="btn sm" data-act="staffedit" data-id="${sid}" data-v="ops">${nOp ? '변경' : '지정'}</button>` : ''}</div>`,
      `<b class="hs-big ${nOp ? '' : 'muted'}">${xns(sid, 'ops', s.ops, '미지정')}</b>`);
  const nCap = TK(s).filter(k => s.captains?.[k]).length;
  const capCard = card(3, 'hc-cap', '주장', '카드를 눌러 팀마다 주장을 정함. 주장은 드래프트에서 팀 색과 선수를 고름', nCap === nT(s), `${nCap}/${nT(s)}`,
    `<div class="capgrid${' n' + nT(s)}">${TK(s).map(k => { const c = s.captains?.[k]; return `<div class="capwrap"><button class="capcard ${c ? 'on' : ''}" data-act="capslot" data-k="${k}" ${ad ? '' : 'disabled'}><span class="cc-tag" style="background:${NEUTRAL[k]};color:${inkOn(NEUTRAL[k])}">${k}팀</span><b class="cc-name">${c ? esc(pname(c)) : '＋ 주장 선택'}</b></button>${ad && c ? xb(sid, 'cap:' + k, c) : ''}</div>` }).join('')}</div>${S.admin ? capStatBox(s) : ''}`,
    chips(TK(s).map(k => `<span><i>${k}팀</i>${s.captains?.[k] ? esc(pname(s.captains[k])) + (ad ? xb(sid, 'cap:' + k, s.captains[k]) : '') : '미정'}</span>`)) + (S.admin ? (({ L, no }) => L.length ? `<small class="hs-sub">신청자 현황 · 주장 경험 ${L.length - no}명, 없음 ${no}명</small>` : '')(capStat(s)) : ''));
  let h = teamCard + opsCard + capCard;
  if (S.admin) {
    const pa = parkApps(s), win = s.parkWin || []; const pN = parkN(s); const need = Math.min(pa.length, pN);
    const pStep = `<div class="hc-row"><span class="hc-lab">자리</span><div class="stepper sm"><button class="btn sm" data-act="parkn" data-d="-1" data-id="${sid}" ${pN <= 0 ? 'disabled' : ''} aria-label="줄이기">−</button><b>${pN ? pN + '대' : '없음'}</b><button class="btn sm" data-act="parkn" data-d="1" data-id="${sid}" aria-label="늘리기">＋</button></div></div>`;
    h += card(4, 'hc-park', '주차', pN ? `신청자 중 ${pN}명을 사다리로 뽑음. 신청자가 자리보다 많으면 지난 경기 당첨자는 빠짐. 0으로 줄이면 이번 경기는 주차 신청을 받지 않음.` : '이번 경기는 주차 자리가 없음. 회원 화면에서 주차 신청이 숨겨짐.', !pN || !pa.length || win.length >= need, !pN ? '주차 없음' : pa.length ? `${win.length}/${need} · 신청 ${pa.length}` : '신청 없음', pStep +
      `<div class="hp-list">${win.length ? win.map(id => { const a = (s.park || {})[id] || {}; return `<span class="hp-pill win"><b>${esc(pname(id))}</b>${a.car ? `<small>${esc(a.car)}</small>` : ''}${xb(sid, 'parkWin', id)}</span>` }).join('') : `<span class="hp-empty">${!pN ? '이번 경기는 주차 없음' : pa.length ? (closed ? '사다리를 타서 정함' : '신청이 마감되면 사다리를 탐') : '주차 신청자가 없음'}</span>`}</div>
      <div class="hc-acts">${closed && pa.length ? `<button class="btn sm hc-go" data-act="parkdraw" data-id="${sid}">${win.length ? '사다리 다시 타기' : '사다리 타기'}</button>` : ''}${s.parkLadder ? `<button class="btn sm" data-act="parkview" data-id="${sid}">결과 · 이미지</button>` : ''}<button class="btn sm" data-act="parkedit" data-id="${sid}">명단 · 직접 지정</button></div>`,
      (win.length ? chips(win.map(id => `<span>${esc(pname(id))}${xb(sid, 'parkWin', id)}</span>`)) : `<span class="hs-none">${!pN ? '이번 경기는 주차 없음' : pa.length ? (closed ? '사다리를 타서 정함' : '신청 마감 후 사다리') : '주차 신청자 없음'}</span>`) + `<small class="hs-sub">자리 ${pN ? pN + '대' : '없음'}${pa.length ? ` · 신청 ${pa.length}명` : ''}</small>`);
    const d = s.duty || {}; const ps0 = participants(s); const spin = S.dspin && S.dspin.sid === sid ? S.dspin : null;
    const duty = (n0, kind, nm) => { const sel = d[kind] || [], other = kind === 'drink' ? (d.ball || []) : (d.drink || []); const n = dutyN(s, kind); const req = dutyReqs(s, kind).filter(id => ps0.includes(id) && !other.includes(id));
      const sp0 = spin && spin.kind === kind; const show = sp0 ? (spin.show || dutyPool(s, kind)) : [...new Set([...sel, ...req])];
      return card(n0, 'hc-duty', nm, `${req.length === n ? `신청자 ${n}명을 그대로 확정함.` : req.length > n ? `신청자 ${req.length}명 중 ${n}명을 추첨함.` : req.length ? `신청자 ${req.length}명은 자동 포함, 부족한 ${n - req.length}명은 추첨함.` : `참가자 중에서 ${n}명을 추첨함.`}${kind === 'drink' ? ' 공당은 제외됨.' : ''}`, sel.length >= n, sel.length ? `${sel.length}/${n}` : `미정 · 신청 ${req.length}`,
        `${kind === 'drink' ? drinkEditor(s, sid) : ''}${kind === 'drink' && drinkItems(s).length ? `<div class="hc-row"><span class="hc-lab">인원</span><b class="di-n">${n}명 <small>구입 목록 수만큼</small></b></div>` : `<div class="hc-row"><span class="hc-lab">인원</span><div class="stepper sm"><button class="btn sm" data-act="dutyn" data-kind="${kind}" data-d="-1" data-id="${sid}" ${n <= 1 ? 'disabled' : ''} aria-label="줄이기">−</button><b>${n}명</b><button class="btn sm" data-act="dutyn" data-kind="${kind}" data-d="1" data-id="${sid}" aria-label="늘리기">＋</button></div></div>`}
        <div class="hp-list">${show.length ? show.map(id => sp0 ? `<span class="hp-pill ${spin.hl.includes(id) ? 'win' : ''} ${(spin.fixed || []).includes(id) ? 'fixed' : spin.hl.includes(id) ? 'spin' : ''}"><b>${esc(pname(id))}</b>${req.includes(id) ? '<small>신청</small>' : ''}</span>`
          : closed && sel.includes(id) ? `<span class="hp-pill win">✓ <b>${esc(pname(id))}</b>${kind === 'drink' && drinkTaskOf(s, id) ? `<small class="di-task">${esc(drinkTaskOf(s, id))}</small>` : req.includes(id) ? '<small>신청</small>' : ''}${xb(sid, kind, id)}</span>` : closed ? `<button class="hp-pill tog ${sel.includes(id) ? 'win' : ''}" data-act="dutytog" data-kind="${kind}" data-id="${id}" data-sid="${sid}">${sel.includes(id) ? '✓ ' : ''}<b>${esc(pname(id))}</b>${kind === 'drink' && sel.includes(id) && drinkTaskOf(s, id) ? `<small class="di-task">${esc(drinkTaskOf(s, id))}</small>` : req.includes(id) ? '<small>신청</small>' : ''}</button>` : `<span class="hp-pill"><b>${esc(pname(id))}</b><small>신청</small></span>`).join('') : '<span class="hp-empty">아직 신청자가 없음</span>'}</div>
        <div class="hc-acts"><button class="btn sm hc-go" data-act="dutydraw" data-kind="${kind}" data-id="${sid}" ${closed && !spin && dutyPool(s, kind).length ? '' : 'disabled'}>${sel.length ? '다시 뽑기' : `${n}명 뽑기`}</button><button class="btn sm" data-act="dutyedit" data-id="${sid}">직접 고르기</button>${isSuper() ? `<button class="btn sm" data-act="dutylogopen" data-id="${sid}">🔒 처리 기록</button>` : ''}${kind === 'drink' && sel.length && drinkItems(s).length ? `<button class="btn sm" data-act="drinkshuffle" data-id="${sid}">🎲 물품 다시 배정</button>` : ''}</div>`,
        sel.length ? chips(sel.filter(id => S.players[id]).map(id => `<span>${esc(pname(id))}${kind === 'drink' && drinkTaskOf(s, id) ? `<small>${esc(drinkTaskOf(s, id))}</small>` : ''}${xb(sid, kind, id)}</span>`)) : `<span class="hs-none">아직 정하지 않음${req.length ? ` · 신청 ${req.length}명` : ''}</span>`) };
    h += duty(5, 'ball', '공당') + duty(6, 'drink', '물당');
  }
  if (only) return full(only);
  h = `<div class="hgrid hsum">${Object.keys(C).map(sumCard).join('')}</div>`;
  if (S.admin) {
    h += resetBar(s) }
  return h;
}
