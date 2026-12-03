/* ───────── storage backends ───────── */
function setDotted(obj, path, val) { const ks = path.split('.'); let o = obj; ks.slice(0, -1).forEach(k => { if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k] }); o[ks[ks.length - 1]] = val }

async function artifactStore() {
  const db = await window.claude.use('db'); if (!db) return null;
  let dl = null; try { dl = await window.claude.use('downloads') } catch { }
  const nest = patch => { const o = {}; for (const [k, v] of Object.entries(patch)) setDotted(o, k, v); return o };
  const holder = 'h' + Math.random().toString(36).slice(2, 10);
  return {
    kind: 'live', dl,
    watchCol(p, cb, opt, onErr) { let q = db.collection(p); if (opt?.order) q = q.orderBy(opt.order, 'desc').limit(opt.limit || 100);
      return q.onSnapshot(sn => { let docs = sn.docs.map(d => ({ id: d.id, ...d.data() })); if (opt?.order) docs.reverse(); cb(docs) }, e => { console.error(e); onErr && onErr(e) }) },
    get: async p => { const sn = await db.doc(p).get(); return sn.exists ? sn.data() : null },
    stamp: () => Date.now(),
    query: async (p, where) => (await listCol(p)).filter(d => where.every(([f, op, v]) => op === '==' ? d[f] === v : op === '>=' ? d[f] >= v : true)),
    set: (p, d) => db.doc(p).set(d),
    update: (p, d) => db.doc(p).update(nest(d)),
    add: async (p, d) => (await db.collection(p).add(d)).id,
    del: p => db.doc(p).delete(),
    async txn(p, fn) { return withTimeout(this._txn(p, fn), 8000) },
    async patch(p, ops) { const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b); return this.txn(p, d => { if (!d) return null;
      const at = (path, mk) => { const ks = path.split('.'); let o = d; for (let i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]] } return [o, ks[ks.length - 1]] };
      Object.entries(ops.set || {}).forEach(([k, v]) => { const [o, key] = at(k); o[key] = v });
      Object.entries(ops.union || {}).forEach(([k, v]) => { const [o, key] = at(k); const arr = Array.isArray(o[key]) ? o[key] : []; v.forEach(x => { if (!arr.some(y => eq(x, y))) arr.push(x) }); o[key] = arr });
      Object.entries(ops.remove || {}).forEach(([k, v]) => { const [o, key] = at(k); if (Array.isArray(o[key])) o[key] = o[key].filter(y => !v.some(x => eq(x, y))) });
      return d }) },
    async _txn(p, fn) { const ref = db.doc(p);
      for (let i = 0; i < 8; i++) { const r = await ref.acquire({ holder, ttlMs: 4000 });
        if (r.acquired) { const sn = await ref.get(); const nd = fn(sn.exists ? sn.data() : null); if (nd == null) throw new Error('aborted'); await ref.set(nd); return }
        await new Promise(res => setTimeout(res, 350)) }
      throw new Error('busy') }
  };
}

function withTimeout(pr, ms) { let t; return Promise.race([pr, new Promise((_, rej) => { t = setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'deadline-exceeded' })), ms) })]).finally(() => clearTimeout(t)) }
async function firebaseStore(cfg) {
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const [{ initializeApp }, F, A] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-firestore.js'), import(base + 'firebase-auth.js')]);
  const app = initializeApp(cfg); S.fbApp = app;
  await A.signInAnonymously(A.getAuth(app));
  let db; try { db = F.initializeFirestore(app, { experimentalAutoDetectLongPolling: true, ignoreUndefinedProperties: true, ...(F.persistentLocalCache ? { localCache: F.persistentLocalCache(F.persistentMultipleTabManager ? { tabManager: F.persistentMultipleTabManager() } : undefined) } : {}) }) } catch { try { db = F.initializeFirestore(app, { experimentalAutoDetectLongPolling: true, ignoreUndefinedProperties: true }) } catch { db = F.getFirestore(app) } }
  const ref = p => F.doc(db, p);
  // 휴대폰이 잠들었다 깨거나 오래 켜 둔 화면에서 서버 연결이 멈춘 채로 남으면 저장이 계속 '서버 응답이 늦어요'로 실패해요 → 연결을 끊었다 다시 붙여요 (새로고침과 같은 효과)
  let rcAt = 0; async function reconnect() { if (Date.now() - rcAt < 3000) return; rcAt = Date.now(); try { await F.disableNetwork(db); await F.enableNetwork(db) } catch (e) { console.warn('reconnect', e) } }
  let hidAt = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) hidAt = Date.now(); else if (hidAt && Date.now() - hidAt > 30000) reconnect() });
  addEventListener('online', () => reconnect());
  return {
    kind: 'live',
    watchCol(p, cb, opt, onErr) {
      let q = F.collection(db, p);
      if (opt?.where) q = F.query(q, ...opt.where.map(w => F.where(w[0], w[1], w[2])));
      if (opt?.order) q = F.query(q, F.orderBy(opt.order, 'desc'), F.limit(opt.limit || 100));
      return F.onSnapshot(q, s => { let docs = s.docs.map(d => ({ id: d.id, ...d.data(opt?.est ? { serverTimestamps: 'estimate' } : undefined) })); if (opt?.order) docs.reverse(); cb(docs) }, e => { console.error(e); onErr && onErr(e) });
    },
    get: async p => { const sn = await F.getDoc(ref(p)); return sn.exists() ? sn.data() : null },
    serverNow: async key => { const r = ref('clock/' + key); const t0 = Date.now(); await F.setDoc(r, { t: F.serverTimestamp() }); const sn = await F.getDoc(r); const t1 = Date.now(); const st = sn.data()?.t?.toMillis?.(); return st ? { st, mid: (t0 + t1) / 2, rtt: t1 - t0 } : null },
    set: (p, d) => F.setDoc(ref(p), d),
    update: (p, d) => F.updateDoc(ref(p), d),
    add: async (p, d) => (await F.addDoc(F.collection(db, p), d)).id,
    del: p => F.deleteDoc(ref(p)),
    stamp: () => F.serverTimestamp(),
    query: async (p, where) => { const sn = await F.getDocs(F.query(F.collection(db, p), ...where.map(w => F.where(w[0], w[1], w[2])))); return sn.docs.map(d => ({ id: d.id, ...d.data() })) },
    patch: (p, ops) => { const u = {}; Object.entries(ops.set || {}).forEach(([k, v]) => u[k] = v); Object.entries(ops.union || {}).forEach(([k, v]) => u[k] = F.arrayUnion(...v)); Object.entries(ops.remove || {}).forEach(([k, v]) => { if (v.length) u[k] = F.arrayRemove(...v) }); return F.updateDoc(ref(p), u) },
    txn: async (p, fn) => { for (let i = 0; ; i++) { try { return await withTimeout(F.runTransaction(db, async t => { const r = ref(p); const s = await t.get(r); const nd = fn(s.exists() ? s.data() : null); if (nd == null) throw new Error('aborted'); t.set(r, nd) }, { maxAttempts: 8 }), 8000) }
      catch (e) { const c = String(e?.code || ''); if (e?.message === 'aborted' || i >= 3 || !/aborted|unavailable|deadline|failed-precondition/.test(c)) throw e;
        if (/unavailable|deadline/.test(c)) await reconnect(); await new Promise(r => setTimeout(r, 400 * (i + 1))) } } },
    reconnect: () => reconnect()
  };
}

