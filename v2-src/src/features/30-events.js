/* ───────── events ───────── */
let saveT = {};
document.addEventListener('focusout', () => setTimeout(() => { if (S.pending && !isTyping()) render() }, 0));
document.addEventListener('input', e => { const el = e.target; const k = el.dataset.in; if (!k) return;
  if ((k === 'stlfee' || k === 'stldb') && S.sessions[S.sid]?.closed) { toast('정산이 끝나 기록이 잠긴 경기.'); return }
  if (k === 'stlpayamt' && S.admin) { const sid = S.sid, pid = el.dataset.id; const v = Math.max(0, parseInt(el.value.replace(/[^\d]/g, ''), 10) || 0); S.stlPT ??= {}; clearTimeout(S.stlPT[pid]); S.stlPT[pid] = setTimeout(() => w(() => S.store.update(sp(sid), { [`settle.payout.${pid}.amt`]: v })), 800); return }
  if (k === 'stlpayat' && S.admin) { const sid = S.sid, pid = el.dataset.id; w(() => S.store.update(sp(sid), { [`settle.payout.${pid}.paidAt`]: el.value || null }), el.value ? '입금 일시를 기록함.' : ''); return }
  if (k === 'stlfee' && S.admin) { const sid = S.sid; const f = ['fee2', 'reward'].includes(el.dataset.f) ? el.dataset.f : 'fee'; const raw = el.value.replace(/[^\d]/g, ''); const v = f === 'reward' && raw === '' ? null : Math.max(0, parseInt(raw, 10) || 0); S.sessions[sid].settle = { ...(S.sessions[sid].settle || {}), [f]: v }; stlRefresh(S.sessions[sid]); S.stlTs ??= {}; clearTimeout(S.stlTs[f]); S.stlTs[f] = setTimeout(() => stlPut(sid, { [f]: v }), 700); return }
  if (k === 'stldb' && S.admin) { const sid = S.sid, pid = el.dataset.id; const raw = el.value.replace(/[^\d]/g, ''); const ss = S.sessions[sid]; const old = ss.drinkBuy?.[pid] || {}; const nv = raw === '' ? { ...old, amt: null, at: null, by: null } : { ...old, amt: Math.max(0, parseInt(raw, 10) || 0), at: Date.now(), by: myPid() || 'admin' }; ss.drinkBuy = { ...(ss.drinkBuy || {}), [pid]: nv }; stlRefresh(ss); clearTimeout((S.dbT ??= {})[pid]); S.dbT[pid] = setTimeout(() => w(() => S.store.update(sp(sid), { [`drinkBuy.${pid}`]: nv })), 800); return }
  if (k === 'stlcfgt' && S.admin) { const f = el.dataset.k; S.meta = S.meta || {}; S.meta.settle = { ...stlCfg(), [f]: el.value.trim().slice(0, 40) }; clearTimeout(S.cfgT); S.cfgT = setTimeout(() => w(() => S.store.set('meta/settle', S.meta.settle), '정산 규칙을 저장함.'), 900); return }
  if (k === 'stlcfg' && S.admin) { const f = el.dataset.k; const v = Math.max(0, parseInt(el.value.replace(/[^\d]/g, ''), 10) || 0); S.meta = S.meta || {}; S.meta.settle = { ...stlCfg(), [f]: v }; clearTimeout(S.cfgT); S.cfgT = setTimeout(() => w(() => S.store.set('meta/settle', S.meta.settle), '정산 규칙을 저장함.'), 800); return }
  if (k === 'dbimg') { const fs = [...(el.files || [])].slice(0, 10); el.value = ''; if (!fs.length) return; const keepDraft = () => ({ ...(S.dbDraft || {}), amt: document.getElementById('db-amt')?.value, memo: document.getElementById('db-memo')?.value }); toast(`사진 ${fs.length}장을 줄이는 중…`); Promise.all(fs.map(f => receiptImg(f).catch(() => null))).then(list => { const ok2 = list.filter(Boolean); const D = keepDraft(); D.imgs = [...(D.imgs || []), ...ok2].slice(0, 10); S.dbDraft = D; if (ok2.length < fs.length) toast(`${fs.length - ok2.length}장은 불러오지 못함.`); document.activeElement?.blur?.(); render() }); return }
  if (k === 'dbkeep') { S.dbDraft = { ...(S.dbDraft || {}), amt: document.getElementById('db-amt')?.value, memo: document.getElementById('db-memo')?.value, keep: !!el.checked }; return }
  if (k === 'feef') { const f = el.dataset.f; S.feeDraft = { ...(S.feeDraft || {}), [f]: el.type === 'checkbox' ? el.checked : el.value }; return }
  if (k === 'calf' && S.cal) { S.cal.f[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value; if (el.dataset.f === 'no') S.cal.f.noAuto = false; return }
  if (k === 'calfvenue' && S.cal) { if (el.value === '__custom') { S.cal.f.venueCustom = true; S.cal.f.venue = ''; render(); setTimeout(() => document.getElementById('calf-venue')?.focus(), 50) } else { S.cal.f.venueCustom = false; S.cal.f.venue = el.value } return }
  if (k === 'impf' && S.imp) { S.imp[el.dataset.f] = el.value; return }
  if (k === 'schedf' && S.admin) { const f = el.dataset.f; S.meta = S.meta || {}; S.meta.sched = { ...schedCfg(), [f]: el.value }; clearTimeout(S.schedT); S.schedT = setTimeout(async () => { await w(() => S.store.set('meta/sched', S.meta.sched)); S.schedImg = {}; const ym0 = S.schedYm || defaultMonth(); clearThumbs('sched', ym0); document.querySelectorAll('.pth[data-k="sched"] img').forEach(x => x.remove()); refreshSchedule(); fillThumbs('sched', ym0) }, 700); return }
  if (k === 'mq') { S.mq = el.value; clearTimeout(S.mqT); S.mqT = setTimeout(() => { const pos = el.selectionStart; S.pending = false; const a = document.activeElement; a && a.blur(); render(); const n = document.getElementById('mq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos) } catch { } } }, 250); return }
  if (k === 'sfield' && S.admin) { const f = el.dataset.f; clearTimeout(saveT[f]); saveT[f] = setTimeout(async () => { await w(() => S.store.update(sp(S.sid), { [f]: el.value })); if (f === 'evpw' || f === 'notice') { clearThumbs('team', S.sid); document.querySelectorAll('.pth[data-k="team"] img').forEach(x => x.remove()); refreshPoster(); fillThumbs('team', S.sid) } }, 600) } });
document.addEventListener('change', e => { const el = e.target;
  if (el.dataset?.in === 'season') { const k = el.dataset.k; if (['attPer', 'winPer', 'goalPer'].includes(k)) { S[k] = el.value; S.attOpen = S.winOpen = S.goalOpen = null; render() } return }
  if (el.id === 'att-file' && el.files?.[0]) { const f = el.files[0]; f.arrayBuffer().then(readXlsx).then(sh => { S.attImp = { fname: f.name, res: attFromSheets(sh) }; render() }).catch(err => toast('엑셀을 읽지 못함: ' + (err.message || err))); return }
  if (el.dataset?.in === 'pairsel') { const m = M(el.dataset.id); if (!m) return; const D = (S.pairDraft ??= {}); const cur0 = D[m.id] || [m.home, m.away]; const nx = [...cur0]; const i = el.dataset.side === 'h' ? 0 : 1; nx[i] = el.value; if (nx[0] === nx[1]) nx[1 - i] = cur0[i]; D[m.id] = nx; render(); return }
  if (el.dataset.in === 'ctset' || el.dataset.in === 'ctvenue') { if (!S.admin) return; const ss = S.sessions[S.sid]; if (!ss) return; const c = +el.dataset.c === 2 ? 2 : 1;
    if (el.dataset.in === 'ctvenue') { w(() => S.store.update(sp(S.sid), { [c === 2 ? 'venue2' : 'venue']: el.value.trim() }), `${c}구장 이름을 저장함.`); return }
    const f = el.dataset.f === 'p0' ? 'p0' : 'ops'; const arr = [...(ss[f] || [])]; while (arr.length < 2) arr.push(''); arr[c - 1] = el.value; if (el.value && arr[2 - c] === el.value) arr[2 - c] = '';
    w(() => S.store.update(sp(S.sid), { [f]: arr.slice(0, 2) }), el.value ? `${c}구장 ${f === 'ops' ? '경기 운영자' : '구장 예약자'}: ${pname(el.value)}` : '지정을 비움.'); return }
  if (el.dataset.in === 'themesel') { if (!canTheme()) return; const t = THEME_KEYS.includes(el.value) ? el.value : 'np'; S.theme = t; saveUI('theme', t); try { localStorage.setItem('wf:themeV', '2'); localStorage.setItem('wf:themeL', '1') } catch { } applyTheme(); render(); return }
  if (el.dataset.in === 'schedym') { S.schedYm = el.value; render(); return }
  if (el.dataset.in === 'nsid') { S.nsid = el.value; render(); return }
  if (el.dataset.in === 'colfv') { const v = el.value; S.colTmp = el.checked ? [...new Set([...S.colTmp, v])] : S.colTmp.filter(x => x !== v); const ap = document.querySelector('[data-act=colapply]'); if (ap) ap.disabled = !S.colTmp.length; const sp_ = document.querySelector('.cf-all .muted'); if (sp_) sp_.textContent = sp_.textContent.replace(/^\d+/, S.colTmp.length); return }
  if (el.dataset.in === 'bootbg') { const files = [...(el.files || [])]; if (!files.length) return; const used = new Set(bootBgs().map(x => x.id)); const free = [0, 1, 2, 3, 4].map(i => 'bootbg_' + i).filter(k => !used.has(k)); if (used.has('bootbg')) free.pop();
    if (!free.length) { toast('배경은 5장까지. 하나를 지우고 올리기.'); el.value = ''; return } const pick = files.slice(0, free.length); if (files.length > pick.length) toast(`빈 자리가 ${free.length}칸이라 ${pick.length}장만 올림.`); else toast('사진을 줄이는 중…');
    (async () => { let ok = 0; for (let i = 0; i < pick.length; i++) { try { const f = pick[i];
        const url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(f) });
        const im = await new Promise((res, rej) => { const g = new Image(); g.onload = () => res(g); g.onerror = rej; g.src = url });
        const { cv } = composeBootBg(im);
        let q = .72, out = cv.toDataURL('image/jpeg', q); while (out.length > 320000 && q > .3) { q -= .08; out = cv.toDataURL('image/jpeg', q) }
        if (await w(() => S.store.set('meta/' + free[i], { img: out, at: Date.now() }))) ok++ } catch (e) { console.error(e) } }
      toast(ok ? `배경 사진 ${ok}장을 저장함.` : '사진을 불러오지 못함. 다른 사진으로 하기.') })(); el.value = ''; return }
  if (el.dataset.in === 'kkimg') { const files = [...(el.files || [])]; el.value = ''; if (!files.length) return;
    S.ocrBusy = true; S.ocrMsg = '글자 인식 준비 중…'; render();
    (async () => { try { const L = await ocrKakao(files, (i, p) => { const t = `${files.length}장 중 ${i + 1}장째 읽는 중… ${Math.round((p || 0) * 100)}%`; S.ocrMsg = t; const b0 = document.querySelector('.ocrbox b'); if (b0) b0.textContent = t });
        S.ocrBusy = false; if (!L.length) { toast('이미지에서 이름을 찾지 못함. 참여자 목록이 잘 보이게 캡처하기.'); render(); return } S.kk = L; S.kkFromImg = true; render() }
      catch (e) { console.error(e); S.ocrBusy = false; toast('글자를 읽지 못함. 인터넷 연결을 확인하거나, "글자로 붙여넣기"를 쓰기.'); render() } })(); return }
  if (el.dataset.in === 'npref') { const pid = myPid(); if (!pid) return; S.np = { ...(S.np || { on: true }), [el.dataset.k]: el.checked }; S.store.set('notifPrefs/' + pid, { ...S.np, at: Date.now() }).catch(e => toast(errMsg(e))); return }
  if (el.dataset.in === 'ruleon') { if (!S.admin) return; S.store.update('pushRules/' + el.dataset.id, { on: el.checked }).catch(e => toast(errMsg(e))); return }
  if (el.dataset.in === 'pnsid') { S.pnSid = el.value; S.pnTitle = document.getElementById('pn-title')?.value || ''; S.pnBody = document.getElementById('pn-body')?.value || ''; render(); return }
  if (el.dataset.in === 'kkpick') { if (S.kk) S.kk[+el.dataset.i].use = el.value; return }
  if (el.dataset.in === 'mancol') { S.manF.cols[+el.dataset.i] = el.value; return }
  if (el.dataset.in === 'mmpick') { S.mmPick = el.value; S.mmStage = null; S.mmDraft = null; render(); return }
  if (el.dataset.in === 'venuesel') { const sid = el.dataset.sid; if (el.value === '__custom') { (S.venueCustom ??= {})[sid] = true; render(); setTimeout(() => document.querySelector(`[data-in=cell][data-sid="${sid}"][data-f=venue]`)?.focus(), 50) } else if (el.value) { (S.venueCustom ??= {})[sid] = false; S.store.update(sp(sid), { venue: el.value }).catch(e => toast(errMsg(e))) } return }
  if (el.dataset.in === 'ctxpick') { S.sid = el.value; S.planSel = el.value; S.planM = el.value.slice(0, 7); S.nsid = el.value; S.step = null; S.sel = null; S.openMatch = null; render(); return }
  if (el.dataset.in === 'latetoggle' && S.admin) { el.checked = false; cancelApp(S.sid, el.dataset.id, null, true); return }
  if (el.dataset.in === 'lateuntoggle' && S.admin) { if (!confirm(`${pname(el.dataset.id)} 님의 마감 후 취소 표시를 지울까요? (다음 경기 3순위가 해제됨. 참가 명단에는 다시 들어가지 않음)`)) { el.checked = true; return } w(() => S.store.update(sp(S.sid), { [`late.${el.dataset.id}`]: null }), '해제함.'); return }
  if (el.dataset.in === 'substin') { S.subst = { ...(S.subst || {}), in: el.value }; return }
  if (el.dataset.in === 'substguest') { S.subst = { ...(S.subst || {}), guest: el.value }; return }
  if (el.dataset.in === 'pfontsel' && S.admin) { setPosterFont(el.dataset.k || 'team', el.value); return }
  if (el.dataset.in === 'msel') { (S.msel ??= {})[el.dataset.id] = el.checked; render(); return }
  if (el.dataset.in === 'mselall') { S.msel = {}; if (el.checked) document.querySelectorAll('[data-in=msel]').forEach(x => S.msel[x.dataset.id] = true); render(); return }
  if (el.dataset.in === 'outcell' && S.admin) { const id = el.dataset.id, f = el.dataset.f, v = el.value.trim(); if (f === 'outAt') w(() => S.store.update('players/' + id, { outAt: v }), '저장함.'); else { const c = S.contacts?.[id] || {}; if ((c.outReason || '') !== v) w(() => S.store.set('contacts/' + id, { ...c, outReason: v.slice(0, 80) }), '저장함.') } return }
  if (el.dataset.in === 'mcell' && S.admin) { const id = el.dataset.id, f = el.dataset.f, v = el.value.trim();
    if (f === 'name') { if (!v) { render(); return } if (v !== S.players[id]?.name) { if (findPlayer(v)) { toast('같은 이름의 회원이 이미 있음.'); render(); return } w(() => S.store.update('players/' + id, { name: v.slice(0, 20) }), '저장함.') } return }
    if (f === 'status') { const out = GONE.has(v); w(() => S.store.update('players/' + id, { status: v, guest: v === 'guest', staff: v === 'staff', outAt: out ? (GONE.has(mstatus(S.players[id])) && S.players[id].outAt || today()) : null }), `${S.players[id]?.name || ''} 님을 ${MSTAT[v] || v}(으)로 바꿈.${out ? ' 로그인이 막히고 회원 정보는 남음.' : ''}`); return }
    const c = S.contacts?.[id] || {}; if ((c[f] || '') !== v) w(() => S.store.set('contacts/' + id, { ...c, [f]: v }), '저장함.'); return }
  if (el.dataset.in === 'cell' && S.admin) { const f = el.dataset.f, sid = el.dataset.sid; const v = f === 'capacity' || f === 'no' ? (+el.value || 0) : el.value; if (S.sessions[sid]?.[f] !== v) w(() => S.store.update(sp(sid), { [f]: v }), '저장함.'); return } if (el.dataset.in === 'sidpick') { S.sid = el.value; S.openMatch = null; render(); return } if (el.dataset.in === 'sfield' && el.type === 'time' && S.admin) w(() => S.store.update(sp(S.sid), { time: el.value })) });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('div[role="button"][data-act],span[role="button"][data-act]')) { e.preventDefault(); e.target.click(); return } if (e.key === 'Enter' && e.target.id === 'di-in') { e.preventDefault(); document.querySelector('[data-act="drinkitemadd"]')?.click(); return } if (e.key === 'Enter' && e.target.id === 'addone') { e.preventDefault(); document.querySelector('[data-act="addone"]').click() } if (e.key === 'Escape') { if (S.sheet) { S.sheet = null; render() } else if (S.openMatch) { S.openMatch = null; render() } } });
document.addEventListener('submit', async e => { e.preventDefault(); const f = e.target;
  if (f.dataset.form === 'chat') await sendChat(); });

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.classList.contains('scrim') && e.target.closest('[data-stop]')) return;
  if (el.disabled) return; const act = el.dataset.act, id = el.dataset.id;
  if (isMaster() && ['dutyreq', 'parkapply', 'parkcancel', 'mmrecask'].includes(act)) { toast('마스터 계정은 신청 기록을 남기지 않음.'); return }
  if (LOCK_ACTS.has(act)) { const lsid = act === 'dbsave' ? id : S.sid; if (S.sessions[lsid]?.closed) { toast('정산이 끝나 기록이 잠긴 경기. 고치려면 운영비 정산에서 잠금을 풀기.'); return } } const s = cur(); const m = S.openMatch ? M(S.openMatch) : null;
  if (act && act.startsWith('mm') && !['mmtoggle', 'mmtake', 'mmgrab', 'mmsetpair', 'mmrelease', 'mmmode', 'mmrecask', 'mmrecok', 'mmrecno', 'mmreclaim', 'mmpick'].includes(act) && S.tab === 'mm' && !mmIsCtl()) { toast('보기 전용. 진행자만 조작할 수 있음.'); return }
  switch (act) {
    case 'gorank': S.tab = 'results'; S.resv = 'win'; S.detail = null; render(); window.scrollTo(0, 0); break;
    case 'tab': S.dIn = null; if (S.fs) fsExit(); S.tab = el.dataset.v; if (S.admin && S.tab === 'run') { const r = runSid(); if (r) { S.sid = r; S.step = null; watchChat() } } S.openMatch = null; S.sheet = null; S.sel = null; S.sub = null; S.detail = null; render(); window.scrollTo(0, 0); break;
    case 'home': S.sid = null; S.step = null; watchChat(); render(); break;
    case 'gostage': if (!needAdmin() && el.dataset.v !== 'trade') break; if (el.dataset.v === 'captain' && !(await freezeApps(s))) break; await setStage(el.dataset.v); break;
    case 'substopen': if (!needAdmin()) break; S.subst = { mode: 'member' }; S.sheet = { type: 'subst' }; render(); break;
    case 'substout': S.subst = { ...(S.subst || {}), out: id }; render(); break;
    case 'substmode': S.subst = { ...(S.subst || {}), mode: el.dataset.v }; render(); break;
    case 'substdo': if (!needAdmin()) break; await substDo(); break;
    case 'rcptsetup': if (!needAdmin()) break; S.rcptTok = rcptCfg().token || null; S.sheet = { type: 'rcptsetup' }; render(); break;
    case 'rcptcopy': { const code = el.dataset.f === 'm' ? RCPT_MANIFEST : rcptScript(S.rcptTok); try { await navigator.clipboard.writeText(code); toast('코드를 복사함. Apps Script 편집기에 붙여 넣기.') } catch { prompt('아래 코드를 복사하기', code) } break }
    case 'rcptsave': { if (!needAdmin()) break; const u = (document.getElementById('rc-url')?.value || '').trim(); if (!/^https:\/\/script\.google\.com\/.+\/exec(\?.*)?$/.test(u)) { toast('웹 앱 주소는 https://script.google.com/…/exec 형식이어야 함.'); break }
      const cfg = { exec: u, token: S.rcptTok, at: Date.now() }; try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'ping', token: cfg.token }) }); const j = await r.json(); if (!j.ok) throw new Error(j.error || '응답 오류') } catch (e) { toast('연결을 확인하지 못함: ' + e.message + ' (코드·배포 설정을 확인하기)'); break }
      if (await w(() => S.store.set('meta/receipt', cfg), '드라이브 연결 완료! 이제 영수증은 구글 드라이브에 저장됨.')) { S.meta = { ...(S.meta || {}), receipt: cfg }; S.sheet = null; render() } break }
    case 'ytopen': e.preventDefault(); ytOpen(el.getAttribute('href')); break;
    case 'ytsync': if (!needAdmin()) break; S.ytErr = null; await ytSync(true); break;
    case 'ytset': { if (!needAdmin()) break; const f = el.dataset.f; const cur0 = f === 'ch' ? ytCh() : ytKw(); const v = prompt(f === 'ch' ? '유튜브 채널 핸들(@이름) 또는 채널 ID (UC…)' : '재생목록 제목에 들어간 키워드 (대소문자 무관, 비우면 전체)', cur0); if (v == null) break;
      const nx = { ...ytCfg(), [f]: v.trim(), at: 0 }; if (f === 'ch' && !nx.ch) break; if (await w(() => S.store.set('meta/yt', nx), '저장함. 지금 찾기를 누르기.')) { S.meta = { ...(S.meta || {}), yt: nx }; render() } break }
    case 'rcptping': try { const r = await fetch(rcptCfg().exec, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'ping', token: rcptCfg().token }) }); const j = await r.json(); toast(j.ok ? '✅ 드라이브와 잘 연결돼 있음.' : '연결 오류: ' + j.error) } catch (e) { toast('연결 오류: ' + e.message) } break;
    case 'rcptmigrate': { if (!needAdmin() || !rcptOn()) break; let docs = []; try { docs = (await S.store.query('receipts', [])) || [] } catch (e) { toast('예전 영수증을 읽지 못함.'); break } S.rcptLeft = docs.length; if (!docs.length) { render(); break }
      if (S.rcptLeft != null && el.textContent.includes('확인')) { render(); break } if (!confirm(`Firebase에 있는 영수증 ${docs.length}장을 구글 드라이브로 옮기고 Firebase에서는 지울까요?`)) { render(); break }
      let n = 0; for (const d of docs) { S.rcptBusy = `옮기는 중 ${n}/${docs.length}`; render(); try { const sid = d.session, pid = d.pid; const L = d.imgs || (d.img ? [d.img] : []); if (!sid || !pid || !L.length) continue; const ids = []; for (let i = 0; i < L.length; i++) ids.push((await rcptUpload(sid, pid, L[i], L.length > 1 ? i + 1 : 0)).id); const cur = S.sessions[sid]?.drinkBuy?.[pid] || {}; const all = [...rcptIds(cur), ...ids]; await S.store.update(sp(sid), { [`drinkBuy.${pid}.drives`]: all, [`drinkBuy.${pid}.drive`]: null, [`drinkBuy.${pid}.n`]: all.length, [`drinkBuy.${pid}.img`]: true }); await S.store.del(`receipts/${d.id}`); n++ } catch (e) { console.warn('rcpt move', e) } }
      S.rcptBusy = null; S.rcptLeft = docs.length - n; toast(`영수증 ${n}장을 드라이브로 옮김.`); render(); break }
    case 'addone': { const inp = document.getElementById('addone'); const v = inp.value.trim(); if (!v) break; inp.value = ''; inp.blur(); document.activeElement?.blur?.(); await addApplicants(v.split(/[,，\n]+/).map(x => x.trim()).filter(Boolean)); break }
    case 'capslot': S.sheet = { type: 'capslot', k: el.dataset.k }; render(); break;
    case 'pickcap': { const k = S.sheet.k; S.sheet = null; render(); await w(() => S.store.update(sp(S.sid), { [`captains.${k}`]: id || null, [`captainTokens.${k}`]: id ? rand() : null })); break }
    case 'pick': { const s0 = cur(); if (s0?.pending?.p === id) { await w(() => S.store.update(sp(S.sid), { pending: null })); break } await setPending(id); break }
    case 'unpick': { const s0 = cur(); const k = myTeam(s0); const sid0 = S.sid;
      if (s0.pending?.p === id && (S.admin || s0.pending.t === k)) { await w(() => S.store.update(sp(sid0), { pending: null }), '선택을 취소함.'); break }
      const last = (s0.picks || []).slice(-1)[0];
      if (!last || last.p !== id) { toast('이미 다음 순번이 진행돼서 취소할 수 없음. 운영진에게 요청하기.'); break }
      if (!S.admin) { toast('확정된 지명 되돌리기는 운영진만 할 수 있음.'); break }
      if (!confirm(`${pname(id)} 지명을 되돌릴까요? ${team(s0, last.t).name} 차례로 돌아감.`)) break; await undoPick(); break }
    case 'undo': S.sheet = null; if (!needAdmin()) break; if (confirm('마지막 지명을 되돌릴까요?')) await undoPick(); else render(); break;
    case 'noop': break;
    case 'fson': await fsEnter(); break;
    case 'fsoff': await fsExit(); break;
    case 'fswh': { if (fsWhOn()) { S.whistle = false; saveUI('whistle', false); toast('이 기기 휘슬을 끔.'); S.schedSig = {}; scheduleWhistles(); render(); break }
      S.whistle = true; saveUI('whistle', true); const ctx = audio(); try { if (ctx && ctx.state !== 'running') await ctx.resume() } catch { } whistle([.25]); S.schedSig = {}; scheduleWhistles(); toast(fsWhOn() ? '🔊 이 기기에서 휘슬이 울림.' : '소리를 켜지 못함. 무음 모드·볼륨을 확인하고 한 번 더 누르기.'); render(); break }
    case 'fsflip': S.fsFlip = !S.fsFlip; saveUI('fsflip', S.fsFlip); render(); break;
    case 'pushon': { await pushEnable(); const pid = myPid(); if (pid && typeof Notification !== 'undefined' && Notification.permission === 'granted') { const all = Object.fromEntries(NOTI_TYPES.map(([k]) => [k, true])); S.np = { ...(S.np || {}), ...all, on: true }; S.store.set('notifPrefs/' + pid, { ...S.np, at: Date.now() }).catch(() => { }); render() } break } // v2는 알림을 켜고 끄기만: 켜면 항목별 알림도 모두 켬
    case 'notiblock': S.sheet = { type: 'notiblock' }; render(); break;
    case 'notirecheck': if (notiBlocked()) { toast('아직 차단돼 있음. 허용한 뒤 앱을 완전히 닫았다가 다시 열기.'); break } S.sheet = null; await pushEnable(); break;
    case 'inbox': S.sheet = { type: 'inbox' }; render(); markInboxRead(); break;
    case 'ibdel': { const pid = myPid(); if (!pid) break; S.inbox = (S.inbox || []).filter(x => x.id !== id); render(); try { await S.store.del(`inbox/${pid}/items/${id}`) } catch (e) { toast(errMsg(e)) } break }
    case 'ibclear': { const pid = myPid(); if (!pid || !confirm('받은 알림을 모두 지울까요?')) break; const ids = (S.inbox || []).map(x => x.id); S.inbox = []; render(); for (const x of ids) { try { await S.store.del(`inbox/${pid}/items/${x}`) } catch { } } toast('모두 지움.'); break }
    case 'rulenew': if (!needAdmin()) break; S.ruleId = null; S.ruleF = { kind: 'event', event: 'applyClose', offsetMin: -180, target: 'unapplied', title: '⏰ {날짜} 경기 신청 마감 3시간 전', body: '{시간} {구장} · 아직 신청하지 않음.' }; S.sheet = { type: 'rule' }; render(); break;
    case 'ruleedit': if (!needAdmin()) break; S.ruleId = id; S.ruleF = { ...(S.rules?.[id] || {}) }; S.sheet = { type: 'rule' }; render(); break;
    case 'rulekind': S.ruleF = { ...readRuleForm(), kind: el.dataset.k }; render(); break;
    case 'rulesave': { if (!needAdmin()) break; const R = readRuleForm(); if (!R.title) { toast('제목을 입력하기.'); break }
      if (R.kind === 'trigger') { if (await w(() => S.store.update('pushRules/' + S.ruleId, { title: R.title, body: R.body || '', updatedAt: Date.now() }), '기본 알림을 고침.')) { S.sheet = null; S.ruleF = null; S.ruleId = null; render() } break } if (R.kind === 'date' && !R.at) { toast('보낼 날짜·시간을 고르기.'); break }
      const doc = { title: R.title, body: R.body || '', target: R.target || 'all', kind: R.kind || 'event', on: R.on !== false, ...(R.kind === 'date' ? { at: R.at, event: null, offsetMin: null } : { event: R.event, offsetMin: R.offsetMin, at: null }), updatedAt: Date.now() };
      const ok = S.ruleId ? await w(() => S.store.update('pushRules/' + S.ruleId, R.kind === 'date' && R.at !== S.rules?.[S.ruleId]?.at ? { ...doc, sentAt: null } : doc), '자동 알림을 고침.') : await w(() => S.store.add('pushRules', { ...doc, createdAt: Date.now() }), '자동 알림을 만듦.');
      if (ok) { S.sheet = null; S.ruleF = null; S.ruleId = null; render() } break }
    case 'ruledel': { if (!needAdmin()) break; const R0 = S.rules?.[id]; if (!confirm(R0?.sys ? '이 기본 알림을 지울까요? (나중에 되살릴 수 있음)' : '이 자동 알림을 지울까요?')) break; await w(() => R0?.sys ? S.store.update('pushRules/' + id, { deleted: true, on: false }) : S.store.del('pushRules/' + id), '지움.'); break }
    case 'sysrestore': if (!needAdmin()) break; for (const [rid, R0] of Object.entries(S.rules || {})) if (R0.sys && R0.deleted) await w(() => S.store.update('pushRules/' + rid, { deleted: false, on: true })); toast('기본 알림을 되살림.'); break;
    case 'rulereset': { const def = SYS_RULES[S.ruleId]; if (!def) break; S.ruleF = { ...S.ruleF, title: def.title, body: def.body, ...(def.kind === 'event' ? { event: def.event, offsetMin: def.offsetMin, target: def.target } : {}) }; render(); break }
    case 'rxg': S.rxG = +el.dataset.v; render(); break;
    case 'pushoff': await pushDisable(); break;
    case 'pngrp': { if (!needAdmin()) break; const k = el.dataset.k; S.pnTitle = document.getElementById('pn-title')?.value || S.pnTitle; S.pnBody = document.getElementById('pn-body')?.value || S.pnBody;
      if (k === 'none') S.pnSel = []; else if (k === 'all') S.pnSel = Object.keys(S.players).filter(id => !isOut(S.players[id])); else S.pnSel = [...(pushGroups(S.sessions[S.pnSid])[k] || [])]; render(); break }
    case 'pntab': S.pnTitle = document.getElementById('pn-title')?.value || S.pnTitle; S.pnBody = document.getElementById('pn-body')?.value || S.pnBody; S.pnTab = el.dataset.k; S.pnQ = ''; render(); break;
    case 'pnchoall': case 'pnchonone': { S.pnTitle = document.getElementById('pn-title')?.value || S.pnTitle; S.pnBody = document.getElementById('pn-body')?.value || S.pnBody; const ids = Object.keys(S.players).filter(x => !isOut(S.players[x]) && choOf(pname(x)) === S.pnTab); const set = new Set(S.pnSel || []); ids.forEach(x => act === 'pnchoall' ? set.add(x) : set.delete(x)); S.pnSel = [...set]; render(); break }
    case 'pntog': { S.pnTitle = document.getElementById('pn-title')?.value || S.pnTitle; S.pnBody = document.getElementById('pn-body')?.value || S.pnBody; const set = new Set(S.pnSel || []); set.has(id) ? set.delete(id) : set.add(id); S.pnSel = [...set]; render(); break }
    case 'pushsend': { if (!needAdmin()) break; const t = document.getElementById('pn-title')?.value.trim(), b0 = document.getElementById('pn-body')?.value.trim(); const pids = [...new Set(S.pnSel || [])];
      if (!pids.length) { toast('받는 사람을 고르기.'); break } if (!t || !b0) { toast('제목과 내용을 입력하기.'); break } if (!confirm(`${pids.length}명에게 알림을 보낼까요?`)) break;
      await queuePush({ type: 'notice', title: t, body: b0, target: 'pids', pids, sid: S.pnSid || null }); S.pnTitle = ''; S.pnBody = ''; S.pnSel = []; document.activeElement?.blur?.(); toast(`${pids.length}명에게 알림을 보냄. 잠시 뒤 도착함.`); render(); break }
    case 'stalefix': { if (!needAdmin()) break; const ps = staleExtraPids(cur()); if (!ps.length) break; if (!confirm(`${ps.map(pname).join(', ')} 님의 주차·공당·물당 신청과 지정을 지울까요?`)) break; for (const p0 of ps) await clearExtras(S.sid, p0); toast('정리함.'); render(); break }
    case 'kakaopaste': if (!needAdmin()) break; S.kk = null; S.kkFromImg = false; S.ocrBusy = false; S.sheet = { type: 'kakao' }; render(); break;
    case 'kakaoparse': { const t = document.getElementById('kk-text')?.value || ''; const L = parseKakao(t); if (!L.length) { toast('이름을 찾지 못함. 다시 붙여넣기.'); break } S.kk = L; S.kkFromImg = false; document.activeElement?.blur?.(); render(); break }
    case 'kakaoback': S.kk = null; S.kkFromImg = false; render(); break;
    case 'kakaorev': if (S.kk) { S.kk.reverse(); render() } break;
    case 'kakaoapply': { if (!needAdmin() || !S.kk) break; if (await applyKakao(S.sid, S.kk)) { S.sheet = null; S.kk = null; render() } break }
    case 'orderreset': if (!needAdmin() || !confirm('직접 바꾼 순서를 지우고, 실제로 신청이 들어온 순서(서버 도착 시각)로 되돌릴까요?')) break; await w(() => S.store.update(sp(S.sid), { appOrder: null }), '실제 신청 순서로 되돌림.'); break;
    case 'appmove': { if (!needAdmin()) break; const rows = dispRows(S.sessions[S.sid]); const i = rows.findIndex(r => r.k === el.dataset.k); await moveApp(S.sid, el.dataset.k, i + (+el.dataset.d)); break }
    case 'appmoveto': { if (!needAdmin()) break; const rows = dispRows(S.sessions[S.sid]); const n = rows.length; const v = prompt(`표에서 몇 번째 자리로 옮길까요? (1 ~ ${n}, 자동 신청 줄은 빼고 셈)`); const t = parseInt(v, 10); if (!t) break; await moveApp(S.sid, el.dataset.k, t - 1); break }
    case 'attpub': { if (!needAdmin()) break; const v = !attPublic(); S.meta = { ...(S.meta || {}), flags: { ...(S.meta?.flags || {}), attPublic: v } }; render(); if (await w(() => S.store.set('meta/flags', { ...(S.meta?.flags || {}), attPublic: v }), v ? '회원에게 출석 현황을 공개함.' : '출석 현황을 비공개로 바꿈. 회원은 자기 기록만 봄.')) render(); break }
    case 'betatoggle': { if (!needAdmin()) break; const on = betaOn(); if (on && !confirm('정식 서비스를 오픈할까요?\n신청 순번 변경 기능이 잠기고, 순번은 서버 도착 시각으로만 정해짐.')) break; if (!on && !confirm('다시 베타테스트 모드로 바꿀까요? 신청 순번을 바꿀 수 있게 됨.')) break;
      await w(() => S.store.set('meta/flags', { ...(S.meta?.flags || {}), beta: !on, at: Date.now() }), on ? '정식 서비스로 전환함. 순번 변경이 잠김.' : '베타테스트 모드로 바꿈.'); break }
    case 'bootbgdel': if (!needAdmin() || !confirm('이 배경 사진을 지울까요?')) break; await w(() => S.store.set('meta/' + el.dataset.k, { img: '', at: Date.now() }), '배경 사진을 지움.'); break;
    case 'colf': { const k = el.dataset.k; const c = mcol(k); const all = [...new Set(memberRows().map(r => String(c[2](r))))]; S.colTmp = S.colF?.[k] ? [...S.colF[k]] : all; S.colQ = ''; S.sheet = { type: 'colf', k }; render(); break }
    case 'colsort': S.colSort = { k: el.dataset.k, d: +el.dataset.d }; S.sheet = null; render(); break;
    case 'colall': { const c = mcol(S.sheet.k); const all = [...new Set(memberRows().map(r => String(c[2](r))))]; const q = (S.colQ || '').trim(); S.colTmp = q ? [...new Set([...S.colTmp, ...all.filter(v => v.includes(q))])] : all; render(); break }
    case 'colnone': { const q = (S.colQ || '').trim(); S.colTmp = q ? S.colTmp.filter(v => !v.includes(q)) : []; render(); break }
    case 'colapply': { const k = el.dataset.k; const c = mcol(k); const all = new Set(memberRows().map(r => String(c[2](r)))); S.colF = { ...(S.colF || {}) }; S.colF[k] = S.colTmp.length >= all.size ? null : [...S.colTmp]; S.sheet = null; render(); break }
    case 'colclear': { S.colF = { ...(S.colF || {}) }; S.colF[el.dataset.k] = null; if (S.sheet?.type === 'colf') S.sheet = null; render(); break }
    case 'colreset': S.colF = {}; S.colSort = null; render(); break;
    case 'changelog': if (!S.admin) break; S.sheet = { type: 'changelog' }; render(); break; // 업데이트 내역은 운영진만
    case 'adminpinchange': { if (!needAdmin()) break; const cur = document.getElementById('apc-cur')?.value || '', n1 = document.getElementById('apc-new')?.value || '', n2 = document.getElementById('apc-new2')?.value || '';
      if (!(await adminPinOk(cur))) { toast('현재 운영모드 비밀번호가 다름.'); break } if (!/^\d{4,8}$/.test(n1)) { toast('새 비밀번호는 숫자 4~8자리로 정하기.'); break } if (n1 !== n2) { toast('새 비밀번호 두 번이 서로 다름.'); break }
      const nh = await sha('wd-admin:' + n1); if (await w(() => S.store.set('meta/admin', { h: nh, at: Date.now() }), '운영모드 비밀번호를 바꿈. 다른 운영진에게도 알리기.')) ['apc-cur', 'apc-new', 'apc-new2'].forEach(i => { const x = document.getElementById(i); if (x) x.value = '' }); break }
    case 'mesave': { if (!myPid()) break; const eP = document.getElementById('me-phone'), eB = document.getElementById('me-birth'); const ph = fmtTel(eP?.value), b = (eB?.value || '').trim().replace(/[^0-9]/g, '');
      if ((document.getElementById('me-phone')?.value || '').trim() && !/^01\d-\d{3,4}-\d{4}$/.test(ph)) { toast('연락처는 010-0000-0000 형식으로 적기.'); break }
      if (b && !/^(\d{6}|\d{8})$/.test(b)) { toast('생년월일은 숫자 6자리(예: 900101)로 적기.'); break }
      const patch = { ...(eP ? { phone: ph } : {}), ...(eB ? { birth: b } : {}) }; if (await w(() => saveMyContact(patch), eP && !eB ? '연락처를 저장함.' : !eP && eB ? '생년월일을 저장함.' : '저장함.')) { if (S.sheet?.type === 'myfield') S.sheet = null; render() } break }
    case 'carsave': { const v = (document.getElementById('me-car')?.value || '').replace(/\s+/g, '').slice(0, 12); save('car', v); if (myPid()) { try { await saveMyContact({ car: v }) } catch { } } toast(v ? '차량번호를 저장함.' : '차량번호를 지움.'); if (S.sheet?.type === 'myfield') S.sheet = null; render(); break }
    case 'appreload': toast('최신 버전을 불러오는 중…'); setTimeout(() => location.reload(), 300); break;
    case 'dutyreq': { const me = myPid(); if (!me) { toast('로그인 후 신청할 수 있음.'); break } const ss = S.sessions[id]; const k = el.dataset.k; const on = !!ss?.dutyReq?.[k]?.[me];
      await w(() => S.store.update(sp(id), { [`dutyReq.${k}.${me}`]: on ? null : Date.now() }), on ? `${k === 'ball' ? '공당' : '물당'} 신청을 취소함.` : `${k === 'ball' ? '공당' : '물당'}을 신청함. 운영진이 확정함.`); break }
    case 'dutyfill': { if (!needAdmin()) break; const ss = S.sessions[id]; const k = el.dataset.kind; const ps = participants(ss); const vol = ps.filter(p => ss.dutyReq?.[k]?.[p]);
      await w(() => S.store.update(sp(id), { [`duty.${k}`]: vol }), '신청자로 지정함.'); break }
    case 'nteams': { if (!needAdmin()) break; const s0 = cur(); const v = [2, 3, 4].includes(+el.dataset.v) ? +el.dataset.v : 3; if ((s0.draftStatus || 'ready') !== 'ready') { toast('드래프트가 시작된 뒤에는 팀 수를 바꿀 수 없음. 이전 단계로 되돌린 뒤 바꾸기.'); break }
      if (sessMatches(s0.date).length) { toast('경기 대진이 이미 있음. 경기진행에서 대진을 먼저 삭제하기.'); break }
      const up = { nTeams: v, order: [...KEYS.slice(0, v)] }; if (v !== 4) { up.ops = (s0.ops || []).filter(Boolean); up.p0 = (s0.p0 || []).filter(Boolean) } KEYS.slice(v).forEach(k => { up['captains.' + k] = null; up['captainTokens.' + k] = null })
      S.mmDraft = null; S.mmPairs = null; await w(() => S.store.update(sp(s0.date), up), `${v}팀${v === 2 ? ' 맞대결' : ' 풀리그'}로 바꿈.`); break }
    case 'mmrecask': await mmAskRec(S.mmSid); break;
    case 'mmrecok': await mmAnswerRec(id || S.mmSid, true, +el.dataset.c || 0); break;
    case 'mmrecno': await mmAnswerRec(id || S.mmSid, false, +el.dataset.c || 0); break;
    case 'mmcourt': S.mmCourt = +el.dataset.v === 2 ? 2 : 1; S.mmSel = null; render(); break;
    case 'mmreclaim': { const s = S.sessions[S.mmSid]; if (!mmIsOps(s) || !confirm('경기 운영자로서 기록 권한을 다시 가져올까요?')) break; const c = mmC(s); await w(() => S.store.update(sp(S.mmSid), { [CK('mmAuth', c)]: myPid(), [CK('mmReq', c)]: null, [CK('mmCtl', c)]: null }), '기록 권한을 다시 가져옴.'); if (S.mmRel) S.mmRel[S.mmSid + mmC(s)] = null; break }
    case 'mmgrab': await mmGrab(S.mmSid); break;
    case 'mmtake': { const s = S.sessions[S.mmSid]; const c = mmCtl(s); if (!c.free && !c.stale && !c.mine) break; if (!c.free && !confirm(`${c.name} 님 대신 경기 진행을 맡을까요?`)) break; if (await mmTake(S.mmSid, !c.free)) toast('이제 내가 경기를 진행함.'); else toast('다른 사람이 먼저 진행을 맡음.'); break }
    case 'mmrelease': { const s = S.sessions[S.mmSid]; if (s && liveAny() && !confirm('경기가 진행 중. 진행을 넘기면 휘슬은 새 진행자 폰에서 울림. 넘길까요?')) break; await mmRelease(S.mmSid); { const s1 = S.sessions[S.mmSid]; (S.mmRel ??= {})[S.mmSid + mmC(s1)] = s1[CK('mmAuth', mmC(s1))] || 'ops' } break }
    case 'vtstart': if (!needAdmin()) break; vtStart(el.dataset.k); break;
    case 'vtend': vtEnd(); break;
    case 'clrpractice': if (!needAdmin()) break; await clearPractice(); break;
    case 'mmtoggle': audio(); S.tab = S.tab === 'mm' ? 'mhome' : 'mm'; keepAwake(S.tab === 'mm'); S.sub = null; render(); window.scrollTo(0, 0); break;
    case 'mmpp': if (!mmIsCtl() && !S.admin) break; S.sheet = { type: 'mmpair', mid: id }; render(); break;
    case 'mmsetpair': if (!mmIsCtl() && !S.admin) break; if (S.sheet?.type === 'mmpair') S.sheet = null; await mmSetPair(id, el.dataset.v); render(); break;
    case 'mmpk': { const d = S.mmDraft; const key = el.dataset.w === '1' ? 'p1' : 'p2'; const arr = d[key]; const k = el.dataset.k; if (arr.includes(k)) d[key] = arr.filter(x => x !== k); else if (arr.length < 2) arr.push(k); else d[key] = [arr[1], k]; if (key === 'p1') d.p2 = []; render(); break }
    case 'mmgn': { const d = S.mmDraft; if (!d) break; if (nT(S.sessions[S.mmSid]) === 4) d.r = Math.max(1, Math.min(3, (d.r || 1) + (+el.dataset.d))); else { const t3 = nT(S.sessions[S.mmSid]) === 3; d.n = Math.max(t3 ? 3 : 1, Math.min(15, (d.n || (t3 ? 9 : 6)) + (+el.dataset.d))) } render(); break }
    case 'mmsw': { const n = +el.dataset.n; const d = S.mmDraft; d.swap[n] = !d.swap[n]; render(); break }
    case 'mmpairsave': await mmSavePairs(); break;
    case 'mmcntsave': await mmCountSave3(); break;
    case 'mmsetadj': { const f = S.mmSet; if (!f) break; const k = el.dataset.k; f[k] = Math.max(+el.dataset.min, Math.min(+el.dataset.max, Math.round((f[k] + (+el.dataset.d)) * 10) / 10)); render(); break }
    case 'mmsetdef': { const s = S.sessions[S.mmSid]; const ms = sessMatches(s.date); const played = ms.filter(m => m.status !== 'pending').length; S.mmSet = { n: nT(s) === 4 ? 1 : Math.max(played, nT(s) === 3 ? 9 : 6), h1: DEF_TIMING.h1 / 60, h2: DEF_TIMING.h2 / 60, gk: DEF_TIMING.gk }; render(); break }
    case 'mmsetsave': await mmSetupSave(); break;
    case 'admsetup': if (!needAdmin()) break; S.mmSet = null; S.mmSid = S.sid; S.sheet = { type: 'mmsetup', sid: S.sid }; render(); break;
    case 'mmsetup': S.mmDraft = null; S.mmT = null; S.mmSet = null; S.mmStage = el.dataset.v || 'setup'; render(); window.scrollTo(0, 0); break;
    case 'mmstage': S.mmStage = el.dataset.v; if (el.dataset.v === 'pair') S.mmDraft = null; if (el.dataset.v === 'time') S.mmT = null; render(); break;
    case 'mmtadj': { const f = S.mmT; const k = el.dataset.k; const v = Math.round(((+f[k]) + (+el.dataset.d)) * 10) / 10; f[k] = Math.max(k === 'gk' ? 0 : 0.5, Math.min(k === 'gk' ? 120 : 30, v)); render(); break }
    case 'mmtimesave': { const f = S.mmT; const s = S.sessions[S.mmSid]; if (await w(() => S.store.update(sp(s.date), { timingV: 2, timing: { ...timing(s), h1: Math.round(f.h1 * 60), gk: +f.gk, h2: Math.round(f.h2 * 60) }, 'mm.timed': true }), '경기 시간을 저장함.')) { S.mmStage = null; S.mmT = null; render() } break }
    case 'mmstart': { const m = M(id); if (!m) break; if (sessMatches(m.session).some(x => x.status === 'live' && x.id !== id && mcourt(x) === mcourt(m))) { toast('진행 중인 다른 경기를 먼저 끝내기.'); break } mmCountdown(m); break }
    case 'mmpause': { const m = M(id); await w(() => S.store.update(mp(id), { timer: { running: false, acc: elapsed(m), startedAt: 0 } })); break }
    case 'mmresume': { const m = M(id); audio(); await w(() => S.store.update(mp(id), { timer: { running: true, acc: m.timer?.acc || 0, startedAt: nowS() } })); break }
    case 'mmend': { const m = M(id); if (clockInfo(m).phase !== 'full' && !confirm('아직 시간이 남음. 경기를 종료할까요?')) break; const e = elapsed(m); await w(() => S.store.update(mp(id), { status: 'done', timer: { running: false, acc: e, startedAt: 0 }, endedAt: nowS() }), `${m.n}경기를 종료함.`); break }
    case 'mmpg': { const m = M(id); if (!m) break; const k = el.dataset.k, p = el.dataset.p; const og = (S.mmOg || {})[m.id] === k; if (og) { (S.mmOg ??= {})[m.id] = null; await addGoal(m, k === m.home ? m.away : m.home, p, null, true) } else { await addGoal(m, k, p, null, false) } try { navigator.vibrate?.(60) } catch { } render(); break }
    case 'mmast': { const A = S.mmAst; S.mmAst = null; if (A && el.dataset.p && S.events[A.eid]) await w(() => S.store.update('events/' + A.eid, { assist: el.dataset.p }), `도움 ${pname(el.dataset.p)}`); render(); break }
    case 'gedit': if (!needAdmin()) break; S.gDraft = {}; S.sheet = { type: 'gedit', pid: id }; render(); break;
    case 'gesave': { if (!needAdmin()) break; const p = S.players[id]; if (!p) break; const name = (document.getElementById('ge-name')?.value || '').replace(/\(\s*게(스트)?\s*\)/g, '').trim().slice(0, 20); if (!name) { toast('이름을 넣기.'); break }
      const dup = Object.entries(S.players).find(([x, q]) => x !== id && normName(q.name) === normName(name) && !isGone(q)); if (dup && !confirm(`이미 “${dup[1].name}” 회원이 있음. 같은 사람이면 아래 “회원과 합치기”를 쓰는 게 좋음.\n그래도 이 이름으로 바꿀까요?`)) break;
      const phone = (document.getElementById('ge-phone')?.value || '').trim(), memo = (document.getElementById('ge-memo')?.value || '').trim(); const toMem = !!document.getElementById('ge-member')?.checked;
      const ok = await w(async () => { await S.store.update('players/' + id, { name, ...(toMem ? { guest: false, status: 'active' } : {}) }); const c = S.contacts?.[id] || {}; if (phone !== (c.phone || '') || memo !== (c.memo || '')) await S.store.set('contacts/' + id, { ...c, phone, memo }) }, toMem ? `${name} 님을 정회원으로 바꿈.` : '게스트 정보를 저장함.');
      if (ok) { S.sheet = null; S.gDraft = null; render() } break }
    case 'gemerge': { if (!needAdmin()) break; const nm = (document.getElementById('ge-to')?.value || '').trim(); const to = nm && findPlayer(nm); if (!to || to === id || mstatus(S.players[to]) === 'guest') { toast('합칠 회원 이름을 목록에서 고르기.'); break }
      if (!confirm(`게스트 “${pname(id)}”를 회원 “${S.players[to].name}”(으)로 합칠까요?\n신청·팀·경기 기록·골이 모두 회원 쪽으로 옮겨지고 게스트는 지워짐. 되돌릴 수 없음.`)) break;
      if (await w(() => applyMerge({ [id]: to }), `${S.players[to].name} 회원으로 합침.`)) { S.sheet = null; render() } break }
    case 'mmgpop': { if (!mmIsCtl() && !S.admin) break; S.sheet = { type: 'mmgoal', mid: id, k: el.dataset.k }; render(); break }
    case 'mmgsel': { if (!mmIsCtl() && !S.admin) break; const m = M(id); if (!m) break; const k = el.dataset.k, p = el.dataset.p || null, og = !!el.dataset.og; S.sheet = null; render(); await addGoal(m, k, p, null, og); try { navigator.vibrate?.(60) } catch { } toast(`⚽ ${p ? pname(p) : '선수 미지정'}${og ? ' (자책골)' : ''} → ${team(S.sessions[m.session], k).name} 득점`); render(); break }
    case 'mmog': { const k = el.dataset.k; S.mmOg ??= {}; S.mmOg[id] = S.mmOg[id] === k ? null : k; render(); break }
    case 'mmdelg': { const eid = el.dataset.e; const e = S.events[eid]; if (!e) break; if (!confirm(`${e.scorer ? pname(e.scorer) : '선수 미지정'}${e.og ? '(자책)' : ''} 골을 취소할까요?`)) break; await w(() => S.store.del('events/' + eid), '골을 취소함.'); break }
    case 'mmteam': { const m = M(id); if (!m || m.status !== 'pending') break; const k = el.dataset.k; const pos = el.dataset.side; let nh = m.home, na = m.away;
      if (pos === 'h') { if (k === m.home) break; if (k === m.away) { nh = m.away; na = m.home } else nh = k } else { if (k === m.away) break; if (k === m.home) { nh = m.away; na = m.home } else na = k }
      await mmSetTeams(m, nh, na); break }
    case 'mmreset': { const s = S.sessions[S.mmSid]; if (!s || !mmCtl(s).mine) break; const ms = sessMatches(s.date); const ids = new Set(ms.map(x => x.id)); const evs = Object.keys(S.events).filter(k => ids.has(S.events[k].match)); const played = ms.filter(x => x.status !== 'pending').length;
      if (!confirm(`경기 세팅을 처음으로 되돌릴까요?\n대진과 경기 시간 설정이 지워지고 처음부터 다시 정함.${played || evs.length ? `\n\n⚠️ 진행한 경기 ${played}개와 기록된 골 ${evs.length}개도 모두 지워짐.` : ''}`)) break;
      if ((played || evs.length) && !confirm('정말 지울까요? 지운 기록은 되돌릴 수 없음.')) break;
      const ok = await w(async () => { for (const k of evs) await S.store.del('events/' + k); for (const x of ms) await S.store.del(mp(x.id)); await S.store.update(sp(s.date), { mm: null }) }, '경기 세팅을 초기화함. 대진부터 다시 정하기.');
      if (ok) { S.mmStage = null; S.mmDraft = null; S.mmPairs = null; S.mmT = null; S.mmSel = null; S.mmOg = {}; render(); window.scrollTo(0, 0) } break }
    case 'mmsidesw': { const m = M(id); if (!m || m.status !== 'pending') break; await w(() => S.store.update(mp(id), { home: m.away, away: m.home }), '진영을 바꿈.'); break }
    case 'mmsel': S.mmSel = id || null; render(); break;
    case 'mmungoal': { const s = S.sessions[S.mmSid]; const m = (el.dataset.id && M(el.dataset.id)) || sessMatches(s.date).find(x => x.status === 'live'); if (!m) break; const k = el.dataset.k; const evs = Object.entries(S.events).filter(([, e]) => e.match === m.id && e.team === k).sort((a, b) => b[1].at - a[1].at); if (!evs.length) break;
      if (!confirm(`${team(s, k).name}의 마지막 골을 취소할까요?`)) break; await w(() => S.store.del('events/' + evs[0][0]), '골을 취소함.'); break }
    case 'mmgoal': { const s = S.sessions[S.mmSid]; const m = (el.dataset.id && M(el.dataset.id)) || sessMatches(s.date).find(x => x.status === 'live'); if (!m) break; await addGoal(m, el.dataset.k, null, null, false); try { navigator.vibrate?.(60) } catch { } break }
    case 'mselclear': S.msel = {}; render(); break;
    case 'mbulkdel': { if (!needAdmin()) break; const ids = Object.keys(S.msel || {}).filter(k => S.msel[k]); if (!ids.length) break;
      if (!confirm(`선택한 ${ids.length}명을 회원 명단에서 삭제할까요?\n${ids.slice(0, 8).map(pname).join(', ')}${ids.length > 8 ? ' …' : ''}\n지난 경기 기록의 이름은 "?"로 보일 수 있음. 되돌릴 수 없음.`)) break;
      if (await w(async () => { for (const id of ids) { await S.store.del('players/' + id); try { await S.store.del('contacts/' + id) } catch { } try { await S.store.del('auth/' + id) } catch { } } }, `${ids.length}명을 삭제함.`)) { S.msel = {}; render() } break }
    case 'ctxgo': if (!id) break; S.sid = id; S.planSel = id; S.planM = id.slice(0, 7); S.step = null; S.sel = null; S.openMatch = null; render(); break;
    case 'stlrole': { if (!needAdmin()) break; const ss = S.sessions[S.sid]; const pid = id, k = el.dataset.k; if (k === 'res') { const cur1 = ss.p0 || []; const on = cur1.includes(pid); await w(() => S.store.update(sp(S.sid), { p0: on ? cur1.filter(x => x !== pid) : [...cur1, pid] }), on ? `${pname(pid)} 님을 예약자에서 뺌.` : `${pname(pid)} 님을 예약자로 저장함.`); break }
      if (k === 'ball' || k === 'drink') break; if (k === 'staff' && (ss.ops || []).includes(pid)) break; const r = stlRoles(ss, pid); const o = { ...(stlGet(S.sid).ov[pid] || {}) }; o[k] = !r[k]; if (k === 'absent' && o.absent) o.late = false; if (k === 'late' && o.late) o.absent = false; await w(() => S.store.update(sp(S.sid), { [`settle.ov.${pid}`]: o })); break }
    case 'stlpay': { if (!needAdmin()) break; const s1 = S.sessions[S.sid]; const x = stlPayList(s1).find(y => y.pid === id); if (!x) break;
      if (x.done) { if (!confirm(`${pname(id)} 님 구장비 송금 기록을 취소할까요?`)) break; await w(() => S.store.update(sp(S.sid), { [`settle.payout.${id}`]: { done: false, amt: x.amt, at: null, by: null, paidAt: null } }), '송금 기록을 취소함.'); break }
      if (!x.amt && !confirm('송금액이 0원. 그래도 완료로 체크할까요?')) break;
      await w(() => S.store.update(sp(S.sid), { [`settle.payout.${id}`]: { done: true, amt: x.amt, at: Date.now(), by: S.me || '운영진', paidAt: x.paidAt || null } }), `${pname(id)} 님 구장비${x.rw ? ' + 사례금' : ''} ${wn(x.amt + x.rw)}원 송금 완료로 기록함.`); break }
    case 'stlrm': { if (!needAdmin()) break; const st = stlGet(S.sid); await stlPut(S.sid, { add: st.add.filter(p => p !== id), rm: [...new Set([...st.rm, id])] }); break }
    case 'stladd': { if (!needAdmin()) break; const v = document.getElementById('stl-add')?.value || ''; const pid = findPlayer(v); if (!pid) { toast('회원 목록에서 이름을 찾지 못함.'); break } const st = stlGet(S.sid); await stlPut(S.sid, { rm: st.rm.filter(p => p !== pid), add: [...new Set([...st.add, pid])] }); break }
    case 'stlcopy': { const ss = S.sessions[S.sid]; const t = stlKakao(ss, stlCalc(ss)); try { await navigator.clipboard.writeText(t); toast('정산 안내문을 복사함.') } catch { prompt('아래 내용을 복사하기', t) } break }
    case 'stlimg': { const ss = S.sessions[S.sid]; toast('이미지를 만드는 중…'); try { const c = await drawSettle(ss); const b = await new Promise(r => c.toBlob(r, 'image/png')); await shareBlob(b, `WDFS_운영비정산_${ss.date}.png`, el.dataset.v === 'dl') } catch (e) { console.error(e); toast('이미지를 만들지 못함.') } break }
    case 'stldb0': { if (!needAdmin()) break; const ss = S.sessions[S.sid]; if (ss.closed) { toast('정산이 끝나 기록이 잠긴 경기.'); break } const old = ss.drinkBuy?.[id] || {}; await w(() => S.store.update(sp(S.sid), { [`drinkBuy.${id}`]: { ...old, amt: 0, at: Date.now(), by: myPid() || 'admin' } }), `${pname(id)} 님 물 구입비를 0원(산 것 없음)으로 기록함.`); break }
    case 'stltbl': S.sheet = { type: 'stltbl', sid: S.sid }; render(); break;
    case 'stlstep': { const v = Math.max(0, Math.min(1, +el.dataset.v || 0)); S.stlStep = { ...(S.stlStep || {}), [S.sid]: v }; S.stlConfirm = null; render(); window.scrollTo(0, 0); break }
    case 'stlrecv': { if (!needAdmin()) break; const ss = S.sessions[S.sid]; const on = !!ss?.settle?.recv?.[id]; await w(() => S.store.update(sp(S.sid), { [`settle.recv.${id}`]: on ? null : { at: Date.now(), by: S.me || '운영진' } })); break }
    case 'stlclose': { if (!needAdmin()) break; const ss = S.sessions[S.sid]; if (ss.closed) break; if (!el.dataset.v) { S.stlConfirm = S.sid; render(); break } if (el.dataset.v === '0') { S.stlConfirm = null; render(); break }
      const C = stlCalc(ss); const snap = { v: 3, rwd: C.Rtot, at: Date.now(), by: S.me || '운영진', fee: C.F, reward: C.Rper, drink: C.D, penalty: C.penTot, collected: C.collected, diff: C.diff, rows: C.rows.map(x => ({ pid: x.pid, owe: x.owe, get: x.get, pen: x.pen, buy: x.buy || 0 })) };
      if (await w(() => S.store.update(sp(S.sid), { closed: { at: snap.at, by: snap.by }, 'settle.result': snap }), '정산을 완료함. 이제 공지하고 입금을 확인함.')) { S.stlConfirm = null; S.stlStep = { ...(S.stlStep || {}), [S.sid]: 1 }; render(); window.scrollTo(0, 0) } break }
    case 'stlunlock': { if (!needAdmin()) break; if (S.stlConfirm !== 'un' + S.sid) { S.stlConfirm = 'un' + S.sid; toast('한 번 더 누르면 잠금이 풀림.'); setTimeout(() => { if (S.stlConfirm === 'un' + S.sid) S.stlConfirm = null }, 4000); break } S.stlConfirm = null; await w(() => S.store.update(sp(S.sid), { closed: null }), '잠금을 풂. 다시 고칠 수 있음.'); break }
    case 'feemonth': S.feeMonth = el.dataset.v; render(); break;
    case 'lgkind': S.lgKind = el.dataset.v; { const ss = S.sessions[S.sid]; const bk = document.getElementById('stl-bank'); if (ss && bk) bk.innerHTML = stlLedger(ss, stlCalc(ss)); else render() } break;
    case 'lgadd': { if (!needAdmin()) break; const memo = (document.getElementById('lg-memo')?.value || '').trim().slice(0, 40); const amt = parseInt((document.getElementById('lg-amt')?.value || '').replace(/[^\d]/g, ''), 10) || 0; if (!amt) { toast('금액을 넣기.'); break } const k = S.lgKind || 'out'; const ss = S.sessions[id]; const ex = [...(Array.isArray(ss?.settle?.extra) ? ss.settle.extra : []), { id: 'x' + Date.now(), k, memo: memo || (k === 'in' ? '기타 매입' : '기타 지출'), amt, at: Date.now(), by: S.me || '운영진' }]; await w(() => S.store.update(sp(id), { 'settle.extra': ex }), k === 'in' ? '매입을 넣음.' : '지출을 넣음.'); break }
    case 'lgdel': { if (!needAdmin() || !confirm('이 내역을 지울까요?')) break; const ss = S.sessions[S.sid]; const ex = (ss?.settle?.extra || []).filter(x => x.id !== id); await w(() => S.store.update(sp(S.sid), { 'settle.extra': ex }), '지움.'); break }
    case 'gofee': S.tab = 'notice'; S.noticeTab = 'fee'; render(); window.scrollTo(0, 0); break;
    case 'gosettle': S.tab = 'run'; S.sid = id; S.step = 'settle'; render(); window.scrollTo(0, 0); break;
    case 'stlpen': { if (!needAdmin()) break; S.meta = S.meta || {}; S.meta.settle = { ...stlCfg(), penUse: el.dataset.v === '1' }; await w(() => S.store.set('meta/settle', S.meta.settle), '정산 규칙을 저장함.'); break }
    case 'dbopen': S.dbDraft = null; S.sheet = { type: 'drinkbuy', sid: id }; render(); break;
    case 'dbimgdel': { const D = S.dbDraft || {}; D.amt = document.getElementById('db-amt')?.value; D.memo = document.getElementById('db-memo')?.value; D.imgs = (D.imgs || []).filter((_, i) => i !== +el.dataset.i); S.dbDraft = D; document.activeElement?.blur?.(); render(); break }
    case 'db0': { const i0 = document.getElementById('db-amt'); if (i0) { i0.value = '0'; S.dbDraft = { ...(S.dbDraft || {}), amt: '0' } } const m0 = document.getElementById('db-memo'); if (m0 && !m0.value.trim()) m0.value = '가지고 있던 물을 가져옴'; toast('0원으로 넣음. 아래 “등록하기”를 누르기.'); break }
    case 'dbsave': { const me = myPid(); if (!me) { toast('로그인 후 등록할 수 있음.'); break } const rawA = String(document.getElementById('db-amt')?.value || '').replace(/[^\d]/g, ''); if (rawA === '') { toast('구입 금액을 넣기. 산 게 없으면 0을 넣거나 “산 게 없음”를 누름.'); break } const amt = Math.max(0, parseInt(rawA, 10) || 0);
      const memo = (document.getElementById('db-memo')?.value || '').trim().slice(0, 200); const ss = S.sessions[id]; const old = ss?.drinkBuy?.[me] || {}; const imgs = S.dbDraft?.imgs || []; const keep = S.dbDraft?.keep !== false || !imgs.length;
      const ok = await w(async () => { let drives = keep ? rcptIds(old) : []; let n = keep ? rcptCount(old) : 0;
        if (imgs.length) { if (rcptOn()) { for (let i = 0; i < imgs.length; i++) { toast(`영수증을 드라이브에 올리는 중… ${i + 1}/${imgs.length}`); drives.push((await rcptUpload(id, me, imgs[i], drives.length + 1)).id) } n = drives.length }
          else { const prev = keep ? await S.store.get(`receipts/${id}_${me}`).catch(() => null) : null; const all = [...(prev?.imgs || (prev?.img ? [prev.img] : [])), ...imgs].slice(-3); await S.store.set(`receipts/${id}_${me}`, { session: id, pid: me, imgs: all, img: all[0], at: Date.now() }); n = all.length } }
        await S.store.update(sp(id), { [`drinkBuy.${me}`]: { amt, memo: memo || null, at: Date.now(), by: me, img: n > 0, n, drives: drives.length ? drives : null, drive: null } }) }, amt ? '구입 금액을 등록함. 정산 때 낼 금액에서 뺌.' : '0원(산 것 없음)으로 등록함.');
      if (ok) { S.dbDraft = null; S.sheet = null; render() } break }
    case 'rcptview': { const pid = el.dataset.p; const v = S.sessions[id]?.drinkBuy?.[pid] || {}; const ids = rcptIds(v); if (ids.length) { S.sheet = { type: 'rcpt', sid: id, pid, imgs: ids.map(rcptThumb), drives: ids }; render(); break } S.sheet = { type: 'rcpt', sid: id, pid, imgs: null }; render(); try { const d = await S.store.get(`receipts/${id}_${pid}`); if (S.sheet?.type === 'rcpt') { S.sheet.imgs = d?.imgs || (d?.img ? [d.img] : []); render() } } catch { toast('영수증을 불러오지 못함.') } break }
    case 'flowgo': S.dIn = null; S.tab = 'run'; S.step = el.dataset.v; S.sel = null; render(); window.scrollTo(0, 0); break;
    case 'vwtog': S.vwOpen = !S.vwOpen; setTimeout(render, 0); break;
    case 'flowsheet': S.sheet = { type: 'flow' }; render(); break;
    case 'atttog': S.attOpen = !S.attOpen; break;
    case 'teamnoti': { if (!needAdmin()) break; const ss = S.sessions[S.sid]; const pids = ss.applicants || []; if (!pids.length) break; if (ss.teamNoticeAt && !confirm('이미 팀 발표 알림을 보냄. 다시 보낼까요?')) break;
      const body = `${fmtDate(ss.date)} ${ss.time || ''} 경기 팀이 나옴. ${teamData(ss).map(T => T.name).join(' · ')} — 앱에서 우리 팀을 확인하기.`;
      await queuePush({ type: 'notice', title: '팀 발표', body, target: 'pids', pids, sid: ss.date }); await w(() => S.store.update(sp(S.sid), { teamNoticeAt: Date.now() }), `${pids.length}명에게 팀 발표 알림을 보냄.`); break }
    case 'goposter': S.sid = id; S.tab = 'notice'; S.noticeTab = 'team'; render(); window.scrollTo(0, 0); break;
    case 'gocap': S.sheet = null; S.sid = id; S.tab = 'draft'; render(); window.scrollTo(0, 0); break;
    case 'mview': S.mview = el.dataset.k; render(); break;
    case 'planday': S.planSel = id; if (S.sessions[id]) S.sid = id; render(); break;
    case 'planm': { const [yy, mm] = S.planM.split('-').map(Number); const d = new Date(yy, mm - 1 + (+el.dataset.d), 1); S.planM = `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; S.schedYm = S.planM; render(); break }
    case 'caladdon': { if (!needAdmin()) break; const d = new Date(id + 'T00:00'); S.cal = { mode: 'add', y: d.getFullYear(), m: d.getMonth(), sel: [id], f: { time: DEFAULTS.time, venue: DEFAULTS.venue, capacity: DEFAULTS.capacity || 18, openD: DEFAULTS.openDays, openT: DEFAULTS.openTime, closeD: DEFAULTS.closeDays, closeT: DEFAULTS.closeTime, no: nextNoFor(id) } }; S.sheet = { type: 'cal' }; render(); break }
    case 'fillnos': if (!needAdmin()) break; await fillNos(); break;
    case 'login': { S.tab = S.tab && !ADMIN_TABS.includes(S.tab) ? S.tab : 'mhome'; const pid = await loginFlow(document.getElementById('lg-name')?.value, document.getElementById('lg-pin')?.value, document.getElementById('lg-auto')?.checked); if (pid) { document.activeElement?.blur(); toast(`${pname(pid)} 님, 반가움!`); render(); window.scrollTo(0, 0) } break }
    case 'appinstall': { if (S.bip) { const ev = S.bip; S.bip = null; try { ev.prompt(); const r = await ev.userChoice; if (r?.outcome === 'accepted') { S.installed = true; toast('설치함. 홈 화면의 WDFS 아이콘으로 열기.') } } catch { } render(); break }
      const os = devOS(); location.href = WF_BASE + 'install.html' + (os ? '#' + os : ''); break }
    case 'logout': if (confirm('로그아웃할까요?')) logout(); break;
    case 'pinchange': { const pid = myPid(); if (!pid) break; const p1 = prompt('새 비밀번호 (숫자 4자리)'); if (p1 === null) break; if (!/^\d{4}$/.test(p1)) { toast('숫자 4자리로 입력하기.'); break } const p2x = prompt('새 비밀번호를 한 번 더 입력하기'); if (p2x !== p1) { toast('두 번 입력한 번호가 다름.'); break }
      const h = await pinHash(pid, p1); if (await w(() => S.store.set('auth/' + pid, { h, at: Date.now() }), '비밀번호를 바꿈.')) { S.auth = { pid, h }; saveAuth(S.auth, !!load('auth', null)); render() } break }
    case 'pinreset': { if (!needAdmin() || !confirm(`${pname(id)} 님의 비밀번호를 초기화할까요? 다음 로그인 때 새 번호를 등록하게 됨.`)) break; await w(() => S.store.del('auth/' + id), '비밀번호를 초기화함.'); break }
    case 'schday': { const mk = !S.sessions[id] && applyMarks()[id]; S.schSel = mk ? mk[0].sid : id; if (mk) S.schM = mk[0].sid.slice(0, 7); render(); if (mk) toast(`${fmtDate(mk[0].sid)} 경기 신청 ${mk[0].k === 'open' ? '개시' : '마감'}일.`); break }
    case 'schm': { const [yy, mm] = (S.schM || S.schSel.slice(0, 7)).split('-').map(Number); const d = new Date(yy, mm - 1 + (+el.dataset.d), 1); S.schM = `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; render(); break }
    case 'rdgo': if (!id) break; goResult(id); break;
    case 'denter': S.dIn = S.sid; render(); window.scrollTo(0, 0); break;
    case 'dexit': S.dIn = null; render(); window.scrollTo(0, 0); break;
    case 'gohome': S.tab = S.admin ? 'todo' : 'mhome'; S.mhv = 'home'; S.sub = null; S.detail = null; S.openMatch = null; S.sheet = null; S.step = null; render(); window.scrollTo(0, 0); break;
    case 'ntab': S.noticeTab = el.dataset.k; render(); window.scrollTo(0, 0); break;
    case 'parkadd': { if (!needAdmin()) break; const sid = id; const nm = document.getElementById('pk-nm').value.trim(), car = document.getElementById('pk-cr').value.replace(/\s+/g, ''); if (!nm || !car) { toast('이름과 차량번호를 입력하기.'); break }
      const pid = await ensurePlayer(nm); if (!pid) break; 
      await w(() => S.store.update(sp(sid), { [`park.${pid}`]: { car: car.slice(0, 12), at: Date.now(), manual: true } }), '주차 신청을 추가함.'); break }
    case 'parkdel': { if (!needAdmin()) break; const sid = S.sheet?.sid; if (!confirm(`${pname(id)} 님의 주차 신청을 지울까요?`)) break; const ss = S.sessions[sid]; await w(() => S.store.update(sp(sid), { [`park.${id}`]: null, parkWin: (ss.parkWin || []).filter(x => x !== id) })); break }
    case 'parkwin': { if (!needAdmin()) break; const sid = S.sheet?.sid; const ss = S.sessions[sid]; const wn = new Set(ss.parkWin || []); wn.has(id) ? wn.delete(id) : wn.add(id); await w(() => S.store.update(sp(sid), { parkWin: [...wn], parkDrawAt: ss.parkDrawAt || Date.now() })); break }
    case 'impopen': if (!needAdmin()) break; S.sheet = { type: 'import' }; render(); break;
    case 'impgo': { if (!needAdmin()) break; el.disabled = true; const ok = await importRecord(S.imp); el.disabled = false; if (ok) { S.sheet = null; S.imp = null; render() } break }
    case 'latecancel': if (!needAdmin()) break; await cancelApp(S.sid, id, null, true); break;
    case 'schedshare': case 'scheddl': { const ym = S.schedYm || defaultMonth(); const c = await drawSched(ym); const b = await new Promise(r => c.toBlob(r, 'image/png')); await shareBlob(b, `WF_일정_${ym.slice(0, 4)}년${+ym.slice(5)}월.png`, act === 'scheddl'); break }
    case 'drinkitemadd': { if (!needAdmin()) break; const ss = S.sessions[id]; const inp = document.getElementById('di-in'); const v = (inp?.value || '').trim().slice(0, 20); if (!v) { toast('예: 물 3개, 음료 2개'); inp?.focus(); break }
      const items = [...drinkItems(ss), v]; const nx = { ...ss, drinkItems: items }; if (inp) inp.value = ''; document.activeElement?.blur(); await w(() => S.store.update(sp(id), { drinkItems: items, ...((ss.duty?.drink || []).length ? { drinkTask: drinkAssign(nx, ss.duty.drink, true) } : {}) })); render(); setTimeout(() => document.getElementById('di-in')?.focus(), 60); break }
    case 'drinkitemdel': { if (!needAdmin()) break; const ss = S.sessions[id]; const items = drinkItems(ss).filter((_, i) => i !== +el.dataset.i); const nx = { ...ss, drinkItems: items, drinkTask: {} }; await w(() => S.store.update(sp(id), { drinkItems: items, drinkTask: (ss.duty?.drink || []).length ? drinkAssign(nx, ss.duty.drink) : {} })); break }
    case 'drinkshuffle': { if (!needAdmin()) break; const ss = S.sessions[id]; const ppl = ss.duty?.drink || []; if (!ppl.length || !drinkItems(ss).length) break; const tk = drinkAssign(ss, ppl); if (await w(() => S.store.update(sp(id), { drinkTask: tk }), '물품을 다시 배정함: ' + ppl.map(p => `${pname(p)} ${tk[p] || '-'}`).join(', '))) dutyLog(id, 'drink', 'shuffle', ppl, ppl, { task: tk }); break }
    case 'dutyedit': if (!needAdmin()) break; S.sheet = { type: 'duty', sid: id }; render(); break;
    case 'dutytog': { if (!needAdmin()) break; const sid = el.dataset.sid || S.sheet?.sid; const ss = S.sessions[sid]; const kind = el.dataset.kind; const b0 = (ss.duty?.[kind] || []).slice(); const cur1 = new Set(b0); const had = cur1.has(id); had ? cur1.delete(id) : cur1.add(id); const tk1 = kind === 'drink' && drinkItems(ss).length ? drinkAssign(ss, [...cur1], true) : null; if (await w(() => S.store.update(sp(sid), { [`duty.${kind}`]: [...cur1], ...(tk1 ? { drinkTask: tk1 } : {}) }))) dutyLog(sid, kind, had ? 'del' : 'add', b0, [...cur1], { who: id, ...(tk1 ? { task: tk1 } : {}) }); break }
    case 'parkedit': if (!needAdmin()) break; S.sheet = { type: 'park', sid: id }; render(); break;
    case 'parkdraw': if (!needAdmin()) break; await drawParking(id); break;
    case 'parkview': S.sheet = { type: 'parkladder', sid: id }; render(); break;
    case 'parkimg': { const ss = S.sessions[id]; if (!ss?.parkLadder) break; toast('이미지를 만드는 중…'); try { const c = await drawParkImg(id); const b = await new Promise(r => c.toBlob(r, 'image/png')); await shareBlob(b, `WDFS_주차추첨_${id}.png`, el.dataset.v === 'dl') } catch (e) { console.error(e); toast('이미지를 만들지 못함.') } break }
    case 'parkapply': S.sheet = { type: 'parkapply', sid: id }; render(); break;
    case 'parksave': { const sid = S.sheet.sid; const me = myPid(); if (!me) { toast('먼저 이름을 입력하기.'); break } if (await saveParking(sid, me, document.getElementById('pk-car2').value)) { S.sheet = null; render() } break }
    case 'parkcancel': { const me = myPid(); if (!me || !confirm('주차 신청을 취소할까요?')) break; await w(() => S.store.update(sp(id), { [`park.${me}`]: null }), '주차 신청을 취소함.'); break }
    case 'feeedit': if (!needAdmin()) break; S.feeDraft = {}; S.sheet = { type: 'feeedit', sid: id }; render(); break;
    case 'feesave': { if (!needAdmin()) break; const s1 = S.sessions[id]; if (!s1) break; const d = S.feeDraft || {}; const st = stlGet(id); const L = stlPayList(s1); const up = {};
      if (!s1.closed) { if (d.fee !== undefined) up['settle.fee'] = numOf(d.fee) || 0; if (d.fee2 !== undefined) up['settle.fee2'] = numOf(d.fee2) || 0; if (d.reward !== undefined) up['settle.reward'] = numOf(d.reward) }
      const amtOf = i => i === 0 ? (up['settle.fee'] ?? st.fee) : (up['settle.fee2'] ?? st.fee2);
      L.slice(0, 2).forEach((x, i) => { const k = 'paid' + (i ? 2 : ''); const now = d[k] ?? x.done; const amtNew = i === 0 ? up['settle.fee'] : up['settle.fee2'];
        if (now && !x.done) up[`settle.payout.${x.pid}`] = { done: true, amt: amtOf(i), at: Date.now(), by: S.me || '운영진', paidAt: null };
        else if (!now && x.done) up[`settle.payout.${x.pid}`] = { done: false, amt: amtOf(i), at: null, by: null, paidAt: null };
        else if (!now && amtNew != null) up[`settle.payout.${x.pid}.amt`] = amtNew });
      if (!Object.keys(up).length) { S.sheet = null; S.feeDraft = null; render(); break }
      if (await w(() => S.store.update(sp(id), up), '구장 예약비 · 사례금을 저장함.')) { S.sheet = null; S.feeDraft = null; render() } break }
    case 'xdel': if (!needAdmin() || hiddenRO()) break; await xDel(el.dataset.sid, el.dataset.f, id); break;
    case 'opsclear': { if (!needAdmin()) break; const ss = S.sessions[id]; if (!ss || !confirm(`${idsToNames(ss.ops)} 님의 경기 운영자 지정을 취소할까요?`)) break; const inp = document.getElementById('se-ops'); if (inp) inp.value = ''; if (await w(() => S.store.update(sp(id), { ops: [] }), '경기 운영자 지정을 취소함.')) { S.sessions[id] = { ...S.sessions[id], ops: [] }; render() } break }
    case 'staffedit': if (!needAdmin()) break; S.sheet = { type: 'staffedit', sid: id, only: el.dataset.v || null }; render(); break;
    case 'opspick': { const inp = document.getElementById('se-ops'); if (!inp) break; const nm = pname(id); const L = inp.value.split(/[,，、\n]+/).map(x => x.trim()).filter(Boolean); const i = L.indexOf(nm); i >= 0 ? L.splice(i, 1) : L.push(nm); inp.value = L.join(', '); el.classList.toggle('on', i < 0); el.setAttribute('aria-pressed', String(i < 0)); break }
    case 'rankmode': { if (!needAdmin()) break; const v = el.dataset.v === 'rate' ? 'rate' : 'pts'; if (v === rankMode()) break; const fl = { ...(S.meta?.flags || {}), rankMode: v }; S.meta = { ...(S.meta || {}), flags: fl }; S.winOpen = null; render(); await w(() => S.store.set('meta/flags', fl), v === 'rate' ? '개인 순위를 승률 방식으로 바꿈.' : '개인 순위를 승점 방식으로 바꿈.'); break }
    case 'goalper': S.goalPer = el.dataset.k; S.goalOpen = null; render(); break;
    case 'goalopen': S.goalOpen = S.goalOpen === id ? null : id; render(); break;
    case 'winby': S.winBy = el.dataset.k === 'avg' ? 'avg' : 'pts'; S.winOpen = null; render(); break;
    case 'winper': S.winPer = el.dataset.k; S.winOpen = null; render(); break;
    case 'winopen': S.winOpen = S.winOpen === id ? null : id; render(); break;
    case 'staffsave': { const sid = S.sheet.sid; const res = await namesToIds(document.getElementById('se-res').value), opsLk = opsLocked(S.sessions[sid]), ops = opsLk ? null : await namesToIds(document.getElementById('se-ops').value); /* 0.6.119 마감 전에는 운영자를 이 저장으로 건드리지 않음 (취소한 운영자가 숨은 칸 값으로 되살아나던 문제) */
      if (await w(() => S.store.update(sp(sid), opsLk ? { p0: res } : { p0: res, ops }), '저장함.')) { S.sheet = null; render() } break }
    case 'appname': { const ss = S.sessions[id]; const a = ss && myApp(ss); if (a) { S.sheet = { type: 'appname', sid: id, key: a.k }; render() } break }
    case 'appnamego': { const sh = S.sheet; let v = myPid() ? pname(myPid()) : (document.getElementById('an-name')?.value || ''); if (!v.trim()) { toast('이름을 입력하기.'); break }
      if (!myPid()) { const pid0 = await loginFlow(v, document.getElementById('an-pin')?.value, document.getElementById('an-auto')?.checked); if (!pid0) break; v = pname(pid0) } const pkOn = document.getElementById('pk-on')?.checked, pkCar = document.getElementById('pk-car')?.value; if (pkOn && !(pkCar || '').trim()) { toast('주차 신청을 하려면 차량번호를 입력하기.'); break }
      if (await setAppName(sh.sid, sh.key, v)) { if (pkOn) { const pid = findPlayer(v.replace(/\(\s*게\s*\)/g, '').trim()); if (pid) await saveParking(sh.sid, pid, pkCar) } S.sheet = null; render() } break }
    case 'appnameadmin': { if (!needAdmin()) break; const v = prompt('이 신청자의 이름을 입력하기'); if (v && v.trim()) await setAppName(S.sid, id, v); break }
    case 'apprm': { if (!needAdmin()) break; await cancelApp(S.sid, el.dataset.pid || null, id, true, true); break }
    case 'tierwhy': { const ss = S.sessions[S.sid] || cur(); const sid = ss?.date; let k = el.dataset.k; if (!k) { const m = myApp(ss); k = m?.k || (myPid() ? 'auto-' + myPid() : null) } if (!sid || !k) break; S.sheet = { type: 'tierwhy', sid, k }; render(); break }
    case 'tierset': { if (!needAdmin()) break; S.sheet = { type: 'tier', sid: S.sid, k: el.dataset.k }; render(); break }
    case 'tierpick': { if (!needAdmin()) break; const sh = S.sheet; if (!sh || sh.type !== 'tier') break; const v = el.dataset.v; const ss = S.sessions[sh.sid]; if (!ss || ss.stage !== 'apply') { toast('신청 단계에서만 순위를 바꿀 수 있음.'); break }
      const r = classify(ss).rows.find(x => x.k === sh.k); const nm = r?.pid ? pname(r.pid) : '이 신청자'; const val = v === 'auto' ? null : +v;
      if (await w(() => S.store.update(sp(sh.sid), { [`tierOv.${sh.k}`]: val }))) { S.sheet = null; toast(val == null ? `${nm} 님 순위를 자동 계산으로 되돌림.` : `${nm} 님을 ${TIER[val]}로 바꿈.`); render() } break }
    case 'p0toggle': { if (!needAdmin()) break; const p0 = new Set(s.p0 || []); p0.has(id) ? p0.delete(id) : p0.add(id); await w(() => S.store.update(sp(S.sid), { p0: [...p0] })); break }
    case 'colorpick': { const k = el.dataset.k; if (!(S.admin || myTeam(s) === k)) break; S.sheet = { type: 'colorpick', k }; render(); break }
    case 'colorset': { const k = S.sheet?.k, c = el.dataset.c; if (!k || !(S.admin || myTeam(s) === k)) break; const old = team(s, k).name; S.sheet = null; render();
      const ok = await w(() => S.store.txn(sp(S.sid), d => { if (!d) return null; if (KEYS.some(o => o !== k && d.teams?.[o]?.colorName === c)) return null; d.teams[k] = { ...(d.teams[k] || {}), colorName: c }; return d }));
      if (!ok) { toast('다른 팀이 쓰는 색.'); break } if (old !== c) { sysChat(`${old} 팀이 ${c}(으)로 색을 바꿈.`); delete S.poster[S.sid] } break }
    case 'recolor': { const k = el.dataset.k; if (!(S.admin || myTeam(s) === k)) break; const old = team(s, k).name;
      const ok = await w(() => S.store.txn(sp(S.sid), d => { if (!d || d.ladder || d.cardgame || (d.draftStatus || 'ready') !== 'ready') return null; d.teams[k] = { ...(d.teams[k] || {}), colorName: null }; return d }));
      if (!ok) { toast('순번 정하기가 시작돼서 색을 바꿀 수 없음.'); break } sysChat(`${pname(s.captains?.[k])} 주장이 ${old} 색을 내려놓음. 다시 고르기.`); break }
    case 'cardstart': if (!needAdmin()) break; await startCards(); break;
    case 'drawcard': await drawCard(+el.dataset.i); break;
    case 'reorder': S.sheet = null; if (!needAdmin() || !confirm('순번을 다시 정할까요?')) break; await resetOrder(); break;
    case 'coloropen': if (!needAdmin()) break; if (joinedCount(s) < TK(s).length && !confirm('아직 모든 주장이 입장하지 않음. 그래도 색 선택을 시작할까요?')) break;
      if (await w(() => S.store.update(sp(S.sid), { 'room.colorOpen': true }))) sysChat('색 선택 시작. 주장은 팀 색 고르기!'); break;
    case 'roommenu': S.sheet = { type: 'roommenu' }; render(); break;
    case 'stageback': if (!needAdmin()) break; await stageBack(el.dataset.v); break;
    case 'caladd2': S.sheet = { type: 'calpick', id }; render(); break;
    case 'calics': S.sheet = null; render(); await calDownload(id); break;
    case 'calgoo': S.sheet = null; render(); window.open(calGoogle(id), '_blank', 'noopener'); break;
    case 'rejguest': { const L = S.rejNames || []; S.rejNames = null; if (L.length) await addApplicants(L.map(n => n + '(게)')); else render(); break }
    case 'rejclose': S.rejNames = null; render(); break;
    case 'pdesign': { if (!needAdmin()) break; const kind = el.dataset.k, d = candList(kind)[+el.dataset.i]; if (!d) break; document.querySelectorAll(`.pth[data-k="${kind}"]`).forEach(b => b.classList.toggle('on', b === el)); toast('시안을 적용하는 중…'); await applyDesign(kind, { ...d }); toast(`${dName(kind, d)} 시안으로 바꿈.`); render(); break }
    case 'pnew': { const kind = el.dataset.k; S.cand ??= {}; (S.candNew ??= {})[kind] = 1; const cd = kind === 'team' ? teamDesign(cur()) : schedDesign(); S.cand[kind] = [{ ...cd }, ...newDesigns(kind, 5)]; render(); break }
    case 'preset': { const kind = el.dataset.k; S.cand[kind] = DESIGN_PRESETS[kind].map(x => ({ ...x })); S.candNew[kind] = 0; render(); break }
    case 'pfont': { if (!needAdmin()) break; await setPosterFont(el.dataset.k || 'team', el.dataset.v); break }
    case 'apord': S.apord = el.dataset.v === 'time' ? 'time' : 'rank'; render(); break;
    case 'resv': S.resv = el.dataset.k; render(); break;
    case 'mhv': S.mhv = el.dataset.k; render(); window.scrollTo(0, 0); break;
    case 'setv': S.setv = el.dataset.k; render(); window.scrollTo(0, 0); break;
    case 'memv': S.memv = el.dataset.k; render(); window.scrollTo(0, 0); break;
    case 'outkind': S.outKind = el.dataset.v; render(); break;
    case 'outadd': { if (!needAdmin()) break; const nm = (document.getElementById('out-name')?.value || '').trim(); const pid = nm && findPlayer(nm); if (!pid) { toast('회원 이름을 확인하기.'); break } const kd = S.outKind || 'left'; const dt = document.getElementById('out-date')?.value || today(); const why = (document.getElementById('out-why')?.value || '').trim().slice(0, 80);
      if (!confirm(`${pname(pid)} 님을 ${MSTAT[kd]} 처리할까요?\n로그인할 수 없고 신청·명단에서 빠짐. 회원 정보와 지난 기록은 남음.`)) break;
      if (await w(() => S.store.update('players/' + pid, { status: kd, guest: false, staff: false, outAt: dt }), `${pname(pid)} 님을 ${MSTAT[kd]} 처리함.`)) { if (why) { const c = S.contacts?.[pid] || {}; S.store.set('contacts/' + pid, { ...c, outReason: why }).catch(() => { }) } render() } break }
    case 'outundo': { if (!needAdmin() || !confirm(`${pname(id)} 님을 정회원으로 되돌릴까요? 다시 로그인할 수 있음.`)) break; await w(() => S.store.update('players/' + id, { status: 'active', outAt: null }), '정회원으로 되돌림.'); break }
    case 'attper': S.attPer = el.dataset.k; S.attOpen = null; render(); break;
    case 'attopen': S.attOpen = S.attOpen === id ? null : id; render(); break;
    case 'dutyn': { if (!needAdmin()) break; const ss = S.sessions[id]; const k = el.dataset.kind; const f = k === 'drink' ? 'drinkN' : 'ballN'; const v = Math.min(Math.max(1, participants(ss).length), Math.max(1, dutyN(ss, k) + (+el.dataset.d))); await w(() => S.store.update(sp(id), { [f]: v })); break }
    case 'parkn': { if (!needAdmin()) break; const ss = S.sessions[id]; const v = Math.max(0, Math.min(10, parkN(ss) + (+el.dataset.d))); await w(() => S.store.update(sp(id), { parkN: v }), v ? `주차 자리 ${v}대` : '이번 경기는 주차 없음으로 바꿈.'); break }
    case 'dutydraw': { if (!needAdmin()) break; const k = el.dataset.kind; const sid0 = id; dutySpin(sid0, k, pick => { const ss = S.sessions[sid0]; const b0 = (ss.duty?.[k] || []).slice(); const tk = k === 'drink' ? drinkAssign(ss, pick) : null; return w(() => S.store.update(sp(sid0), { [`duty.${k}`]: pick, ...(tk ? { drinkTask: tk } : {}) }), `${k === 'drink' ? '물당' : '공당'}: ${pick.map(p => pname(p) + (tk?.[p] ? `(${tk[p]})` : '')).join(', ')}`).then(ok => { if (ok) dutyLog(sid0, k, b0.length ? 'redraw' : 'draw', b0, pick, tk ? { task: tk } : null); return ok }) }); break }
    case 'dutyboth': { if (!needAdmin()) break; const sid0 = id; dutySpin(sid0, 'ball', async b => { const bb = (S.sessions[sid0].duty?.ball || []).slice(); if (await w(() => S.store.update(sp(sid0), { 'duty.ball': b }))) dutyLog(sid0, 'ball', bb.length ? 'redraw' : 'draw', bb, b); const ss = S.sessions[sid0]; ss.duty = { ...(ss.duty || {}), ball: b };
      dutySpin(sid0, 'drink', dk => { const db0 = (S.sessions[sid0].duty?.drink || []).slice(); const tk = drinkAssign(S.sessions[sid0], dk); return w(() => S.store.update(sp(sid0), { 'duty.drink': dk, drinkTask: tk }), `공당: ${b.map(pname).join(', ')} · 물당: ${dk.map(pname).join(', ')}`).then(ok => { if (ok) dutyLog(sid0, 'drink', db0.length ? 'redraw' : 'draw', db0, dk, { task: tk }); return ok }) }) }); break }
    case 'presopen': S.presOpen = !S.presOpen; drawPres(); break;
    case 'caph': S.sheet = { type: 'caph', id }; render(); break;
    case 'attp': S.sheet = { type: 'attp', id }; render(); break;
    case 'myfield': S.sheet = { type: 'myfield', k: el.dataset.k }; render(); break;
    case 'mypref': S.sheet = { type: 'mypref', k: el.dataset.k }; render(); break;
    case 'mdetail': S.sheet = { type: 'mdetail', id }; render(); break;
    case 'attimp': if (!needAdmin()) break; S.attImp = {}; S.sheet = { type: 'attimp' }; render(); break;
    case 'attparse': { const text = document.getElementById('att-txt')?.value || '', total = document.getElementById('att-tot')?.value || ''; S.attImp = { text, total, res: attParse(text, total) }; render(); break }
    case 'attsave': { if (!needAdmin()) break; const r = S.attImp?.res; if (!r) break; const up = attUp(); const nx = { dates: { ...(up.dates || {}) }, base: { ...(up.base || {}) }, baseTotal: +up.baseTotal || 0, at: Date.now() };
      nx.named = { ...(up.named || {}) }; if (r.kind === 'summary') { nx.base = r.base; nx.baseTotal = r.baseTotal } else { const ds = new Set([...Object.keys(r.dates), ...Object.keys(r.named || {})]); ds.forEach(d => { nx.dates[d] = r.dates[d] || []; if ((r.named || {})[d]?.length) nx.named[d] = r.named[d]; else delete nx.named[d] }) }
      const ok = await w(() => S.store.set('meta/att', nx), '출석 기록을 저장함.'); if (ok) { S.meta = S.meta || {}; S.meta.att = nx; S.attImp = {}; S.sheet = null; render() } break }
    case 'attclear': { if (!needAdmin()) break; if (!confirm('올린 출석 기록을 모두 지울까요? 앱에서 진행한 경기 기록은 그대로 남음.')) break; const ok = await w(() => S.store.set('meta/att', { dates: {}, named: {}, base: {}, baseTotal: 0, at: Date.now() }), '올린 기록을 지움.'); if (ok) { S.meta.att = { dates: {}, named: {}, base: {}, baseTotal: 0 }; render() } break }
    case 'sheetping': try { const d = await sheetGet({ action: 'ping' }); S.sheetPing = true; S.sheetName = d?.name || ''; if (d?.url && !sheetCfg().view && S.admin) { await S.store.set('meta/sheet', { ...sheetCfg(), view: d.url, at: Date.now() }).catch(() => { }) } } catch { S.sheetPing = false } render(); break;
    case 'sheeturl': { if (!needAdmin()) break; const f = el.dataset.f; const cur = f === 'exec' ? sheetUrl() : sheetView();
      const v = prompt(f === 'exec' ? '기록 시트 웹 앱 주소 (Apps Script 배포 → 웹 앱 URL, …/exec 로 끝나요)\n비우면 기본 주소로 돌아감.' : '기록 시트 원본 주소 (구글 시트를 열었을 때 주소창의 주소)\n비우면 링크가 사라짐.', cur); if (v == null) break; const t = v.trim();
      if (t && f === 'exec' && !/^https:\/\/script\.google\.com\/.+\/exec(\?.*)?$/.test(t)) { toast('웹 앱 주소는 https://script.google.com/…/exec 형식이어야 함.'); break }
      if (t && f === 'view' && !/^https:\/\/docs\.google\.com\/spreadsheets\//.test(t)) { toast('구글 시트 주소(https://docs.google.com/spreadsheets/…)를 넣기.'); break }
      const nx = { ...sheetCfg(), [f]: t, at: Date.now() }; if (await w(() => S.store.set('meta/sheet', nx), t ? '시트 주소를 바꿈. 모든 운영진 기기에 적용됨.' : '기본값으로 돌림.')) { S.meta = S.meta || {}; S.meta.sheet = nx; S.sheetPing = null; S.sheetRecP = null; save('sheetRec', null); if (f === 'exec') save('sheetHash', {}); render() } break }
    case 'sheetkey': { if (!needAdmin()) break; const v = prompt('기록 시트의 연동 키를 입력하기 (시트 메뉴 WD 기록 → 연동 키 보기)', sheetKey()); if (v == null) break; save('sheetKey', v.trim()); save('sheetHash', {}); toast(v.trim() ? '연동 키를 저장함.' : '연동 키를 지움.'); render(); sheetAutoSync(); break }
    case 'sheetsum': try { await sheetPost({ action: 'rebuildSummary' }); toast('시트의 선수기록을 다시 계산함.') } catch (e) { toast('실패: ' + e.message) } break;
    case 'sheetmigrate': { if (!needAdmin()) break; if (!confirm('지금까지의 경기 기록과 출석부를 기록 시트로 옮길까요?\n이미 있는 날짜는 새 내용으로 바뀜.')) break;
      try { const t = today(); const ids = Object.keys(S.sessions).filter(id => id <= t && (S.sessions[id].stage === 'match' || S.sessions[id].draftStatus === 'done' || S.sessions[id].imported)).sort(); let n = 0;
        for (const sid of ids) { S.sheetMig = `경기 기록 옮기는 중… ${++n}/${ids.length} (${fmtDate(sid)})`; render(); await sheetSyncDate(sid) }
        const up = attUp(); const rows = []; const seen = new Set(ids);
        const addRows = (d, list, toName) => { if (seen.has(d)) return; (list || []).forEach(x => rows.push({ date: d, name: toName(x), pid: S.players[x] ? x : (attFind(toName(x)) || ''), type: '참석', source: 'import' })) };
        Object.entries(up.named || {}).forEach(([d, ns]) => addRows(d, ns, x => x)); Object.entries(up.dates || {}).forEach(([d, ps]) => addRows(d, ps, x => pname(x) || x));
        const uniq = {}; rows.forEach(r => uniq[r.date + '|' + r.name] = r); const all = Object.values(uniq);
        S.sheetMig = `지난 출석부 ${all.length}건 옮기는 중…`; render(); for (let i = 0; i < all.length; i += 400) await sheetPost({ action: 'importAttendance', rows: all.slice(i, i + 400), replace: i === 0 ? true : false });
        await sheetPost({ action: 'saveMembers', members: Object.entries(S.players).map(([pid, p]) => ({ pid, name: p.name, status: MSTAT[mstatus(p)] || '' })) });
        await sheetPost({ action: 'rebuildSummary' }); S.sheetMig = `✅ 옮기기 완료 · 경기 ${ids.length}회 · 지난 출석 ${all.length}건 · 회원 ${Object.keys(S.players).length}명`; loadSheetRec(true) } catch (e) { S.sheetMig = '⚠️ 옮기다가 멈춤: ' + e.message } render(); break }
    case 'myrec': S.sheet = { type: 'myrec' }; render(); break;
    case 'hidlog': { if (!isMaster()) break; S.sheet = { type: 'hidlog', list: null }; render(); try { const L = await S.store.query('accessLog', []); if (S.sheet?.type === 'hidlog') { S.sheet.list = L.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 200); render() } } catch { toast('기록을 불러오지 못함.') } break }
    case 'hcopen': S.sheet = { type: 'hcard', sid: id || S.sid, n: el.dataset.v }; render(); break;
    case 'rxall': S.sheet = { type: 'rxall', v: el.dataset.v }; render(); break;
    case 'rxpop': S.sheet = { type: 'rxpop', sid: id, v: el.dataset.v }; render(); break;
    case 'rosters': S.sheet = { type: 'rosters', sid: id || S.sid }; render(); break;
    case 'finishdraft': await finishDraft(); break;
    case 'redodraft': if (!needAdmin()) break; await redoDraft(); break;
    case 'draftrestore': if (!needAdmin() || hiddenRO()) break; await draftRestore(); break;
    case 'mergedups': if (!needAdmin()) break; await mergeDups(); break;
    case 'aview': S.aview = el.dataset.v === 'time' ? 'time' : 'rank'; render(); break;
    case 'pairedit': { if (!needAdmin()) break; S.pairDraft = {}; S.sheet = { type: 'pairs' }; render(); break }
    case 'pairswap': { const m = M(id); if (!m) break; const D = (S.pairDraft ??= {}); const [hh, aa] = D[id] || [m.home, m.away]; D[id] = [aa, hh]; render(); break }
    case 'pairsave': { if (!needAdmin()) break; await pairSave(); break }
    case 'ordedit': { if (!needAdmin()) break; const s0 = cur(); S.ordDraft = [...(s0.order || TK(s0))]; S.sheet = { type: 'order' }; render(); break }
    case 'ordmv': { const i = +el.dataset.i, j = i + +el.dataset.d; const o = S.ordDraft; if (!o || j < 0 || j >= o.length) break; [o[i], o[j]] = [o[j], o[i]]; render(); break }
    case 'ordsave': { if (!needAdmin()) break; const s0 = cur(); const o = S.ordDraft; if (!o || o.length !== 3 || new Set(o).size !== 3) break;
      if (JSON.stringify(o) === JSON.stringify(s0.order || TK(s0))) { S.sheet = null; S.ordDraft = null; render(); break }
      const ok = await w(() => S.store.txn(sp(S.sid), d => { if (!d || d.draftStatus !== 'live' || (d.picks || []).length || d.pending) return null; d.order = [...o]; return d }));
      if (ok) { S.sheet = null; S.ordDraft = null; sysChat(`운영진이 순번을 바꿈: ${o.map((t, n) => `${n + 1}번 ${team(s0, t).name}(${pname(s0.captains?.[t])})`).join(', ')}. 1순위부터 팀원을 고름!`); toast('순번을 바꿈.'); render() } else toast('이미 지명이 시작돼서 바꿀 수 없음.'); break }
    case 'chatlog': (S.chatSeen ??= {})[S.sid] = S.chat.length; S.sheet = { type: 'chatlog' }; render(); setTimeout(() => { const m = document.querySelector('.logsheet .msgs'); if (m) m.scrollTop = m.scrollHeight }, 0); break;
    case 'adminteam': S.adminTeam = el.dataset.k; render(); break;
    case 'openroom': if (!needAdmin()) break; if (!(await freezeApps(s))) break; await openRoom(); break;
    case 'joinroom': await joinRoom(el.dataset.k); break;
    case 'leaveroom': if (confirm('드래프트 채팅방에서 나갈까요?')) await leaveRoom(); break;
    case 'ladder': if (!needAdmin()) break; await runLadder(); break;
    case 'nextturn': { const s0 = cur(); const k = pickTeamAt(s0, (s0.picks || []).length); if (!(S.admin || (myTeam(s0) === k && s0.room?.[k]?.in))) { toast('내 차례에만 선택 완료를 누를 수 있음.'); break } await nextTurn(); break }
    case 'resetroom': S.sheet = null; if (!needAdmin() || !confirm('드래프트를 처음(주장 입장)부터 다시 할까요? 지명 내역이 모두 지워짐.')) break; await openRoom(); break;
    case 'closenow': if (!needAdmin() || !confirm('지금 바로 신청을 마감할까요?')) break; await w(() => S.store.update(sp(S.sid), { applyClose: nowLocal() }), '신청을 마감함.'); break;
    case 'apply': await doApply(id, false); break;
    case 'applycancel': await doApply(id, true); break;
    case 'addsample': if (!needAdmin()) break; await addSampleManual(); break;
    case 'clearsample': if (!needAdmin()) break; await clearSample(); break;
    case 'mstat': S.mstat = el.dataset.k; render(); break;
    case 'madd': S.sheet = { type: 'madd' }; render(); break;
    case 'mbulk': S.sheet = { type: 'mbulk' }; render(); break;
    case 'mcsv': await exportMembersCSV(); break;
    case 'mdel': { const p = S.players[id]; if (!p || !confirm(`${p.name} 회원을 삭제할까요? 지난 경기 기록에는 "(삭제됨)"으로 남음. 활동을 멈춘 회원은 삭제 대신 장불회원으로 바꾸는 걸 추천함.`)) break;
      await w(async () => { await S.store.del('players/' + id); await S.store.del('contacts/' + id); try { await S.store.del('auth/' + id) } catch { } }, '삭제함.'); if (S.sheet?.type === 'mdetail') { S.sheet = null; render() } break }
    case 'maddgo': { const n = document.getElementById('ma-name').value.trim(); if (!n) { toast('이름을 입력하기.'); break } if (findPlayer(n)) { toast('같은 이름의 회원이 이미 있음.'); break }
      const ph = document.getElementById('ma-phone').value.trim(), memo = document.getElementById('ma-memo').value.trim(), st = document.getElementById('ma-st').value;
      if (await w(async () => { const nid = await S.store.add('players', { name: n.slice(0, 20), guest: st === 'guest', staff: st === 'staff', status: st, createdAt: Date.now() }); if (ph || memo) await S.store.set('contacts/' + nid, { phone: ph, memo }) }, `${n} 회원을 추가함.`)) { S.sheet = null; render() } break }
    case 'mbulkgo': { const list = parseMemberLines(document.getElementById('mb-txt').value); if (!list.length) { toast('이름을 찾지 못함.'); break } let n = 0;
      if (await w(async () => { for (const m of list) { await saveMember(m); n++ } })) { S.sheet = null; toast(`${n}명을 등록함.`); render() } break }
    case 'mfilter': S.mfilter = el.dataset.k; render(); break;
    case 'gorun': S.sid = id; S.tab = 'run'; S.step = el.dataset.step || null; S.sel = null; render(); window.scrollTo(0, 0); break;
    case 'gonotice': S.sid = id; S.tab = 'notice'; if (S.sessions[id]?.draftStatus === 'done') S.noticeTab = 'team'; else { S.noticeTab = 'month'; S.schedYm = id.slice(0, 7) } render(); window.scrollTo(0, 0); break;
    case 'delrow': S.sid = id; await deleteSessionBy(id); break;
    case 'caladd': { const d = new Date(); S.cal = { mode: 'add', y: d.getFullYear(), m: d.getMonth(), sel: [], f: { time: DEFAULTS.time, venue: DEFAULTS.venue, capacity: DEFAULTS.capacity || 18, openD: DEFAULTS.openDays, openT: DEFAULTS.openTime, closeD: DEFAULTS.closeDays, closeT: DEFAULTS.closeTime } }; S.sheet = { type: 'cal' }; render(); break }
    case 'calmove': { const [y, m] = id.split('-'); S.cal = { mode: 'move', from: id, y: +y, m: +m - 1, sel: [] }; S.sheet = { type: 'cal' }; render(); break }
    case 'calnav': { const c = S.cal; c.m += +el.dataset.d; if (c.m < 0) { c.m = 11; c.y-- } if (c.m > 11) { c.m = 0; c.y++ } render(); break }
    case 'calday': { const c = S.cal; if (c.mode === 'move') c.sel = [id]; else c.sel = c.sel.includes(id) ? c.sel.filter(x => x !== id) : [...c.sel, id]; if (c.mode !== 'move' && c.f && c.f.noAuto !== false) { const f0 = c.sel.slice().sort()[0]; c.f.no = f0 ? nextNoFor(f0) : '' } render(); break }
    case 'dutylogopen': { if (!isSuper()) break; const sid = id; S.sheet = { type: 'dutylog', sid, list: null }; render(); try { const L = await S.store.query('dutyLog', [['sid', '==', sid]]); if (S.sheet?.type === 'dutylog' && S.sheet.sid === sid) { S.sheet.list = L.sort((a, b) => b.at - a.at); render() } } catch (e) { if (S.sheet?.type === 'dutylog') { S.sheet.list = []; render() } toast(errMsg(e)) } break }
    case 'autoroles': { if (!needAdmin()) break; const ss = S.sessions[id]; if (!ss) break; const up = autoRoles(ss); const n = Object.keys(up).length;
      if (!n) { toast('채울 빈자리 없음'); break } if (await w(() => S.store.update(sp(id), up), '추천으로 채움 · 바꿀 사람만 수정')) ['ball', 'drink'].forEach(k => { if (up['duty.' + k]) dutyLog(id, k, 'auto', ss.duty?.[k] || [], up['duty.' + k], k === 'drink' && up.drinkTask ? { task: up.drinkTask } : null) }); break }
    case 'calrep': { const c = S.cal; if (!c || !c.sel.length) break; const f0 = c.sel.slice().sort()[0]; const n = Math.max(1, Math.min(12, +el.dataset.v || 4)); const L = [];
      for (let i = 0; i < n; i++) { const d = new Date(f0 + 'T00:00'); d.setDate(d.getDate() + 7 * i); const id = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; if (!S.sessions[id]) L.push(id) }
      c.sel = L; if (c.f && c.f.noAuto !== false) c.f.no = L[0] ? nextNoFor(L[0]) : ''; render(); break }
    case 'caladdgo': await addSessions(); break;
    case 'calmovego': await moveSession(); break;
    case 'copyrecruit': { const t = recruitText(S.tab === 'notice' && S.noticeTab === 'recruit' && S.sessions[S.nsid] ? S.sessions[S.nsid] : s); try { await navigator.clipboard.writeText(t); toast('모집 공지를 복사함.') } catch { prompt('아래 내용을 복사하기', t.replace(/\n/g, ' / ')) } break }
    case 'pickcolor': { const c = el.dataset.c; const k = S.admin ? (S.adminTeam || el.dataset.k) : myTeam(s); if (!k) { toast(S.admin ? '먼저 어느 팀의 색인지 고르기.' : '주장만 고를 수 있음.'); break }
      if (!S.admin && s.room?.open && !s.room?.[k]?.in) { toast('먼저 입장하기.'); break }
      if (!S.admin && s.room?.open && !s.room?.colorOpen && (s.draftStatus || 'ready') === 'ready') { toast('운영진이 색 선택을 시작하면 고를 수 있음.'); break }
      let all = false;
      const ok = await w(() => S.store.txn(sp(S.sid), d => { if (!d) return null; if (KEYS.some(o => o !== k && d.teams?.[o]?.colorName === c)) return null; d.teams = d.teams || {}; d.teams[k] = { ...(d.teams[k] || {}), colorName: c }; all = TK(d).every(o => d.teams?.[o]?.colorName); return d }));
      if (!ok) { toast('다른 팀이 먼저 고른 색.'); break } S.adminTeam = null; sysChat(`${k}팀(${pname(s.captains?.[k])} 주장)은 이제 ${c}!`); if (all && s.room?.open && !s.ladder) sysChat('팀 색이 모두 정해짐. 사다리로 순번을 정함!'); break }
    case 'sub': S.sub = el.dataset.v || null; S.detail = el.dataset.v === '' && S.tab === 'results' ? null : S.detail; render(); window.scrollTo(0, 0); break;
    case 'applist': if (el.dataset.id && S.sessions[el.dataset.id]) S.sid = el.dataset.id; S.tab = 'mhome'; S.sub = 'applist'; render(); window.scrollTo(0, 0); break;
    case 'result': S.tab = 'results'; S.detail = id; S.sub = null; render(); window.scrollTo(0, 0); break;
    case 'rank': S.rankKey = el.dataset.k; render(); break;
    case 'selswap': if (!needAdmin()) break; if (!S.sel) { S.sel = id; render(); break } if (S.sel === id) { S.sel = null; render(); break }
      { const a = S.sel; S.sel = null; if (KEYS.find(k => teamPlayers(s, k).includes(a)) === KEYS.find(k => teamPlayers(s, k).includes(id))) { S.sel = id; render(); break }
        render(); await swapPlayers(a, id) } break;
    case 'share': sharePoster(false); break;
    case 'download': sharePoster(true); break;
    case 'copytext': try { await navigator.clipboard.writeText(noticeText(s)); toast('공지 텍스트를 복사함.') } catch { prompt('아래 내용을 복사하기', noticeText(s)) } break;
    case 'mkmatches': if (!needAdmin()) break; await createMatches(); break;
    case 'open': S.openMatch = id; S.sheet = null; render(); document.querySelector('.overlay')?.scrollTo(0, 0); break;
    case 'close': S.openMatch = null; keepAwake(false); render(); break;
    case 'start': { const SW = startWhistleAt(.06); S.startBlown[m.id] = Date.now(); if (!SW.ok) whistle([.9]); await startClock(m, SW.at); break }
    case 'pause': await pauseClock(m); break;
    case 'reset': await resetClock(m); break;
    case 'end': if (confirm('경기를 종료하고 순위에 반영할까요?')) await endMatch(M(m.id)); break;
    case 'reopen': await w(() => S.store.update(mp(m.id), { status: 'live' })); break;
    case 'goal': { if (!m) break; try { navigator.vibrate?.(60) } catch { } S.sheet = { type: 'goal', match: m.id, team: el.dataset.team, step: 'scorer', at: { sec: Math.floor(elapsed(m)), half: clockInfo(m).phase } }; render(); break } // 0.6.128 + 골: 득점 선수를 고르는 창을 먼저 띄움 (누른 시점 시간으로 기록)
    case 'pickscorer': { const sh = S.sheet; S.sheet = null; render(); await addGoal(M(sh.match), sh.team, id || null, null, false, sh.at); break }
    case 'pickog': { const sh = S.sheet; S.sheet = null; render(); await addGoal(M(sh.match), sh.team, null, null, true, sh.at); break }
    case 'pickassist': { const sh = S.sheet; S.sheet = null; render(); await addGoal(M(sh.match), sh.team, sh.scorer, id || null, false); break }
    case 'delev': if (confirm('이 골 기록을 지울까요?')) await w(() => S.store.del('events/' + id)); break;
    case 'tstep': { const k = el.dataset.key, d = +el.dataset.d; const T = { ...timing(s) }; if (k === 'gk') T.gk = Math.min(30, Math.max(0, T.gk + d)); else T[k] = Math.min(45 * 60, Math.max(k === 'rest' ? 0 : 60, T[k] + d * 60)); delete T.rest; await w(() => S.store.update(sp(S.sid), { timing: T, timingV: 2 })); break }
    case 'delmatches': { if (!needAdmin()) break; const ms = sessMatches(S.sid); if (!ms.length) break;
      const evs = Object.entries(S.events).filter(([, e]) => e.session === S.sid); const played = ms.filter(m => m.status !== 'pending').length;
      if (!confirm(`${fmtDate(S.sid)} 경기 대진 ${ms.length}경기를 삭제할까요?${evs.length || played ? `\n진행된 경기 ${played}개와 골 기록 ${evs.length}건도 함께 지워짐.` : ''}\n신청자와 팀 구성은 그대로 남음.`)) break;
      if (played && prompt('기록이 있는 경기가 있음. 정말 지우려면 "삭제"라고 입력하기.') !== '삭제') { toast('삭제를 취소함.'); break }
      const ok = await w(async () => { for (const [eid] of evs) await S.store.del('events/' + eid); for (const m of ms) await S.store.del(mp(m.id)); await S.store.update(sp(S.sid), { stage: 'notice' }) }, '경기 대진을 삭제함.');
      if (ok) { S.openMatch = null; S.tab = 'run'; S.step = 'notice'; render(); window.scrollTo(0, 0) } break }
    case 'opmode': if (!S.admin && !canOp()) { toast('운영모드는 운영진만 쓸 수 있음.'); break } if (S.admin) { if (!confirm('운영모드를 끌까요?')) break; S.adminOn = false; stopAdminWatch(); save('admin', false); S.tab = 'mhome'; S.sid = null; S.step = null; S.openMatch = null; render(); window.scrollTo(0, 0); break }
      if (isSuper()) { S.sheet = null; S.adminOn = true; save('admin', true); S.tab = 'todo'; S.sid = null; S.step = null; S.openMatch = null; toast('운영모드로 전환함.'); render(); window.scrollTo(0, 0); break }
      if (isHidden()) { S.sheet = null; S.adminOn = true; save('admin', true); S.tab = 'todo'; S.sid = null; S.step = null; S.openMatch = null; S.store?.add('accessLog', { pid: myPid(), name: pname(myPid()), at: Date.now(), dev: /Mobi/i.test(navigator.userAgent) ? '📱' : '💻', kind: 'hidden-op' }).catch(() => { }); toast('숨김 모드: 보기만 할 수 있음.'); render(); window.scrollTo(0, 0); break }
      { S.sheet = { type: 'adminpin' }; render(); setTimeout(() => document.getElementById('ap-pin')?.focus(), 60) } break;
    case 'adminpinok': { const pin = (document.getElementById('ap-pin')?.value || '').trim(); if (!(await adminPinOk(pin))) { toast('비밀번호가 다름.'); const x = document.getElementById('ap-pin'); if (x) { x.value = ''; x.focus() } break }
        document.activeElement?.blur(); S.sheet = null; S.adminOn = true; save('admin', true); S.tab = 'todo'; S.sid = null; S.step = null; S.openMatch = null; toast('운영모드로 전환함.'); render(); window.scrollTo(0, 0) } break;
    case 'theme': { if (!canTheme()) break; const t = THEME_KEYS.includes(id) ? id : 'np'; S.theme = t; saveUI('theme', t); try { localStorage.setItem('wf:themeV', '2'); localStorage.setItem('wf:themeL', '1') } catch { } applyTheme(); render(); break }
    case 'whistle': { S.whistle = !S.whistle; saveUI('whistle', S.whistle); if (S.whistle) { audio(); whistle([.35]) } render(); break }
    case 'closesheet': document.activeElement?.blur?.(); S.sheet = null; render(); break;
  }
});

