/* ───────── draft room (board game) ───────── */
const LADDER_MS = 4200;
const CARD_REVEAL_MS = 2600;
function orderDecided(s) { return !!(s.ladder || s.cardgame?.doneAt) }
function roomPhase(s) {
  if (s.draftStatus === 'done') return 'done';
  if (!s.room?.open && s.draftStatus !== 'live') return 'closed';
  if (!allPicked(s)) return s.room?.colorOpen ? 'color' : 'lobby';
  if (s.cardgame && !s.cardgame.doneAt) return 'cards';
  if (s.cardgame?.doneAt && nowS() < s.cardgame.doneAt + CARD_REVEAL_MS) return 'cardsrev';
  if (!orderDecided(s)) return 'order';
  if (s.ladder && nowS() < s.ladder.at + LADDER_MS) return 'ladder';
  return s.draftStatus === 'live' ? 'draft' : 'order';
}
function joinedCount(s) { return TK(s).filter(k => s.room?.[k]?.in).length }
function makeLadder(n = 3) {
  const rows = 9; const rungs = [];
  for (let r = 0; r < rows; r++) { const x = Math.random(); const c = Math.floor(x * n); if (c < n - 1 && x < .82) rungs.push({ r, c }) } // 한 줄에 다리 하나 (n-1칸 중)
  if (rungs.length < n + 1) return makeLadder(n);
  return { rows, rungs, at: nowS(), n };
}
function rungList(L) { return (L.rungs || []).map(g => Array.isArray(g) ? { r: g[0], c: g[1] } : g) }
function ladderPaths(L) { let RG;
  const X = { 2: [100, 240], 3: [60, 170, 280], 4: [42, 128, 214, 300] }[L.n || 3], top = 34, bot = 206; const ry = r => top + (bot - top) * (r + 1) / (L.rows + 1);
  const res = []; for (let c0 = 0; c0 < X.length; c0++) { let c = c0; const pts = [[X[c], top]];
    for (let r = 0; r < L.rows; r++) { const y = ry(r); const g0 = (RG ??= rungList(L)).find(x => x.r === r && (x.c === c || x.c === c - 1)); const g = g0 && [g0.r, g0.c];
      if (g) { pts.push([X[c], y]); c = g[1] === c ? c + 1 : c - 1; pts.push([X[c], y]) } }
    pts.push([X[c], bot]); res.push({ from: c0, to: c, pts }) }
  return { X, top, bot, ry, res };
}
function ladderOrder(L) { const { res } = ladderPaths(L); const o = []; res.forEach(p => o[p.to] = KEYS[p.from]); return o }
function ladderSVG(s) {
  const L = s.ladder; const P = ladderPaths(L); const el = nowS() - L.at; const done = el >= LADDER_MS;
  const cols = ['#FFD21F', '#6FD3FF', '#FF7A9A'];
  const len = pts => pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
  let g = `<svg viewBox="0 0 340 250" class="ladder" role="img" aria-label="사다리 타기">`;
  P.X.forEach((x, i) => { const t = team(s, KEYS[i]); g += `<line x1="${x}" y1="${P.top}" x2="${x}" y2="${P.bot}" class="lg"/><rect x="${x - 36}" y="4" width="72" height="22" rx="6" fill="${t.color}" stroke="rgba(255,255,255,.8)"/><text x="${x}" y="20" class="lt" style="fill:${inkOn(t.color)}">${esc(t.name)}</text><text x="${x}" y="${P.bot + 30}" class="lb">${i + 1}번</text>` });
  rungList(L).forEach(({ r, c }) => { g += `<line x1="${P.X[c]}" y1="${P.ry(r)}" x2="${P.X[c + 1]}" y2="${P.ry(r)}" class="lg"/>` });
  P.res.forEach(p => { const l = len(p.pts); const off = done ? 0 : Math.max(0, l * (1 - el / LADDER_MS)); const tc = team(s, KEYS[p.from]).color;
    const anim = `stroke-dasharray:${l};stroke-dashoffset:${off};${done ? '' : `animation:ladder ${Math.max(0, LADDER_MS - el)}ms linear forwards`}`; const pts = p.pts.map(q => q.join(',')).join(' ');
    g += `<polyline points="${pts}" class="lp under" style="${anim}"/><polyline points="${pts}" class="lp" style="stroke:${tc};${anim}"/>` });
  return g + '</svg>';
}
function seatHTML(s, k, ph) {
  const cap = s.captains?.[k]; const t = team(s, k); const o = (s.order || []).indexOf(k); const inRoom = !!s.room?.[k]?.in;
  const turn = ph === 'draft' && !allIn(s) && (s.picks || []).length < draftTotal(s) && pickTeamAt(s, (s.picks || []).length) === k; const cturn = ph === 'color' && !t.picked && inRoom; const me = myTeam(s) === k;
  const ps = pickOrder(s, k);
  return `<div class="seat ${t.picked ? 'picked' : ''} ${turn || cturn ? 'onturn' : ''} ${turn ? 'balltgt' : ''} ${me ? 'me' : ''} ${inkOn(t.color) === '#131C2B' ? 'light' : ''}" data-k="${k}" style="--tc:${t.color};--ti:${inkOn(t.color)}">
    ${bubbleFor(m => m.team === k)}
    <div class="sv2 shd">${t.picked ? `<img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true">` : ''}<div class="snm">${orderDecided(s) && o >= 0 && ph !== 'ladder' && ph !== 'cards' ? `<em class="ord2">${o + 1}</em>` : ''}<b>${esc(pname(cap) || '미정')}</b><i class="dot ${inRoom ? 'on' : ''}" title="${inRoom ? '입장' : '대기'}"></i>${me ? '<span class="meb">나</span>' : ''}</div>
      <div class="sinfo">${s.draftStatus === 'done' && t.picked && (S.admin || me) ? `<button class="tok tok-c" data-act="colorpick" data-k="${k}" title="팀 색 바꾸기">${esc(t.name)} ▾</button>` : `<span class="tok">${esc(t.name)}</span>`}<b class="cnt2">${cap ? ps.length + 1 : 0}<small>명</small></b></div></div>
    ${(() => { const mine = me || S.admin; const adm = S.admin; const pend = s.pending && s.pending.t === k ? s.pending.p : null; const last = (s.picks || []).slice(-1)[0]; const seen = (S.seenStk ??= new Set());
      const items = ps.map(id => { const key = s.date + ':' + id; const nw = !seen.has(key); seen.add(key); const can = adm && last && last.p === id && last.t === k;
        return can ? `<button class="jf mini vest ${nw ? 'new' : ''} ${can ? 'undo' : ''}" data-act="unpick" data-id="${id}" data-pid="${id}" title="${can ? '눌러서 선택 취소' : ''}">${figHTML(pname(id) + (can ? ' ✕' : ''))}</button>` : `<div class="jf mini vest ${nw ? 'new' : ''}" data-pid="${id}">${figHTML(pname(id))}</div>` });
      if (pend) items.push(mine ? `<button class="jf mini vest pendstk" data-act="unpick" data-id="${pend}" data-pid="${pend}">${figHTML(pname(pend) + ' ✕')}</button>` : `<div class="jf mini vest pendstk" data-pid="${pend}">${figHTML(pname(pend))}</div>`);
      return items.length ? `<div class="stk pfs-row">${items.join('')}</div>` : '' })()}
    ${me && !inRoom && ph !== 'done' ? `<button class="btn sm primary cta" data-act="joinroom" data-k="${k}">입장하기</button>` : ''}</div>`;
}
const BUBBLE_MS = 9000;
function bubbleFor(pred) { const now = nowS(); for (let i = S.chat.length - 1; i >= 0; i--) { const m = S.chat[i]; if (now - (m.at || 0) > BUBBLE_MS) break; if (m.uid !== 'sys' && pred(m)) { const bk = m.id || (m.at + m.text); const nw = !(S.seenBub ??= new Set()).has(bk); S.seenBub.add(bk); return `<div class="bubble ${nw ? 'new' : ''}" role="status">${esc(m.text)}</div>` } } return '' }
function scheduleBubbles() { if (S.bubT) return; const now = nowS(); const live = S.chat.filter(m => m.uid !== 'sys' && (m.team || m.admin) && now - (m.at || 0) < BUBBLE_MS); if (!live.length) return;
  const next = Math.min(...live.map(m => m.at + BUBBLE_MS - now)) + 50; S.bubT = setTimeout(() => { S.bubT = null; render() }, Math.max(100, next)) }
function recolorBtns(s, my) {
  if (orderDecided(s) || s.cardgame) return '';
  if (S.admin) { const ks = KEYS.filter(k => team(s, k).picked); return ks.length ? `<div class="admsel"><small>색 다시 고르기</small>${ks.map(k => `<button class="btn sm" data-act="recolor" data-k="${k}">${esc(team(s, k).name)} 해제</button>`).join('')}</div>` : '' }
  return my && team(s, my).picked ? `<button class="btn sm" data-act="recolor" data-k="${my}">↺ 우리 팀 색 다시 고르기</button>` : '';
}
function feltHTML(s, ph) {
  const my = myTeam(s);
  if (ph === 'closed') return `<div class="fx"><b>드래프트 방이 아직 열리지 않음</b><p>${S.admin ? '주장이 모두 정해졌으면 방을 열어 드래프트를 시작함.' : '운영진이 방을 열면 입장할 수 있음.'}</p>${S.admin ? `<button class="btn primary" data-act="openroom">▶ 드래프트 방 열기</button>` : ''}</div>`;
  if (ph === 'lobby') { const n = joinedCount(s);
    return `<div class="fx"><div class="rnd">READY</div><div class="big">${n}<small>/${TK(s).length}</small></div><b>${n < TK(s).length ? '주장 입장을 기다리는 중' : `주장 ${TK(s).length}명이 모두 입장함`}</b><p>${S.admin ? '준비되면 색 선택을 시작하기.' : '운영진이 색 선택을 시작하면 팀 색을 고를 수 있음.'}</p>
      ${S.admin ? `<button class="btn primary" data-act="coloropen">색 선택 시작</button>` : ''}</div>` }
  if (ph === 'color') { const n = joinedCount(s); const can = S.admin ? !!S.adminTeam : (my && s.room?.[my]?.in && !team(s, my).picked);
    return `<div class="fx"><div class="rnd">STEP 1 · 팀 색 선택</div><b>${my && !s.room?.[my]?.in ? '입장하기를 누르면 팀 색을 고를 수 있음' : my && team(s, my).picked ? '다른 주장들이 색을 고르는 중' : my ? '우리 팀 색을 고르기!' : '주장들이 팀 색을 고르는 중'}</b><p>주장 입장 ${n}/3, 먼저 고른 팀이 그 색을 가져감.</p>
      <div class="cswatch sm">${PALETTE.map(p => { const by = KEYS.find(o => s.teams?.[o]?.colorName === p.name);
        return `<button class="csw tgr" style="--tc:${p.color};--ti:${inkOn(p.color)}" data-act="pickcolor" data-c="${p.name}" ${by || !can ? 'disabled' : ''}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><span>${p.name}</span>${by ? `<small>${by}팀</small>` : ''}</button>` }).join('')}</div>
      ${S.admin ? `<div class="admsel"><small>대신 고르기</small>${TK(s).filter(k => !team(s, k).picked).map(k => `<button class="btn sm${S.adminTeam === k ? ' primary' : ''}" data-act="adminteam" data-k="${k}">${k}팀</button>`).join('')}</div>` : ''}${recolorBtns(s, my)}</div>` }
  if (ph === 'order') { const n = joinedCount(s); const rc = recolorBtns(s, my);
    return `<div class="fx"><div class="rnd">STEP 2 · 순번 정하기</div><b>팀 색이 모두 정해짐!</b><p>${S.admin ? '순번 정하는 방법을 고르기.' : '운영진이 순번 정하기를 시작하면 참여할 수 있음.'}</p>${rc}
      ${S.admin ? `<div class="row" style="justify-content:center"><button class="btn primary" data-act="cardstart">🃏 카드 뽑기${n < TK(s).length ? ` (입장 ${n}/${TK(s).length})` : ''}</button><button class="btn" data-act="ladder">사다리 타기</button></div>` : ''}</div>` }
  if (ph === 'cards') { const g = s.cardgame; const drawn = TK(s).filter(k => g.picks?.[k] != null).length; const my2 = S.admin ? S.adminTeam : my;
    const canDraw = my2 && g.picks?.[my2] == null && (S.admin || s.room?.[my2]?.in);
    return `<div class="fx"><div class="rnd">STEP 2 · 순번 카드 뽑기 ${drawn}/${TK(s).length}</div><b>${my && g.picks?.[my] != null ? `${g.deck[g.picks[my]]}번 카드! 다른 주장을 기다리는 중` : my ? '카드를 한 장 골라 뒤집기!' : '주장들이 카드를 뽑는 중'}</b>
      <div class="ocards">${(g.deck || [1, 2, 3]).map((_, i) => i).map(i => { const by = TK(s).find(k => g.picks?.[k] === i);
        if (by) { const t = team(s, by); const rk = s.date + ':oc' + i; const nw = !(S.seenStk ??= new Set()).has(rk); S.seenStk.add(rk); return `<div class="ocard up ${nw ? 'new' : ''}" style="--tc:${t.color};--ti:${inkOn(t.color)}"><em>${g.deck[i]}</em><small>${esc(t.name)}</small></div>` }
        return `<button class="ocard back" data-act="drawcard" data-i="${i}" ${canDraw ? '' : 'disabled'} aria-label="${i + 1}번째 카드 뽑기"><span>WF</span></button>` }).join('')}</div>
      ${S.admin ? `<div class="admsel"><small>대신 뽑기</small>${TK(s).filter(k => g.picks?.[k] == null).map(k => `<button class="btn sm${S.adminTeam === k ? ' primary' : ''}" data-act="adminteam" data-k="${k}">${esc(team(s, k).name)}</button>`).join('')}</div>` : ''}</div>` }
  if (ph === 'cardsrev') { if (!S.revT) S.revT = setTimeout(() => { S.revT = null; render() }, Math.max(50, s.cardgame.doneAt + CARD_REVEAL_MS - Date.now() + 60)); const g = s.cardgame;
    return `<div class="fx"><div class="rnd">STEP 2 · 순번 결정</div><div class="ocards">${(s.order || TK(s)).map(k => { const t = team(s, k); return `<div class="ocard up big2" style="--tc:${t.color};--ti:${inkOn(t.color)}"><em>${g.deck[g.picks[k]]}</em><small>${esc(t.name)}</small></div>` }).join('')}</div><b>곧 팀원 선택을 시작함!</b></div>` }
  if (ph === 'ladder') { if (!S.ladderT) S.ladderT = setTimeout(() => { S.ladderT = null; render() }, Math.max(50, s.ladder.at + LADDER_MS - Date.now() + 60)); return `<div class="fx"><div class="rnd">STEP 2 · 순번 정하기</div>${ladderSVG(s)}<p>순번을 정하는 중…</p></div>` }
  if (ph === 'draft' && allIn(s)) return `<div class="fx fx-allin"><div class="ai-ico">🏁</div><b>모든 선수 배치 완료!</b><div class="ai-sub">${S.admin ? '배치를 확인하고 확정하면 드래프트가 끝나요. 고칠 게 있으면 되돌리기를 누르기.' : '운영진이 확정하면 드래프트가 끝나요. 잠시만 기다리기.'}</div>${S.admin ? '<button class="btn primary cta done-btn" data-act="finishdraft">✅ 드래프트 확정</button>' : '<div class="ai-wait">운영진 확정 대기 중…</div>'}</div>`;
  if (ph === 'draft') { const i = (s.picks || []).length, tot = draftTotal(s); const k = pickTeamAt(s, i); const pd = s.pending && s.pending.t === k ? s.pending.p : null;
    const from = Math.max(0, i - 3), to = Math.min(tot, from + 10);
    const flow = `<div class="flow2" aria-label="지명 순서 ${i + 1} / ${tot}">${from > 0 ? '<em>…</em>' : ''}${Array.from({ length: to - from }, (_, x) => { const j = from + x; const tt = team(s, pickTeamAt(s, j));
      return `<i class="${j < i ? 'past' : j === i ? 'cur' : ''}" style="--tc:${tt.color}" title="${j + 1}번째 · ${esc(tt.name)}">${j === i ? `<b>${j + 1}</b>` : ''}</i>` }).join('')}${to < tot ? '<em>…</em>' : ''}<small>${i + 1}/${tot}</small></div>`;
    return `<div class="fx fx-draft">${flow}
      ${S.poolHTML || ''}
      ${my === k || S.admin ? `<div class="row" style="justify-content:center"><button class="btn primary cta done-btn" data-act="nextturn" ${pd ? '' : 'disabled'}>${pd ? `${esc(pname(pd))} 선택 완료 ▶` : '선수를 고르기'}</button></div>` : ''}</div>` }
  return `<div class="fx"><b>드래프트 완료! 🎉</b><p>팀원조정 단계에서 밸런스를 맞춤.</p></div>`;
}
function vDraft(s) {
  const ph = roomPhase(s); const my = myTeam(s); const turnK = ph === 'draft' && pool(s).length ? pickTeamAt(s, (s.picks || []).length) : null;
  { const mine = !!my && turnK === my; if (mine && !S.wasMyTurn) { try { navigator.vibrate?.([120, 80, 120]) } catch { } toast('내 차례! 선수를 고르기.') } S.wasMyTurn = mine }
  const canPick = ph === 'draft' && (S.admin || (my && my === turnK && s.room?.[my]?.in));
  if (S.admin && !isMaster() && s.room?.open && !s.room?.admin?.in && !S.adminJoin?.[S.sid]) { (S.adminJoin ??= {})[S.sid] = 1; w(() => S.store.update(sp(S.sid), { 'room.admin': { in: true, name: S.me || '운영진', at: Date.now() } })) }
  let h = S.admin ? draftRestoreBar(s) : '';
  // (0.21.54) 상단 단계·주장 정보 바는 없앰 — 아래 영역을 여유롭게
  // top: applicant buttons
  const pk = {}; (s.picks || []).forEach((x, i) => pk[x.p] = { t: x.t, n: i + 1 }); const caps = captainsOf(s);
  const inTeam = new Set(KEYS.flatMap(k => teamPlayers(s, k))); const list = byName((s.applicants || []).filter(id => !caps.includes(id) && !pk[id] && !inTeam.has(id)));
  S.poolHTML = ph === 'draft' ? `<div class="pool"><div class="pool-hd">남은 선수 ${list.length}명 · ${canPick ? '눌러서 선택' : '내 차례에만 선택할 수 있음'}</div><div class="namegrid">${list.map(id => { const pend = s.pending?.p === id; const pt = pend ? team(s, s.pending.t) : null;
    return `<button class="jf pfb ${pend ? 'pend vest' : ''}" ${pt ? `style="--tc:${pt.color};--ti:${inkOn(pt.color)}"` : ''} data-act="pick" data-id="${id}" ${canPick ? '' : 'disabled'}>${figHTML(pname(id))}</button>` }).join('')}</div></div>` : '';
  // middle: board
  const o = s.order && orderDecided(s) && ph !== 'ladder' && ph !== 'cards' ? s.order : TK(s); const [L, B, R] = o; const n3 = nT(s) === 3;
  const hIn = presAdmins().length > 0, hNm = '', np = (s.picks || []).length; // 운영진 접속 표시는 실제로 화면을 보고 있는 운영진(15초마다 신호)만 기준으로 함
  const hostH = `<div class="seat host hostbox ${hIn ? '' : 'off'}">${bubbleFor(m => m.admin)}<div class="hb-id"><span class="hb-av">운영</span><span class="hb-nm"><b>운영진${presAdmins().length > 1 ? ` ${presAdmins().length}명` : ''}</b>${(() => { const ns = presAdmins().filter(n => n !== '운영진'); const list = ns.length ? ns : hNm ? [hNm] : []; return list.length ? `<span class="hb-names">${list.map(n => `<i>${esc(n)}</i>`).join('')}</span>` : '' })()}</span><i class="dot ${hIn ? 'on' : ''}" title="${hIn ? '진행 중' : '대기 중'}"></i></div>
    ${S.admin && ph !== 'closed' ? `<div class="hb-act">${ph === 'draft' && allIn(s) ? '<button class="hbtn ok" data-act="finishdraft">✅ 확정</button>' : ''}${ph === 'draft' && np ? '<button class="hbtn undo" data-act="undo">↶ 되돌리기</button>' : ''}${ph === 'draft' && !np ? '<button class="hbtn" data-act="ordedit">✎ 순번 바꾸기</button>' : ''}<button class="hbtn more" data-act="roommenu" aria-label="진행 메뉴">⋯ 메뉴</button></div>` : `<span class="hb-st">${hIn ? '진행 중' : '대기 중'}</span>`}</div>`;
  const seatsRow = `<div class="seatrow sr-n${nT(s)}">${o.map(k => `<div class="pos-x">${seatHTML(s, k, ph)}</div>`).join('')}</div>`;
  h += !n3 ? (S.dm ? `<div class="board-table dmbt flat">${hostH}<div class="felt">${feltHTML(s, ph)}</div>${seatsRow}</div>` : `<h2>드래프트 테이블</h2><div class="board-table flat">${hostH}<div class="felt">${feltHTML(s, ph)}</div>${seatsRow}</div>`)
    : S.dm ? `<div class="board-table dmbt">${hostH}<div class="felt">${feltHTML(s, ph)}</div><div class="seatrow"><div class="pos-l">${seatHTML(s, L, ph)}</div><div class="pos-b">${seatHTML(s, B, ph)}</div><div class="pos-r">${seatHTML(s, R, ph)}</div></div></div>`
    : `<h2>드래프트 테이블</h2><div class="board-table">${hostH}
    <div class="pos-l">${seatHTML(s, L, ph)}</div><div class="felt">${feltHTML(s, ph)}</div><div class="pos-r">${seatHTML(s, R, ph)}</div><div class="pos-b">${seatHTML(s, B, ph)}</div></div>`;
  if ((S.chatSeen ??= {})[S.sid] === undefined && S.chatSid === S.sid && S.chat.length) S.chatSeen[S.sid] = S.chat.length;
  // bottom: chat
  h += chatPanel(true);
  return h;
}
async function redoDraft() { const s = cur(); if (!s) return; if (sessMatches(s.date).some(m => m.status !== 'pending')) { toast('이미 진행된 경기가 있어서 드래프트를 다시 할 수 없음.'); return }
  if (!confirm('드래프트를 다시 할까요?\n주장과 팀 색은 그대로 두고, 순번 정하기부터 팀원 선택까지 다시 함. 지금 팀 구성은 지워짐.')) return;
  const teams = Object.fromEntries(KEYS.map(k => [k, { ...(s.teams?.[k] || {}), players: [] }]));
  const ok = await w(() => S.store.update(sp(S.sid), { ...bakPatch(s), stage: 'draft', draftStatus: 'ready', picks: [], pending: null, ladder: null, cardgame: null, order: [...TK(s)], teams,
    room: { open: true, A: { in: false }, B: { in: false }, C: { in: false }, admin: { in: true, name: S.me || '운영진', at: Date.now() } } }));
  if (ok) { sysChat('드래프트를 다시 함. 주장님들 다시 입장하기! 순번부터 새로 정함.'); toast('드래프트를 다시 시작함.'); S.step = 'draft'; render(); window.scrollTo(0, 0) } }
// 0.6.122 드래프트 초기화 되돌리기: 지우기 전에 결과를 draftBak에 남겨 두고, 백업이 없던 예전 초기화는 채팅의 지명 기록으로 다시 만듦
const BAK_F = ['stage', 'draftStatus', 'picks', 'pending', 'ladder', 'cardgame', 'order', 'teams', 'room', 'captains', 'captainTokens'];
function hasDraft(s) { return !!s && ((s.picks || []).length > 0 || KEYS.some(k => (s.teams?.[k]?.players || []).length > 1)) }
function bakPatch(s) { if (!hasDraft(s)) return {}; const o = { at: Date.now(), by: S.me || '운영진' }; BAK_F.forEach(f => { o[f] = s[f] === undefined ? null : s[f] }); return { draftBak: o } }
function chatBak(s) { if (!s || S.chatSid !== s.date || !S.chat?.length) return null;
  const col = {}; let curP = [], curCol = null, last = null, done = false;
  const snap = () => { if (curP.length) last = { picks: curP, col: curCol, done } };
  S.chat.filter(m => m.uid === 'sys').forEach(m => { const t = String(m.text || ''); let r;
    if ((r = t.match(/^([A-D])팀\((.+?) 주장\)은 이제 (.+)!$/))) col[r[1]] = r[3];
    else if ((r = t.match(/^(\d+)순위 (.+?): (.+)$/))) { if (+r[1] === 1) { snap(); curP = []; done = false; curCol = { ...col } } curP.push({ n: +r[1], tn: r[2], name: r[3], at: m.at || Date.now() }) }
    else if (t.startsWith('드래프트 완료')) done = true;
    else if (t.startsWith('드래프트를 다시 함') || t.startsWith('드래프트 대기 중')) { snap(); curP = []; done = false } });
  snap(); if (!last) return null;
  const byCol = Object.fromEntries(Object.entries(last.col || {}).map(([k, c]) => [c, k]));
  const ids = new Set([...(s.applicants || []), ...Object.keys(S.players)]); const caps = captainsOf(s);
  const picks = []; for (const x of last.picks.sort((a, b) => a.n - b.n)) { const k = byCol[x.tn] || TK(s).find(t => team(s, t).name === x.tn);
    const cand = [...ids].filter(id => pname(id) === x.name && !caps.includes(id)); const p = cand.find(id => (s.applicants || []).includes(id)) || cand[0];
    if (!k || !p) return null; picks.push({ t: k, p, at: x.at }) }
  const n = TK(s).length; if (picks.length < n) return null;
  const teams = Object.fromEntries(KEYS.map(k => [k, { ...(s.teams?.[k] || {}), ...(last.col?.[k] ? { colorName: last.col[k] } : {}), players: last.done && TK(s).includes(k) ? [s.captains?.[k], ...picks.filter(x => x.t === k).map(x => x.p)].filter(Boolean) : [] }]));
  return { at: null, by: '채팅 기록', picks, order: picks.slice(0, n).map(x => x.t), teams, pending: null, ladder: null, cardgame: null, draftStatus: last.done ? 'done' : 'live', stage: last.done ? 'trade' : 'draft', fromChat: true } }
function restorable(s) { if (!S.admin || !s || hasDraft(s) || s.stage === 'match' || sessMatches(s.date).some(m => m.status !== 'pending')) return null; return s.draftBak || chatBak(s) }
function draftRestoreBar(s) { const b = restorable(s); if (!b) return ''; const np = (b.picks || []).length || KEYS.reduce((a, k) => a + Math.max(0, (b.teams?.[k]?.players || []).length - 1), 0); const tm = b.at ? new Date(b.at).toTimeString().slice(0, 5) + ' 초기화 전 결과' : '채팅에 남은 지명 기록';
  return `<div class="panel pad redobar"><div><b>↶ 지워진 드래프트 결과가 있음</b><p class="muted" style="margin:4px 0 0">${tm} · ${np}명 지명${b.draftStatus === 'done' ? ' · 확정까지 됨' : ''}. 누르면 그때 팀 구성으로 돌아감.</p></div><button class="btn primary" data-act="draftrestore">초기화 되돌리기</button></div>` }
async function draftRestore() { const s = cur(); const b = restorable(s); if (!b) { toast('되돌릴 드래프트 결과가 없음.'); return }
  const sum = TK(s).map(k => `${b.teams?.[k]?.colorName || team(s, k).name}: ${((b.teams?.[k]?.players || []).length ? b.teams[k].players : [s.captains?.[k], ...(b.picks || []).filter(x => x.t === k).map(x => x.p)]).map(pname).join(', ')}`).join('\n');
  if (!confirm('초기화 전 드래프트 결과로 되돌릴까요?\n\n' + sum + '\n\n지금 진행 중인 순번·색 선택은 이 결과로 바뀜.')) return;
  const patch = { draftBak: null }; ['stage', 'draftStatus', 'picks', 'pending', 'ladder', 'cardgame', 'order', 'teams', 'captains', 'captainTokens'].forEach(f => { if (b[f] !== undefined && !(b.fromChat && (f === 'captains' || f === 'captainTokens'))) patch[f] = b[f] });
  if (b.room !== undefined && !b.fromChat) patch.room = b.room;
  if (await w(() => S.store.update(sp(s.date), patch), '드래프트 결과를 되돌림.')) { sysChat('운영진이 초기화 전 드래프트 결과로 되돌림.'); S.step = patch.stage || S.step; S.sheet = null; render(); window.scrollTo(0, 0) } }
async function openRoom() {
  const s = cur(); if (TK(s).some(k => !s.captains?.[k])) { toast(`주장 ${TK(s).length}명을 먼저 정하기.`); return }
  const tokens = { ...(s.captainTokens || {}) }; TK(s).forEach(k => { if (!tokens[k]) tokens[k] = rand() });
  const ok = await w(() => S.store.update(sp(S.sid), { ...bakPatch(s), stage: 'draft', draftStatus: 'ready', picks: [], pending: null, ladder: null, cardgame: null, order: [...TK(s)], captainTokens: tokens,
    room: { open: true, ...Object.fromEntries(KEYS.map(k => [k, { in: !!s.room?.[k]?.in }])), admin: { in: true, name: S.me || '운영진', at: Date.now() } }, teams: Object.fromEntries(KEYS.map(k => [k, { players: [], colorName: null }])) }));
  if (ok) { sysChat('드래프트 대기 중… 주장님들 입장하기!'); S.step = 'draft'; render() }
}
async function joinRoom(k) { const s = cur(); if (myTeam(s) !== k) return; if (await w(() => S.store.update(sp(S.sid), { [`room.${k}`]: { in: true, at: Date.now() } }))) sysChat(`Ⓒ ${pname(s.captains[k])} 주장 입장`) }
async function leaveRoom() {
  const s = cur(); const k = myTeam(s);
  if (k && s.room?.[k]?.in) { await w(() => S.store.update(sp(S.sid), { [`room.${k}`]: { in: false, at: Date.now() } })); sysChat(`${pname(s.captains[k])} 주장이 나감`) }
  if (S.admin && s.room?.admin?.in) { await w(() => S.store.update(sp(S.sid), { 'room.admin': { in: false, at: Date.now() } })); if (S.adminJoin) delete S.adminJoin[S.sid] }
  S.dIn = null; if (S.admin) { S.step = 'captain' } else { S.tab = 'mhome'; S.sub = null } render(); window.scrollTo(0, 0);
}
async function startCards() {
  const s = cur(); if (!allPicked(s)) { toast('팀 색을 먼저 모두 정하기.'); return }
  if (joinedCount(s) < TK(s).length && !confirm('아직 모든 주장이 입장하지 않음. 그래도 카드 뽑기를 시작할까요?')) return;
  const deck = TK(s).map((_, i) => i + 1); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]] }
  if (await w(() => S.store.update(sp(S.sid), { cardgame: { deck, picks: { A: null, B: null, C: null }, at: Date.now(), doneAt: null }, ladder: null, draftStatus: 'ready', picks: [], pending: null })))
    sysChat('순번 카드 뽑기! 각 주장님이 카드를 한 장씩 고르기. 숫자가 작을수록 먼저 뽑음.');
}
async function drawCard(i) {
  const s = cur(); const k = S.admin ? S.adminTeam : myTeam(s);
  if (!k) { toast(S.admin ? '먼저 어느 팀 대신 뽑을지 고르기.' : '주장만 뽑을 수 있음.'); return }
  if (!S.admin && !s.room?.[k]?.in) { toast('먼저 입장하기.'); return }
  let got = null, order = null;
  const ok = await w(() => S.store.txn(sp(S.sid), d => { const g = d?.cardgame; if (!g || g.doneAt) return null; g.picks = g.picks || {};
    if (g.picks[k] != null || Object.values(g.picks).includes(i)) return null; g.picks[k] = i; got = g.deck[i];
    if (TK(d).every(t => g.picks[t] != null)) { order = [...TK(d)].sort((a, b) => g.deck[g.picks[a]] - g.deck[g.picks[b]]); d.order = order; g.doneAt = nowS(); d.draftStatus = 'live'; d.picks = []; d.pending = null }
    d.cardgame = g; return d }));
  if (!ok) { if (String(S.lastErr?.message || 'aborted') === 'aborted') toast('이미 뽑힌 카드. 다른 카드를 고르기.'); return }
  S.adminTeam = null; sysChat(`${team(s, k).name}(${pname(s.captains[k])}) ${got}번 카드!`);
  if (order) sysChat(`순번 결정: ${order.map((t, n) => `${n + 1}번 ${team(s, t).name}`).join(', ')}. 1순위부터 팀원을 고름!`);
}
async function resetOrder() {
  const s = cur(); if ((s.picks || []).length) { toast('이미 지명이 시작돼서 순번을 다시 정할 수 없음.'); return }
  if (await w(() => S.store.update(sp(S.sid), { ladder: null, cardgame: null, draftStatus: 'ready', order: [...TK(cur())], picks: [], pending: null }))) sysChat('순번을 다시 정함.');
}
// 드래프트가 시작되면(사다리로 순번이 정해지면) 마스터 쪽에 알림을 보내요. 같은 경기는 한 번만
const DRAFT_WATCH = () => [MASTER_PID, Object.keys(S.players).find(id => nhash(S.players[id]?.name) === '1i6o2ep')].filter(Boolean);
async function draftStartPush(s) { try { if (!s?.date || s.draftPushAt) return; const pids = DRAFT_WATCH(); if (!pids.length) return;
  await queuePush({ type: 'notice', title: 'Ⓒ 드래프트 시작', body: `${fmtDate(s.date)} 경기 드래프트가 시작됨. (${TK(s).map(k => team(s, k).name).join(' · ')})`, target: 'pids', pids, sid: s.date });
  await S.store.update(sp(s.date), { draftPushAt: Date.now() }) } catch (e) { console.warn('draft push', e) } }
// 마스터 계정에는 드래프트 진행도 알려요: 2명 뽑힐 때마다(마지막 홀수 1명 포함) · 드래프트 확정 뒤 팀 결과
async function draftPickPush(n, last, picks) { try { if (n % 2 && !last) return; const s = cur(); const P = (picks || s.picks || []).slice(0, n).slice(n % 2 ? -1 : -2);
  if (!P.length) return; await queuePush({ type: 'notice', title: `Ⓒ 드래프트 ${n}순위까지`, body: P.map((x, i) => `${n - P.length + i + 1}순위 ${team(s, x.t).name}: ${pname(x.p)}`).join('\n') + (last ? '\n모든 선수 배치 완료 · 운영진 확정 대기' : ''), target: 'pids', pids: [MASTER_PID], sid: s.date }) } catch (e) { console.warn('draft push', e) } }
async function draftDonePush(s) { try { await queuePush({ type: 'notice', title: 'Ⓒ 드래프트 완료 · 팀 결과', body: `${fmtDate(s.date)} 경기\n` + TK(s).map(k => `${team(s, k).name}: ${pickOrder(s, k).length ? [pname(s.captains?.[k]) + '(C)', ...pickOrder(s, k).map(pname)].join(', ') : pname(s.captains?.[k])}`).join('\n'), target: 'pids', pids: [MASTER_PID], sid: s.date }) } catch (e) { console.warn('draft push', e) } }
async function runLadder() {
  const s = cur(); if (!allPicked(s)) { toast('팀 색을 먼저 모두 정하기.'); return }
  if (joinedCount(s) < TK(s).length && !confirm('아직 모든 주장이 입장하지 않음. 그래도 사다리를 탈까요?')) return;
  const L = makeLadder(TK(s).length); const order = ladderOrder(L);
  if (await w(() => S.store.update(sp(S.sid), { ladder: L, order, cardgame: null, draftStatus: 'live', picks: [], pending: null }))) {
    draftStartPush(s);
    setTimeout(() => sysChat(`사다리 결과: ${order.map((k, i) => `${i + 1}번 ${team(s, k).name}(${pname(s.captains[k])})`).join(', ')}. 1순위부터 팀원을 고름!`), LADDER_MS) }
}
async function setPending(pid) {
  const s = cur(); const k = pickTeamAt(s, (s.picks || []).length);
  if (!(S.admin || (myTeam(s) === k && s.room?.[k]?.in))) { toast('내 차례에만 고를 수 있음.'); return }
  await w(() => S.store.txn(sp(S.sid), d => { if (!d || d.draftStatus !== 'live') return null; if (pickTeamAt(d, (d.picks || []).length) !== k || !pool(d).includes(pid)) return null; d.pending = { t: k, p: pid, at: Date.now() }; return d }));
}
async function nextTurn() {
  const s = cur(); if (!s.pending) return; let info = null, done = false;
  const ok = await w(() => S.store.txn(sp(S.sid), d => { if (!d || d.draftStatus !== 'live' || !d.pending) return null; const k = pickTeamAt(d, (d.picks || []).length);
    if (d.pending.t !== k || !pool(d).includes(d.pending.p)) return null; info = { ...d.pending, n: (d.picks || []).length + 1 };
    d.picks = [...(d.picks || []), { t: k, p: d.pending.p, at: Date.now() }]; d.pending = null; info.picks = d.picks;
    if (!pool(d).length) done = true; // 마지막 선수까지 배치돼도 자동 종료하지 않고 운영진 확정을 기다림
    return d }));
  if (ok && info) { sysChat(`${info.n}순위 ${team(s, info.t).name}: ${pname(info.p)}`); if (done) sysChat('모든 선수 배치 완료! 운영진이 확정하면 드래프트가 끝나요.'); draftPickPush(info.n, done, info.picks) }
}
function allIn(s) { return !!s && s.draftStatus === 'live' && (s.picks || []).length > 0 && !pool(s).length && !s.pending }
async function finishDraft() { if (!needAdmin()) return; const s = cur(); if (!allIn(s)) { toast('아직 배치되지 않은 선수가 있음.'); return }
  if (!confirm('이 팀 구성으로 드래프트를 확정할까요?\n확정하면 팀원조정 단계로 넘어감.')) return;
  const ok = await w(() => S.store.txn(sp(S.sid), d => { if (!d || d.draftStatus !== 'live' || pool(d).length || d.pending) return null; d.draftStatus = 'done'; d.stage = 'trade'; d.teams = d.teams || {};
    TK(d).forEach(t => { d.teams[t] = { ...(d.teams[t] || {}), players: [d.captains[t], ...(d.picks || []).filter(x => x.t === t).map(x => x.p)] } }); return d }));
  if (ok) { sysChat('드래프트 완료! 🎉'); toast('드래프트를 확정함.'); draftDonePush(s) } }

function myUid() { return load('uid', null) || (() => { const u = Math.random().toString(36).slice(2, 10); save('uid', u); return u })() }
function chatMsgs() { const uid = myUid();
  return `<div class="msgs" aria-live="polite">${S.chat.length ? S.chat.map(m => m.uid === 'sys' ? `<div class="msg sys"><div class="b">${esc(m.text)}</div></div>` :
    `<div class="msg ${m.uid === uid ? 'me' : ''}"><div class="n">${m.team ? CAPC + ' ' : m.admin ? '🛡️ ' : ''}${esc(m.name)}${m.team ? ` (${esc(team(cur(), m.team).name)} 주장)` : m.admin && m.name !== '운영진' ? ' (운영진)' : ''}<time>${new Date(m.at).toTimeString().slice(0, 5)}</time></div><div class="b">${esc(m.text)}</div></div>`).join('') : '<p class="empty">아직 메시지가 없음.</p>'}</div>` }
function chatLines() {
  const uid = myUid(); const c = cur(); const list = S.chat.slice(-60);
  if (!list.length) return '<p class="cl-empty">아직 메시지가 없음. 첫 메시지를 남겨 보기.</p>';
  return list.map(m => { if (m.uid === 'sys') return `<div class="cl sys">${esc(m.text)}</div>`;
    const t = m.team ? team(c, m.team) : null; const who = m.team ? `${esc(m.name)}` : m.admin ? `운영진${m.name && m.name !== '운영진' ? ' ' + esc(m.name) : ''}` : esc(m.name);
    return `<div class="cl ${m.uid === uid ? 'me' : ''}"><b ${t ? `style="--tc:${t.color};--ti:${inkOn(t.color)}" class="tm"` : m.admin ? 'class="ad"' : ''}>${who}</b><span>${esc(m.text)}</span><time>${new Date(m.at).toTimeString().slice(0, 5)}</time></div>` }).join('');
}
function chatPanel(room, nolog) {
  const me = S.me; const mk = myTeam(cur());
  const ph = mk ? esc(pname(cur().captains[mk])) + ' 주장으로' : S.admin ? '운영진에게' : me ? esc(me) + '(으)로' : '메시지 (처음엔 이름을 물어봄)';
  if (!S.admin && !mk && quietView()) return `<div class="chatdock${nolog ? ' nolog' : ''}"><div class="cd-log msgs" aria-live="polite" aria-label="최근 채팅">${chatLines()}</div><div class="cd-bar"><button type="button" class="btn cd-ic" data-act="chatlog" aria-label="메시지 전체 내역">💬</button><span class="cd-ro">보기 전용</span></div></div><div class="chatdock-space"></div>`;
  return `<div class="chatdock${nolog ? ' nolog' : ''}"><div class="cd-log msgs" aria-live="polite" aria-label="최근 채팅">${chatLines()}</div>
    <form data-form="chat" class="cd-bar"><button type="button" class="btn cd-ic" data-act="chatlog" aria-label="메시지 전체 내역">💬</button><label class="sr" for="chatin">메시지</label><input id="chatin" class="inp" type="text" placeholder="${ph}" maxlength="300" autocomplete="off" enterkeyhint="send"><button class="btn primary" type="submit">보내기</button>${room ? '<button type="button" class="btn cd-out" data-act="leaveroom">나가기</button>' : ''}</form></div><div class="chatdock-space"></div>`;
}
function vTrade(s) {
  const ad = S.admin && s.draftStatus === 'done'; const my = myTeam(s);
  let h = s.draftStatus !== 'done' ? `<div class="notice">드래프트가 끝나면 팀 구성을 볼 수 있음.</div>` : '';
  h += `<div class="tradehd"><b>밸런스 조정</b>${ib(ad ? '선수 한 명을 누르고 다른 팀 선수를 누르면 맞바꿈. 팀 색 이름을 누르면 색을 바꿀 수 있음.' : my ? '팀 색 이름을 누르면 우리 팀 색을 바꿀 수 있음. 운영진이 밸런스를 조정하는 중.' : '운영진이 팀 밸런스를 조정하는 중.')}</div>`;
  h += `<div class="tradehost">${bubbleFor(m => m.admin)}<span class="av on hostav">운영</span><b>운영진</b></div>`;
  const selK = S.sel ? TK(s).find(k => teamPlayers(s, k).includes(S.sel)) : null; if (ad) h += `<p class="tswap-hint ${S.sel ? 'on' : ''}">${S.sel ? `<b>${esc(pname(S.sel))}</b> 선택 · 바꿀 선수를 누르기` : '선수를 누르고, 다른 팀 선수를 누르면 서로 맞바꿈'}</p>`;
  h += `<div class="tcards${' n' + nT(s)}">${TK(s).map(k => { const t = team(s, k); const ps = teamPlayers(s, k).slice(0, 1).concat(pickOrder(s, k)); const canC = S.admin || my === k;
    return `<div class="tcard ${my === k ? 'me' : ''}" style="--tc:${t.color};--ti:${inkOn(t.color)}">${bubbleFor(m => m.team === k)}
      <button class="tchd" data-act="${canC ? 'colorpick' : 'noop'}" data-k="${k}" ${canC ? '' : 'tabindex="-1"'}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><span>${esc(t.name)}</span>${canC ? '<i>색 변경 ▾</i>' : ''}<small>${ps.length}명</small></button>
      <ol class="tpl">${ps.map((id, j) => { if (j === 0) return `<li><span class="tp cap"><b>${esc(pname(id))}</b><em>C</em></span></li>`;
        const on = S.sel === id, tgt = ad && selK && selK !== k; return `<li>${ad ? `<button class="tp ${on ? 'on' : ''} ${tgt ? 'tgt' : ''} ${ad && selK === k && !on ? 'dim' : ''}" data-act="selswap" data-id="${id}" aria-pressed="${on}"><b>${esc(pname(id))}</b></button>` : `<span class="tp"><b>${esc(pname(id))}</b></span>`}</li>` }).join('')}</ol></div>` }).join('')}</div>`;
  if (ad) h += `<div class="trd-btns"><button class="btn" data-act="substopen">🔁 불참 교체</button><button class="btn" data-act="goposter" data-id="${s.date}" ${allPicked(s) ? '' : 'disabled'}>👥 팀 공지 이미지</button><button class="btn" data-act="teamnoti" ${allPicked(s) ? '' : 'disabled'}>🔔 팀 발표 알림${s.teamNoticeAt ? ' ✓' : ''}</button><button class="btn trd-redo" data-act="redodraft">↺ 드래프트 다시하기</button></div>${(s.subs || []).length ? `<p class="subs-log">교체 기록 · ${(s.subs || []).map(x => `${esc(pname(x.out))} → <b>${esc(pname(x.in))}</b>`).join(' · ')}</p>` : ''}`;
  h += chatPanel(!!(my || S.admin), S.dm);
  if (S.admin) h += resetBar(s);
  return h;
}
function vNotice(s, inMenu) {
  const ad = S.admin; const img = S.poster[S.sid]; const ready = allPicked(s);
  const form = ad ? `<h2>포스터에 들어갈 내용${ib(`입력하면 바로 반영됨`)}</h2><div class="panel pad pform">
    <div class="field"><label for="f-ev">🔒 엘리베이터(E/V) 비밀번호</label><input id="f-ev" class="inp" type="text" inputmode="text" maxlength="20" placeholder="예: 1234*" value="${esc(s.evpw || '')}" data-in="sfield" data-f="evpw"></div>
    <div class="field"><label for="f-nt">📢 공지사항 <small class="muted">최대 3줄 · { }로 감싼 글자는 강조색</small></label><textarea id="f-nt" class="inp" rows="3" maxlength="120" placeholder="예: {조끼 지참} 부탁드림\n주차는 B2 이용" data-in="sfield" data-f="notice">${esc(s.notice || '')}</textarea></div></div>` : '';
  if (!ready) return form + `<div class="notice warn" style="margin-top:12px">아직 팀 색을 고르지 않은 팀이 있음. 팀 색이 정해지면 포스터가 만들어짐. 위 내용은 미리 입력해 둘 수 있음.</div>`;
  if (!img) queueMicrotask(refreshPoster);
  const picker = ad ? designPanel('team', S.sid, teamDesign(s)) : '';
  if (ad) queueMicrotask(() => fillThumbs('team', S.sid));
  const my0 = myTeam(s); const crow = (ad || my0) ? `<h2>팀 색${ib('팀 색을 누르면 바꿀 수 있음. 바꾸면 포스터도 새로 만들어짐.')}</h2><div class="tcolrow" style="--n:${nT(s)}">${TK(s).map(k => { const t = team(s, k); const can = ad || my0 === k; return `<button class="tcol tgr" style="--tc:${t.color};--ti:${inkOn(t.color)}" ${can ? `data-act="colorpick" data-k="${k}"` : 'disabled'}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><b>${esc(t.name)}</b>${can ? '<small>색 변경 ▾</small>' : ''}</button>` }).join('')}</div>` : '';
  let h = `<div class="dgrid"><section>${crow}${form}${picker}</section><section><h2>포스터 미리보기</h2><img class="poster" alt="매치데이 공지 이미지 미리보기" src="${img || ''}" width="1086" height="1448">
  <div class="row" style="margin-top:10px"><button class="btn primary" data-act="share">공유하기</button><button class="btn" data-act="download">이미지 저장</button></div>
  <button class="btn block" style="margin-top:8px" data-act="copytext">공지 텍스트 복사</button>`;
  if (ad && !inMenu) h += sessMatches(s.date).length ? `<div style="height:14px"></div><button class="btn block" data-act="gorun" data-id="${s.date}" data-step="match">경기 진행 화면으로</button>` : `<div style="height:14px"></div><button class="btn primary block" data-act="mkmatches">팀 확정 · 경기진행으로</button>`;
  return h + '</section></div>';
}
function pairSheet() { const s = cur(); const ms = s ? sessMatches(s.date) : []; const D = S.pairDraft || {};
  const opt = (sel, mid, side) => `<select class="inp" data-in="pairsel" data-id="${mid}" data-side="${side}" aria-label="${side === 'h' ? '왼쪽' : '오른쪽'} 팀">${TK(s).map(k => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(team(s, k).name)}</option>`).join('')}</select>`;
  return `<h4>1~${NG(s)}경기 대진 변경${ib(`경기마다 맞붙는 두 팀을 고름. 좌우만 바꾸면 골 기록은 그대로. 끝난 경기에서 한 팀을 다른 팀으로 바꾸면, 빠진 팀의 골 기록이 새로 들어온 팀으로 옮겨져서 점수는 그대로 유지됨.`)}</h4><div class="pairlist">${ms.map(m => { const [hh, aa] = D[m.id] || [m.home, m.away]; const bad = hh === aa; const ch = hh !== m.home || aa !== m.away; const [a, b] = (() => { const [x, y] = score(m); return hh === m.away && aa === m.home ? [y, x] : [x, y] })();
    return `<div class="pairrow${bad ? ' bad' : ''}${ch ? ' ch' : ''}"><b class="pn">${m.n}경기<small>${m.status === 'done' ? `종료 ${a}:${b}` : m.status === 'live' ? '진행 중' : `${m.round}R`}</small></b>${bib(team(s, hh).color)}${opt(hh, m.id, 'h')}<button class="btn sm" data-act="pairswap" data-id="${m.id}" aria-label="좌우 바꾸기">⇄</button>${opt(aa, m.id, 'a')}${bib(team(s, aa).color)}</div>` }).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn primary cta" data-act="pairsave">변경 저장</button></div>` }
async function pairSave() { const s = cur(); const ms = sessMatches(s.date); const D = S.pairDraft || {};
  const ch = ms.filter(m => D[m.id] && (D[m.id][0] !== m.home || D[m.id][1] !== m.away));
  if (!ch.length) { S.sheet = null; S.pairDraft = null; render(); return }
  const bad = ch.find(m => D[m.id][0] === D[m.id][1]); if (bad) { toast(`${bad.n}경기는 같은 팀끼리 붙을 수 없음.`); return }
  const started = ch.filter(m => m.status !== 'pending'); if (started.length && !confirm(`${started.map(m => m.n + '경기').join(', ')}는 이미 진행됐거나 끝난 경기. 대진을 바꾸고 골 기록도 바뀐 팀으로 옮길까요?`)) return;
  const ok = await w(async () => { for (const m of ch) { const [nh, na] = D[m.id]; const nw = [nh, na], od = [m.home, m.away]; const add = nw.find(t => !od.includes(t)); const map = Object.fromEntries(od.map(t => [t, nw.includes(t) ? t : add])); // 남은 팀은 골 유지, 빠진 팀의 골만 새 팀으로
    await withTimeout(S.store.update(mp(m.id), { home: nh, away: na }), 10000);
    for (const e of evsOf(m.id)) if (map[e.team] && map[e.team] !== e.team) await withTimeout(S.store.update('events/' + e.id, { team: map[e.team] }), 10000) } });
  if (ok) { S.sheet = null; S.pairDraft = null; toast(`${ch.map(m => m.n + '경기').join(', ')} 대진을 바꿈.`); render() } }
function vMatchDay(s) {
  const ms = sessMatches(S.sid); if (!ms.length) return `<div class="notice">아직 대진이 없음. 경기 시작할 때(시작 1시간 전부터) 경기모드에서 대진을 정함.${S.admin && S.tab !== 'mm' ? ' <button class="btn sm primary" data-act="mmtoggle">⚽ 경기모드 열기</button>' : ''}</div>`;
  const done = ms.filter(m => m.status === 'done').length; const T = timing(s);
  let h = attPanel(s) + (S.admin ? '' : `<p class="note" style="margin-top:12px">전반 ${T.h1 / 60}분, GK 교체 ${T.gk}초, 후반 ${T.h2 / 60}분</p>`);
  const live = ms.filter(m => m.status === 'live'); const nx = live.length ? live : ms.filter(m => m.status === 'pending').slice(0, 1);
  if (nx.length) h += `<h2>${live.length ? '<span class="dot"></span> 지금 경기' : '다음 경기'}</h2>${nx.map(m => { const [a, b] = score(m);
    return `<button class="live" data-act="open" data-id="${m.id}"><span class="ph" data-phase="${m.id}"></span><span class="sc">${bib(team(s, m.home).color)}<span class="n">${esc(team(s, m.home).name)}</span><b>${a}</b>:<b>${b}</b><span class="n">${esc(team(s, m.away).name)}</span>${bib(team(s, m.away).color)}</span><span class="tm" data-clock="${m.id}"></span></button>` }).join('')}`;
  h += `<h2>순위${done === NG(s) ? '<span class="final">최종</span>' : `<small>${done}/${NG(s)}경기 반영</small>`}</h2><div class="panel tblwrap"><table><thead><tr><th>순위</th><th class="l">팀</th><th>경기</th><th>승</th><th>무</th><th>패</th><th>득</th><th>실</th><th>득실</th><th>승점</th></tr></thead><tbody>
  ${standings(S.sid).map(r => { const t = team(s, r.k); return `<tr><td class="rank">${r.p ? r.rank : '-'}</td><td class="l"><span class="teamcell">${bib(t.color)}${esc(t.name)}</span></td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf}</td><td>${r.ga}</td><td>${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</td><td class="pts">${r.pts}</td></tr>` }).join('')}</tbody></table></div>
  ${ibm(`승 3점, 무 1점. 승점이 같으면 골득실, 다득점, 승자승 순.`)}`;
  let sch = `<h2>경기 일정<small>${done}/${ms.length} 완료</small></h2><div class="gstrip gsched" style="--gc:${nT(s) === 4 ? 4 : 3}">${[...ms].sort((x, y) => x.n - y.n).map(m => gameCard(s, m)).join('')}</div>`;
  if (S.admin) { const st = (key, lab, val, unit) => `<div class="vstep"><button class="vs-b" data-act="tstep" data-key="${key}" data-d="1" aria-label="${lab} 늘리기">＋</button><span class="vs-v"><small>${lab}</small><b>${val}<i>${unit}</i></b></span><button class="vs-b" data-act="tstep" data-key="${key}" data-d="-1" aria-label="${lab} 줄이기">−</button></div>`;
    sch += `<h2>경기 설정 · 관리${ib(`경기 수·전반·하프타임·후반은 “바꾸기”로 정함. 이미 한 경기는 그대로 두고 남은 경기만 바뀜. 대진 삭제는 경기 일정(대진표)과 경기 기록만 지움. 신청자, 팀 구성, 공지는 그대로 남고, 다시 “경기 일정 만들기”로 새 대진을 만들 수 있음.`)}</h2><div class="mm-setup adm"><div><b>⚙️ 오늘 경기 설정</b><small>${NG(s)}경기 · 전반 ${T.h1 / 60}분 · 하프타임 ${T.gk}초 · 후반 ${T.h2 / 60}분</small></div><div class="mm-setup-b"><button class="btn sm primary" data-act="admsetup">바꾸기</button></div></div><div class="mg-row"><div class="mg-btns"><button class="btn" data-act="substopen">🔁 불참 교체</button><button class="btn primary" data-act="pairedit">⇄ 대진 변경</button><button class="btn danger" data-act="delmatches">대진 삭제</button></div></div>` }
  return `<div class="dgrid"><section>${h}</section><section>${sch}</section></div>`;
}
function viewMatch() {
  const m = M(S.openMatch); const s = S.sessions[m.session]; if (!s) return ''; const H = team(s, m.home), A = team(s, m.away); const [a, b] = score(m); const run = !!m.timer?.running; const T = timing(s);
  const next = sessMatches(m.session).find(x => x.n > m.n && x.status !== 'done'); const can = S.admin;
  let h = `<div class="overlay" role="dialog" aria-label="${m.n}경기"><div class="wrap"><div class="obar"><button class="btn sm" data-act="close">← 목록</button><span class="muted">${m.round}라운드 ${m.slot}경기</span>${(() => { const y = ytFor(s); return y?.v[m.id] ? ytBtn(y.v[m.id], '영상보기', false, 'ob') : '' })()}</div>
  <div class="dgrid ovgrid"><section><div class="board"><div class="teams"><div class="t"><div class="bar" style="background:${H.color}"></div><div class="num">${a}</div><div class="nm">${esc(H.name)}</div></div><div class="colon">:</div><div class="t"><div class="bar" style="background:${A.color}"></div><div class="num">${b}</div><div class="nm">${esc(A.name)}</div></div></div>
  <div class="phase" data-phase="${m.id}"></div><div class="clock" data-bigclock="${m.id}"></div>
  <div class="prog" style="grid-template-columns:${T.h1}fr ${Math.max(T.gk, T.h1 / 20)}fr ${T.h2}fr" aria-hidden="true"><span class="seg"><i data-seg="${m.id}:0"></i></span><span class="seg"><i data-seg="${m.id}:1"></i></span><span class="seg"><i data-seg="${m.id}:2"></i></span></div></div>`;
  if (can) {
    if (m.status !== 'done') h += `<div class="goalbtns"><button class="goalbtn" style="background:${H.color};color:${inkOn(H.color)}" data-act="goal" data-team="${m.home}">+ 골<small>${esc(H.name)}</small></button><button class="goalbtn" style="background:${A.color};color:${inkOn(A.color)}" data-act="goal" data-team="${m.away}">+ 골<small>${esc(A.name)}</small></button></div>`;
    h += `<div class="row ctrl">`;
    if (m.status !== 'done') { h += run ? `<button class="btn" data-act="pause">일시정지</button>` : `<button class="btn primary" data-act="start">${m.status === 'pending' ? '휘슬, 경기 시작' : '다시 시작'}</button>`;
      h += `<button class="btn" data-act="reset" ${elapsed(m) < 1 ? 'disabled' : ''}>초기화</button></div><div class="row ctrl"><button class="btn block" data-act="end" ${m.status === 'pending' ? 'disabled' : ''}>경기 종료, 순위 반영</button>` }
    else { h += `<button class="btn" data-act="reopen">종료 취소</button>`; if (next) h += `<button class="btn primary" data-act="open" data-id="${next.id}">다음 경기</button>` }
    h += '</div>' } else h += `<p class="note">기록은 운영진 모드에서 할 수 있음.</p>`;
  const evs = evsOf(m.id).reverse();
  h += `</section><section><h2>골 기록</h2><div class="panel">${evs.length ? evs.map(e => { const t = team(s, e.team); const second = e.half === 'h2' || e.half === 'full' || e.sec >= T.h1 + T.gk; const mn = second ? Math.floor((e.sec - T.h1 - T.gk) / 60) + 1 : Math.floor(e.sec / 60) + 1;
    return `<div class="ev"><span class="min">${second ? '후' : '전'} ${Math.max(1, mn)}'</span>${bib(t.color)}<span class="who"><b>${e.scorer ? esc(pname(e.scorer)) : esc(t.name) + ' 골'}</b>${e.scorer ? `<small>${e.og ? esc(t.name) + ' 득점 · 자책골' : esc(t.name)}</small>` : ''}</span>${can ? `<button class="x" data-act="delev" data-id="${e.id}" aria-label="골 기록 삭제">×</button>` : ''}</div>` }).join('') : '<p class="empty">골이 나면 위의 팀 버튼을 누르기.</p>'}</div></section></div></div></div>`;
  return h;
}
function viewSheet() {
  const sh = S.sheet; let h = `<div class="scrim" data-act="closesheet"><div class="sheet${sh.type === 'stltbl' ? ' wide' : ''}" role="dialog" aria-modal="true" data-stop><div class="grab"></div>`;
  if (sh.type === 'adminpin') h += `<h4>운영모드</h4><p>운영진 비밀번호를 입력하기.</p><div class="panel"><div class="field"><label for="ap-pin">비밀번호</label><input id="ap-pin" class="inp pin" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" placeholder="••••"></div></div><div class="row" style="margin-top:12px"><button class="btn primary cta" data-act="adminpinok">운영모드 들어가기</button></div>`;
  else if (sh.type === 'cappop') { const s = S.sessions[sh.sid]; const k = myTeam(s);
    h += `<div class="cappop"><div class="cp-crown">${CAPC}</div><h4>${esc(pname(myPid()))} 님, 주장으로 지정됨!</h4><p>${fmtDate(sh.sid)} ${esc(s.time || '')} 경기의 <b>${esc(team(s, k).name)}</b> 주장.<br>${s.room?.open ? (s.draftStatus === 'live' ? '드래프트 진행 중… 지금 입장하기.' : '드래프트 대기 중… 지금 입장하기.') : '운영진이 드래프트 방을 열면 팀원을 선정함.'}</p><button class="btn primary block cta" data-act="gocap" data-id="${sh.sid}">팀 선정 화면으로 가기</button></div>` }
  else if (sh.type === 'import') h += importSheet();
  else if (sh.type === 'attimp') h += attImpSheet();
  else if (sh.type === 'attp') h += attPersonSheet(sh.id);
  else if (sh.type === 'caph') h += capSheet(sh.id);
  else if (sh.type === 'duty') h += dutySheet(sh.sid);
  else if (sh.type === 'park') h += parkSheet(sh.sid);
  else if (sh.type === 'drinkbuy') { h += drinkBuySheet(sh.sid) }
  else if (sh.type === 'mmgoal') { h += mmGoalSheet(sh) }
  else if (sh.type === 'gedit') { h += guestEditSheet(sh) }
  else if (sh.type === 'mmsetup') { const ss = S.sessions[sh.sid]; if (ss) { S.mmSid = sh.sid; h += mmSetupView(ss, true) } }
  else if (sh.type === 'stltbl') { const s1 = S.sessions[sh.sid]; if (s1) { const C1 = stlCalc(s1); h += `<h4>📋 정산표 <small class="muted">${fmtDate(sh.sid)}</small>${ib(`정산 금액은 계산 금액을 ${wn(C1.unit)}원 단위로 맞춘 값. ${wn(C1.unit)}원으로 나눈 나머지가 ${wn(C1.cut)}원 미만이면 버리고, 이상이면 올림. 벌금은 그대로 더함. 칩을 눌러 역할을 바꾸면 바로 다시 계산됨.`)}</h4><div id="stl-tb">${stlTable(s1, C1)}</div>` } }
  else if (sh.type === 'feeedit') { h += feeEditSheet(sh.sid) }
  else if (sh.type === 'mmpair') { const m = M(sh.mid), s = S.sessions[S.mmSid] || cur(); h += m && s && (m.status === 'pending' || m.status === 'live') ? mmPairPick(s, m) : '<p class="empty">대진을 바꿀 수 있는 경기가 없음.</p>' }
  else if (sh.type === 'dutylog') { h += dutyLogSheet(sh) }
  else if (sh.type === 'rcpt') { const v = S.sessions[sh.sid]?.drinkBuy?.[sh.pid] || {}; const L = sh.imgs; h += `<h4>🧾 ${esc(pname(sh.pid))} 님 영수증${L?.length > 1 ? ` <small class="muted">${L.length}장</small>` : ''}</h4><p>${fmtDate(sh.sid)} 경기 · 구입 금액 ${wn(+v.amt || 0)}원</p>${v.memo ? `<p class="rc-memo">📝 ${esc(v.memo)}</p>` : ''}${L === null ? '<p class="empty">불러오는 중…</p>' : L.length ? L.map((u, i) => `<img class="rcpt-big" src="${u}" alt="영수증 ${i + 1}" referrerpolicy="no-referrer">${sh.drives?.[i] ? `<a class="btn sm" style="margin:6px 0 14px" href="https://drive.google.com/file/d/${esc(sh.drives[i])}/view" target="_blank" rel="noopener">구글 드라이브에서 보기${L.length > 1 ? ` (${i + 1})` : ''}</a>` : ''}`).join('') : '<p class="empty">영수증 사진이 없음.</p>'}` }
  else if (sh.type === 'rcptsetup') { h += rcptSetupSheet() }
  else if (sh.type === 'parkapply') { h += `<h4>🚗 주차 신청${ib(`${fmtDate(sh.sid)} 경기 주차를 신청함. 신청자 중 ${parkN(S.sessions[sh.sid])}명을 추첨함.`)}</h4><div class="panel"><div class="field"><label for="pk-car2">차량번호</label><input id="pk-car2" class="inp" type="text" maxlength="12" placeholder="예: 12가3456" value="${esc(myCar())}"></div>${ibm(`내 정보에 차량번호를 저장해 두면 자동으로 채워짐.`)}</div><div class="row" style="margin-top:12px"><button class="btn primary" data-act="parksave">신청</button></div>` }
  else if (sh.type === 'tier') h += tierSheet(sh);
  else if (sh.type === 'tierwhy') { const ss = S.sessions[sh.sid]; const c = ss && classify(ss); const r = c && c.rows.find(x => x.k === sh.k); h += !r ? '<h4>순위 사유</h4><p>신청 정보를 찾지 못함.</p>' : `<h4>${r.pid ? esc(pname(r.pid)) : '이름 입력 대기'} · ${c.base ? `<b class="${tierCls(r.tier)}">${TIER[r.tier]}</b>` : r.tier >= 3 ? '<b class="t3">후순위</b>' : '선착순'}</h4><p class="tier-why big">💡 ${esc(r.why)}</p><p class="muted">${r.sel ? '지금 선발.' : `지금 대기 ${r.wn}번.`}</p>${c.base ? `<details class="rules-d"><summary>순위 규칙 보기</summary><ul class="tier-rules">${[0, 1, 2, 3, 4].map(t => `<li><b class="${tierCls(t)}">${TIER[t]}</b> ${TIER_DESC[t]}</li>`).join('')}</ul><p class="muted">같은 순위 안에서는 신청 순서대로 선발됨.</p></details>` : ''}` }
  else if (sh.type === 'calpick') h += `<h4>📅 캘린더에 추가${ib(`${fmtDate(sh.id)} ${esc(S.sessions[sh.id]?.time || '')} 경기를 내 캘린더에 넣음. 경기 2시간 전에 알림이 옴.`)}</h4><div class="pick" style="grid-template-columns:1fr"><button data-act="calics" data-id="${sh.id}">🍎 아이폰·기본 캘린더 (일정 파일)</button><button data-act="calgoo" data-id="${sh.id}">📆 구글 캘린더</button></div>`;
  else if (sh.type === 'inbox') h += inboxSheet();
  else if (sh.type === 'notiblock') h += notiBlockSheet();
  else if (sh.type === 'subst') h += substSheet();
  else if (sh.type === 'rule') h += ruleSheet();
  else if (sh.type === 'kakao') { const L = S.kk || null;
    h += `<h4>📋 카톡 투표 명단 반영</h4>${S.ocrBusy ? `<div class="ocrbox"><div class="ocrspin"></div><b>${S.ocrMsg || '글자 읽는 중…'}</b>${ib(`처음 한 번은 한글 인식 데이터를 받느라 조금 걸림.`)}</div>` : !L ? `<p>카톡 투표 <b>참여자 목록 화면</b>을 캡처해서 올리기. 스크롤해서 여러 장이면 <b>위에서부터 순서대로</b> 모두 고르기. 겹치는 이름은 한 번만 읽음.</p>
      <label class="btn primary block" style="cursor:pointer">📷 캡처 이미지 올리기 (여러 장 가능)<input type="file" accept="image/*" multiple data-in="kkimg" hidden></label>
      <details class="kk-alt" ${S.sid === '2026-10-29' ? 'open' : ''}><summary>글자로 붙여넣기</summary><textarea id="kk-text" class="inp" rows="6" placeholder="예)\n김민혁\n이도형\n안준영">${S.sid === '2026-10-29' ? '창민\n양성필\n손준민\nHY\n강휘민\n고광원\n도형\n이도형\nF.M. 한준호\n정광호\nF.M. 이영수\nF.M. 김민준\nF.M. 김바우\nF.M. 이정욱\nF.M. 조덕기\nF.M. 강래형\n태현\njb\nF.M. 권순업\nF.M. 손효석\nF.M. 김희태\nDean\nF.M. 백종성\n동환\n알레' : ''}</textarea><button class="btn block" style="margin-top:8px" data-act="kakaoparse">이름 확인하기</button></details>`
      : `<p>${L.filter(x => x.use).length}명을 이 순서대로 맨 앞에 놓음. 이름이 맞는지 확인하고 반영을 누르기.${S.kkFromImg ? ' 카톡 화면에 보이는 순서(위→아래)대로 읽음. 투표 순서가 반대라면 <b>순서 뒤집기</b>를 누르기.' : ''}</p>${S.kkFromImg ? '<button class="btn sm" data-act="kakaorev" style="margin-bottom:8px">⇅ 순서 뒤집기</button>' : ''}<div class="kk-list">${L.map((x, i) => `<div class="kk-row ${x.pid ? '' : x.guess ? 'warn' : 'bad'}"><em>${i + 1}</em><span>${esc(x.raw)}</span><select class="inp" data-in="kkpick" data-i="${i}"><option value="">${x.pid || x.guess ? '건너뛰기' : '명단에 없음 · 건너뛰기'}</option>${byName(Object.keys(S.players)).map(id => `<option value="${id}" ${x.use === id ? 'selected' : ''}>${esc(pname(id))}${x.guess === id && !x.pid ? ' (혹시?)' : ''}</option>`).join('')}</select></div>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="btn" data-act="kakaoback">← 다시 하기</button><button class="btn primary" data-act="kakaoapply">반영하기</button></div>` }` }
  else if (sh.type === 'colf') h += colFilterSheet(sh.k);
  else if (sh.type === 'mdetail') h += mDetailSheet(sh.id);
  else if (sh.type === 'mypref') h += prefSheet(sh.k);
  else if (sh.type === 'myfield') h += myFieldSheet(sh.k);
  else if (sh.type === 'rxpop') h += rxPopSheet(sh);
  else if (sh.type === 'rxall') h += rxAllSheet(sh);
  else if (sh.type === 'myrec') h += myRecSheet();
  else if (sh.type === 'hidlog') { const L = sh.list; h += `<h4>숨김 접속 기록 <small class="muted">마스터만 봄</small></h4>${!L ? '<p class="note">불러오는 중…</p>' : !L.length ? '<p class="note">기록 없음</p>' : `<div class="panel tblwrap"><table><thead><tr><th class="l">시각</th><th class="l">이름</th><th>기기</th></tr></thead><tbody>${L.map(x => { const d = new Date(x.at || 0); return `<tr><td class="l num">${d.getMonth() + 1}.${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}</td><td class="l">${esc(x.name || '')}</td><td>${x.dev || ''}</td></tr>` }).join('')}</tbody></table></div>`}` }
  else if (sh.type === 'hcard') { const s0 = S.sessions[sh.sid]; h += (s0 ? vCaptain(s0, +sh.n) : '') }
  else if (sh.type === 'rosters') { const s = S.sessions[sh.sid]; h += s ? `<h4>팀 명단 · ${fmtDate(s.date)}</h4>${rosterGrid(s)}` : '' }
  else if (sh.type === 'flow') h += flowSheet();
  else if (sh.type === 'parkladder') h += parkLadderSheet(sh.sid);
  else if (sh.type === 'changelog') h += `<h4>업데이트 내용</h4>${sh.fresh ? `<p class="cl-new">🎉 ${APP_VERSION} 버전으로 업데이트됨</p>` : ''}<div class="cl">${CHANGELOG.map(([v, d, items], i) => `<section class="${i === 0 ? 'cur' : ''}"><div class="cl-hd"><b>${v}</b><small>${d}</small>${v === APP_VERSION ? '<em>현재</em>' : ''}</div><ul>${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>`).join('')}</div>`;
  else if (sh.type === 'staffedit') { const ss = S.sessions[sh.sid];
    h += `<h4>${fmtDate(sh.sid)} ${sh.only === 'p0' ? '구장 예약자' : sh.only === 'ops' ? '경기 운영자' : '예약자 · 운영자'}${ib(`구장 예약자는 직접 참가 신청을 하면 0순위가 됨(신청하지 않으면 명단에 나오지 않음). 경기 운영자는 신청 마감 전에도 미리 지정할 수 있음(자동 신청·0순위 없음). 여러 명은 쉼표로 구분함.`)}</h4><div class="panel">
       <div class="field" ${sh.only === 'ops' ? 'hidden' : ''}>${(ss.p0 || []).filter(Boolean).length ? `<div class="dset"><small class="muted">지정됨 · × 누르면 바로 빠짐</small> ${xns(sh.sid, 'p0', ss.p0)}</div>` : ''}<label>구장 예약자<input id="se-res" class="inp" type="text" list="mem-list2" value="${esc(idsToNames(ss.p0))}"></label></div>
       <div class="field" ${sh.only === 'p0' ? 'hidden' : ''}>${opsLocked(ss) ? `<span>경기 운영자</span><p class="note" style="margin:4px 0 0">신청 마감(${fmtDT(ss.applyClose)}) 뒤에 참가자 중에서 정함.</p>${(ss.ops || []).filter(Boolean).length ? `<div class="dset"><small class="muted">이미 지정됨 · × 누르면 바로 빠짐</small> ${xns(sh.sid, 'ops', ss.ops)}</div>` : ''}<input id="se-ops" type="hidden" value="${esc(idsToNames(ss.ops))}">` : `${(ss.ops || []).filter(Boolean).length ? `<div class="dset"><small class="muted">지정됨 · × 누르면 바로 빠짐</small> ${xns(sh.sid, 'ops', ss.ops)}</div>` : ''}<label>경기 운영자<input id="se-ops" class="inp" type="text" list="ops-list2" value="${esc(idsToNames(ss.ops))}" placeholder="참가자 중에서 고름"></label>${opsPickChips(ss)}`}</div>
      <datalist id="ops-list2">${opsPool(ss).map(p => `<option value="${esc(pname(p))}">`).join('')}</datalist><datalist id="mem-list2">${memberNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>${sh.only === 'ops' && opsLocked(ss) ? '' : `<div class="row" style="margin-top:12px"><button class="btn primary" data-act="staffsave">저장</button></div>`}` }
  else if (sh.type === 'appname') { const names = memberNames();
    h += `<h4>신청 순번 확보 완료! 🎉${ib(`이름과 비밀번호 4자리로 로그인하면 신청이 확정됨. 팀 명단에 쓰이는 이름 그대로 적기.`)}</h4><div class="panel">${myPid() ? `<div class="field"><span>이름</span><b>${esc(pname(myPid()))}</b></div>` : loginFields('an', S.me)}${parkFields(S.sessions[sh.sid], myPid())}</div><div class="row" style="margin-top:12px"><button class="btn primary" data-act="appnamego">${myPid() ? '신청 확정' : '로그인하고 신청 확정'}</button></div>${ibm(`지금 닫아도 순번은 유지됨. 나중에 홈의 "이름 입력하기"로 입력할 수 있음.`)}` }
  else if (sh.type === 'colorpick') { const s = cur(); const cur0 = s.teams?.[sh.k]?.colorName;
    h += `<h4>${esc(team(s, sh.k).name)} 팀 색 바꾸기</h4><p>다른 팀이 쓰는 색은 고를 수 없음.</p><div class="pick cpick">${PALETTE.map(p => { const by = KEYS.find(o => o !== sh.k && s.teams?.[o]?.colorName === p.name);
      return `<button class="tgr${cur0 === p.name ? ' cur' : ''}" style="--tc:${p.color};--ti:${inkOn(p.color)}" data-act="colorset" data-c="${p.name}" ${by ? 'disabled' : ''}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><span>${p.name}</span>${by ? '<small>사용 중</small>' : cur0 === p.name ? '<small>지금 색</small>' : ''}</button>` }).join('')}</div>` }
  else if (sh.type === 'roommenu') { const s = cur(); const ph = roomPhase(s);
    h += `<h4>진행 메뉴</h4><p>드래프트 진행을 조정함.</p><div class="pick" style="grid-template-columns:1fr">${ph === 'draft' && (s.picks || []).length ? '<button data-act="undo">↶ 마지막 지명 되돌리기</button>' : ''}${ph === 'draft' && !(s.picks || []).length ? '<button data-act="ordedit">✎ 순번 직접 바꾸기</button>' : ''}${(ph === 'draft' || ph === 'cards') && !(s.picks || []).length ? '<button data-act="reorder">순번 다시 정하기</button>' : ''}<button class="alt" data-act="resetroom">드래프트 처음부터 다시</button><button class="alt" data-act="stageback" data-v="captain">↺ 주장 지정 단계로 되돌리기</button><button class="alt" data-act="stageback" data-v="apply">↺ 신청 단계로 되돌리기</button></div>` }
  else if (sh.type === 'order') { const s = cur(); const o = S.ordDraft || s.order || TK(s); const can = roomPhase(s) === 'draft' && !(s.picks || []).length;
    h += `<h4>순번 직접 바꾸기${ib(`${s.ladder ? '사다리' : s.cardgame ? '카드' : ''} 결과로 정해진 순번을 바꿈. 첫 지명 전까지만 바꿀 수 있고, 지명은 1→2→3→3→2→1 순서로 돌아감.`)}</h4><div class="ordlist">${o.map((k, i) => { const t = team(s, k); return `<div class="ordrow"><b class="ordn">${i + 1}번</b><span class="tok" style="background:${t.color};color:${inkOn(t.color)}">${esc(t.name)}</span><span class="ordc">${esc(pname(s.captains?.[k]))} 주장</span><button class="btn sm" data-act="ordmv" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="위로">▲</button><button class="btn sm" data-act="ordmv" data-i="${i}" data-d="1" ${i < o.length - 1 ? '' : 'disabled'} aria-label="아래로">▼</button></div>` }).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="btn primary cta" data-act="ordsave" ${can ? '' : 'disabled'}>이 순번으로 확정</button></div>${can ? '' : '<p class="note">이미 지명이 시작돼서 바꿀 수 없음.</p>'}` }
  else if (sh.type === 'pairs') h += pairSheet();
  else if (sh.type === 'chatlog') { (S.chatSeen ??= {})[S.sid] = S.chat.length; h += `<h4>메시지 내역</h4><div class="panel chat logsheet">${chatMsgs()}</div>` }
  else if (sh.type === 'cal') h += calSheet();
  else if (sh.type === 'madd') h += `<h4>회원 추가</h4><div class="panel"><div class="field"><label>이름<input id="ma-name" class="inp" type="text" maxlength="20"></label></div>
    <div class="field"><label>연락처<input id="ma-phone" class="inp" type="tel" placeholder="010-0000-0000"></label></div>
    <div class="field"><label>구분<select id="ma-st" class="inp">${Object.entries(MSTAT).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label></div>
    <div class="field"><label>메모<input id="ma-memo" class="inp" type="text"></label></div></div><div class="row" style="margin-top:12px"><button class="btn primary" data-act="maddgo">추가</button></div>`;
  else if (sh.type === 'mbulk') h += `<h4>명단 붙여넣기${ib(`한 줄에 한 명씩 "이름 생년월일" 또는 "이름 연락처" 형식으로 붙여넣기(예: 김환석 890331, 나강일 90). 생년월일·연락처는 없어도 되고, 게스트는 이름 뒤에 (게)를 붙임. 이미 있는 이름은 정보만 보탬. 회원 명단에 있는 사람만 앱에 로그인할 수 있음.`)}</h4>
    <textarea id="mb-txt" class="inp" style="min-height:180px" placeholder="김민혁 010-1234-5678&#10;이도형 01023456789&#10;배기문(게)"></textarea><div class="row" style="margin-top:12px"><button class="btn primary" data-act="mbulkgo">등록</button></div>`;
  else if (sh.type === 'capslot') { const s = cur(), CM = capMap(); const taken = KEYS.filter(k => k !== sh.k).map(k => s.captains?.[k]);
    h += `<h4>${esc(team(s, sh.k).name)} 주장</h4><p>신청자 중에서 고르기. 이름 아래 C 표시는 최근 주장한 날과 횟수.</p><div class="pick cappick">${byName([...selSet(s)].filter(id => S.players[id])).map(id => `<button class="${s.captains?.[sh.k] === id ? 'cur' : ''}" data-act="pickcap" data-id="${id}" ${taken.includes(id) ? 'disabled' : ''}>${esc(pname(id))}<small class="capl-s${CM[id] ? '' : ' no'}">${capTxt(CM[id])}</small></button>`).join('')}${s.captains?.[sh.k] ? '<button class="alt" data-act="pickcap" data-id="">선택 취소</button>' : ''}</div>` }
  else if (sh.type === 'goal') { const m = M(sh.match); const s = S.sessions[m.session]; const t = team(s, sh.team); const ps = teamPlayers(s, sh.team); const ci = clockInfo(m);
    if (sh.step === 'scorer') h += `<h4>${esc(t.name)} 골! 누가 넣었나요?</h4><p>${esc(ci.label)} ${esc(ci.time)} 시점으로 기록됨.</p><div class="pick">${ps.map(id => `<button data-act="pickscorer" data-id="${id}">${captainOf(s, sh.team) === id ? CAPC + ' ' : ''}${esc(pname(id))}</button>`).join('')}<button class="alt" data-act="pickscorer" data-id="">선수 미지정</button><button class="alt" data-act="pickog">상대 자책골</button></div>`;
    else h += `<h4>도움은 누가 했나요?</h4><p>득점 ${esc(pname(sh.scorer))}</p><div class="pick">${ps.filter(id => id !== sh.scorer).map(id => `<button data-act="pickassist" data-id="${id}">${esc(pname(id))}</button>`).join('')}<button class="alt" data-act="pickassist" data-id="">도움 없음</button></div>` }
  h += `<div class="row" style="margin-top:14px"><button class="btn" data-act="closesheet">닫기</button></div></div></div>`; return h;
}
const CHANGELOG = [
  ['0.6.153', '2026.12.30', ['기록 화면 위쪽 1~3위 카드: 색과 높이가 실제 순위를 따름. 공동 1위는 둘 다 금색으로 보임']],
  ['0.6.152', '2026.12.30', ['휴대폰에서 알림이 차단돼 ON이 안 켜질 때, 내 휴대폰에 맞는 푸는 방법을 팝업으로 알려 줘요', '설정에서 허용하고 앱으로 돌아오면 알림이 자동으로 켜져요']],
  ['0.6.151', '2026.12.29', ['휴대폰 드래프트 방에서 운영진이 보낸 채팅이 말풍선으로 안 뜨던 문제를 고쳤어요. 위쪽 「운영진 입장」 아래에 떠요']],
  ['0.6.150', '2026.12.29', ['「크롬플래시」 테마에서 홈 화면 날짜의 오른쪽 끝이 잘리던 문제를 고쳤어요', '화면이 좁은 휴대폰에서도 날짜와 D-day가 한 줄에 나와요']],
  ['0.6.149', '2026.12.29', ['홈 화면의 「신청자 N명」 버튼이 신청 마감 뒤에도 경기가 끝날 때까지 그대로 보임. 신청하지 않은 사람에게도 보임', '신청이 확정된 뒤에도 홈 카드에 내 신청 순번과 순위가 계속 보임', '주차 추첨 뒤 홈 카드에 당첨·미당첨을 글자로 표시']],
  ['0.6.148', '2026.12.29', ['신청 현황에서 주장 정보를 뺌 (운영모드에서만 보임)', '[운영진] 팀·도우미의 주장 칸을 누르면 신청자 전원의 최근 주장 날짜와 횟수가 보임. 주장을 안 해 본 사람, 맡은 지 오래된 사람 순', '[운영진] 신청 확정 전에도 주장 고르는 창에 현재 선발된 신청자가 나오도록 고침', '[운영진] 밝은 테마에서 아래쪽 단계 줄 글씨가 안 보이던 것을 고침']],
  ['0.6.147', '2026.12.29', ['주장 표시를 왕관에서 노란 C 아이콘으로 모두 바꿈 (화면, 채팅, 알림, 공지 이미지)', '[운영진] 신청자 명단의 이름 바로 아래에 최근 주장한 날과 횟수를 표시. 누르면 주장 이력이 열림', '[운영진] 주장을 고르는 창에도 최근 주장한 날과 횟수를 표시']],
  ['0.6.146', '2026.12.28', ['신청자 목록과 회원 정보에서 최근 주장한 날과 횟수를 볼 수 있음. 누르면 주장 이력(날짜·팀·순위)이 보임']],
  ['0.6.145', '2026.12.24', ['신청 단계로 되돌린 경기에서 먼저 신청한 사람의 신청 시각과 순번이 안 보이던 문제 수정']],
  ['0.6.144', '2026.12.24', ['신청 마감 전에 「신청 확정 · 팀·도우미로」나 「드래프트 방 열기」를 누르면 경고창을 먼저 띄우고, 확인하면 진행']],
  ['0.6.143', '2026.12.24', ['신청 받는 중에는 「신청 확정 · 팀·도우미로」가 눌리지 않게 함 (먼저 끝내려면 「지금 마감」)', '홈에서 내 신청 카드가 두 번 나오고 찌그러지던 문제 수정', '스크롤할 때 홈·다가오는 경기·월간 일정 메뉴가 카드 글씨를 덮던 문제 수정', '마감 시각 전에 명단이 확정된 경기는 취소해도 3순위 불이익 없음']],
  ['0.6.142', '2026.12.24', ['기록 → 개인 승점: 「총 승점 / 경기당 평균」 전환 추가 (평균 순위는 3경기 이상 뛴 사람만)', '나의 승점과 전체 순위에 경기당 평균 승점 함께 표시']],
  ['0.6.141', '2026.12.23', ['경기모드: 「대진 선택 · 대진 변경」 버튼이 팀 카드에 가려지던 문제 수정 (점수판 맨 윗줄로)', '밝은 테마에서 경기모드 글씨가 어두운 바탕에 묻히던 문제 수정', '경기 시간이 끝나면 「일시정지」 없이 「경기 시간 종료」만 표시']],
  ['0.6.140', '2026.12.23', ['경기모드 점수판: 휴대폰에서 시계가 두 줄로 넘어가던 문제 수정 (화면 폭에 맞춰 항상 한 줄), PC에서 시계가 팀 칸에 가려지던 문제 수정']],
  ['0.6.139', '2026.12.22', ['드래프트 채팅이 안 보내지던 문제 수정: 보내기를 누르는 순간 화면이 갱신되면 전송이 취소되던 것, 서버 응답이 한 번 늦으면 그 뒤 채팅이 모두 막히던 것', '채팅을 입력하는 동안에도 지명 · 메시지가 바로 보이고, 입력 중인 글자와 키보드가 끊기지 않음', '안내 문구가 채팅 입력칸을 가려도 누를 수 있음 · 휴대폰 시계가 틀려도 말풍선이 제때 보임']],
  ['0.6.138', '2026.12.22', ['신청 순위: 게스트는 4순위(모든 회원 다음, 맨 뒤). 다른 구장 경기에서도 맨 뒤. 2026.12.22 이후 경기부터 적용', '[운영진] 순위 직접 바꾸기에 4순위 추가']],
  ['0.6.137', '2026.12.22', ['[운영진] 할 일 순서: 앞으로 할 경기 → 다음 달 일정 → 지난 경기 (끝내지 않은 지난 경기가 맨 앞에 뜨던 문제 해결)', '지난 경기 할 일에 날짜 표시']],
  ['0.6.136', '2026.12.18', ['테마 고르기를 드롭다운으로 (기본 · 밝은 · 어두운 · 시즌 묶음) — 이름이 잘려 보이던 문제 해결']],
  ['0.6.135', '2026.12.18', ['새 테마 8종: 텔레텍스트 · 리소매거진 · 테라스니트 · 클레이코트 · 애시드라인 · 버블트랙 · 레이더허브 · 크롬플래시 (MY → 테마)', '네오 팝 · 스트릿 · 전술판 테마는 없앰 (쓰던 기기는 나이트 피치로)', '모든 새 테마에서 마우스 올림 · 주차/공당/물당 신청 상태까지 글씨·바탕 대비 점검']],
  ['0.6.134', '2026.12.18', ['글씨·바탕 대비 2차 점검: 마우스를 올렸을 때 흰 바탕에 흰 글씨가 되던 아래 메뉴(네오 팝·스트릿)를 고침', '주차·공당·물당 신청 후 흰 바탕에 연노랑 글씨로 안 보이던 칸 → 연노랑 바탕에 진한 글씨 (화이트·네오 팝·스트릿)', '어두운 테마에서 보라·파랑 글씨가 묻히던 곳(신청함 표시, 보기 ›, 신청 인원 등)을 밝은 색으로', '「내 팀」 표시, D-day, 크리스마스 빨강 칸 등 흐린 글씨 진하게']],
  ['0.6.133', '2026.12.18', ['떠 있는 경기 신청 바가 아래 메뉴와 겹치지 않게 간격을 넓히고, 화면 크기 · 주소창이 바뀔 때도 위치를 다시 맞춤', '신청 버튼을 가로로 길게(바의 절반) · 더 높게 해서 누르기 쉽게']],
  ['0.6.132', '2026.12.18', ['전술판 테마: 손글씨 글꼴을 빼고 기본 글꼴로', '밝은 테마(화이트 · 네오 팝 · 스트릿) 로그인 화면 제목 · 설명이 흰 카드에 묻혀 안 보이던 것 수정', '글씨 · 바탕 대비 점검: 휘슬 ON · 득점왕 골 수 · 마감 시각 · D-day 배지 · 아래 메뉴 선택 칸 · 스트릿 메뉴 글씨 등 잘 안 보이던 곳 진하게']],
  ['0.6.131', '2026.12.18', ['새 테마 3가지 추가: 「네오 팝」(노랑 바탕 · 굵은 검정 테두리 카드), 「스트릿」(콘크리트 벽 · 테이프 스티커 카드 · 형광 포인트), 「전술판」(칠판 · 분필 작전 그림 · 손글씨 제목). MY → 테마에서 고름']],
  ['0.6.130', '2026.12.18', ['경기 탭 하위 메뉴 세 칸을 같은 너비로', '지난 경기 카드: 우승 팀을 팀 색 큰 칸 · WINNER 표시 · 트로피 · 반짝임으로 강조하고, 나머지 팀은 괘선 목록, 득점왕 배지']],
  ['0.6.129', '2026.12.18', ['경기 탭 첫 화면을 홈 · 다가오는 경기 · 월간 일정으로 나눔. 홈에는 지난 경기와 다음 경기 1개 (경기 날에는 지난 경기 · 오늘 경기 · 다음 경기), 다가오는 경기에는 예정된 경기 모두']],
  ['0.6.128', '2026.12.17', ['경기 화면 「+ 골」: 누르면 득점 선수를 고르는 창이 먼저 뜸 (선수 미지정·상대 자책골도 고를 수 있음, 시간은 누른 시점으로 기록)']],
  ['0.6.127', '2026.12.16', ['팀 확정 때 경기 대진을 미리 만들지 않음. 「팀 확정 · 경기진행으로」만 하고, 대진은 경기 시작할 때 경기모드에서 정함']],
  ['0.6.126', '2026.12.16', ['초기화 되돌리기 줄이 대진만 미리 만들어 둔 경기에서도 보이게 함 (이미 시작한 경기가 있을 때만 숨김)']],
  ['0.6.125', '2026.12.16', ['드래프트 초기화 되돌리기 줄이 휴대폰 운영진의 드래프트 입장 전 화면과 경기 진행 요약에도 보이게 함 (전에는 드래프트 방 안에서만 보였음)']],
  ['0.6.124', '2026.12.16', ['드래프트 초기화 되돌리기: 「드래프트 다시하기」·「처음부터 다시」·이전 단계로 되돌리기를 하기 전 팀 구성을 자동으로 남겨 두고, 드래프트 화면 위 「초기화 되돌리기」로 한 번에 돌아감 (예전에 지워진 경기는 채팅의 지명 기록으로 다시 만듦)']],
  ['0.6.123','2026.12.14',['다음 경기 카드: 밤 날씨의 달 그림이 D-day 숫자와 겹치던 것 — 달 그림은 빼고 별만 (날씨 칩에 🌙 표시)']],
  ['0.6.122','2026.12.14',['홈 다음 신청: 맨 위 경기가 아직 신청 중이어도 그다음 경기(UPCOMING 카드 · 아래 신청 바의 오픈 카운트다운)가 보이게 (12.16 신청 중 · 12.17 오픈 예정처럼 신청 기간이 겹칠 때 12.17이 안 보이던 문제)','아래 신청 바: 맨 위 경기 → 그다음 경기 순서로, 내가 아직 신청 안 한 첫 경기를 보여 줌']],
  ['0.6.121','2026.12.11',['[운영진] 구장 예약자 · 경기 운영자 · 공당 · 물당 · 주차 당첨 · 주장 이름 옆 ×를 누르면 바로 빠짐','[운영진] 경기 운영자를 신청 마감 전에도 미리 지정할 수 있음']],
  ['0.6.120','2026.12.11',['운영진으로 지정된 회원은 숨김 보기 대신 일반 운영모드로 들어감']],
  ['0.6.119','2026.12.11',['경기 운영자 지정을 취소한 뒤 예약자 · 운영자 창에서 저장하면 운영자가 다시 들어가던 문제 수정']],
  ['0.6.118','2026.12.11',['신청 마감 전이라도 이미 지정된 공당 · 물당 · 경기 운영자를 취소할 수 있음']],
  ['0.6.117','2026.12.09',['앱을 열 때 로딩 화면에 배경 사진이 다시 보임']],
  ['0.6.116','2026.12.09',['경기 탭에 「다가오는 경기 · 월간 일정」 하위 메뉴 추가 · 월간 달력에서 내가 신청한 날 ✓ 표시, 그달 경기·내 신청 횟수 요약']],
  ['0.6.115','2026.12.08',['물당 영수증 등록 창이 다시 뜸 (2026년 경기 정산을 끄면서 함께 숨겨졌던 문제) · 홈 안내 · 경기 카드에서 등록 가능']],
  ['0.6.114','2026.12.08',['크게 보기 스코어 숫자를 2배로 · 팀명도 조금 크게 (가로 화면)']],
  ['0.6.113','2026.12.08',['크게 보기 스코어 카드 높이를 2배로 (가로 화면)']],
  ['0.6.112','2026.12.08',['시간을 플립 시계 모양으로 (숫자 카드 · 바뀔 때 넘어가는 효과)','시간 숫자: 흰색 · 각지고 두꺼운 글꼴','크게 보기 스코어 카드: 점수 · 팀명 세로 가운데 정렬']],
  ['0.6.111','2026.12.08',['크게 보기 배경: 검은 바탕에 은은한 줄무늬 · 점무늬 · 가운데 빛','시간 숫자를 개나리색으로']],
  ['0.6.110','2026.12.08',['점수판 팀 칸 꾸밈: 팀 색 그라데이션 · 가는 사선 줄무늬 · 바깥쪽 점무늬 · 광택 · 엠블럼 워터마크 (경기모드 · 크게 보기)']],
  ['0.6.109','2026.12.08',['가상 테스트를 끝내면 예약된 휘슬 · 알림을 모두 취소 (끝낸 뒤에도 휘슬이 울리던 문제)','크게 보기: 팀 칸을 원래 팀 색 배경으로, 스코어는 바깥쪽 · 팀명은 가운데 쪽','크게 보기: 스코어 칸을 낮추고 시간을 훨씬 크게']],
  ['0.6.108','2026.12.08',['경기모드 점수판 · 크게 보기: 전광판 느낌으로 (검은 판 · 은은하게 빛나는 숫자 · 팀 색 띠)','크게 보기: + 골 · − 버튼 없애고 아래 줄을 스코어 · 팀명 · 일시정지 · 종료 · 팀명 · 스코어 순으로 — 팀 칸을 누르면 득점자 선택','크게 보기: 아래에 팀별 득점자 목록 (✕로 골 취소)','시계: 숫자마다 고정 칸이라 시간이 바뀌어도 숫자 자리와 가운데 : 위치가 그대로']],
  ['0.6.107','2026.12.08',['경기모드 크게 보기: 아래 떠 있는 메뉴 숨김','경기모드 크게 보기에서도 + 골을 누르면 득점자 선택 창이 점수판 위에 뜸 (선수 · 자책골 선택)']],
  ['0.6.106','2026.12.08',['[운영진] 가상 테스트 › 경기모드: 대진 · 경기 시간을 정해도 다시 대진 고르기로 돌아가던 문제 수정 → 경기 시작 · 골 기록 · 크게 보기까지 그대로 해 볼 수 있음']],
  ['0.6.105','2026.12.08',['나이트 피치 · 화이트: 포인트 색을 아쿠아에서 바이올렛으로 (버튼 · 강조 글씨 · 선택 표시 · 하단 메뉴 등) — 크리스마스는 그대로']],
  ['0.6.104','2026.12.08',['나이트 피치: 배경을 한 톤 어둡게 하고 카드마다 얇은 밝은 선 + 그림자로 경계를 또렷하게','화이트: 배경을 조금 진하게, 흰 카드에 선명한 테두리 + 부드러운 그림자','날씨 효과(안개 · 구름)가 카드를 뿌옇게 덮지 않게 은은하게','화이트: 오늘 경기 "전체 팀" 버튼과 경기 결과 점수가 흰 글씨라 안 보이던 것 수정']],
  ['0.6.103','2026.12.08',['MY: 맨 아래 안내(i)를 앱 버전 오른쪽으로 옮겨서 페이지 스크롤이 생기지 않게']],
  ['0.6.102','2026.12.08',['MY: 내 정보의 차량번호 · 연락처 · 생년월일을 한 줄 칸으로 — 누르면 팝업에서 입력','MY: 화면 · 소리를 테마와 소리로 나누고 알림 · 테마 · 소리를 한 줄 칸으로 — 누르면 팝업에서 설정']],
  ['0.6.101','2026.12.08',['MY › 화면 · 소리: 크리스마스 기간에도 나이트 피치 · 화이트 · 크리스마스 테마를 직접 고를 수 있음 (고르기 전에는 크리스마스가 기본)']],
  ['0.6.100','2026.12.08',['팀 구성 카드: 게스트도 주장처럼 이름 칸 오른쪽 끝에 노란 G 띠로 표시, 주장 C · 게스트 G 띠를 가는 대각선으로']],
  ['0.6.99','2026.12.08',['[운영진] 모바일 회원 관리: 표 대신 이름 · 회원 유형 · 상세보기만 보이는 목록으로 — 상세보기를 누르면 생년월일 · 연락처 · 메모 · 로그인 · 출석을 보고 바로 고침','MY › 내 정보: 연락처 · 생년월일을 직접 입력해서 저장 (운영진 회원 관리에 그대로 반영)','차량번호를 저장할 때 운영진이 적어 둔 연락처 · 메모가 지워지던 문제 수정']],
  ['0.6.98','2026.12.08',['드래프트 팀 색 고르기 · 팀 색 바꾸기 팝업 · 팀 공지 팀 색 줄 · 드래프트 입장 주장 카드도 팀 카드와 같은 디자인으로 (그라데이션 + 엠블럼 무늬)']],
  ['0.6.97','2026.12.08',['기록 › 경기 결과: 득점자가 없는 경기도 같은 카드 모양(득점자 칸 포함)으로 표시','PC: 경기 카드를 화면 끝까지 늘리지 않고 알맞은 고정 크기로, 득점자가 많으면 카드 안에서 스크롤']],
  ['0.6.96','2026.12.08',['기록 › 경기 결과: 경기 카드 높이를 화면에 맞춰 고정하고, 득점자가 많으면 득점자 칸만 터치·휠로 스크롤 (전체 페이지 스크롤 없음)']],
  ['0.6.95','2026.12.08',['[운영진] 설정 › 연습·샘플 → "가상 테스트": 연습 경기를 서버에 만들지 않고, 이 기기 화면 안에서만 신청 · 도우미 · 드래프트 · 팀원조정 · 경기모드 화면을 띄워 눌러 봄. 바꾼 내용은 저장되지 않고 다른 사람에게 보이지 않음. 위쪽 노란 줄의 "끝내기"로 종료']],
  ['0.6.94','2026.12.08',['[운영진] 설정 › 운영에서 "서비스 상태(베타테스트 중)"와 "기록실 개인 순위 방식" 항목 삭제 (지금 적용된 상태 그대로 유지: 베타 기능 사용 · 순위는 승점)']],
  ['0.6.93','2026.12.08',['휴대폰 운영 모드 드래프트: 한 화면에 다 담기 어려워 입장 카드만 먼저 보여 주고, "드래프트 입장"을 누르면 상단·하단 메뉴 없이 드래프트 전용 화면으로 전환 (‹ 로 돌아오기)']],
  ['0.6.92','2026.12.08',['휴대폰 드래프트 화면: 화면 세로가 짧을 때 가운데 경기장(카드 뽑기 · 선수 고르기)이 납작하게 눌리던 것 → 팀 칸 빈 공간을 줄여 경기장 높이 확보']],
  ['0.6.91','2026.12.08',['팀 구성 카드: 휴대폰에서 주장 C 띠가 이름을 가리던 것 → 띠를 오른쪽 끝에 작게, 이름은 가운데에 다 보이게']],
  ['0.6.90','2026.12.08',['기록 1~3위 시상대 카드 세로를 줄여 아이폰에서 스크롤 없게']],
  ['0.6.89','2026.12.08',['기록 4탭 위 1~3위: 예전 시상대(육각 카드) 디자인으로 되돌림 · 출석 현황에도 1~3위 (회원 비공개일 때는 ?로)']],
  ['0.6.88','2026.12.08',['운영모드에서도 위 오른쪽 알림 아이콘이 보임 (운영 토글 오른쪽)']],
  ['0.6.87','2026.12.08',['설정 토글(알림 · 휘슬 등): ON/OFF 글자 오른쪽에 스위치, 칸 오른쪽 끝에 맞춤']],
  ['0.6.86','2026.12.08',['권한: 마스터는 마스터 계정만']],
  ['0.6.85','2026.12.08',['권한 정리: 마스터 = 앱의 모든 기능 열람·수정 · 운영진 = 운영모드 추가 · 나머지 회원(특별회원 포함) = 일반 모드만']],
  ['0.6.84','2026.12.08',['운영모드 아래 메뉴(휴대폰 · 태블릿): 아이콘 위, 이름 아래 두 줄로 — 가로로 꽉 차 보이던 것 정리']],
  ['0.6.83','2026.12.08',['운영모드 토글을 위 오른쪽 알림 아이콘 왼쪽으로 (운영모드 중에는 종료 버튼 대신 ON 토글) — MY 화면의 운영모드 칸은 뺌']],
  ['0.6.82','2026.12.08',['MY 운영모드 토글: 운영모드를 켠 상태에서도 보이고(ON), 끄면 회원 화면으로']],
  ['0.6.81','2026.12.08',['팀 구성 카드 · 드래프트 자리 카드 위쪽 팀 색 부분을 홈 내 팀 카드와 같은 디자인으로 (그라데이션 + 엠블럼 무늬)','팀·도우미: 화면에는 1~6 카드마다 정한 결과만 같은 크기로 보이고, 카드를 누르면 팝업에서 세부 설정 (팀 구성 → 3팀 풀리그처럼 결과만)','드래프트 자리 카드(BLACK 등 어두운 팀): 팀 이름 칸 흰 선과 카드 테두리가 겹치던 것 정리 → 둥근 테두리 하나만']],
  ['0.6.80','2026.12.08',['MY: 운영모드를 쓸 수 있는 계정은 알림 왼쪽에 운영모드 토글 (운영모드 · 알림 · 화면/소리 한 줄) — 내 정보 옆 운영모드 버튼은 토글로 대신','다음 경기 카드: 신청 단계(오픈 → 마감 → 팀 발표)를 장소 · 정원 오른쪽에 (PC)','PC: 위 타이틀 · 앱 설치 · 알림을 본문 카드와 같은 가로 폭으로','오늘 경기 카드 전체 팀 버튼을 배경과 구분되게 (밝은 테두리)','MY: 알림 · 화면/소리 칸 높이 맞춤','경기 결과 스코어보드: 날짜 · 시간 빼고, 두 팀 점수 모두 흰색','게스트: 이름 뒤 (게) 대신 이름 오른쪽에 노란 G 아이콘 (팀 구성 · 명단 등 모든 화면)','팀 구성 카드: 이름은 모두 가운데 · 주장은 이름 칸 오른쪽에 팀 색 대각선 띠로 C 표시']],
  ['0.6.79','2026.12.08',['신청 당일 · 신청 기간: 아래 메뉴 바로 위에 신청 바가 떠 있음 — 오픈 전엔 남은 시간, 오픈 후엔 신청하기 버튼 (내가 신청하면 사라짐)','다음 경기 카드의 “신청 오픈까지” 칸 삭제, 신청 칸은 떠 있는 신청 바로 대신','아이폰 첫 화면 스크롤 없이 (오늘 · 다음 경기 카드 + 신청 바)','순위 카드: 순위 배지 오른쪽에 팀 · 이름 (경기 결과 스크롤 없이)','MY: 알림 · 화면/소리를 한 줄에, 최근 5경기 카드를 누르면 내 경기별 기록 전체 팝업 (아래 표 삭제)','아이폰 프로 · 아이폰 15 크기에서 모든 회원 화면 세로 스크롤 없음','날씨를 상자 없이 오른쪽 정렬 (오늘 · 다음 경기 카드 오른쪽 끝 맞춤)','D-day를 날짜 오른쪽으로']],
  ['0.6.78','2026.12.08',['오늘 경기 카드: 팀원 이름표를 알맞은 크기로 오른쪽 정렬 (6명 이하 3명씩, 7~8명 4명씩 2줄)','전체 팀 · 경기 현황 버튼을 작게 줄여 구장 줄 오른쪽에 (날씨와 겹치지 않게)']],
  ['0.6.77','2026.12.08',['오늘 경기 카드 다시 배치: 위 시간 · 킥오프까지 · 장소, 오른쪽에 전체 팀 · 경기 현황 정사각 버튼 나란히, 아래 내 팀(왼쪽 팀 이름 · 오른쪽 팀원 3칸씩)']],
  ['0.6.76','2026.12.08',['오늘 경기 카드: 왼쪽 시간 · 장소, 오른쪽 내 팀(이름 작게) · 그 아래 전체 팀 / 경기 현황 버튼 — 카드 높이 줄임','홈에서 지난 경기 카드 삭제 (오늘 · 다음 경기까지만)','기록 4화면을 아이폰 한 화면 안에: 카드 높이 줄이고, 나의 기록의 경기별 기록은 가로 한 줄로 밀어서 보기','앱처럼: 글자 선택 · 화면 확대/축소 막음 (입력칸은 그대로)']],
  ['0.6.75','2026.12.08',['기록 4화면 구성 통일: 맨 위 1 · 2 · 3위 카드 → 나의 기록 → 전체 순위 보기 버튼(누르면 팝업)','출석 현황 · 개인 승점 · 득점 순위도 1~3위를 금 · 은 · 동 색 카드로','PC 회원 화면(홈 · 기록 · MY · 경기 현황)을 모두 모바일처럼 세로 한 줄로 (폭 760px 가운데) — 운영모드만 PC 넓은 화면 그대로','경기 결과 PC: 오른쪽 경기 카드(득점자)가 잘리던 문제 해결']],
  ['0.6.74','2026.12.08',['경기 결과: 맨 위 우승 카드 삭제 (팀 순위부터 바로 보임)','팀 순위 1 · 2 · 3위를 우승 카드처럼 팀 색 카드로 (순위 · 팀 이름 · 승점 · 전적)']],
  ['0.6.73','2026.12.08',['경기 결과: 팀 순위를 1 · 2 · 3위 가로 한 줄로, 승점은 팀 이름 아래에','개인 득점 · 팀 구성은 버튼으로 바꾸고 누르면 팝업으로 보기']],
  ['0.6.72','2026.12.08',['다음 경기 카드: 신청 일정은 좁게 왼쪽, 신청 버튼(오픈 전엔 남은 시간)은 오른쪽에','내 팀 칸을 더 촘촘하게 줄임','비 · 이슬비 · 눈 효과가 무작위로 떨어지도록']],
  ['0.6.71','2026.12.08',['크리스마스 테마: 맨 위 장식 띠가 앱 설치 · 알림 버튼 아래쪽과 겹치던 것 수정']],
  ['0.6.70','2026.12.08',['홈: 내 시즌 기록 카드 삭제','오늘 경기의 내 팀 칸 여백 축소 (내용 높이만큼만)']],
  ['0.6.69','2026.12.08',['홈을 경기 하나 = 카드 하나로 정리: 오늘 경기 카드 안에 시간 · 킥오프까지 남은 시간 · 구장 · 내 팀 · 버튼을 한 번에','내 팀: 팀 색 이름을 크게, 그 아래에 팀원 이름','다음 경기 카드: 날짜 · 구장 · 정원 먼저, 그 아래 신청 일정(오픈 → 마감 → 팀 발표)과 남은 시간 또는 신청 버튼','다가오는 경기 목록 대신 지난 경기 카드(팀 순위 · 내 팀 결과 · 득점왕, 누르면 경기 결과)']],
  ['0.6.68','2026.12.08',['PC 홈: 다음 신청 카드 아래 빈 공간에 그 경기 정보(날짜 · 구장 · 회차 · 정원 · 신청 오픈까지 남은 시간)와 신청 일정(오픈 → 마감 → 경기) 표시','하단 메뉴(경기 · 기록 · MY): 아이콘을 함께 보여주고, 지금 메뉴는 테마 강조색으로 채워 또렷하게']],
  ['0.6.67','2026.12.07',['크리스마스 테마 바탕을 초록 대신 짙은 밤 네이비로 (빨강 · 금색 포인트 · 크리스마스 띠 · 눈은 그대로)']],
  ['0.6.66','2026.12.07',['[운영진] 경기 진행 단계 띠: 모든 단계 이름을 항상 표시, 지금 단계만 굵게 강조하고 나머지는 흐리게 · 단계 사이 연결선 (끝난 구간은 포인트 색)']],
  ['0.6.65','2026.12.07',['홈 다음 경기 카드 날씨: 예전 앱처럼 카드 안에서 움직이는 날씨(구름 · 비 · 눈 · 뇌우 · 안개, 밤에는 별 · 달)와 날씨 칩(날씨 · 기온 · 강수확률)으로 되돌림']],
  ['0.6.64','2026.12.07',['크리스마스 테마는 12.25까지만: 12.26 0시부터 테마 선택은 나이트 피치 · 화이트만, 크리스마스를 쓰던 기기는 나이트 피치로 (기존 주소 · v2 모두)']],
  ['0.6.63','2026.12.07',['오류 수정: 홈에서 “처리 중 오류: Can\'t find variable: ytParse” — 0.6.60 정리 때 잘못 지운 경기 영상 제목 해석 함수 복구']],
  ['0.6.62','2026.12.07',['기존 앱 주소(/system/)도 v2로 업데이트: 12.25까지는 크리스마스 테마만, 12.26부터 나이트 피치 · 화이트도 선택 가능','예전 앱(0.5.31)은 /system/v1.html 에 보관']],
  ['0.6.61','2026.12.07',['테마 정리: 나이트 피치 · 화이트 · 크리스마스 3가지 (모두 같은 레이아웃) — 설정 → 내 정보 → 화면·소리에서 선택','화이트: 밝은 바탕 · 흰 카드 · 아쿠아 포인트','크리스마스: 숲색 바탕 · 빨강/금색 포인트 · 위쪽 크리스마스 띠 · 눈 내리는 효과','예전 라이트 글래스 · 크리스마스 테마 삭제 (쓰던 기기는 나이트 피치로)']],
  ['0.6.60','2026.12.07',['전체 점검: 쓰지 않는 함수 14개 정리, 변경 기록 문구 간결체로 통일, 맞춤법(셋팅→세팅)','PC 드래프트·팀 조정: 채팅 입력줄을 다음 단계 바와 한 줄로, 드래프트 판은 화면 높이에 맞춰 축소, 드래프트 다시하기를 버튼 줄로 옮김','운영 할 일: 지금 할 일 · 다가오는 경기(단계·신청 인원) 2단 구성','설정 운영·연습 탭 두 단 균형 배치, 알림·일정 상세·팀 공지 화면도 PC에서 페이지 스크롤 없이','경기 진행 출석 체크 팀 이름을 색 점 + 흰 글씨로 (어두운 팀 색 대비 개선)','숨김 라벨 때문에 생기던 불필요한 페이지 스크롤 제거']],
  ['0.6.59','2026.12.07',['모서리 더 각지게: 큰 박스 16→10px · 버튼·입력 12→8px · 배지 8→6px · 아래 메뉴 18→12px']],
  ['0.6.58','2026.12.07',['[마스터] 공당·물당 처리 기록: 뽑기 · 다시 뽑기 · 직접 추가/제외 · 물품 재배정 · 추천 채우기를 누가 언제 했는지 남기고, 경기 진행 화면 공당·물당 카드의 “🔒 처리 기록”에서 확인 (마스터 계정만 보임)']],
  ['0.6.57','2026.12.07',['운영진 출석 관리 PC: 왼쪽 단에 관리 · 시즌 요약 · 경기별 출석 인원 (오른쪽 치우침 해소)','표가 화면에 다 들어가면 표 안 스크롤을 만들지 않음 (탈퇴·제명 표 등)','표 관리 칸 줄 어긋남 수정']],
  ['0.6.56','2026.12.07',['순위 화면 PC: 두 단 높이를 왼쪽 내용 끝에 맞추고 오른쪽 순위 목록은 그 안에서 스크롤']],
  ['0.6.55','2026.12.07',['순위 화면 내 기록 카드: 빈 공간 대신 경기별 기록 목록 표시 (PC는 카드 안에서 스크롤)']],
  ['0.6.54','2026.12.07',['PC 2단 아래 끝 맞춤: 경기 결과는 왼쪽 팀 구성 끝에 오른쪽 득점 목록 끝을 맞춤 · 순위 화면은 왼쪽 내 기록 카드를 오른쪽 목록 끝까지']],
  ['0.6.53','2026.12.07',['PC 2단: 화면에 자리가 있으면 내용보다 5% 여유 있게 영역을 잡아 왼쪽 단 스크롤 없앰 · 아래 여백을 메뉴 높이에 맞춤']],
  ['0.6.52','2026.12.07',['경기 결과 PC: 팀 구성 카드는 내용 높이만큼 · 오른쪽 득점 목록을 왼쪽 단 높이에 맞춰 줄이고 스크롤']],
  ['0.6.51','2026.12.07',['켜기·끄기 스위치를 둥근 사각형으로 (바탕 8px · 손잡이 6px)']],
  ['0.6.50','2026.12.07',['모서리 곡률 통일: 카드·패널 16px · 버튼·입력·칸 12px · 작은 배지 8px · 엠블럼·아이콘은 원형']],
  ['0.6.49','2026.12.07',['상단 로고·버튼을 본문 좌우 끝과 같은 선에 정렬 (PC·태블릿·모바일)','카드 안 표 첫 칸·끝 칸 안쪽 여백 14px','홈 PC 폭을 다른 화면과 통일','경기별 결과를 스코어보드 형식으로: 팀 이름 · 팀 엠블럼 · 점수 · 경기종료 / 아래 칸 나눠 득점자','팀 색 점 대신 팀 색 원 + 클럽 엠블럼','경기 결과 PC: 왼쪽 우승·팀 순위·팀 구성 · 오른쪽 경기별 결과·득점']],
  ['0.6.48','2026.12.07',['화면 점검 수정: 아래 고정 바(다음 단계·채팅) 자리 여백이 이중으로 잡혀 생기던 빈 공간 제거 (PC·모바일)','모바일 홈 경기 카드 안쪽 여백 통일','팀·도우미 공당·물당 카드의 빈 안내문 자리 제거','운영 할 일 하나일 때 카드 전체 폭','PC 경기 진행 화면: 신청 명단 표·팀·도우미 카드가 화면 높이에 맞게 표시']],
  ['0.6.47','2026.12.07',['경기 결과 PC: 팀 순위 박스와 경기별 결과 박스를 같은 높이로']],
  ['0.6.46','2026.12.07',['경기 결과 PC: 남는 높이를 팀 순위 1~3위 줄이 나눠 가짐 (글씨 크게) · 경기별 결과 칸은 내용만큼']],
  ['0.6.45','2026.12.07',['PC: 전체 화면 스크롤 없이 한 화면에 — 2단은 두 열 높이 같게, 긴 목록(득점자 · 순위 · 시즌 기록 표 등)만 그 안에서 스크롤','MY · 운영 설정 PC 2단 (왼쪽 내 정보·시즌 기록 · 오른쪽 알림·화면·버전)','낮은 PC 화면: 홈 카드·달력 칸 높이 자동 축소','기록 시트 원본 링크는 운영모드에서만','유튜브 버튼 재생 아이콘 가운데 정렬']],
  ['0.6.44','2026.12.07',['상단 오른쪽 알림 버튼 왼쪽에 앱 버전 표시']],
  ['0.6.43','2026.12.07',['PC 화면 정리: 상단 여백 62 → 16px, 홈·할 일 폭을 다른 화면과 통일','기록(출석 · 개인 승점 · 승률 · 득점) PC 2단: 왼쪽 시상대·내 기록(고정) · 오른쪽 순위 목록','경기 결과 PC 2단: 왼쪽 우승·팀 순위·경기별 결과 · 오른쪽 득점·팀 구성','MY · 운영 설정 PC 2단 배치','일정 메뉴: 달력/목록 탭과 오른쪽 버튼 겹침 해결','운영 할 일 PC: 지금 할 일 카드 왼쪽 · 나머지 목록 오른쪽']],
  ['0.6.42','2026.12.07',['신청 카드 높이 축소: 카드 안 이중 테두리 제거, 고정 높이 해제, PC는 오픈 시각과 버튼 가로 배치','PC 홈: 내 팀 카드 늘리지 않음 · 2줄 높이 274 → 124','신청 오픈 전 버튼은 시각만 (13:00 Open · 정원 18명)']],
  ['0.6.41','2026.12.07',['PC 홈: 왼쪽 = 다음 경기(경기 카드 · 내 팀 · 경기 현황), 오른쪽 = 지난 경기·시즌 기록 · 다음 신청']],
  ['0.6.40','2026.12.07',['PC 홈: 2줄 배치 — 1줄 다음 경기(경기 카드 · 내 팀/신청 상태), 2줄 지난 기록 · 다음 신청, 같은 줄 높이 같게','내 미션에서 주차 제외 (공 당번 · 물 당번만)']],
  ['0.6.39','2026.12.07',['신청 오픈 전 카드: 정원을 버튼 안에 넣고 아래 안내 줄 삭제','PC 홈: 왼쪽·오른쪽 열 아래 끝 높이 맞춤']],
  ['0.6.38','2026.12.07',['시각 안내를 짧게: ○○에 열림 → ○○ Open, 신청이 마감됨 → 신청 마감']],
  ['0.6.37','2026.12.07',['화면 문구를 간결한 종결로 통일 (~해요 → ~함 · ~됨 · ~기) · 확인 질문(~할까요?)은 유지']],
  ['0.6.36','2026.12.07',['홈 경기 당일: 내 경기 순서 카드 제거 (경기 현황에서 확인)']],
  ['0.6.35','2026.12.07',['유니폼 이름: 모두 같은 글씨 크기 · 유니폼 안에만 표시 (긴 이름은 가로로만 좁힘)','게스트: 이름의 (게) 대신 왼쪽 어깨 G 견장 · 선택 취소 ✕는 오른쪽 어깨 동그라미','운영 단계 막대: 완료 체크를 아이콘으로 바꾸고 글씨 대비 높임','나이트 피치: 공통 화면에 남아 있던 라임·초록 포인트를 아쿠아로 통일 · 일정 달력 칸 글씨 대비 개선']],
  ['0.6.34','2026.12.07',['흐름 재정립 반영 — 회원: 신청 → 확정 → 경기 당일 → 결과, 운영진: 준비 → 모집 → 팀 → 경기·정산','회원 홈: 신청 후 마감 후 취소 안내 · 경기 당일 킥오프 카운트다운 · 내 미션(당번·주차) · 내 경기 순서 · 경기 후 3일간 내 결과 카드(팀 순위 · 승점 · 내 골 · 시즌 순위 변화 · 오늘의 득점왕)','신청 마감 결과 알림 자동 발송 (선발 · 대기, 한 번만)','운영 할 일: 4단계 막대 + 지금 할 일 카드','경기 추가: 같은 요일 매주 반복 4 · 8 · 12주 선택','팀·도우미 단계: 추천으로 채우기 (운영자 · 주장 · 자원한 당번, 빈자리만)','운영비 정산 4단계 → 2단계 (지출 확인 / 금액 확정 · 입금)']],
  ['0.6.33','2026.12.07',['PC 홈 배치: 왼쪽 열 경기 카드 · 내 시즌 카드 · 다가오는 경기, 오른쪽 열 내 팀 · 신청 — 빈 공간 제거']],
  ['0.6.32','2026.12.07',['이전에 저장된 테마(라이트 글래스 · 크리스마스)를 나이트 피치로 한 번 전환 — 이후 설정에서 다시 선택 가능']],
  ['0.6.31','2026.12.07',['나이트 피치 테마 적용 (기본): 네이비 바탕 · 톤다운 아쿠아 #2E8F8D 포인트 · 테두리 없는 평평한 면','홈: 내 시즌 카드 (금색 카드 · 승점 순위 · 누르면 개인 승점)','개인 승점 · 득점 순위: 1~3위 시상대 카드','설정 테마: 나이트 피치 / 라이트 글래스 / 크리스마스']],
  ['0.6.30','2026.12.07',['경기모드 전체화면 재점검: 시계 숫자와 위쪽 버튼 겹침, 팀 이름 잘림(Y.. · BL...), 세로 화면 제목 잘림, 점수와 팀 이름 겹침 수정','알림은 켜기 · 끄기만: 예전에 항목별로 꺼 둔 알림도 켜진 상태면 모두 받음']],
  ['0.6.29','2026.12.03',['드래프트 참관자 기능 삭제 (지정 메뉴 · 참관 입장 모두)','운영 메뉴: 신청 안내 글 삭제, 알림 보내기 → 알림, 경기별 입출금 → 정산','설명 문구 정리: 사다리 안내 · 선수 맞바꾸기 안내 · 골 입력 안내 · 신청 현황 순서 안내 등 삭제']],
  ['0.6.28','2026.12.03',['운영모드 아래 플로팅 메뉴를 한 줄로: 할 일 · 일정 · 경기 · 운영 · 회원 · 설정 (하위 메뉴 줄 없앰)']],
  ['0.6.27','2026.12.03',['운영모드 정리: 경기 진행 화면의 지금 할 일 안내 카드, 할 일 화면의 일정 · 경기 진행 · 운영 바로가기 목록을 없앰 (아래 플로팅 하위 메뉴로 이동)']],
  ['0.6.26','2026.12.03',['PC 화면: 휴대폰 화면 틀을 없애고 넓은 화면 그대로 활용 (홈 · 운영 할 일은 왼쪽/오른쪽 두 칸)','PC에서도 위쪽 전구 줄 없이, 메뉴는 앱처럼 아래 플로팅 바로']],
  ['0.6.25','2026.12.03',['접속 오류 수정: 0.6.23에서 바꾼 앱 불러오기 방식이 아이폰 · 맥 사파리에서 멈출 수 있어 원래 방식으로 되돌림']],
  ['0.6.24','2026.12.03',['운영모드: 할 일 · 일정 · 경기 진행 · 운영 화면에서는 아래 플로팅 메뉴 위에 일정 · 경기 진행 · 운영 하위 메뉴가 함께 보임']],
  ['0.6.23','2026.12.03',['PC로 접속하면 휴대폰 앱과 똑같은 화면을 가운데에 띄움: 위쪽 전구 줄 · 위쪽 메뉴 없이 하단 메뉴로']],
  ['0.6.22','2026.12.03',['모서리 곡률 마무리: 작은 배지 · 상태 라벨 · 칩 · 단계 버튼까지 전부 6으로 (토글 스위치 · 색 점만 원형)','배경을 한 단계 더 어둡게','홈 내 팀 카드: 팀 이름 오른쪽에 팀원, 인원 수 표시 없앰, 칩을 작게 해서 카드 높이 줄임']],
  ['0.6.21','2026.12.03',['홈 주차 · 공 당번 · 물 당번 · 캘린더 타일: 신청 · 신청함 같은 글자를 빼고 아이콘 + 이름만. 신청하면 금색 박스 + 체크 표시']],
  ['0.6.20','2026.12.03',['홈 내 팀 카드: 공 당번 · 물 당번 · 주차를 글자 대신 아이콘(공 · 물병 · P)으로, 팀원 모두에게 표시']],
  ['0.6.19','2026.12.03',['홈 내 팀 카드: 주장은 글자 대신 C 배지, (나) 표시는 빼고 내 이름은 흰 칩으로만 구분']],
  ['0.6.18','2026.12.03',['신청 후 홈 정리: 신청자 수 · 신청 취소 버튼을 선발 카드 오른쪽에, 주차 · 공 당번 · 물 당번 · 캘린더는 가로 한 줄 타일로 (스크롤 없이 한 화면)']],
  ['0.6.17','2026.12.03',['크리스마스 테마 톤다운: 배경 초록 · 빨강 버튼 · 금색 글자 채도를 한 단계 낮추고 보케 조명도 은은하게']],
  ['0.6.16','2026.12.03',['전체 화면 점검: 카드 · 버튼 · 입력칸 모서리 곡률을 6으로 통일 (둥근 배지 · 토글만 예외)','경기 진행 단계 표시줄: 6단계가 한 줄에 다 들어감 (지금 단계만 이름 표시)','경기모드 위쪽: 카드 여백 추가, 경기 선택칸이 잘리지 않게 한 줄 전체로','달력 알림 아이콘이 날짜 숫자와 겹치지 않게, 팀 구성 카드 설명 두 줄 정리','회원 화면 시트가 아래 메뉴까지 덮고, 자동 알림 시간 입력칸 · 채팅 입력칸 글자가 잘리지 않게']],
  ['0.6.15','2026.12.03',['경기 진행 중에도 아래 할 일 · 회원 · 설정 메뉴가 다시 보임. 다음 단계 버튼 · 채팅 패널은 메뉴 바로 위에 한 덩어리로 붙음']],
  ['0.6.14','2026.12.03',['경기 진행 화면 간결하게: 진행 중에는 아래 메뉴를 숨기고(위 종료로 나가기) 다음 단계 버튼 · 채팅을 한 패널로 합침','위 단계 표시줄을 낮고 촘촘하게 줄임']],
  ['0.6.13','2026.12.03',['운영 경기 진행 화면 정리: 단계 표시줄이 화면 맨 위에 고정되고 불투명해져 내용과 겹치지 않음','아래 버튼 줄 · 채팅 입력줄도 불투명 배경으로, 하단 메뉴 위에 차례로 쌓임']],
  ['0.6.12','2026.12.03',['운영비 정산은 2027년 경기부터: 2026년 경기는 할 일 · 경기 진행 단계에서 정산을 빼고, 물당 구입 금액 등록 안내도 숨김']],
  ['0.6.11','2026.12.03',['기록 경기별 결과: 위에 1~9 경기 버튼, 누른 경기만 크게 보임 (버튼 아래 색 줄 = 이긴 팀)']],
  ['0.6.10','2026.12.03',['크리스마스 테마 채도 올리기: 더 진한 전나무 초록 배경, 선명한 빨강 버튼 · 금색 글자, 보케 조명 밝게']],
  ['0.6.9','2026.12.03',['기록: 표 대신 간결한 카드 목록(순위 배지 · 큰 숫자 · 나의 기록 카드), 곡률 6 통일','경기 결과: 날짜 이동 한 줄, 우승 팀 카드, 경기별 결과 한 줄씩','상단 오른쪽은 알림 버튼(안 읽은 수 표시), MY 내 정보 제목 오른쪽에 운영모드 버튼','알림 · 휘슬은 ON/OFF 토글 하나로','아래 메뉴에 가려지던 고정 바·화면 끝 위치 맞춤, 경기모드 크게 보기에서 메뉴가 가리던 문제 수정']],
  ['0.6.8','2026.12.03',['시안 원본 값 그대로: 글꼴(Noto Sans KR · Barlow Condensed), 유리판, 카드 크기·간격, 아래 메뉴','신청 후: 신청자 · 캘린더 추가 · 신청 취소를 시안처럼 세로 목록으로','날씨: 경기 카드 오른쪽에 큰 아이콘, 설명은 아래 작게 · 비/눈은 화면 배경에','운영 할 일: 시안 카드 · 단계 막대','크리스마스: 시안 숲 배경, 전구 줄 빼기']],
  ['0.6.7','2026.12.03',['시안 그대로: 홈 경기 카드(큰 날짜 · 장소 아래 줄 · 날씨), 신청 링 · 선발 카드 크기, 지난 경기 · 당번 칸 빼기','드래프트 방: 가로 축구장 + 팀 카드 + 맨 아래 채팅','운영 할 일: 큰 제목, 바로가기는 아래로','상단 바 글꼴, 알림 종은 안 읽은 알림 있을 때만']],
  ['0.6.6','2026.12.03',['E안 상단 바: WD FUTSAL + 내 이니셜(MY), 운영모드는 MY에서 · 운영 중엔 종료','하단 메뉴 경기 · 기록 · MY (일정은 홈 다가오는 경기의 전체 일정)','드래프트 방: 상단 바(‹ 드래프트 · 회차 · 운영진 상태)만, 하단 메뉴 없이']],
  ['0.6.5','2026.12.03',['전체 화면 E안 스타일: 섹션 제목 라벨 · 상단 하위 메뉴 유리 세그먼트','기록실 경기별 결과 2칸 배치','일정 달력 아쿠아 선택 · 신청 현황 순위 배지 대비 · 내 정보 프로필 한 줄']],
  ['0.6.4','2026.12.03',['운영모드 하단 메뉴 3칸 (할 일 · 회원 · 설정), 일정 · 경기 진행 · 운영은 할 일 화면 위 바로가기로']],
  ['0.6.3','2026.12.03',['세로 압축: 홈 경기 카드에 장소를 날짜 옆으로, 신청자·캘린더·신청 취소를 한 줄로, 주차·공당·물당 낮게','운영 할 일 · 기록실 · 내 정보 여백 줄이기, 테마·휘슬 한 칸으로','팝업 창 불투명하게 (뒤 글씨와 겹치지 않게)']],
  ['0.6.2','2026.12.03',['운영모드 할 일 (E안): 경기마다 지금 단계와 진행 막대, 다음 달 일정 없으면 알림','크리스마스 눈: 가까운 눈은 유리판 앞(선명), 먼 눈은 유리판 뒤(흐리게)','유리판 테두리 반사광 · 기울기에 따라 움직이는 빛줄기']],
  ['0.6.1','2026.12.03',['회원 홈을 E안 레이아웃으로: 경기 카드 · 신청 링 · 선발 카드 · 내 팀 카드 · 다가오는 경기','하단 메뉴 유리 막대','드래프트 잔디 밝게']],
  ['0.6.0','2026.12.03',['v2: 기능별 파일 분리 + Vite 빌드, /v2/ 주소에서 기존 앱과 같은 데이터로 동작','E안 라이트 글래스 디자인 (화이트 + 아쿠아 스플래시, 6px 모서리, 자이로 배경)','크리스마스 테마 (다크 파인 글래스, 눈 효과) · 설정에서 누구나 테마 선택']],
  ['0.5.25','2026.12.02',['드래프트 중 "서버 응답이 늦음/연결이 불안정함"로 선수 선택이 안 되던 문제: 폰이 잠들었다 깨거나 오래 켜 둔 화면에서 서버 연결이 멈춰 있던 경우. 저장이 늦으면 자동으로 서버에 다시 연결해서 한 번 더 시도하고, 앱으로 돌아올 때(30초 이상 지난 뒤)와 인터넷이 다시 연결될 때도 자동으로 다시 연결함 (새로고침하지 않아도 됨)','같은 폰에서 앱을 두 개 이상 열어 둬도 저장이 막히지 않음']],
  ['0.5.24','2026.12.02',['마스터 계정에 드래프트 진행 알림: 2명 뽑힐 때마다 순위 · 팀 · 이름, 드래프트 확정 뒤 팀별 결과','모바일 드래프트 화면의 축구장도 PC처럼 가로로 보임','드래프트 화면에서 채팅창이 맨 아래에 붙지 않고 위로 떠 있던 문제를 고침']],
  ['0.5.23','2026.12.02',['드래프트가 시작되면(사다리로 순번이 정해지면) 마스터에게 알림이 감 (경기마다 한 번)']],
  ['0.5.22','2026.12.02',['드래프트 화면(모바일 · PC · 운영모드)에서도 크리스마스 언덕 · 나무가 배경으로 보임 · 아래 채팅창에 가리지 않게 채팅창 바로 위에 깔림']],
  ['0.5.21','2026.12.02',['크리스마스 언덕 · 나무를 다시 배경으로 돌림: 모든 화면(운영모드 포함)에서 카드와 버튼 뒤에 깔리고, 맨 아래까지 내리면 보임']],
  ['0.5.20','2026.12.02',['크리스마스 테마의 눈 덮인 언덕 · 나무가 운영모드를 포함한 모든 화면 아래쪽에 낮게 깔림 (눌러도 아래 버튼이 그대로 눌리고, 맨 아래 내용은 여백을 둬서 가려지지 않음)']],
  ['0.5.19','2026.12.02',['드래프트 화면의 축구장을 반쪽 그림 대신 전체 축구장으로 바꿈: 양쪽 페널티 박스 · 골 에어리어 · 골대 · 센터 서클 · 코너까지, 실제 축구장 비율(105:68)로 PC는 가로, 모바일은 세로로 보임','크리스마스 테마의 눈 덮인 언덕과 나무가 PC 홈 화면에서도 보임']],
  ['0.5.18','2026.12.02',['크리스마스 눈이 더 자연스럽게 내림: 가까운 눈은 크고 빠르고 살짝 흐리게, 먼 눈은 작고 느리게(원근감), 눈송이마다 흔들림이 달라서 반복 무늬가 보이지 않음 · 가끔 바람 방향이 바뀜']],
  ['0.5.17','2026.12.02',['모바일 드래프트 탭(드래프트가 끝난 뒤 팀 카드 화면)도 팀원을 뽑은 순서대로 보임']],
  ['0.5.16','2026.12.02',['드래프트 화면의 팀원은 뽑은 순서대로 보임. 팀 현황 · 경기 진행 등 다른 화면은 주장 다음 가나다순']],
  ['0.5.15','2026.12.02',['용산 순위 계산에서 직전 용산 경기가 아직 진행 전이어도 인원이 확정(신청 마감·확정)됐으면 그 명단을 기준으로 함 (예: 12/8 순위는 12/3 확정 명단 기준)']],
  ['0.5.14','2026.11.30',['시즌은 매년 1월 1일에 새로 시작함. 기록실 출석 현황 · 개인 승점(승률) · 득점 순위를 전체/올해/최근 3개월 대신 시즌(연도) 드롭다운으로 골라 봄 (기본은 올해 시즌)','내 정보의 시즌 기록(출석률 · 골 · 팀 우승 · 승점)도 올해 시즌 기준']],
  ['0.5.13','2026.11.30',['기록실의 출석 현황 · 개인 승점(승률) · 득점 순위에서 게스트를 뺌']],
  ['0.5.12','2026.11.30',['개인 승점 · 승률 · 득점 순위는 앱 사용을 시작한 9월 22일 이후 경기만 셈','경기 수는 내가 참가한 경기 수 (개인 승점과 득점 순위가 같음) · 득점 순위는 경기당 골, 승점은 경기당 평균 승점']],
  ['0.5.11','2026.11.30',['개인 승점 · 승률 · 득점 순위의 경기 수를 앱으로 경기를 진행해 기록한 경기만 셈. 엑셀·시트로 결과를 올린 예전 경기는 득점자가 있어도 빠짐']],
  ['0.5.10','2026.11.30',['개인 승점 · 승률 · 득점 순위 모두 득점자 기록이 있는 경기일만 셈 (득점자 없이 결과만 올린 예전 경기는 빠짐)','개인 승점도 경기일 대신 경기 수(내 팀이 뛴 게임 수)로 보임: 3점/1점/0점/경기 수 · 득점 순위의 경기 수와 같음']],
  ['0.5.9','2026.11.30',['득점 순위의 경기 수를 골 기록이 처음 있는 날부터 셈 (그 전 경기는 골 기록이 없어서 뺌)']],
  ['0.5.8','2026.11.30',['득점 순위를 경기일 대신 경기 수(내 팀이 뛴 게임 수) 기준으로 바꿈: 골 · 경기 수 · 경기당 골, 골이 같으면 경기당 골이 높은 사람이 앞']],
  ['0.5.7','2026.11.30',['득점 순위에서 도움을 뺌 (도움은 기록하지 않음). 골이 같으면 경기일당 골이 높은 사람이 앞']],
  ['0.5.6','2026.11.30',['기록실에 득점 순위를 추가함: 골(자책골 제외) · 도움 · 경기일 · 경기일당 골, 전체 · 올해 · 최근 3개월로 볼 수 있고 이름을 누르면 날짜별 골이 보임 · 골이 같으면 도움이 많은 사람이 앞']],
  ['0.5.5','2026.11.30',['개인 승점 순위표의 1위/2위/경기일 칸을 3점/1점/0점/경기일로 바꿈 (받은 승점별 경기일 수)']],
  ['0.5.4','2026.11.30',['[운영진] 설정 › 운영에서 기록실 개인 순위 방식을 승점 · 승률 중에서 고를 수 있음 (기본 승점). 고른 방식이 기록실 탭과 내 정보 시즌 기록에 모든 회원에게 같이 적용됨']],
  ['0.5.3','2026.11.30',['개인 승률을 개인 승점으로 바꿈: 경기일마다 팀 순위로 1위 3점 · 2위 1점 · 3위 0점 (2팀으로 한 날은 1위 3점 · 2위 0점), 공동 순위는 같은 점수','승점 합계로 순위를 매기고, 같으면 1위 횟수 → 경기일당 평균 승점 순 · 이름을 누르면 날짜별 순위와 받은 승점이 보임','내 정보 시즌 기록의 승률도 승점으로 바꿈']],
  ['0.5.2','2026.11.30',['기록실에 개인 승률을 추가함: 경기를 끝까지 마친 날 우리 팀이 그날 1위(공동 1위 포함)면 1승, 승률 = 1위 한 경기 ÷ 참가한 경기 수','전체 · 올해 · 최근 3개월로 볼 수 있고, 이름을 누르면 날짜별 팀 순위가 보임 · 3경기일 미만은 순위에서 빼고 아래에 따로 보임','내 정보 시즌 기록에 승률을 추가하고, 팀 우승 횟수가 0으로만 나오던 문제를 고침']],
  ['0.5.1','2026.11.29',['12월 1일부터 25일까지 크리스마스 테마가 자동으로 켜짐: 한밤 남색 배경에 눈이 내리고, 상단 전구 줄 · 눈 쌓인 경기 카드 · 아래쪽 눈 덮인 전나무 언덕, 버튼은 크리스마스 레드 · D-day는 초록과 금색 별','12월 26일이 되면 원래 테마로 돌아감']],
  ['0.5.0','2026.11.29',['경기 운영자는 이제 자동으로 신청되지 않음. 신청을 다 받은 뒤(마감 후) 운영진이 참가자 중에서 지정함','0순위는 직접 신청한 구장 예약자뿐 (경기 운영자 0순위 없음)','[운영진] 경기 추가 화면에서 경기 운영자 칸을 뺌. 팀·도우미 지정 단계에서 참가자 이름을 눌러 고름 · 신청 마감 전에는 운영자를 정할 수 없음','이미 신청이 열린 경기(12월 3일 등)는 예전 규칙 그대로']],
  ['0.4.99','2026.11.19',['경기 결과의 경기별 득점자 옆에 득점 시간이 나옴 (예: 홍길동 4\u2019, 11\u2019 · 경기 시작부터 몇 분째에 넣었는지)']],
  ['0.4.98','2026.11.18',['[운영진] 운영모드 경기 진행 단계의 “경기 시간 설정 · 관리”를 “경기 설정 · 관리”로 바꿈: 바꾸기를 누르면 경기모드와 같은 설정 창에서 경기 수·전반·하프타임·후반을 정함']],
  ['0.4.97','2026.11.18',['[경기모드] 첫 경기 시작 전 경기 화면 맨 위에 “오늘 경기 설정”이 나옴: 경기 수 · 전반/후반 시간 · 하프타임을 한 화면에서 그날그날 정하고 시작함 (기본: 3팀 9경기 · 전후반 6분 · 하프타임 3초)','[경기모드] 경기를 시작한 뒤에도 “⚙ 경기 수·시간”으로 남은 경기 수와 시간을 바꿀 수 있음 (이미 한 경기는 그대로)','[경기모드] 3팀 경기도 경기 수(3~15경기)를 정할 수 있음']],
  ['0.4.96','2026.11.16',['[운영진] 신청자 표에서 게스트 이름 옆 ✏️를 누르면 게스트 정보를 나중에 고칠 수 있음: 이름·연락처·메모, 정회원으로 바꾸기, 이미 있는 회원과 합치기(신청·팀·경기 기록·골이 회원 쪽으로 옮겨짐)']],
  ['0.4.95','2026.11.16',['신청 현황의 일반 취소자(마감 전 취소·대기 취소) 목록은 운영모드에서만 보임 · 마감 후 취소자는 지금처럼 모두에게 보임']],
  ['0.4.94','2026.11.13',['경기 결과의 득점왕: 1위가 여러 명이면 3명까지 이름을 모두 보여 주고, 더 많으면 “n명 공동 1위”로 표시함']],
  ['0.4.93','2026.11.13',['[경기모드] 3팀 경기 순서: 1경기·2경기 대진을 고르면 3경기는 남은 두 팀으로 정해지고, 4경기부터는 1·2·3경기 순서를 되풀이함 (2경기 때 바꾼 대진이 5·8경기 등에도 반영)']],
  ['0.4.92','2026.11.13',['[경기모드] 골이 들어가면 그 팀 점수를 누름 → 양 팀 선수 목록이 팝업으로 떠서 넣은 선수를 고름 (상대 팀 선수를 고르면 자책골, 선수 미지정 골도 가능)','[경기모드] 선수 목록 자리에 “골 기록 · 현재 순위 · 경기별 기록”을 한 화면에 몸 · 경기별 기록에서 끝난 경기를 눌러 점수를 고침','[경기모드] 대진 선택·변경은 점수판 위 “⇅ 대진” 버튼으로 함 · 위쪽 고정 점수바의 점수를 눌러도 골을 기록함']],
  ['0.4.91','2026.11.11',['[운영진] 주차 추첨이 “저장할 수 없는 값이 있음” 오류로 안 되던 문제를 고침 (사다리 모양을 저장하는 방식 수정)','[운영진] 주차 신청자 목록에서 “대기 · 선발되면 대상” 글씨가 두 줄로 꺾이지 않게 정리']],
  ['0.4.90','2026.11.10',['대기 중에 신청을 취소한 사람도 신청 현황의 취소자 명단에 “대기 취소”로 남음 (전에는 선발 상태에서 취소한 사람만 남음)']],
  ['0.4.89','2026.11.06',['알림이 기본으로 켜짐: 로그인한 회원이 아직 알림 허용을 정하지 않았으면 처음 화면을 누를 때 한 번 허용을 물어봄 (직접 끈 사람은 그대로 꺼 둠)','앱이 업데이트돼도 알림이 계속 오도록 업데이트 직후 알림 등록을 다시 맞춤 · 휘슬·알림 설정은 이 폰과 서버에 함께 저장돼 업데이트 뒤에도 그대로']],
  ['0.4.88','2026.11.06',['날씨 배경을 경기 당일뿐 아니라 다음 경기 카드에도 보임: 그 경기 날 킥오프 시각의 예보로 표현 (예보는 15일 뒤 경기까지 나옴)']],
  ['0.4.87','2026.11.06',['경기 당일에는 다음 경기 카드 배경에 그 구장의 킥오프 시각 날씨가 움직이는 그림으로 나옴 (맑음·구름·비·눈·뇌우·안개, 밤에는 별·달) · 카드 위에 날씨·기온·강수확률 표시 · 30분마다 새로 받음']],
  ['0.4.86','2026.11.06',['내 신청 카드의 대기 번호 배지를 “대기 / 1 / 번” 세 줄에서 큰 번호 + “대기” 두 줄로 정리 (신청 완료 배지와 같은 모양)']],
  ['0.4.85','2026.11.06',['신청 현황과 내 신청 카드에서 순위(0~3순위·후순위)를 누르면 왜 그 순위인지 사유가 나옴 (예: 직전 용산 경기에 참가하지 않아 1순위, 직전 경기에서 마감 후 취소해서 3순위)','[운영진] 순위 변경 창에도 자동 계산 사유가 함께 나옴']],
  ['0.4.84','2026.11.06',['신청 마감 후 취소한 사람은 구장과 상관없이 바로 다음 경기에서 맨 뒤 순위로 밀림 (용산은 3순위, 다른 구장은 신청 순서와 상관없이 맨 뒤 · 신청 현황에 “후순위” 표시)']],
  ['0.4.83','2026.11.06',['[운영진] 정산 ③ 금액 확정의 “정산표 자세히 보기”가 팝업으로 열림 (PC에서는 넓게)']],
  ['0.4.82','2026.11.06',['[운영진] 정산 안내 문구 정리: 경기 운영자·운영진이 구장을 예약한 경우 경고 대신 “○○ 님(경기 운영자)이 구장을 예약해서 사례금이 없음” 안내가 나옴 · 예약자를 아직 안 정했으면 ② 참가자·역할에서 “예약”을 누르도록 안내']],
  ['0.4.81','2026.11.06',['[운영진] 이 경기 입출금의 “들어온 돈”은 실제로 입금 확인한 회원 입금만 잡힘. 정산 전(지출 확인 단계)에는 0원이고, 받을 돈 남은 금액과 “다 받으면 남는 돈”은 따로 보임']],
  ['0.4.80','2026.11.06',['작은 버튼 글자가 두 줄로 꺾이지 않게 정리 (정산 화면 위 “예약자·운영자”, “정산 규칙” 버튼 등)']],
  ['0.4.79','2026.11.06',['물당 구입 금액에서 “미제출”과 “0원(산 것 없음)”을 구분함. 가지고 있던 물을 가져왔다면 물당 등록 화면의 “산 게 없음”로 0원 등록','[운영진] 정산 ① 지출 확인의 물당 칸: 비어 있으면 미제출, “0원 처리” 버튼으로 0원 기록 · 칸을 지우면 다시 미제출로 돌아감 · 미제출이 있으면 지출 확인 단계가 완료로 표시되지 않음']],
  ['0.4.78','2026.11.06',['[운영진] 운영비 정산을 4단계로 새로 만듦: ① 지출 확인(구장 사용료·사례금·물 구입·송금) → ② 참가자·역할(정산 대상과 제외 인원을 나눠서) → ③ 금액 확정(1인 계산·누가 얼마·정산표) → ④ 공지·입금','[운영진] 새 기능: ④ 단계에서 회원 입금(받을 돈)과 모임에서 보낸 돈을 이름을 눌러 체크함. 정산을 잠근 뒤에도 체크할 수 있음','[운영진] 아래 버튼이 단계를 따라 “다음: …” → “정산 확정하고 잠그기” → “공지·입금 확인”으로 바뀜']],
  ['0.4.77','2026.11.06',['예약자 사례금 계산을 바로잡음: 구장 예약비(구장 사용료 + 사례금)로 예약자에게 미리 보내고, 정산에서는 사례금을 참가자가 나눠 냄(예약자는 사례금 몫에서 빠짐). 미리 받았으니 정산에서 예약자에게 −사례금으로 빼 주지 않음','운영진이 구장을 예약한 경우 사례금이 없음 (참가자도 사례금 몫을 안 냄)','정산 공지 이미지·안내문에 다시 사례금이 지출로 나옴','이미 정산 완료한 경기도 같은 규칙으로 다시 보임 (예약자에게 빼 주던 사례금만 없어짐)']],
  ['0.4.76','2026.11.06',['예약자 사례금은 구장 예약비와 함께 미리(구장 예약 때) 보내는 돈이라, 경기 정산에서 예약자에게 −사례금으로 빼 주지 않음 · 예약자도 다른 참가자와 똑같이 자기 몫을 냄','[운영진] 정산 화면의 송금 기록이 “구장비 · 사례금 송금”으로 바뀌어 예약자마다 구장비 + 사례금 = 보낼 돈을 보여 주고, 지급 완료 체크 하나로 둘 다 기록함','[운영진] 이 경기 입출금의 사례금도 구장비 송금 상태(송금 전/완료)를 따라감']],
  ['0.4.75','2026.11.06',['[운영진] 통장 잔액 기능(잔액 넣기·잔액 계산·잔액 다시 맞추기)을 모두 뺌','[운영진] 정산 화면의 통장 잔액 카드 자리에 “이 경기 입출금”이 생김: 들어온 돈(회원 입금·기타 매입)과 나간 돈(구장 예약비·예약자 사례금·회원에게 보낼 돈·기타 지출), 남는 돈을 한눈에 보고, 찬조금·장비 구입 같은 기타 매입·지출을 그 경기에 넣음','[운영진] 운영 → “회비 관리”는 “경기별 입출금”으로 바뀌어 경기마다 들어온 돈·나간 돈·남는 돈과 달별 합계를 보임']],
  ['0.4.74','2026.11.06',['[운영진] 경기 추가(일정 등록) 때 구장 예약비와 예약자 사례금(1인당)을 넣고, 예약비를 예약자에게 보냈으면 “지급 완료”를 체크함','[운영진] 경기 일정 관리 표에 “예약비 · 사례금” 칸이 생김. 눌러서 이미 만든 경기도 금액과 지급 여부를 고침','운영비 정산은 일정에 넣은 예약비·사례금을 그대로 불러옴','예약자 사례금은 이제 경기 정산(회원이 낼 돈·정산 공지 이미지·안내문)에 넣지 않고, 회비 관리 내역에 “예약자 사례금” 지출로만 들어감 · 이미 정산 완료한 경기는 예전 방식 그대로']],
  ['0.4.73','2026.11.06',['신청 현황의 신청 시각을 서버에 기록된 자리수까지 모두 보임: 시:분:초 + 소수점 6자리(마이크로초), 서버 시각이 없는 신청은 3자리(밀리초)','같은 밀리초 안의 신청도 마이크로초까지 비교해서 순서를 정함','모바일에서는 시:분:초 아래 줄에 소수점 이하를 작게 표시']],
  ['0.4.72','2026.11.06',['용산(The Base) 경기 신청 순위: 1순위(직전 경기 미참여)와 3순위(직전 경기 마감 후 취소)를 바로 앞 경기가 아니라 직전 용산 경기 기준으로 따짐 · 다른 구장 경기 참석·취소는 용산 순위에 영향 없음']],
  ['0.4.71','2026.11.05',['경기 기록: 선수 목록을 내려도 화면 위쪽에 점수·시간 바가 고정돼서 계속 보임','선수 이름 버튼을 조금 촘촘하게 줄이고, 점수판으로 대진을 고르게 되면서 팀 색 고르기 줄은 뺌(3팀 이상)']],
  ['0.4.70','2026.11.05',['경기 대진: 따로 있던 대진 선택 칸을 없애고, 경기 화면의 점수판을 누르면 대진을 고르거나 바꿀 수 있음 · 다음 경기 대진을 고를 차례면 점수판에 노란 안내 표시']],
  ['0.4.69','2026.11.05',['경기 대진: 1경기만 먼저 고르고, 앞 경기가 끝나면 경기 화면에서 다음 경기 대진을 고름 (쉬는 팀 표시) · 진행 중인 경기도 대진을 바꿀 수 있음(빠진 팀의 골은 새 팀으로)','물당 구입 등록: 메모(선택)를 남길 수 있고, 영수증 사진을 여러 장 한 번에 고를 수 있음 · 정산 화면과 영수증 보기에 메모·장수 표시']],
  ['0.4.68','2026.11.03',['[운영진] 포스터 “🎲 새 시안 보기”를 누르면 “newDesigns” 오류가 나던 문제 수정 (0.3.0 정리 때 빠진 함수 복구)']],
  ['0.4.67','2026.11.03',['대기자는 신청 마감 후에도(드래프트·팀 발표 뒤에도) 언제든 “대기 취소” 가능 · 대기 취소는 마감 후 취소(3순위) 기록이 남지 않음']],
  ['0.4.66','2026.11.03',['[운영진] PC에서 운영 단계 칩 첫 단계가 잘리던 문제: PC는 경기 선택 줄 아래 한 줄을 통째로 써서 7단계가 전체 이름으로 가운데 정렬, 화면 폭이 좁으면 짧은 이름으로']],
  ['0.4.65','2026.11.03',['[운영진] 운영 화면 위 단계 표시를 크게: 번호 + 이름이 있는 칩(높이 40px)으로 바꾸고 지금 단계는 형광색으로 채워 강조, 끝난 단계는 ✓','휴대폰은 가로로 밀어서 보고 지금 단계가 자동으로 가운데에 옴 · PC는 7단계가 한 줄에 다 보임']],
  ['0.4.64','2026.11.03',['공지 이미지·공지 텍스트에 구장 예약자 추가: 예약 · 공당 · 물당(물품) · 주차 한 줄 (길면 자동으로 두 줄)']],
  ['0.4.63','2026.11.03',['[운영진] 물당 구입 목록: “물 3개 · 음료 2개 · 물 4개”처럼 먼저 적어 두면 물당 인원이 목록 수로 맞춰지고, 추첨된 물당에게 하나씩 임의로 배정 (🎲 물품 다시 배정 가능, 직접 고르기에도 자동 배정)','회원 화면·경기 당일 카드·공지 이미지·공지 텍스트에 “조주원(물 3개)”처럼 각자 사 올 물품 표시']],
  ['0.4.62','2026.11.03',['팀 공지 이미지에 공당 · 물당 · 주차 당첨자 줄 추가 (E/V 비밀번호와 공지 사이)','[운영진] 주차 자리 수를 경기마다 공당·물당처럼 ± 로 설정 (0 = 이번 경기 주차 없음 → 회원 화면의 주차 신청이 숨겨지고 운영 체크도 통과)']],
  ['0.4.61','2026.11.03',['[운영진] 드래프트 방 열기 버튼이 안 보이던 문제 수정: 주장이 방이 열리기 전에 먼저 입장해 두면 “팀·도우미” 단계가 바로 “드래프트로”로 넘어가고, 드래프트 화면에도 방 열기 버튼이 없음','드래프트 화면에서도 방이 안 열려 있으면 “▶ 드래프트 방 열기” 버튼이 보임 · 먼저 입장한 주장은 입장 상태 그대로 유지']],
  ['0.4.60','2026.11.03',['[운영진] 공당·물당 추첨: 신청자를 포함해 정한 인원만큼 — 신청자가 인원보다 적으면 신청자는 확정하고 나머지만 추첨, 인원 이상이면 신청자 중에서 인원만큼 추첨','추첨 화면에서도 확정된 신청자는 고정 표시, 나머지 자리만 돌아감']],
  ['0.4.59','2026.11.03',['다음 경기 카드 맨 위 표시를 경기 단계로: 신청 전 → 신청 중 → 경기 전 → 경기 중 (내 신청 상태는 카드 안 신청 카드에서)']],
  ['0.4.58','2026.11.03',['신청 당일: 맨 위 신청 카드와 겹치던 다음 경기 카드의 신청 인원 줄 숨김']],
  ['0.4.57','2026.11.03',['홈: 신청 완료 카드와 주차·공당·물당 신청을 한 묶음으로 다음 경기 카드 안에(PC는 바로 옆 “내 신청” 칸)','다음 경기 신청 카드: 신청 당일 전에는 “신청 오픈 일시” 안내만, 당일에는 맨 위에 카운트다운 + 신청 버튼 대기','신청 중(여러 날 열려 있는 경우)에도 다음 경기 카드에서 바로 신청·취소 · 신청했으면 상태가 “신청 완료”로 바뀜','중복 버튼 정리: 신청 현황 버튼은 한 곳에만']],
  ['0.4.56','2026.11.03',['홈 중복 정리: 신청 마감 후 따로 있던 “신청이 마감됨 · 신청자 보기” 카드를 없애고, 신청 현황은 다음 경기 카드의 “신청 현황 ›” 하나로','다음 경기 카드 상태 표시: 신청했으면 “신청 완료”(대기는 “대기 신청”), 안 했으면 “신청 마감”','내 신청 카드(순번·참가 취소)는 휴대폰은 다음 경기 카드 안에, PC는 바로 옆 “내 신청” 칸에 — 중복된 신청 현황 버튼 제거']],
  ['0.4.55','2026.11.03',['홈: 다음 경기 신청 카드는 신청이 열리는 당일에만 맨 위에, 평소에는 다음 경기 안내가 먼저 나오고 신청 카드는 그 아래에']],
  ['0.4.54','2026.11.02',['[운영진] 경기 운영비 정산에 “구장비 송금” 기록: 구장을 예약하고 구장비를 먼저 낸 예약자에게 구장비를 보냈으면 체크 (체크 시각·운영진 이름 자동 기록, 실제 입금 일시는 선택)','송금액은 구장 사용료로 자동 입력(구장 2곳이면 구장별), 필요하면 수정 · 정산 확정(잠금) 뒤에도 기록 가능','송금 대기 인원·금액이 정산 화면과 정산 완료 칸, 운영 단계 안내에 표시']],
  ['0.4.53','2026.10.30',['경기모드 전체화면 위쪽에 이 기기 휘슬 상태 표시(🔊 켜짐 / 🔇 꺼짐·켜기) — 꺼져 있으면 빨갛게 깜빡이고 누르면 바로 켜짐','진행자가 아닌 보기 기기도 전체화면에서 휘슬이 켜져 있으면 휘슬이 울림','휴대폰 세로 화면에서는 버튼을 아이콘으로 줄여 한 줄에 보임']],
  ['0.4.52','2026.10.30',['PC 경기 결과 오른쪽: 득점 순위와 팀 구성의 높이를 같게, 팀 구성 이름을 더 크게(17px) 줄 간격 고르게']],
  ['0.4.51','2026.10.30',['득점 순위 표 아래에 겹쳐 보이던 “자책골은 개인 득점에서 빠짐” 안내 문구 삭제']],
  ['0.4.50','2026.10.30',['PC 경기별 결과: 득점자를 점수 아래 줄(각 팀 이름 아래)로, 게임 카드 높이를 같게 · 오른쪽 득점 순위는 그만큼 길게']],
  ['0.4.49','2026.10.30',['도움은 기록하지 않음: 골 기록 후 도움 묻기 삭제, 득점 순위·내 시즌 기록·명단 내보내기에서 도움 칸 삭제','PC 경기 결과: 왼쪽·오른쪽 폭을 같게, 경기별 결과는 GAME 01~09를 세로 한 줄씩(득점자는 각 팀 옆에) 표시']],
  ['0.4.48','2026.10.30',['PC 경기별 결과 카드: “:”를 카드 정가운데로, 팀 이름이 잘리지 않게 폭 조정']],
  ['0.4.47','2026.10.30',['PC 경기 결과를 한 화면에: 위쪽 우승·득점왕 띠 삭제, 왼쪽 팀 순위 + 경기별 결과(2열), 오른쪽 득점 순위 + 그 아래 팀 구성','1280×900 이상 화면에서 세로 스크롤 없이 보임']],
  ['0.4.46','2026.10.30',['경기별 결과를 눌러 들어가던 세부 화면을 없애고, 각 게임 줄 아래에 팀별 득점자(멀티골 ×2, 자책골 표시)를 바로 보여줌']],
  ['0.4.45','2026.10.30',['앱 마스터 기능: 비밀번호 없이 운영모드, 모든 드래프트·접속자 보기, 샘플 데이터 관리','경기모드에서 언제든 기록 가져오기(강제) 가능 · 회원 모드에서도 가능']],
  ['0.4.44','2026.10.30',['경기 기록 권한을 넘겨받은 사람이 골 넣은 선수를 눌러도 기록되지 않던 문제 수정 (넘겨준 운영진 기기가 진행을 자동으로 다시 가져가던 문제)','넘겨받은 사람은 경기모드를 열면 바로 진행을 맡음 (같은 사람에게 다시 넘겨도)','운영진·경기 운영자는 상대 수락 없이 “기록 가져오기”로 바로 권한을 가져올 수 있음 · 가져가면 상대에게 알림']],
  ['0.4.43','2026.10.29',['경기 영상 자동 확인 주기를 3시간 → 30분으로 (경기 결과 화면을 열 때 확인)']],
  ['0.4.42','2026.10.29',['[운영진] 경기 영상 지금 찾기 저장 오류(Nested arrays) 수정']],
  ['0.4.41','2026.10.29',['[운영진] 유튜브 권한 오류 해결: Apps Script 설정 파일(appsscript.json)에 드라이브·유튜브 권한을 직접 적도록 안내 + 설정 파일 복사 버튼']],
  ['0.4.40','2026.10.29',['[운영진] 유튜브 권한 오류 안내 개선 · Apps Script 코드에 authorize(권한 허용) 함수 추가']],
  ['0.4.39','2026.10.29',['유튜브 영상 버튼을 작고 차분하게 줄임']],
  ['0.4.38','2026.10.29',['경기별 결과의 점수 “:”가 줄 정가운데에 오고 숫자 높이 가운데에 맞도록 정렬 (게임 번호 칸과 영상 버튼 칸 폭을 같게)','홈 MATCH REVIEW·경기 카드의 “:” 높이도 함께 맞춤']],
  ['0.4.37','2026.10.29',['유튜브 영상 버튼 디자인 개선: 입체감 있는 빨간 재생 칩, 전체 영상·영상보기는 알약형 버튼']],
  ['0.4.36','2026.10.29',['10월 21일·9월 29일 경기 영상을 미리 넣어 둬서 유튜브 연결 전에도 ▶ 버튼이 보임']],
  ['0.4.35','2026.10.29',['경기 결과 순서를 팀 순위 → 경기별 결과 → 팀 구성으로, 경기별 결과는 왼쪽 게임 번호 · 가운데 점수 · 오른쪽 끝 ▶ 유튜브 버튼 한 줄로 정리','경기 결과에 유튜브 경기 영상 연결: 재생목록 날짜로 경기를, 영상 제목의 라운드·게임 번호와 두 팀 색으로 게임을 맞춰 ▶ 버튼 표시 (맞는 영상만)','휴대폰은 유튜브 앱, PC는 유튜브 사이트에서 열림 · 경기 상세 화면에도 영상보기 버튼','[운영진] 설정 → 기록 시트 → 경기 영상: 채널·키워드 설정, 지금 찾기 (3시간마다 자동)']],
  ['0.4.34','2026.10.29',['물당 영수증을 Firebase 대신 운영진 구글 드라이브(WD_FUTSAL 영수증 폴더)에 저장 · 설정 → 기록 시트에서 연결','예전 영수증도 버튼 하나로 드라이브로 옮기고 Firebase에서는 삭제']],
  ['0.4.33','2026.10.29',['[운영진] 설정을 탭으로 정리: 내 정보 · 운영(서비스 상태·정산 규칙·운영모드 비밀번호) · 기록 시트 · 꾸미기(로딩 배경) · 연습·샘플','휴대폰에서 앱 버전 칸·비밀번호 입력칸·샘플 데이터 버튼이 꺾이거나 잘리던 것 정리']],
  ['0.4.32','2026.10.29',['주차: 지난 경기 당첨자도 주차 신청을 할 수 있음. 추첨 때 신청자가 자리보다 많으면 지난 경기 당첨자는 빠지고, 자리가 남을 때만 지난 당첨자끼리 사다리로 정함','신청 완료 카드 안 오른쪽에 “신청 현황 17/18 보기” 버튼']],
  ['0.4.31','2026.10.29',['경기 신청 카드 아래에 “📋 신청 현황 보기 (17 / 18명)” 버튼 추가 — 신청한 뒤에도 바로 신청자 명단을 볼 수 있음']],
  ['0.4.30','2026.10.29',['[운영진] 출석 현황 공개 설정: 회원 → 출석 관리 맨 위 스위치로 회원에게 출석 순위를 공개하거나 숨김','비공개로 하면 회원은 기록실 → 출석 현황에서 자기 출석 기록만 보고, 다른 회원의 기록은 보이지 않음']],
  ['0.4.29','2026.10.29',['설치 가이드(install.html)에 “설치 후” 장 추가: 로그인 · 알림 켜기 · 경기 신청(카운트다운→정각 버튼) · 업데이트, 도움말에 알림·새 기능 안내 추가','내 정보의 “알림 켜기” 버튼이 두 줄로 꺾이던 것 수정']],
  ['0.4.28','2026.10.29',['신청이 열리는 순간 버튼 위치가 움직이지 않게: “13:00에 열림” 자리에 그대로 “경기 신청하기” 버튼이 같은 크기로 나타나요']],
  ['0.4.27','2026.10.29',['경기 신청 카드의 카운트다운은 신청 오픈 당일(0시부터)에만 보임. 그 전에는 오픈 날짜·시각을 크게 보여줌']],
  ['0.4.26','2026.10.29',['경기 신청 카드를 항상 홈 맨 위에: 신청 예정(카운트다운)·신청 중인 경기가 있으면 언제나 첫 화면 맨 위에 나옴 (아래 경기 정보와 중복 표시 없음)','정각 열림 이중 안전장치: 서버 시계 기준 예약 + 매초 확인으로, 폰이 잠들었다 깨어나도 바로 신청 버튼으로 바뀜']],
  ['0.4.25','2026.10.29',['다음 경기 신청을 오늘 경기보다 우선: 신청 오픈 24시간 전부터 홈 맨 위에 “NEXT APPLY” 카드가 고정됨 (신청을 마치고 1시간이 지나면 오늘 경기 아래로)','경기 당일에는 오늘 경기 칸 제목이 TODAY MATCH로 보임']],
  ['0.4.24','2026.10.29',['경기 당일에도 다음 경기 신청을 홈에서 바로: 다음 경기 신청이 1시간 안에 열리거나 신청 중이면 홈 맨 위에 “NEXT APPLY” 카드(카운트다운 → 신청 버튼 → 내 순번)가 나옴','신청 오픈 카운트다운이 1초 일찍 00:00:00이 되던 것을 바로잡음','시뮬레이션: sim/open.html에서 12:59:50부터 13:00 신청 오픈 장면을 볼 수 있음']],
  ['0.4.23','2026.10.28',['[운영진] 팀 확정 후 불참 교체: 밸런스 조정 화면과 경기진행 화면의 “🔁 불참 교체”에서 불참자를 고르고, 대신 들어올 사람을 회원 목록(드롭다운)에서 고르거나 게스트 이름으로 추가함','불참자는 마감 후 취소로 기록돼 다음 경기 신청 때 3순위가 되고, 같은 팀 같은 자리(주장이면 주장 자리)에 새 사람이 들어감. 공당·물당·주차 명단에서도 빠지고, 포스터는 새로 만들어짐']],
  ['0.4.22','2026.10.28',['한 번 바꾼 개인 설정(휘슬 켜기/끄기, 전체화면 점수판 방향)도 서버에 함께 저장해서, 앱 업데이트나 폰 저장공간 정리 뒤에도 그대로 유지됨 (알림 설정·차량번호는 원래 서버에 저장)']],
  ['0.4.21','2026.10.28',['앱을 업데이트해도 알림이 꺼지지 않게: 알림을 켜 둔 폰은 앱을 열 때마다 알림 등록을 자동으로 다시 맞춤 (토큰이 바뀌면 새 것으로 교체)']],
  ['0.4.20','2026.10.28',['받은 알림 목록이 깨져 보이던 문제 수정: 알림마다 아이콘·제목·내용·시간이 카드로 보이고, 안 읽은 알림은 테두리로 구분']],
  ['0.4.19','2026.10.28',['경기 시간: 전반 6분 · GK 교체(하프타임) 3초 · 후반 6분으로 맞추고, 경기 사이 쉬는 시간을 없앰. 경기 시간이 끝나면 타이머가 더 이상 올라가지 않고 00:00에서 멈춤','밸런스 조정: 선수 이름을 큼직한 버튼으로 바꿈 — 한 명 누르고 다른 팀 선수를 누르면 바로 맞바꿈 (교체 가능한 선수는 점선 표시)','밸런스 조정 화면 팀 카드와 아래 버튼 폭을 맞추고, BLACK 같은 어두운 팀 머리줄을 다른 팀과 같은 모양으로','다음 단계 버튼이 채팅 입력창과 겹치지 않게 채팅창 위로 올림','포스터 글꼴은 드롭다운에서 고르고, 포스터 시안은 한 줄로 정렬','경기진행(운영): 경기 일정을 GAME 01~09 카드로 크게, 경기 시간은 ＋/−가 위아래인 칸 3개와 대진 변경·삭제 버튼을 한 줄에 배치']],
  ['0.4.18','2026.10.28',['드래프트가 끝난 뒤에도 팀 색을 바꿀 수 있음: 드래프트 테이블의 팀 이름(▾)을 누르거나, 팀 공지 화면 맨 위 “팀 색”에서 바꿈 (운영진은 모든 팀, 회원은 자기 팀) · 바꾸면 포스터도 새로 만들어짐']],
  ['0.4.17','2026.10.28',['홈 드래프트 카드: 팀별 주장을 세로 목록 대신 팀마다 칸을 나눠 가로로 표시 (2·3·4팀 모두 한 줄)']],
  ['0.4.16','2026.10.28',['경기 번호를 “GAME 01” 형식으로 크게 표시 (홈 경기 리뷰, 기록실·운영모드 경기별 결과)']],
  ['0.4.15','2026.10.28',['PC 홈 배치 변경: 윗줄은 지난 경기(팀 순위 | 경기별 결과), 아랫줄은 다음 경기(경기 정보 | 진행 카드)로 가로 배치 — 팀 순위가 쓸데없이 늘어나던 문제 해결','경기별 결과 점수 글씨 크게','신청 마감 카드에도 공당·물당·주차 칸 표시 (PC)','모바일 홈 드래프트 카드를 더 촘촘하게']],
  ['0.4.14','2026.10.28',['기록실 팀 구성: 주장 C 표시를 이름 뒤로 옮겨 이름 줄을 맞추고, PC에서는 2열로 배치해 빈 공간을 줄임','기록실 PC: 득점 순위를 왼쪽(팀 순위+팀 구성) 높이에 맞추고 박스 안에서 스크롤 · 제목줄 고정 → 경기별 결과까지 한 화면에']],
  ['0.4.13','2026.10.28',['기록실: 팀 구성을 팀 순위 바로 아래로 옮김','경기별 결과를 1~9경기 가로 카드로 크게 배치 (큰 점수, 이긴 팀 점수 강조, 팀 이름 표시) · 모바일은 3개씩 줄바꿈']],
  ['0.4.12','2026.10.28',['달력: 칸 안 글씨가 잘리던 문제 수정 — 운영 달력은 시간·구장(예: 21:00 3구장)을 한 줄로, 신청 개시·마감 표시는 칸 아래에 고정 / 회원 달력은 📢·⏰ 아이콘만 칸 오른쪽 위에','운영 달력 입력: 회차·시간·정원 한 줄, 장소·신청 오픈·신청 마감은 한 줄 전체로 넓혀 날짜가 잘리지 않게','기록실 PC 배치: 왼쪽 팀 순위 + 경기별 결과, 오른쪽 득점 순위로 빈 공간 없앰 · 표 머리줄이 혼자 떠 있던 문제 수정','BLACK처럼 어두운 팀 카드: 흰 테두리 대신 밝은 회색 머리줄로 통일']],
  ['0.4.11','2026.10.28',['표가 둥근 카드 모서리를 벗어나 각진 모서리가 보이던 문제 수정 (기록실 팀 순위·득점 순위, 신청자 표 등)','운영모드 ‘지금 할 일’ 체크 항목을 칩으로 정리하고, 팀 구성 카드의 ‘추천’ 배지 줄바꿈 해결','모바일 하단 다음 단계 버튼 영역을 불투명 배경으로 바꿔 뒤 내용과 겹쳐 보이지 않게 함','입력 칸 제목 옆 ⓘ가 다음 줄로 떨어지던 문제, 통장 잔액 입력칸 폭, 설정 화면 PC 정렬, 홈 경기 리뷰 카드 빈 공간 정리']],
  ['0.4.10','2026.10.28',['주장·참관자용 드래프트 카드도 같은 디자인으로 통일 (작은 “드래프트 보기” 버튼, 줄바꿈 없음)','공당·물당·주차 아이콘을 선 아이콘으로 통일, 신청 마감 카드도 같은 3칸 카드로 정리','글자 대비 전수 점검: 일정 달력 경기일 칸의 날짜·신청 표시, 토·일 요일 글씨, 마감 배지, 팀 색 변경 버튼, D팀 색 보정']],
  ['0.4.9','2026.10.28',['회원 홈 드래프트 카드 재설계: 진행 단계(대기·진행·완료)를 한 줄 막대로 정리하고 겹침 해결','공당·물당·주차를 큰 글씨의 3칸 카드로 분리 (내가 맡은 칸은 강조)']],
  ['0.4.8', '2026.10.28', ['팀이 확정·공개되기 전에는 주장과 팀 구성이 보이지 않고, 드래프트 진행 상황(대기 · 진행 · 완료)만 보임. 확정되면 홈에 “팀 결과 보기” 버튼이 나옴', '화면 위 “참관” 버튼을 없앰 (지정된 참관자는 홈의 “드래프트 테이블 보기”로 들어감)']],
  ['0.4.7', '2026.10.28', ['드래프트 상태를 “드래프트 대기 중…” · “드래프트 진행 중…”으로 보여줌', '회원 화면에서도 오른쪽 위에 현재 버전이 보임', '드래프트 테이블의 운영진 접속 표시가 실제로 화면을 보고 있는 운영진만 기준으로 바뀜. 나간 운영진이 계속 접속 중으로 보이던 문제를 고침']],
  ['0.4.6', '2026.10.28', ['[운영진] 내부 안정성 수정']],
  ['0.4.5', '2026.10.28', ['[운영진] 숨김 참관 · 개발자 권한이 있던 계정은 모두 일반 회원 권한으로 바꿈', '[운영진] 마스터 계정을 새로 만듦. 회원 명단에 없고, 운영모드를 비밀번호 없이 쓰며, 드래프트 접속자 목록 · 채팅 · 기록에 이름이 남지 않음']],
  ['0.4.4', '2026.10.28', ['[운영진] 테스트 계정(이름 “테스트”)으로 로그인하면 일반 회원 화면을 그대로 볼 수 있음. 회원 명단에는 들어가지 않고, 보기 전용이라 신청·채팅 등은 저장되지 않음']],
  ['0.4.3', '2026.10.28', ['드래프트 테이블은 운영진 · 주장 · 운영진이 지정한 참관자만 볼 수 있음. 다른 회원에게는 드래프트 보기 버튼이 나오지 않음', '[운영진] 주차는 사다리타기로 뽑음. 결과를 이미지로 저장하거나 공유해서 카톡방에 올릴 수 있음', '[운영진] 팀·도우미 화면을 팀 구성 · 경기 운영자 · 주장 · 주차 · 공당 · 물당 6개 카드로 정리함. 카드마다 번호 · 상태(✓/남은 수) · 버튼 자리가 같음']],
  ['0.4.2', '2026.10.28', ['[운영진] 모든 운영 단계에서 다음 단계로 넘어가는 버튼이 같은 자리(PC 오른쪽 아래 · 휴대폰 아래 메뉴 위)에 나옴. 할 일이 남아 있으면 버튼이 잠기고, 남은 항목(✓/○)이 버튼 옆에 보임', '[운영진] 팀·도우미 단계는 경기 운영자 · 주장 · 공당 · 물당 · 주차를 모두 정하면 “드래프트 방 열기”가 열림', '[운영진] 휴대폰 운영 단계 막대는 지금 단계 이름만 보여줌']],
  ['0.4.1', '2026.10.28', ['[운영진] 경기진행 화면에 경기 일정이 없을 때 버튼 글자가 깨져 보이던 문제를 고침 (예: “9경기 일정 만들기”)']],
  ['0.4.0', '2026.10.28', ['화면을 숫자·그래프 중심으로 정리함. 한눈에 볼 것은 큰 숫자·게이지로, 자세히 관리할 것은 표로 보여줌', '홈: 신청 → 마감 → 팀 발표 → 경기 단계 막대, 신청 오픈까지 카운트다운, 남은 자리 칸과 큰 “경기 신청하기” 버튼, 신청 후 내 순번을 크게 보여줌', '기록실: 우승팀·득점왕 요약, 경기 결과를 라운드별 칸으로, 득점 순위는 표로 바꿈', '내 정보: 내 시즌 기록(출석률 · 골 · 도움 · 팀 우승 · 최근 팀 순위 · 경기별 기록)을 볼 수 있음', '경기모드: 선수를 눌러 골을 넣으면 바로 “도움은?” 줄이 뜸. 골 기록은 표로 보여주고, 회원 화면에는 실시간 순위 표가 나옴', '[운영진] 운영 단계는 진행 막대로, 신청접수는 신청 게이지·마감 카운트다운·예약자 칸으로, 팀·도우미는 준비 상황 링으로, 경기진행 일정은 경기 칸으로, 정산은 지출 비율 막대와 1인 몫 계산식으로 보여줌']],
  ['0.3.5', '2026.10.28', ['[운영진] 신청접수 화면 공당·물당: PC는 지정·신청 명단을 한눈에 보여주고, 모바일은 신청자 수만 보여줌 (숫자를 누르면 명단)']],
  ['0.3.4', '2026.10.28', ['[운영진] 신청접수 화면에서 공당·물당은 신청자 수만 보임. 숫자를 누르면 신청한 사람 명단이 뜸 (지정은 도우미 지정 단계에서 함)']],
  ['0.3.3', '2026.10.28', ['화면 속 긴 설명을 ⓘ 아이콘으로 바꿈. 아이콘을 누르면(PC는 마우스를 올리면) 설명이 뜸', '설명이 빠진 자리만큼 화면을 줄여서, 스크롤 없이 한 화면에 더 많이 보임 (도우미 지정 · 공당/물당 · 운영 단계 안내 · 정산표 등)', '[운영진] 드래프트 참관자 목록은 접어 두고, 눌렀을 때 펼침']],
  ['0.3.2', '2026.10.28', ['[운영진] 경기를 2팀 · 3팀 · 4팀으로 운영할 수 있음. 도우미 지정의 “팀 구성”에서 고르고, 신청 인원에 맞는 팀 수를 추천함 (12명 이하 2팀 · 13~21명 3팀 · 22명 이상 4팀)', '2팀은 맞대결을 원하는 경기 수(기본 6경기)만큼, 3팀은 지금처럼 9경기, 4팀은 풀리그 6경기를 1~3바퀴 진행함. 드래프트 · 타이머 · 휘슬 · 골 기록 · 순위 · 포스터가 팀 수에 맞춰 나옴', '[운영진] 4팀은 구장 2면에서 동시에 경기함. 구장마다 경기 운영자와 구장 예약자를 1명씩 정하고, 경기모드에서 구장을 골라 각자 기록함. 정산은 두 구장 사용료를 합쳐 나누고 예약자 2명 모두 사례금을 받음', '[운영진] 운영 단계마다 “지금 할 일” 안내와 “운영 흐름” 안내를 보여줌. 팀 확정 후 “팀 발표 알림”을 보내고, 경기진행 화면에서 지각 · 불참 출석 체크를 하면 정산에 그대로 반영됨', 'PC 드래프트 화면에서 2팀 · 4팀일 때 화면 폭을 모두 씀']],
  ['0.3.1', '2026.10.27', ['경기 신청 순번은 서버에 도착한 시각(마이크로초 단위)으로 정함. 휴대폰 시계와 상관없고 조작할 수 없는 기준', '오픈 시각보다 먼저 도착한 신청은 인정하지 않고, 앱이 자동으로 다시 보내 오픈 이후 시각으로 다시 찍음', '신청 버튼을 누르면 화면을 다시 그리기 전에 저장 요청부터 보냄. 오픈 1분 30초 전에 서버 시계를 다시 맞춰 버튼이 정확한 시각에 열림']],
  ['0.3.0', '2026.10.27', ['정식 배포 전 최종 점검 버전', '경기 신청: 버튼에 손가락이 닿은 순간(서버 시계 기준)으로 순번을 정함. 처음 신청은 서버 왕복을 한 번으로 줄여 더 빨리 저장됨', '신청 오픈·마감 시각이 되는 순간 신청 버튼이 바로 열리고 닫힘 (예전에는 최대 1초 늦을 수 있음)', '드래프트 상태 값이 비어 있는 경기에서 신청 취소가 막히던 문제를 고침', '없앤 \'직접 설정\' 타이머 코드와 쓰지 않는 기능을 정리해 앱이 더 가볍게 동작함 (0.25초마다 돌던 점검도 없앰)', '10월 21일 예약자 자동 보정은 딱 한 번만 실행되고, 이후 운영진이 바꾼 값은 그대로 둠', '[운영진] 업데이트 내용은 운영모드에서만 볼 수 있음. 샘플 데이터 도구는 개발자에게만 보임']],
  ['0.21.134', '2026.10.27', ['경기모드 버튼은 경기 시작 1시간 전에 나타나고, 경기가 끝나고 30분 뒤에 사라짐', '경기모드의 \'직접 설정\' 타이머는 없앰. 경기 운영자는 지금처럼 기록·관리를 모두 하고, 다른 회원은 Live로 경기 기록을 볼 수 있음', '경기모드(일정 경기) 기록은 그 경기의 경기 운영자만 할 수 있음. 다른 회원은 보기만 할 수 있고, 🙋 기록 권한 요청을 보내면 운영자 화면에 수락/거절이 뜸. 수락하면 기록 권한이 요청한 사람에게 넘어감', '경기 운영자는 넘겨준 기록 권한을 언제든 다시 가져올 수 있음. 경기 운영자를 정하지 않은 경기는 지금처럼 누구나 기록할 수 있음']],
  ['0.21.133', '2026.10.27', ['휴대폰 일정 달력에서 신청 개시·마감 아이콘이 오늘 표시(노란 테두리)와 겹쳐 잘리던 문제를 고침. 아이콘은 날짜 칸 오른쪽 위에 작게 보임']],
  ['0.21.132', '2026.10.27', ['일정 달력에 경기 신청 개시(📢)와 신청 마감(⏰) 날짜·시각이 표시됨. 표시된 날을 누르면 해당 경기가 선택됨']],
  ['0.21.131', '2026.10.27', ['앱 아이콘을 새로 만듦. 엠블럼에 형광 라임 링과 경기장 라인을 더한 디자인 (이미 설치했다면 홈 화면 아이콘을 지우고 다시 추가하면 바뀜)']],
  ['0.21.130', '2026.10.27', ['아직 앱으로 설치하지 않았다면 오른쪽 위 알림 버튼 옆에 \'📲 앱 설치\' 버튼이 보임. 안드로이드·PC 크롬은 바로 설치 창이 뜨고, 아이폰·삼성인터넷은 내 폰에 맞는 설치 방법 안내로 바로 연결됨']],
  ['0.21.129', '2026.10.27', ['알림이 오면 홈 화면 앱 아이콘에 숫자가 뜸. 앱을 열어 알림을 읽으면 숫자가 줄어들고, 다 읽으면 사라짐 (아이폰은 iOS 16.4 이상 · 홈 화면에 추가 · 알림 허용 필요)']],
  ['0.21.128', '2026.10.27', ['표가 있는 화면에서 화면 스크롤과 표 스크롤이 겹치지 않게 고침. 출석 관리·회원 관리·신청접수처럼 표가 한 화면에 들어가는 화면은 화면은 고정되고 표 안에서만 스크롤됨', '[운영진] 휴대폰 신청접수 화면을 더 간결하게 줄여 표와 버튼이 한 화면에 들어옴']],
  ['0.21.127', '2026.10.27', ['앱의 모든 표에서 제목 줄은 고정되고 아래 내용만 스크롤됨 (회원·출석·신청 현황·운영비 정산·회비 관리·탈퇴/제명·기록 표 등)']],
  ['0.21.126', '2026.10.27', ['[운영진] 신청접수 화면을 간결하게 바꿈. 신청 조건(정원·오픈·마감·순위 규칙·구장 예약자)은 한 줄, 공당·물당도 한 줄로 보임', '[운영진] 신청자 표는 제목 줄이 고정되고 목록만 스크롤됨. 신청자 추가 · 신청 마감 · 확정하고 주장 정하기 버튼이 한 줄로 표 바로 아래에 있어 스크롤 없이 보임', '[운영진] 경기 운영자는 \'도우미 지정\' 단계에서 정함', '화면 곳곳의 빈 여백을 줄여 불필요한 스크롤을 줄임']],
  ['0.21.125', '2026.10.27', ['[운영진] 운영모드 신청접수 표 아래에도 신청했다가 취소한 사람 목록이 취소 시각과 함께 보임']],
  ['0.21.124', '2026.10.27', ['[운영진] 연속 불참 ⚠️ 아이콘의 동그란 배경을 없애고, 이름 바로 오른쪽에 붙어 보이게 함']],
  ['0.21.123', '2026.10.27', ['[운영진] 회원 관리 표에서 제목 줄은 고정되고 아래 회원 목록만 스크롤됨']],
  ['0.21.122', '2026.10.27', ['[운영진] 10회 이상 연속 불참한 정회원은 회원 관리 표에서 이름 옆에 ⚠️ 아이콘이 뜸. 아이콘을 누르거나 마우스를 올리면 몇 회 연속 불참인지 보임']],
  ['0.21.121', '2026.10.27', ['[운영진] PC에서 회원 관리 표의 메모·연락처 칸 폭을 줄여 옆으로 밀지 않아도 한 화면에 보이게 함 (메모에 마우스를 올리면 전체 내용이 보임)']],
  ['0.21.120', '2026.10.27', ['[운영진] 회원 메뉴에 \'탈퇴·제명\' 관리를 추가함. 처리일과 사유를 기록하고, 정회원으로 되돌릴 수도 있음', '탈퇴·제명 처리된 회원은 로그인할 수 없음. 신청·명단에서도 빠지지만 회원 정보와 지난 경기 기록은 그대로 남음', '[운영진] 정회원이 10회 연속 불참하면 회원 관리 표에서 줄이 주황색으로 표시되고, \'10회 연속 불참\' 버튼으로 모아 볼 수 있음']],
  ['0.21.119', '2026.10.26', ['[운영진] 카톡 투표 명단 반영: 이름 앞의 \'F.M.\' 머리말을 떼고 읽고, \'창민\'처럼 이름만 쓴 경우도 성까지 맞는 회원을 찾아줌. HY·jb 같은 영어 별명도 목록에 나옴', '[운영진] 별명을 회원과 한 번 짝지어 반영하면 기억해 두었다가 다음부터 자동으로 맞춤', '[운영진] \'도형\'과 \'이도형\'처럼 비슷한 이름이 함께 있을 때 정확한 이름이 빠지던 문제를 고침', '[운영진] 10월 29일 경기는 카톡 투표 순서가 미리 채워져 있음']],
  ['0.21.118', '2026.10.26', ['[운영진] 회비 관리의 입력 버튼 이름을 \'− 지출\', \'+ 매입\'으로 짧게 바꿈']],
  ['0.21.117', '2026.10.26', ['[운영진] 회비 관리를 경기 운영비 · 기타 지출 · 매입(찬조 등) 세 가지로 나눠 기록하고, 구분별로 골라 볼 수 있음', '[운영진] 경기가 끝나면(경기 기록이 모두 끝나거나 날짜가 지나면) 그 경기 정산표의 최종 금액이 경기 운영비로 자동으로 들어감. 정산 완료 전에 고친 금액도 바로 반영됨', '[운영진] 월별 현황에서 달마다 경기 운영비·기타 지출·매입·합계를 볼 수 있음']],
  ['0.21.116', '2026.10.26', ['[운영진] 아래 메뉴 \'공지\'를 \'운영\'으로 바꾸고, 그 안에 \'회비 관리\'를 새로 만듦', '[운영진] 회비 관리: 지금 통장 잔액을 한 번 넣으면 정산 완료한 경기와 경기 외 입출금(구장비 지급·회비 입금 등)으로 잔액을 자동 계산함. 입출금 내역은 날짜별 잔액과 함께, 월별 현황도 볼 수 있음', '[운영진] 아직 정산을 완료하지 않은 경기가 있으면 완료 후 잔액을 미리 알려줌. 운영비 정산 화면에서는 지금 잔액만 간단히 보여주고 회비 관리로 바로 갈 수 있음']],
  ['0.21.115', '2026.10.26', ['[운영진] 운영비 정산 공지 이미지에서 이름을 버튼 모양 칸에 하나씩 넣어 이름 중간에서 줄이 바뀌지 않게 함', '[운영진] 금액별 명단을 일반 참가자 → 지각 → 예약자 → 공당 → 물당 → 당일 불참 순서로 보여줌']],
  ['0.21.114', '2026.10.26', ['[운영진] 운영비 정산 공지 이미지를 저장할 때 모든 글씨가 페이퍼로지 글꼴로 나옴. 굵기별 글꼴을 미리 받아서 기본 글꼴로 빠지지 않게 함']],
  ['0.21.113', '2026.10.26', ['[운영진] 운영모드에서 오른쪽 위 운영모드 버튼 옆에 현재 앱 버전이 보임']],
  ['0.21.112', '2026.10.26', ['[운영진] 정산표의 낼 금액·받을 금액을 \'최종 금액\' 한 칸으로 합침. 회원이 낼 돈은 +, 모임에서 회원에게 보낼 돈(사례금, 물 구입비 차액)은 −로 보임', '[운영진] 공지 이미지·안내문도 같은 방식으로 +/− 금액별 명단으로 정리함']],
  ['0.21.111', '2026.10.26', ['[운영진] 운영비 정산 화면에 통장 잔액을 보여줌. 지금 잔액을 한 번만 넣으면, 이후 정산 완료하는 경기마다 걷는 돈은 더하고 돌려주는 돈·사례금은 빼서 자동으로 계산함', '[운영진] 구장비 지급·회비 입금처럼 경기 정산 밖의 입출금도 직접 넣을 수 있고, 정산 완료 전에는 완료하면 잔액이 얼마가 되는지 미리 보여줌']],
  ['0.21.110', '2026.10.26', ['[운영진] 운영비 정산표를 원래처럼 항목별 칸으로 되돌리고, 칸 폭만 줄여서 옆으로 밀지 않아도 보이게 함 (구분 칩은 짧게: 운영·예약·공당·물당·지각·불참)']],
  ['0.21.109', '2026.10.26', ['[운영진] 운영비 정산표를 옆으로 밀지 않아도 한눈에 보이게 줄임: 1인 몫 계산은 한 칸에 "구장 + 사례 + 음료 = 합계 → 정산 금액"으로 모으고, 구분 칩은 짧게(운영·예약·공당·물당·지각·불참) 바꿈. 폰에서는 한 사람씩 카드처럼 보임']],
  ['0.21.108', '2026.10.26', ['[운영진] 운영비 정산 맨 아래 \'정산 완료\' 버튼: 누르면 낼·받을 금액을 그대로 기록하고 그 경기의 신청·팀·경기 기록·물당 등록·정산을 모두 잠금. 진행 단계에 ✓가 붙고, 필요하면 \'잠금 풀기\'로 다시 고칠 수 있음']],
  ['0.21.107', '2026.10.26', ['[운영진] 운영비 정산: 물당이 산 금액이 자기 몫보다 많으면 받을 금액 대신 낼 금액을 −로 표시함 (공지 이미지·안내문도 −금액으로 나옴)']],
  ['0.21.106', '2026.10.26', ['[운영진] 운영비 정산: 물당이 산 물·음료 금액은 따로 돌려주지 않고, 그 물당의 낼 금액에서 바로 빼서 최종 금액을 계산함 (산 금액이 더 많으면 차액만 돌려받음)']],
  ['0.21.105', '2026.10.26', ['[운영진] 운영비 정산: 참가자 목록과 개인별 정산표를 한 표로 합침. 표의 구분 칩을 눌러 지각·당일 불참 등을 바꾸면 금액이 바로 다시 계산됨']],
  ['0.21.104', '2026.10.26', ['[운영진] 운영비 정산 결과를 회원 공지용 이미지로 저장하거나 바로 공유할 수 있음. 금액별 명단, 돌려받을 분, 입금 계좌가 함께 들어감', '[운영진] 설정 → 운영비 정산 규칙에서 입금 은행·계좌번호·예금주를 넣을 수 있음 (단톡방 안내문에도 함께 나옴)']],
  ['0.21.103', '2026.10.26', ['[운영진] 운영비 정산에서 경기 운영자도 운영진처럼 0원으로 처리함', '[운영진] 신청접수 화면(신청 조건)과 운영비 정산 화면에서 구장 예약자·경기 운영자를 바꿀 수 있음. 경기가 끝난 뒤에도 바꿀 수 있음']],
  ['0.21.102', '2026.10.26', ['[운영진] 운영비 정산: 구장만 예약하고 경기에 나오지 않은 예약자는 참가자(더치페이)에서 빼고, 사례금만 받도록 따로 보임']],
  ['0.21.101', '2026.10.26', ['물당은 경기 후 앱에서 산 금액과 영수증 사진을 등록할 수 있음. 홈에 등록 안내가 뜨고, 경기 당일 MATCHDAY 카드에서도 등록할 수 있음', '[운영진] 운영비 정산: 물당들이 등록한 금액을 합쳐 음료비로 나누고 각자 낸 만큼 돌려주도록 자동 계산함. 영수증도 바로 볼 수 있음', '[운영진] 예약자는 구장 사용료를 이미 낸 상태라 정산에서는 사례금만 받도록 바꿈', '[운영진] 사례금·벌금·정산 단위·절삭 기준·벌금 쓰임은 설정의 \'운영비 정산 규칙\'에서 정하고, 정산 화면에는 구장 사용료·물당 구입비·참가자만 남겨 간결하게 함. 구장 사용료와 지각·불참 표시는 경기 정보에 저장됨']],
  ['0.21.100', '2026.10.26', ['[운영진] 경기 진행 단계 맨 끝에 \'운영비 정산\'(시뮬레이션)을 넣음: 경기를 고르면 팀 명단·운영진·예약자·공당·물당을 불러와서, 구장 사용료·사례금·음료비와 지각·불참 벌금을 규칙대로 나누고 500원 단위로 맞춘 개인별 금액과 단톡방 안내문을 보임 (입력값은 이 기기에만 저장)', '10월 21일 경기 예약자를 도현우 님으로 바로잡음']],
  ['0.21.99', '2026.10.26', ['[운영진] 신청자 목록 맨 앞에 No. 칸을 넣음. 순위순·신청순 어느 쪽으로 봐도 위에서부터 1, 2, 3… 순번이 붙음']],
  ['0.21.98', '2026.10.23', ['대기자도 주차·공당·물당을 미리 신청해 둘 수 있음. 대기에서 선발되면 주차 추첨 대상과 공당·물당 후보에 자동으로 들어감 (선발되지 않으면 제외, 대기를 취소하면 함께 지워짐)']],
  ['0.21.97', '2026.10.23', ['홈 화면에 앱으로 설치하면 앱 이름이 WDFS로 나옴 (이미 설치했다면 지우고 다시 설치하면 바뀜)']],
  ['0.21.96', '2026.10.23', ['홈(휴대폰): 지난 경기 한 줄 요약은 원래대로 되돌림. 대신 경기에 신청한 뒤에는 다음 경기와 신청 상태, 주차·공당·물당 신청 버튼이 맨 위에 오고, 지난 경기 결과는 그 아래에 보임']],
  ['0.21.95', '2026.10.23', ['홈(휴대폰): 경기에 신청한 뒤에는 지난 경기 요약을 한 줄로 줄여서, 신청 상태와 주차·공당·물당 신청 버튼까지 한 화면에 바로 보임']],
  ['0.21.94', '2026.10.22', ['사용 가이드: 어떤 화면 크기에서도 세로 스크롤 없이 한 장이 한 화면에 꼭 맞게 들어가도록 함 (작은 폰은 그 장만 살짝 줄여서 보임)']],
  ['0.21.93', '2026.10.22', ['사용 가이드: 아래로 길게 내리는 대신 한 화면씩 좌우로 넘겨 보는 방식으로 바꿈 (위쪽 목차로 바로 이동, 아래 이전·다음 버튼, PC는 ←·→ 키)']],
  ['0.21.92', '2026.10.22', ['사용 가이드: 앱 설치 방법을 아이폰(사파리)·갤럭시(삼성인터넷)·안드로이드(크롬)별로 실제 화면과 함께 한 단계씩 넘겨 보며 따라 할 수 있게 바꿈']],
  ['0.21.91', '2026.10.22', ['사용 가이드: 일부 화면 이미지가 세로로 늘어져 보이던 문제를 고침']],
  ['0.21.90', '2026.10.22', ['사용 가이드(manual.html)를 지금 화면과 기능으로 새로 만듦: 새 디자인 화면·영상, 경기 당일 홈, 공당·물당·주차 신청, 득점 순위·출석 현황, 선수 이름으로 골 기록, 자책골, 전광판 좌우 바꾸기']],
  ['0.21.89', '2026.10.22', ['경기모드 전체화면(보기 전용): 점수가 팀 이름보다 화면 가장자리 쪽에 오도록 바꿈 (1 BLUE ······ RED 0)']],
  ['0.21.88', '2026.10.22', ['경기모드 전체화면(보기 전용): 오른쪽에 보이는 팀은 이름과 점수가 오른쪽에 붙도록 좌우 대칭으로 정렬함']],
  ['0.21.87', '2026.10.22', ['경기모드 전체화면(크게 보기): 위쪽 ⇄ 좌우 바꾸기 버튼으로 두 팀 자리를 이 기기 화면에서만 바꿀 수 있음. 반대편에서 보는 전광판용 기기에 쓰면 진영이 맞게 보임 (점수·기록은 그대로, 설정은 기기에 저장됨)']],
  ['0.21.86', '2026.10.22', ['경기모드 휘슬을 다시 만듦: 시작·전반 종료·후반 시작·경기 종료 휘슬이 화면의 경기 시간에 맞춰 울림', '경기 중에 전반·GK·후반 시간을 바꾸거나 일시정지·재개해도 남은 휘슬이 바뀐 시간에 맞춰 다시 예약됨', '울리고 있는 휘슬이 중간에 끊기거나 두 번 울리던 문제를 고쳤고, 블루투스 스피커처럼 소리가 늦게 나는 기기는 그만큼 미리 울림', '화면 시계를 더 자주(0.1초마다) 고쳐 그려서 휘슬과 숫자가 같이 바뀜']],
  ['0.21.85', '2026.10.21', ['디자인: BLACK처럼 어두운 팀 색이 어두운 배경에서 잘 안 보이던 곳(팀 색 표시, 팀 이름표, 드래프트 유니폼·좌석, 경기모드 팀 칸, 득점 칩, 순위 등)에 밝은 테두리를 넣어 구분되게 함']],
  ['0.21.84', '2026.10.21', ['경기 기록: 골 기록에 팀 대신 득점한 선수 이름이 나옴 (자책골·도움 표시 포함)', '경기 결과: 경기별 결과 아래에 득점자가 나오고, 그날의 득점 순위(골·도움)를 볼 수 있음. 자책골은 개인 득점에서 빠짐']],
  ['0.21.83', '2026.10.21', ['경기모드: 게임 사이에 나오던 노란색 휴식 카운트다운을 없앰. 경기가 끝나면 바로 다음 경기 \'시작 대기\'로 보임']],
  ['0.21.82', '2026.10.21', ['경기모드 휘슬이 경기 시간과 정확히 맞게 울리도록 고침. 화면이 잠깐 꺼지거나 소리가 멈췄다 돌아와도 남은 시간 기준으로 다시 맞춤']],
  ['0.21.81', '2026.10.21', ['경기모드: 진행자 화면 아래 \'경기 세팅 초기화\' 버튼으로 대진·경기 시간 설정을 처음부터 다시 할 수 있음 (진행한 경기와 골 기록이 있으면 두 번 확인한 뒤 함께 지움)']],
  ['0.21.80', '2026.10.21', ['경기모드: 게임마다 양 팀 선수 목록이 나오고, 이름을 누르면 그 선수 골로 기록됨. \'자책골\'을 누른 뒤 이름을 누르면 상대 팀 득점(자책)으로 기록됨', '경기모드: 아래 득점 기록 버튼을 누르면 그 골을 취소할 수 있음', '경기모드: 게임 시작 전에 왼쪽·오른쪽 팀 색을 바꿀 수 있고, 선수 목록도 따라 바뀜. 1라운드에서 바꾸면 2·3라운드 같은 순서 경기도 함께 바뀜']],
  ['0.21.78', '2026.10.21', ['홈 경기 카드의 경기 시간과 장소를 크게, 아이콘과 함께 보이게 함']],
  ['0.21.77', '2026.10.21', ['팀이 정해진 뒤부터 경기가 끝날 때까지 홈 화면에 공당·물당·주차 담당과 팀 명단이 바로 보임 (공지 이미지 대신 목록으로). 휴대폰에서는 \'팀 명단 보기\'를 누르면 팀별 명단이 뜸']],
  ['0.21.76', '2026.10.21', ['클럽 엠블럼을 디자인 곳곳에 넣음: 홈 경기 카드·지난 경기 카드·나의 출석 카드 배경, 드래프트 축구장 가운데, 운영진 표시, 내 정보 카드']],
  ['0.21.75', '2026.10.21', ['앱 디자인을 새로 바꿈: 어두운 바탕에 라임색 강조, 굵은 숫자 글꼴, 이모지 대신 선 아이콘', '홈 경기 카드·하단 메뉴·기록실·출석 카드를 새 디자인으로 정리함', '드래프트 화면: 어두운 축구장, 주장 카드 위쪽 팀 이름 영역 전체를 팀 색으로 표시']],
  ['0.21.72', '2026.10.21', ['운영진 화면(기록실·출석 관리·설정)에 기록 시트 원본으로 바로 가는 링크를 넣음', '설정 → 기록 시트 연동에서 시트 원본 주소와 웹 앱 주소를 바꿀 수 있음. 바꾸면 모든 운영진 기기에 함께 적용됨', '출석 기록은 이제 기록 시트에서만 읽음. 앱에 함께 올라가 있던 출석부 사본은 지움']],
  ['0.21.71', '2026.10.21', ['경기 기록을 구글 시트(기록 시트)에도 저장함. 운영진 기기에 연동 키를 넣으면 팀 구성·경기 결과·골·출석이 자동으로 시트에 쌓이고, 기록실 출석 현황은 시트 기록을 읽어 옴', '설정 → 기록 시트 연동에서 지금까지의 경기 기록과 출석부를 한 번에 시트로 옮길 수 있음']],
  ['0.21.70', '2026.10.21', ['아래 메뉴의 \'경기결과\' 이름을 \'기록실\'로 바꿈 (경기 결과 · 출석 현황)']],
  ['0.21.69', '2026.10.21', ['WDFS 출석부(2025·2026 시즌, 88경기)를 출석 현황에 기본으로 넣음. 따로 올리지 않아도 바로 반영됨']],
  ['0.21.68', '2026.10.21', ['출석 관리의 \'지난 출석 기록 올리기\'에서 출석부 엑셀(.xlsx) 파일을 바로 올릴 수 있음. 이름 뒤 생년월일·(M) 표시는 자동으로 빼고 맞추고, 아직 회원이 아닌 이름도 저장해 뒀다가 나중에 회원을 추가하면 이어짐']],
  ['0.21.67', '2026.10.20', ['공당·물당: 신청자는 자동으로 포함하고, 운영진이 정한 인원보다 신청자가 많으면 신청자 중에서, 모자라면 나머지 참가자 중에서 추첨해 확정함 (공당 먼저, 물당은 공당 제외). 물당 신청도 다시 할 수 있음', '드래프트 팀 색 고르기 버튼을 크게 키움', '운영진이 여러 명 들어오면 위쪽 운영진 박스에 이름이 하나씩 보임', '운영진 말풍선이 축구장 쪽(아래)으로 뜸']],
  ['0.21.65', '2026.10.20', ['화면마다 제각각이던 버튼식 메뉴를 \'상위 메뉴 → 하위 메뉴\' 모양으로 통일함 (예: 운영모드 회원 → 회원 관리 · 출석 관리, 일정 → 달력 · 목록, 공지 → 팀 공지 · 월간 일정표 · 신청 안내 글 · 알림 보내기, 경기결과 → 경기 결과 · 출석 현황)']],
  ['0.21.64', '2026.10.20', ['운영모드 회원 메뉴 표에 회원별 출석 횟수·출석률·최근 출석이 나옴. 출석 횟수를 누르면 참석한 경기 날짜를 볼 수 있음', '지난 출석 기록을 붙여넣기로 올릴 수 있음 (출석표, 날짜별 명단, 횟수 요약 형식)', '운영모드 화면 아래 \'경기 도구\' 줄을 없앰']],
  ['0.21.63', '2026.10.20', ['공당·물당 정하는 방식을 바꿈. 공당은 운영진이 먼저 지정하고, 물당은 공당을 뺀 경기 참가자 중에서 운영진이 정한 인원만큼 랜덤으로 추첨함']],
  ['0.21.62', '2026.10.20', ['경기결과 메뉴에 \'출석 현황\'을 추가함. 회원별 출석 수·출석률·최근 출석·연속 출석을 볼 수 있고, 이름을 누르면 출석한 날짜가 나옴 (운영모드는 회원 메뉴에서)', '모바일 팀원조정 화면에서도 채팅 내용 칸을 없애고 팀 현황을 더 넓게 보여줌', '채팅 입력할 때 화면이 들썩이지 않고 그대로 있고, 입력창만 키보드 위로 올라옴']],
  ['0.21.61', '2026.10.20', ['운영모드 두 번째 단계를 \'도우미 지정\'으로 바꿈. 주장 3명을 가로 카드로 크게 보여주고, 같은 화면에서 주차 추첨과 공당·물당 지정까지 바로 할 수 있음', '버튼 크기와 색을 정리해 누를 곳이 더 잘 보이게 함']],
  ['0.21.60', '2026.10.20', ['주차 추첨, 공당·물당, 신청자 관리, 달력 등 배경과 글씨색이 비슷해 잘 안 보이던 곳을 모두 찾아 글씨가 잘 보이게 고침 (특히 다크 모드)']],
  ['0.21.57', '2026.10.19', ['신청 현황 명단에서 선발자와 대기자를 확실히 나눠 보여줌. 선발은 초록, 대기는 회색으로 표시하고 그 사이에 \'여기까지 선발\' 구분선을 넣음']],
  ['0.21.56', '2026.10.19', ['홈 경기 카드의 \'신청 현황 보기\'를 노란 버튼으로 바꿔 더 눈에 띄게 함']],
  ['0.21.55', '2026.10.16', ['드래프트 중에도 아래 메뉴가 바뀌지 않고 항상 홈·일정·경기모드·경기결과·내 정보로 고정됨. 드래프트 방은 오른쪽 위 버튼으로 들어감 (주장 Ⓒ 드래프트, 참관자 👀 참관)']],
  ['0.21.54', '2026.10.16', ['차례가 넘어갈 때 축구공이 땅을 차고 포물선으로 날아가 다음 팀 카드 가운데에 착지한 뒤 다시 통통 튀도록 자연스럽게 바꿈', '드래프트 화면 위쪽의 단계·주장 정보 바를 없애고 그만큼 축구장과 카드를 여유롭게 배치함']],
  ['0.21.53', '2026.10.16', ['차례 표시 NOW 대신, 차례인 팀 카드 위에서 축구공이 통통 튐. 차례가 넘어가면 공이 다음 팀으로 패스됨']],
  ['0.21.52', '2026.10.16', ['드래프트 중 축구장 안의 검은 박스를 없애서 순번·선수 목록·선택 버튼이 축구장 위에 바로 보임']],
  ['0.21.51', '2026.10.16', ['차례 표시를 \'차례 · 내 차례!\' 대신 주장 카드 오른쪽 위에 깜빡이는 NOW로 바꿈', '주장 카드에서 위쪽 정보와 선택된 선수 사이 구분선을 더 선명하게 함', '모바일 드래프트 화면에서 채팅 내용 칸을 없애고(💬 아이콘으로 보기) 그만큼 화면을 넓혀, 스크롤 없이 한 화면에 모두 보임']],
  ['0.21.50', '2026.10.16', ['채팅 말풍선이 항상 맨 위에 떠서 축구장·카드·채팅창 등 다른 요소에 가려지지 않음']],
  ['0.21.49', '2026.10.16', ['드래프트 선수 목록 박스 크기를 고정함. 남은 인원이 바뀌어도 박스 크기는 그대로', '선수 아이콘은 팀에 들어간 아이콘보다 살짝 큰 고정 크기로 보임']],
  ['0.21.48', '2026.10.16', ['PC 운영모드 일정 메뉴의 달력이 화면 아래까지 길게 늘어나지 않고 적당한 크기로 보임', '경기 상세의 회차·시간·신청 날짜 입력칸이 좁게 찌그러지던 문제를 고침']],
  ['0.21.47', '2026.10.16', ['PC 드래프트 화면에서 주장 카드에 들어간 선수 이름을 크게 키움. 유니폼 위로 넘쳐도 테두리 글씨라 잘 보임']],
  ['0.21.46', '2026.10.16', ['드래프트 선수 아이콘을 머리 없는 반팔 유니폼 모양으로 단순하게 바꿈. 안 뽑힌 선수는 흰 유니폼, 뽑히면 팀색 유니폼', '이름이 길어도 잘리지 않게 글자 크기가 자동으로 맞춰짐']],
  ['0.21.45', '2026.10.16', ['드래프트 선수 아이콘을 사람 상반신 모양으로 바꾸고, 뽑히면 팀색 훈련 조끼를 입음. 남은 인원에 맞춰 축구장을 꽉 채우는 크기로 보임', '확정된 지명 되돌리기는 운영진만 할 수 있음', '축구장 위에 운영진 박스를 주장 카드처럼 두고, 그 안에 되돌리기·확정·진행 메뉴 버튼을 몸', '마지막 선수가 배치돼도 자동으로 넘어가지 않고 그대로 멈춤. 운영진이 드래프트 확정을 눌러야 끝나요']],
  ['0.21.44', '2026.10.16', ['주장으로 지정되면 주장 코드 없이 내 이름으로 로그인만 해도 화면 위에 Ⓒ 드래프트 입장 버튼이 보임', '띄어쓰기 등으로 이름이 조금 달라도 같은 사람이면 주장으로 알아봄']],
  ['0.21.43', '2026.10.16', ['드래프트 이름표가 사람 상체 모양으로 바뀌고 몸통에 이름이 적힘. 팀에 뽑히면 그 팀 색 조끼를 입은 모습으로 바뀜']],
  ['0.21.42', '2026.10.16', ['[운영진] 회원 관리에 같은 이름 회원이 있으면 "한 사람으로 합치기"가 뜸. 신청·팀·경기 기록·골/도움·연락처·로그인 비밀번호까지 한 사람으로 합쳐짐', '앞으로는 띄어쓰기나 (게) 표시만 다른 이름도 같은 회원으로 찾아서 중복이 생기지 않음']],
  ['0.21.41', '2026.10.16', ['[운영진] 드래프트가 끝난 뒤 "드래프트 다시하기"로 주장·팀 색은 그대로 두고 순번 정하기부터 다시 할 수 있음', '[운영진] 월간 일정표 화면을 팀 공지 화면과 같은 배치(왼쪽 입력·시안·글꼴, 오른쪽 미리보기)로 맞춤']],
  ['0.21.40', '2026.10.16', ['드래프트 남은 선수 이름표에 사람 아이콘이 붙음(이름 글자 크기는 그대로)']],
  ['0.21.39', '2026.10.16', ['드래프트 화면을 간단하게: "○○ 주장 차례"·"직전 지명" 안내를 없애고, 지명 순서를 팀 색 동그라미로 보임. 지금 차례 동그라미가 크게 빛나요']],
  ['0.21.38', '2026.10.16', ['드래프트에서 차례인 팀 카드가 굵은 노란 테두리와 깜빡이는 빛으로 크게 강조되고, 다른 팀 카드는 흐리게 보임']],
  ['0.21.37', '2026.10.16', ['드래프트에서 주장이 선수를 고르면 이름표가 남은 선수 명단에서 날아와 그 팀 카드 안으로 쏙 들어감', '드래프트 참관자로 지정된 회원이 PC에서도 드래프트를 실시간으로 볼 수 있음']],
  ['0.21.36', '2026.10.16', ['신청 현황 표를 순위순과 신청순으로 바꿔 볼 수 있음']],
  ['0.21.35', '2026.10.16', ['신청 현황 표의 제목과 내용 칸 정렬을 맞춤(PC에서는 표 폭도 알맞게 줄임)']],
  ['0.21.34', '2026.10.16', ['신청 현황을 표로 보임: 신청순 · 이름 · 신청 시각 · 순위 · 상태(선발/대기). 취소한 사람과 마감 후 취소한 사람은 표 아래에 따로 보임']],
  ['0.21.33', '2026.10.16', ['홈 경기 카드의 "신청 인원"이나 일정 카드의 신청 인원을 누르면 지금 신청 현황(선발·대기)을 볼 수 있음']],
  ['0.21.32', '2026.10.16', ['팀 운영진은 신청 0순위가 아님. 0순위는 그 경기의 구장 예약자(신청 시)와 경기 운영자만']],
  ['0.21.31', '2026.10.16', ['PC 화면에서 메뉴가 위쪽 가로 메뉴로 바뀌고, 내용은 화면 가운데에 보임']],
  ['0.21.30', '2026.10.16', ['[운영진] 공지 포스터 시안을 완전히 새로 만듦: 클래식·매거진·티켓·스플릿·전광판·타이포 6가지 구성에 색 조합 8가지', '[운영진] "🎲 새 시안 보기"를 누를 때마다 구성·색·글꼴을 새로 섞은 시안 5개가 나옴', '[운영진] 월간 일정표도 클래식·달력·리스트·전광판·타이포 시안과 글꼴을 골라 만들 수 있음']],
  ['0.21.29', '2026.10.16', ['[운영진] 회원 관리에서 운영진 체크 대신 회원 유형(운영진·특별회원·정회원·장불회원·게스트)으로 고르도록 바꿈', '운영모드는 운영진과 특별회원만 들어갈 수 있음. 운영진은 지금처럼 신청 0순위']],
  ['0.21.28', '2026.10.16', ['[운영진] 공지 포스터 글꼴을 페이퍼로지·에스코어드림·프리텐다드·나눔고딕·나눔명조·나눔손글씨(펜·붓) 중에서 고를 수 있음. "디자인 추천"을 고르면 디자인마다 어울리는 글꼴이 자동으로 들어감', '포스터 글꼴은 필요한 것만 그때그때 받아서 더 빨리 그려짐']],
  ['0.21.27', '2026.10.16', ['[운영진] 공지 메뉴 맨 위에서 엘리베이터 비밀번호와 공지사항(최대 3줄)을 입력하면 포스터에 바로 반영됨. 팀 색이 정해지기 전에도 미리 입력할 수 있음', '[운영진] 공지 포스터 디자인을 스타디움·나이트·클린·팀 컬러 4가지 중에서 골라 배포할 수 있음']],
  ['0.21.26', '2026.10.16', ['디자인 다듬기: 운영모드 버튼은 운영진에게만 보이고, 회원은 내 정보 맨 아래에서 들어갈 수 있음', 'PC 홈의 MATCH REVIEW에 지난 경기 9경기 결과가 한눈에 보임', '신청자 보기에서 내 상태가 색으로 구분되고, 대기자는 대기 순번과 순위로 보임', '경기모드에서 고를 경기가 없을 때 불필요한 선택 칸을 숨김', '[운영진] 신청자 표의 순위 규칙 설명을 접어 두고, 당번 요약과 달력 범례가 휴대폰에서 깔끔하게 보임']],
  ['0.21.25', '2026.10.16', ['일정 카드의 "📅 캘린더에 추가"로 경기 일정을 아이폰·구글 캘린더에 넣을 수 있음(경기 2시간 전 알림)', '[운영진] 신청자 직접 추가 때 회원 명단에 없는 이름은 "게스트로 추가" 버튼으로 바로 넣을 수 있음', '공지 이미지 저장 파일명에 날짜와 회차가 들어감']],
  ['0.21.24', '2026.10.16', ['전체 코드를 다시 점검해 쓰지 않는 코드를 정리하고 더 가볍고 빠르게 만듦', '[중요] 경기 운영자가 지정되지 않은 경기에서 신청 인원이 0명으로 보이거나 신청 확정 시 명단이 비는 문제를 고침', '로그인 전에 신청한 뒤 로그인해도 내 신청이 그대로 이어짐. 이름 나중에 입력하기도 정상 동작함', '대기자는 순위(1→2→3순위) 순서로 번호가 매겨짐. 대기 상태에서는 마감 후에도 대기 취소를 할 수 있음', '신청자 보기 맨 위에 내 선발·대기 순번이 보임', '드래프트에서 내 차례가 되면 진동과 안내가 뜸', '경기 타이머·휘슬·사다리를 모든 기기에서 서버 시각 기준으로 맞춤', '경기모드에서 휘슬 켜기/끄기가 진행 중인 경기에도 바로 적용되고, 시작 버튼을 두 번 눌러도 한 번만 시작됨', '경기모드 중에는 화면을 당겨도 새로고침되지 않음', '사용 설명서 용량을 약 40% 줄임']],
  ['0.21.23', '2026.10.16', ['경기모드 크게 보기를 태블릿에서도 스마트폰 화면을 그대로 확대한 모습으로 보임']],
  ['0.21.22', '2026.10.16', ['[운영진] 주장 지정·드래프트·밸런스 조정 단계에서 "신청 단계" 또는 "주장 지정 단계"로 되돌릴 수 있음. 신청 단계로 되돌리면 신청자 명단을 다시 고칠 수 있음']],
  ['0.21.21', '2026.10.16', ['[운영진] 신청자 목록을 순위순과 신청순으로 바꿔 볼 수 있음']],
  ['0.21.20', '2026.10.16', ['신청 인원을 "전체 신청 인원 / 정원"으로 보임. 정원이 차도 대기자까지 합친 전체 인원이 보임']],
  ['0.21.19', '2026.10.15', ['[운영진] 경기진행 화면에서 1~9경기 대진(맞붙는 팀)을 경기마다 바꿀 수 있음. 끝난 경기는 골 기록도 함께 옮겨짐']],
  ['0.21.18', '2026.10.15', ['[운영진] 드래프트에서 사다리·카드로 정해진 순번을 첫 지명 전까지 직접 바꿀 수 있음']],
  ['0.21.17', '2026.10.15', ['구장 예약자는 직접 참가 신청을 해야 0순위로 들어감. 신청하지 않으면 신청자 명단에 나오지 않음']],
  ['0.21.16', '2026.10.15', ['[운영진] 신청자 표에서 신청을 언제든 삭제할 수 있음(마감 후에도, 3순위 기록 없이)', '[운영진] The Base 구장 신청자의 0~3순위를 직접 바꿀 수 있음. 순위 칸을 눌러 고르고, 자동 계산으로 되돌릴 수도 있음']],
  ['0.21.15', '2026.10.02', ['크게 보기에서 시계를 화면 가득 가장 크게 보여 주도록 배치를 바꿈']],
  ['0.21.14', '2026.10.02', ['크게 보기 화면이 일부 폰에서 모양 없이 나오던 문제를 고침', '업데이트 직후 화면 스타일이 옛 버전으로 남지 않도록 자동으로 다시 받음']],
  ['0.21.13', '2026.10.02', ['경기모드 "⛶ 크게 보기": 점수와 시간을 화면 가득 크게 보여 주고, 휴대폰을 가로로 돌려 쓸 수 있음']],
  ['0.21.12', '2026.10.02', ['[운영진] 기본 알림(신청 오픈·마감 임박·경기 당일·대기→선발·주장 지정·팀 발표)도 자동 알림 목록에서 고치거나 끄고 지울 수 있음', '받은 알림을 하나씩 또는 모두 지울 수 있음']],
  ['0.21.11', '2026.10.02', ['[운영진] 알림 보내기의 회원 목록을 ㄱ~ㅎ 탭으로 나눠 보임 (선택됨 탭, 탭별 모두 선택·해제)']],
  ['0.21.10', '2026.10.02', ['오른쪽 위 🔔에서 받은 알림을 모아 볼 수 있음', '[운영진] 알림 보내기 화면을 발송 그룹 · 회원 목록 · 메시지로 나눔', '[운영진] 자동 알림: 내용·대상·보내는 때(특정 날짜, 또는 경기마다 신청 오픈·마감·경기 시작 몇 시간 전후)를 정해 두면 자동으로 보냄']],
  ['0.21.9', '2026.10.02', ['[운영진] 공지 메뉴의 "알림 보내기"에서 전체·신청자·참가자·공당·물당·주차 신청자 또는 원하는 회원만 골라 알림을 보낼 수 있음']],
  ['0.21.8', '2026.10.02', ['휴대폰 알림: 신청 오픈, 마감 임박, 대기→선발, 주장 지정, 팀 발표, 경기 당일, 운영진 공지 (내 정보에서 켜고 종류별로 고를 수 있음)']],
  ['0.21.7', '2026.10.02', ['운영모드를 쓰다가 앱을 닫고 다시 열면, 운영모드가 꺼지고 항상 홈에서 시작함']],
  ['0.21.6', '2026.10.02', ['[운영진] 예전에 취소했는데 남아 있던 주차·공당·물당 기록을 신청자 화면에서 한 번에 정리할 수 있음']],
  ['0.21.5', '2026.10.02', ['신청을 취소하거나 신청자 명단에서 빠지면 주차·공당·물당 신청과 지정도 자동으로 취소됨']],
  ['0.21.4', '2026.10.02', ['[운영진] 신청자 목록에 본인 신청 · 운영진 추가 · 카톡 반영을 구분해서 보임', '업데이트 내용이 앱을 열 때 자동으로 뜨지 않음(내 정보 → 업데이트 내용에서 볼 수 있음)']],
  ['0.21.3', '2026.10.02', ['[운영진] 신청자를 직접 추가할 때 회원 명단에 없는 이름은 막고, 게스트는 이름 뒤에 (게)를 붙여야 추가됨', '[운영진] 직접 추가하면 새로고침 없이 바로 목록에 반영됨']],
  ['0.21.2', '2026.10.02', ['[운영진·베타] 카톡 투표 참여자 화면 캡처를 여러 장 올리면 이름을 자동으로 읽어서 신청 순서에 반영함']],
  ['0.21.1', '2026.10.02', ['[운영진·베타] 카톡 투표 명단을 붙여넣으면 회원과 자동으로 맞춰 신청 순서에 한 번에 반영함', '[운영진·베타] 직접 바꾼 순서를 "실제 신청 순서"로 되돌리는 버튼', '[회원] 신청자 보기는 신청한 순서대로, 순위 표시는 The Base 구장에서만 보임', '[운영진] 경기 메뉴는 진행이 시작된 다음 경기를 먼저 보여 주고, 신청자 현황에 공당·물당 신청이 보임', '앱을 새로 열면 항상 홈에서 시작함']],
  ['0.21', '2026.10.02', ['[운영진] 베타테스트 기간에는 신청자 순번을 바꿀 수 있음(설정 → 서비스 상태에서 정식 오픈하면 잠김)', '경기모드 "일정 경기"에서 경기 일정을 직접 고를 수 있음. 다음 경기는 시작 1시간 전부터, 지난 경기는 끝나고 1시간까지만 고를 수 있음', '[운영진] 로딩 화면 배경 사진을 최대 5장까지 올리면, 앱을 열 때마다 무작위로 보임', '배경 사진은 전체를 어둡게 깔아서 엠블럼과 글자가 또렷함', '사진 속 주인공이 가운데 엠블럼에 가리지 않게, 사진 크기와 위치를 자동으로 맞춤']],
  ['0.20', '2026.10.02', ['[운영진] 회원 관리 표에 스프레드시트처럼 열마다 정렬(오름·내림차순)과 값 골라 보기 필터를 넣음']],
  ['0.19', '2026.10.02', ['베타테스트 대비 전체 최적화: 다시 열 때 화면·스타일·앱 파일을 폰 저장본에서 바로 불러와 훨씬 빨라짐', '서버 연결 준비를 앱 시작과 동시에 해서 첫 화면이 빨라짐', '데이터가 한꺼번에 들어와도 화면을 한 번만 다시 그려서 더 부드러워짐', '쓰지 않는 코드와 화면 스타일을 정리하고 엠블럼 이미지를 가볍게 줄임', '드래프트 화면 아래 채팅 기록 글자가 겹쳐 보이던 문제를 고침']],
  ['0.18', '2026.10.01', ['업데이트 내용을 내 정보에서 확인할 수 있음', '로딩 화면은 앱을 처음 열 때만 보이고, 새로고침은 바로 됨']],
  ['0.17', '2026.10.01', ['신청 순번을 서버에 도착한 시각(1/1000초)으로 정함. 폰 시계나 조작으로 바꿀 수 없음', '마감 시각 이후에 도착한 신청은 인정되지 않음', '앱이 데이터를 폰에 저장해 두고 바뀐 것만 받아서 더 빠르고 가벼워짐']],
  ['0.16', '2026.10.01', ['앱을 열 때 클럽 엠블럼 로딩 화면', '경기모드 "직접 설정": 일정 없이 팀·경기 수·시간을 정해 경기 진행과 결과 정리', '운영모드 비밀번호 변경', '드래프트 참관자 지정', '연습 데이터를 항목별로 지우기']],
  ['0.15', '2026.10.01', ['NEXT MATCH 카드 배경을 풋살장으로 바꿈']],
  ['0.14', '2026.10.01', ['신청하기 버튼을 NEXT MATCH 카드 바로 아래로 옮겨, 홈 화면이 가려지지 않음', '폰 크기에 맞춰 홈 화면 크기가 자동으로 조절돼서 신청 버튼이 항상 바로 보임']],
  ['0.13', '2026.10.01', ['홈·운영·경기모드 화면에서 겹치는 정보를 정리함']],
  ['0.12', '2026.10.01', ['경기 추가 때 장소를 목록에서 고르거나 직접 입력', '정식 출시 전이라 버전을 0.x로 표기함']],
];
/* 로딩 배경 자동 구성: 세로 화면(9:16)에 맞추고, 사진 속 주인공(윤곽이 몰린 곳)이 가운데 엠블럼 자리(세로 36~64%)를 피하도록 배치 */
function composeBootBg(im) { const W = 1080, H = 1920; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
  const sw = 96, sh = Math.max(8, Math.round(96 * im.height / im.width)); const t = document.createElement('canvas'); t.width = sw; t.height = sh; const tc = t.getContext('2d'); tc.drawImage(im, 0, 0, sw, sh);
  const d = tc.getImageData(0, 0, sw, sh).data; const Lm = new Float32Array(sw * sh); for (let i = 0; i < sw * sh; i++) Lm[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
  const E = []; for (let y = 1; y < sh - 1; y++) for (let x = 1; x < sw - 1; x++) { const i = y * sw + x; E.push([Math.abs(Lm[i + 1] - Lm[i - 1]) + Math.abs(Lm[i + sw] - Lm[i - sw]), x / sw, y / sh]) }
  E.sort((a, b) => b[0] - a[0]); const top = E.slice(0, Math.max(10, Math.round(E.length * .12))); let sx = 0, sy = 0, sg = 0; top.forEach(([g, x, y]) => { sx += g * x; sy += g * y; sg += g }); const fx = sg ? sx / sg : .5, fy = sg ? sy / sg : .5;
  // 배경: 같은 사진을 화면 가득 채우고 강하게 흐리게(작게 줄였다가 키움)
  const cov = Math.max(W / im.width, H / im.height); const bl = document.createElement('canvas'); bl.width = 27; bl.height = 48; const bc = bl.getContext('2d'); bc.imageSmoothingQuality = 'high';
  const bw = im.width * cov * bl.width / W, bh = im.height * cov * bl.height / H; bc.drawImage(im, (bl.width - bw) / 2, (bl.height - bh) / 2, bw, bh); c.drawImage(bl, 0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, 0, W, H);
  // 본 사진: 가로 사진은 폭에 맞춰 통째로, 세로 사진은 폭에 맞춘 뒤 위아래를 잘라서 — 주인공을 위쪽(24%) 또는 아래쪽(78%)에 둠
  let s = W / im.width; if (im.height * s > H * 1.6) s = H * 1.6 / im.height; const fw = im.width * s, fh = im.height * s; const X = Math.max(W - fw, Math.min(0, W / 2 - fx * fw));
  const target = (fy < .5 ? .24 : .78) * H; const T = fh <= H ? Math.max(0, Math.min(H - fh, target - fy * fh)) : Math.max(H - fh, Math.min(0, target - fy * fh));
  if (fw < W) c.drawImage(im, (W - fw) / 2, T, fw, fh); else c.drawImage(im, X, T, fw, fh);
  // 본 사진 위아래 경계를 부드럽게
  if (fh < H) { const fade = 90; if (T > 0) { const g = c.createLinearGradient(0, T, 0, T + fade); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, T, W, fade) }
    if (T + fh < H) { const g = c.createLinearGradient(0, T + fh - fade, 0, T + fh); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, T + fh - fade, W, fade) } }
  return { cv, fx, fy, T, fh } }
function bootBgs() { const m = S.meta || {}; const out = []; Object.keys(m).filter(k => /^bootbg(_\d+)?$/.test(k)).sort().forEach(k => { if (m[k]?.img) out.push({ id: k, img: m[k].img, at: m[k].at || 0 }) }); return out.slice(0, 5) }
