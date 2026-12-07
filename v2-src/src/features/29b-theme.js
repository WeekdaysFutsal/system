/* ───────── v2 theme ───────── */
// 테마 선택(나이트 피치 / 화이트 / 크리스마스): 모두 같은 레이아웃(th-xmas.th-np)에 색만 바꿈. 기기(localStorage)와 회원 설정(notifPrefs.ui)에 함께 저장
const THEMES = [['np', '나이트 피치'], ['nw', '화이트'], ['nx', '크리스마스']]; const THEME_KEYS = THEMES.map(x => x[0]);
function canTheme() { return true }
// 0.6.61: 예전 라이트 글래스(e)·크리스마스(xmas) 테마는 없앰 — 저장값은 나이트 피치로 (index.html 첫 스크립트)
function curTheme() { const t = load('theme', 'np'); return THEME_KEYS.includes(t) ? t : 'np' }
function applyTheme() { const t = curTheme(); const h = document.documentElement; h.classList.add('th-xmas', 'th-np'); h.classList.toggle('th-nw', t === 'nw'); h.classList.toggle('th-nx', t === 'nx'); h.classList.remove('xmas', 'th-e'); if (t === 'nx' && !document.getElementById('nxsnow')) { const d = document.createElement('div'); d.id = 'nxsnow'; d.setAttribute('aria-hidden', 'true'); document.body.prepend(d) } const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'nw' ? '#EEF1F5' : t === 'nx' ? '#0A1712' : '#0A0F1C' }
function themeRow() { const t = curTheme(); return `<div class="e-pref"><span>테마</span><div class="opchips">${THEMES.map(([k, l]) => `<button class="chip ${t === k ? 'on' : ''}" data-act="theme" data-id="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div></div>` }
