import { defineConfig } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// 기능별 파일(src/features/*.js)을 order.json 순서대로 이어 붙여 하나의 앱 모듈로 만들어요.
// 지금 앱(app.js)과 같은 전역 구조를 그대로 유지해서, 두 앱이 같은 데이터를 똑같이 읽고 써요.
const FEAT = resolve(__dirname, 'src/features');
function featureBundle() {
  const ID = 'virtual:wf-app', RID = '\0' + ID;
  return {
    name: 'wf-feature-bundle',
    resolveId(id) { if (id === ID) return RID },
    load(id) {
      if (id !== RID) return;
      const order = JSON.parse(readFileSync(resolve(FEAT, 'order.json'), 'utf8'));
      return order.map(n => { const f = resolve(FEAT, n + '.js'); this.addWatchFile(f); return readFileSync(f, 'utf8') }).join('');
    },
  };
}

// 기존 주소(/system/) 첫 화면: v2 빌드를 그대로 쓰되 경로만 바꾸고, 정한 날짜 전까지 한 테마로 고정
// (12.25까지 크리스마스만 · 12.26 0시(KST)부터 나이트 피치 · 화이트도 선택). 예전 앱(0.5.x)은 /system/v1.html
const ROOT_LOCK = { theme: 'nx', until: '2026-12-26T00:00:00+09:00' };
function rootIndex() {
  return {
    name: 'wf-root-index',
    closeBundle() {
      let h = readFileSync(resolve(__dirname, '../v2/index.html'), 'utf8');
      h = h.replaceAll('./assets/', 'v2/assets/').replace('src="../config.js"', 'src="config.js"').replace('src="snow.js"', 'src="v2/snow.js"')
        .replace('<title>WD_FUTSAL v2</title>', '<title>WD_FUTSAL</title>').replaceAll('content="WDFS v2"', 'content="WDFS"')
        .replace('<meta name="theme-color" content="#0A0F1C">', '<meta name="theme-color" content="#0A1712">')
        .replace('html.th-np #boot{background:#0A0F1C}', 'html.th-np #boot{background:#0A0F1C}html.th-nw #boot{background:#EEF1F5}html.th-nx #boot{background:#0A1712}')
        .replace('<head>\n<script>', `<head>\n<script>window.WF_BASE='./';window.WF_THEME_LOCK=${JSON.stringify(ROOT_LOCK)}</script>\n<script>`);
      if (!h.includes('WF_THEME_LOCK=')) throw new Error('root index: lock script not injected');
      writeFileSync(resolve(__dirname, '../index.html'), h);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [featureBundle(), rootIndex()],
  build: {
    outDir: '../v2',
    emptyOutDir: true,
    target: 'es2020',
    minify: false,
    rollupOptions: { external: [/^https:\/\//] },
  },
});
