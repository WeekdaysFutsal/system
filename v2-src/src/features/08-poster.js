/* ───────── poster (canvas) ───────── */
let EMBLEM = null; function emblem() { if (EMBLEM) return Promise.resolve(EMBLEM); return new Promise(r => { const i = new Image(); i.onload = () => { EMBLEM = i; r(i) }; i.onerror = () => r(null); i.src = EMBLEM_SRC }) }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
function fitFont(g, text, font, size, maxW) { let s = size; g.font = font.replace('{s}', s); while (g.measureText(text).width > maxW && s > 10) { s -= 2; g.font = font.replace('{s}', s) } return s }
function crown(g, x, y, s) { g.save(); g.fillStyle = '#FFC61A'; g.strokeStyle = '#8A5A00'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + s * .78); g.lineTo(x, y + s * .22); g.lineTo(x + s * .27, y + s * .5); g.lineTo(x + s * .5, y); g.lineTo(x + s * .73, y + s * .5); g.lineTo(x + s, y + s * .22); g.lineTo(x + s, y + s * .78); g.closePath(); g.fill(); g.stroke(); g.fillRect(x, y + s * .84, s, s * .16); g.strokeRect(x, y + s * .84, s, s * .16); g.restore() }
function badge(g, img, cx, cy, r) { g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); g.lineWidth = Math.max(2, r * .08); g.strokeStyle = '#000'; g.stroke(); if (img) { g.clip(); g.drawImage(img, cx - r * .92, cy - r * .92, r * 1.84, r * 1.84) } g.restore() }
/* ───────── poster fonts (full Korean glyph sets) ───────── */
const FONT_FILES = [
  ['PaperlogyH', '100 900', 'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2'],
  ['Pretendard', '400', 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/woff2/Pretendard-Regular.woff2'],
  ['Pretendard', '600', 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/woff2/Pretendard-SemiBold.woff2'],
  ['Pretendard', '800', 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/woff2/Pretendard-ExtraBold.woff2'],
  ['PretendardH', '100 900', 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/woff2/Pretendard-ExtraBold.woff2'],
  ['Paperlogy', '400', 'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2'],
  ['Paperlogy', '500', 'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-5Medium.woff2'],
  ['Paperlogy', '600', 'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-6SemiBold.woff2'],
  ['Paperlogy', '700', 'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-7Bold.woff2'],
  ['Paperlogy', '800', 'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2'],
  ['Paperlogy', '900', 'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-9Black.woff2'],
  ['PaperlogyK', '100 900', 'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-9Black.woff2'],
  ['SCDreamH', '100 900', 'https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-8Heavy.woff', 'woff'],
  ['SCDreamM', '100 900', 'https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-6Bold.woff', 'woff']];
async function setPosterFont(kind, v) { if (!POSTER_FONTS.some(x => x[0] === v)) return; toast('글꼴을 불러오는 중이에요…');
  const base = kind === 'team' ? teamDesign(cur()) : schedDesign(); const d = { ...base, font: v }; S.cand[kind] = candList(kind).map(x => ({ ...x, font: v })); await applyDesign(kind, d); toast(`${POSTER_FONTS.find(x => x[0] === v)[1]} 글꼴로 바꿨어요.`); render() }
// 포스터 글꼴 (모두 무료 폰트). 'auto'는 디자인마다 어울리는 글꼴을 골라요.
const POSTER_FONTS = [['auto', '디자인 추천', ''], ['paperlogy', '페이퍼로지', '"PaperlogyH"'], ['paperlogyk', '페이퍼로지 블랙', '"PaperlogyK"'], ['scdream', '에스코어드림', '"SCDreamH"'], ['pretendard', '프리텐다드', '"PretendardH"'], ['nanumgothic', '나눔고딕', '"Nanum Gothic"'], ['nanummyeongjo', '나눔명조', '"Nanum Myeongjo"'], ['nanumpen', '나눔손글씨 펜', '"Nanum Pen Script"'], ['nanumbrush', '나눔손글씨 붓', '"Nanum Brush Script"']];
const THEME_FONT = { stadium: 'paperlogy', night: 'scdream', clean: 'pretendard', stripe: 'paperlogyk' };
function posterFontOf(s, th) { const f = s?.posterFont || S.meta?.poster?.font || 'auto'; const k = POSTER_FONTS.some(x => x[0] === f) ? f : 'auto'; return k === 'auto' ? THEME_FONT[th] || 'paperlogy' : k }
function loadNanum() { if (S.nanumCss) return S.nanumCss; S.nanumCss = new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Nanum+Brush+Script&family=Nanum+Gothic:wght@800&family=Nanum+Myeongjo:wght@800&family=Nanum+Pen+Script&display=block'; l.onload = () => res(true); l.onerror = () => res(false); document.head.appendChild(l); setTimeout(() => res(false), 6000) }); return S.nanumCss }
function loadFam(fam) { S.wf ??= {}; if (S.wf[fam]) return S.wf[fam]; // 필요한 글꼴만 그때그때 받아요
  return (S.wf[fam] = Promise.all(FONT_FILES.filter(f => f[0] === fam).map(async ([f0, wt, url, fmt]) => { const f = new FontFace(f0, `url(${url}) format('${fmt || 'woff2'}')`, { weight: wt, display: 'block' }); await Promise.race([f.load(), new Promise((_, rej) => setTimeout(() => rej('timeout'), 8000))]); document.fonts.add(f) })).then(() => true, () => false)) }
async function loadWebFonts(extra) { const fams = ['PaperlogyH', 'Pretendard', ...(extra || [])]; const r = await Promise.all(fams.map(loadFam)); const ok = {}; fams.forEach((f, i) => { if (r[i]) ok[f] = true }); return ok }
async function posterFonts(texts, fontKey) {
  const pick = POSTER_FONTS.find(x => x[0] === fontKey); const fam = pick?.[2]?.replace(/"/g, ''); const ok = await loadWebFonts(fam && FONT_FILES.some(f => f[0] === fam) ? [fam] : []); const fb = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif'; if (pick && fontKey.startsWith('nanum')) await loadNanum();
  const base = ok.PaperlogyH ? '"PaperlogyH"' : ok.PretendardH ? '"PretendardH"' : '"Black Han Sans"'; const H = pick && pick[2] && (fontKey.startsWith('nanum') || ok[pick[2].replace(/"/g, '')]) ? `${pick[2]},${base}` : base, B = ok.Pretendard ? '"Pretendard"' : '"IBM Plex Sans KR"';
  const all = [...new Set((texts || []).join(' ') + ' 0123456789월화수목금토일요일회차일시장소신청예약자구장비밀번호공지')].join('');
  try { await Promise.all([`900 80px ${H}`, `800 60px ${H}`, `80px ${H}`, `400 40px ${B}`, `700 40px ${B}`, `80px "Anton"`].map(f => document.fonts.load(f, all))) } catch { }
  return { LAT: `"Anton",${H},Impact,sans-serif`, KR: `${H},${fb}`, BD: `${B},${fb}`, H, B };
}
const POSTER_THEMES = [['stadium', '스타디움', '#1B4AA8', '#23692C'], ['night', '나이트', '#05070F', '#FFD21F'], ['clean', '클린', '#F4F6FA', '#0B1E5B'], ['stripe', '팀 컬러', '#D7263D', '#1E46C8']];
function posterTheme(s) { const t = s?.posterTheme || S.meta?.poster?.theme; return POSTER_THEMES.some(x => x[0] === t) ? t : 'stadium' }
function wrapText(g, text, maxW, maxLines) { const out = []; for (const para of String(text || '').split('\n')) { let line = ''; for (const ch of para) { if (g.measureText(line + ch).width > maxW && line) { out.push(line); line = ch } else line += ch } out.push(line) } return out.filter((l, i, a) => l.trim() || (i > 0 && i < a.length - 1)).slice(0, maxLines) }
async function drawPoster(s, theme, font) {
  const th = theme || posterTheme(s); const fk = font || posterFontOf(s, th);
  const W = 1086, H = 1448; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const PF = await posterFonts([s.venue || '', s.notice || '', s.evpw || '', '예약 공당 물당 주차 -·()+', ...drinkItems(s), ...KEYS.flatMap(k => teamPlayers(s, k).map(pname)), ...KEYS.map(k => team(s, k).name), ...[...(s.p0 || []), ...(s.duty?.ball || []), ...(s.duty?.drink || []), ...(s.parkWin || [])].filter(p => S.players[p]).map(pname)], fk);
  const dl = dutyList(s); const hasD = dl.some(([, ids]) => ids.length);
  const img = await emblem(); const LAT = PF.LAT, KR = PF.KR;
  const light = th === 'clean';
  const T = { stadium: { head: '#fff', stroke: '#0A0F1E', acc: '#FFD600', card: 'solid', bar: 'rgba(8,10,16,.93)', barInk: '#fff', barLine: 'rgba(255,255,255,.9)' },
    night: { head: '#fff', stroke: null, glow: '#FFD21F', acc: '#FFD21F', card: 'band', panel: 'rgba(255,255,255,.06)', name: '#F2F5FF', bar: 'rgba(255,255,255,.06)', barInk: '#fff', barLine: '#FFD21F' },
    clean: { head: '#fff', stroke: null, acc: '#FFD21F', card: 'band', panel: '#FFFFFF', name: '#131C2B', bar: '#0B1E5B', barInk: '#fff', barLine: '#0B1E5B' },
    stripe: { head: '#fff', stroke: '#0A0F1E', acc: '#FFD600', card: 'band', panel: 'rgba(255,255,255,.94)', name: '#131C2B', bar: 'rgba(8,10,16,.92)', barInk: '#fff', barLine: 'rgba(255,255,255,.9)' } }[th];
  if (th === 'stadium') {
  // sky + stadium
  let gr = g.createLinearGradient(0, 0, 0, 560); gr.addColorStop(0, '#081A55'); gr.addColorStop(.7, '#123A96'); gr.addColorStop(1, '#1B4AA8'); g.fillStyle = gr; g.fillRect(0, 0, W, 560);
  for (const [lx, ly] of [[70, 60], [W - 70, 60]]) { const rg = g.createRadialGradient(lx, ly, 4, lx, ly, 260); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.12, 'rgba(190,215,255,.6)'); rg.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, 400);
    g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { g.beginPath(); g.arc(lx - 24 + i * 24, ly - 12 + j * 26, 8, 0, 7); g.fill() } }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1800; i++) { const y = 250 + rnd() * 140; g.fillStyle = `rgba(${150 + rnd() * 100},${170 + rnd() * 80},255,${.08 + rnd() * .25})`; g.fillRect(rnd() * W, y, 2 + rnd() * 3, 2 + rnd() * 3) }
  // pitch
  gr = g.createLinearGradient(0, 380, 0, H); gr.addColorStop(0, '#2E7A35'); gr.addColorStop(.3, '#23692C'); gr.addColorStop(1, '#174F20'); g.fillStyle = gr; g.fillRect(0, 380, W, H - 380);
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; g.fillRect(0, 380 + i * 90, W, 90) }
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '120,200,110' : '10,50,15'},${.12 + rnd() * .2})`; g.fillRect(rnd() * W, 380 + rnd() * (H - 380), 2, 3) }
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(W / 2 - 3, 440, 6, H - 440);
  const fade = g.createLinearGradient(0, 360, 0, 470); fade.addColorStop(0, 'rgba(20,60,150,.9)'); fade.addColorStop(1, 'rgba(20,60,150,0)'); g.fillStyle = fade; g.fillRect(0, 360, W, 110);
  } else if (th === 'night') {
    const bg = g.createRadialGradient(W / 2, 260, 40, W / 2, 600, 1100); bg.addColorStop(0, '#16245A'); bg.addColorStop(.55, '#0A1030'); bg.addColorStop(1, '#03050C'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; for (let x = 0; x <= W; x += 54) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() } for (let y = 0; y <= H; y += 54) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }
    g.strokeStyle = 'rgba(255,210,31,.18)'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, 300, 230, 0, Math.PI * 2); g.stroke();
  } else if (th === 'clean') {
    g.fillStyle = '#EEF1F6'; g.fillRect(0, 0, W, H); g.fillStyle = '#0B1E5B'; g.fillRect(0, 0, W, 470);
    g.fillStyle = '#FFD21F'; g.fillRect(0, 466, W, 8);
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, 470, 200, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(0, 470); g.lineTo(W, 470); g.stroke();
  } else {
    const cols = TK(s).map(k => team(s, k).color); g.fillStyle = '#0A0F1E'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H / 2); g.rotate(-Math.PI / 9); const sw = 260; for (let i = -6; i <= 6; i++) { g.fillStyle = cols[((i % 3) + 3) % 3]; g.fillRect(i * sw - sw / 2, -H, sw, H * 2) } g.restore();
    const ov = g.createLinearGradient(0, 0, 0, H); ov.addColorStop(0, 'rgba(6,10,24,.78)'); ov.addColorStop(.4, 'rgba(6,10,24,.45)'); ov.addColorStop(1, 'rgba(6,10,24,.7)'); g.fillStyle = ov; g.fillRect(0, 0, W, H);
  }
  const outline = (txt, x, y, lw) => { g.save(); if (T.glow) { g.shadowColor = T.glow; g.shadowBlur = 26 } if (T.stroke) { g.lineWidth = lw; g.strokeStyle = T.stroke; g.lineJoin = 'round'; g.strokeText(txt, x, y) } g.fillText(txt, x, y); g.restore() };
  // headline
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = T.head;
  g.font = `44px ${LAT}`; const club = (CFG.club?.name || 'WEEKDAYS FUTSAL CLUB').toUpperCase(); const cw = g.measureText(club).width; g.fillText(club, W / 2, 72);
  g.fillStyle = th === 'night' ? T.acc : T.head; g.fillRect(175, 50, W / 2 - cw / 2 - 195, 4); g.fillRect(W / 2 + cw / 2 + 20, 50, W / 2 - cw / 2 - 195, 4);
  g.fillStyle = T.head; g.font = `172px ${LAT}`; const tW = g.measureText('MATCH DAY').width; g.save(); if (th === 'stadium') { g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowOffsetY = 6; g.shadowBlur = 14 } outline('MATCH DAY', W / 2, 212, 10); g.restore();
  g.fillStyle = th === 'night' ? T.acc : T.head; const sideL = W / 2 - tW / 2 - 20; if (sideL > 60) { g.fillRect(24, 136, sideL - 24, 4); g.fillRect(W - sideL, 136, sideL - 24, 4) }
  g.fillRect(24, 236, W / 2 - 84, 4); g.fillRect(W / 2 + 60, 236, W / 2 - 84, 4);
  badge(g, img, W / 2, 238, 48);
  // date line
  const [, mm, dd] = s.date.split('-'); const parts = [[`${mm}.${dd}. `, T.head], [dow(s.date) + '요일', T.acc], [`  ${s.time || ''}`, T.head]];
  g.font = `96px ${KR}`; const tw = parts.reduce((a, [t]) => a + g.measureText(t).width, 0); let x = W / 2 - tw / 2; g.textAlign = 'left';
  for (const [t, col] of parts) { g.fillStyle = col; outline(t, x, 362, 12); x += g.measureText(t).width }
  g.textAlign = 'center'; fitFont(g, s.venue || '', `{s}px ${KR}`, 72, W - 120); g.fillStyle = T.head; outline(s.venue || '', W / 2, 448, 11);
  // team cards
  const top = th === 'clean' ? 492 : 472, bot = hasD ? 1098 : 1186, gap = 14, nT = TK(s).length, cwid = (W - 48 - gap * (nT - 1)) / nT; const lists = TK(s).map(k => teamPlayers(s, k)); const rows = Math.max(6, ...lists.map(l => l.length));
  TK(s).forEach((k, i) => { const t = team(s, k); const x0 = 24 + i * (cwid + gap); const ink = inkOn(t.color);
    if (T.card === 'solid') {
      g.save(); rr(g, x0, top, cwid, bot - top, 16); g.fillStyle = t.color; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 16; g.fill(); g.restore();
      g.save(); rr(g, x0, top, cwid, bot - top, 16); g.lineWidth = 4; g.strokeStyle = ink === '#FFFFFF' ? (i === 0 ? '#4FB2FF' : 'rgba(255,255,255,.85)') : 'rgba(0,0,0,.55)'; g.stroke(); g.restore();
    } else {
      g.save(); rr(g, x0, top, cwid, bot - top, 18); g.fillStyle = T.panel; g.shadowColor = light ? 'rgba(11,30,91,.16)' : 'rgba(0,0,0,.4)'; g.shadowBlur = light ? 22 : 16; g.shadowOffsetY = light ? 6 : 0; g.fill(); g.restore();
      g.save(); rr(g, x0, top, cwid, bot - top, 18); g.clip(); g.fillStyle = t.color; g.fillRect(x0, top, cwid, 150); g.restore();
      if (th === 'night') { g.save(); rr(g, x0, top, cwid, bot - top, 18); g.lineWidth = 3; g.strokeStyle = t.color; g.shadowColor = t.color; g.shadowBlur = 18; g.stroke(); g.restore() }
      if (light) { g.save(); rr(g, x0, top, cwid, bot - top, 18); g.lineWidth = 2; g.strokeStyle = '#D6DCE4'; g.stroke(); g.restore() }
    }
    badge(g, img, x0 + 68, top + 76, 50);
    g.fillStyle = ink; g.textAlign = 'left'; fitFont(g, t.name, `{s}px ${LAT}`, 66, cwid - 138); g.fillText(t.name, x0 + 128, top + 100);
    if (T.card === 'solid') g.fillRect(x0 + 24, top + 144, cwid - 48, 4);
    const nameCol = T.card === 'solid' ? ink : T.name; g.fillStyle = nameCol;
    const avail = bot - top - 190, step = Math.min(84, avail / rows), fs = Math.min(50, step * .66); g.textAlign = 'center';
    lists[i].forEach((pid, j) => { const nm = pname(pid); const y = top + 190 + step * j + step * .62; const f = fitFont(g, nm, `{s}px ${KR}`, fs, cwid - 70); g.fillText(nm, x0 + cwid / 2 - (j === 0 ? 18 : 0), y);
      if (j === 0 && captainOf(s, k) === pid) { const nw = g.measureText(nm).width; crown(g, x0 + cwid / 2 - 18 + nw / 2 + 10, y - f * .78, f * .8) }
      if (T.card !== 'solid' && j < lists[i].length - 1) { g.fillStyle = light ? '#EEF1F6' : 'rgba(127,140,170,.18)'; g.fillRect(x0 + 30, top + 190 + step * (j + 1), cwid - 60, 2); g.fillStyle = nameCol } });
  });
  // info bar
  const by = hasD ? 1120 : 1212, bh = hasD ? 282 : 176; g.save(); rr(g, 24, by, W - 48, bh, 16); g.fillStyle = T.bar; g.fill(); g.lineWidth = 3; g.strokeStyle = T.barLine; g.stroke(); g.restore();
  g.fillStyle = th === 'night' ? 'rgba(255,210,31,.5)' : 'rgba(255,255,255,.85)'; g.fillRect(24, by + 70 - 1.5, W - 48, 3);
  const r1 = by + 35, r2 = by + 70 + (hasD ? 96 : 0) + 53; g.textBaseline = 'middle';
  if (hasD) { g.fillRect(24, by + 166 - 1.5, W - 48, 3); drawDutyRow(g, dutySegs(s), 70, by + 118, W - 140, 88, KR, T.barInk, T.acc, th === 'night' ? 'rgba(255,210,31,.5)' : 'rgba(255,255,255,.5)', 34) }
  g.fillStyle = T.barInk; rr(g, 70, r1 - 12, 44, 36, 6); g.fill(); g.lineWidth = 7; g.strokeStyle = T.barInk; g.beginPath(); g.arc(92, r1 - 14, 14, Math.PI, 0); g.stroke(); g.fillStyle = T.bar.startsWith('#') ? T.bar : '#111'; g.fillRect(89, r1 - 2, 6, 14);
  g.textAlign = 'left'; g.fillStyle = T.barInk; g.font = `36px ${LAT}`; g.fillText('E/V Password', 144, r1 + 2); const d1 = 144 + g.measureText('E/V Password').width + 26; g.fillRect(d1, r1 - 22, 3, 44);
  g.fillStyle = T.acc; fitFont(g, s.evpw || '-', `{s}px ${LAT}`, 60, W - 48 - d1 - 40); g.fillText(s.evpw || '-', d1 + 34, r1 + 4);
  g.fillStyle = T.barInk; g.beginPath(); g.moveTo(70, r2 - 10); g.lineTo(88, r2 - 10); g.lineTo(114, r2 - 26); g.lineTo(114, r2 + 24); g.lineTo(88, r2 + 8); g.lineTo(70, r2 + 8); g.closePath(); g.fill(); g.fillRect(78, r2 + 8, 8, 16);
  g.font = `36px ${LAT}`; g.fillText('NOTICE', 144, r2 + 2); const d2 = 144 + g.measureText('NOTICE').width + 26; g.fillRect(d2, r2 - 40, 3, 80);
  // notice: up to 3 lines, { } = highlight
  const nW = W - 48 - d2 - 44; const raw = s.notice || ''; const plain = raw.replace(/[{}]/g, '');
  let nf = 36, lines; for (; nf >= 22; nf -= 2) { g.font = `${nf}px ${KR}`; lines = wrapText(g, plain, nW, 9); if (lines.length * nf * 1.25 <= 96 && lines.length <= 3) break } lines = (lines || []).slice(0, 3);
  const hl = []; let on = false; for (const ch of raw) { if (ch === '{') { on = true; continue } if (ch === '}') { on = false; continue } hl.push(on) }
  let ci0 = 0; const lh = nf * 1.25, y0 = r2 + 2 - (lines.length - 1) * lh / 2; g.font = `${nf}px ${KR}`;
  lines.forEach((ln, li) => { let nx = d2 + 24; const idx = plain.indexOf(ln, ci0); const base = idx >= 0 ? idx : ci0; for (let q = 0; q < ln.length; q++) { g.fillStyle = hl[base + q] ? T.acc : T.barInk; g.fillText(ln[q], nx, y0 + li * lh); nx += g.measureText(ln[q]).width } ci0 = base + ln.length });
  g.textBaseline = 'alphabetic';
  return c;
}
/* ───────── 포스터 시안 엔진: 레이아웃 × 팔레트 × 글꼴 조합으로 서로 다른 시안을 만들어요 ───────── */
const PAL = {
  navy: { n: '네이비', bg: '#0B1E5B', bg2: '#16348F', ink: '#FFFFFF', sub: '#AFC2FF', acc: '#FFD21F', card: '#FFFFFF', cardInk: '#0B1E5B', dark: true },
  pitch: { n: '피치', bg: '#123F22', bg2: '#1F6B38', ink: '#FFFFFF', sub: '#B8E6C4', acc: '#FDE047', card: '#F6FFF8', cardInk: '#123F22', dark: true },
  ink: { n: '잉크', bg: '#111114', bg2: '#26262E', ink: '#F4F4F6', sub: '#9A9AA6', acc: '#FF5A36', card: '#1C1C22', cardInk: '#F4F4F6', dark: true },
  snow: { n: '스노우', bg: '#F5F7FB', bg2: '#E3E8F2', ink: '#0B1E5B', sub: '#5D6B8A', acc: '#E11D48', card: '#FFFFFF', cardInk: '#0B1E5B', dark: false },
  sunset: { n: '선셋', bg: '#3A0D4A', bg2: '#E2562F', ink: '#FFFFFF', sub: '#FFD9C2', acc: '#FFC93C', card: '#FFF6EE', cardInk: '#3A0D4A', dark: true },
  mint: { n: '민트', bg: '#E4F5EE', bg2: '#BFE8D6', ink: '#063B2A', sub: '#3E7563', acc: '#0E7CC9', card: '#FFFFFF', cardInk: '#063B2A', dark: false },
  retro: { n: '레트로', bg: '#F1E2C4', bg2: '#E3C893', ink: '#2B1B0E', sub: '#7A5C3A', acc: '#C8202F', card: '#FFF8EA', cardInk: '#2B1B0E', dark: false },
  electric: { n: '일렉트릭', bg: '#08081F', bg2: '#2626D9', ink: '#FFFFFF', sub: '#A9B4FF', acc: '#00E5FF', card: '#12123A', cardInk: '#FFFFFF', dark: true }
};
const TEAM_LAYS = { stadium: '클래식', magazine: '매거진', ticket: '티켓', split: '스플릿', board: '전광판', swiss: '타이포' };
const SCHED_LAYS = { classic: '클래식', calendar: '달력', list: '리스트', board: '전광판', swiss: '타이포' };
const LAY_FONT = { magazine: 'scdream', ticket: 'paperlogyk', split: 'paperlogy', board: 'pretendard', swiss: 'pretendard', calendar: 'paperlogy', list: 'scdream', stadium: 'paperlogy', classic: 'pretendard' };
const DESIGN_PRESETS = {
  team: [{ lay: 'stadium', pal: 'navy', font: 'auto', seed: 1 }, { lay: 'magazine', pal: 'snow', font: 'auto', seed: 2 }, { lay: 'ticket', pal: 'retro', font: 'auto', seed: 3 }, { lay: 'split', pal: 'ink', font: 'auto', seed: 4 }, { lay: 'board', pal: 'electric', font: 'auto', seed: 5 }, { lay: 'swiss', pal: 'mint', font: 'auto', seed: 6 }],
  sched: [{ lay: 'classic', pal: 'pitch', font: 'auto', seed: 1 }, { lay: 'calendar', pal: 'navy', font: 'auto', seed: 2 }, { lay: 'list', pal: 'retro', font: 'auto', seed: 3 }, { lay: 'board', pal: 'ink', font: 'auto', seed: 4 }, { lay: 'swiss', pal: 'snow', font: 'auto', seed: 5 }]
};
const dKey = d => `${d.lay}.${d.pal}.${d.font}.${d.seed}`;
function dName(kind, d) { return `${(kind === 'team' ? TEAM_LAYS : SCHED_LAYS)[d.lay] || d.lay} · ${PAL[d.pal]?.n || ''}` }
// 🎲 새 시안 보기: 레이아웃 × 팔레트 × 글꼴을 무작위로 섞어 새 시안 n개를 만들어요
function newDesigns(kind, n) { const lays = Object.keys(kind === 'team' ? TEAM_LAYS : SCHED_LAYS).filter(l => l !== 'stadium' && l !== 'classic'), pals = Object.keys(PAL), fonts = POSTER_FONTS.map(x => x[0]).filter(k => k !== 'auto'); const out = [], seen = new Set();
  while (out.length < n) { const seed = 1 + Math.floor(Math.random() * 99999); const lay = lays[Math.floor(Math.random() * lays.length)]; const d = { lay, pal: pals[Math.floor(Math.random() * pals.length)], font: fonts[Math.floor(Math.random() * fonts.length)], seed }; const k = d.lay + d.pal; if (seen.has(k) && seen.size < lays.length * pals.length) continue; seen.add(k); out.push(d) } return out }
function legacyTeam(t) { return t === 'night' ? { lay: 'board', pal: 'ink', font: 'auto', seed: 5 } : t === 'clean' ? { lay: 'swiss', pal: 'snow', font: 'auto', seed: 6 } : t === 'stripe' ? { lay: 'split', pal: 'ink', font: 'auto', seed: 4 } : null }
function teamDesign(s) { const d = s?.posterDesign || legacyTeam(s?.posterTheme) || S.meta?.poster?.design; return d && TEAM_LAYS[d.lay] && PAL[d.pal] ? d : DESIGN_PRESETS.team[0] }
function schedDesign() { const d = S.meta?.sched?.design; return d && SCHED_LAYS[d.lay] && PAL[d.pal] ? d : DESIGN_PRESETS.sched[0] }
const fontOf = d => (d.font && d.font !== 'auto' && POSTER_FONTS.some(x => x[0] === d.font)) ? d.font : (LAY_FONT[d.lay] || 'paperlogy');
function seeded(seed) { let x = (seed || 1) % 2147483647; return () => (x = (x * 16807) % 2147483647) / 2147483647 }
function teamData(s) { return TK(s).map(k => { const t = team(s, k); return { k, name: t.name, color: t.color, ink: inkOn(t.color), list: teamPlayers(s, k), cap: captainOf(s, k) } }) }
function bgFill(g, P, W, H, rnd, mode) { const gr = g.createLinearGradient(0, 0, mode === 'diag' ? W : 0, H); gr.addColorStop(0, P.bg); gr.addColorStop(1, mode === 'flat' ? P.bg : mix(P.bg, P.bg2, .55)); g.fillStyle = gr; g.fillRect(0, 0, W, H) }
function mix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') }
function alpha(h, a) { const p = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return `rgba(${p.join(',')},${a})` }
function namesGrid(g, list, cap, x, y, w, h, cols, font, ink, maxFs, top) { const rows = Math.max(1, Math.ceil(list.length / cols)); const cw = w / cols, rh = Math.min(h / rows, maxFs * 1.7); const fs0 = Math.min(maxFs, rh * .62);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink;
  list.forEach((pid, i) => { const r = Math.floor(i / cols), c = i % cols; const cx = x + cw * c + cw / 2, cy = y + rh * r + rh / 2 + (top ? 0 : (h - rh * rows) / 2); const nm = pname(pid); const f = fitFont(g, nm, font, fs0, cw - (pid === cap ? 46 : 14)); g.fillText(nm, cx - (pid === cap ? 16 : 0), cy);
    if (pid === cap) { const nw = g.measureText(nm).width; crown(g, cx - 16 + nw / 2 + 8, cy - f * .55, f * .74) } });
  g.textBaseline = 'alphabetic' }
// 공지 이미지의 도우미 줄: 구장 예약 · 공당 · 물당(물품) · 주차(자리가 있을 때)
function dutyList(s) { const ok = ids => (ids || []).filter(p => p && S.players[p]); return [['예약', ok(s.p0)], ['공당', ok(s.duty?.ball)], ['물당', ok(s.duty?.drink)], ...(parkN(s) ? [['주차', ok(s.parkWin)]] : [])] }
function dutySegs(s) { return dutyList(s).map(([lb, ids]) => [lb, ids.length ? ids.map(p => pname(p) + (lb === '물당' && drinkTaskOf(s, p) ? `(${drinkTaskOf(s, p)})` : '')).join('·') : '-']) }
function drawDutyRow(g, segs, x0, cy, w, h, KR, ink, acc, sep, maxFs) { // 한 줄에 안 들어가면 두 줄로
  const wid = (arr, f) => { g.font = `${f}px ${KR}`; return arr.reduce((q, [lb, nm]) => q + g.measureText(lb + '  ' + nm).width, 0) + (arr.length - 1) * f * 1.6 };
  let lines = [segs], fs = maxFs; while (fs > 24 && wid(segs, fs) > w) fs -= 2;
  if (wid(segs, fs) > w) { const mid = Math.ceil(segs.length / 2); lines = [segs.slice(0, mid), segs.slice(mid)]; fs = Math.min(maxFs, Math.floor(h / 2 / 1.15)); while (fs > 14 && Math.max(wid(lines[0], fs), wid(lines[1], fs)) > w) fs -= 1 }
  const lh = fs * 1.15; g.textBaseline = 'middle'; g.textAlign = 'left';
  lines.forEach((ln, li) => { const yy = cy + (li - (lines.length - 1) / 2) * lh; let xx = x0; g.font = `${fs}px ${KR}`;
    ln.forEach(([lb, nm], i) => { g.fillStyle = ink; g.fillText(lb, xx, yy); xx += g.measureText(lb + '  ').width; g.fillStyle = acc; g.fillText(nm, xx, yy); xx += g.measureText(nm).width; if (i < ln.length - 1) { g.fillStyle = sep; g.fillRect(xx + fs * .75, yy - fs * .45, 2, fs * .9); xx += fs * 1.6 } }) }) }
function infoBlock(g, s, PF, x, y, w, h, o) { // E/V 비밀번호 + 공지(최대 3줄, { } 강조)
  g.save(); if (o.fill) { rr(g, x, y, w, h, o.r ?? 16); g.fillStyle = o.fill; g.fill() } if (o.line) { rr(g, x, y, w, h, o.r ?? 16); g.lineWidth = 3; g.strokeStyle = o.line; if (o.dash) g.setLineDash([12, 9]); g.stroke(); g.setLineDash([]) } g.restore();
  const sepC = o.sep || alpha(o.ink.startsWith('#') ? o.ink : '#FFFFFF', .35);
  // 도우미 줄: 공당 · 물당 · 주차(자리가 있을 때) — 정해진 사람이 있으면 이미지에 같이 들어가요
  const dl = dutyList(s); const hasD = dl.some(([, ids]) => ids.length);
  const rowH = hasD ? Math.round(h * .25) : 0; const dH = hasD ? Math.round(h * .38) : 0; const half = hasD ? rowH + dH : Math.round(h * .4);
  g.fillStyle = sepC; g.fillRect(x + 20, y + half - 1, w - 40, 2); if (hasD) g.fillRect(x + 20, y + rowH - 1, w - 40, 2);
  g.textBaseline = 'middle'; g.textAlign = 'left'; const r1 = y + (hasD ? rowH : half) / 2, r2 = y + half + (h - half) / 2;
  if (hasD) drawDutyRow(g, dutySegs(s), x + 34, y + rowH + dH / 2 + 2, w - 68, dH - 8, PF.KR, o.ink, o.acc, sepC, 30);
  g.fillStyle = o.ink; g.font = `30px ${PF.LAT}`; const l1 = o.labels?.[0] || 'E/V PASSWORD'; g.fillText(l1, x + 34, r1 + 2); const d1 = x + 34 + g.measureText(l1).width + 26;
  g.fillStyle = o.acc; fitFont(g, s.evpw || '-', `{s}px ${PF.LAT}`, 58, x + w - d1 - 30); g.fillText(s.evpw || '-', d1, r1 + 4);
  g.fillStyle = o.ink; g.font = `30px ${PF.LAT}`; const l2 = o.labels?.[1] || 'NOTICE'; g.fillText(l2, x + 34, r2 + 2); const d2 = x + 34 + Math.max(g.measureText(l2).width, g.measureText(l1).width * 0) + 26;
  const nW = x + w - d2 - 30, raw = s.notice || '', plain = raw.replace(/[{}]/g, ''); let nf = 34, lines = []; const avail = h - half - 20;
  for (; nf >= 20; nf -= 2) { g.font = `${nf}px ${PF.KR}`; lines = wrapText(g, plain, nW, 9); if (lines.length <= 3 && lines.length * nf * 1.25 <= avail) break } lines = lines.slice(0, 3);
  const hl = []; let on = false; for (const ch of raw) { if (ch === '{') { on = true; continue } if (ch === '}') { on = false; continue } hl.push(on) }
  let ci0 = 0; const lh = nf * 1.25, y0 = r2 + 2 - (lines.length - 1) * lh / 2; g.font = `${nf}px ${PF.KR}`;
  if (!plain.trim()) { g.fillStyle = alpha(o.ink.startsWith('#') ? o.ink : '#FFFFFF', .45); g.fillText('-', d2, r2 + 2) }
  lines.forEach((ln, li) => { let nx = d2; const idx = plain.indexOf(ln, ci0); const base = idx >= 0 ? idx : ci0; for (let q = 0; q < ln.length; q++) { g.fillStyle = hl[base + q] ? o.acc : o.ink; g.fillText(ln[q], nx, y0 + li * lh); nx += g.measureText(ln[q]).width } ci0 = base + ln.length });
  g.textBaseline = 'alphabetic' }
async function drawTeam(s, d) {
  d = d || teamDesign(s); const fk = fontOf(d);
  if (d.lay === 'stadium') return drawPoster(s, 'stadium', fk);
  const W = 1086, H = 1448, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const P = PAL[d.pal] || PAL.navy; const rnd = seeded(d.seed);
  const PF = await posterFonts([s.venue || '', s.notice || '', s.evpw || '', '예약 공당 물당 주차 -·()+', ...drinkItems(s), ...KEYS.flatMap(k => teamPlayers(s, k).map(pname)), ...[...(s.p0 || []), ...(s.duty?.ball || []), ...(s.duty?.drink || []), ...(s.parkWin || [])].filter(p => S.players[p]).map(pname)], fk); const img = await emblem(); const LAT = PF.LAT, KR = PF.KR;
  const T = teamData(s); const [, mm, dd] = s.date.split('-'); const club = (CFG.club?.name || 'WEEKDAYS FUTSAL CLUB').toUpperCase(); const wd = dow(s.date) + '요일', tm = s.time || '';
  if (d.lay === 'magazine') {
    bgFill(g, P, W, H, rnd, 'flat'); const ang = rnd() * .5 - .25;
    g.save(); g.globalAlpha = P.dark ? .07 : .06; g.fillStyle = P.ink; g.font = `620px ${LAT}`; g.textAlign = 'right'; g.translate(W + 40, 760); g.rotate(ang); g.fillText(dd, 0, 0); g.restore();
    g.fillStyle = P.ink; g.textAlign = 'left'; g.font = `34px ${LAT}`; g.fillText(club, 56, 92); g.textAlign = 'right'; g.fillStyle = P.acc; g.fillText(`${s.no ? s.no + 'TH · ' : ''}MATCH DAY`, W - 56, 92);
    g.fillStyle = P.ink; g.fillRect(56, 116, W - 112, 4);
    g.textAlign = 'left'; const dt = `${mm}.${dd}`; fitFont(g, dt, `{s}px ${LAT}`, 320, 700); const dw = g.measureText(dt).width; g.fillText(dt, 46, 420);
    const rx = 46 + dw + 34; g.fillStyle = P.acc; fitFont(g, wd, `{s}px ${KR}`, 70, W - 56 - rx); g.fillText(wd, rx, 250); g.fillStyle = P.ink; fitFont(g, tm, `{s}px ${LAT}`, 120, W - 56 - rx); g.fillText(tm, rx, 400);
    g.fillStyle = P.sub; fitFont(g, s.venue || '', `{s}px ${KR}`, 50, W - 112); g.fillText(s.venue || '', 56, 500); g.fillStyle = P.ink; g.fillRect(56, 534, W - 112, 2);
    const top = 566, bh = 196, gap = 14;
    T.forEach((t, i) => { const y = top + i * (bh + gap); g.save(); rr(g, 56, y, W - 112, bh, 18); g.fillStyle = P.card; g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 18; g.fill(); g.restore();
      g.save(); rr(g, 56, y, W - 112, bh, 18); g.clip(); g.fillStyle = t.color; g.fillRect(56, y, 250, bh); g.restore();
      badge(g, img, 56 + 125, y + 66, 38); g.fillStyle = t.ink; g.textAlign = 'center'; fitFont(g, t.name, `{s}px ${LAT}`, 54, 220); g.fillText(t.name, 56 + 125, y + 160);
      namesGrid(g, t.list, t.cap, 330, y + 14, W - 112 - 290, bh - 28, 3, `{s}px ${KR}`, P.cardInk, 46) });
    infoBlock(g, s, PF, 56, 1212, W - 112, 196, { fill: P.ink, ink: P.bg, acc: P.acc, sep: alpha(P.bg, .3) });
  } else if (d.lay === 'ticket') {
    bgFill(g, P, W, H, rnd, 'diag'); g.save(); g.globalAlpha = .08; g.strokeStyle = P.ink; g.lineWidth = 14; const a = (rnd() > .5 ? 1 : -1) * (Math.PI / 5); g.translate(W / 2, H / 2); g.rotate(a); for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(i * 60, -H); g.lineTo(i * 60, H); g.stroke() } g.restore();
    const tk = (x, y, w, h, notchX, fill) => { g.save(); g.beginPath(); const r = 22, n = 22; g.moveTo(x + r, y); g.lineTo(notchX - n, y); g.arc(notchX, y, n, Math.PI, 0, true); g.lineTo(x + w - r, y); g.arcTo(x + w, y, x + w, y + r, r); g.lineTo(x + w, y + h - r); g.arcTo(x + w, y + h, x + w - r, y + h, r); g.lineTo(notchX + n, y + h); g.arc(notchX, y + h, n, 0, Math.PI, true); g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y + h - r, r); g.lineTo(x, y + r); g.arcTo(x, y, x + r, y, r); g.closePath(); g.fillStyle = fill; g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 20; g.shadowOffsetY = 6; g.fill(); g.restore() };
    tk(40, 40, W - 80, 430, W - 300, P.card); g.save(); g.setLineDash([10, 10]); g.strokeStyle = alpha(P.cardInk, .35); g.lineWidth = 3; g.beginPath(); g.moveTo(W - 300, 70); g.lineTo(W - 300, 440); g.stroke(); g.restore();
    g.fillStyle = P.cardInk; g.textAlign = 'left'; g.font = `30px ${LAT}`; g.fillText(club, 80, 100); g.fillStyle = P.acc; fitFont(g, 'MATCH DAY', `{s}px ${LAT}`, 150, W - 420); g.fillText('MATCH DAY', 74, 250);
    g.fillStyle = P.cardInk; fitFont(g, `${mm}.${dd} ${wd}`, `{s}px ${KR}`, 64, W - 420); g.fillText(`${mm}.${dd} ${wd}`, 80, 340); fitFont(g, s.venue || '', `{s}px ${KR}`, 40, W - 420); g.fillStyle = alpha(P.cardInk, .75); g.fillText(s.venue || '', 80, 410);
    g.textAlign = 'center'; g.fillStyle = P.cardInk; g.font = `28px ${LAT}`; g.fillText('KICK OFF', W - 170, 150); fitFont(g, tm, `{s}px ${LAT}`, 96, 220); g.fillText(tm, W - 170, 260); badge(g, img, W - 170, 360, 46);
    T.forEach((t, i) => { const y = 500 + i * 236, h = 220, nx = 270; tk(40, y, W - 80, h, nx, P.card); g.save(); g.beginPath(); rr(g, 40, y, nx - 40 - 22, h, 22); g.clip(); g.fillStyle = t.color; g.fillRect(40, y, nx - 40, h); g.restore();
      g.fillStyle = t.ink; g.textAlign = 'center'; fitFont(g, t.name, `{s}px ${LAT}`, 56, 190); g.fillText(t.name, 145, y + 92); for (let b = 0; b < 26; b++) { const bw = 2 + Math.floor(rnd() * 4); g.fillStyle = alpha(t.ink === '#FFFFFF' ? '#FFFFFF' : '#000000', .65); g.fillRect(60 + b * 7, y + 130, bw, 56) }
      g.save(); g.setLineDash([9, 9]); g.strokeStyle = alpha(P.cardInk, .35); g.lineWidth = 3; g.beginPath(); g.moveTo(nx, y + 26); g.lineTo(nx, y + h - 26); g.stroke(); g.restore();
      namesGrid(g, t.list, t.cap, nx + 20, y + 12, W - 80 - nx - 40, h - 24, 3, `{s}px ${KR}`, P.cardInk, 44) });
    infoBlock(g, s, PF, 40, 1216, W - 80, 192, { fill: P.dark ? alpha('#000000', .55) : P.cardInk, ink: P.dark ? P.ink : P.card, acc: P.acc, dash: true, line: P.acc });
  } else if (d.lay === 'split') {
    const cw = W / T.length; T.forEach((t, i) => { g.fillStyle = t.color; g.fillRect(i * cw, 0, cw + 1, H) }); const sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(0,0,0,.25)'); sh.addColorStop(.45, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = .12; T.forEach((t, i) => { g.fillStyle = t.ink; g.font = `300px ${LAT}`; g.textAlign = 'center'; g.save(); g.translate(i * cw + cw / 2, 1020); g.rotate(-Math.PI / 2); fitFont(g, t.name, `{s}px ${LAT}`, 300, 560); g.fillText(t.name, 0, 90); g.restore() }); g.restore();
    g.save(); rr(g, 40, 40, W - 80, 470, 26); g.fillStyle = P.bg; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 30; g.fill(); g.restore();
    g.textAlign = 'center'; g.fillStyle = P.sub; g.font = `32px ${LAT}`; g.fillText(club, W / 2, 104); g.fillStyle = P.ink; fitFont(g, 'MATCH DAY', `{s}px ${LAT}`, 168, W - 160); g.fillText('MATCH DAY', W / 2, 270);
    g.fillStyle = P.acc; g.fillRect(W / 2 - 60, 296, 120, 6); g.fillStyle = P.ink; fitFont(g, `${mm}.${dd} ${wd} ${tm}`, `{s}px ${KR}`, 70, W - 160); g.fillText(`${mm}.${dd} ${wd} ${tm}`, W / 2, 390); g.fillStyle = P.sub; fitFont(g, s.venue || '', `{s}px ${KR}`, 44, W - 160); g.fillText(s.venue || '', W / 2, 462);
    T.forEach((t, i) => { const cx = i * cw + cw / 2; badge(g, img, cx, 590, 44); g.fillStyle = t.ink; g.textAlign = 'center'; fitFont(g, t.name, `{s}px ${LAT}`, 62, cw - 40); g.fillText(t.name, cx, 690); g.fillRect(cx - 40, 712, 80, 4);
      namesGrid(g, t.list, t.cap, i * cw + 10, 736, cw - 20, 440, 1, `{s}px ${KR}`, t.ink, 50, true) });
    infoBlock(g, s, PF, 40, 1210, W - 80, 198, { fill: P.bg, ink: P.ink, acc: P.acc, r: 26 });
  } else if (d.lay === 'board') {
    g.fillStyle = mix(P.bg, '#000000', P.dark ? .35 : .85); g.fillRect(0, 0, W, H); g.fillStyle = alpha(P.acc, .07); for (let y = 8; y < H; y += 16) for (let x = 8; x < W; x += 16) g.fillRect(x, y, 4, 4);
    g.save(); rr(g, 22, 22, W - 44, H - 44, 22); g.lineWidth = 6; g.strokeStyle = P.acc; g.shadowColor = P.acc; g.shadowBlur = 22; g.stroke(); g.restore();
    const glow = (txt, x, y, col, blur) => { g.save(); g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.fillText(txt, x, y); g.restore() };
    g.textAlign = 'center'; g.font = `30px ${LAT}`; glow(club, W / 2, 96, alpha('#FFFFFF', .8), 0); fitFont(g, 'MATCH DAY', `{s}px ${LAT}`, 170, W - 140); glow('MATCH DAY', W / 2, 262, P.acc, 30);
    g.save(); rr(g, 120, 300, W - 240, 120, 16); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill(); g.lineWidth = 3; g.strokeStyle = alpha(P.acc, .6); g.stroke(); g.restore();
    fitFont(g, `${mm}.${dd}  ${wd}  ${tm}`, `{s}px ${KR}`, 66, W - 300); glow(`${mm}.${dd}  ${wd}  ${tm}`, W / 2, 384, '#FFFFFF', 12); g.fillStyle = alpha('#FFFFFF', .7); fitFont(g, s.venue || '', `{s}px ${KR}`, 42, W - 160); g.fillText(s.venue || '', W / 2, 486);
    T.forEach((t, i) => { const y = 530 + i * 222; g.save(); rr(g, 60, y, W - 120, 200, 16); g.fillStyle = 'rgba(255,255,255,.04)'; g.fill(); g.lineWidth = 2; g.strokeStyle = alpha(t.color, .9); g.shadowColor = t.color; g.shadowBlur = 14; g.stroke(); g.restore();
      g.fillStyle = t.color; g.fillRect(60, y + 22, 14, 156); g.textAlign = 'left'; g.font = `58px ${LAT}`; fitFont(g, t.name, `{s}px ${LAT}`, 58, 230); glow(t.name, 100, y + 120, '#FFFFFF', 8);
      namesGrid(g, t.list, t.cap, 340, y + 10, W - 120 - 300, 180, 3, `{s}px ${KR}`, alpha('#FFFFFF', .92), 42) });
    infoBlock(g, s, PF, 60, 1210, W - 120, 196, { fill: 'rgba(0,0,0,.55)', ink: '#FFFFFF', acc: P.acc, line: alpha(P.acc, .7) });
  } else { // swiss
    g.fillStyle = P.bg; g.fillRect(0, 0, W, H); const sw = 176; g.fillStyle = P.dark ? P.bg2 : P.ink; g.fillRect(0, 0, sw, H);
    g.save(); g.translate(sw / 2 + 52, H - 60); g.rotate(-Math.PI / 2); g.fillStyle = P.acc; g.textAlign = 'left'; fitFont(g, 'MATCH DAY', `{s}px ${LAT}`, 200, H - 140); g.fillText('MATCH DAY', 0, 0); g.restore();
    badge(g, img, sw / 2, 96, 52); const x0 = sw + 48, xw = W - x0 - 48;
    g.fillStyle = P.sub; g.textAlign = 'left'; g.font = `30px ${LAT}`; g.fillText(club, x0, 92); g.fillStyle = P.ink; g.fillRect(x0, 112, xw, 3);
    fitFont(g, `${mm}.${dd}`, `{s}px ${LAT}`, 250, xw); g.fillText(`${mm}.${dd}`, x0 - 6, 350); g.fillStyle = P.acc; fitFont(g, `${wd}  ${tm}`, `{s}px ${KR}`, 66, xw); g.fillText(`${wd}  ${tm}`, x0, 440);
    g.fillStyle = P.sub; fitFont(g, s.venue || '', `{s}px ${KR}`, 42, xw); g.fillText(s.venue || '', x0, 506); g.fillStyle = P.ink; g.fillRect(x0, 540, xw, 2);
    const cwid = xw / T.length; T.forEach((t, i) => { const cx = x0 + i * cwid; g.fillStyle = t.color; g.fillRect(cx, 572, 40, 40); g.fillStyle = P.ink; g.textAlign = 'left'; fitFont(g, t.name, `{s}px ${LAT}`, 46, cwid - 64); g.fillText(t.name, cx + 54, 608);
      g.fillStyle = alpha(P.ink, .25); g.fillRect(cx, 634, cwid - 22, 2); g.save(); namesGrid(g, t.list, t.cap, cx - 4, 650, cwid - 18, 520, 1, `{s}px ${KR}`, P.ink, 44, true); g.restore() });
    infoBlock(g, s, PF, x0, 1212, xw, 196, { line: P.ink, ink: P.ink, acc: P.acc, r: 0, sep: alpha(P.ink, .25) });
  }
  return c;
}
async function drawSched(ym, d) {
  d = d || schedDesign(); const fk = fontOf(d); if (d.lay === 'classic') return drawSchedule(ym, fk);
  const ss = Object.keys(S.sessions).filter(id => id.startsWith(ym)).sort().map(id => S.sessions[id]); const cf = schedCfg(); const foot = cf.footer.split('\n').slice(0, 8).filter((l, i, a) => l.trim() || i < a.length - 1);
  const PF = await posterFonts([cf.footer, cf.tag, ...ss.map(x => (x.venue || '') + idsToNames(x.p0))], fk); const img = await emblem(); const LAT = PF.LAT, KR = PF.KR; const P = PAL[d.pal] || PAL.navy; const rnd = seeded(d.seed);
  const [y, m] = ym.split('-'); const W = 1080; const openH = [...new Set(ss.map(s => (s.applyOpen || '').slice(11, 13)).filter(Boolean))]; const fixedH = openH.length === 1 ? +openH[0] : null;
  const vshort = v => { const t = String(v || '').split(/\s+/); return t.length > 3 ? t.slice(-3).join(' ') : (v || '') };
  const openTxt = s => s.applyOpen ? md(s.applyOpen.slice(0, 10)) + (fixedH == null ? ' ' + s.applyOpen.slice(11, 16) : '') : '-'; const hr = s => `${+String(s.time || '00').slice(0, 2)}시`;
  let H; const footH = foot.length * 48 + 60;
  if (d.lay === 'calendar') { const first = new Date(+y, +m - 1, 1).getDay(), days = new Date(+y, +m, 0).getDate(); const rows = Math.ceil((first + days) / 7); H = 470 + 60 + rows * 158 + 40 + footH; }
  else if (d.lay === 'list') H = 480 + Math.max(4, ss.length) * 150 + 30 + footH;
  else H = 520 + 90 + Math.max(6, ss.length) * 84 + 40 + footH;
  H = Math.max(1350, H); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const head = (ty, light) => { g.textAlign = 'left'; g.fillStyle = P.sub; g.font = `30px ${PF.BD}`; g.fillText(cf.tag, 56, 70); badge(g, img, W - 104, 112, 58);
    g.fillStyle = P.acc; g.font = `150px ${LAT}`; g.fillText(`${y}.${m}`, 50, ty); g.fillStyle = P.ink; fitFont(g, 'MATCH SCHEDULE', `{s}px ${LAT}`, 96, W - 110); g.fillText('MATCH SCHEDULE', 54, ty + 104) };
  const footer = fy => { g.textAlign = 'left'; g.fillStyle = P.ink; foot.forEach((l, i) => { fitFont(g, l, `{s}px ${PF.BD}`, 32, W - 112); g.fillText(l, 56, fy + i * 48) }) };
  if (d.lay === 'calendar') {
    bgFill(g, P, W, H, rnd, 'diag'); head(250); const first = new Date(+y, +m - 1, 1).getDay(), days = new Date(+y, +m, 0).getDate(); const cw = (W - 100) / 7, ch = 150, gy = 470;
    ['일', '월', '화', '수', '목', '금', '토'].forEach((n, i) => { g.textAlign = 'center'; g.fillStyle = i === 0 ? '#FF6B6B' : i === 6 ? (P.dark ? '#8AB4FF' : '#2F5BD3') : P.sub; g.font = `30px ${PF.BD}`; g.fillText(n, 50 + cw * i + cw / 2, gy + 40) });
    const byDay = {}; ss.forEach(s => byDay[+s.date.slice(8, 10)] = s);
    for (let dd = 1; dd <= days; dd++) { const idx = first + dd - 1, r = Math.floor(idx / 7), col = idx % 7; const x = 50 + col * cw + 4, yy = gy + 60 + r * (ch + 8); const s = byDay[dd];
      g.save(); rr(g, x, yy, cw - 8, ch, 14); g.fillStyle = s ? P.acc : alpha(P.dark ? '#FFFFFF' : '#000000', .05); g.fill(); g.restore();
      g.textAlign = 'left'; g.fillStyle = s ? (P.dark ? '#111' : '#FFF') : alpha(P.ink, .6); g.font = `40px ${LAT}`; g.fillText(String(dd), x + 14, yy + 48);
      if (s) { const ink = P.dark ? '#111' : '#FFF'; g.fillStyle = ink; fitFont(g, hr(s), `{s}px ${PF.BD}`, 30, cw - 30); g.fillText(hr(s), x + 14, yy + 90); fitFont(g, s.no ? `${s.no}회` : vshort(s.venue), `{s}px ${PF.BD}`, 24, cw - 30); g.fillText(s.no ? `${s.no}회` : vshort(s.venue), x + 14, yy + 126) } }
    const rows = Math.ceil((first + days) / 7); const ly = gy + 60 + rows * (ch + 8) + 20; const venues = [...new Set(ss.map(s => s.venue).filter(Boolean))];
    const vtxt = `${venues.join(' · ')}${fixedH != null ? `   ·   신청 오픈 ${fixedH}시` : ''}`; g.fillStyle = P.sub; g.textAlign = 'left'; fitFont(g, vtxt, `{s}px ${PF.BD}`, 30, W - 112); g.fillText(vtxt, 56, ly + 20);
    footer(ly + 90);
  } else if (d.lay === 'list') {
    bgFill(g, P, W, H, rnd, 'flat'); head(260); g.fillStyle = P.ink; g.fillRect(56, 410, W - 112, 4);
    ss.forEach((s, i) => { const yy = 440 + i * 150; g.save(); rr(g, 56, yy, W - 112, 132, 20); g.fillStyle = P.card; g.shadowColor = 'rgba(0,0,0,.15)'; g.shadowBlur = 14; g.fill(); g.restore();
      g.save(); rr(g, 56, yy, 190, 132, 20); g.clip(); g.fillStyle = P.acc; g.fillRect(56, yy, 190, 132); g.restore(); const ai = P.dark ? '#111' : '#FFF';
      g.fillStyle = ai; g.textAlign = 'center'; g.font = `70px ${LAT}`; g.fillText(s.date.slice(8, 10), 151, yy + 80); g.font = `26px ${PF.BD}`; g.fillText(`${+s.date.slice(5, 7)}월 ${dow(s.date)}`, 151, yy + 114);
      g.textAlign = 'left'; g.fillStyle = P.cardInk; fitFont(g, `${s.no ? s.no + '회 · ' : ''}${hr(s)}`, `{s}px ${KR}`, 44, 420); g.fillText(`${s.no ? s.no + '회 · ' : ''}${hr(s)}`, 276, yy + 60); g.fillStyle = alpha(P.cardInk, .7); fitFont(g, s.venue || '', `{s}px ${PF.BD}`, 30, 440); g.fillText(s.venue || '', 276, yy + 104);
      g.textAlign = 'right'; g.fillStyle = P.cardInk; g.font = `24px ${PF.BD}`; g.fillText('신청 오픈', W - 86, yy + 46); g.font = `34px ${PF.BD}`; g.fillText(openTxt(s), W - 86, yy + 88); const rs = idsToNames(s.p0); if (rs) { g.font = `22px ${PF.BD}`; g.fillStyle = alpha(P.cardInk, .6); fitFont(g, `예약 ${rs}`, `{s}px ${PF.BD}`, 22, 260); g.fillText(`예약 ${rs}`, W - 86, yy + 118) } });
    footer(440 + Math.max(4, ss.length) * 150 + 40);
  } else {
    const dark = d.lay === 'board'; if (dark) { g.fillStyle = mix(P.bg, '#000000', P.dark ? .35 : .85); g.fillRect(0, 0, W, H); g.fillStyle = alpha(P.acc, .07); for (let yy = 8; yy < H; yy += 16) for (let x = 8; x < W; x += 16) g.fillRect(x, yy, 4, 4); g.save(); rr(g, 20, 20, W - 40, H - 40, 20); g.lineWidth = 6; g.strokeStyle = P.acc; g.shadowColor = P.acc; g.shadowBlur = 20; g.stroke(); g.restore() } else { g.fillStyle = P.bg; g.fillRect(0, 0, W, H); g.fillStyle = P.acc; g.fillRect(0, 0, 24, H) }
    const Pk = dark ? { ...P, ink: '#FFFFFF', sub: alpha('#FFFFFF', .7) } : P; const ink = Pk.ink;
    g.textAlign = 'left'; g.fillStyle = Pk.sub; g.font = `30px ${PF.BD}`; g.fillText(cf.tag, 60, 76); badge(g, img, W - 104, 112, 58); g.save(); if (dark) { g.shadowColor = P.acc; g.shadowBlur = 26 } g.fillStyle = P.acc; g.font = `160px ${LAT}`; g.fillText(`${y}.${m}`, 54, 270); g.restore(); g.fillStyle = ink; fitFont(g, 'MATCH SCHEDULE', `{s}px ${LAT}`, 92, W - 120); g.fillText('MATCH SCHEDULE', 58, 380);
    const cols = [['회차', 120], ['일시', 250], ['장소', 260], [fixedH != null ? `신청(${fixedH}시)` : '신청 오픈', 190], ['예약자', 148]]; const tx = (W - cols.reduce((a, x) => a + x[1], 0)) / 2, ty = 450, rh = 84;
    g.fillStyle = dark ? alpha(P.acc, .9) : ink; g.fillRect(tx, ty, W - 2 * tx, 64); let cx = tx; g.textAlign = 'center'; cols.forEach(([t, w0]) => { g.fillStyle = dark ? '#111' : P.bg; g.font = `28px ${PF.BD}`; g.fillText(t, cx + w0 / 2, ty + 42); cx += w0 });
    const nr = Math.max(6, ss.length); for (let r = 0; r < nr; r++) { const yy = ty + 64 + r * rh; if (r % 2 === 0) { g.fillStyle = alpha(dark ? '#FFFFFF' : P.ink, .05); g.fillRect(tx, yy, W - 2 * tx, rh) } g.fillStyle = alpha(dark ? '#FFFFFF' : P.ink, .18); g.fillRect(tx, yy + rh - 1, W - 2 * tx, 1); const s = ss[r]; if (!s) continue; let x2 = tx;
      [[s.no ? `${s.no}회` : '', ink], [`${md(s.date)} ${hr(s)}`, P.acc], [vshort(s.venue), ink], [openTxt(s), ink], [idsToNames(s.p0), ink]].forEach(([v, col], i) => { const w0 = cols[i][1]; g.fillStyle = col; fitFont(g, v, `{s}px ${i === 1 ? KR : PF.BD}`, 32, w0 - 16); g.fillText(v, x2 + w0 / 2, yy + rh / 2 + 11); x2 += w0 }) }
    g.fillStyle = ink; const fy = ty + 64 + nr * rh + 70; g.textAlign = 'left'; foot.forEach((l, i) => { fitFont(g, l, `{s}px ${PF.BD}`, 32, W - 112); g.fillText(l, tx + 6, fy + i * 48) });
  }
  return c;
}
async function thumbOf(kind, d, key) { S.dthumb ??= {}; const k = `${kind}:${key}:${dKey(d)}`; if (S.dthumb[k]) return S.dthumb[k]; const big = kind === 'team' ? await drawTeam(cur(), d) : await drawSched(key, d); const t = document.createElement('canvas'); const r = big.height / big.width; t.width = 200; t.height = Math.round(200 * r); t.getContext('2d').drawImage(big, 0, 0, t.width, t.height); return (S.dthumb[k] = t.toDataURL('image/jpeg', .8)) }
function candList(kind) { S.cand ??= {}; return S.cand[kind] || (S.cand[kind] = DESIGN_PRESETS[kind].map(x => ({ ...x }))) }
function designPanel(kind, key, curD) { const L = candList(kind); const on = dKey(curD); const curF = curD.font || 'auto';
  return `<h2>포스터 시안${ib(`마음에 드는 시안을 고르세요`)}</h2><div class="pthemes dz" data-kind="${kind}" style="--n:${L.length}">${L.map((d, i) => { const t = S.dthumb?.[`${kind}:${key}:${dKey(d)}`]; const sel = dKey(d) === on || (d.lay === curD.lay && d.pal === curD.pal && d.seed === curD.seed); return `<button class="pth ${sel ? 'on' : ''}" data-act="pdesign" data-k="${kind}" data-i="${i}" aria-pressed="${sel}">${t ? `<img src="${t}" alt="">` : `<span class="pth-ph" style="background:linear-gradient(160deg,${PAL[d.pal].bg} 0 55%,${PAL[d.pal].acc} 55%)"></span>`}<b>${dName(kind, d)}</b></button>` }).join('')}</div>
  <div class="row" style="margin:4px 0 14px;gap:8px"><button class="btn" data-act="pnew" data-k="${kind}">🎲 새 시안 보기</button>${S.candNew?.[kind] ? `<button class="btn sm" data-act="preset" data-k="${kind}">기본 시안으로</button>` : ''}</div>
  <h2>포스터 글꼴${ib(`모두 무료 글꼴이에요`)}</h2><label class="sr" for="pfsel-${kind}">포스터 글꼴</label><select id="pfsel-${kind}" class="inp pfsel" data-in="pfontsel" data-k="${kind}">${POSTER_FONTS.map(([k, n]) => `<option value="${k}" ${k === curF ? 'selected' : ''}>${n}${k === 'auto' ? ` (${POSTER_FONTS.find(x => x[0] === fontOf({ ...curD, font: 'auto' }))?.[1] || ''})` : ''}</option>`).join('')}</select>` }
async function fillThumbs(kind, key) { if (S.thumbBusy?.[kind]) return; (S.thumbBusy ??= {})[kind] = 1; try { const L = candList(kind); for (let i = 0; i < L.length; i++) { const d = L[i]; const box = document.querySelector(`.pth[data-k="${kind}"][data-i="${i}"]`); if (!box || box.querySelector('img')) continue; const t = await thumbOf(kind, d, key); const b2 = document.querySelector(`.pth[data-k="${kind}"][data-i="${i}"]`); if (b2 && !b2.querySelector('img')) b2.insertAdjacentHTML('afterbegin', `<img src="${t}" alt="">`), b2.querySelector('.pth-ph')?.remove() } } catch (e) { console.error(e) } finally { S.thumbBusy[kind] = 0 } }
function clearThumbs(kind, key) { for (const k in (S.dthumb || {})) if (k.startsWith(`${kind}:${key}:`)) delete S.dthumb[k] }
async function applyDesign(kind, d) { if (kind === 'team') { const s = cur(); if (!s) return; await w(() => S.store.update(sp(S.sid), { posterDesign: d, posterTheme: null })); S.store.set('meta/poster', { ...(S.meta?.poster || {}), design: d }).catch(() => { }); const cv = await drawTeam({ ...s, posterDesign: d }, d); S.poster[S.sid] = cv.toDataURL('image/png'); const im = document.querySelector('img.poster:not(.schedimg)'); if (im) im.src = S.poster[S.sid] }
  else { const ym = S.schedYm || defaultMonth(); S.meta = S.meta || {}; S.meta.sched = { ...schedCfg(), design: d }; await w(() => S.store.set('meta/sched', S.meta.sched)); const cv = await drawSched(ym, d); (S.schedImg ??= {})[ym] = cv.toDataURL('image/png'); const im = document.querySelector('img.schedimg'); if (im) im.src = S.schedImg[ym] } }

async function posterBlob() { const s = cur(); const c = await drawTeam(s); return new Promise(r => c.toBlob(b => r(b), 'image/png')) }
async function refreshPoster() { const s = cur(); if (!s) return; const c = await drawTeam(s); S.poster[S.sid] = c.toDataURL('image/png'); const el = document.querySelector('img.poster:not(.schedimg)'); if (el) el.src = S.poster[S.sid]; else if (!document.querySelector('img.schedimg')) render() }
async function sharePoster(download) {
  const b = await posterBlob(); const s0 = cur(); const name = `WF_매치데이_${S.sid.slice(5).replace('-', '')}${s0?.no ? `_${s0.no}회` : ''}.png`; const file = new File([b], name, { type: 'image/png' });
  if (!download && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'WF MATCH DAY' }); return } catch (e) { if (e.name === 'AbortError') return } }
  if (S.store?.dl) { try { await S.store.dl.save({ filename: name, data: b }); toast('이미지를 저장했어요.') } catch (e) { if (e?.code !== 'declined') toast('이 화면에서는 저장할 수 없어요.') } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000); toast('이미지를 저장했어요.');
}
function noticeText(s) {
  const lines = [`[${CFG.club?.short || 'WF'}] ${fmtDate(s.date)} ${s.time || ''} ${s.venue || ''}`.trim(), ''];
  for (const k of TK(s)) { const t = team(s, k); lines.push(`■ ${t.name}`); lines.push(teamPlayers(s, k).map((id, i) => i === 0 && captainOf(s, k) === id ? pname(id) + '(C)' : pname(id)).join(' ')); lines.push('') }
  { const d = s.duty || {}; const rv = (s.p0 || []).filter(p => S.players[p]); if (rv.length) lines.push(`구장 예약: ${rv.map(pname).join(', ')}`); if ((d.ball || []).length) lines.push(`공당: ${d.ball.map(pname).join(', ')}`); if ((d.drink || []).length) lines.push(`물당: ${d.drink.map(p => pname(p) + (drinkTaskOf(s, p) ? `(${drinkTaskOf(s, p)})` : '')).join(', ')}`); if (parkN(s) && (s.parkWin || []).length) lines.push(`주차: ${s.parkWin.map(pname).join(', ')}`); if ((d.ball || []).length || (d.drink || []).length) lines.push('') }
  if (s.evpw) lines.push(`E/V 비밀번호: ${s.evpw}`); if (s.notice) lines.push(`공지: ${s.notice.replace(/[{}]/g, '')}`); return lines.join('\n');
}

