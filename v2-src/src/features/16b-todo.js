/* ───────── v2 admin todo ───────── */
// 운영 '할 일' (E안): 끝나지 않은 경기마다 지금 할 단계 + 진행 막대, 다음 달 일정이 없으면 일정 생성
XICO.check = '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>';
function todoItems() { const ids = Object.keys(S.sessions).filter(id => !S.sessions[id]?.practice).sort(); const t = today(); const L = [];
  const nx = nextSid(); const cand = ids.filter(id => !S.sessions[id].closed && (id <= t ? sessMatches(id).length || S.sessions[id].stage !== 'apply' : id === nx || id === runSid()));
  for (const id of cand) { const s = S.sessions[id]; const k = RUN_STEPS.findIndex(([x]) => !stepDone(s, x)); if (k < 0) continue; const [key, lab] = RUN_STEPS[k]; const c = appCounts(s);
    const sub = key === 'apply' ? `신청 ${appTotal(s)}${s.capacity ? ' / ' + s.capacity : ''}${s.applyClose ? ' · 마감 ' + fmtDT(s.applyClose).replace(/ \(.\)/, '') : ''}` : key === 'settle' ? '정산 대기' : key === 'result' || key === 'match' ? `${sessMatches(id).filter(m => m.status === 'done').length} / ${sessMatches(id).length || NG(s)}경기` : `확정 ${c.sel}명`;
    L.push({ id, no: s.no || '-', lab, sub, k, key, N: runSteps(s).length }) }
  const d = new Date(nowS()); const nm = new Date(d.getFullYear(), d.getMonth() + 1, 1); const ym = `${nm.getFullYear()}-${p2(nm.getMonth() + 1)}`;
  if (d.getDate() >= 15 && !ids.some(id => id.startsWith(ym))) L.push({ plan: true, no: `${nm.getMonth() + 1}월`, lab: '일정 생성', sub: `${nm.getMonth() + 1}월 경기 일정 없음` });
  /* 0.6.137: 앞으로 할 경기(오늘 포함, 가까운 순) → 다음 달 일정 → 지난 경기(최근 순) */
  const up = L.filter(x => !x.plan && x.id >= t), plan = L.filter(x => x.plan), past = L.filter(x => !x.plan && x.id < t).reverse();
  return [...up, ...plan, ...past] }
// 재정립 4단계: 준비 → 모집 → 팀 → 경기·정산 — 맨 앞 경기의 지금 단계와 할 일 하나를 크게
const PHASES = ['준비', '모집', '팀', '경기·정산'];
function phaseOf(x) { const s = S.sessions[x.id]; if (x.key === 'apply') return s?.applyOpen && new Date(s.applyOpen).getTime() > nowS() ? 0 : 1; return ['captain', 'draft', 'trade'].includes(x.key) ? 2 : 3 }
function todoNow(x) { if (!x || x.plan) return ''; const ph = phaseOf(x); const s = S.sessions[x.id];
  const what = { apply: ph === 0 ? '신청 오픈 대기 · 일정 확인' : '신청 접수 중 · 마감 후 역할 지정', captain: '경기 운영자 · 주장 · 당번 지정', draft: '드래프트 진행', trade: '팀 확정 · 팀 발표', match: '경기 진행', result: '경기 결과 확인', settle: '운영비 정산' }[x.key] || x.lab;
  return `<section class="gl np-now"><div class="np-ph" role="img" aria-label="4단계 중 ${ph + 1}단계 ${PHASES[ph]}">${PHASES.map((n, i) => `<div class="${i < ph ? 'done' : i === ph ? 'cur' : ''}"><i></i><span>${n}</span></div>`).join('')}</div>
    <small>${fmtDate(x.id)}${s?.no ? ` · ${s.no}회` : ''}</small><b>${esc(what)}</b><span>${esc(x.sub)}</span><button class="eg-cta" data-act="gorun" data-id="${x.id}">${esc(x.lab)} 열기</button></section>` }
/* 다가오는 경기: 오늘 이후 경기 최대 5개 — 단계 · 신청 인원 */
function todoUpcoming() { const t = today(); const ids = Object.keys(S.sessions).filter(id => id >= t && !S.sessions[id]?.practice).sort().slice(0, 5); if (!ids.length) return '';
  return `<div class="rx-sec">다가오는 경기</div><section class="gl rx-list np-up">${ids.map(id => { const s = S.sessions[id]; const k = RUN_STEPS.findIndex(([x]) => !stepDone(s, x)); const lab = k < 0 ? '완료' : RUN_STEPS[k][1]; const n = appTotal(s), cap = s.capacity || 0;
    return `<button class="rx-row" data-act="gorun" data-id="${id}"><span class="rx-rk bc tn">${esc(String(s.no || '-'))}</span><span class="rx-nm"><b>${fmtDate(id)}</b><small>${esc(s.time || '')}${s.venue ? ' · ' + esc(String(s.venue).replace(/^.*아이파크몰\s*/, '')) : ''}</small></span><span class="np-up-st">${esc(lab)}</span><span class="rx-val"><b class="bc tn">${n}</b><small>${cap ? '/' + cap : ''}명</small></span></button>` }).join('')}</section>` }
function viewTodo() { const L = todoItems(); const rest = L.slice(L[0] && !L[0].plan ? 1 : 0);
  const tasks = rest.length ? `<div class="rx-sec">${rest.length < L.length ? '다른 할 일' : '할 일 목록'}</div><section class="eg-tasks">${rest.map(x => `<button class="gl eg-task" ${x.plan ? 'data-act="tab" data-v="manage"' : `data-act="gorun" data-id="${x.id}"`}><div class="eg-task-r"><span class="bc eg-no">${esc(String(x.no))}</span><span class="eg-tt"><b>${esc(x.lab)}</b><span>${!x.plan && x.id < today() ? fmtDate(x.id) + ' · ' : ''}${esc(x.sub)}</span></span><i aria-hidden="true">›</i></div><div class="eg-seg" ${x.plan ? 'aria-hidden="true"' : `role="img" aria-label="${x.N}단계 중 ${x.k}단계 완료"`}>${Array.from({ length: x.N || 7 }, (_, j) => `<i class="${!x.plan && j < x.k ? 'on' : ''}"></i>`).join('')}</div></button>`).join('')}</section>` : '';
  return `<div class="e-home eg np-todo">${rxHd('할 일', L.length ? `${L.length}건 · 다가오는 경기부터` : '지금 할 일 없음')}<div class="np-todo-g"><div class="np-todo-l">${L[0] && !L[0].plan ? '<div class="rx-sec">지금 할 일</div>' : ''}${todoNow(L[0]) || (L.length ? '' : '<section class="gl eg-misc"><b>할 일 없음</b></section>')}${tasks}</div><div class="np-todo-r">${todoUpcoming()}</div></div></div>` }
