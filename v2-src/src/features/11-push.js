/* ───────── 푸시 알림 (Firebase Cloud Messaging) ───────── */
const VAPID_KEY = 'BDpr-sq8atUkF4gE-k0-yr1mwfcGt3K1vr0ZWI4TDMSsJnPnrFYSm4N-KRS7W6gPQvYHTxCKe3IB8yeoVTANOXk';
const NOTI_TYPES = [['open', '📢 신청 오픈', '신청이 열리면'], ['closing', '⏰ 마감 임박', '아직 신청 안 했을 때 마감 2시간 전'], ['promote', '🎉 대기 → 선발', '내가 선발로 올라갔을 때'], ['captain', 'Ⓒ 주장 지정', '내가 주장이 됐을 때'], ['team', '📣 팀 발표', '드래프트가 끝나면 내 팀 안내'], ['day', '⚽ 경기 당일', '경기 날 낮 12시에 시간·구장 안내'], ['notice', '📝 운영진 공지', '운영진이 보내는 공지']];
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function pushSupport() { if (IS_ARTIFACT || !S.fbApp) return 'preview'; if (isIOS() && !isStandalone()) return 'ios-browser'; if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return 'unsupported'; return 'ok' }
async function fcm() { const M = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js'); if (!(await M.isSupported())) throw new Error('unsupported'); return M }
async function pushEnable() { const sup = pushSupport(); if (sup !== 'ok') { toast(sup === 'ios-browser' ? '아이폰은 "홈 화면에 추가"한 앱에서만 알림을 받을 수 있음.' : '이 기기·브라우저는 알림을 지원하지 않음.'); return }
  const pid = myPid(); if (!pid) { toast('로그인한 뒤에 켤 수 있음.'); return }
  const perm = await Notification.requestPermission(); if (perm !== 'granted') { if (perm === 'denied' && !S.pushAsking) S.sheet = { type: 'notiblock' }; else toast('허용을 눌러야 알림이 켜짐.'); render(); return }
  try { const M = await fcm(); const reg = await navigator.serviceWorker.ready; const token = await M.getToken(M.getMessaging(S.fbApp), { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
    if (!token) throw new Error('no token'); save('pushToken', token); save('pushOff', false);
    await S.store.set('pushTokens/' + token, { pid, at: Date.now(), ua: navigator.userAgent.slice(0, 120), ios: isIOS() });
    S.np = { ...(S.np || {}), ...Object.fromEntries(NOTI_TYPES.map(([k]) => [k, true])), on: true }; await S.store.set('notifPrefs/' + pid, { ...S.np, at: Date.now() }); pushListen(); toast('알림을 켬! 🔔'); render() }
  catch (e) { console.error(e); toast('알림을 켜지 못함: ' + (e.code || e.message || '알 수 없음')) } }
async function pushDisable() { save('pushOff', true); const pid = myPid(); const t = load('pushToken', null); try { if (t) await S.store.del('pushTokens/' + t) } catch { } save('pushToken', null); if (pid) { try { await S.store.set('notifPrefs/' + pid, { ...(S.np || {}), on: false, at: Date.now() }) } catch { } S.np = { ...(S.np || {}), on: false } } toast('이 폰의 알림을 끔.'); render() }
// 개인 설정(휘슬·전체화면 방향 등)은 이 폰과 서버(notifPrefs/회원.ui)에 같이 저장해서, 업데이트·저장공간 정리 뒤에도 그대로 복원돼요.
const UI_KEYS = { whistle: 'whistle', fsflip: 'fsFlip', theme: 'theme' };
function saveUI(k, v) { save(k, v); const pid = myPid(); if (!pid || isTest() || isMaster()) return; S.np = { ...(S.np || {}), ui: { ...(S.np?.ui || {}), [k]: v } }; S.store.set('notifPrefs/' + pid, { ...S.np, at: Date.now() }).catch(() => { }) }
function restoreUI() { const u = S.np?.ui; if (!u) return; let ch = false; for (const [k, sk] of Object.entries(UI_KEYS)) { if (!(k in u)) continue; let loc; try { loc = localStorage.getItem('wf:' + k) } catch { } if (loc === null || loc === undefined) { save(k, u[k]); S[sk] = u[k]; ch = true } } if (ch) { applyTheme(); render() } }
// 앱이 업데이트되면(서비스워커 교체) 휴대폰의 알림 토큰이 바뀌거나 사라질 수 있어요. 앱을 열 때마다 조용히 다시 등록해서 알림이 계속 오게 해요.
let PUSH_SYNCED = ''; async function pushResync() { const pid = myPid(); if (!pid || isTest() || isMaster() || PUSH_SYNCED === pid || pushSupport() !== 'ok' || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const old = load('pushToken', null); if (S.np?.on === false || load('pushOff', false)) return; PUSH_SYNCED = pid; /* 알림은 기본으로 켜져 있음 — 끈 사람(on:false)만 빼고 다시 등록 */
  try { const M = await fcm(); const reg = await navigator.serviceWorker.ready; const token = await M.getToken(M.getMessaging(S.fbApp), { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg }); if (!token) return;
    if (token !== old) { save('pushToken', token); if (old) { try { await S.store.del('pushTokens/' + old) } catch { } } }
    await S.store.set('pushTokens/' + token, { pid, at: Date.now(), ua: navigator.userAgent.slice(0, 120), ios: isIOS() });
    if (!S.np?.on) { S.np = { ...(S.np || {}), ...Object.fromEntries(NOTI_TYPES.map(([k]) => [k, true])), on: true }; await S.store.set('notifPrefs/' + pid, { ...S.np, at: Date.now() }) }
    pushListen(); render() } catch (e) { PUSH_SYNCED = ''; console.warn('push resync', e) } }
let PUSH_LISTEN = false; async function pushListen() { if (PUSH_LISTEN || pushSupport() !== 'ok' || Notification.permission !== 'granted') return; PUSH_LISTEN = true; try { const M = await fcm(); M.onMessage(M.getMessaging(S.fbApp), m => { const n = m.notification || {}; toast(`${n.title || '알림'} · ${n.body || ''}`) }) } catch (e) { console.warn(e) } }
// 알림 기본 켜짐: 로그인한 회원이 아직 알림 허용을 안 정했으면(permission=default), 첫 터치 때 한 번 허용을 물어봐요(아이폰은 터치가 있어야 물어볼 수 있어요).
function pushAutoAsk() { if (S.pushAsking || !myPid() || isTest() || isMaster() || pushSupport() !== 'ok' || typeof Notification === 'undefined' || Notification.permission !== 'default' || S.np?.on === false || load('pushOff', false) || load('pushAsked', 0) > Date.now() - 3 * 86400e3) return;
  S.pushAsking = true; save('pushAsked', Date.now()); pushEnable().finally(() => { S.pushAsking = false }) }
document.addEventListener('pointerup', () => { if (S.npLoaded) pushAutoAsk() }, { passive: true });
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener?.('controllerchange', () => { PUSH_SYNCED = ''; setTimeout(() => pushResync(), 1500) }); // 앱 업데이트(서비스워커 교체) 뒤에도 알림 토큰을 다시 맞춤
async function loadPrefs() { const pid = myPid(); if (!pid || S.npLoaded === pid) return; S.npLoaded = pid; try { S.np = (await S.store.get('notifPrefs/' + pid)) || null } catch { S.np = null } if (S.np && S.np.on !== false && NOTI_TYPES.some(([k]) => S.np[k] === false)) { S.np = { ...S.np, ...Object.fromEntries(NOTI_TYPES.map(([k]) => [k, true])) }; S.store.set('notifPrefs/' + pid, { ...S.np, at: Date.now() }).catch(() => { }) } /* 알림은 켜기·끄기만: 예전에 항목별로 꺼 둔 알림도 켜진 상태면 모두 받게 함 */ restoreUI(); render(); pushResync() }
// 권한이 차단되면 앱이 허용 창을 다시 띄울 수 없으므로, 기기에 맞는 푸는 방법을 보여 줌
const notiBlocked = () => pushSupport() === 'ok' && Notification.permission === 'denied';
const NB_HOST = 'weekdaysfutsal.github.io';
function notiSteps() { const os = devOS(), app = isStandalone(); const icon = ['홈 화면의 WD_FUTSAL 아이콘을 길게 누르기', '<b>ⓘ 앱 정보</b> › <b>알림</b> › <b>허용</b>'];
  if (os === 'ios') return [[null, [['아이폰 <b>설정</b> 앱 열기'], ['<b>알림</b> › <b>WD_FUTSAL</b>'], ['<b>알림 허용</b> 켜기']]]];
  if (os === 'sam') return [app && ['앱 알림 켜기', icon.map(x => [x])], [app ? '그래도 안 켜지면' : null, [['삼성 인터넷 앱 › 메뉴 <b>≡</b> › <b>설정</b>'], ['<b>사이트 및 다운로드</b> › <b>사이트 알림</b>'], ['오른쪽 위 <b>⋮</b> › <b>허용 또는 차단된 사이트</b>'], ['아래 주소를 <b>허용</b>으로 바꾸기', 1]]]].filter(Boolean);
  if (os === 'chr') return [app && ['앱 알림 켜기', icon.map(x => [x])], [app ? '그래도 안 켜지면' : null, [['크롬 앱 › 메뉴 <b>⋮</b> › <b>설정</b>'], ['<b>사이트 설정</b> › <b>알림</b>'], ['차단됨 목록에서 아래 주소를 눌러 <b>허용</b>', 1]]]].filter(Boolean);
  return [[null, [['주소창 왼쪽의 <b>사이트 정보</b> 아이콘 누르기'], ['<b>알림</b>을 <b>허용</b>으로 바꾸기'], ['화면 새로고침']]]] }
function notiBlockSheet() { return `<div class="nbk"><h4>알림이 차단돼 있음</h4><p class="nbk-p">${devOS() ? '휴대폰' : '브라우저'} 설정에서 직접 허용해야 켜짐.</p>${notiSteps().map(([t, L]) => `${t ? `<h5>${t}</h5>` : ''}<ol>${L.map(([x, host]) => `<li><span>${x}${host ? `<code>${NB_HOST}</code>` : ''}</span></li>`).join('')}</ol>`).join('')}<p class="nbk-n">메뉴 이름은 기종에 따라 조금 다를 수 있음.</p><button class="btn primary block" data-act="notirecheck">허용했음 · 알림 켜기</button></div>` }
// 설정에서 허용하고 앱으로 돌아오면 자동으로 켬
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.sheet?.type === 'notiblock' && typeof Notification !== 'undefined' && Notification.permission === 'granted') { S.sheet = null; pushEnable() } });
function notiCard() { const sup = pushSupport(); const on = typeof Notification !== 'undefined' && Notification.permission === 'granted' && !!load('pushToken', null) && S.np?.on !== false;
  if (sup === 'preview') return `<div class="panel pad"><p class="note" style="margin:0">알림은 실제 앱 주소(GitHub)에서 켤 수 있음.</p></div>`;
  if (sup === 'ios-browser') return `<div class="panel pad"><b>📱 아이폰은 홈 화면 앱에서만 알림을 받을 수 있음</b><p class="note" style="margin:6px 0 0">사파리 아래 공유 버튼 → <b>홈 화면에 추가</b> → 홈 화면의 WD_FUTSAL 아이콘으로 열고, 여기서 알림을 켜기. (iOS 16.4 이상)</p></div>`;
  if (sup !== 'ok') return `<div class="panel pad"><p class="note" style="margin:0">이 기기·브라우저는 알림을 지원하지 않음. 크롬이나 홈 화면 앱으로 열기.</p></div>`;
  return `<div class="panel pad e-prefs"><div class="e-pref"><span>알림${ib('신청 오픈, 선발, 팀 발표 등을 이 폰으로 알림')}</span>${egToggle(on ? 'pushoff' : 'pushon', on, '알림')}</div>${notiBlocked() ? '<button class="nbk-go" data-act="notiblock"><span>휴대폰에서 차단돼 있음</span><b>푸는 방법 ›</b></button>'.replace('휴대폰', devOS() ? '휴대폰' : '브라우저') : ''}</div>` }
// ON/OFF 토글 스위치
function egToggle(act, on, label) { return `<button class="eg-tg ${on ? 'on' : ''}" data-act="${act}" role="switch" aria-checked="${!!on}" aria-label="${label}"><i aria-hidden="true"></i><span>${on ? 'ON' : 'OFF'}</span></button>` }
function selSet(s0) { if (!s0) return new Set(); return new Set(s0.stage === 'apply' ? classify(s0).sel.map(r => r.pid).filter(Boolean) : (s0.applicants || [])) }
function watchPromote(sid, before, exclude) { const s0 = S.sessions[sid], q0 = S.q?.[sid]; let n = 0; // 서버 반영이 늦어도 최대 12초까지 기다렸다가 확인함
  const chk = () => { const s1 = S.sessions[sid]; if ((s1 === s0 && S.q?.[sid] === q0) && ++n < 8) return setTimeout(chk, 1500); const after = selSet(s1); const up = [...after].filter(p0 => !before.has(p0) && !(exclude || []).includes(p0)); if (up.length) queuePush({ type: 'promote', pids: up, sid }) }; setTimeout(chk, 1500) }
function watchInbox() { const pid = myPid(); if (!S.store || S.inboxPid === pid) return; try { S.unInbox && S.unInbox() } catch { } S.inboxPid = pid; S.inbox = []; if (!pid) return;
  S.unInbox = S.store.watchCol('inbox/' + pid + '/items', docs => { S.inbox = docs.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 50); syncBadge(); renderSoon() }, { order: 'at', limit: 50 }, () => { }) }
// 앱 아이콘 숫자 = 안 읽은 알림 수 (서비스 워커에도 알려서 다음 알림부터 이어서 셈)
function syncBadge() { const n = myPid() ? (S.inbox || []).filter(x => !x.read).length : 0; if (S.badgeN === n) return; S.badgeN = n;
  try { if (n && navigator.setAppBadge) navigator.setAppBadge(n).catch(() => { }); else if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => { }) } catch { }
  try { navigator.serviceWorker?.ready.then(r => r.active?.postMessage({ type: 'badge', n })).catch(() => { }) } catch { } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { S.badgeN = null; syncBadge() } });
function inboxSheet() { const L = S.inbox || []; const ico = { open: '📢', closing: '⏰', promote: '🎉', captain: CAPC, team: '📣', day: '⚽', notice: '📝' };
  const when = t => { const d = new Date(t); const diff = (Date.now() - t) / 60000; return diff < 1 ? '방금' : diff < 60 ? Math.floor(diff) + '분 전' : diff < 1440 ? Math.floor(diff / 60) + '시간 전' : `${d.getMonth() + 1}.${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}` };
  return `<h4>🔔 받은 알림</h4>${L.length ? `<div class="inbox">${L.map(x => `<div class="nti ${x.read ? '' : 'new'}"><span class="nti-ico">${ico[x.type] || '🔔'}</span><div class="nti-b"><b>${esc(String(x.title || '').replace(/^[📢⏰🎉👑Ⓒ📣⚽📝]\s*/u, ''))}</b><p>${esc(x.body || '').replace(/\n/g, '<br>')}</p><small>${when(x.at || 0)}</small></div><button class="nti-del" data-act="ibdel" data-id="${x.id}" aria-label="이 알림 지우기">✕</button></div>`).join('')}</div>` : '<p class="empty">아직 받은 알림이 없음.</p>'}${L.length ? '<button class="btn sm danger" style="margin-top:10px" data-act="ibclear">모두 지우기</button>' : ''}${ibm(`최근 50개까지 보임. 휴대폰 알림을 켜지 않아도 여기에는 쌓임.`)}` }
async function markInboxRead() { const pid = myPid(); const un = (S.inbox || []).filter(x => !x.read && x.id); un.forEach(x => x.read = true); syncBadge(); for (const x of un) { try { await S.store.update(`inbox/${pid}/items/${x.id}`, { read: true }) } catch { } } }
async function queuePush(doc) { try { await S.store.add('pushQueue', { ...doc, by: myPid() || (S.admin ? 'admin' : ''), at: Date.now() }) } catch (e) { console.warn('push queue', e) } }
// 신청 마감 결과 알림 (재정립: 기다릴 일은 알림으로): 마감 시각이 지나면 앱을 연 사람 중 한 명이 한 번만 보냄 (closePushAt으로 중복 막음)
async function closePush(s) { try { if (!s?.date || s.closePushAt || s.practice || !myPid() || isTest() || !s.applyClose || s.stage !== 'apply') return; const cm = new Date(s.applyClose).getTime(); if (!(cm <= nowS()) || nowS() - cm > 6 * 3600e3) return;
  (S.cpTry ||= {}); if (S.cpTry[s.date]) return; S.cpTry[s.date] = 1; const c = classify(s); const sel = [...new Set(c.sel.map(r => r.pid).filter(Boolean))], wait = (c.wait || []).map(r => r.pid).filter(Boolean); if (!sel.length) return;
  let mine = false; await S.store.txn(sp(s.date), d => { if (!d || d.closePushAt) return null; mine = true; return { ...d, closePushAt: Date.now() } }).catch(() => { });
  if (!mine) return; const when = `${fmtDate(s.date)} ${s.time || ''} · ${venueTxt(s) || ''}`.trim();
  await queuePush({ type: 'promote', title: '✅ 선발 확정', body: `${when}\n선발 ${sel.length}명 확정. 팀 발표 후 알림 발송.`, target: 'pids', pids: sel, sid: s.date });
  if (wait.length) await queuePush({ type: 'promote', title: '⏳ 대기 확정', body: `${when}\n대기 ${wait.length}명. 자리 나면 알림 발송.`, target: 'pids', pids: wait, sid: s.date }) } catch (e) { console.warn('close push', e) } }
