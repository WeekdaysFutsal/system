import './styles/base.css';
import './styles/theme-e.css';
import './styles/theme-xmas.css';
import './styles/e-layout.css';
import './styles/e-screens.css';
import './styles/eg.css';
import './gyro.js';
import 'virtual:wf-app'; // 정적으로 불러와요 (동적 import는 iOS/Mac Safari에서 순환 참조로 멈출 수 있어요)
// PC(넓은 화면 + 마우스): 앱 화면을 휴대폰 크기 그대로 가운데에 띄움 — 모바일과 같은 디자인 · 하단 메뉴
if (window.__WF_SHELL) {
  const go = () => { document.getElementById('boot')?.remove(); const app = document.getElementById('app'); if (app) app.remove();
    const q = location.search ? location.search + '&pcf=1' : '?pcf=1';
    const f = document.createElement('div'); f.className = 'pcframe'; f.innerHTML = `<iframe src="${location.pathname + q + location.hash}" title="WD FUTSAL" allow="clipboard-write"></iframe>`; document.body.appendChild(f);
    const ifr = f.firstChild; ifr.addEventListener('load', () => { try { document.title = ifr.contentDocument.title } catch {} }) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
}
