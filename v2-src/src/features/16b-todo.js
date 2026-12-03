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
function viewTodo() { const L = todoItems(); 
  return `<div class="e-home eg eg-todo"><section class="eg-adm"><span>ADMIN</span><b>할 일 ${L.length}</b></section><section class="eg-tasks">${L.length ? L.map((x, i) => `<button class="gl eg-task ${i === 0 ? 'now' : ''}" ${x.plan ? 'data-act="tab" data-v="manage"' : `data-act="gorun" data-id="${x.id}"`}><div class="eg-task-r"><span class="bc eg-no">${esc(String(x.no))}</span><span class="eg-tt"><b>${esc(x.lab)}</b><span>${esc(x.sub)}</span></span><i aria-hidden="true">›</i></div><div class="eg-seg" ${x.plan ? 'aria-hidden="true"' : `role="img" aria-label="${x.N}단계 중 ${x.k}단계 완료"`}>${Array.from({ length: x.N || 7 }, (_, j) => `<i class="${!x.plan && j < x.k ? 'on' : ''}"></i>`).join('')}</div></button>`).join('') : '<div class="gl eg-misc"><b>할 일 없음</b></div>'}</section><section class="gl eg-menu eg-admgo">${eRow('tab', '', '일정', '', 'data-v="manage"')}${eRow('tab', '', '경기 진행', '', 'data-v="run"')}${eRow('tab', '', '운영', '', 'data-v="notice"')}</section></div>` }
