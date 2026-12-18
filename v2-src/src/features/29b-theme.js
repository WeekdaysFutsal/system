/* ───────── v2 theme ───────── */
// 테마 선택(나이트 피치 / 화이트 / 크리스마스): 모두 같은 레이아웃(th-xmas.th-np)에 색만 바꿈. 기기(localStorage)와 회원 설정(notifPrefs.ui)에 함께 저장
const XMAS_END = Date.parse('2026-12-26T00:00:00+09:00'); /* 크리스마스 테마는 12.25까지만 (12.26 0시부터 숨김 · 쓰던 기기는 나이트 피치로) */
const THEMES_ALL = [['np', '나이트 피치'], ['nw', '화이트'], ['tt', '텔레텍스트'], ['rz', '리소매거진'], ['tk', '테라스니트'], ['cc', '클레이코트'], ['aw', '애시드라인'], ['bb', '버블트랙'], ['tm', '레이더허브'], ['cr', '크롬플래시'], ['nx', '크리스마스']];
/* 0.6.135 스킨 테마: 밝은 스킨은 화이트(th-nw) 위에, 어두운 스킨은 나이트 피치 위에 th-sk 뼈대 + th-<id> 색을 덧입힘 (scripts/gen-skins.mjs) */
const SKIN_LIGHT = ['rz', 'cc', 'bb'], SKIN_DARK = ['tt', 'tk', 'aw', 'tm', 'cr'], SKINS = [...SKIN_LIGHT, ...SKIN_DARK];
const THEME_META = { nw: '#EEF1F5', nx: '#060A18', tt: '#080A0C', rz: '#F7EFE2', tk: '#0B291E', cc: '#E8C5B0', aw: '#070805', bb: '#D6E8FF', tm: '#0C1013', cr: '#111317' };
const THEMES = Date.now() < XMAS_END ? THEMES_ALL : THEMES_ALL.filter(x => x[0] !== 'nx'); const THEME_KEYS = THEMES.map(x => x[0]);
/* 기존 주소(/system/)는 index.html의 WF_THEME_LOCK으로 정한 날짜 전까지 한 테마만 (예: 12.25까지 크리스마스, 12.26부터 모든 테마) */
const THEME_LOCK = window.WF_THEME_LOCK || null;
/* 0.6.101: 잠금 기간에도 MY에서 직접 고르면(wf:themeL) 그 테마를 씀 — 고르기 전에는 잠금 테마가 기본 */
function themePicked() { try { return localStorage.getItem('wf:themeL') === '1' } catch { return false } }
function themeLocked() { return !!THEME_LOCK && Date.now() < Date.parse(THEME_LOCK.until) && !themePicked() }
function canTheme() { return true }
// 0.6.61: 예전 라이트 글래스(e)·크리스마스(xmas) 테마는 없앰 — 저장값은 나이트 피치로 (index.html 첫 스크립트)
function curTheme() { if (themeLocked()) return THEME_LOCK.theme; const d = THEME_LOCK && THEME_KEYS.includes(THEME_LOCK.theme) ? THEME_LOCK.theme : 'np'; const t = load('theme', d); return THEME_KEYS.includes(t) ? t : d }
function applyTheme() { const t = curTheme(); const h = document.documentElement; h.classList.add('th-xmas', 'th-np'); h.classList.toggle('th-nw', t === 'nw' || SKIN_LIGHT.includes(t)); h.classList.toggle('th-nx', t === 'nx'); h.classList.toggle('th-sk', SKINS.includes(t)); for (const k of SKINS) h.classList.toggle('th-' + k, t === k); h.classList.remove('xmas', 'th-e', 'th-nc', 'th-nh', 'th-nb'); if (t === 'nx' && !document.getElementById('nxsnow')) { const d = document.createElement('div'); d.id = 'nxsnow'; d.setAttribute('aria-hidden', 'true'); document.body.prepend(d) } const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = THEME_META[t] || '#0A0F1C' }
/* 0.6.136: 테마가 많아져 칩 대신 드롭다운(기본 · 밝은 · 어두운 · 시즌 묶음) */
function themeRow() { if (!canTheme()) return ''; const t = curTheme(); const G = [['기본', ['np', 'nw']], ['밝은 테마', SKIN_LIGHT], ['어두운 테마', SKIN_DARK], ['시즌', ['nx']]];
  const opt = k => { const x = THEMES.find(y => y[0] === k); return x ? `<option value="${k}" ${t === k ? 'selected' : ''}>${x[1]}</option>` : '' };
  return `<div class="e-pref e-pref-theme"><label class="sr" for="themesel">테마</label><select id="themesel" class="inp themesel" data-in="themesel">${G.map(([g, ks]) => { const o = ks.map(opt).join(''); return o ? `<optgroup label="${g}">${o}</optgroup>` : '' }).join('')}</select></div>` }
