/* ───────── member application ───────── */
/* ───────── applications (reserve first, name later; priority tiers) ───────── */
const TIER = ['0순위', '1순위', '2순위', '3순위', '4순위'];
/* 0.6.138 게스트는 모든 회원 뒤(4순위). 이미 치른 경기의 순위 표시는 바뀌지 않게 이 날짜 이후 경기부터 */
const GUEST_LAST_FROM = '2026-12-22'; function guestLast(s, pid) { return !!pid && String(s?.date || '') >= GUEST_LAST_FROM && mstatus(S.players[pid]) === 'guest' }
const tierCls = t => 't' + Math.min(t, 3); // 4순위는 3순위와 같은 색
const tsMs = v => v == null ? null : typeof v === 'number' ? v : v.toMillis ? v.toMillis() : v.seconds ? v.seconds * 1000 + (v.nanoseconds || 0) / 1e6 : +v;
function qTime(d) { const v = d.at; const a = v && v.seconds != null ? v.seconds * 1000 + (v.nanoseconds || 0) / 1e6 : tsMs(v); return a ?? (+d.tap || 0) } // 공식 순번 = 서버에 도착한 시각(마이크로초 단위, 조작 불가)
function queueApps(s) { const q = S.q?.[s?.date]; if (!q) return []; const open = s.applyOpen ? new Date(s.applyOpen).getTime() : null, close = s.applyClose ? new Date(s.applyClose).getTime() : null;
  return Object.entries(q).map(([id, d]) => ({ k: 'q' + id, q: id, pid: d.pid || null, uid: d.uid, at: qTime(d), srv: true })).filter(a => (!open || a.at >= open) && (!close || a.at <= close)) }
function ensureQueues() { if (!S.store) return; S.qUn ??= {}; S.q ??= {}; const want = new Set(Object.keys(S.sessions).filter(id => ['apply', 'captain'].includes(S.sessions[id].stage) && id >= today()));
  for (const id of Object.keys(S.qUn)) if (!want.has(id)) { try { S.qUn[id]() } catch { } delete S.qUn[id]; delete S.q[id] }
  for (const id of want) if (!S.qUn[id]) S.qUn[id] = S.store.watchCol(sp(id) + '/q', docs => { const o = {}; docs.forEach(d => { const { id: di, ...r } = d; o[di] = r }); S.q[id] = o; renderSoon() }, { est: true }, () => { }) }
function appsOf(s) { const qa = queueApps(s); if (qa.length) { const qp = new Set(qa.map(a => a.pid).filter(Boolean)); const base = Array.isArray(s.apps) ? s.apps : appsOf0(s).filter(a => !qp.has(a.pid)); /* 0.6.145 확정했다가 신청 단계로 되돌린 경기: 확정 명단(시각 없음) 대신 실제 신청 기록의 시각·순번을 씀 */ return appsOf0({ ...s, apps: [...base, ...qa] }) } return appsOf0(s) }
function appsOf0(s) { if (Array.isArray(s.apps)) { const seen = new Set(); return s.apps.filter(a => a && typeof a === 'object').map((a, i) => ({ a, i })).sort((x, y) => ((x.a.at || 0) - (y.a.at || 0)) || (x.i - y.i)).map(x => x.a).filter(a => { if (!a.pid) return true; if (seen.has(a.pid)) return false; seen.add(a.pid); return true }).map((a, i) => ({ a, i })).sort((x, y) => { const O = s.appOrder; if (!Array.isArray(O) || !O.length) return x.i - y.i; const rx = O.indexOf(x.a.k), ry = O.indexOf(y.a.k); return (rx < 0 ? O.length + x.i : rx) - (ry < 0 ? O.length + y.i : ry) }).map(x => x.a) } return [...(s.applicants || []), ...(s.waitlist || [])].map((pid, i) => ({ k: 'L' + i, pid, at: 0 })) }
// The Base(용산) 경기는 순위를 따로 매겨요: 1순위(미참여)·3순위(마감 후 취소)는 '직전 용산 경기' 기준
// 순위용 이전 경기 명단: 팀이 짜였으면 팀 명단, 아직 경기 전이어도 인원이 확정(신청 마감·확정)됐으면 그 명단을 써요
function rosterOf(id) { const x = S.sessions[id]; if (!x) return []; const tp = KEYS.flatMap(k => teamPlayers(x, k)); if (tp.length) return tp; if ((x.applicants || []).length) return x.applicants.filter(p => S.players[p]);
  if (x.stage === 'apply' && x.applyClose && nowS() >= dt(x.applyClose).getTime() && hasApps(x)) { try { return classify(x).sel.map(r => r.pid) } catch { } } return [] }
function prevSessionId(s) { const ids = Object.keys(S.sessions).filter(id => id < s.date && (!isBase(s) || isBase(S.sessions[id]))).sort().reverse(); return ids.find(id => rosterOf(id).length) || null }
// 0.5.0부터 경기 운영자는 신청을 다 받은 뒤(마감 후) 참가자 중에서 운영진이 지정해요 → 자동 신청·0순위 없음. 그 전에 신청이 열린 경기는 예전 규칙(운영자 자동 0순위) 그대로
const OPS_RULE_AT = '2026-11-29T00:00'; function opsAuto(s) { return !!(s && s.applyOpen && s.applyOpen < OPS_RULE_AT) }
function opsLocked(s) { return false; /* 0.6.121 신청 마감 전에도 경기 운영자를 지정할 수 있음 */ return !opsAuto(s) && s.stage === 'apply' && !!s.applyClose && nowS() < dt(s.applyClose).getTime() } // 신청 마감 전에는 경기 운영자를 정하지 않음
function staffSet(s) { return new Set([...(s.p0 || []), ...(opsAuto(s) ? s.ops || [] : [])]) } // 0순위: 그 경기의 구장 예약자(직접 신청 시)만 (예전 경기는 경기 운영자도)
function autoIds(s) { return opsAuto(s) ? [...new Set([...(s.ops || [])])].filter(id => S.players[id]) : [] } // 구장 예약자는 직접 신청해야 0순위(0.21.17)
function opsPool(s) { const L = s.stage === 'apply' && hasApps(s) ? classify(s).sel.map(r => r.pid) : (s.applicants || []); return [...new Set(L)].filter(p => p && S.players[p]) }
function opsPickChips(s) { const P = opsPool(s); if (!P.length) return ''; const on = new Set(s.ops || []); return `<div class="opchips" role="group" aria-label="참가자에서 고르기">${P.map(p => `<button type="button" class="chip ${on.has(p) ? 'on' : ''}" data-act="opspick" data-id="${p}" aria-pressed="${on.has(p)}">${esc(pname(p))}</button>`).join('')}</div>` }
function roleOf(s, id) { return (s.p0 || []).includes(id) ? '구장 예약자' : (s.ops || []).includes(id) ? '경기 운영자' : '' }
async function namesToIds(txt) { const out = []; for (const nm of (txt || '').split(/[,，、\n]+/).map(x => x.trim()).filter(Boolean)) { const id = await ensurePlayer(nm); if (id && !out.includes(id)) out.push(id) } return out }
function idsToNames(ids) { return (ids || []).map(id => S.players[id]?.name).filter(Boolean).join(', ') }
const CL_CACHE = new WeakMap();
function classify(s) { const key = S.q?.[s?.date]; const c = s && CL_CACHE.get(s); if (c && c.q === key && c.p === S.players && c.ss === S.sessions && c.m === S.matches) return c.r; const r = classify0(s); if (s) CL_CACHE.set(s, { q: key, p: S.players, ss: S.sessions, m: S.matches, r }); return r }
function classify0(s) {
  const apps = appsOf(s); const prev = prevSessionId(s); const played = prev ? new Set(rosterOf(prev)) : null; const staff = staffSet(s); const late = lateSet(s);
  const base = isBase(s); const applied = new Set(apps.map(a => a.pid).filter(Boolean));
  const autos = (base ? autoIds(s) : []).filter(id => !applied.has(id)).map(id => ({ k: 'auto-' + id, pid: id, auto: true, n: 0, tier: 0 }));
  const ov = (base && s.tierOv) || {};
  const rows = [...autos, ...apps.map((a, i) => { const t0 = !base ? (guestLast(s, a.pid) ? 4 : a.pid && late.has(a.pid) ? 3 : 2) : a.tier != null ? a.tier : !a.pid ? 2 : staff.has(a.pid) ? 0 : guestLast(s, a.pid) ? 4 : late.has(a.pid) ? 3 : (played && !played.has(a.pid)) ? 1 : 2; const o = ov[a.k]; const has = base && [0, 1, 2, 3, 4].includes(o); return { ...a, n: i + 1, tier0: t0, tierOv: has, tier: has ? o : t0 } })];
  const lp = prevAnyId(s); const fd = id => id ? `${+id.slice(5, 7)}/${+id.slice(8, 10)}` : '';
  const why0 = r => { if (r.auto) return '이 경기 경기 운영자라 자동으로 신청되고 0순위.'; if (!base) return guestLast(s, r.pid) ? '게스트라서 회원 다음, 맨 뒤로 밀림.' : r.pid && late.has(r.pid) ? `직전 경기(${fd(lp)})에서 신청 마감 후 취소해서 맨 뒤로 밀림.` : '이 구장은 순위 없이 신청한 순서대로 선발함.';
    if (!r.pid) return '이름을 아직 넣지 않아 선착순(2순위)으로 봄.'; if (staff.has(r.pid)) return (s.p0 || []).includes(r.pid) ? '이 경기 구장 예약자이고 직접 신청해서 0순위. 정원과 상관없이 선발됨.' : '이 경기 경기 운영자라 0순위. 정원과 상관없이 선발됨.';
    if (guestLast(s, r.pid)) return '게스트라서 4순위(회원 다음, 맨 뒤).'; if (late.has(r.pid)) return `직전 경기(${fd(lp)})에서 신청 마감 후 취소해서 3순위(회원 중 맨 뒤).`; if (!prev) return '직전 용산 경기 기록이 없어 선착순(2순위).';
    return played.has(r.pid) ? `직전 용산 경기(${fd(prev)})에 참가해서 선착순(2순위).` : `직전 용산 경기(${fd(prev)})에 참가하지 않아 1순위.` };
  rows.forEach(r => { r.why0 = why0(r); r.why = r.tierOv ? `운영진이 ${TIER[r.tier]}로 직접 정함. (자동 계산이면 ${TIER[r.tier0]}: ${r.why0})` : r.why0 });
  const cap = s.capacity || Infinity; const sel = new Set();
  for (const t of [0, 1, 2, 3, 4]) for (const r of rows) if (r.tier === t && ((t === 0 && base) || sel.size < cap)) sel.add(r.k);
  rows.forEach(r => r.sel = sel.has(r.k)); const wait = rows.filter(r => !r.sel).sort((a, b) => a.tier - b.tier || a.n - b.n); wait.forEach((r, i) => r.wn = i + 1);
  return { rows, sel: rows.filter(r => r.sel).sort((a, b) => a.tier - b.tier || a.n - b.n), wait, prev, base };
}
function appTotal(s) { const c = appCounts(s); return c.sel + c.wait }
function hasApps(s) { return Array.isArray(s.apps) || autoIds(s).length > 0 || queueApps(s).length > 0 }
function appCounts(s) { if (!hasApps(s) || s.stage !== 'apply') return { sel: (s.applicants || []).length, wait: (s.waitlist || []).length }; const c = classify(s); return { sel: c.sel.length, wait: c.wait.length } }
function myApp(s) { const uid = myUid(), me = myPid(); return appsOf(s).find(a => me ? (a.pid === me || (!a.pid && a.uid && a.uid === uid)) : (!a.pid && a.uid && a.uid === uid)) || (me && autoIds(s).includes(me) ? { k: 'auto-' + me, pid: me, auto: true } : null) }
function applyState(s) { const me0 = myPid(); if (me0 && s.stage === 'apply' && isBase(s) && autoIds(s).includes(me0)) return { k: 'in', auto: true, tier: 0, role: roleOf(s, me0) }; const a = myApp(s); if (!a) return { k: 'none' }; if (s.stage !== 'apply') { if ((s.applicants || []).includes(a.pid)) return { k: 'in', tier: null }; return { k: 'wait', n: (s.waitlist || []).indexOf(a.pid) + 1 } }
  const r = classify(s).rows.find(x => x.k === a.k); if (!r) return { k: 'none' }; return r.sel ? { k: 'in', tier: r.tier, n: r.n, noname: !a.pid, key: a.k, auto: !!r.auto, role: roleOf(s, a.pid) } : { k: 'wait', n: r.wn, order: r.n, tier: r.tier, noname: !a.pid, key: a.k } }
function cdTxt(ms) { if (!(ms > 0)) return '00:00:00'; const s = Math.ceil(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return d ? `${d}일 ${p2(h)}:${p2(m)}:${p2(x)}` : `${p2(h)}:${p2(m)}:${p2(x)}` }
function apListBtn(s) { return `<button class="aplist" data-act="applist" data-id="${s.date}"><small>신청 현황</small><b>${appTotal(s)}${s.capacity ? `<em>/${s.capacity}</em>` : ''}</b><i>보기 ›</i></button>` }
function applyBox(s, compact, inHero) {
  const st = sStatus(s); const a = applyState(s); const c = appCounts(s);
  const nameBtn = a.noname ? `<button class="btn sm primary" data-act="appname" data-id="${s.date}">이름 입력하기</button>` : '';
  if (st.k === 'soon') { const om = new Date(s.applyOpen).getTime(); const od = new Date(om); const sameDay = od.toDateString() === new Date(nowS()).toDateString(); return `<div class="apbig soon"><div class="aptop">${sameDay ? `<small>신청 오픈까지</small><b class="apcd" data-cd="${om}">${cdTxt(om - nowS())}</b>` : `<small>신청 오픈</small><b class="apcd apday">${od.getMonth() + 1}.${od.getDate()} (${DOW[od.getDay()]}) ${p2(od.getHours())}:${p2(od.getMinutes())}</b>`}</div><button class="applybtn soonbtn" disabled>${(s.applyOpen || '').slice(11, 16)} Open${s.capacity ? ` · 정원 ${s.capacity}명` : ''}</button></div>` }
  if (a.k === 'in' && a.auto) return `<div class="applied"><span>✓ 자동 신청 · 0순위<small>${a.role}(으)로 자동 참가 신청돼 있음. 빠지려면 운영진에게 ${a.role} 해제를 요청하기.</small></span></div>${(() => { const x = parkBox(s) + dutyBox(s); return x ? `<div class="extras">${x}</div>` : '' })()}`;
  const canLate = !a.auto && st.k !== 'open' && (s.draftStatus || 'ready') === 'ready' && ['apply', 'captain'].includes(s.stage);
  if (a.k === 'in' && a.n && !a.noname) return `<div class="apbig done"><div class="apno"><b>${a.n}</b><small>번째</small></div><div class="apinfo2"><b>신청 완료${a.tier != null && isBase(s) ? ` · <button class="tierlink" data-act="tierwhy" title="순위 사유 보기">${TIER[a.tier]} ⓘ</button>` : ''}</b><small>${st.k === 'open' ? '정원 안에 들어옴' : '이번 경기 참가자'}</small>${st.k === 'open' ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">신청 취소</button>` : canLate ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">참가 취소</button>` : ''}</div>${inHero ? '' : apListBtn(s)}</div>${(() => { const x = parkBox(s) + dutyBox(s); return x ? `<div class="extras">${x}</div>` : '' })()}`;
  if (a.k === 'in') return `<div class="applied"><span>✓ 신청 완료${a.tier != null && isBase(s) ? ` · <button class="tierlink" data-act="tierwhy" title="순위 사유 보기">${TIER[a.tier]} ⓘ</button>` : ''}<small>${a.noname ? `${a.n}번째 신청 순번을 확보함. 이름을 입력하기!` : a.n ? `${a.n}번째로 신청함` : '이번 경기 참가자'}</small></span>${nameBtn}${st.k === 'open' ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">취소</button>` : canLate ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">참가 취소</button>` : ''}</div>${a.noname ? '' : (() => { const x = parkBox(s) + dutyBox(s); return x ? `<div class="extras">${x}</div>` : '' })()}`;
  if (a.k === 'wait') { const canW = st.k !== 'done'; /* 대기 취소는 언제든 */ if (!a.noname) return `<div class="apbig done wait"><div class="apno"><b>${a.n}</b><small>대기</small></div><div class="apinfo2"><b>대기 신청${a.tier != null && isBase(s) && s.stage === 'apply' ? ` · <button class="tierlink" data-act="tierwhy" title="순위 사유 보기">${TIER[a.tier]} ⓘ</button>` : ''}</b><small>${st.k === 'open' ? '자리가 나면 자동으로 선발됨' : '자리가 나면 운영진이 알림'}</small>${canW ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">${st.k === 'open' ? '취소' : '대기 취소'}</button>` : ''}</div>${inHero ? '' : apListBtn(s)}</div>${(() => { const x = parkBox(s) + dutyBox(s); return x ? `<div class="extras">${x}</div>` : '' })()}`; return `<div class="applied wait"><span>대기 ${a.n}번${a.tier != null && isBase(s) && s.stage === 'apply' ? ` · ${TIER[a.tier]}` : ''}<small>${a.noname ? '이름을 입력하기!' : st.k === 'open' ? '자리가 나면 자동으로 선발됨' : '신청 마감. 자리가 나면 운영진이 알림'}</small></span>${nameBtn}${canW ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">${st.k === 'open' ? '취소' : '대기 취소'}</button>` : ''}</div>${a.noname ? '' : (() => { const x = parkBox(s) + dutyBox(s); return x ? `<div class="extras">${x}</div>${ibm(`대기 중에도 미리 신청해 둘 수 있음. 선발되면 주차 추첨·당번 후보에 자동으로 들어감.`)}` : '' })()}` }
  if (st.k !== 'open') return '';
  const full = s.capacity && c.sel >= s.capacity; const cap = s.capacity || 0; const left = Math.max(0, cap - c.sel); const cm = s.applyClose ? new Date(s.applyClose).getTime() : 0;
  const seats = cap && cap <= 40 ? `<div class="apseats" role="img" aria-label="정원 ${cap}자리 중 ${Math.min(cap, c.sel)}자리 찼음" style="--n:${cap}">${Array.from({ length: cap }, (_, i) => `<i class="${i < c.sel ? 'on' : ''}"></i>`).join('')}</div>` : '';
  return `<div class="apbig open"><div class="aptop"><div class="apnums"><div><small>지금 신청</small><b>${c.sel}${cap ? `<em> / ${cap}</em>` : ''}</b></div><div class="r"><small>${full ? '대기' : '남은 자리'}</small><b class="${full ? 'w' : 'g'}">${full ? c.wait : left}</b></div></div>${seats}</div><button class="btn primary block applybtn cta" data-act="apply" data-id="${s.date}" ${S.applyBusy === s.date ? 'disabled aria-busy="true"' : ''}>${S.applyBusy === s.date ? '신청 저장 중…' : `<span>${full ? '대기 신청하기' : '경기 신청하기'}</span><small>누르는 순간 순번이 정해짐</small>`}</button><div class="apfoot">${cm ? `<span>마감 ${fmtDT(s.applyClose)}</span><span>남은 시간 <b data-cd="${cm}">${cdTxt(cm - nowS())}</b></span>` : ''}</div></div>`;
}
// 오픈 시각보다 먼저 서버에 도착한 신청(휴대폰 시계 보정 오차 등)은 무효라서, 바로 다시 보내 오픈 이후 시각으로 다시 찍어요.
async function fixEarly(sid, qp, doc) { const open = S.sessions[sid]?.applyOpen ? new Date(S.sessions[sid].applyOpen).getTime() : 0; if (!open) return;
  for (let i = 0; i < 4; i++) { let at = null; try { at = tsMs((await S.store.get(qp))?.at) } catch { return } if (at == null || at >= open) return;
    await new Promise(r => setTimeout(r, Math.min(1500, open - at + 5))); try { await S.store.set(qp, { ...doc, at: S.store.stamp() }) } catch { return } } }
async function doApply(sid, cancel) { if (isMaster()) { toast('마스터 계정은 신청 기록을 남기지 않음.'); return } if (isTest()) { toast('테스트 계정은 보기만 할 수 있음. 신청은 저장되지 않음.'); return } const tap0 = S.applyTap && Date.now() - S.applyTap.local < 2000 ? S.applyTap.srv : nowS(); S.applyTap = null; // 손가락이 닿은 순간
  const s = S.sessions[sid]; if (!s) { toast('경기 정보를 찾지 못함. 화면을 새로고침하기.'); return }
  if (cancel) { const mine = myApp(s); if (!mine) return; if (mine.auto) { toast('자동 신청은 운영진에게 말하기.'); return } await cancelApp(sid, mine.pid, mine.k, false); return }
  if (S.applyBusy && Date.now() - S.applyBusyAt < 20000) return;
  const st = sStatus(s); if (st.k === 'soon') { toast(`신청 전 · ${fmtDT(s.applyOpen)} Open`); return } if (st.k !== 'open' || s.stage !== 'apply') { toast('신청 마감.'); return }
  if (myApp(s) && !myApp(s).auto) { toast('이미 신청돼 있음.'); return }
  const uid = myUid(), pid = myPid(); const entry = { k: rand() + rand(), pid: pid || null, uid, at: tap0 };
  S.applyBusy = sid; S.applyBusyAt = Date.now();
  // 화면 다시 그리기는 저장 요청을 보낸 뒤로 미뤄요(그리는 시간 때문에 요청이 늦게 출발하지 않게). 버튼만 바로 '저장 중'으로 바꿔요.
  document.querySelectorAll(`[data-act="apply"][data-id="${sid}"]`).forEach(b => { b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = '신청 저장 중…' }); setTimeout(render, 80);
  let ok = false, err = null, slow = false;
  try {
    if (S.store.stamp) {
      // one tiny per-member record; the SERVER stamps the time it arrived (that is the official order)
      const qid = pid || uid; const qp = sp(sid) + '/q/' + qid; const doc = { pid: pid || null, uid, at: S.store.stamp(), tap: entry.at };
      // 처음 신청이면 왕복 1번(바로 쓰기)으로 저장해 지연을 줄여요. 이미 기록이 있을 수 있으면 트랜잭션으로 덮어쓰기를 막아요.
      const pr = S.q?.[sid] && !S.q[sid][qid] ? S.store.set(qp, doc) : S.store.txn(qp, d => d ? null : doc);
      try { await withTimeout(pr, 9000); ok = true; await fixEarly(sid, qp, doc) } catch (e) { if (String(e?.message) === 'aborted') { ok = true } else if (String(e?.code).includes('deadline')) { slow = true; pr.then(() => { toast('신청이 저장됨!'); render() }).catch(e2 => { if (String(e2?.message) !== 'aborted') toast(errMsg(e2).replace(/\.$/, '') + '. 신청이 저장되지 않음. 다시 누르기.') }) } else err = e }
    } else if (Array.isArray(s.apps)) {
      const pr = S.store.patch(sp(sid), { union: { apps: [entry] } });
      try { await withTimeout(pr, 9000); ok = true } catch (e) { if (String(e?.code).includes('deadline')) { slow = true; pr.then(() => { toast('신청이 저장됨!'); render() }).catch(e2 => toast(errMsg(e2).replace(/\.$/, '') + '. 신청이 저장되지 않음. 다시 누르기.')) } else err = e }
    } else {
      await S.store.txn(sp(sid), d => { if (!d) return null; const apps = appsOf(d); if (apps.some(a => pid ? a.pid === pid : (!a.pid && a.uid === uid))) return null; d.apps = [...apps, entry]; return d }); ok = true
    }
  } catch (e) { if (String(e?.message) !== 'aborted') err = e; else ok = true }
  finally { S.applyBusy = null }
  render();
  if (ok) { const s2 = S.sessions[sid] || s; const cur = appsOf(s2); const mineNow = cur.find(a => pid ? a.pid === pid : a.uid === uid); const pos = mineNow ? cur.indexOf(mineNow) + 1 : appsOf0({ apps: [...cur, entry] }).findIndex(a => a.k === entry.k) + 1;
    toast(pos > 0 ? `${pos}번째 신청 순번을 확보함!` : '신청함!'); if (!pid) { S.sheet = { type: 'appname', sid, key: S.store.stamp ? 'q' + uid : entry.k }; render() } return }
  if (slow) { toast('연결이 느려서 저장을 기다리고 있음. 앱을 닫지 말고 잠시만 기다리기.'); return }
  console.error(err); toast(errMsg(err).replace(/\.$/, '') + '. 신청이 저장되지 않음. 다시 누르기.');
}
async function setAppName(sid, key, name) {
  name = name.replace(/\(\s*게(스트)?\s*\)/g, '').trim().slice(0, 20); if (!name) return false;
  let pid = findPlayer(name); if (!pid && !S.admin) { toast('회원 명단에 없는 이름.'); return false } if (!pid) { if (!confirm(`"${name}" 이름이 회원 명단에 없음. 새 회원으로 등록할까요?`)) return false; pid = await S.store.add('players', { name, guest: false, status: 'active', createdAt: Date.now() }); S.players[pid] = { name } }
  let merged = false;
  if (String(key).startsWith('q') && S.q?.[sid]?.[key.slice(1)]) { const qid = key.slice(1); const all = appsOf(S.sessions[sid]); const me = all.findIndex(a => a.k === key); const j = all.findIndex(a => a.pid === pid && a.k !== key);
    const ok = await w(async () => { if (j >= 0 && j < me) { await S.store.del(sp(sid) + '/q/' + qid); merged = true; return }
      await S.store.update(sp(sid) + '/q/' + qid, { pid }); if (j >= 0) { const o = all[j]; if (o.q) await S.store.del(sp(sid) + '/q/' + o.q); else await S.store.patch(sp(sid), { remove: { apps: (S.sessions[sid].apps || []).filter(a => a && a.k === o.k) } }); merged = true } });
    if (ok) { if (!S.admin) { S.me = name; save('me', name) } toast(merged ? '이미 신청된 이름이라 앞선 순번 하나로 합침.' : `${name} 이름으로 신청됨.`) } return ok }
  const ok = await w(() => S.store.txn(sp(sid), d => { if (!d) return null; const apps = appsOf(d); const i = apps.findIndex(a => a.k === key); if (i < 0) return null;
    const j = apps.findIndex(a => a.pid === pid && a.k !== key);
    if (j >= 0) { if (j < i) { apps.splice(i, 1) } else { apps[i] = { ...apps[i], pid }; apps.splice(j, 1) } merged = true } else apps[i] = { ...apps[i], pid };
    d.apps = apps; return d }));
  if (ok) { if (!S.admin) { S.me = name; save('me', name) } toast(merged ? '이미 신청된 이름이라 앞선 순번 하나로 합침.' : `${name} 이름으로 신청됨.`) }
  return ok;
}
const STAGE_BACK = { apply: '신청 단계', captain: '주장 지정 단계' };
function resetBar(s) { if (!S.admin || !s) return ''; const rb = draftRestoreBar(s); const cur0 = stageIdx(s.stage); const opts = ['apply', 'captain'].filter(st => stageIdx(st) < cur0); if (!opts.length || s.stage === 'match') return rb;
  return rb + `<div class="panel pad resetbar"><b>↺ 이전 단계로 되돌리기</b>${ibm(`${opts.includes('captain') ? '주장 지정 단계로 되돌리면 드래프트(팀 색·순번·지명)가 지워지고 주장은 그대로 남음. ' : ''}신청 단계로 되돌리면 주장 지정과 드래프트가 모두 지워지고, 신청자 명단을 다시 고칠 수 있음. 신청 기록 자체는 지워지지 않음.`)}<div class="row">${opts.slice().reverse().map(st => `<button class="btn sm${st === 'apply' ? ' danger' : ''}" data-act="stageback" data-v="${st}">${STAGE_BACK[st]}로 되돌리기</button>`).join('')}</div></div>` }
async function stageBack(st) { const s = cur(); if (!s || !STAGE_BACK[st] || stageIdx(st) >= stageIdx(s.stage)) return;
  if (sessMatches(s.date).length) { toast('경기 대진이 이미 만들어져 있음. 경기진행 화면에서 대진을 먼저 삭제하기.'); return }
  if (!confirm(st === 'apply' ? '신청 단계로 되돌릴까요?\n주장 지정·드래프트(팀 색, 순번, 지명, 팀 구성)가 모두 지워지고 신청자 명단을 다시 고칠 수 있음.' : '주장 지정 단계로 되돌릴까요?\n드래프트(팀 색, 순번, 지명, 팀 구성)가 지워지고 주장은 그대로 남음.')) return;
  const clear = { ...bakPatch(s), draftStatus: 'ready', picks: [], pending: null, ladder: null, cardgame: null, order: [...TK(s)], room: null, teams: Object.fromEntries(KEYS.map(k => [k, { players: [], colorName: null }])), stage: st };
  if (st === 'apply') Object.assign(clear, { captains: { A: null, B: null, C: null }, captainTokens: { A: null, B: null, C: null } });
  if (await w(() => S.store.update(sp(s.date), clear), `${STAGE_BACK[st]}로 되돌림.`)) { if (S.adminJoin) delete S.adminJoin[s.date]; S.step = st; S.sheet = null; render(); window.scrollTo(0, 0) } }
/* 0.6.144 신청 마감 전에 다음 단계(팀·도우미 · 드래프트 방)로 넘기면 신청이 바로 닫히므로 먼저 경고 */
function earlyCloseOk(s) { if (!s || s.stage !== 'apply' || applyClosed(s)) return true; const c = appCounts(s); const soon = sStatus(s).k === 'soon';
  return confirm(`⚠️ 아직 신청 ${soon ? '시작 전' : '받는 중'}인 경기입니다.\n\n${fmtDate(s.date)}${s.no ? ` · ${s.no}회` : ''}\n${soon ? `신청 시작: ${fmtDT(s.applyOpen)}\n` : ''}${s.applyClose ? `신청 마감: ${fmtDT(s.applyClose)}\n` : ''}현재 신청: ${c.sel + c.wait}명${s.capacity ? ` / 정원 ${s.capacity}명` : ''}\n\n계속하면 지금 바로 신청이 마감되어 다른 회원이 더 신청할 수 없습니다.\n그래도 진행할까요?`) }
async function freezeApps(s) {
  if (!earlyCloseOk(s)) return false;
  if (!hasApps(s) || s.stage !== 'apply') return true; const c = classify(s); const nn = c.rows.filter(r => !r.pid).length;
  if (nn && !confirm(`이름을 입력하지 않은 신청 ${nn}건은 드래프트 명단에서 빠짐. 계속할까요?`)) return false;
  return await w(() => S.store.update(sp(s.date), { applicants: c.sel.filter(r => r.pid).map(r => r.pid), waitlist: c.wait.filter(r => r.pid).map(r => r.pid) }));
}

