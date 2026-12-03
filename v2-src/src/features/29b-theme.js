/* ───────── v2 theme ───────── */
// 테마 선택(E안 라이트 글래스 / 크리스마스): 누구나 설정에서 고를 수 있어요. 기기(localStorage)와 회원 설정(notifPrefs.ui)에 함께 저장
const THEMES = [['e', 'E안 · 라이트 글래스'], ['xmas', '크리스마스']];
function canTheme() { return true }
function curTheme() { return load('theme', 'e') === 'xmas' ? 'xmas' : 'e' }
function applyTheme() { const t = curTheme(); const h = document.documentElement; h.classList.toggle('th-xmas', t === 'xmas'); h.classList.toggle('xmas', t === 'xmas'); h.classList.toggle('th-e', t !== 'xmas'); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'xmas' ? '#09130F' : '#F6FBFB' }
function themeCard() { if (!canTheme()) return ''; const t = curTheme(); return `<h2>테마</h2><div class="panel pad"><div class="opchips">${THEMES.map(([k, l]) => `<button class="chip ${t === k ? 'on' : ''}" data-act="theme" data-id="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div></div>` }
function themeRow() { const t = curTheme(); return `<div class="e-pref"><span>테마</span><div class="opchips">${THEMES.map(([k, l]) => `<button class="chip ${t === k ? 'on' : ''}" data-act="theme" data-id="${k}" aria-pressed="${t === k}">${k === 'e' ? 'E안 글래스' : l}</button>`).join('')}</div></div>` }
