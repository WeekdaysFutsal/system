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
  return L }
// 재정립 4단계: 준비 → 모집 → 팀 → 경기·정산 — 맨 앞 경기의 지금 단계와 할 일 하나를 크게
const PHASES = ['준비', '모집', '팀', '경기·정산'];
function phaseOf(x) { const s = S.sessions[x.id]; if (x.key === 'apply') return s?.applyOpen && new Date(s.applyOpen).getTime() > nowS() ? 0 : 1; return ['captain', 'draft', 'trade'].includes(x.key) ? 2 : 3 }
function todoNow(x) { if (!x || x.plan) return ''; const ph = phaseOf(x); const s = S.sessions[x.id];
  const what = { apply: ph === 0 ? '신청 오픈 대기 · 일정 확인' : '신청 접수 중 · 마감 후 역할 지정', captain: '경기 운영자 · 주장 · 당번 지정', draft: '드래프트 진행', trade: '팀 확정 · 팀 발표', match: '경기 진행', result: '경기 결과 확인', settle: '운영비 정산' }[x.key] || x.lab;
  return `<section class="gl np-now"><div class="np-ph" role="img" aria-label="4단계 중 ${ph + 1}단계 ${PHASES[ph]}">${PHASES.map((n, i) => `<div class="${i < ph ? 'done' : i === ph ? 'cur' : ''}"><i></i><span>${n}</span></div>`).join('')}</div>
    <small>지금 할 일 · ${fmtDate(x.id)}${s?.no ? ` · ${s.no}회` : ''}</small><b>${esc(what)}</b><span>${esc(x.sub)}</span><button class="eg-cta" data-act="gorun" data-id="${x.id}">${esc(x.lab)} 열기</button></section>` }
function viewTodo() { const L = todoItems(); 
  return `<div class="e-home eg eg-todo"><section class="eg-adm"><span>ADMIN</span><b>할 일 ${L.length}</b></section>${todoNow(L[0])}<section class="eg-tasks">${L.length ? L.map((x, i) => `<button class="gl eg-task ${i === 0 ? 'now' : ''}" ${x.plan ? 'data-act="tab" data-v="manage"' : `data-act="gorun" data-id="${x.id}"`}><div class="eg-task-r"><span class="bc eg-no">${esc(String(x.no))}</span><span class="eg-tt"><b>${esc(x.lab)}</b><span>${esc(x.sub)}</span></span><i aria-hidden="true">›</i></div><div class="eg-seg" ${x.plan ? 'aria-hidden="true"' : `role="img" aria-label="${x.N}단계 중 ${x.k}단계 완료"`}>${Array.from({ length: x.N || 7 }, (_, j) => `<i class="${!x.plan && j < x.k ? 'on' : ''}"></i>`).join('')}</div></button>`).join('') : '<div class="gl eg-misc"><b>할 일 없음</b></div>'}</section></div>` }
