/* ───────── v2 admin todo ───────── */
// 운영 '할 일' (E안): 끝나지 않은 경기마다 지금 할 단계 + 진행 막대, 다음 달 일정이 없으면 일정 생성
XICO.check = '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>';
function todoItems() { const ids = Object.keys(S.sessions).filter(id => !S.sessions[id]?.practice).sort(); const t = today(); const L = [];
  const nx = nextSid(); const cand = ids.filter(id => !S.sessions[id].closed && (id <= t ? sessMatches(id).length || S.sessions[id].stage !== 'apply' : id === nx || id === runSid()));
  for (const id of cand) { const s = S.sessions[id]; const k = RUN_STEPS.findIndex(([x]) => !stepDone(s, x)); if (k < 0) continue; const [key, lab] = RUN_STEPS[k]; const c = appCounts(s);
    const sub = key === 'apply' ? `신청 ${appTotal(s)}${s.capacity ? ' / ' + s.capacity : ''}${s.applyClose ? ' · 마감 ' + fmtDT(s.applyClose).replace(/ \(.\)/, '') : ''}` : key === 'settle' ? '정산 대기' : key === 'result' || key === 'match' ? `${sessMatches(id).filter(m => m.status === 'done').length} / ${sessMatches(id).length || NG(s)}경기` : `확정 ${c.sel}명`;
    L.push({ id, no: s.no || '-', lab, sub: `${fmtDate(id)} · ${sub}`, k, key }) }
  const d = new Date(nowS()); const nm = new Date(d.getFullYear(), d.getMonth() + 1, 1); const ym = `${nm.getFullYear()}-${p2(nm.getMonth() + 1)}`;
  if (d.getDate() >= 15 && !ids.some(id => id.startsWith(ym))) L.push({ plan: true, no: `${nm.getMonth() + 1}월`, lab: '일정 생성', sub: `${nm.getMonth() + 1}월 경기 일정 없음` });
  return L }
function viewTodo() { const L = todoItems(); const N = RUN_STEPS.length;
  return `<div class="e-home e-todo"><div class="e-adm"><span>ADMIN</span><b>할 일 ${L.length}</b></div>${L.length ? L.map((x, i) => `<button class="e-card e-task ${i === 0 ? 'now' : ''}" ${x.plan ? 'data-act="tab" data-v="manage"' : `data-act="gorun" data-id="${x.id}"`}><em>${esc(String(x.no))}</em><span><b>${esc(x.lab)}</b><small>${esc(x.sub)}</small></span><i aria-hidden="true">›</i>${x.plan ? '' : `<span class="e-seg" aria-label="${N}단계 중 ${x.k}단계 완료">${Array.from({ length: N }, (_, j) => `<i class="${j < x.k ? 'on' : j === x.k ? 'cur' : ''}"></i>`).join('')}</span>`}</button>`).join('') : '<div class="e-card e-misc"><b>할 일 없음</b></div>'}<div class="e-acts e-adm-go"><button class="e-act" data-act="tab" data-v="manage">일정</button><button class="e-act" data-act="tab" data-v="run">경기 진행</button><button class="e-act" data-act="tab" data-v="notice">운영</button></div></div>` }
