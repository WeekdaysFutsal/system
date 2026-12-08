/* ───────── simple login (name + 4-digit PIN) ───────── */
async function sha(txt) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') }
const pinHash = (pid, pin) => sha(`${pid}:${pin}:wd-futsal-v1`);
function loadAuth() { try { const s = sessionStorage.getItem('wf:auth'); if (s) return JSON.parse(s) } catch { } return load('auth', null) }
function saveAuth(a, remember) { try { sessionStorage.removeItem('wf:auth') } catch { } save('auth', null); if (!a) return; if (remember) save('auth', a); else try { sessionStorage.setItem('wf:auth', JSON.stringify(a)) } catch { } }
function loginFields(prefix, name) {
  return `<div class="field"><label for="${prefix}-name">이름</label><input id="${prefix}-name" class="inp" type="text" maxlength="20" value="${esc(name || '')}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><p class="lgerr" id="${prefix}-err" role="alert" hidden></p></div>
  <div class="field"><label for="${prefix}-pin">비밀번호 (숫자 4자리)</label><input id="${prefix}-pin" class="inp pin" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="••••">${ibm(`처음이면 지금 입력한 번호가 내 비밀번호로 등록됨.`)}</div>
  <label class="ck autock"><input type="checkbox" id="${prefix}-auto" checked> 자동 로그인 (이 기기에서 다음에도 로그인 유지)</label>` }
async function loginFlow(name, pin, remember) {
  name = (name || '').replace(/\(\s*게\s*\)/g, '').trim().slice(0, 20); pin = (pin || '').trim();
  if (!name) { toast('이름을 입력하기.'); return null } if (!/^\d{4}$/.test(pin)) { toast('비밀번호는 숫자 4자리로 입력하기.'); return null }
  if (name === MASTER_P.name && pin === '1009' && !findPlayer(name)) { S.players[MASTER_PID] = MASTER_P; S.auth = { pid: MASTER_PID, h: 'm' }; saveAuth(S.auth, remember); S.me = '운영진'; toast('마스터 계정으로 들어옴'); return MASTER_PID }
  if (name === TEST_P.name && pin === '9999' && !findPlayer(name)) { S.players[TEST_PID] = TEST_P; S.auth = { pid: TEST_PID, h: 'test' }; saveAuth(S.auth, remember); S.me = name; save('me', name); guardTest(); toast('테스트 계정으로 들어옴 · 일반 회원 화면 (보기 전용)'); return TEST_PID }
  const pid = findPlayer(name);
  if (!pid) { const msg = '회원 명단에 없는 이름. 이름을 다시 확인하기.'; toast(msg); document.querySelectorAll('.lgerr').forEach(e => { e.textContent = `"${name}" — ${msg}`; e.hidden = false }); return null }
  if (isGone(S.players[pid])) { const msg = `${MSTAT[mstatus(S.players[pid])]} 처리된 회원이라 로그인할 수 없음. 운영진에게 문의하기.`; toast(msg); document.querySelectorAll('.lgerr').forEach(e => { e.textContent = msg; e.hidden = false }); return null }
  const h = await pinHash(pid, pin); let a = null; try { a = await S.store.get('auth/' + pid) } catch { }
  if (!a || !a.h) { if (!confirm(`${name} 님의 비밀번호를 ${pin.replace(/./g, '•')}(으)로 등록할까요? 다른 기기에서도 이 번호로 로그인함.`)) return null;
    if (!(await w(() => S.store.set('auth/' + pid, { h, at: Date.now() })))) return null; toast('비밀번호를 등록함.') }
  else if (a.h !== h) { toast('비밀번호가 다름. 잊었다면 운영진에게 초기화를 요청하기.'); return null }
  S.auth = { pid, h }; saveAuth(S.auth, remember); S.me = name; save('me', name); return pid;
}
function loginScreen() {
  return `<div class="lgscreen"><div class="lgcard"><img src="${EMBLEM_SRC}" alt="" class="lgemb"><h1>${esc(CFG.club?.name || 'WEEKDAYS FUTSAL CLUB')}</h1><p class="lgsub">이름과 비밀번호 4자리로 로그인함</p>
    <div class="panel">${loginFields('lg', S.me)}<div class="pad" style="padding-top:4px"><button class="btn primary block lgbtn cta" data-act="login">로그인</button></div></div>
    ${ibm(`처음이면 지금 입력한 비밀번호로 바로 등록됨. 비밀번호를 잊었다면 운영진에게 초기화를 요청하기.`)}
    <button class="linkbtn" data-act="opmode">운영진이신가요? 운영모드로 들어가기 ›</button></div></div>`;
}
function logout() { setTimeout(() => { S.badgeN = null; syncBadge() }, 0); const pt = load('pushToken', null); if (pt) { S.store?.del('pushTokens/' + pt).catch(() => { }); save('pushToken', null) } S.auth = null; /* 이 기기의 알림 연결만 끊음(다른 기기 설정은 그대로) */ saveAuth(null); S.me = ''; save('me', ''); toast('로그아웃함.'); render() }
async function verifyAuth() { if (!S.auth) return; if (isMaster()) { S.players[MASTER_PID] = MASTER_P; S.me = '운영진'; render(); return } if (isTest()) { S.players[TEST_PID] = TEST_P; S.me = TEST_P.name; guardTest(); render(); return } try { const a = await S.store.get('auth/' + S.auth.pid); if (!a || a.h !== S.auth.h || !S.players[S.auth.pid] || isGone(S.players[S.auth.pid])) { const g = isGone(S.players[S.auth.pid]); S.auth = null; saveAuth(null); toast(g ? '탈퇴·제명 처리되어 로그아웃됨.' : '다시 로그인하기.'); render() } else { S.me = S.players[S.auth.pid].name; render() } } catch { } }
// 앱 설치 버튼: 아직 홈 화면 앱으로 열지 않은 사람에게만 보여요
const devOS = () => { const ua = navigator.userAgent; return /SamsungBrowser/i.test(ua) ? 'sam' : /Android/i.test(ua) ? 'chr' : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : '' };
function installable() { return !isStandalone() && !S.installed && (!!S.bip || !!devOS()) }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.bip = e; try { render() } catch { } });
addEventListener('appinstalled', () => { S.installed = true; S.bip = null; try { render() } catch { } });
/* 내 연락처 문서: 회원은 contacts 전체를 구독하지 않으므로 자기 것만 한 번 읽어 둠 */
function myContact() { const pid = myPid(); if (!pid) return {}; if (S.contacts?.[pid]) return S.contacts[pid]; if (S.myC?.pid === pid) return S.myC.d || {};
  if (S.store && !S.myCLoading) { S.myCLoading = true; S.store.get('contacts/' + pid).then(d => { S.myC = { pid, d: d || {} }; S.myCLoading = false; render() }).catch(() => { S.myCLoading = false }) } return {} }
/* 덮어쓰지 않고 기존 연락처(연락처·메모 등)에 합쳐서 저장 */
async function saveMyContact(patch) { const pid = myPid(); if (!pid) return false; const cur = (await S.store.get('contacts/' + pid)) || {}; delete cur.id; const d = { ...cur, ...patch }; await S.store.set('contacts/' + pid, d); S.myC = { pid, d }; if (S.contacts) S.contacts[pid] = d; return true }
const fmtTel = v => { const n = String(v || '').replace(/[^0-9]/g, ''); return n.replace(/^(01\d)(\d{3,4})(\d{4})$/, '$1-$2-$3') || '' };
/* 0.6.102 내 정보: 차량번호 · 연락처 · 생년월일을 한 줄 칸으로, 누르면 팝업에서 입력 */
function myInfoTiles() { const c = myContact(); const T = [['car', '차량번호', myCar()], ['phone', '연락처', c.phone || ''], ['birth', '생년월일', c.birth || '']];
  const IC = { car: '<path d="M5 17h14M5 17a2 2 0 1 1-4 0v-5l2-5h18l2 5v5a2 2 0 1 1-4 0"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>', phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>', birth: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>' };
  return `<div class="qtiles qt-me" style="--n:3">${T.map(([k, l, v]) => `<button class="qtile" data-act="myfield" data-k="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg><b>${l}</b><small class="${v ? 'set' : ''}">${v ? esc(v) : '입력하기'}</small></button>`).join('')}</div>` }
function myFieldSheet(k) { const c = myContact();
  if (k === 'car') return `<h4>🚗 내 차량번호</h4><p>주차 신청할 때 자동으로 채워짐.</p><input id="me-car" class="inp" type="text" maxlength="12" placeholder="예: 12가3456" value="${esc(myCar())}" autocomplete="off"><div class="row" style="margin-top:12px"><button class="btn primary" data-act="carsave">저장</button></div>`;
  if (k === 'phone') return `<h4>📞 연락처</h4><p>운영진만 볼 수 있음. 경기 연락이 필요할 때 씀.</p><input id="me-phone" class="inp" type="tel" inputmode="tel" maxlength="13" placeholder="010-0000-0000" value="${esc(c.phone || '')}" autocomplete="tel"><div class="row" style="margin-top:12px"><button class="btn primary" data-act="mesave">저장</button></div>`;
  return `<h4>🎂 생년월일</h4><p>숫자 6자리 (예: 900101)</p><input id="me-birth" class="inp" type="text" inputmode="numeric" maxlength="8" placeholder="예: 900101" value="${esc(c.birth || '')}" autocomplete="off"><div class="row" style="margin-top:12px"><button class="btn primary" data-act="mesave">저장</button></div>` }
function myCar() { const pid = myPid(); return (pid && S.contacts?.[pid]?.car) || load('car', '') || '' }
async function adminPinOk(pin) { const h = S.meta?.admin?.h; if (h) return (await sha('wd-admin:' + pin)) === h; return pin === String(CFG.adminPin ?? '0000') }
function loginCard() {
  if (S.auth && S.players[S.auth.pid]) { const auto = !!load('auth', null);
    return `<div class="panel pad logged"><div class="lg-me"><span class="av on">${esc(pname(S.auth.pid).slice(-2))}</span><div><b>${esc(pname(S.auth.pid))}</b><small>${auto ? '자동 로그인 켜짐' : '이번 접속에만 로그인'}</small></div></div>
      <div class="row"><button class="btn" data-act="pinchange">비밀번호 변경</button><button class="btn" data-act="logout">로그아웃</button></div>
      ${myInfoTiles()}</div>` }
  return `<div class="panel">${loginFields('lg', S.me)}<div class="pad" style="padding-top:4px"><button class="btn primary block" data-act="login">로그인</button></div></div>`;
}

