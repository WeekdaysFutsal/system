/* 0.6.108 큰 시계: 글자마다 고정 폭 칸 → 숫자가 바뀌어도 자리 · 가운데 ':' 위치가 그대로 */
/* 0.6.112 플립 시계: 바뀐 숫자 칸에만 fl (넘어가는 효과) */
const clkHTML = (t, p) => { const P = [...String(p || '')], T = [...String(t)]; return T.map((ch, i) => `<span class="${/\d/.test(ch) ? 'ck-d' + (p && P.length === T.length && P[i] !== ch ? ' fl' : '') : ch === ':' ? 'ck-c' : 'ck-x'}">${ch}</span>`).join('') };
/* ───────── ticking ───────── */
function tick() {
  const cache = {}; const ci = id => cache[id] || (cache[id] = S.matches[id] ? clockInfo(M(id)) : null);
  document.querySelectorAll('[data-clock],[data-bigclock]').forEach(el => { const id = el.dataset.clock || el.dataset.bigclock; const c = ci(id); if (!c) return; if (el.dataset.bigclock) { if (el.dataset.t !== c.time) { el.innerHTML = clkHTML(c.time, el.dataset.t); el.dataset.t = c.time } } else if (el.textContent !== c.time) el.textContent = c.time; if (el.dataset.bigclock) { el.classList.toggle('over', !!c.over); el.classList.toggle('gk', c.phase === 'gk' || c.phase === 'rest') } });
  { const dd0 = new Date(nowS()).toDateString(); if (S.cdDay && S.cdDay !== dd0 && document.querySelector('.apday')) { S.cdDay = dd0; render() } S.cdDay = dd0 } // 날짜가 바뀌면(신청 당일 0시) 카운트다운으로 바꿈
  { let due = false; document.querySelectorAll('[data-cd]').forEach(el => { const left = +el.dataset.cd - nowS(); const v = cdTxt(left); if (el.textContent !== v) el.textContent = v; if (left <= 0 && el.closest('.apbig.soon, .apfloat.soon')) due = true }); if (due && Date.now() - (S.cdFlip || 0) > 400) { S.cdFlip = Date.now(); render() } } // 정각이 지났는데 아직 ‘열림’면 바로 다시 그림 (백그라운드 타이머 지연 대비)
  document.querySelectorAll('[data-phase]').forEach(el => { const c = ci(el.dataset.phase); if (c && el.textContent !== c.label) el.textContent = c.label });
  document.querySelectorAll('[data-seg]').forEach(el => { const [id, i] = el.dataset.seg.split(':'); const c = ci(id); if (!c) return; const r = [[0, c.a], [c.a, c.b], [c.b, c.c]][+i]; el.style.width = Math.max(0, Math.min(1, (Math.min(c.e, c.c) - r[0]) / (r[1] - r[0] || 1))) * 100 + '%' });
  const eb = document.querySelector('[data-act="end"]'); if (eb && S.openMatch) { const c = ci(S.openMatch); if (c) eb.classList.toggle('primary', c.phase === 'full') }
  if (Date.now() - (S.wpAt || 0) >= 240) { S.wpAt = Date.now(); watchPhases() }
}
setInterval(tick, 100); // 화면 시계는 0.1초마다, 휘슬 점검은 0.25초마다

