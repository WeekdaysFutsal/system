import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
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

export default defineConfig({
  base: './',
  plugins: [featureBundle()],
  build: {
    outDir: '../v2',
    emptyOutDir: true,
    target: 'es2020',
    minify: false,
    rollupOptions: { external: [/^https:\/\//] },
  },
});
