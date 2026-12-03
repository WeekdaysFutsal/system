/* ───────── monthly schedule poster ───────── */
function monthsWithSessions() { return [...new Set(Object.keys(S.sessions).map(id => id.slice(0, 7)))].sort() }
function defaultMonth() { const ms = monthsWithSessions(); const t = today().slice(0, 7); const d = new Date(); const nx = `${d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()}-${p2(d.getMonth() === 11 ? 1 : d.getMonth() + 2)}`; return ms.includes(nx) ? nx : ms.includes(t) ? t : ms[ms.length - 1] || t }
function schedCfg() { return { tag: 'WEEKDAYS FUTSAL CLUB', footer: '', ...(S.meta?.sched || {}) } }
function md(id) { const [, m, d] = id.split('-'); return `${+m}/${+d}(${dow(id)})` }
async function drawSchedule(ym, fk) {
  const ss0 = Object.keys(S.sessions).filter(id => id.startsWith(ym)); const fl = schedCfg().footer.split('\n').filter((l, i, a) => i < 8).length;
  const W = 1080, H = Math.max(1515, 895 + 124 + 66 * Math.max(6, ss0.length) + 80 + fl * 50 + 50); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const ssT = Object.keys(S.sessions).filter(id => id.startsWith(ym)).map(id => S.sessions[id]);
  const PF = await posterFonts([schedCfg().footer, schedCfg().tag, ...ssT.map(x => (x.venue || '') + idsToNames(x.p0))], fk);
  const img = await emblem(); const LAT = PF.LAT, KR = PF.KR, BD = PF.BD;
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2A7A3B'); gr.addColorStop(1, '#2E8744'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#23693A'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 520); g.lineTo(0, 150); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 34; g.beginPath(); g.moveTo(-20, 160); g.lineTo(W + 20, 520); g.stroke(); g.lineWidth = 22; g.beginPath(); g.moveTo(640, 360); g.lineTo(W + 20, 230); g.stroke();
  g.fillStyle = '#fff'; g.font = `30px ${BD}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(schedCfg().tag, 36, 56);
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; g.shadowOffsetY = 12; badge(g, img, W / 2, 272, 170); g.restore(); badge(g, img, W / 2, 272, 170);
  const [y, m] = ym.split('-'); g.textAlign = 'center';
  g.fillStyle = '#FF9F1C'; g.font = `112px ${LAT}`; g.fillText(`${y}. ${m}.`, W / 2, 610);
  g.fillStyle = '#fff'; g.font = `112px ${LAT}`; g.fillText('WEEKDAYS', W / 2, 730); g.fillText('MATCH SCHEDULE', W / 2, 850);
  const ss = Object.keys(S.sessions).filter(id => id.startsWith(ym)).sort().map(id => S.sessions[id]);
  const openHs = [...new Set(ss.map(s => (s.applyOpen || '').slice(11, 13)).filter(Boolean))]; const fixedH = openHs.length === 1 ? +openHs[0] : null;
  const cols = [['회차', 150], ['일시', 270], ['장소', 210], [fixedH != null ? `신청\n(${fixedH}시 고정)` : '신청 오픈', 180], ['예약자', 150]];
  const x0 = (W - cols.reduce((a, c) => a + c[1], 0)) / 2, ty = 895, hh = 124, rh = 66, nrows = Math.max(6, ss.length);
  g.fillStyle = '#A9D18E'; g.fillRect(x0, ty, W - 2 * x0, hh); g.fillStyle = '#fff'; g.fillRect(x0, ty + hh, W - 2 * x0, rh * nrows);
  g.strokeStyle = '#9AA3A0'; g.lineWidth = 2; g.strokeRect(x0, ty, W - 2 * x0, hh + rh * nrows);
  let cx = x0; cols.forEach(([t, w], i) => { if (i) { g.beginPath(); g.moveTo(cx, ty); g.lineTo(cx, ty + hh + rh * nrows); g.stroke() }
    g.fillStyle = '#131C2B'; g.font = `34px ${BD}`; const ls = t.split('\n'); ls.forEach((l, j) => g.fillText(l, cx + w / 2, ty + hh / 2 + 12 + (j - (ls.length - 1) / 2) * 42)); cx += w });
  for (let r = 0; r <= nrows; r++) { g.beginPath(); g.moveTo(x0, ty + hh + r * rh); g.lineTo(W - x0, ty + hh + r * rh); g.stroke() }
  ss.forEach((s, r) => { const yy = ty + hh + r * rh + rh / 2 + 12; let cx2 = x0;
    const vals = [[s.no ? `${s.no}회` : '', '#131C2B'], [`${md(s.date)} ${+String(s.time || '00').slice(0, 2)}시`, '#C0392B'], [s.venue || '', '#131C2B'], [s.applyOpen ? md(s.applyOpen.slice(0, 10)) + (fixedH == null ? ' ' + s.applyOpen.slice(11, 16) : '') : '', '#131C2B'], [idsToNames(s.p0), '#131C2B']];
    vals.forEach(([v, col], i) => { const w = cols[i][1]; g.fillStyle = col; fitFont(g, v, `{s}px ${BD}`, 32, w - 16); g.fillText(v, cx2 + w / 2, yy); cx2 += w }) });
  const fy = ty + hh + rh * nrows + 70; g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `34px ${BD}`;
  schedCfg().footer.split('\n').slice(0, 8).forEach((l, i) => { fitFont(g, l, `{s}px ${BD}`, 34, W - 2 * x0); g.fillText(l, x0 + 10, fy + i * 50) });
  return c;
}
async function refreshSchedule() { const ym = S.schedYm || defaultMonth(); const c = await drawSched(ym); (S.schedImg ??= {})[ym] = c.toDataURL('image/png'); const el = document.querySelector('img.schedimg'); if (el) el.src = S.schedImg[ym]; else render() }
async function shareBlob(b, name, download) {
  const file = new File([b], name, { type: 'image/png' });
  if (!download && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return } catch (e) { if (e.name === 'AbortError') return } }
  if (S.store?.dl) { try { await S.store.dl.save({ filename: name, data: b }); toast('이미지를 저장했어요.') } catch (e) { if (e?.code !== 'declined') toast('이 화면에서는 저장할 수 없어요.') } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000); toast('이미지를 저장했어요.');
}
function schedPanel() {
  const ms = monthsWithSessions(); const ym = S.schedYm || defaultMonth(); const img = S.schedImg?.[ym]; if (!img && !S.schedBusy) { S.schedBusy = 1; queueMicrotask(() => refreshSchedule().catch(e => console.error(e)).finally(() => { S.schedBusy = 0 })) } const cf = schedCfg();
  const ss = Object.keys(S.sessions).filter(id => id.startsWith(ym)); const noNo = ss.filter(id => !S.sessions[id].no).length; if (S.admin) queueMicrotask(() => fillThumbs('sched', ym));
  const monthSel = `<select id="sch-ym" class="inp" style="margin-top:12px;max-width:460px" data-in="schedym">${ms.map(x => `<option value="${x}" ${x === ym ? 'selected' : ''}>${x.replace('-', '년 ')}월 (${Object.keys(S.sessions).filter(id => id.startsWith(x)).length}경기)</option>`).join('')}</select>`;
  const form = `<h2>포스터에 들어갈 내용${ib(`입력하면 바로 반영돼요`)}</h2><div class="panel pad pform">
    <div class="field"><label for="sch-tag">🏷️ 왼쪽 위 문구</label><input id="sch-tag" class="inp" type="text" value="${esc(cf.tag)}" data-in="schedf" data-f="tag"></div>
    <div class="field"><label for="sch-ft">📢 아래 안내 문구 <small class="muted">줄바꿈으로 여러 줄</small></label><textarea id="sch-ft" class="inp" rows="3" data-in="schedf" data-f="footer" placeholder="회장 홍길동 : 010-0000-0000&#10;※매달 변경 가능성 있음">${esc(cf.footer)}</textarea></div>
    ${ibm(`경기관리에 입력한 일정(회차, 날짜·시간, 장소, 신청 오픈, 구장 예약자)으로 자동으로 만들어져요.`)}<p class="note" style="margin:6px 0 0">${noNo ? ` 회차가 비어 있는 경기가 ${noNo}개 있어요. 경기관리 표의 "회차" 칸에 입력하면 표에 들어가요.` : ''}</p></div>`;
  return monthSel + `<div class="dgrid"><section>${S.admin ? form + designPanel('sched', ym, schedDesign()) : ''}</section><section><h2>포스터 미리보기</h2>
    <img class="poster schedimg" alt="${ym} 월별 일정표 미리보기" src="${img || ''}" width="1080" height="1515">
    <div class="row" style="margin-top:10px"><button class="btn primary" data-act="schedshare">공유하기</button><button class="btn" data-act="scheddl">이미지 저장</button></div></section></div>`;
}

