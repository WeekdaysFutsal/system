/* ───────── v2 theme ───────── */
// 테마 선택(나이트 피치 / 화이트 / 크리스마스): 모두 같은 레이아웃(th-xmas.th-np)에 색만 바꿈. 기기(localStorage)와 회원 설정(notifPrefs.ui)에 함께 저장
const XMAS_END = Date.parse('2026-12-26T00:00:00+09:00'); /* 크리스마스 테마는 12.25까지만 (12.26 0시부터 숨김 · 쓰던 기기는 나이트 피치로) */
const THEMES_ALL = [['np', '나이트 피치'], ['nw', '화이트'], ['nc', '네오 팝'], ['nh', '스트릿'], ['nb', '전술판'], ['nx', '크리스마스']];
const THEMES = Date.now() < XMAS_END ? THEMES_ALL : THEMES_ALL.filter(x => x[0] !== 'nx'); const THEME_KEYS = THEMES.map(x => x[0]);
/* 기존 주소(/system/)는 index.html의 WF_THEME_LOCK으로 정한 날짜 전까지 한 테마만 (예: 12.25까지 크리스마스, 12.26부터 모든 테마) */
const THEME_LOCK = window.WF_THEME_LOCK || null;
/* 0.6.101: 잠금 기간에도 MY에서 직접 고르면(wf:themeL) 그 테마를 씀 — 고르기 전에는 잠금 테마가 기본 */
function themePicked() { try { return localStorage.getItem('wf:themeL') === '1' } catch { return false } }
function themeLocked() { return !!THEME_LOCK && Date.now() < Date.parse(THEME_LOCK.until) && !themePicked() }
function canTheme() { return true }
// 0.6.61: 예전 라이트 글래스(e)·크리스마스(xmas) 테마는 없앰 — 저장값은 나이트 피치로 (index.html 첫 스크립트)
function curTheme() { if (themeLocked()) return THEME_LOCK.theme; const d = THEME_LOCK && THEME_KEYS.includes(THEME_LOCK.theme) ? THEME_LOCK.theme : 'np'; const t = load('theme', d); return THEME_KEYS.includes(t) ? t : d }
function applyTheme() { const t = curTheme(); const h = document.documentElement; h.classList.add('th-xmas', 'th-np'); h.classList.toggle('th-nw', t === 'nw' || t === 'nc' || t === 'nh'); h.classList.toggle('th-nx', t === 'nx'); for (const k of ['nc', 'nh', 'nb']) h.classList.toggle('th-' + k, t === k); h.classList.remove('xmas', 'th-e'); if (t === 'nx' && !document.getElementById('nxsnow')) { const d = document.createElement('div'); d.id = 'nxsnow'; d.setAttribute('aria-hidden', 'true'); document.body.prepend(d) } const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'nc' ? '#FFE14D' : t === 'nh' ? '#111111' : t === 'nb' ? '#2A2E33' : t === 'nw' ? '#EEF1F5' : t === 'nx' ? '#060A18' : '#0A0F1C' }
function themeRow() { if (!canTheme()) return ''; const t = curTheme(); return `<div class="e-pref"><span>테마</span><div class="opchips">${THEMES.map(([k, l]) => `<button class="chip ${t === k ? 'on' : ''}" data-act="theme" data-id="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div></div>` }
