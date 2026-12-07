/* ───────── v2 theme ───────── */
// 테마 선택(나이트 피치 / E안 라이트 글래스 / 크리스마스): 누구나 설정에서 고를 수 있어요. 기기(localStorage)와 회원 설정(notifPrefs.ui)에 함께 저장
const THEMES = [['np', '나이트 피치'], ['e', 'E안 · 라이트 글래스'], ['xmas', '크리스마스']];
function canTheme() { return true }
// 0.6.32: 나이트 피치 도입 — 이전에 저장된 테마(라이트 글래스·크리스마스)는 한 번만 나이트 피치로 바꿈 (index.html 첫 스크립트)
function curTheme() { const t = load('theme', 'np'); return ['np', 'e', 'xmas'].includes(t) ? t : 'np' }
function applyTheme() { const t = curTheme(); const h = document.documentElement; h.classList.toggle('th-xmas', t !== 'e'); h.classList.toggle('th-np', t === 'np'); h.classList.toggle('xmas', t === 'xmas'); h.classList.toggle('th-e', t === 'e'); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'xmas' ? '#09130F' : t === 'np' ? '#0A0F1C' : '#F6FBFB' }
function themeCard() { if (!canTheme()) return ''; const t = curTheme(); return `<h2>테마</h2><div class="panel pad"><div class="opchips">${THEMES.map(([k, l]) => `<button class="chip ${t === k ? 'on' : ''}" data-act="theme" data-id="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div></div>` }
function themeRow() { const t = curTheme(); return `<div class="e-pref"><span>테마</span><div class="opchips">${THEMES.map(([k, l]) => `<button class="chip ${t === k ? 'on' : ''}" data-act="theme" data-id="${k}" aria-pressed="${t === k}">${k === 'e' ? '라이트 글래스' : l}</button>`).join('')}</div></div>` }
