# WD_FUTSAL (Weekdays Futsal Club 운영 앱)

회원 신청 → 주장·순번 → 드래프트·채팅 → 밸런스 조정 → 공지 이미지 → 경기모드(타이머·휘슬·점수) → 결과·기록·정산까지 하는 클럽 웹앱(PWA).
원래 claude.ai 채팅에서 만들던 것을 Claude Code로 옮겨왔음. 사용자 안내 문서는 README.md(한국어).

## 구조
- **현재 앱 = `v2-src/` (Vite)** → `npm run build` 시 `../v2/`에 빌드되고, `vite.config.js`의 `rootIndex` 플러그인이 루트 `index.html`을 자동 생성함. **루트 `index.html`과 `v2/`는 빌드 결과물이라 직접 고치지 않음.**
- `v2-src/src/features/*.js`: 기능별 파일. ES 모듈이 아니라 `order.json` 순서대로 **문자열로 이어 붙여** 하나의 전역 스코프 모듈이 됨 → 파일 간 함수·변수는 전역 공유. 새 파일은 `order.json`에 추가해야 포함됨.
- `v2-src/src/styles/`: 테마 CSS(np 나이트피치, nw 화이트, nx 크리스마스 등). `*.gen.css`는 `v2-src/scripts/gen-*.py`로 생성.
- `config.js`(루트): Firebase 설정, 운영진 PIN, 조끼 색, 구장 목록 등. 빌드에 포함되지 않고 런타임에 로드됨.
- 데이터: Firebase Firestore(프로젝트 `wd-futsal`) + 익명 인증. 규칙은 `firestore.rules`.
- 레거시: 루트 `app.js`/`style.css`/`v1.html`(옛 0.5.x 앱), `sim/`(시뮬레이션 복사본), `demo.html`, `install.html`, `manual.html`, `man/`, `ca/` 이미지.

## 빌드·배포
- GitHub Pages(main 브랜치 루트, 경로 `/system/`). `v2-src/**`를 push하면 `.github/workflows/build-v2.yml`이 빌드해서 `v2/`와 루트 `index.html`을 커밋함.
- 로컬: `cd v2-src && npm install && npm run dev`.

## 규칙
- 버전: `v2-src/src/features/00-core.js`의 `APP_VERSION`과 `v2-src/package.json`의 `version`을 함께 올림. 수정마다 끝자리 +1, "버전업" 요청 시 가운데 자리 +1. 정식 출시 전이라 1.0 미만.
- 변경 내용은 앱 코드의 `CHANGELOG` 목록 맨 위에 추가(앱 내 "업데이트 내용"에 표시됨).
- 모바일(세로, 하단 메뉴)과 PC(왼쪽 세로 메뉴, 두 칸 배치) 둘 다 확인. UI 문구는 한국어 해요체.
- 크리스마스 테마 고정: `vite.config.js`의 `ROOT_LOCK`(2026-12-26 00:00 KST까지 nx).
