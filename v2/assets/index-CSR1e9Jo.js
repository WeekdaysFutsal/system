(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
const R = document.documentElement;
const t = { x: 0, y: 0 };
let raf = 0, gyro = false;
const push = () => {
  raf = 0;
  R.style.setProperty("--tx", t.x.toFixed(3));
  R.style.setProperty("--ty", t.y.toFixed(3));
};
const set = (x, y) => {
  t.x = Math.max(-1, Math.min(1, x));
  t.y = Math.max(-1, Math.min(1, y));
  if (!raf) raf = requestAnimationFrame(push);
};
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    gyro = true;
    set(e.gamma / 30, (e.beta - 45) / 30);
  }, { passive: true });
  addEventListener("pointermove", (e) => {
    if (gyro || e.pointerType !== "mouse") return;
    set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
  }, { passive: true });
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === "function") addEventListener("pointerdown", () => D.requestPermission().catch(() => {
  }), { once: true });
}
const scriptRel = "modulepreload";
const assetsURL = function(dep, importerUrl) {
  return new URL(dep, importerUrl).href;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (deps && deps.length > 0) {
    const links = document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector(
      "meta[property=csp-nonce]"
    );
    const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
    promise = Promise.allSettled(
      deps.map((dep) => {
        dep = assetsURL(dep, importerUrl);
        if (dep in seen) return;
        seen[dep] = true;
        const isCss = dep.endsWith(".css");
        const cssSelector = isCss ? '[rel="stylesheet"]' : "";
        const isBaseRelative = !!importerUrl;
        if (isBaseRelative) {
          for (let i = links.length - 1; i >= 0; i--) {
            const link2 = links[i];
            if (link2.href === dep && (!isCss || link2.rel === "stylesheet")) {
              return;
            }
          }
        } else if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) {
          return;
        }
        const link = document.createElement("link");
        link.rel = isCss ? "stylesheet" : scriptRel;
        if (!isCss) {
          link.as = "script";
        }
        link.crossOrigin = "";
        link.href = dep;
        if (cspNonce) {
          link.setAttribute("nonce", cspNonce);
        }
        document.head.appendChild(link);
        if (isCss) {
          return new Promise((res, rej) => {
            link.addEventListener("load", res);
            link.addEventListener(
              "error",
              () => rej(new Error(`Unable to preload CSS for ${dep}`))
            );
          });
        }
      })
    );
  }
  function handlePreloadError(err) {
    const e = new Event("vite:preloadError", {
      cancelable: true
    });
    e.payload = err;
    window.dispatchEvent(e);
    if (!e.defaultPrevented) {
      throw err;
    }
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected") continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};
const CFG = window.WF_CONFIG || {};
const KEYS = ["A", "B", "C", "D"];
const K3 = ["A", "B", "C"];
const nT = (s) => [2, 3, 4].includes(+s?.nTeams) ? +s.nTeams : 3;
const TK = (s) => KEYS.slice(0, nT(s));
const R4 = (s) => Math.max(1, Math.min(3, +s?.rounds4 || 1));
const NG = (s) => nT(s) === 2 ? Math.max(1, Math.min(15, +s.games2 || 6)) : nT(s) === 4 ? 6 * R4(s) : Math.max(3, Math.min(15, +s.games3 || 9));
const RR4 = [["A", "B"], ["C", "D"], ["A", "C"], ["B", "D"], ["A", "D"], ["B", "C"]];
const nC = (s) => nT(s) === 4 ? 2 : 1;
const CK = (b, c) => c === 2 ? b + "2" : b;
function gameCard(s, m) {
  const H = team(s, m.home), A = team(s, m.away);
  const [a, b] = score(m);
  const pend = m.status === "pending";
  const w2 = m.status === "done" ? a > b ? "h" : a < b ? "a" : "d" : "";
  return `<button class="gsc st-${m.status} w-${w2}" data-act="open" data-id="${m.id}" aria-label="${m.n}경기 ${esc(H.name)} ${pend ? "대" : a + "대" + b} ${esc(A.name)}"><em class="gno">${gno(m.n)}${nC(s) === 2 ? ` · ${mcourt(m)}구장` : ""}${m.status === "live" ? ' <i class="glive">LIVE</i>' : ""}</em><span class="gsc-s">${bib(H.color)}<b class="sh">${pend ? "" : a}</b><i>${pend ? "vs" : ":"}</i><b class="sa">${pend ? "" : b}</b>${bib(A.color)}</span><small>${esc(H.name)} · ${esc(A.name)}</small></button>`;
}
const gno = (n) => `GAME ${String(n).padStart(2, "0")}`;
const mcourt = (m) => +m?.court === 2 ? 2 : 1;
function courtOps(s, c) {
  const o = s?.ops || [];
  return nC(s) === 2 ? o[c - 1] && S.players[o[c - 1]] ? [o[c - 1]] : [] : o.filter((p) => p && S.players[p]);
}
function venueShort(s) {
  const one = (v) => {
    v = String(v || "");
    const m = v.match(/(\d+)\s*구장/);
    return m ? m[1] + "구장" : v.split(/\s+/).pop().slice(0, 6);
  };
  return nC(s) === 2 && s.venue2 ? `${one(s.venue).replace("구장", "")}·${one(s.venue2)}` : one(s.venue);
}
function venueTxt(s) {
  return nC(s) === 2 && s.venue2 ? `${s.venue || ""} · ${s.venue2}` : s.venue;
}
function courtShort(s, c) {
  const a = (s.venue || "").split(" "), b = (s.venue2 || "").split(" ");
  let i = 0;
  while (i < a.length - 1 && i < b.length - 1 && a[i] === b[i]) i++;
  return (c === 2 ? b : a).slice(i).join(" ") || courtName(s, c);
}
function courtName(s, c) {
  return c === 2 ? s.venue2 || "2구장" : s.venue || "1구장";
}
function mmC(s) {
  if (nC(s) !== 2) return 1;
  if (S.mmCourt === 1 || S.mmCourt === 2) return S.mmCourt;
  const i = (s.ops || []).indexOf(myPid());
  return i === 1 ? 2 : 1;
}
function courtMs(s, c) {
  const ms = sessMatches(s.date);
  return nC(s) === 2 ? ms.filter((m) => mcourt(m) === c) : ms;
}
const recTeams = (n) => n >= 22 ? 4 : n >= 13 ? 3 : 2;
const PAIRS = [["A", "B"], ["B", "C"], ["C", "A"]];
const STAGES = [["apply", "신청"], ["captain", "주장"], ["draft", "드래프트"], ["trade", "밸런스 조정"], ["notice", "공지"], ["match", "경기"]];
const APP_VERSION = "0.6.153";
const DEF_TIMING = { h1: 360, gk: 3, h2: 360, rest: 0 };
const PALETTE = CFG.colors || [{ name: "BLUE", color: "#1E46C8" }, { name: "BLACK", color: "#16181C" }, { name: "RED", color: "#D7263D" }, { name: "WHITE", color: "#F2F3F5" }, { name: "YELLOW", color: "#F5C518" }, { name: "GREEN", color: "#1E9E57" }];
const NEUTRAL = { A: "#5B6573", B: "#8A939E", C: "#B3BAC4", D: "#4A5260" };
const VENUES = CFG.venues || ["용산 아이파크몰 The Base 1구장", "용산 아이파크몰 The Base 2구장", "용산 아이파크몰 The Base 3구장", "용산 아이파크몰 The Base 4구장", "용산 아이파크몰 The Base 5구장", "용산 아이파크몰 The Base 6구장", "용산 아이파크몰 The Base 7구장", "서울 월드컵경기장 풋살장 A면", "서울 월드컵경기장 풋살장 B면", "서울 월드컵경기장 풋살장 C면", "마루공원 풋살장 1면", "마루공원 풋살장 2면", "일원 에코파크 풋살장"];
function venuePicker(value, attrs, customAttrs) {
  const custom = value && !VENUES.includes(value);
  const sel = custom ? "__custom" : value || "";
  return `<select class="inp" ${attrs}>${!value ? '<option value="">장소를 고르기</option>' : ""}${VENUES.map((v) => `<option value="${esc(v)}" ${sel === v ? "selected" : ""}>${esc(v)}</option>`).join("")}<option value="__custom" ${sel === "__custom" ? "selected" : ""}>✏️ 직접 입력…</option></select>${sel === "__custom" ? `<input class="inp" type="text" style="margin-top:6px" placeholder="구장 이름을 입력하기" value="${esc(value === "__custom" ? "" : value || "")}" ${customAttrs}>` : ""}`;
}
const venueList = () => `<datalist id="venue-list">${VENUES.map((v) => `<option value="${esc(v)}">`).join("")}</datalist>`;
const isBase = (s) => /the\s*base/i.test(s?.venue || "");
const DEFAULTS = { time: "21:00", venue: "용산 7구장", notice: "", openDays: 6, openTime: "13:00", closeDays: 2, closeTime: "20:00", ...CFG.defaults || {} };
function setDotted(obj, path, val) {
  const ks = path.split(".");
  let o = obj;
  ks.slice(0, -1).forEach((k) => {
    if (typeof o[k] !== "object" || o[k] === null) o[k] = {};
    o = o[k];
  });
  o[ks[ks.length - 1]] = val;
}
async function artifactStore() {
  const db = await window.claude.use("db");
  if (!db) return null;
  let dl = null;
  try {
    dl = await window.claude.use("downloads");
  } catch {
  }
  const nest = (patch) => {
    const o = {};
    for (const [k, v] of Object.entries(patch)) setDotted(o, k, v);
    return o;
  };
  const holder = "h" + Math.random().toString(36).slice(2, 10);
  return {
    kind: "live",
    dl,
    watchCol(p, cb, opt, onErr) {
      let q = db.collection(p);
      if (opt?.order) q = q.orderBy(opt.order, "desc").limit(opt.limit || 100);
      return q.onSnapshot((sn) => {
        let docs = sn.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (opt?.order) docs.reverse();
        cb(docs);
      }, (e) => {
        console.error(e);
        onErr && onErr(e);
      });
    },
    get: async (p) => {
      const sn = await db.doc(p).get();
      return sn.exists ? sn.data() : null;
    },
    stamp: () => Date.now(),
    query: async (p, where) => (await listCol(p)).filter((d) => where.every(([f, op, v]) => op === "==" ? d[f] === v : op === ">=" ? d[f] >= v : true)),
    set: (p, d) => db.doc(p).set(d),
    update: (p, d) => db.doc(p).update(nest(d)),
    add: async (p, d) => (await db.collection(p).add(d)).id,
    del: (p) => db.doc(p).delete(),
    async txn(p, fn) {
      return withTimeout(this._txn(p, fn), 8e3);
    },
    async patch(p, ops) {
      const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      return this.txn(p, (d) => {
        if (!d) return null;
        const at = (path, mk) => {
          const ks = path.split(".");
          let o = d;
          for (let i = 0; i < ks.length - 1; i++) {
            if (o[ks[i]] == null || typeof o[ks[i]] !== "object") o[ks[i]] = {};
            o = o[ks[i]];
          }
          return [o, ks[ks.length - 1]];
        };
        Object.entries(ops.set || {}).forEach(([k, v]) => {
          const [o, key] = at(k);
          o[key] = v;
        });
        Object.entries(ops.union || {}).forEach(([k, v]) => {
          const [o, key] = at(k);
          const arr = Array.isArray(o[key]) ? o[key] : [];
          v.forEach((x) => {
            if (!arr.some((y) => eq(x, y))) arr.push(x);
          });
          o[key] = arr;
        });
        Object.entries(ops.remove || {}).forEach(([k, v]) => {
          const [o, key] = at(k);
          if (Array.isArray(o[key])) o[key] = o[key].filter((y) => !v.some((x) => eq(x, y)));
        });
        return d;
      });
    },
    async _txn(p, fn) {
      const ref = db.doc(p);
      for (let i = 0; i < 8; i++) {
        const r = await ref.acquire({ holder, ttlMs: 4e3 });
        if (r.acquired) {
          const sn = await ref.get();
          const nd = fn(sn.exists ? sn.data() : null);
          if (nd == null) throw new Error("aborted");
          await ref.set(nd);
          return;
        }
        await new Promise((res) => setTimeout(res, 350));
      }
      throw new Error("busy");
    }
  };
}
function withTimeout(pr, ms) {
  let t2;
  return Promise.race([pr, new Promise((_, rej) => {
    t2 = setTimeout(() => rej(Object.assign(new Error("timeout"), { code: "deadline-exceeded" })), ms);
  })]).finally(() => clearTimeout(t2));
}
async function firebaseStore(cfg) {
  const base = "https://www.gstatic.com/firebasejs/10.12.2/";
  const [{ initializeApp }, F, A] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-firestore.js"), import(base + "firebase-auth.js")]);
  const app = initializeApp(cfg);
  S.fbApp = app;
  await A.signInAnonymously(A.getAuth(app));
  let db;
  try {
    db = F.initializeFirestore(app, { experimentalAutoDetectLongPolling: true, ignoreUndefinedProperties: true, ...F.persistentLocalCache ? { localCache: F.persistentLocalCache(F.persistentMultipleTabManager ? { tabManager: F.persistentMultipleTabManager() } : void 0) } : {} });
  } catch {
    try {
      db = F.initializeFirestore(app, { experimentalAutoDetectLongPolling: true, ignoreUndefinedProperties: true });
    } catch {
      db = F.getFirestore(app);
    }
  }
  const ref = (p) => F.doc(db, p);
  let rcAt = 0;
  async function reconnect() {
    if (Date.now() - rcAt < 3e3) return;
    rcAt = Date.now();
    try {
      await F.disableNetwork(db);
      await F.enableNetwork(db);
    } catch (e) {
      console.warn("reconnect", e);
    }
  }
  let hidAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hidAt = Date.now();
    else if (hidAt && Date.now() - hidAt > 3e4) reconnect();
  });
  addEventListener("online", () => reconnect());
  return {
    kind: "live",
    watchCol(p, cb, opt, onErr) {
      let q = F.collection(db, p);
      if (opt?.where) q = F.query(q, ...opt.where.map((w2) => F.where(w2[0], w2[1], w2[2])));
      if (opt?.order) q = F.query(q, F.orderBy(opt.order, "desc"), F.limit(opt.limit || 100));
      return F.onSnapshot(q, (s) => {
        let docs = s.docs.map((d) => ({ id: d.id, ...d.data(opt?.est ? { serverTimestamps: "estimate" } : void 0) }));
        if (opt?.order) docs.reverse();
        cb(docs);
      }, (e) => {
        console.error(e);
        onErr && onErr(e);
      });
    },
    get: async (p) => {
      const sn = await F.getDoc(ref(p));
      return sn.exists() ? sn.data() : null;
    },
    serverNow: async (key) => {
      const r = ref("clock/" + key);
      const t0 = Date.now();
      await F.setDoc(r, { t: F.serverTimestamp() });
      const sn = await F.getDoc(r);
      const t1 = Date.now();
      const st = sn.data()?.t?.toMillis?.();
      return st ? { st, mid: (t0 + t1) / 2, rtt: t1 - t0 } : null;
    },
    set: (p, d) => F.setDoc(ref(p), d),
    update: (p, d) => F.updateDoc(ref(p), d),
    add: async (p, d) => (await F.addDoc(F.collection(db, p), d)).id,
    del: (p) => F.deleteDoc(ref(p)),
    stamp: () => F.serverTimestamp(),
    query: async (p, where) => {
      const sn = await F.getDocs(F.query(F.collection(db, p), ...where.map((w2) => F.where(w2[0], w2[1], w2[2]))));
      return sn.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    patch: (p, ops) => {
      const u = {};
      Object.entries(ops.set || {}).forEach(([k, v]) => u[k] = v);
      Object.entries(ops.union || {}).forEach(([k, v]) => u[k] = F.arrayUnion(...v));
      Object.entries(ops.remove || {}).forEach(([k, v]) => {
        if (v.length) u[k] = F.arrayRemove(...v);
      });
      return F.updateDoc(ref(p), u);
    },
    txn: async (p, fn) => {
      for (let i = 0; ; i++) {
        try {
          return await withTimeout(F.runTransaction(db, async (t2) => {
            const r = ref(p);
            const s = await t2.get(r);
            const nd = fn(s.exists() ? s.data() : null);
            if (nd == null) throw new Error("aborted");
            t2.set(r, nd);
          }, { maxAttempts: 8 }), 8e3);
        } catch (e) {
          const c = String(e?.code || "");
          if (e?.message === "aborted" || i >= 3 || !/aborted|unavailable|deadline|failed-precondition/.test(c)) throw e;
          if (/unavailable|deadline/.test(c)) await reconnect();
          await new Promise((r) => setTimeout(r, 400 * (i + 1)));
        }
      }
    },
    reconnect: () => reconnect()
  };
}
function load(k, d) {
  try {
    const v = localStorage.getItem("wf:" + k);
    return v === null ? d : JSON.parse(v);
  } catch {
    return d;
  }
}
function save(k, v) {
  try {
    localStorage.setItem("wf:" + k, JSON.stringify(v));
  } catch {
  }
}
const S = {
  get admin() {
    return this.adminOn;
  },
  store: null,
  ready: 0,
  err: "",
  players: {},
  sessions: {},
  matches: {},
  events: {},
  chat: [],
  chatSid: null,
  unsubChat: null,
  tab: load("admin", false) ? "todo" : "mhome",
  mfilter: "up",
  cal: null,
  sub: null,
  detail: null,
  rankKey: "g",
  sid: null,
  step: null,
  openMatch: null,
  sheet: null,
  sel: null,
  statsSort: "pts",
  adminOn: load("admin", false),
  me: load("me", ""),
  auth: null,
  schedSig: {},
  startBlown: {},
  capLinks: load("caplinks", {}),
  linkErr: "",
  whistle: load("whistle", true),
  fsFlip: load("fsflip", false),
  prev: {},
  pending: false,
  poster: {}
};
const p2 = (n) => String(n).padStart(2, "0");
function nowLocal() {
  const d = /* @__PURE__ */ new Date();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
}
function today() {
  const d = /* @__PURE__ */ new Date();
  return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
const ib = (h) => h ? `<span class="ib" role="button" tabindex="0" aria-label="설명 보기" data-t="${esc(h)}">i</span>` : "";
const ibm = (h) => h ? `<i class="ibm" data-t="${esc(h)}"></i>` : "";
function ibPlace(root) {
  document.querySelectorAll("i.ibm").forEach((m) => {
    const h = m.dataset.t;
    let tgt = null, el = m;
    for (let up = 0; up < 3 && !tgt && el && el !== document.body; up++) {
      let p = el.previousElementSibling, k = 0;
      while (p && k < 6 && !tgt) {
        if (p.matches("h1,h2,h3,h4")) tgt = p;
        else if (p.matches(".hp-hd,.pnh2,.stl-head,.redobar,.resetbar,.dupbar,.field,.row")) tgt = p.querySelector("h1,h2,h3,h4,b,label");
        p = p.previousElementSibling;
        k++;
      }
      el = el.parentElement;
      if (!tgt && el && el.matches(".panel,.redobar,.resetbar,.dupbar,.sheet,.field")) {
        const f = el.querySelector("h1,h2,h3,h4,b");
        if (f && f.compareDocumentPosition(m) & 4) tgt = f;
      }
    }
    const s = document.createElement("span");
    s.className = "ib";
    s.setAttribute("role", "button");
    s.tabIndex = 0;
    s.setAttribute("aria-label", "설명 보기");
    s.dataset.t = h;
    s.textContent = "i";
    if (tgt && !tgt.querySelector(":scope > .ib")) {
      const sm = tgt.querySelector(":scope > small");
      sm ? tgt.insertBefore(s, sm) : tgt.appendChild(s);
      m.remove();
    } else {
      s.classList.add("inl");
      m.replaceWith(s);
    }
  });
}
let IBP = null;
function ibClose() {
  if (IBP) {
    IBP.remove();
    IBP = null;
  }
}
function ibOpen(b) {
  ibClose();
  const p = document.createElement("div");
  p.className = "ibpop";
  p.innerHTML = b.dataset.t;
  document.body.appendChild(p);
  IBP = p;
  p._b = b;
  const r = b.getBoundingClientRect(), vw = innerWidth, w2 = Math.min(300, vw - 24);
  p.style.maxWidth = w2 + "px";
  const pw = p.offsetWidth, ph = p.offsetHeight;
  let x = Math.max(12, Math.min(vw - pw - 12, r.left + r.width / 2 - pw / 2)), y = r.bottom + 8;
  if (y + ph > innerHeight - 8) y = Math.max(8, r.top - ph - 8);
  p.style.left = x + "px";
  p.style.top = y + "px";
}
document.addEventListener("click", (e) => {
  const b = e.target.closest?.(".ib,.ibc");
  if (!b) {
    if (IBP && !e.target.closest(".ibpop")) ibClose();
    return;
  }
  e.preventDefault();
  e.stopPropagation();
  IBP && IBP._b === b ? ibClose() : ibOpen(b);
}, true);
document.addEventListener("keydown", (e) => {
  const b = e.target.closest?.(".ib,.ibc");
  if (b && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    ibOpen(b);
  } else if (e.key === "Escape") ibClose();
});
if (matchMedia("(hover:hover)").matches) {
  document.addEventListener("mouseover", (e) => {
    const b = e.target.closest?.(".ib");
    if (b && (!IBP || IBP._b !== b)) ibOpen(b);
  });
  document.addEventListener("mouseout", (e) => {
    const b = e.target.closest?.(".ib");
    if (b && IBP?._b === b && !e.relatedTarget?.closest?.(".ibpop")) ibClose();
  });
}
addEventListener("scroll", ibClose, true);
addEventListener("resize", ibClose);
new MutationObserver((ms) => {
  if (IBP && !IBP._b.isConnected) ibClose();
  if (ms.some((x) => x.addedNodes.length) && document.querySelector("i.ibm")) ibPlace();
}).observe(document.documentElement, { childList: true, subtree: true });
function inkOn(hex) {
  const h = (hex || "#888888").replace("#", "");
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * f(parseInt(h.substr(0, 2), 16)) + 0.7152 * f(parseInt(h.substr(2, 2), 16)) + 0.0722 * f(parseInt(h.substr(4, 2), 16));
  const cw = 1.05 / (L + 0.05), cd = (L + 0.05) / 0.0611;
  return cd > cw * 1.5 ? "#131C2B" : "#FFFFFF";
}
const DOW = "일월화수목금토";
function dow(id) {
  const [y, m, d] = id.split("-");
  return DOW[new Date(+y, +m - 1, +d).getDay()];
}
function fmtDate(id) {
  const [, m, d] = id.split("-");
  return `${+m}월 ${+d}일 (${dow(id)})`;
}
function fmt(s) {
  s = Math.max(0, s);
  return p2(Math.floor(s / 60)) + ":" + p2(Math.floor(s % 60));
}
function gBadges(root) {
  if (!root) return;
  const re = /([^\s(])\(게\)/;
  const w2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => re.test(n.nodeValue) && !n.parentElement?.closest("textarea,option,select,script,style,svg,title,.no-gb") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP });
  const L = [];
  while (w2.nextNode()) L.push(w2.currentNode);
  L.forEach((n) => {
    const parts = n.nodeValue.split(/\(게\)/);
    if (parts.length < 2) return;
    const f = document.createDocumentFragment();
    parts.forEach((t2, i) => {
      if (t2) f.appendChild(document.createTextNode(t2));
      if (i < parts.length - 1) {
        if (/[^\s(]$/.test(t2)) {
          const b = document.createElement("i");
          b.className = "gbadge";
          b.textContent = "G";
          b.setAttribute("aria-label", "게스트");
          f.appendChild(b);
        } else f.appendChild(document.createTextNode("(게)"));
      }
    });
    n.replaceWith(f);
  });
}
function pname(id) {
  if (!id) return "미지정";
  const p = S.players[id];
  if (!p) return "(삭제됨)";
  return p.name + (p.guest ? "(게)" : "");
}
function team(s, k) {
  const t2 = s?.teams?.[k] || {};
  const p = PALETTE.find((x) => x.name === t2.colorName);
  if (p) return { name: p.name, color: p.color, picked: true };
  return { name: k + "팀", color: NEUTRAL[k], picked: false };
}
function allPicked(s) {
  return TK(s).every((k) => team(s, k).picked);
}
const memberNames = () => Object.values(S.players).map((p) => p.name).sort((a, b) => a.localeCompare(b, "ko"));
const MASTER_PID = "__master", MASTER_P = { name: "마스터", status: "staff", master: true };
const isMaster = () => S.auth?.pid === MASTER_PID;
const isSuper = () => isMaster();
const nhash = (s) => [...String(s || "")].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36);
const HID_H = ["1nlx987", "1i6o2ep"];
const isHidden = () => !!S.auth && !isTest() && !isMaster() && HID_H.includes(nhash(S.players[myPid()]?.name)) && !(S.players[myPid()]?.staff || S.players[myPid()]?.status === "staff");
const hiddenRO = () => !!S.admin && isHidden();
const canOp = () => S.admin || !S.auth || isSuper() || isHidden() || mstatus(S.players[myPid()]) === "staff";
const FIG_SVG = '<svg class="pfs" viewBox="0 0 80 72" aria-hidden="true"><path class="pf-body" d="M27 4Q40 11 53 4L66 7Q73 9 76 17L79 33L65 35L64 67Q40 71 16 67L15 35L1 33L4 17Q7 9 14 7Z"/><path class="pf-cuff" d="M1.9 28.6L15 30.6V35L1 33ZM78.1 28.6L65 30.6V35L79 33Z"/><path class="pf-seam" d="M15 31V21M65 31V21"/><path class="pf-colw" d="M27 4Q40 12.5 53 4"/><path class="pf-coll" d="M27 4Q40 11 53 4M25.5 5.4Q40 15.5 54.5 5.4"/></svg>';
const figHTML = (n) => {
  let t2 = String(n);
  const x = / ✕$/.test(t2);
  if (x) t2 = t2.replace(/ ✕$/, "");
  const g = /\(게\)$/.test(t2);
  if (g) t2 = t2.replace(/\(게\)$/, "");
  const L = [...t2].length;
  const sq = L > 3 ? ` sq" style="--sq:${(3 / L).toFixed(3)}` : "";
  return `${FIG_SVG}<b class="pfn${sq}">${esc(t2)}</b>${g ? '<i class="pfg" aria-label="게스트">G</i>' : ""}${x ? '<i class="pfx" aria-hidden="true">✕</i>' : ""}`;
};
const DKC = {};
function isDarkC(c) {
  c = String(c || "").trim();
  if (c in DKC) return DKC[c];
  let r = null;
  const m = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = [...h].map((x) => x + x).join("");
    r = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16));
  } else {
    const q = c.match(/^rgba?\(([^)]+)\)/i);
    if (q) {
      const v = q[1].split(/[ ,\/]+/).map(Number);
      if (v.length < 4 || v[3] > 0.5) r = v.slice(0, 3);
    }
  }
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return DKC[c] = r ? 0.2126 * f(r[0]) + 0.7152 * f(r[1]) + 0.0722 * f(r[2]) < 0.03 : null;
}
function markDark(root) {
  if (!root || root.nodeType !== 1) return;
  const els = root.matches?.("[style]") ? [root, ...root.querySelectorAll("[style]")] : root.querySelectorAll("[style]");
  for (const el of els) {
    const st = el.style;
    const c = st.getPropertyValue("--tc") || (st.background || st.backgroundColor ? st.backgroundColor : "");
    if (!c) continue;
    const d = isDarkC(c);
    if (d === null) continue;
    el.classList.toggle("tdk", d);
    el.classList.toggle("tnd", !d);
  }
}
(() => {
  const go = () => {
    const app = document.getElementById("app");
    if (!app) return setTimeout(go, 50);
    markDark(app);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === "attributes") markDark(m.target);
        else m.addedNodes.forEach(markDark);
      }
    }).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  };
  go();
})();
function bib(c) {
  return `<span class="bib" style="background:${c}"></span>`;
}
const CAPC = '<span class="capc" role="img" aria-label="주장">C</span>';
function tag(t2) {
  return `<span class="teamtag" style="background:${t2.color};color:${inkOn(t2.color)}">${esc(t2.name)}</span>`;
}
function timing(s) {
  const t2 = s?.timingV === 2 ? s.timing || {} : {};
  return { ...DEF_TIMING, ...t2, rest: 0 };
}
function cur() {
  return S.sid ? S.sessions[S.sid] : null;
}
function stageIdx(st) {
  return STAGES.findIndex((x) => x[0] === st);
}
let toastT;
function toast(t2) {
  document.querySelectorAll(".toast").forEach((x) => x.remove());
  const d = document.createElement("div");
  d.className = "toast";
  d.setAttribute("role", "status");
  d.textContent = t2;
  document.body.appendChild(d);
  clearTimeout(toastT);
  toastT = setTimeout(() => d.remove(), Math.min(7e3, Math.max(2600, String(t2).length * 75)));
}
function needAdmin() {
  if (!S.admin) {
    toast("운영진만 할 수 있음.");
    return false;
  }
  return true;
}
function rand() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let o = "";
  for (let i = 0; i < 6; i++) o += A[Math.floor(Math.random() * A.length)];
  return o;
}
const WF_BASE = window.WF_BASE || "../";
const EMBLEM_SRC = window.WF_EMBLEM || WF_BASE + "assets/emblem.png";
const IS_ARTIFACT = !!window.WF_ARTIFACT;
function isMe(id) {
  const me = myPid();
  if (!me || !id) return false;
  if (id === me) return true;
  const a = normName(S.players[id]?.name), b = normName(S.players[me]?.name);
  return !!a && a === b;
}
function myTeam(s) {
  if (!s) return null;
  const me = myPid();
  if (me) {
    const k = KEYS.find((k2) => isMe(s.captains?.[k2]));
    if (k) return k;
  }
  const l = S.capLinks[s.date || S.sid];
  if (!l) return null;
  return s.captainTokens?.[l.k] && s.captainTokens[l.k] === l.t ? l.k : null;
}
function byName(ids) {
  return [...ids].sort((a, b) => pname(a).localeCompare(pname(b), "ko"));
}
function quietView() {
  return isMaster();
}
function viewSid() {
  const me = myPid();
  if (!me) return null;
  const t2 = today();
  const q = quietView() || isSuper();
  return Object.keys(S.sessions).sort().find((id) => {
    const s = S.sessions[id];
    return id >= t2 && (q && (s.room?.open || s.draftStatus === "live")) && (s.draftStatus !== "done" || s.stage === "trade");
  }) || null;
}
function teamsPublic(s) {
  return !!s && (S.admin || stageIdx(s.stage) >= stageIdx("notice"));
}
function canDraftView(s) {
  if (!s) return false;
  if (S.admin) return true;
  const me = myPid();
  if (!me) return false;
  return KEYS.some((k) => isMe(s.captains?.[k])) || quietView() || isSuper();
}
function capSid() {
  const me = myPid();
  if (!me) return null;
  const t2 = today();
  return Object.keys(S.sessions).sort().find((id) => {
    const s = S.sessions[id];
    return id >= t2 && KEYS.some((k) => isMe(s.captains?.[k])) && (s.draftStatus !== "done" || s.stage === "trade");
  }) || null;
}
function rankMode() {
  return S.meta?.flags?.rankMode === "rate" ? "rate" : "pts";
}
function attPublic() {
  return S.meta?.flags?.attPublic !== false;
}
function betaOn() {
  return S.meta?.flags?.beta !== false;
}
const normName = (t2) => String(t2 || "").replace(/\(게\)|\(게스트\)/g, "").replace(/[^0-9A-Za-z가-힣]/g, "").trim();
function editDist(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
const KK_PRE = /^\s*(?:F\s*\.\s*M\s*\.?|FM\s*\.)\s*/i;
const kkStrip = (t2) => String(t2 || "").replace(KK_PRE, "").trim();
function kkAlias() {
  const o = {};
  Object.entries(S.meta?.kakaoAlias || {}).forEach(([k, id]) => {
    if (S.players[id]) o[k] = id;
  });
  return o;
}
function kkSuffix(n) {
  if (n.length < 2) return null;
  const c = Object.keys(S.players).filter((id) => {
    const k = normName(S.players[id].name);
    return k.length > n.length && k.endsWith(n);
  });
  return c.length === 1 ? c[0] : null;
}
function parseKakao(text) {
  const byN = {};
  Object.entries(S.players).forEach(([id, p]) => {
    const k = normName(p.name);
    if (k) (byN[k] ?? (byN[k] = [])).push(id);
  });
  const al = kkAlias();
  const toks = String(text || "").split(/[\n,，、;\t]+/).map(kkStrip).flatMap((l) => l.split(/\s+/)).map((t2) => t2.replace(/^\d+[.)\]]?/, "")).map((t2) => ({ raw: t2.trim(), n: normName(t2) })).filter((t2) => t2.n.length >= 2 && !/^(투표|참여|명|님|선택|완료|명단|기타)$/.test(t2.n));
  const seen2 = /* @__PURE__ */ new Set();
  const out = [];
  for (const t2 of toks) {
    let pid = byN[t2.n]?.[0] || al[t2.n] || null, guess = null;
    if (!pid) guess = kkSuffix(t2.n);
    if (!pid && !guess) {
      let best = null, bd = 9;
      for (const [k, ids] of Object.entries(byN)) {
        const dd = editDist(t2.n, k);
        if (dd < bd) {
          bd = dd;
          best = ids[0];
        }
      }
      if (bd <= 1 && t2.n.length >= 2) guess = best;
    }
    const key = pid || "x:" + t2.n;
    if (seen2.has(key)) continue;
    seen2.add(key);
    if (pid) out.forEach((o) => {
      if (!o.pid && o.use === pid) {
        o.use = "";
        o.guess = null;
      }
    });
    else if (guess && out.some((o) => o.use === guess)) guess = null;
    out.push({ raw: t2.raw, pid, guess, use: pid || guess || "" });
  }
  return out;
}
let OCR_W = null;
function loadScript(src) {
  return new Promise((res, rej) => {
    if ([...document.scripts].some((x) => x.src === src)) return res();
    const sc = document.createElement("script");
    sc.src = src;
    sc.onload = res;
    sc.onerror = () => rej(new Error("스크립트를 불러오지 못함"));
    document.head.appendChild(sc);
  });
}
let OCR_PROG = null;
async function ocrWorker(onProg) {
  OCR_PROG = onProg;
  if (OCR_W) return OCR_W;
  await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js");
  OCR_W = await window.Tesseract.createWorker("kor", 1, { logger: (m) => {
    if (m.status === "recognizing text") OCR_PROG?.(m.progress);
  } });
  return OCR_W;
}
async function prepImage(file) {
  const url = await new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result);
    fr.onerror = rej;
    fr.readAsDataURL(file);
  });
  const im = await new Promise((res, rej) => {
    const g = new Image();
    g.onload = () => res(g);
    g.onerror = rej;
    g.src = url;
  });
  const sc = Math.min(2, 1400 / im.width);
  const cv = document.createElement("canvas");
  cv.width = Math.round(im.width * sc);
  cv.height = Math.round(im.height * sc);
  const c = cv.getContext("2d");
  c.drawImage(im, 0, 0, cv.width, cv.height);
  const d = c.getImageData(0, 0, cv.width, cv.height);
  const a = d.data;
  let sum = 0;
  for (let i = 0; i < a.length; i += 4) sum += 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2];
  const dark = sum / (a.length / 4) < 110;
  for (let i = 0; i < a.length; i += 4) {
    let v = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2];
    if (dark) v = 255 - v;
    v = v < 150 ? Math.max(0, v * 0.6) : 255;
    a[i] = a[i + 1] = a[i + 2] = v;
  }
  c.putImageData(d, 0, 0);
  return cv;
}
function matchLine(line, names) {
  const L = normName(line);
  if (L.length < 2) return null;
  let best = null;
  for (const [n, id] of names) {
    if (L.includes(n)) {
      const sc = 100 + n.length;
      if (!best || sc > best.sc) best = { id, sc, exact: true };
    }
  }
  if (best) return best;
  for (const [n, id] of names) {
    if (n.length < 2) continue;
    for (let w0 = n.length - 1; w0 <= n.length + 1; w0++) for (let i = 0; i + w0 <= L.length; i++) {
      const dd = editDist(L.slice(i, i + w0), n);
      const lim = n.length >= 3 ? 1 : 0;
      if (dd <= lim) {
        const sc = 50 + n.length - dd * 10;
        if (!best || sc > best.sc) best = { id, sc, exact: false };
      }
    }
  }
  return best;
}
async function ocrKakao(files, onStep) {
  const names = [...Object.entries(S.players).map(([id, p]) => [normName(p.name), id]), ...Object.entries(kkAlias())].filter(([n]) => n.length >= 2).sort((x, y) => y[0].length - x[0].length);
  const out = [], seen2 = /* @__PURE__ */ new Set();
  const W0 = await ocrWorker((p) => onStep?.(S.ocrI, p));
  for (let i = 0; i < files.length; i++) {
    S.ocrI = i;
    onStep?.(i, 0);
    const cv = await prepImage(files[i]);
    const { data } = await W0.recognize(cv);
    const lines = (data.lines || []).map((l) => l.text).filter(Boolean);
    const texts = lines.length ? lines : String(data.text || "").split("\n");
    for (const t0 of texts) {
      const t2 = kkStrip(t0);
      const m = matchLine(t2, names);
      const raw = t2.trim();
      if (m) {
        if (m.exact) {
          if (seen2.has(m.id)) continue;
          seen2.add(m.id);
          out.forEach((o) => {
            if (!o.pid && o.use === m.id) {
              o.use = "";
              o.guess = null;
            }
          });
          out.push({ raw, pid: m.id, guess: null, use: m.id });
        } else {
          if (seen2.has("r:" + normName(raw))) continue;
          seen2.add("r:" + normName(raw));
          const taken = out.some((o) => o.use === m.id);
          out.push({ raw, pid: null, guess: taken ? null : m.id, use: taken ? "" : m.id });
        }
      } else {
        const h = normName(t2);
        if ((/^[가-힣]{2,4}$/.test(h) || /^[A-Za-z][A-Za-z0-9]{1,11}$/.test(h)) && !/^(투표|참여|완료|선택|오전|오후|어제|오늘|참석|불참|명단)$/.test(h) && !seen2.has("x:" + h)) {
          seen2.add("x:" + h);
          {
            const g = kkSuffix(h);
            out.push({ raw, pid: null, guess: g, use: g || "" });
          }
        }
      }
    }
  }
  return out;
}
async function applyKakao(sid, list) {
  const picks = list.map((x) => x.use).filter(Boolean);
  const uniq = [...new Set(picks)];
  if (!uniq.length) {
    toast("반영할 회원이 없음.");
    return false;
  }
  const now = nowS();
  let added = 0;
  const ok = await w(() => S.store.txn(sp(sid), (d) => {
    added = 0;
    if (!d || d.stage !== "apply") return null;
    const merged = appsOf({ ...d, date: sid });
    const base = Array.isArray(d.apps) ? [...d.apps] : appsOf0(d);
    const keyOf = {};
    merged.forEach((a) => {
      if (a.pid && !keyOf[a.pid]) keyOf[a.pid] = a.k;
    });
    uniq.forEach((pid, i) => {
      if (!keyOf[pid]) {
        const k = "kk" + rand();
        base.push({ k, pid, uid: "kakao", at: now + i });
        keyOf[pid] = k;
        added++;
      }
    });
    const head = uniq.map((pid) => keyOf[pid]);
    const rest = merged.map((a) => a.k).filter((k) => !head.includes(k));
    d.apps = base;
    d.appOrder = [...head, ...rest];
    return d;
  }));
  if (ok) {
    toast(`카톡 투표 순서대로 ${uniq.length}명을 반영함${added ? ` (새로 추가 ${added}명)` : ""}.`);
    const al = { ...S.meta?.kakaoAlias || {} };
    let ch = 0;
    list.forEach((x) => {
      if (!x.use) return;
      const k = normName(kkStrip(x.raw));
      if (k.length >= 2 && k !== normName(pname(x.use)) && al[k] !== x.use) {
        al[k] = x.use;
        ch++;
      }
    });
    if (ch) S.store.set("meta/kakaoAlias", al).catch(() => {
    });
  }
  return ok;
}
function extrasFor(s0, pid) {
  const set2 = {}, remove = {};
  if (!pid || !s0) return null;
  if (s0.park?.[pid]) set2[`park.${pid}`] = null;
  if (s0.dutyReq?.ball?.[pid]) set2[`dutyReq.ball.${pid}`] = null;
  if (s0.dutyReq?.drink?.[pid]) set2[`dutyReq.drink.${pid}`] = null;
  if ((s0.duty?.ball || []).includes(pid)) remove["duty.ball"] = [pid];
  if ((s0.duty?.drink || []).includes(pid)) remove["duty.drink"] = [pid];
  return Object.keys(set2).length || Object.keys(remove).length ? { set: set2, remove } : null;
}
async function clearExtras(sid, pid) {
  const ops = extrasFor(S.sessions[sid], pid);
  if (!ops) return;
  try {
    await withTimeout(S.store.patch(sp(sid), ops), 1e4);
  } catch (e) {
    console.warn(e);
  }
}
function staleExtraPids(s0) {
  if (!s0 || !["apply", "captain", "draft", "trade", "notice", "match"].includes(s0.stage)) return [];
  const live = new Set([...appsOf(s0).map((a) => a.pid), ...s0.applicants || [], ...s0.waitlist || [], ...autoIds(s0)].filter(Boolean));
  const cand = /* @__PURE__ */ new Set([...Object.keys(s0.park || {}).filter((k) => s0.park[k]), ...["ball", "drink"].flatMap((k) => [...Object.keys(s0.dutyReq?.[k] || {}).filter((p) => s0.dutyReq[k][p]), ...s0.duty?.[k] || []])]);
  return [...cand].filter((p) => !live.has(p));
}
function appSrc(s0, r) {
  if (r.auto) return ["auto", "자동"];
  const a = appsOf(s0).find((x) => x.k === r.k) || {};
  if (a.srv || a.q) return ["self", "본인 신청"];
  if (a.uid === "admin") return ["admin", "운영진 추가"];
  if (a.uid === "kakao") return ["kakao", "카톡 반영"];
  if (a.uid === "sim") return ["sim", "연습"];
  if (String(r.k || "").startsWith("L") || String(r.k || "").startsWith("f") || String(r.k || "").startsWith("w")) return ["list", "명단"];
  return ["self", "본인 신청"];
}
function dispRows(s0) {
  const c = classify(s0);
  return [...c.sel, ...c.wait].filter((r) => !r.auto && r.k);
}
async function moveApp(sid, key, to) {
  const s0 = S.sessions[sid];
  if (!s0 || s0.stage !== "apply" || !betaOn()) return;
  const rows = dispRows(s0);
  const i = rows.findIndex((r) => r.k === key);
  if (i < 0) return;
  const me = rows[i];
  const lo = rows.findIndex((r) => r.tier === me.tier), hi = rows.length - 1 - [...rows].reverse().findIndex((r) => r.tier === me.tier);
  let j = Math.max(0, Math.min(rows.length - 1, to));
  let clamped = false;
  if (j < lo) {
    j = lo;
    clamped = true;
  }
  if (j > hi) {
    j = hi;
    clamped = true;
  }
  if (i === j) {
    toast(clamped ? `${TIER[me.tier] || "같은 순위"} 안에서만 순서를 바꿀 수 있음.` : "이미 그 자리.");
    return;
  }
  const keys = rows.map((r) => r.k);
  keys.splice(j, 0, keys.splice(i, 1)[0]);
  const rest = appsOf(s0).map((a) => a.k).filter((k) => !keys.includes(k));
  if (await w(() => S.store.update(sp(sid), { appOrder: [...keys, ...rest] }))) toast(clamped ? `${TIER[me.tier] || "같은 순위"} 안에서만 옮길 수 있어서, 그 순위의 ${j === lo ? "맨 앞" : "맨 뒤"}으로 옮김.` : "순번을 바꿈.");
}
function runSid() {
  const ids = Object.keys(S.sessions).filter((id) => !S.sessions[id].practice).sort();
  const t2 = today();
  const now = nowS();
  const started = (id) => {
    const x = S.sessions[id];
    if (!x) return false;
    if (x.stage && x.stage !== "apply") return true;
    return !x.applyOpen || new Date(x.applyOpen).getTime() <= now;
  };
  const live = (id) => sessMatches(id).some((m) => m.status !== "done") || !sessMatches(id).length;
  return ids.find((id) => id >= t2 && started(id) && live(id)) || ids.find((id) => id >= t2) || ids[ids.length - 1] || defaultSid();
}
function defaultSid() {
  const ids = Object.keys(S.sessions).sort();
  const t2 = today();
  return ids.find((id) => id >= t2) || ids[ids.length - 1] || null;
}
function errMsg(e) {
  const c = String(e?.code || ""), m = String(e?.message || "");
  if (c.includes("permission-denied") || /permission/i.test(m)) return "저장 권한이 없음. 운영진에게 알리기 (Firebase 보안 규칙 확인 필요).";
  if (c.includes("deadline") || /timeout/i.test(m)) return "서버 응답이 늦음. 인터넷 연결을 확인하기.";
  if (c.includes("unavailable") || /offline|network/i.test(m)) return "인터넷 연결이 불안정함. 연결을 확인하고 다시 누르기.";
  if (c.includes("aborted") || c.includes("failed-precondition") || /contention|busy/i.test(m)) return "동시에 여러 명이 저장하고 있음. 잠시 후 다시 누르기.";
  if (c.includes("invalid-argument")) return "저장할 수 없는 값이 있음. 운영진에게 알리기.";
  return `저장하지 못함 (오류: ${c || m.slice(0, 40) || "알 수 없음"}). 잠시 후 다시 시도하기.`;
}
async function w(fn, ok) {
  S.lastErr = null;
  try {
    await fn();
    if (ok) toast(ok);
    return true;
  } catch (e) {
    console.error(e);
    S.lastErr = e;
    if (String(e?.message) === "aborted") return false;
    toast(errMsg(e));
    return false;
  }
}
const sp = (sid) => "sessions/" + sid;
function nowS() {
  return Date.now() + (S.skew || 0);
}
async function syncClock() {
  if (!S.store?.serverNow) return;
  try {
    let best = null;
    for (let i = 0; i < 2; i++) {
      const r = await S.store.serverNow(myUid());
      if (r && (!best || r.rtt < best.rtt)) best = r;
    }
    if (best) {
      S.skew = Math.round(best.st - best.mid);
      S.skewAt = Date.now();
    }
  } catch (e) {
    console.warn("clock sync", e);
  }
}
function captainsOf(s) {
  return KEYS.map((k) => s?.captains?.[k]).filter(Boolean);
}
function pickTeamAt(s, i) {
  const o = (s.order || TK(s)).filter((k) => TK(s).includes(k));
  const n = o.length || 1;
  const r = Math.floor(i / n), pos = i % n;
  return r % 2 === 0 ? o[pos] : o[n - 1 - pos];
}
function picked(s) {
  return (s.picks || []).map((x) => x.p);
}
function pool(s) {
  const caps = captainsOf(s), pk = picked(s);
  return (s.applicants || []).filter((id) => !caps.includes(id) && !pk.includes(id));
}
function draftTotal(s) {
  return (s.applicants || []).filter((id) => !captainsOf(s).includes(id)).length;
}
function teamPlayers(s, k) {
  if (!s) return [];
  let ps;
  if (s.teams?.[k]?.players?.length && s.draftStatus === "done") ps = s.teams[k].players;
  else ps = [s.captains?.[k], ...(s.picks || []).filter((x) => x.t === k).map((x) => x.p)].filter(Boolean);
  if (ps.length < 2) return ps;
  const cap = s.captains?.[k] && ps.includes(s.captains[k]) ? s.captains[k] : ps[0];
  return [cap, ...byName(ps.filter((x) => x !== cap))];
}
function pickOrder(s, k) {
  const mem = teamPlayers(s, k).slice(1);
  const set2 = new Set(mem);
  const L = (s.picks || []).filter((x) => x.t === k && set2.has(x.p)).map((x) => x.p).filter((p, i, a) => a.indexOf(p) === i);
  return [...L, ...byName(mem.filter((p) => !L.includes(p)))];
}
function captainOf(s, k) {
  return s?.captains?.[k] || null;
}
let SM_REF = null, SM_CACHE = {};
function sessMatches(sid) {
  if (SM_REF !== S.matches) {
    SM_REF = S.matches;
    SM_CACHE = {};
  }
  return SM_CACHE[sid] || (SM_CACHE[sid] = sessMatches0(sid));
}
function sessMatches0(sid) {
  return Object.entries(S.matches).filter(([, m]) => m.session === sid).map(([id, m]) => {
    const t2 = m.home && m.away ? [m.home, m.away] : PAIRS[m.slot - 1];
    return { id, ...m, home: t2[0], away: t2[1] };
  }).sort((a, b) => a.n - b.n);
}
function M(id) {
  const m = S.matches[id];
  if (!m) return null;
  const t2 = m.home && m.away ? [m.home, m.away] : PAIRS[m.slot - 1];
  return { id, ...m, home: t2[0], away: t2[1] };
}
function evsOf(mid) {
  return Object.entries(S.events).filter(([, e]) => e.match === mid).map(([id, e]) => ({ id, ...e })).sort((a, b) => a.sec - b.sec || a.at - b.at);
}
let SC_REF = null, SC = {};
function score(m) {
  var _a;
  if (SC_REF !== S.events) {
    SC_REF = S.events;
    SC = {};
    for (const e of Object.values(S.events)) {
      const t3 = SC[_a = e.match] ?? (SC[_a] = {});
      t3[e.team] = (t3[e.team] || 0) + 1;
    }
  }
  const t2 = SC[m.id] || {};
  return [t2[m.home] || 0, t2[m.away] || 0];
}
function elapsed(m) {
  const t2 = m.timer || {};
  return (t2.acc || 0) + (t2.running && t2.startedAt ? Math.max(0, (nowS() - t2.startedAt) / 1e3) : 0);
}
function prevMatch(m) {
  return sessMatches(m.session).filter((x) => x.n < m.n).pop() || null;
}
function clockInfo(m) {
  const T = timing(S.sessions[m.session]);
  const run = !!m.timer?.running;
  const e = elapsed(m);
  const a = T.h1, b = a + T.gk, c = b + T.h2;
  const ps = !run && m.status === "live" ? " 일시정지" : "";
  if (m.status === "done") return { label: "종료", time: fmt(Math.min(e, c)), phase: "done", e, a, b, c };
  if (m.status === "pending" && !run && e < 0.5) {
    const pr = prevMatch(m);
    if (pr && pr.status === "done") return { label: "시작 대기", time: fmt(a), phase: "ready", e, a, b, c };
    return { label: "시작 전", time: fmt(a), phase: "ready", e, a, b, c };
  }
  if (e < a) return { label: "전반" + ps, time: fmt(Math.ceil(a - e)), phase: "h1", e, a, b, c };
  if (e < b) return { label: "GK 교체" + ps, time: "00:" + p2(Math.ceil(b - e)), phase: "gk", e, a, b, c };
  if (e < c) return { label: "후반" + ps, time: fmt(Math.ceil(c - e)), phase: "h2", e, a, b, c };
  return { label: "경기 시간 종료", time: "00:00", phase: "full", over: true, e, a, b, c };
}
function table(sid, filter, live) {
  const rows = {};
  TK(S.sessions[sid]).forEach((k) => rows[k] = { k, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
  for (const m of sessMatches(sid)) {
    if (m.status !== "done" && !(live && m.status === "live") || filter && !filter(m)) continue;
    const [h, a] = score(m);
    const H = rows[m.home], A = rows[m.away];
    if (!H || !A) continue;
    H.p++;
    A.p++;
    H.gf += h;
    H.ga += a;
    A.gf += a;
    A.ga += h;
    if (h > a) {
      H.w++;
      A.l++;
      H.pts += 3;
    } else if (h < a) {
      A.w++;
      H.l++;
      A.pts += 3;
    } else {
      H.d++;
      A.d++;
      H.pts++;
      A.pts++;
    }
  }
  return rows;
}
function standings(sid, live) {
  const list = Object.values(table(sid, null, live));
  const base = (a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf;
  list.sort(base);
  let i = 0;
  while (i < list.length) {
    let j = i + 1;
    while (j < list.length && base(list[i], list[j]) === 0) j++;
    if (j - i > 1) {
      const grp = list.slice(i, j).map((r) => r.k);
      const mini = table(sid, (m) => grp.includes(m.home) && grp.includes(m.away), live);
      list.splice(i, j - i, ...list.slice(i, j).sort((a, b) => mini[b.k].pts - mini[a.k].pts || mini[b.k].gf - mini[b.k].ga - (mini[a.k].gf - mini[a.k].ga)));
    }
    i = j;
  }
  let rank = 0;
  list.forEach((r, x) => {
    if (x === 0 || base(list[x - 1], r) !== 0) rank = x + 1;
    r.rank = rank;
  });
  return list;
}
function isComplete(sid) {
  const ms = sessMatches(sid);
  return ms.length === NG(S.sessions[sid]) && ms.every((m) => m.status === "done");
}
let PS_KEY = null, PS_VAL = null;
function playerStats() {
  const key = [S.sessions, S.matches, S.events, S.players];
  if (PS_KEY && PS_KEY.every((x, i) => x === key[i])) return PS_VAL;
  PS_KEY = key;
  return PS_VAL = playerStats0();
}
function playerStats0() {
  const st = {};
  const g = (id) => st[id] || (st[id] = { id, days: 0, gp: 0, w: 0, d: 0, l: 0, g: 0, a: 0, wins: 0, mom: 0, cap: 0 });
  for (const [sid, s] of Object.entries(S.sessions)) {
    const ms = sessMatches(sid);
    if (!ms.length) continue;
    const champ = isComplete(sid) ? standings(sid).filter((r) => r.rank === 1).map((r) => r.k) : [];
    for (const k of KEYS) for (const pid of teamPlayers(s, k)) {
      const r = g(pid);
      r.days++;
      if (captainOf(s, k) === pid) r.cap++;
      if (champ.includes(k)) r.wins++;
      for (const m of ms) {
        if (m.status !== "done" || m.home !== k && m.away !== k) continue;
        const [h, a] = score(m);
        const mine = m.home === k ? h : a, opp = m.home === k ? a : h;
        r.gp++;
        if (mine > opp) r.w++;
        else if (mine < opp) r.l++;
        else r.d++;
      }
    }
    for (const pid of Object.values(s.mom || {})) if (pid) g(pid).mom++;
  }
  for (const e of Object.values(S.events)) {
    if (e.og) continue;
    if (e.scorer) g(e.scorer).g++;
    if (e.assist) g(e.assist).a++;
  }
  return Object.values(st).filter((r) => S.players[r.id]);
}
let AC = null, MASTER = null;
function audio() {
  if (AC) return AC;
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    AC = new C();
    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -6;
    comp.knee.value = 4;
    comp.ratio.value = 20;
    comp.attack.value = 2e-3;
    comp.release.value = 0.08;
    MASTER = AC.createGain();
    MASTER.gain.value = 3.2;
    MASTER.connect(comp);
    comp.connect(AC.destination);
  } catch {
    AC = null;
  }
  return AC;
}
function blow(t2, d) {
  const ctx = AC;
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
  o1.type = "square";
  o2.type = "sawtooth";
  o1.frequency.value = 2900;
  o2.frequency.value = 2980;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 34;
  const fm = ctx.createGain();
  fm.gain.value = 180;
  lfo.connect(fm);
  fm.connect(o1.frequency);
  fm.connect(o2.frequency);
  const am = ctx.createGain();
  am.gain.value = 0.25;
  lfo.connect(am);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, t2);
  amp.gain.linearRampToValueAtTime(0.95, t2 + 0.02);
  amp.gain.setValueAtTime(0.95, t2 + d - 0.05);
  amp.gain.linearRampToValueAtTime(0, t2 + d);
  am.connect(amp.gain);
  o1.connect(amp);
  o2.connect(amp);
  amp.connect(MASTER);
  [o1, o2, lfo].forEach((o) => {
    o.start(t2);
    o.stop(t2 + d + 0.05);
  });
}
function whistle(pattern) {
  if (!S.whistle) return;
  if (!(mmIsCtl() || S.admin || S.fs)) return;
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();
  let t2 = ctx.currentTime + 0.03;
  for (const d of pattern) {
    blow(t2, d);
    t2 += d + 0.14;
  }
  try {
    navigator.vibrate && navigator.vibrate(pattern.flatMap((d, i) => i ? [140, Math.round(d * 1e3)] : [Math.round(d * 1e3)]));
  } catch {
  }
}
document.addEventListener("pointerdown", () => {
  const c = audio();
  if (c && c.state === "suspended") c.resume();
}, { capture: true });
let wake = null, wakeBusy = false;
async function keepAwake(on) {
  try {
    if (on && !wake && !wakeBusy && navigator.wakeLock && !document.hidden) {
      wakeBusy = true;
      try {
        wake = await navigator.wakeLock.request("screen");
        wake.addEventListener("release", () => {
          wake = null;
        });
      } finally {
        wakeBusy = false;
      }
    } else if (!on && wake) {
      const w0 = wake;
      wake = null;
      await w0.release();
    }
  } catch {
  }
}
function mmHeartbeat() {
  const s = S.sessions[S.mmSid];
  if (!s || document.hidden || !mmIsCtl()) return;
  if (Date.now() - (S.mmBeat || 0) < 2e4) return;
  S.mmBeat = Date.now();
  const up = {};
  [1, 2].slice(0, nC(s)).forEach((c) => {
    if (mmCtl(s, c).mine) up[CK("mmCtl", c) + ".beat"] = nowS();
  });
  S.store.update(sp(S.mmSid), up).catch(() => {
  });
}
function statusWatch() {
  if (S.inStatusWatch || Date.now() - (S.stAt || 0) < 1e3) return;
  S.stAt = Date.now();
  const sig = Object.keys(S.sessions).map((id) => id + ":" + sStatus(S.sessions[id]).k).join("|");
  const prev = S.stSig;
  S.stSig = sig;
  if (prev && sig !== prev && !isTyping()) {
    S.inStatusWatch = true;
    try {
      render();
    } finally {
      S.inStatusWatch = false;
    }
  }
}
function awakeCheck() {
  statusWatch();
  mmHeartbeat();
  const want = S.tab === "mm" && !document.hidden || liveAny() && !!S.openMatch;
  keepAwake(want);
  const KA = CAP()?.KeepAwake;
  if (KA && want !== S.nativeAwake) {
    S.nativeAwake = want;
    try {
      want ? KA.keepAwake() : KA.allowSleep();
    } catch {
    }
  }
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    setTimeout(() => {
      try {
        render();
      } catch {
      }
    }, 0);
    awakeCheck();
    if (Date.now() - (S.skewAt || 0) > 6e4) syncClock();
  }
});
window.addEventListener("online", () => {
  syncClock();
  toast("인터넷이 다시 연결됨.");
});
window.addEventListener("offline", () => toast("인터넷 연결이 끊김. 신청·취소는 연결된 뒤에 하기."));
function watchPhases() {
  awakeCheck();
  scheduleWhistles();
  const sid = S.mmSid || S.sid;
  if (!sid || !S.sessions[sid]) return;
  for (const m of sessMatches(sid)) {
    const ci = clockInfo(m);
    const prev = S.prev[m.id];
    S.prev[m.id] = ci.phase;
    if (m.timer?.running) ;
    if (prev === void 0 || prev === ci.phase) continue;
    const e = ci.e;
    const sch = !!S.schedSig[m.id];
    if ((prev === "ready" || prev === "rest") && ci.phase === "h1" && e < 3) {
      if (!(S.startBlown[m.id] && Date.now() - S.startBlown[m.id] < 8e3)) whistle([0.9]);
    } else if (sch) ;
    else if (prev === "h1" && ci.phase === "gk" && e - ci.a < 3) whistle([0.3, 0.3]);
    else if (prev === "gk" && ci.phase === "h2" && e - ci.b < 3) whistle([0.9]);
    else if (prev === "h2" && ci.phase === "full" && e - ci.c < 3) whistle([0.3, 0.3, 1.3]);
  }
}
function findPlayer(name) {
  const n = name.trim(), k = normName(n);
  const E = Object.entries(S.players);
  return E.find(([, p]) => p.name === n)?.[0] || (k ? E.find(([, p]) => normName(p.name) === k)?.[0] : null) || null;
}
async function ensurePlayer(raw) {
  const guest = /\(\s*게(스트)?\s*\)/.test(raw);
  const name = raw.replace(/\(\s*게(스트)?\s*\)/g, "").trim().slice(0, 20);
  if (!name) return null;
  const ex = findPlayer(name);
  if (ex) return ex;
  const id = await S.store.add("players", { name, guest, createdAt: Date.now() });
  S.players[id] = { name, guest };
  return id;
}
async function setStage(st) {
  const s = cur();
  if (stageIdx(st) > stageIdx(s.stage)) await w(() => S.store.update(sp(S.sid), { stage: st }));
  if (st === "notice") {
    S.tab = "run";
    S.step = "trade";
    render();
    window.scrollTo(0, 0);
    return;
  }
  S.step = st;
  render();
  window.scrollTo(0, 0);
}
async function addApplicants(names) {
  const s = cur();
  const ids = [], rejected = [];
  for (const nm of names) {
    const guest = /\(\s*게(스트)?\s*\)/.test(nm);
    const name = nm.replace(/\(\s*게(스트)?\s*\)/g, "").trim();
    if (!name) continue;
    const ex = findPlayer(name);
    if (ex && isGone(S.players[ex])) {
      rejected.push(name + `(${MSTAT[mstatus(S.players[ex])]})`);
      continue;
    }
    if (ex) {
      ids.push(ex);
      continue;
    }
    if (!guest) {
      rejected.push(name);
      continue;
    }
    const id = await ensurePlayer(nm);
    if (id) ids.push(id);
  }
  S.rejNames = rejected.length ? rejected : null;
  if (rejected.length) toast(`회원 명단에 없는 이름: ${rejected.join(", ")}. 오타가 아니라면 아래 "게스트로 추가"를 누르기.`);
  if (!ids.length) {
    render();
    return;
  }
  if (s.stage === "apply") {
    let n2 = 0;
    if (await w(() => S.store.txn(sp(S.sid), (d) => {
      const apps = appsOf(d);
      n2 = 0;
      for (const id of ids) if (!apps.some((a) => a.pid === id)) {
        apps.push({ k: rand() + rand(), pid: id, uid: "admin", at: nowS() });
        n2++;
      }
      d.apps = apps;
      return d;
    })) && !rejected.length) toast(n2 === ids.length ? `${n2}명을 반영함.` : n2 ? `${n2}명을 반영함. (${ids.length - n2}명은 이미 신청돼 있음)` : "이미 모두 신청돼 있음.");
    render();
    return;
  }
  const cur0 = [...s.applicants || []];
  let n = 0;
  for (const id of ids) if (!cur0.includes(id)) {
    cur0.push(id);
    n++;
  }
  await w(() => S.store.update(sp(S.sid), { applicants: cur0 }), rejected.length ? null : `${n}명을 추가함.`);
  render();
}
async function sysChat(text) {
  if (!S.sid) return;
  try {
    await S.store.add(sp(S.sid) + "/chat", { name: "", uid: "sys", text, at: Math.round(nowS()) });
  } catch {
  }
}
async function undoPick(byCap) {
  if (!needAdmin()) return;
  const s = cur();
  if (!(s.picks || []).length) return;
  const last = s.picks[s.picks.length - 1];
  if (await w(() => S.store.txn(sp(S.sid), (d) => {
    const lp = (d.picks || []).slice(-1)[0];
    if (!lp || lp.p !== last.p) return null;
    d.picks = (d.picks || []).slice(0, -1);
    d.draftStatus = "live";
    d.pending = null;
    if (d.stage === "trade") d.stage = "draft";
    KEYS.forEach((t2) => {
      if (d.teams?.[t2]) d.teams[t2].players = [];
    });
    return d;
  }))) {
    sysChat(`운영진이 ${pname(last.p)} 지명을 되돌림.`);
  }
}
async function swapPlayers(a, b) {
  const s = cur();
  const ta = KEYS.find((k) => teamPlayers(s, k).includes(a)), tb = KEYS.find((k) => teamPlayers(s, k).includes(b));
  if (!ta || !tb || ta === tb) return;
  const pa = teamPlayers(s, ta).map((x) => x === a ? b : x), pb = teamPlayers(s, tb).map((x) => x === b ? a : x);
  if (await w(() => S.store.update(sp(S.sid), { [`teams.${ta}.players`]: pa, [`teams.${tb}.players`]: pb }), "선수를 맞바꿈."))
    sysChat(`교환: ${pname(a)}(${team(s, ta).name}) ↔ ${pname(b)}(${team(s, tb).name})`);
}
async function createMatches() {
  const s = cur();
  if (!s) return;
  const ok = sessMatches(S.sid).length ? true : await w(() => S.store.update(sp(S.sid), { stage: "match" }), "팀을 확정함. 대진은 경기 시작할 때 경기모드에서 정함.");
  if (sessMatches(S.sid).length) {
    await setStage("match");
  }
  if (ok) {
    S.tab = "run";
    S.step = "match";
    render();
    window.scrollTo(0, 0);
  }
}
const mp = (id) => "matches/" + id;
async function startClock(m, at) {
  audio();
  await w(() => S.store.update(mp(m.id), { status: "live", timer: { running: true, startedAt: at || nowS(), acc: m.timer?.acc || 0 } }));
}
async function pauseClock(m) {
  await w(() => S.store.update(mp(m.id), { timer: { running: false, startedAt: 0, acc: Math.floor(elapsed(m)) } }));
}
async function resetClock(m) {
  if (!confirm("타이머를 처음으로 되돌릴까요?")) return;
  await w(() => S.store.update(mp(m.id), { timer: { running: false, startedAt: 0, acc: 0 } }));
}
async function endMatch(m) {
  await w(() => S.store.update(mp(m.id), { status: "done", endedAt: nowS(), timer: { running: false, startedAt: 0, acc: Math.floor(elapsed(m)) } }), "경기를 종료함.");
}
async function addGoal(m, t2, scorer, assist, og, at) {
  let id = null;
  await w(async () => {
    id = await S.store.add("events", { session: m.session, match: m.id, team: t2, scorer: scorer || null, assist: assist || null, og: !!og, sec: at?.sec ?? Math.floor(elapsed(m)), half: at?.half ?? clockInfo(m).phase, at: Date.now() });
  }, "골을 기록함.");
  return id;
}
let EMBLEM = null;
function emblem() {
  if (EMBLEM) return Promise.resolve(EMBLEM);
  return new Promise((r) => {
    const i = new Image();
    i.onload = () => {
      EMBLEM = i;
      r(i);
    };
    i.onerror = () => r(null);
    i.src = EMBLEM_SRC;
  });
}
function rr(g, x, y, w2, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w2, y, x + w2, y + h, r);
  g.arcTo(x + w2, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w2, y, r);
  g.closePath();
}
function fitFont(g, text, font, size, maxW) {
  let s = size;
  g.font = font.replace("{s}", s);
  while (g.measureText(text).width > maxW && s > 10) {
    s -= 2;
    g.font = font.replace("{s}", s);
  }
  return s;
}
function capMark(g, x, y, s) {
  g.save();
  rr(g, x, y, s, s, s * 0.24);
  g.fillStyle = "#FFD21F";
  g.fill();
  g.lineWidth = Math.max(1.5, s * 0.06);
  g.strokeStyle = "#131C2B";
  g.stroke();
  g.fillStyle = "#131C2B";
  g.font = `800 ${s * 0.74}px Pretendard, Arial, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const m = g.measureText("C");
  g.fillText("C", x + s / 2, y + s / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  g.restore();
}
function badge(g, img, cx, cy, r) {
  g.save();
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fillStyle = "#fff";
  g.fill();
  g.lineWidth = Math.max(2, r * 0.08);
  g.strokeStyle = "#000";
  g.stroke();
  if (img) {
    g.clip();
    g.drawImage(img, cx - r * 0.92, cy - r * 0.92, r * 1.84, r * 1.84);
  }
  g.restore();
}
const FONT_FILES = [
  ["PaperlogyH", "100 900", "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2"],
  ["Pretendard", "400", "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/woff2/Pretendard-Regular.woff2"],
  ["Pretendard", "600", "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/woff2/Pretendard-SemiBold.woff2"],
  ["Pretendard", "800", "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/woff2/Pretendard-ExtraBold.woff2"],
  ["PretendardH", "100 900", "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/woff2/Pretendard-ExtraBold.woff2"],
  ["Paperlogy", "400", "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2"],
  ["Paperlogy", "500", "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-5Medium.woff2"],
  ["Paperlogy", "600", "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-6SemiBold.woff2"],
  ["Paperlogy", "700", "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-7Bold.woff2"],
  ["Paperlogy", "800", "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2"],
  ["Paperlogy", "900", "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-9Black.woff2"],
  ["PaperlogyK", "100 900", "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-9Black.woff2"],
  ["SCDreamH", "100 900", "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-8Heavy.woff", "woff"],
  ["SCDreamM", "100 900", "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-6Bold.woff", "woff"]
];
async function setPosterFont(kind, v) {
  if (!POSTER_FONTS.some((x) => x[0] === v)) return;
  toast("글꼴을 불러오는 중…");
  const base = kind === "team" ? teamDesign(cur()) : schedDesign();
  const d = { ...base, font: v };
  S.cand[kind] = candList(kind).map((x) => ({ ...x, font: v }));
  await applyDesign(kind, d);
  toast(`${POSTER_FONTS.find((x) => x[0] === v)[1]} 글꼴로 바꿈.`);
  render();
}
const POSTER_FONTS = [["auto", "디자인 추천", ""], ["paperlogy", "페이퍼로지", '"PaperlogyH"'], ["paperlogyk", "페이퍼로지 블랙", '"PaperlogyK"'], ["scdream", "에스코어드림", '"SCDreamH"'], ["pretendard", "프리텐다드", '"PretendardH"'], ["nanumgothic", "나눔고딕", '"Nanum Gothic"'], ["nanummyeongjo", "나눔명조", '"Nanum Myeongjo"'], ["nanumpen", "나눔손글씨 펜", '"Nanum Pen Script"'], ["nanumbrush", "나눔손글씨 붓", '"Nanum Brush Script"']];
const THEME_FONT = { stadium: "paperlogy", night: "scdream", clean: "pretendard", stripe: "paperlogyk" };
function posterFontOf(s, th) {
  const f = s?.posterFont || S.meta?.poster?.font || "auto";
  const k = POSTER_FONTS.some((x) => x[0] === f) ? f : "auto";
  return k === "auto" ? THEME_FONT[th] : k;
}
function loadNanum() {
  if (S.nanumCss) return S.nanumCss;
  S.nanumCss = new Promise((res) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Nanum+Brush+Script&family=Nanum+Gothic:wght@800&family=Nanum+Myeongjo:wght@800&family=Nanum+Pen+Script&display=block";
    l.onload = () => res(true);
    l.onerror = () => res(false);
    document.head.appendChild(l);
    setTimeout(() => res(false), 6e3);
  });
  return S.nanumCss;
}
function loadFam(fam) {
  S.wf ?? (S.wf = {});
  if (S.wf[fam]) return S.wf[fam];
  return S.wf[fam] = Promise.all(FONT_FILES.filter((f) => f[0] === fam).map(async ([f0, wt, url, fmt2]) => {
    const f = new FontFace(f0, `url(${url}) format('${fmt2 || "woff2"}')`, { weight: wt, display: "block" });
    await Promise.race([f.load(), new Promise((_, rej) => setTimeout(() => rej("timeout"), 8e3))]);
    document.fonts.add(f);
  })).then(() => true, () => false);
}
async function loadWebFonts(extra) {
  const fams = ["PaperlogyH", "Pretendard", ...extra || []];
  const r = await Promise.all(fams.map(loadFam));
  const ok = {};
  fams.forEach((f, i) => {
    if (r[i]) ok[f] = true;
  });
  return ok;
}
async function posterFonts(texts, fontKey) {
  const pick = POSTER_FONTS.find((x) => x[0] === fontKey);
  const fam = pick?.[2]?.replace(/"/g, "");
  const ok = await loadWebFonts(fam && FONT_FILES.some((f) => f[0] === fam) ? [fam] : []);
  const fb = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
  if (pick && fontKey.startsWith("nanum")) await loadNanum();
  const base = ok.PaperlogyH ? '"PaperlogyH"' : ok.PretendardH ? '"PretendardH"' : '"Black Han Sans"';
  const H = pick && pick[2] && (fontKey.startsWith("nanum") || ok[pick[2].replace(/"/g, "")]) ? `${pick[2]},${base}` : base, B = ok.Pretendard ? '"Pretendard"' : '"IBM Plex Sans KR"';
  const all = [...new Set((texts || []).join(" ") + " 0123456789월화수목금토일요일회차일시장소신청예약자구장비밀번호공지")].join("");
  try {
    await Promise.all([`900 80px ${H}`, `800 60px ${H}`, `80px ${H}`, `400 40px ${B}`, `700 40px ${B}`, `80px "Anton"`].map((f) => document.fonts.load(f, all)));
  } catch {
  }
  return { LAT: `"Anton",${H},Impact,sans-serif`, KR: `${H},${fb}`, BD: `${B},${fb}`, H, B };
}
function wrapText(g, text, maxW, maxLines) {
  const out = [];
  for (const para of String(text || "").split("\n")) {
    let line = "";
    for (const ch of para) {
      if (g.measureText(line + ch).width > maxW && line) {
        out.push(line);
        line = ch;
      } else line += ch;
    }
    out.push(line);
  }
  return out.filter((l, i, a) => l.trim() || i > 0 && i < a.length - 1).slice(0, maxLines);
}
async function drawPoster(s, theme, font) {
  const th = theme;
  const fk = font || posterFontOf(s, th);
  const W = 1086, H = 1448;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const PF = await posterFonts([s.venue || "", s.notice || "", s.evpw || "", "예약 공당 물당 주차 -·()+", ...drinkItems(s), ...KEYS.flatMap((k) => teamPlayers(s, k).map(pname)), ...KEYS.map((k) => team(s, k).name), ...[...s.p0 || [], ...s.duty?.ball || [], ...s.duty?.drink || [], ...s.parkWin || []].filter((p) => S.players[p]).map(pname)], fk);
  const dl = dutyList(s);
  const hasD = dl.some(([, ids]) => ids.length);
  const img = await emblem();
  const LAT = PF.LAT, KR = PF.KR;
  const T = {
    stadium: { head: "#fff", stroke: "#0A0F1E", acc: "#FFD600", card: "solid", bar: "rgba(8,10,16,.93)", barInk: "#fff", barLine: "rgba(255,255,255,.9)" },
    night: { head: "#fff", stroke: null, glow: "#FFD21F", acc: "#FFD21F", card: "band", panel: "rgba(255,255,255,.06)", name: "#F2F5FF", bar: "rgba(255,255,255,.06)", barInk: "#fff", barLine: "#FFD21F" },
    clean: { head: "#fff", stroke: null, acc: "#FFD21F", card: "band", panel: "#FFFFFF", name: "#131C2B", bar: "#0B1E5B", barInk: "#fff", barLine: "#0B1E5B" },
    stripe: { head: "#fff", stroke: "#0A0F1E", acc: "#FFD600", card: "band", panel: "rgba(255,255,255,.94)", name: "#131C2B", bar: "rgba(8,10,16,.92)", barInk: "#fff", barLine: "rgba(255,255,255,.9)" }
  }[th];
  {
    let gr = g.createLinearGradient(0, 0, 0, 560);
    gr.addColorStop(0, "#081A55");
    gr.addColorStop(0.7, "#123A96");
    gr.addColorStop(1, "#1B4AA8");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, 560);
    for (const [lx, ly] of [[70, 60], [W - 70, 60]]) {
      const rg = g.createRadialGradient(lx, ly, 4, lx, ly, 260);
      rg.addColorStop(0, "rgba(255,255,255,.95)");
      rg.addColorStop(0.12, "rgba(190,215,255,.6)");
      rg.addColorStop(1, "rgba(120,160,255,0)");
      g.fillStyle = rg;
      g.fillRect(0, 0, W, 400);
      g.fillStyle = "#fff";
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
        g.beginPath();
        g.arc(lx - 24 + i * 24, ly - 12 + j * 26, 8, 0, 7);
        g.fill();
      }
    }
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 1800; i++) {
      const y = 250 + rnd() * 140;
      g.fillStyle = `rgba(${150 + rnd() * 100},${170 + rnd() * 80},255,${0.08 + rnd() * 0.25})`;
      g.fillRect(rnd() * W, y, 2 + rnd() * 3, 2 + rnd() * 3);
    }
    gr = g.createLinearGradient(0, 380, 0, H);
    gr.addColorStop(0, "#2E7A35");
    gr.addColorStop(0.3, "#23692C");
    gr.addColorStop(1, "#174F20");
    g.fillStyle = gr;
    g.fillRect(0, 380, W, H - 380);
    for (let i = 0; i < 12; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)";
      g.fillRect(0, 380 + i * 90, W, 90);
    }
    for (let i = 0; i < 5e3; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? "120,200,110" : "10,50,15"},${0.12 + rnd() * 0.2})`;
      g.fillRect(rnd() * W, 380 + rnd() * (H - 380), 2, 3);
    }
    g.fillStyle = "rgba(255,255,255,.55)";
    g.fillRect(W / 2 - 3, 440, 6, H - 440);
    const fade = g.createLinearGradient(0, 360, 0, 470);
    fade.addColorStop(0, "rgba(20,60,150,.9)");
    fade.addColorStop(1, "rgba(20,60,150,0)");
    g.fillStyle = fade;
    g.fillRect(0, 360, W, 110);
  }
  const outline = (txt, x2, y, lw) => {
    g.save();
    if (T.glow) {
      g.shadowColor = T.glow;
      g.shadowBlur = 26;
    }
    {
      g.lineWidth = lw;
      g.strokeStyle = T.stroke;
      g.lineJoin = "round";
      g.strokeText(txt, x2, y);
    }
    g.fillText(txt, x2, y);
    g.restore();
  };
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillStyle = T.head;
  g.font = `44px ${LAT}`;
  const club = (CFG.club?.name || "WEEKDAYS FUTSAL CLUB").toUpperCase();
  const cw = g.measureText(club).width;
  g.fillText(club, W / 2, 72);
  g.fillStyle = T.head;
  g.fillRect(175, 50, W / 2 - cw / 2 - 195, 4);
  g.fillRect(W / 2 + cw / 2 + 20, 50, W / 2 - cw / 2 - 195, 4);
  g.fillStyle = T.head;
  g.font = `172px ${LAT}`;
  const tW = g.measureText("MATCH DAY").width;
  g.save();
  {
    g.shadowColor = "rgba(0,0,0,.6)";
    g.shadowOffsetY = 6;
    g.shadowBlur = 14;
  }
  outline("MATCH DAY", W / 2, 212, 10);
  g.restore();
  g.fillStyle = T.head;
  const sideL = W / 2 - tW / 2 - 20;
  if (sideL > 60) {
    g.fillRect(24, 136, sideL - 24, 4);
    g.fillRect(W - sideL, 136, sideL - 24, 4);
  }
  g.fillRect(24, 236, W / 2 - 84, 4);
  g.fillRect(W / 2 + 60, 236, W / 2 - 84, 4);
  badge(g, img, W / 2, 238, 48);
  const [, mm, dd] = s.date.split("-");
  const parts = [[`${mm}.${dd}. `, T.head], [dow(s.date) + "요일", T.acc], [`  ${s.time || ""}`, T.head]];
  g.font = `96px ${KR}`;
  const tw = parts.reduce((a, [t2]) => a + g.measureText(t2).width, 0);
  let x = W / 2 - tw / 2;
  g.textAlign = "left";
  for (const [t2, col] of parts) {
    g.fillStyle = col;
    outline(t2, x, 362, 12);
    x += g.measureText(t2).width;
  }
  g.textAlign = "center";
  fitFont(g, s.venue || "", `{s}px ${KR}`, 72, W - 120);
  g.fillStyle = T.head;
  outline(s.venue || "", W / 2, 448, 11);
  const top = 472, bot = hasD ? 1098 : 1186, gap = 14, nT2 = TK(s).length, cwid = (W - 48 - gap * (nT2 - 1)) / nT2;
  const lists = TK(s).map((k) => teamPlayers(s, k));
  const rows = Math.max(6, ...lists.map((l) => l.length));
  TK(s).forEach((k, i) => {
    const t2 = team(s, k);
    const x0 = 24 + i * (cwid + gap);
    const ink = inkOn(t2.color);
    {
      g.save();
      rr(g, x0, top, cwid, bot - top, 16);
      g.fillStyle = t2.color;
      g.shadowColor = "rgba(0,0,0,.45)";
      g.shadowBlur = 16;
      g.fill();
      g.restore();
      g.save();
      rr(g, x0, top, cwid, bot - top, 16);
      g.lineWidth = 4;
      g.strokeStyle = ink === "#FFFFFF" ? i === 0 ? "#4FB2FF" : "rgba(255,255,255,.85)" : "rgba(0,0,0,.55)";
      g.stroke();
      g.restore();
    }
    badge(g, img, x0 + 68, top + 76, 50);
    g.fillStyle = ink;
    g.textAlign = "left";
    fitFont(g, t2.name, `{s}px ${LAT}`, 66, cwid - 138);
    g.fillText(t2.name, x0 + 128, top + 100);
    g.fillRect(x0 + 24, top + 144, cwid - 48, 4);
    const nameCol = ink;
    g.fillStyle = nameCol;
    const avail = bot - top - 190, step = Math.min(84, avail / rows), fs = Math.min(50, step * 0.66);
    g.textAlign = "center";
    lists[i].forEach((pid, j) => {
      const nm = pname(pid);
      const y = top + 190 + step * j + step * 0.62;
      const f = fitFont(g, nm, `{s}px ${KR}`, fs, cwid - 70);
      g.fillText(nm, x0 + cwid / 2 - (j === 0 ? 18 : 0), y);
      if (j === 0 && captainOf(s, k) === pid) {
        const nw = g.measureText(nm).width;
        capMark(g, x0 + cwid / 2 - 18 + nw / 2 + 10, y - f * 0.78, f * 0.8);
      }
    });
  });
  const by = hasD ? 1120 : 1212, bh = hasD ? 282 : 176;
  g.save();
  rr(g, 24, by, W - 48, bh, 16);
  g.fillStyle = T.bar;
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = T.barLine;
  g.stroke();
  g.restore();
  g.fillStyle = "rgba(255,255,255,.85)";
  g.fillRect(24, by + 70 - 1.5, W - 48, 3);
  const r1 = by + 35, r2 = by + 70 + (hasD ? 96 : 0) + 53;
  g.textBaseline = "middle";
  if (hasD) {
    g.fillRect(24, by + 166 - 1.5, W - 48, 3);
    drawDutyRow(g, dutySegs(s), 70, by + 118, W - 140, 88, KR, T.barInk, T.acc, "rgba(255,255,255,.5)", 34);
  }
  g.fillStyle = T.barInk;
  rr(g, 70, r1 - 12, 44, 36, 6);
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = T.barInk;
  g.beginPath();
  g.arc(92, r1 - 14, 14, Math.PI, 0);
  g.stroke();
  g.fillStyle = T.bar.startsWith("#") ? T.bar : "#111";
  g.fillRect(89, r1 - 2, 6, 14);
  g.textAlign = "left";
  g.fillStyle = T.barInk;
  g.font = `36px ${LAT}`;
  g.fillText("E/V Password", 144, r1 + 2);
  const d1 = 144 + g.measureText("E/V Password").width + 26;
  g.fillRect(d1, r1 - 22, 3, 44);
  g.fillStyle = T.acc;
  fitFont(g, s.evpw || "-", `{s}px ${LAT}`, 60, W - 48 - d1 - 40);
  g.fillText(s.evpw || "-", d1 + 34, r1 + 4);
  g.fillStyle = T.barInk;
  g.beginPath();
  g.moveTo(70, r2 - 10);
  g.lineTo(88, r2 - 10);
  g.lineTo(114, r2 - 26);
  g.lineTo(114, r2 + 24);
  g.lineTo(88, r2 + 8);
  g.lineTo(70, r2 + 8);
  g.closePath();
  g.fill();
  g.fillRect(78, r2 + 8, 8, 16);
  g.font = `36px ${LAT}`;
  g.fillText("NOTICE", 144, r2 + 2);
  const d2 = 144 + g.measureText("NOTICE").width + 26;
  g.fillRect(d2, r2 - 40, 3, 80);
  const nW = W - 48 - d2 - 44;
  const raw = s.notice || "";
  const plain = raw.replace(/[{}]/g, "");
  let nf = 36, lines;
  for (; nf >= 22; nf -= 2) {
    g.font = `${nf}px ${KR}`;
    lines = wrapText(g, plain, nW, 9);
    if (lines.length * nf * 1.25 <= 96 && lines.length <= 3) break;
  }
  lines = (lines || []).slice(0, 3);
  const hl = [];
  let on = false;
  for (const ch of raw) {
    if (ch === "{") {
      on = true;
      continue;
    }
    if (ch === "}") {
      on = false;
      continue;
    }
    hl.push(on);
  }
  let ci0 = 0;
  const lh = nf * 1.25, y0 = r2 + 2 - (lines.length - 1) * lh / 2;
  g.font = `${nf}px ${KR}`;
  lines.forEach((ln, li) => {
    let nx = d2 + 24;
    const idx = plain.indexOf(ln, ci0);
    const base = idx >= 0 ? idx : ci0;
    for (let q = 0; q < ln.length; q++) {
      g.fillStyle = hl[base + q] ? T.acc : T.barInk;
      g.fillText(ln[q], nx, y0 + li * lh);
      nx += g.measureText(ln[q]).width;
    }
    ci0 = base + ln.length;
  });
  g.textBaseline = "alphabetic";
  return c;
}
const PAL = {
  navy: { n: "네이비", bg: "#0B1E5B", bg2: "#16348F", ink: "#FFFFFF", sub: "#AFC2FF", acc: "#FFD21F", card: "#FFFFFF", cardInk: "#0B1E5B", dark: true },
  pitch: { n: "피치", bg: "#123F22", bg2: "#1F6B38", ink: "#FFFFFF", sub: "#B8E6C4", acc: "#FDE047", card: "#F6FFF8", cardInk: "#123F22", dark: true },
  ink: { n: "잉크", bg: "#111114", bg2: "#26262E", ink: "#F4F4F6", sub: "#9A9AA6", acc: "#FF5A36", card: "#1C1C22", cardInk: "#F4F4F6", dark: true },
  snow: { n: "스노우", bg: "#F5F7FB", bg2: "#E3E8F2", ink: "#0B1E5B", sub: "#5D6B8A", acc: "#E11D48", card: "#FFFFFF", cardInk: "#0B1E5B", dark: false },
  sunset: { n: "선셋", bg: "#3A0D4A", bg2: "#E2562F", ink: "#FFFFFF", sub: "#FFD9C2", acc: "#FFC93C", card: "#FFF6EE", cardInk: "#3A0D4A", dark: true },
  mint: { n: "민트", bg: "#E4F5EE", bg2: "#BFE8D6", ink: "#063B2A", sub: "#3E7563", acc: "#0E7CC9", card: "#FFFFFF", cardInk: "#063B2A", dark: false },
  retro: { n: "레트로", bg: "#F1E2C4", bg2: "#E3C893", ink: "#2B1B0E", sub: "#7A5C3A", acc: "#C8202F", card: "#FFF8EA", cardInk: "#2B1B0E", dark: false },
  electric: { n: "일렉트릭", bg: "#08081F", bg2: "#2626D9", ink: "#FFFFFF", sub: "#A9B4FF", acc: "#00E5FF", card: "#12123A", cardInk: "#FFFFFF", dark: true }
};
const TEAM_LAYS = { stadium: "클래식", magazine: "매거진", ticket: "티켓", split: "스플릿", board: "전광판", swiss: "타이포" };
const SCHED_LAYS = { classic: "클래식", calendar: "달력", list: "리스트", board: "전광판", swiss: "타이포" };
const LAY_FONT = { magazine: "scdream", ticket: "paperlogyk", split: "paperlogy", board: "pretendard", swiss: "pretendard", calendar: "paperlogy", list: "scdream", stadium: "paperlogy", classic: "pretendard" };
const DESIGN_PRESETS = {
  team: [{ lay: "stadium", pal: "navy", font: "auto", seed: 1 }, { lay: "magazine", pal: "snow", font: "auto", seed: 2 }, { lay: "ticket", pal: "retro", font: "auto", seed: 3 }, { lay: "split", pal: "ink", font: "auto", seed: 4 }, { lay: "board", pal: "electric", font: "auto", seed: 5 }, { lay: "swiss", pal: "mint", font: "auto", seed: 6 }],
  sched: [{ lay: "classic", pal: "pitch", font: "auto", seed: 1 }, { lay: "calendar", pal: "navy", font: "auto", seed: 2 }, { lay: "list", pal: "retro", font: "auto", seed: 3 }, { lay: "board", pal: "ink", font: "auto", seed: 4 }, { lay: "swiss", pal: "snow", font: "auto", seed: 5 }]
};
const dKey = (d) => `${d.lay}.${d.pal}.${d.font}.${d.seed}`;
function dName(kind, d) {
  return `${(kind === "team" ? TEAM_LAYS : SCHED_LAYS)[d.lay] || d.lay} · ${PAL[d.pal]?.n || ""}`;
}
function newDesigns(kind, n) {
  const lays = Object.keys(kind === "team" ? TEAM_LAYS : SCHED_LAYS).filter((l) => l !== "stadium" && l !== "classic"), pals = Object.keys(PAL), fonts = POSTER_FONTS.map((x) => x[0]).filter((k) => k !== "auto");
  const out = [], seen2 = /* @__PURE__ */ new Set();
  while (out.length < n) {
    const seed = 1 + Math.floor(Math.random() * 99999);
    const lay = lays[Math.floor(Math.random() * lays.length)];
    const d = { lay, pal: pals[Math.floor(Math.random() * pals.length)], font: fonts[Math.floor(Math.random() * fonts.length)], seed };
    const k = d.lay + d.pal;
    if (seen2.has(k) && seen2.size < lays.length * pals.length) continue;
    seen2.add(k);
    out.push(d);
  }
  return out;
}
function legacyTeam(t2) {
  return t2 === "night" ? { lay: "board", pal: "ink", font: "auto", seed: 5 } : t2 === "clean" ? { lay: "swiss", pal: "snow", font: "auto", seed: 6 } : t2 === "stripe" ? { lay: "split", pal: "ink", font: "auto", seed: 4 } : null;
}
function teamDesign(s) {
  const d = s?.posterDesign || legacyTeam(s?.posterTheme) || S.meta?.poster?.design;
  return d && TEAM_LAYS[d.lay] && PAL[d.pal] ? d : DESIGN_PRESETS.team[0];
}
function schedDesign() {
  const d = S.meta?.sched?.design;
  return d && SCHED_LAYS[d.lay] && PAL[d.pal] ? d : DESIGN_PRESETS.sched[0];
}
const fontOf = (d) => d.font && d.font !== "auto" && POSTER_FONTS.some((x) => x[0] === d.font) ? d.font : LAY_FONT[d.lay] || "paperlogy";
function seeded(seed) {
  let x = (seed || 1) % 2147483647;
  return () => (x = x * 16807 % 2147483647) / 2147483647;
}
function teamData(s) {
  return TK(s).map((k) => {
    const t2 = team(s, k);
    return { k, name: t2.name, color: t2.color, ink: inkOn(t2.color), list: teamPlayers(s, k), cap: captainOf(s, k) };
  });
}
function bgFill(g, P, W, H, rnd, mode) {
  const gr = g.createLinearGradient(0, 0, mode === "diag" ? W : 0, H);
  gr.addColorStop(0, P.bg);
  gr.addColorStop(1, mode === "flat" ? P.bg : mix(P.bg, P.bg2, 0.55));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}
function mix(a, b, t2) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t2).toString(16).padStart(2, "0")).join("");
}
function alpha(h, a) {
  const p = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  return `rgba(${p.join(",")},${a})`;
}
function namesGrid(g, list, cap, x, y, w2, h, cols, font, ink, maxFs, top) {
  const rows = Math.max(1, Math.ceil(list.length / cols));
  const cw = w2 / cols, rh = Math.min(h / rows, maxFs * 1.7);
  const fs0 = Math.min(maxFs, rh * 0.62);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = ink;
  list.forEach((pid, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const cx = x + cw * c + cw / 2, cy = y + rh * r + rh / 2 + (top ? 0 : (h - rh * rows) / 2);
    const nm = pname(pid);
    const f = fitFont(g, nm, font, fs0, cw - (pid === cap ? 46 : 14));
    g.fillText(nm, cx - (pid === cap ? 16 : 0), cy);
    if (pid === cap) {
      const nw = g.measureText(nm).width;
      capMark(g, cx - 16 + nw / 2 + 8, cy - f * 0.55, f * 0.74);
    }
  });
  g.textBaseline = "alphabetic";
}
function dutyList(s) {
  const ok = (ids) => (ids || []).filter((p) => p && S.players[p]);
  return [["예약", ok(s.p0)], ["공당", ok(s.duty?.ball)], ["물당", ok(s.duty?.drink)], ...parkN(s) ? [["주차", ok(s.parkWin)]] : []];
}
function dutySegs(s) {
  return dutyList(s).map(([lb, ids]) => [lb, ids.length ? ids.map((p) => pname(p) + (lb === "물당" && drinkTaskOf(s, p) ? `(${drinkTaskOf(s, p)})` : "")).join("·") : "-"]);
}
function drawDutyRow(g, segs, x0, cy, w2, h, KR, ink, acc, sep, maxFs) {
  const wid = (arr, f) => {
    g.font = `${f}px ${KR}`;
    return arr.reduce((q, [lb, nm]) => q + g.measureText(lb + "  " + nm).width, 0) + (arr.length - 1) * f * 1.6;
  };
  let lines = [segs], fs = maxFs;
  while (fs > 24 && wid(segs, fs) > w2) fs -= 2;
  if (wid(segs, fs) > w2) {
    const mid = Math.ceil(segs.length / 2);
    lines = [segs.slice(0, mid), segs.slice(mid)];
    fs = Math.min(maxFs, Math.floor(h / 2 / 1.15));
    while (fs > 14 && Math.max(wid(lines[0], fs), wid(lines[1], fs)) > w2) fs -= 1;
  }
  const lh = fs * 1.15;
  g.textBaseline = "middle";
  g.textAlign = "left";
  lines.forEach((ln, li) => {
    const yy = cy + (li - (lines.length - 1) / 2) * lh;
    let xx = x0;
    g.font = `${fs}px ${KR}`;
    ln.forEach(([lb, nm], i) => {
      g.fillStyle = ink;
      g.fillText(lb, xx, yy);
      xx += g.measureText(lb + "  ").width;
      g.fillStyle = acc;
      g.fillText(nm, xx, yy);
      xx += g.measureText(nm).width;
      if (i < ln.length - 1) {
        g.fillStyle = sep;
        g.fillRect(xx + fs * 0.75, yy - fs * 0.45, 2, fs * 0.9);
        xx += fs * 1.6;
      }
    });
  });
}
function infoBlock(g, s, PF, x, y, w2, h, o) {
  g.save();
  if (o.fill) {
    rr(g, x, y, w2, h, o.r ?? 16);
    g.fillStyle = o.fill;
    g.fill();
  }
  if (o.line) {
    rr(g, x, y, w2, h, o.r ?? 16);
    g.lineWidth = 3;
    g.strokeStyle = o.line;
    if (o.dash) g.setLineDash([12, 9]);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();
  const sepC = o.sep || alpha(o.ink.startsWith("#") ? o.ink : "#FFFFFF", 0.35);
  const dl = dutyList(s);
  const hasD = dl.some(([, ids]) => ids.length);
  const rowH = hasD ? Math.round(h * 0.25) : 0;
  const dH = hasD ? Math.round(h * 0.38) : 0;
  const half = hasD ? rowH + dH : Math.round(h * 0.4);
  g.fillStyle = sepC;
  g.fillRect(x + 20, y + half - 1, w2 - 40, 2);
  if (hasD) g.fillRect(x + 20, y + rowH - 1, w2 - 40, 2);
  g.textBaseline = "middle";
  g.textAlign = "left";
  const r1 = y + (hasD ? rowH : half) / 2, r2 = y + half + (h - half) / 2;
  if (hasD) drawDutyRow(g, dutySegs(s), x + 34, y + rowH + dH / 2 + 2, w2 - 68, dH - 8, PF.KR, o.ink, o.acc, sepC, 30);
  g.fillStyle = o.ink;
  g.font = `30px ${PF.LAT}`;
  const l1 = o.labels?.[0] || "E/V PASSWORD";
  g.fillText(l1, x + 34, r1 + 2);
  const d1 = x + 34 + g.measureText(l1).width + 26;
  g.fillStyle = o.acc;
  fitFont(g, s.evpw || "-", `{s}px ${PF.LAT}`, 58, x + w2 - d1 - 30);
  g.fillText(s.evpw || "-", d1, r1 + 4);
  g.fillStyle = o.ink;
  g.font = `30px ${PF.LAT}`;
  const l2 = o.labels?.[1] || "NOTICE";
  g.fillText(l2, x + 34, r2 + 2);
  const d2 = x + 34 + Math.max(g.measureText(l2).width, g.measureText(l1).width * 0) + 26;
  const nW = x + w2 - d2 - 30, raw = s.notice || "", plain = raw.replace(/[{}]/g, "");
  let nf = 34, lines = [];
  const avail = h - half - 20;
  for (; nf >= 20; nf -= 2) {
    g.font = `${nf}px ${PF.KR}`;
    lines = wrapText(g, plain, nW, 9);
    if (lines.length <= 3 && lines.length * nf * 1.25 <= avail) break;
  }
  lines = lines.slice(0, 3);
  const hl = [];
  let on = false;
  for (const ch of raw) {
    if (ch === "{") {
      on = true;
      continue;
    }
    if (ch === "}") {
      on = false;
      continue;
    }
    hl.push(on);
  }
  let ci0 = 0;
  const lh = nf * 1.25, y0 = r2 + 2 - (lines.length - 1) * lh / 2;
  g.font = `${nf}px ${PF.KR}`;
  if (!plain.trim()) {
    g.fillStyle = alpha(o.ink.startsWith("#") ? o.ink : "#FFFFFF", 0.45);
    g.fillText("-", d2, r2 + 2);
  }
  lines.forEach((ln, li) => {
    let nx = d2;
    const idx = plain.indexOf(ln, ci0);
    const base = idx >= 0 ? idx : ci0;
    for (let q = 0; q < ln.length; q++) {
      g.fillStyle = hl[base + q] ? o.acc : o.ink;
      g.fillText(ln[q], nx, y0 + li * lh);
      nx += g.measureText(ln[q]).width;
    }
    ci0 = base + ln.length;
  });
  g.textBaseline = "alphabetic";
}
async function drawTeam(s, d) {
  d = d || teamDesign(s);
  const fk = fontOf(d);
  if (d.lay === "stadium") return drawPoster(s, "stadium", fk);
  const W = 1086, H = 1448, c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const P = PAL[d.pal] || PAL.navy;
  const rnd = seeded(d.seed);
  const PF = await posterFonts([s.venue || "", s.notice || "", s.evpw || "", "예약 공당 물당 주차 -·()+", ...drinkItems(s), ...KEYS.flatMap((k) => teamPlayers(s, k).map(pname)), ...[...s.p0 || [], ...s.duty?.ball || [], ...s.duty?.drink || [], ...s.parkWin || []].filter((p) => S.players[p]).map(pname)], fk);
  const img = await emblem();
  const LAT = PF.LAT, KR = PF.KR;
  const T = teamData(s);
  const [, mm, dd] = s.date.split("-");
  const club = (CFG.club?.name || "WEEKDAYS FUTSAL CLUB").toUpperCase();
  const wd = dow(s.date) + "요일", tm = s.time || "";
  if (d.lay === "magazine") {
    bgFill(g, P, W, H, rnd, "flat");
    const ang = rnd() * 0.5 - 0.25;
    g.save();
    g.globalAlpha = P.dark ? 0.07 : 0.06;
    g.fillStyle = P.ink;
    g.font = `620px ${LAT}`;
    g.textAlign = "right";
    g.translate(W + 40, 760);
    g.rotate(ang);
    g.fillText(dd, 0, 0);
    g.restore();
    g.fillStyle = P.ink;
    g.textAlign = "left";
    g.font = `34px ${LAT}`;
    g.fillText(club, 56, 92);
    g.textAlign = "right";
    g.fillStyle = P.acc;
    g.fillText(`${s.no ? s.no + "TH · " : ""}MATCH DAY`, W - 56, 92);
    g.fillStyle = P.ink;
    g.fillRect(56, 116, W - 112, 4);
    g.textAlign = "left";
    const dt2 = `${mm}.${dd}`;
    fitFont(g, dt2, `{s}px ${LAT}`, 320, 700);
    const dw = g.measureText(dt2).width;
    g.fillText(dt2, 46, 420);
    const rx = 46 + dw + 34;
    g.fillStyle = P.acc;
    fitFont(g, wd, `{s}px ${KR}`, 70, W - 56 - rx);
    g.fillText(wd, rx, 250);
    g.fillStyle = P.ink;
    fitFont(g, tm, `{s}px ${LAT}`, 120, W - 56 - rx);
    g.fillText(tm, rx, 400);
    g.fillStyle = P.sub;
    fitFont(g, s.venue || "", `{s}px ${KR}`, 50, W - 112);
    g.fillText(s.venue || "", 56, 500);
    g.fillStyle = P.ink;
    g.fillRect(56, 534, W - 112, 2);
    const top = 566, bh = 196, gap = 14;
    T.forEach((t2, i) => {
      const y = top + i * (bh + gap);
      g.save();
      rr(g, 56, y, W - 112, bh, 18);
      g.fillStyle = P.card;
      g.shadowColor = "rgba(0,0,0,.18)";
      g.shadowBlur = 18;
      g.fill();
      g.restore();
      g.save();
      rr(g, 56, y, W - 112, bh, 18);
      g.clip();
      g.fillStyle = t2.color;
      g.fillRect(56, y, 250, bh);
      g.restore();
      badge(g, img, 56 + 125, y + 66, 38);
      g.fillStyle = t2.ink;
      g.textAlign = "center";
      fitFont(g, t2.name, `{s}px ${LAT}`, 54, 220);
      g.fillText(t2.name, 56 + 125, y + 160);
      namesGrid(g, t2.list, t2.cap, 330, y + 14, W - 112 - 290, bh - 28, 3, `{s}px ${KR}`, P.cardInk, 46);
    });
    infoBlock(g, s, PF, 56, 1212, W - 112, 196, { fill: P.ink, ink: P.bg, acc: P.acc, sep: alpha(P.bg, 0.3) });
  } else if (d.lay === "ticket") {
    bgFill(g, P, W, H, rnd, "diag");
    g.save();
    g.globalAlpha = 0.08;
    g.strokeStyle = P.ink;
    g.lineWidth = 14;
    const a = (rnd() > 0.5 ? 1 : -1) * (Math.PI / 5);
    g.translate(W / 2, H / 2);
    g.rotate(a);
    for (let i = -14; i <= 14; i++) {
      g.beginPath();
      g.moveTo(i * 60, -H);
      g.lineTo(i * 60, H);
      g.stroke();
    }
    g.restore();
    const tk = (x, y, w2, h, notchX, fill) => {
      g.save();
      g.beginPath();
      const r = 22, n = 22;
      g.moveTo(x + r, y);
      g.lineTo(notchX - n, y);
      g.arc(notchX, y, n, Math.PI, 0, true);
      g.lineTo(x + w2 - r, y);
      g.arcTo(x + w2, y, x + w2, y + r, r);
      g.lineTo(x + w2, y + h - r);
      g.arcTo(x + w2, y + h, x + w2 - r, y + h, r);
      g.lineTo(notchX + n, y + h);
      g.arc(notchX, y + h, n, 0, Math.PI, true);
      g.lineTo(x + r, y + h);
      g.arcTo(x, y + h, x, y + h - r, r);
      g.lineTo(x, y + r);
      g.arcTo(x, y, x + r, y, r);
      g.closePath();
      g.fillStyle = fill;
      g.shadowColor = "rgba(0,0,0,.28)";
      g.shadowBlur = 20;
      g.shadowOffsetY = 6;
      g.fill();
      g.restore();
    };
    tk(40, 40, W - 80, 430, W - 300, P.card);
    g.save();
    g.setLineDash([10, 10]);
    g.strokeStyle = alpha(P.cardInk, 0.35);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(W - 300, 70);
    g.lineTo(W - 300, 440);
    g.stroke();
    g.restore();
    g.fillStyle = P.cardInk;
    g.textAlign = "left";
    g.font = `30px ${LAT}`;
    g.fillText(club, 80, 100);
    g.fillStyle = P.acc;
    fitFont(g, "MATCH DAY", `{s}px ${LAT}`, 150, W - 420);
    g.fillText("MATCH DAY", 74, 250);
    g.fillStyle = P.cardInk;
    fitFont(g, `${mm}.${dd} ${wd}`, `{s}px ${KR}`, 64, W - 420);
    g.fillText(`${mm}.${dd} ${wd}`, 80, 340);
    fitFont(g, s.venue || "", `{s}px ${KR}`, 40, W - 420);
    g.fillStyle = alpha(P.cardInk, 0.75);
    g.fillText(s.venue || "", 80, 410);
    g.textAlign = "center";
    g.fillStyle = P.cardInk;
    g.font = `28px ${LAT}`;
    g.fillText("KICK OFF", W - 170, 150);
    fitFont(g, tm, `{s}px ${LAT}`, 96, 220);
    g.fillText(tm, W - 170, 260);
    badge(g, img, W - 170, 360, 46);
    T.forEach((t2, i) => {
      const y = 500 + i * 236, h = 220, nx = 270;
      tk(40, y, W - 80, h, nx, P.card);
      g.save();
      g.beginPath();
      rr(g, 40, y, nx - 40 - 22, h, 22);
      g.clip();
      g.fillStyle = t2.color;
      g.fillRect(40, y, nx - 40, h);
      g.restore();
      g.fillStyle = t2.ink;
      g.textAlign = "center";
      fitFont(g, t2.name, `{s}px ${LAT}`, 56, 190);
      g.fillText(t2.name, 145, y + 92);
      for (let b = 0; b < 26; b++) {
        const bw = 2 + Math.floor(rnd() * 4);
        g.fillStyle = alpha(t2.ink === "#FFFFFF" ? "#FFFFFF" : "#000000", 0.65);
        g.fillRect(60 + b * 7, y + 130, bw, 56);
      }
      g.save();
      g.setLineDash([9, 9]);
      g.strokeStyle = alpha(P.cardInk, 0.35);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(nx, y + 26);
      g.lineTo(nx, y + h - 26);
      g.stroke();
      g.restore();
      namesGrid(g, t2.list, t2.cap, nx + 20, y + 12, W - 80 - nx - 40, h - 24, 3, `{s}px ${KR}`, P.cardInk, 44);
    });
    infoBlock(g, s, PF, 40, 1216, W - 80, 192, { fill: P.dark ? alpha("#000000", 0.55) : P.cardInk, ink: P.dark ? P.ink : P.card, acc: P.acc, dash: true, line: P.acc });
  } else if (d.lay === "split") {
    const cw = W / T.length;
    T.forEach((t2, i) => {
      g.fillStyle = t2.color;
      g.fillRect(i * cw, 0, cw + 1, H);
    });
    const sh = g.createLinearGradient(0, 0, 0, H);
    sh.addColorStop(0, "rgba(0,0,0,.25)");
    sh.addColorStop(0.45, "rgba(0,0,0,0)");
    sh.addColorStop(1, "rgba(0,0,0,.3)");
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
    g.save();
    g.globalAlpha = 0.12;
    T.forEach((t2, i) => {
      g.fillStyle = t2.ink;
      g.font = `300px ${LAT}`;
      g.textAlign = "center";
      g.save();
      g.translate(i * cw + cw / 2, 1020);
      g.rotate(-Math.PI / 2);
      fitFont(g, t2.name, `{s}px ${LAT}`, 300, 560);
      g.fillText(t2.name, 0, 90);
      g.restore();
    });
    g.restore();
    g.save();
    rr(g, 40, 40, W - 80, 470, 26);
    g.fillStyle = P.bg;
    g.shadowColor = "rgba(0,0,0,.35)";
    g.shadowBlur = 30;
    g.fill();
    g.restore();
    g.textAlign = "center";
    g.fillStyle = P.sub;
    g.font = `32px ${LAT}`;
    g.fillText(club, W / 2, 104);
    g.fillStyle = P.ink;
    fitFont(g, "MATCH DAY", `{s}px ${LAT}`, 168, W - 160);
    g.fillText("MATCH DAY", W / 2, 270);
    g.fillStyle = P.acc;
    g.fillRect(W / 2 - 60, 296, 120, 6);
    g.fillStyle = P.ink;
    fitFont(g, `${mm}.${dd} ${wd} ${tm}`, `{s}px ${KR}`, 70, W - 160);
    g.fillText(`${mm}.${dd} ${wd} ${tm}`, W / 2, 390);
    g.fillStyle = P.sub;
    fitFont(g, s.venue || "", `{s}px ${KR}`, 44, W - 160);
    g.fillText(s.venue || "", W / 2, 462);
    T.forEach((t2, i) => {
      const cx = i * cw + cw / 2;
      badge(g, img, cx, 590, 44);
      g.fillStyle = t2.ink;
      g.textAlign = "center";
      fitFont(g, t2.name, `{s}px ${LAT}`, 62, cw - 40);
      g.fillText(t2.name, cx, 690);
      g.fillRect(cx - 40, 712, 80, 4);
      namesGrid(g, t2.list, t2.cap, i * cw + 10, 736, cw - 20, 440, 1, `{s}px ${KR}`, t2.ink, 50, true);
    });
    infoBlock(g, s, PF, 40, 1210, W - 80, 198, { fill: P.bg, ink: P.ink, acc: P.acc, r: 26 });
  } else if (d.lay === "board") {
    g.fillStyle = mix(P.bg, "#000000", P.dark ? 0.35 : 0.85);
    g.fillRect(0, 0, W, H);
    g.fillStyle = alpha(P.acc, 0.07);
    for (let y = 8; y < H; y += 16) for (let x = 8; x < W; x += 16) g.fillRect(x, y, 4, 4);
    g.save();
    rr(g, 22, 22, W - 44, H - 44, 22);
    g.lineWidth = 6;
    g.strokeStyle = P.acc;
    g.shadowColor = P.acc;
    g.shadowBlur = 22;
    g.stroke();
    g.restore();
    const glow = (txt, x, y, col, blur) => {
      g.save();
      g.shadowColor = col;
      g.shadowBlur = blur;
      g.fillStyle = col;
      g.fillText(txt, x, y);
      g.restore();
    };
    g.textAlign = "center";
    g.font = `30px ${LAT}`;
    glow(club, W / 2, 96, alpha("#FFFFFF", 0.8), 0);
    fitFont(g, "MATCH DAY", `{s}px ${LAT}`, 170, W - 140);
    glow("MATCH DAY", W / 2, 262, P.acc, 30);
    g.save();
    rr(g, 120, 300, W - 240, 120, 16);
    g.fillStyle = "rgba(0,0,0,.55)";
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = alpha(P.acc, 0.6);
    g.stroke();
    g.restore();
    fitFont(g, `${mm}.${dd}  ${wd}  ${tm}`, `{s}px ${KR}`, 66, W - 300);
    glow(`${mm}.${dd}  ${wd}  ${tm}`, W / 2, 384, "#FFFFFF", 12);
    g.fillStyle = alpha("#FFFFFF", 0.7);
    fitFont(g, s.venue || "", `{s}px ${KR}`, 42, W - 160);
    g.fillText(s.venue || "", W / 2, 486);
    T.forEach((t2, i) => {
      const y = 530 + i * 222;
      g.save();
      rr(g, 60, y, W - 120, 200, 16);
      g.fillStyle = "rgba(255,255,255,.04)";
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = alpha(t2.color, 0.9);
      g.shadowColor = t2.color;
      g.shadowBlur = 14;
      g.stroke();
      g.restore();
      g.fillStyle = t2.color;
      g.fillRect(60, y + 22, 14, 156);
      g.textAlign = "left";
      g.font = `58px ${LAT}`;
      fitFont(g, t2.name, `{s}px ${LAT}`, 58, 230);
      glow(t2.name, 100, y + 120, "#FFFFFF", 8);
      namesGrid(g, t2.list, t2.cap, 340, y + 10, W - 120 - 300, 180, 3, `{s}px ${KR}`, alpha("#FFFFFF", 0.92), 42);
    });
    infoBlock(g, s, PF, 60, 1210, W - 120, 196, { fill: "rgba(0,0,0,.55)", ink: "#FFFFFF", acc: P.acc, line: alpha(P.acc, 0.7) });
  } else {
    g.fillStyle = P.bg;
    g.fillRect(0, 0, W, H);
    const sw = 176;
    g.fillStyle = P.dark ? P.bg2 : P.ink;
    g.fillRect(0, 0, sw, H);
    g.save();
    g.translate(sw / 2 + 52, H - 60);
    g.rotate(-Math.PI / 2);
    g.fillStyle = P.acc;
    g.textAlign = "left";
    fitFont(g, "MATCH DAY", `{s}px ${LAT}`, 200, H - 140);
    g.fillText("MATCH DAY", 0, 0);
    g.restore();
    badge(g, img, sw / 2, 96, 52);
    const x0 = sw + 48, xw = W - x0 - 48;
    g.fillStyle = P.sub;
    g.textAlign = "left";
    g.font = `30px ${LAT}`;
    g.fillText(club, x0, 92);
    g.fillStyle = P.ink;
    g.fillRect(x0, 112, xw, 3);
    fitFont(g, `${mm}.${dd}`, `{s}px ${LAT}`, 250, xw);
    g.fillText(`${mm}.${dd}`, x0 - 6, 350);
    g.fillStyle = P.acc;
    fitFont(g, `${wd}  ${tm}`, `{s}px ${KR}`, 66, xw);
    g.fillText(`${wd}  ${tm}`, x0, 440);
    g.fillStyle = P.sub;
    fitFont(g, s.venue || "", `{s}px ${KR}`, 42, xw);
    g.fillText(s.venue || "", x0, 506);
    g.fillStyle = P.ink;
    g.fillRect(x0, 540, xw, 2);
    const cwid = xw / T.length;
    T.forEach((t2, i) => {
      const cx = x0 + i * cwid;
      g.fillStyle = t2.color;
      g.fillRect(cx, 572, 40, 40);
      g.fillStyle = P.ink;
      g.textAlign = "left";
      fitFont(g, t2.name, `{s}px ${LAT}`, 46, cwid - 64);
      g.fillText(t2.name, cx + 54, 608);
      g.fillStyle = alpha(P.ink, 0.25);
      g.fillRect(cx, 634, cwid - 22, 2);
      g.save();
      namesGrid(g, t2.list, t2.cap, cx - 4, 650, cwid - 18, 520, 1, `{s}px ${KR}`, P.ink, 44, true);
      g.restore();
    });
    infoBlock(g, s, PF, x0, 1212, xw, 196, { line: P.ink, ink: P.ink, acc: P.acc, r: 0, sep: alpha(P.ink, 0.25) });
  }
  return c;
}
async function drawSched(ym, d) {
  d = d || schedDesign();
  const fk = fontOf(d);
  if (d.lay === "classic") return drawSchedule(ym, fk);
  const ss = Object.keys(S.sessions).filter((id) => id.startsWith(ym)).sort().map((id) => S.sessions[id]);
  const cf = schedCfg();
  const foot = cf.footer.split("\n").slice(0, 8).filter((l, i, a) => l.trim() || i < a.length - 1);
  const PF = await posterFonts([cf.footer, cf.tag, ...ss.map((x) => (x.venue || "") + idsToNames(x.p0))], fk);
  const img = await emblem();
  const LAT = PF.LAT, KR = PF.KR;
  const P = PAL[d.pal] || PAL.navy;
  const rnd = seeded(d.seed);
  const [y, m] = ym.split("-");
  const W = 1080;
  const openH = [...new Set(ss.map((s) => (s.applyOpen || "").slice(11, 13)).filter(Boolean))];
  const fixedH = openH.length === 1 ? +openH[0] : null;
  const vshort = (v) => {
    const t2 = String(v || "").split(/\s+/);
    return t2.length > 3 ? t2.slice(-3).join(" ") : v || "";
  };
  const openTxt = (s) => s.applyOpen ? md(s.applyOpen.slice(0, 10)) + (fixedH == null ? " " + s.applyOpen.slice(11, 16) : "") : "-";
  const hr = (s) => `${+String(s.time || "00").slice(0, 2)}시`;
  let H;
  const footH = foot.length * 48 + 60;
  if (d.lay === "calendar") {
    const first = new Date(+y, +m - 1, 1).getDay(), days = new Date(+y, +m, 0).getDate();
    const rows = Math.ceil((first + days) / 7);
    H = 470 + 60 + rows * 158 + 40 + footH;
  } else if (d.lay === "list") H = 480 + Math.max(4, ss.length) * 150 + 30 + footH;
  else H = 520 + 90 + Math.max(6, ss.length) * 84 + 40 + footH;
  H = Math.max(1350, H);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const head = (ty, light) => {
    g.textAlign = "left";
    g.fillStyle = P.sub;
    g.font = `30px ${PF.BD}`;
    g.fillText(cf.tag, 56, 70);
    badge(g, img, W - 104, 112, 58);
    g.fillStyle = P.acc;
    g.font = `150px ${LAT}`;
    g.fillText(`${y}.${m}`, 50, ty);
    g.fillStyle = P.ink;
    fitFont(g, "MATCH SCHEDULE", `{s}px ${LAT}`, 96, W - 110);
    g.fillText("MATCH SCHEDULE", 54, ty + 104);
  };
  const footer = (fy) => {
    g.textAlign = "left";
    g.fillStyle = P.ink;
    foot.forEach((l, i) => {
      fitFont(g, l, `{s}px ${PF.BD}`, 32, W - 112);
      g.fillText(l, 56, fy + i * 48);
    });
  };
  if (d.lay === "calendar") {
    bgFill(g, P, W, H, rnd, "diag");
    head(250);
    const first = new Date(+y, +m - 1, 1).getDay(), days = new Date(+y, +m, 0).getDate();
    const cw = (W - 100) / 7, ch = 150, gy = 470;
    ["일", "월", "화", "수", "목", "금", "토"].forEach((n, i) => {
      g.textAlign = "center";
      g.fillStyle = i === 0 ? "#FF6B6B" : i === 6 ? P.dark ? "#8AB4FF" : "#2F5BD3" : P.sub;
      g.font = `30px ${PF.BD}`;
      g.fillText(n, 50 + cw * i + cw / 2, gy + 40);
    });
    const byDay = {};
    ss.forEach((s) => byDay[+s.date.slice(8, 10)] = s);
    for (let dd = 1; dd <= days; dd++) {
      const idx = first + dd - 1, r = Math.floor(idx / 7), col = idx % 7;
      const x = 50 + col * cw + 4, yy = gy + 60 + r * (ch + 8);
      const s = byDay[dd];
      g.save();
      rr(g, x, yy, cw - 8, ch, 14);
      g.fillStyle = s ? P.acc : alpha(P.dark ? "#FFFFFF" : "#000000", 0.05);
      g.fill();
      g.restore();
      g.textAlign = "left";
      g.fillStyle = s ? P.dark ? "#111" : "#FFF" : alpha(P.ink, 0.6);
      g.font = `40px ${LAT}`;
      g.fillText(String(dd), x + 14, yy + 48);
      if (s) {
        const ink = P.dark ? "#111" : "#FFF";
        g.fillStyle = ink;
        fitFont(g, hr(s), `{s}px ${PF.BD}`, 30, cw - 30);
        g.fillText(hr(s), x + 14, yy + 90);
        fitFont(g, s.no ? `${s.no}회` : vshort(s.venue), `{s}px ${PF.BD}`, 24, cw - 30);
        g.fillText(s.no ? `${s.no}회` : vshort(s.venue), x + 14, yy + 126);
      }
    }
    const rows = Math.ceil((first + days) / 7);
    const ly = gy + 60 + rows * (ch + 8) + 20;
    const venues = [...new Set(ss.map((s) => s.venue).filter(Boolean))];
    const vtxt = `${venues.join(" · ")}${fixedH != null ? `   ·   신청 오픈 ${fixedH}시` : ""}`;
    g.fillStyle = P.sub;
    g.textAlign = "left";
    fitFont(g, vtxt, `{s}px ${PF.BD}`, 30, W - 112);
    g.fillText(vtxt, 56, ly + 20);
    footer(ly + 90);
  } else if (d.lay === "list") {
    bgFill(g, P, W, H, rnd, "flat");
    head(260);
    g.fillStyle = P.ink;
    g.fillRect(56, 410, W - 112, 4);
    ss.forEach((s, i) => {
      const yy = 440 + i * 150;
      g.save();
      rr(g, 56, yy, W - 112, 132, 20);
      g.fillStyle = P.card;
      g.shadowColor = "rgba(0,0,0,.15)";
      g.shadowBlur = 14;
      g.fill();
      g.restore();
      g.save();
      rr(g, 56, yy, 190, 132, 20);
      g.clip();
      g.fillStyle = P.acc;
      g.fillRect(56, yy, 190, 132);
      g.restore();
      const ai = P.dark ? "#111" : "#FFF";
      g.fillStyle = ai;
      g.textAlign = "center";
      g.font = `70px ${LAT}`;
      g.fillText(s.date.slice(8, 10), 151, yy + 80);
      g.font = `26px ${PF.BD}`;
      g.fillText(`${+s.date.slice(5, 7)}월 ${dow(s.date)}`, 151, yy + 114);
      g.textAlign = "left";
      g.fillStyle = P.cardInk;
      fitFont(g, `${s.no ? s.no + "회 · " : ""}${hr(s)}`, `{s}px ${KR}`, 44, 420);
      g.fillText(`${s.no ? s.no + "회 · " : ""}${hr(s)}`, 276, yy + 60);
      g.fillStyle = alpha(P.cardInk, 0.7);
      fitFont(g, s.venue || "", `{s}px ${PF.BD}`, 30, 440);
      g.fillText(s.venue || "", 276, yy + 104);
      g.textAlign = "right";
      g.fillStyle = P.cardInk;
      g.font = `24px ${PF.BD}`;
      g.fillText("신청 오픈", W - 86, yy + 46);
      g.font = `34px ${PF.BD}`;
      g.fillText(openTxt(s), W - 86, yy + 88);
      const rs = idsToNames(s.p0);
      if (rs) {
        g.font = `22px ${PF.BD}`;
        g.fillStyle = alpha(P.cardInk, 0.6);
        fitFont(g, `예약 ${rs}`, `{s}px ${PF.BD}`, 22, 260);
        g.fillText(`예약 ${rs}`, W - 86, yy + 118);
      }
    });
    footer(440 + Math.max(4, ss.length) * 150 + 40);
  } else {
    const dark = d.lay === "board";
    if (dark) {
      g.fillStyle = mix(P.bg, "#000000", P.dark ? 0.35 : 0.85);
      g.fillRect(0, 0, W, H);
      g.fillStyle = alpha(P.acc, 0.07);
      for (let yy = 8; yy < H; yy += 16) for (let x = 8; x < W; x += 16) g.fillRect(x, yy, 4, 4);
      g.save();
      rr(g, 20, 20, W - 40, H - 40, 20);
      g.lineWidth = 6;
      g.strokeStyle = P.acc;
      g.shadowColor = P.acc;
      g.shadowBlur = 20;
      g.stroke();
      g.restore();
    } else {
      g.fillStyle = P.bg;
      g.fillRect(0, 0, W, H);
      g.fillStyle = P.acc;
      g.fillRect(0, 0, 24, H);
    }
    const Pk = dark ? { ...P, ink: "#FFFFFF", sub: alpha("#FFFFFF", 0.7) } : P;
    const ink = Pk.ink;
    g.textAlign = "left";
    g.fillStyle = Pk.sub;
    g.font = `30px ${PF.BD}`;
    g.fillText(cf.tag, 60, 76);
    badge(g, img, W - 104, 112, 58);
    g.save();
    if (dark) {
      g.shadowColor = P.acc;
      g.shadowBlur = 26;
    }
    g.fillStyle = P.acc;
    g.font = `160px ${LAT}`;
    g.fillText(`${y}.${m}`, 54, 270);
    g.restore();
    g.fillStyle = ink;
    fitFont(g, "MATCH SCHEDULE", `{s}px ${LAT}`, 92, W - 120);
    g.fillText("MATCH SCHEDULE", 58, 380);
    const cols = [["회차", 120], ["일시", 250], ["장소", 260], [fixedH != null ? `신청(${fixedH}시)` : "신청 오픈", 190], ["예약자", 148]];
    const tx = (W - cols.reduce((a, x) => a + x[1], 0)) / 2, ty = 450, rh = 84;
    g.fillStyle = dark ? alpha(P.acc, 0.9) : ink;
    g.fillRect(tx, ty, W - 2 * tx, 64);
    let cx = tx;
    g.textAlign = "center";
    cols.forEach(([t2, w0]) => {
      g.fillStyle = dark ? "#111" : P.bg;
      g.font = `28px ${PF.BD}`;
      g.fillText(t2, cx + w0 / 2, ty + 42);
      cx += w0;
    });
    const nr = Math.max(6, ss.length);
    for (let r = 0; r < nr; r++) {
      const yy = ty + 64 + r * rh;
      if (r % 2 === 0) {
        g.fillStyle = alpha(dark ? "#FFFFFF" : P.ink, 0.05);
        g.fillRect(tx, yy, W - 2 * tx, rh);
      }
      g.fillStyle = alpha(dark ? "#FFFFFF" : P.ink, 0.18);
      g.fillRect(tx, yy + rh - 1, W - 2 * tx, 1);
      const s = ss[r];
      if (!s) continue;
      let x2 = tx;
      [[s.no ? `${s.no}회` : "", ink], [`${md(s.date)} ${hr(s)}`, P.acc], [vshort(s.venue), ink], [openTxt(s), ink], [idsToNames(s.p0), ink]].forEach(([v, col], i) => {
        const w0 = cols[i][1];
        g.fillStyle = col;
        fitFont(g, v, `{s}px ${i === 1 ? KR : PF.BD}`, 32, w0 - 16);
        g.fillText(v, x2 + w0 / 2, yy + rh / 2 + 11);
        x2 += w0;
      });
    }
    g.fillStyle = ink;
    const fy = ty + 64 + nr * rh + 70;
    g.textAlign = "left";
    foot.forEach((l, i) => {
      fitFont(g, l, `{s}px ${PF.BD}`, 32, W - 112);
      g.fillText(l, tx + 6, fy + i * 48);
    });
  }
  return c;
}
async function thumbOf(kind, d, key) {
  S.dthumb ?? (S.dthumb = {});
  const k = `${kind}:${key}:${dKey(d)}`;
  if (S.dthumb[k]) return S.dthumb[k];
  const big = kind === "team" ? await drawTeam(cur(), d) : await drawSched(key, d);
  const t2 = document.createElement("canvas");
  const r = big.height / big.width;
  t2.width = 200;
  t2.height = Math.round(200 * r);
  t2.getContext("2d").drawImage(big, 0, 0, t2.width, t2.height);
  return S.dthumb[k] = t2.toDataURL("image/jpeg", 0.8);
}
function candList(kind) {
  S.cand ?? (S.cand = {});
  return S.cand[kind] || (S.cand[kind] = DESIGN_PRESETS[kind].map((x) => ({ ...x })));
}
function designPanel(kind, key, curD) {
  const L = candList(kind);
  const on = dKey(curD);
  const curF = curD.font || "auto";
  return `<h2>포스터 시안${ib(`마음에 드는 시안을 고르기`)}</h2><div class="pthemes dz" data-kind="${kind}" style="--n:${L.length}">${L.map((d, i) => {
    const t2 = S.dthumb?.[`${kind}:${key}:${dKey(d)}`];
    const sel = dKey(d) === on || d.lay === curD.lay && d.pal === curD.pal && d.seed === curD.seed;
    return `<button class="pth ${sel ? "on" : ""}" data-act="pdesign" data-k="${kind}" data-i="${i}" aria-pressed="${sel}">${t2 ? `<img src="${t2}" alt="">` : `<span class="pth-ph" style="background:linear-gradient(160deg,${PAL[d.pal].bg} 0 55%,${PAL[d.pal].acc} 55%)"></span>`}<b>${dName(kind, d)}</b></button>`;
  }).join("")}</div>
  <div class="row" style="margin:4px 0 14px;gap:8px"><button class="btn" data-act="pnew" data-k="${kind}">🎲 새 시안 보기</button>${S.candNew?.[kind] ? `<button class="btn sm" data-act="preset" data-k="${kind}">기본 시안으로</button>` : ""}</div>
  <h2>포스터 글꼴${ib(`모두 무료 글꼴`)}</h2><label class="sr" for="pfsel-${kind}">포스터 글꼴</label><select id="pfsel-${kind}" class="inp pfsel" data-in="pfontsel" data-k="${kind}">${POSTER_FONTS.map(([k, n]) => `<option value="${k}" ${k === curF ? "selected" : ""}>${n}${k === "auto" ? ` (${POSTER_FONTS.find((x) => x[0] === fontOf({ ...curD, font: "auto" }))?.[1] || ""})` : ""}</option>`).join("")}</select>`;
}
async function fillThumbs(kind, key) {
  if (S.thumbBusy?.[kind]) return;
  (S.thumbBusy ?? (S.thumbBusy = {}))[kind] = 1;
  try {
    const L = candList(kind);
    for (let i = 0; i < L.length; i++) {
      const d = L[i];
      const box = document.querySelector(`.pth[data-k="${kind}"][data-i="${i}"]`);
      if (!box || box.querySelector("img")) continue;
      const t2 = await thumbOf(kind, d, key);
      const b2 = document.querySelector(`.pth[data-k="${kind}"][data-i="${i}"]`);
      if (b2 && !b2.querySelector("img")) b2.insertAdjacentHTML("afterbegin", `<img src="${t2}" alt="">`), b2.querySelector(".pth-ph")?.remove();
    }
  } catch (e) {
    console.error(e);
  } finally {
    S.thumbBusy[kind] = 0;
  }
}
function clearThumbs(kind, key) {
  for (const k in S.dthumb || {}) if (k.startsWith(`${kind}:${key}:`)) delete S.dthumb[k];
}
async function applyDesign(kind, d) {
  if (kind === "team") {
    const s = cur();
    if (!s) return;
    await w(() => S.store.update(sp(S.sid), { posterDesign: d, posterTheme: null }));
    S.store.set("meta/poster", { ...S.meta?.poster || {}, design: d }).catch(() => {
    });
    const cv = await drawTeam({ ...s, posterDesign: d }, d);
    S.poster[S.sid] = cv.toDataURL("image/png");
    const im = document.querySelector("img.poster:not(.schedimg)");
    if (im) im.src = S.poster[S.sid];
  } else {
    const ym = S.schedYm || defaultMonth();
    S.meta = S.meta || {};
    S.meta.sched = { ...schedCfg(), design: d };
    await w(() => S.store.set("meta/sched", S.meta.sched));
    const cv = await drawSched(ym, d);
    (S.schedImg ?? (S.schedImg = {}))[ym] = cv.toDataURL("image/png");
    const im = document.querySelector("img.schedimg");
    if (im) im.src = S.schedImg[ym];
  }
}
async function posterBlob() {
  const s = cur();
  const c = await drawTeam(s);
  return new Promise((r) => c.toBlob((b) => r(b), "image/png"));
}
async function refreshPoster() {
  const s = cur();
  if (!s) return;
  const c = await drawTeam(s);
  S.poster[S.sid] = c.toDataURL("image/png");
  const el = document.querySelector("img.poster:not(.schedimg)");
  if (el) el.src = S.poster[S.sid];
  else if (!document.querySelector("img.schedimg")) render();
}
async function sharePoster(download) {
  const b = await posterBlob();
  const s0 = cur();
  const name = `WF_매치데이_${S.sid.slice(5).replace("-", "")}${s0?.no ? `_${s0.no}회` : ""}.png`;
  const file = new File([b], name, { type: "image/png" });
  if (!download && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "WF MATCH DAY" });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  if (S.store?.dl) {
    try {
      await S.store.dl.save({ filename: name, data: b });
      toast("이미지를 저장함.");
    } catch (e) {
      if (e?.code !== "declined") toast("이 화면에서는 저장할 수 없음.");
    }
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1e3);
  toast("이미지를 저장함.");
}
function noticeText(s) {
  const lines = [`[${CFG.club?.short || "WF"}] ${fmtDate(s.date)} ${s.time || ""} ${s.venue || ""}`.trim(), ""];
  for (const k of TK(s)) {
    const t2 = team(s, k);
    lines.push(`■ ${t2.name}`);
    lines.push(teamPlayers(s, k).map((id, i) => i === 0 && captainOf(s, k) === id ? pname(id) + "(C)" : pname(id)).join(" "));
    lines.push("");
  }
  {
    const d = s.duty || {};
    const rv = (s.p0 || []).filter((p) => S.players[p]);
    if (rv.length) lines.push(`구장 예약: ${rv.map(pname).join(", ")}`);
    if ((d.ball || []).length) lines.push(`공당: ${d.ball.map(pname).join(", ")}`);
    if ((d.drink || []).length) lines.push(`물당: ${d.drink.map((p) => pname(p) + (drinkTaskOf(s, p) ? `(${drinkTaskOf(s, p)})` : "")).join(", ")}`);
    if (parkN(s) && (s.parkWin || []).length) lines.push(`주차: ${s.parkWin.map(pname).join(", ")}`);
    if ((d.ball || []).length || (d.drink || []).length) lines.push("");
  }
  if (s.evpw) lines.push(`E/V 비밀번호: ${s.evpw}`);
  if (s.notice) lines.push(`공지: ${s.notice.replace(/[{}]/g, "")}`);
  return lines.join("\n");
}
const DESK_Q = "(min-width:1024px) and (hover:hover) and (pointer:fine)";
function isDesk() {
  try {
    return matchMedia(DESK_Q).matches;
  } catch {
    return false;
  }
}
function isTyping() {
  const a = document.activeElement;
  if (a && a.id === "chatin") return false;
  return a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT" && /text|search|tel|password|number|time|datetime-local/.test(a.type)) && document.getElementById("app").contains(a);
}
function mountChat() {
  let H = document.getElementById("chatHost");
  if (!H) {
    H = document.createElement("div");
    H.id = "chatHost";
    document.getElementById("app").after(H);
  }
  const nw = document.querySelector("#app .chatdock"), old = H.firstElementChild;
  if (!nw) {
    if (old) old.remove();
    return;
  }
  gBadges(nw);
  markDark(nw);
  const sig = (d) => S.sid + "|" + d.className + "|" + !!d.querySelector("#chatin") + "|" + !!d.querySelector(".cd-out");
  const k = sig(nw);
  if (!old || H.dataset.k !== k) {
    const v = old?.querySelector("#chatin")?.value, f = document.activeElement?.id === "chatin";
    const same = H.dataset.sid === String(S.sid);
    nw.remove();
    H.replaceChildren(nw);
    H.dataset.k = k;
    H.dataset.sid = String(S.sid);
    const n = nw.querySelector("#chatin");
    if (n && same && v) n.value = v;
    if (n && f) n.focus({ preventScroll: true });
    return;
  }
  const a = old.querySelector(".cd-log"), b = nw.querySelector(".cd-log");
  if (a && b && a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML;
  const i = old.querySelector("#chatin"), j = nw.querySelector("#chatin");
  if (i && j && i.placeholder !== j.placeholder) i.placeholder = j.placeholder;
  nw.remove();
}
window.addEventListener("error", (e) => {
  try {
    toast("오류가 생김: " + (e.message || "알 수 없음"));
  } catch {
  }
});
window.addEventListener("unhandledrejection", (e) => {
  try {
    console.error(e.reason);
    toast("처리 중 오류: " + (e.reason?.message || e.reason?.code || "알 수 없음"));
  } catch {
  }
});
const BOOT_T0 = performance.now();
setTimeout(() => {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--cssv").replace(/["'\s]/g, "");
    if (false) ;
  } catch {
  }
}, 1500);
function hideBoot() {
  const b = document.getElementById("boot");
  if (!b || b.dataset.out) return;
  b.dataset.out = "1";
  const wait = Math.max(0, 1100 - (performance.now() - BOOT_T0));
  setTimeout(() => {
    b.classList.add("out");
    setTimeout(() => b.remove(), 500);
  }, wait);
}
(() => {
  const im = document.querySelector("#boot img");
  if (im) im.src = EMBLEM_SRC;
})();
let RENDER_Q = 0;
function renderSoon() {
  if (RENDER_Q) return;
  RENDER_Q = requestAnimationFrame(() => {
    RENDER_Q = 0;
    render();
  });
}
function draftSnap() {
  if (S.flySnap && Date.now() - S.flySnap.at < 600) return;
  const pool2 = document.querySelectorAll(".namegrid [data-id]");
  const stk = document.querySelectorAll(".seat [data-pid]");
  if (!pool2.length && !stk.length) {
    S.flySnap = null;
    return;
  }
  const r = {};
  pool2.forEach((b) => {
    const q = b.getBoundingClientRect();
    if (q.width) r[b.dataset.id] = { x: q.left, y: q.top, w: q.width, h: q.height, cs: getComputedStyle(b) };
  });
  S.flySnap = { at: Date.now(), pool: r, had: new Set([...stk].map((e) => e.dataset.pid)) };
}
function draftFly() {
  const snap = S.flySnap;
  S.flySnap = null;
  if (!snap || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".seat [data-pid]").forEach((el) => {
    const pid = el.dataset.pid, from = snap.pool[pid];
    if (snap.had.has(pid) || !from) return;
    const to = el.getBoundingClientRect();
    if (!to.width) return;
    const f = document.createElement("div");
    f.className = "flytag jf";
    f.innerHTML = figHTML(pname(pid));
    Object.assign(f.style, { left: from.x + "px", top: from.y + "px", width: from.w + "px", height: from.h + "px" });
    const seat = el.closest(".seat");
    const tc = seat ? getComputedStyle(seat).getPropertyValue("--tc").trim() : "";
    const ti = seat ? getComputedStyle(seat).getPropertyValue("--ti").trim() : "";
    if (tc) {
      f.style.setProperty("--tc", tc);
      f.style.setProperty("--ti", ti || "#fff");
    }
    document.body.appendChild(f);
    setTimeout(() => f.classList.add("vest"), 280);
    el.style.visibility = "hidden";
    const dx = to.left + to.width / 2 - (from.x + from.w / 2), dy = to.top + to.height / 2 - (from.y + from.h / 2), sc = Math.max(0.45, Math.min(1.2, to.height / from.h)), lift = -Math.min(140, 60 + Math.abs(dx) * 0.15);
    const an = f.animate([{ transform: "translate(0,0) scale(1) rotate(0deg)", offset: 0 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 + lift}px) scale(1.18) rotate(${dx > 0 ? 8 : -8}deg)`, offset: 0.45 }, { transform: `translate(${dx}px,${dy}px) scale(${sc}) rotate(0deg)`, offset: 1 }], { duration: 720, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" });
    const done = () => {
      f.remove();
      el.style.visibility = "";
      el.animate?.([{ transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
    };
    an.onfinish = done;
    setTimeout(() => {
      if (f.isConnected) done();
    }, 1200);
  });
}
function liftBubbles() {
  let L = document.getElementById("bubLayer");
  if (!L) {
    L = document.createElement("div");
    L.id = "bubLayer";
    L.setAttribute("aria-live", "polite");
    document.body.appendChild(L);
  }
  L.innerHTML = "";
  S.bubA = [];
  document.querySelectorAll("#app .bubble").forEach((b) => {
    const a = b.parentElement;
    b.remove();
    L.appendChild(b);
    S.bubA.push({ a, b });
  });
  placeBubbles();
}
function placeBubbles() {
  const vw = innerWidth, top0 = (document.querySelector(".appbar")?.offsetHeight || 0) + 4, placed = [];
  (S.bubA || []).forEach(({ a, b }) => {
    if (!a.isConnected) {
      b.remove();
      return;
    }
    let r = a.getBoundingClientRect();
    if (!r.width && a.classList?.contains("hostbox")) r = document.querySelector(".dmroot .e-dhost")?.getBoundingClientRect() || r;
    if (!r.width) {
      b.style.display = "none";
      return;
    }
    b.style.display = "";
    const w2 = b.offsetWidth, h = b.offsetHeight, cx = r.left + r.width / 2, left = Math.max(8, Math.min(vw - w2 - 8, cx - w2 / 2));
    const toField = a.classList?.contains("hostbox") || !!a.closest?.(".tradehost");
    let top = r.top - h - 10;
    const below = toField || top < top0;
    if (below) top = r.bottom + 10;
    for (let k = 0; k < 6; k++) {
      const hit = placed.find((q) => left < q.l + q.w + 4 && left + w2 + 4 > q.l && top < q.t + q.h + 4 && top + h + 4 > q.t);
      if (!hit) break;
      top = below ? hit.t + hit.h + 6 : hit.t - h - 6;
    }
    placed.push({ l: left, t: top, w: w2, h });
    b.classList.toggle("below", below);
    b.style.left = left + "px";
    b.style.top = top + "px";
    b.style.setProperty("--ax", Math.max(16, Math.min(w2 - 16, cx - left)) + "px");
  });
}
window.addEventListener("scroll", () => {
  if (S.bubA?.length) placeBubbles();
  if (S.ballK) placeBall();
}, { passive: true, capture: true });
const BALL_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="#fff" stroke="#131C2B" stroke-width="2"/><path d="M20 12.5l7 5.1-2.7 8.2h-8.6L13 17.6z" fill="#131C2B"/><path d="M20 12.5V3.2M27 17.6l8.6-2.9M24.3 25.8l5.4 7.4M15.7 25.8l-5.4 7.4M13 17.6l-8.6-2.9" stroke="#131C2B" stroke-width="2" fill="none"/><path d="M14.5 2.6L20 3.2l5.5-.6M35.6 14.7l2 5.3-.9 5.6M29.7 33.2l-4.7 3-5.4.9M10.3 33.2l4.7 3M4.4 14.7l-2 5.3.9 5.6" stroke="#131C2B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function placeBall() {
  const seat = document.querySelector(".board-table .seat.balltgt");
  let el = document.getElementById("turnBall");
  if (!seat) {
    if (el) el.remove();
    S.ballK = null;
    S.ballPos = null;
    clearInterval(S.ballT);
    S.ballT = null;
    return;
  }
  if (!S.ballT) S.ballT = setInterval(() => {
    if (!document.querySelector("#turnBall.passing")) placeBall();
  }, 400);
  if (!el) {
    el = document.createElement("div");
    el.id = "turnBall";
    el.innerHTML = `<i class="tb-sh"></i><b class="tb-b">${BALL_SVG}</b>`;
    document.body.appendChild(el);
  }
  const r = seat.getBoundingClientRect();
  const sz = S.dm ? 26 : 32;
  const x = r.left + r.width / 2 - sz / 2, y = r.top - sz + 5;
  const k = seat.dataset.k;
  el.style.width = el.style.height = sz + "px";
  el.style.left = x + "px";
  el.style.top = y + "px";
  if (S.ballK && S.ballK !== k && S.ballPos && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const dx = S.ballPos.x - x, dy = S.ballPos.y - y, lift = -Math.min(150, 70 + Math.abs(dx) * 0.3);
    const N = 18, D = 760, kf = [];
    for (let i = 0; i <= N; i++) {
      const t2 = i / N;
      kf.push({ transform: `translate(${dx * (1 - t2)}px,${dy * (1 - t2) + lift * 4 * t2 * (1 - t2)}px)` });
    }
    el.classList.add("passing");
    S.ballAn?.cancel();
    S.ballSpin?.cancel();
    S.ballAn = el.animate(kf, { duration: D, easing: "linear" });
    S.ballSpin = el.querySelector(".tb-b").animate([{ transform: "scale(1.15,.85)", rotate: "0deg", offset: 0 }, { transform: "scale(1,1)", offset: 0.08 }, { transform: "scale(1,1)", rotate: (dx > 0 ? "-" : "") + "360deg", offset: 0.92 }, { transform: "scale(1.18,.82)", rotate: (dx > 0 ? "-" : "") + "360deg", offset: 1 }], { duration: D, easing: "linear" });
    S.ballAn.onfinish = () => {
      el.classList.remove("passing");
      el.querySelectorAll(".tb-b,.tb-sh").forEach((n) => {
        n.style.animation = "none";
        void n.offsetWidth;
        n.style.animation = "";
        n.style.animationDelay = "-.42s";
      });
    };
  }
  S.ballK = k;
  S.ballPos = { x, y };
}
function presRole() {
  const s = cur();
  if (hiddenRO()) return "숨김 참관";
  if (S.admin) return "운영진";
  const k = s && myTeam(s);
  if (k) return `${team(s, k).name} 주장`;
  if (quietView()) return "숨김 참관";
  if (isMaster()) return "Master";
  return "보는 중";
}
function presTick() {
  const on = !!document.querySelector(".board-table") && !!S.sid && !!S.store;
  const sid = S.sid;
  if (on && !isMaster()) {
    const id = `${sid}__${myUid()}`;
    if (S.presId && S.presId !== id) {
      S.store.del("pres/" + S.presId).catch(() => {
      });
    }
    S.presId = id;
    const beat = () => S.store.set("pres/" + id, { sid, uid: myUid(), name: S.me || pname(myPid()) || "(이름 없음)", role: presRole(), at: Date.now(), dev: /Mobi/i.test(navigator.userAgent) ? "📱" : "💻" }).catch(() => {
    });
    if (!S.presT || S.presSid !== sid || S.presRole !== presRole()) {
      clearInterval(S.presT);
      S.presSid = sid;
      S.presRole = presRole();
      beat();
      S.presT = setInterval(beat, 15e3);
    }
  } else if (S.presT) {
    clearInterval(S.presT);
    S.presT = null;
    if (S.presId) S.store.del("pres/" + S.presId).catch(() => {
    });
    S.presId = null;
  }
  if (on && !S.unPres) S.unPres = S.store.watchCol("pres", (docs) => {
    S.presAll = docs;
    const a = presAdmins().join("|");
    if (a !== S.presAdm) {
      S.presAdm = a;
      renderSoon();
    }
    drawPres();
  });
  if (!on && S.unPres) {
    try {
      S.unPres();
    } catch {
    }
    S.unPres = null;
  }
  const el = document.getElementById("presBox");
  if (!(on && isSuper())) {
    if (el) el.remove();
    return;
  }
  drawPres();
}
function presAdmins() {
  const now = Date.now();
  return [...new Set((S.presAll || []).filter((d) => d.sid === S.sid && d.role === "운영진" && now - (d.at || 0) < 45e3).map((d) => d.name || "운영진"))].sort();
}
function drawPres() {
  if (!isSuper() || !document.querySelector(".board-table")) return;
  const now = Date.now();
  const list = (S.presAll || []).filter((d) => d.sid === S.sid && now - (d.at || 0) < 45e3).sort((a, b) => a.role > b.role ? 1 : -1);
  let el = document.getElementById("presBox");
  if (!el) {
    el = document.createElement("div");
    el.id = "presBox";
    document.body.appendChild(el);
  }
  el.innerHTML = `<button class="pres-pill" data-act="presopen">👥 접속 ${list.length}</button>${S.presOpen ? `<div class="pres-list"><b>지금 드래프트 화면에 있는 사람 <small>Master 전용</small></b>${list.length ? list.map((d) => `<div class="pres-row ${d.role === "숨김 참관" ? "hid" : ""}"><span>${d.dev || ""} ${esc(d.name || "")}${d.uid === myUid() ? " <i>(나)</i>" : ""}</span><em>${esc(d.role || "")}</em><small>${Math.max(0, Math.round((now - d.at) / 1e3))}초 전</small></div>`).join("") : "<p>아무도 없음</p>"}</div>` : ""}`;
}
window.addEventListener("pagehide", () => {
  if (S.presId) try {
    S.store.del("pres/" + S.presId);
  } catch {
  }
});
function fitPool() {
  {
    const dm = document.querySelector(".dmroot"), dk = document.querySelector(".chatdock");
    if (dm && dk && getComputedStyle(dm).position === "fixed") {
      const top = dk.getBoundingClientRect().top;
      if (top > 200) dm.style.setProperty("bottom", Math.round(innerHeight - top + 6) + "px", "important");
    }
  }
  const short = innerHeight < 760;
  const sr = document.querySelector(".dmroot .seatrow");
  if (sr) {
    const hd = sr.querySelector(".seat .sv2");
    if (hd) sr.style.setProperty("--seatmin", Math.ceil(hd.offsetHeight + (short ? 52 : 100)) + "px");
    const fe = document.querySelector(".dmroot .dmbt .felt");
    if (fe && fe.offsetHeight < 200) {
      const lack = 200 - fe.offsetHeight;
      sr.style.setProperty("--seatmin", Math.max(hd.offsetHeight, Math.ceil(hd.offsetHeight + (short ? 52 : 100) - lack)) + "px");
    }
  }
  const g = document.querySelector(".dmroot .felt .pool .namegrid");
  if (g && g.children.length) {
    let fw = 52;
    g.style.setProperty("--pfw", fw + "px");
    while (fw > 34 && g.scrollHeight > g.clientHeight + 1) {
      fw -= 3;
      g.style.setProperty("--pfw", fw + "px");
    }
  }
}
function render() {
  {
    const t2 = S.sheet?.type;
    if (t2 === "hcard") S.hcRet = null;
    else if (t2 && S.lastSheet?.type === "hcard") S.hcRet = { ...S.lastSheet, tab: S.tab };
    else if (!t2 && S.hcRet) {
      if (S.hcRet.tab === S.tab && S.sessions[S.hcRet.sid]) S.sheet = S.hcRet;
      S.hcRet = null;
    }
    S.lastSheet = S.sheet;
  }
  applyTheme();
  scheduleFlip();
  if (S.tab === "mm" && !S.admin && S.ready >= 3 && !mmOpenNow()) {
    S.tab = "mhome";
    keepAwake(false);
  }
  setTimeout(fitAp, 0);
  setTimeout(mmMiniWire, 0);
  if (S.auth && !S.admin && S.players[S.auth.pid] && isGone(S.players[S.auth.pid])) {
    S.auth = null;
    saveAuth(null);
    setTimeout(() => toast("탈퇴·제명 처리되어 로그아웃됨."), 0);
  }
  if (isTyping()) {
    S.pending = true;
    return;
  }
  S.pending = false;
  draftSnap();
  S.dm = !isDesk();
  if (S.ready >= 3 || S.err) hideBoot();
  if (S.ready >= 3) ensureQueues();
  if (S.admin && S.ready >= 3 && !S.fixP0 && S.store && S.meta && !S.meta.fixes?.p0_1021) {
    S.fixP0 = true;
    S.store.set("meta/fixes", { ...S.meta.fixes || {}, p0_1021: true }).catch(() => {
    });
    const ss = S.sessions["2026-10-21"], pid = findPlayer("도현우");
    if (ss && pid && !((ss.p0 || []).length === 1 && ss.p0[0] === pid)) S.store.update(sp("2026-10-21"), { p0: [pid] }).then(() => toast("10월 21일 경기 예약자를 도현우 님으로 바로잡음.")).catch(() => {
      S.fixP0 = false;
    });
  }
  document.body.classList.toggle("fs-on", !!S.fs);
  if (S.fs) requestAnimationFrame(() => {
    fsFit();
    setTimeout(fsFit, 120);
  });
  if (S.ready >= 3 && S.auth && !S.admin) {
    loadPrefs();
    pushListen();
    watchInbox();
  } else if (S.ready >= 3 && S.auth && S.admin && !PUSH_SYNCED) {
    loadPrefs();
  }
  if (!S.admin && S.auth && S.ready >= 3) {
    const cs = capSid();
    if (cs && S.tab !== "draft" && !(S.capPop ?? (S.capPop = {}))[cs] && !S.sheet) {
      S.capPop[cs] = 1;
      S.sheet = { type: "cappop", sid: cs };
    }
  }
  if (!S.admin && !S.auth && S.ready >= 3) {
    document.body.classList.remove("dm-on");
    document.getElementById("app").innerHTML = loginScreen() + (S.sheet ? viewSheet() : "");
    mountChat();
    return;
  }
  if (S.ready >= 3 && (!S.sid || !S.sessions[S.sid])) S.sid = defaultSid();
  if (S.store && S.chatSid !== S.sid) watchChat();
  if (S.admin) {
    watchContacts();
    if (!S.unRules && S.store) S.unRules = S.store.watchCol("pushRules", (docs) => {
      const o = {};
      docs.forEach((d) => {
        const { id, ...r } = d;
        o[id] = r;
      });
      S.rules = o;
      fixCapRule();
      renderSoon();
    }, null, () => {
    });
  }
  const ov = document.querySelector(".overlay")?.scrollTop;
  let h = appbar() + '<div class="wrap">';
  if (S.err) h += `<div class="notice warn">${esc(S.err)}</div>`;
  if (S.ready < 3) h += '<p class="empty">불러오는 중…</p>';
  else if (S.tab === "todo") h += viewTodo();
  else if (S.tab === "manage") h += viewPlan();
  else if (S.tab === "run") h += viewRun();
  else if (S.tab === "notice") h += viewNoticeMenu();
  else if (S.tab === "members") h += viewMembers();
  else if (S.tab === "draft" && (capSid() || viewSid()) && (S.sid = capSid() || viewSid()) && S.dm && cur().draftStatus !== "done") h += `<div class="dmroot">${eDraftBar(cur())}${myTeam(cur()) ? "" : '<div class="viewbar">👀 참관 중 · 보기만 할 수 있음</div>'}${vDraft(cur())}</div>`;
  else if (S.tab === "draft" && !capSid() && viewSid() && (S.sid = viewSid()) && cur().draftStatus !== "done") h += `<div class="viewbar">👀 참관 중 · 보기만 할 수 있음</div>${vDraft(cur())}`;
  else if (S.tab === "draft") h += withSession((s) => myTeam(s) ? s.draftStatus === "done" ? vTrade(s) : vDraft(s) : vMemberNotice(s));
  else if (S.tab === "mhome") h += S.sub === "applist" && cur() ? viewApplicants() : viewMHome();
  else if (S.tab === "sched") h += viewSchedule();
  else if (S.tab === "results") h += viewResults();
  else if (S.tab === "mm") h += viewMatchMode();
  else h += viewSettings();
  h += "</div>" + applyFloat() + tabs();
  if (S.openMatch && S.matches[S.openMatch]) h += viewMatch();
  if (S.sheet) h += viewSheet();
  document.getElementById("app").innerHTML = h + (S.admin ? venueList() : "");
  mountChat();
  gBadges(document.getElementById("app"));
  fitPool();
  liftBubbles();
  placeBall();
  presTick();
  sheetAutoSync();
  {
    const tb = isDesk() && document.querySelector(".tabs");
    document.documentElement.style.setProperty("--tabsb", tb ? tb.getBoundingClientRect().bottom + "px" : (() => {
      const ab = document.querySelector(".appbar");
      return ab && ["sticky", "fixed"].includes(getComputedStyle(ab).position) ? ab.offsetHeight + "px" : "env(safe-area-inset-top, 0px)";
    })());
  }
  if (S.flySnap) requestAnimationFrame(draftFly);
  if (S.slideDir) {
    const wr = document.querySelector(".wrap");
    if (wr) {
      wr.classList.add("tabslide-" + S.slideDir);
    }
  }
  const nNow = S.chat.length ? S.chat[S.chat.length - 1].id || S.chat.length : 0;
  const grew = nNow !== S.lastChatN;
  S.lastChatN = nNow;
  if (grew) S.chatUp = false;
  const toBottom = () => document.querySelectorAll(".msgs").forEach((nb) => {
    if (!S.chatUp) nb.scrollTop = nb.scrollHeight;
  });
  toBottom();
  requestAnimationFrame(toBottom);
  const dock = document.querySelector(".chatdock");
  if (dock) document.documentElement.style.setProperty("--dockh", dock.offsetHeight + "px");
  const ad = document.querySelector(".applydock");
  document.documentElement.style.setProperty("--adock", (ad ? ad.offsetHeight : 0) + "px");
  if (ov) document.querySelector(".overlay")?.scrollTo(0, ov);
  scheduleBubbles();
  saveNav();
  vtBar();
  fitRx();
  if (S.swAnim) {
    const tgt = document.querySelector(".homefit, .schfit, .dmroot") || document.querySelector(".wrap");
    if (tgt) {
      tgt.classList.remove("sw-fromR", "sw-fromL");
      void tgt.offsetWidth;
      tgt.classList.add("sw-" + S.swAnim);
    }
    S.swAnim = "";
  }
  const dmOn = !!document.querySelector(".dmroot, .homefit, .schfit");
  document.body.classList.toggle("dm-on", dmOn);
  document.body.classList.toggle("e-dm", !!document.querySelector(".dmroot .e-dbar"));
  if (S.bubA?.length) placeBubbles();
  document.body.classList.toggle("hasmm", !!document.querySelector(".mmtab"));
  document.body.classList.toggle("pc1", isDesk() && !S.admin);
  {
    const ab = document.querySelector(".appbar");
    if (ab) document.documentElement.style.setProperty("--abh", ab.offsetHeight + "px");
  }
  setNavb();
  tick();
}
function setNavb() {
  const nv = document.querySelector(".tabs nav");
  if (!nv) return;
  const vh = window.visualViewport ? Math.max(innerHeight, visualViewport.height) : innerHeight;
  document.documentElement.style.setProperty("--navb", Math.round(vh - nv.getBoundingClientRect().top + 14) + "px");
}
{
  const f = () => requestAnimationFrame(setNavb);
  addEventListener("resize", f);
  window.visualViewport?.addEventListener("resize", f);
  document.fonts?.ready.then(f);
  addEventListener("orientationchange", () => setTimeout(setNavb, 300));
}
const WHO = { ops: ["운영진", "w-ops"], mem: ["회원", "w-mem"], cap: ["주장", "w-cap"], op: ["경기 운영자", "w-op"] };
const who = (k) => `<em class="who ${WHO[k][1]}">${WHO[k][0]}</em>`;
function attState(s) {
  const ids = s.applicants || [];
  let late = 0, ab = 0;
  ids.forEach((p) => {
    const r = stlRoles(s, p);
    if (r.late) late++;
    if (r.absent) ab++;
  });
  return { late, ab, n: ids.length };
}
const FLOW = [
  ["일정 등록", "ops", "경기 며칠 전", "날짜·시간·구장·정원·신청 오픈/마감·구장 예약자 입력 (반복 일정 가능)"],
  ["참가 신청", "mem", "오픈 ~ 마감", "신청·취소. 순번은 서버 도착 시각으로 정해지고 대기자는 자동 승격"],
  ["신청 마감·확정", "ops", "마감 직후", "명단 확인 → 확정. 인원에 맞춰 팀 수 추천 (12명↓ 2팀 · 13~21명 3팀 · 22명↑ 4팀)"],
  ["팀·도우미 지정", "ops", "확정 직후", "팀 수(2·3·4) → 경기 운영자 → 주장 → 공당·물당. 4팀은 구장 2면: 구장마다 경기 운영자·구장 예약자 1명씩"],
  ["드래프트", "cap", "경기 전날 ~ 당일", "사다리/카드로 순서 → 주장이 스네이크 순서로 지명"],
  ["팀 확정·공지", "ops", "드래프트 직후", "밸런스 조정 → 팀 공지 이미지 → 팀 발표 알림 → 경기 일정 생성"],
  ["경기 진행", "op", "경기 당일", "경기 시작 1시간 전 경기모드 열림. 출석(지각·불참) 체크, 타이머·휘슬, 골·어시 기록"],
  ["경기 결과", "mem", "경기 직후", "순위·기록 확인 (회원), 물당 영수증 금액 입력, 기록 수정 (경기 운영자)"],
  ["운영비 정산", "ops", "경기 후", "구장비(일정 등록 때 넣은 금액, 4팀은 두 구장 합산)·음료 계산 → 확정 → 정산 이미지 공유 · 이 경기 입출금(매입·지출) 정리 (예약자 사례금은 정산에 안 넣고 입출금의 지출로만)"]
];
function flowSheet() {
  return `<h4>경기 운영 흐름</h4><p>기본은 3팀 풀리그(9경기)이고, 인원에 따라 2팀 맞대결·4팀 리그로 바꿀 수 있음.</p><ol class="flowtl">${FLOW.map(([t2, w2, when, d], i) => `<li><i>${i + 1}</i><div><b>${t2}</b>${who(w2)}<small>${when}</small><p>${d}</p></div></li>`).join("")}</ol>
  <table class="fmt"><thead><tr><th>팀 수</th><th>방식</th><th>경기 수</th></tr></thead><tbody><tr><td>2팀</td><td>맞대결 반복 (홈/원정 교대)</td><td>1~15 (기본 6)</td></tr><tr><td>3팀</td><td>풀리그 3라운드</td><td>9</td></tr><tr><td>4팀</td><td>구장 2면 동시 · 풀리그 (1~3바퀴)</td><td>6 × 바퀴 (구장마다 3 × 바퀴)</td></tr></tbody></table>`;
}
function attPanel(s) {
  if (!S.admin) return "";
  const at = attState(s);
  const lock = !!s.closed;
  const rows = teamData(s).map((T) => `<div class="att-t"><b><i class="att-dot" style="background:${T.color}"></i>${esc(T.name)}</b>${T.list.map((p) => {
    const r = stlRoles(s, p);
    return `<div class="att-r ${r.absent ? "ab" : r.late ? "lt" : ""}"><span>${esc(pname(p))}</span><button class="stl-chip r-late" data-act="stlrole" data-id="${p}" data-k="late" aria-pressed="${!!r.late}" ${lock ? "disabled" : ""}>지각</button><button class="stl-chip r-absent" data-act="stlrole" data-id="${p}" data-k="absent" aria-pressed="${!!r.absent}" ${lock ? "disabled" : ""}>불참</button></div>`;
  }).join("")}</div>`).join("");
  return `<details class="panel attp" ${S.attOpen ? "open" : ""}><summary data-act="atttog"><b>출석 체크</b>${ib("지각·불참은 정산에 그대로 반영됨")}<small>지각 ${at.late} · 불참 ${at.ab}</small></summary><div class="att-g n${nT(s)}">${rows}</div></details>`;
}
function adminBar() {
  if (!S.admin || S.ready < 3 || S.tab !== "run") return "";
  const ids = Object.keys(S.sessions).sort();
  if (!ids.length) return "";
  if (!S.sid || !S.sessions[S.sid]) S.sid = defaultSid();
  const sid = S.sid, s = S.sessions[sid];
  const i = ids.indexOf(sid);
  const st = sStatus(s);
  const c = appCounts(s);
  const ms = sessMatches(sid);
  const cur0 = S.tab === "run" ? S.step || (s.stage === "match" && ms.length && ms.every((m) => m.status === "done") ? "result" : s.stage) : null;
  const RS = runSteps(s);
  const flow = RS.map(([k, n], j) => {
    const done = stepDone(s, k);
    const now = cur0 ? cur0 === k : !done && RS.slice(0, j).every(([kk]) => stepDone(s, kk));
    const SH = { apply: "신청", captain: "팀·도우미", draft: "드래프트", trade: "팀 확정", match: "경기", result: "결과", settle: "정산" };
    return `<li class="${done ? "done" : ""} ${now ? "now" : ""}"><button data-act="flowgo" data-v="${k}" title="${n}" ${now ? 'aria-current="step"' : ""} aria-label="${j + 1}단계 ${n}${done ? " (완료)" : now ? " (지금)" : ""}"><i>${done && !now ? '<svg class="rf-ck" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' : j + 1}</i><span class="rf-l">${n}</span><span class="rf-s">${SH[k] || n}</span></button></li>`;
  }).join("");
  setTimeout(() => {
    const n = document.querySelector(".rflow li.now");
    if (n && !isDesk()) {
      const p = n.parentElement;
      if (p.scrollWidth > p.clientWidth) p.scrollLeft = n.offsetLeft - p.clientWidth / 2 + n.offsetWidth / 2;
    }
  }, 0);
  return `<div class="abar"><div class="actx"><button class="navb sm" data-act="ctxgo" data-id="${ids[i - 1] || ""}" ${ids[i - 1] ? "" : "disabled"} aria-label="이전 경기">‹</button>
    <label class="actx-t"><b>${fmtDate(sid)} ${esc(s.time || "")}${s.no ? ` · ${s.no}회` : ""}</b><small>📍 ${esc(venueTxt(s) || "-")} · <span class="st st-${st.k}">${st.label}</span> 신청 ${c.sel + c.wait}${s.capacity ? "/" + s.capacity : ""}${c.wait ? ` · 대기 ${c.wait}` : ""}</small>
      <select data-in="ctxpick" aria-label="경기 선택">${ids.slice().reverse().map((id) => `<option value="${id}" ${id === sid ? "selected" : ""}>${fmtDate(id)} ${esc(S.sessions[id].time || "")}${S.sessions[id].no ? ` · ${S.sessions[id].no}회` : ""} · ${esc(S.sessions[id].venue || "")}</option>`).join("")}</select><em class="actx-dd">▾</em></label>
    <button class="navb sm" data-act="ctxgo" data-id="${ids[i + 1] || ""}" ${ids[i + 1] ? "" : "disabled"} aria-label="다음 경기">›</button></div>
    <ol class="rflow" role="list">${flow}</ol></div>`;
}
function capStrip() {
  if (S.admin || S.tab === "draft") return "";
  const cs = capSid();
  if (!cs) return "";
  const s = S.sessions[cs];
  const k = myTeam(s);
  return `<button class="capstrip" data-act="gocap" data-id="${cs}">${CAPC} ${fmtDate(cs)} 경기 <b>${esc(team(s, k).name)} 주장</b> · ${s.room?.open && s.draftStatus !== "done" ? s.draftStatus === "live" ? "드래프트 진행 중…" : "드래프트 대기 중…" : s.draftStatus === "done" ? "밸런스 조정 중" : "팀 선정 준비 중"} <span>팀 선정 화면 ›</span></button>`;
}
function appbar() {
  S.sid ? S.sessions[S.sid] : null;
  return `<header class="appbar"><div class="in">${`<img src="${EMBLEM_SRC}" alt="홈으로" data-act="gohome" style="cursor:pointer">`}
  <div class="ttl" data-act="gohome" role="button" tabindex="0" aria-label="홈으로"><b>WD FUTSAL</b></div>
  ${!S.dm && !S.admin && S.auth && mmOpenNow() ? `<button class="mmtop ${S.tab === "mm" ? "on" : ""}" data-act="mmtoggle" aria-label="${S.tab === "mm" ? "일반모드로 돌아가기" : "경기모드 열기"}"><span class="mmball">${XICO.mm}</span><b>${S.tab === "mm" ? "일반모드" : "경기모드"}</b>${liveAny() ? '<i class="mmlive"></i>' : ""}</button>` : ""}${!S.admin && installable() ? `<button class="instbtn" data-act="appinstall" aria-label="앱으로 설치" title="홈 화면에 앱으로 설치">📲<b>앱 설치</b></button>` : ""}${!S.admin && capSid() ? `<button class="capico" data-act="gocap" data-id="${capSid()}" aria-label="팀 드래프트 입장" title="팀 드래프트 입장">${CAPC}<b>드래프트</b></button>` : ""}${S.admin ? `<span class="np-ver" aria-label="앱 버전">v${APP_VERSION}</span><span class="hd-op" title="운영모드"><small>운영</small>${egToggle("opmode", true, "운영모드 끄기")}</span>${S.auth ? bellBtn() : ""}` : S.auth ? (() => {
    (S.inbox || []).filter((x) => !x.read).length;
    return `<span class="np-ver" aria-label="앱 버전">v${APP_VERSION}</span>${canOp() ? `<span class="hd-op" title="운영모드"><small>운영</small>${egToggle("opmode", false, "운영모드 켜기")}</span>` : ""}${bellBtn()}`;
  })() : canOp() ? `<button class="opbtn" data-act="opmode">운영모드</button>` : ""}</div>${capStrip()}${mmReqGlobal()}</header>`;
}
function bellBtn() {
  const n = (S.inbox || []).filter((x) => !x.read).length;
  return `<button class="gl e-bell" data-act="inbox" aria-label="받은 알림${n ? " " + n + "개 안 읽음" : ""}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>${n ? `<i>${n > 9 ? "9+" : n}</i>` : ""}</button>`;
}
function tabs() {
  const t2 = S.admin ? [["todo", "할 일"], ["manage", "일정"], ["run", "경기"], ["notice", "운영"], ["members", "회원"], ["settings", "설정"]] : [["mhome", "경기"], ...isDesk() || !mmOpenNow() ? [] : [["mm", "경기모드"]], ["results", "기록"], ["settings", "MY"]];
  return `<div class="tabs"><nav style="grid-template-columns:repeat(${t2.length},1fr)">${t2.map(([k, n]) => k === "mm" ? `<button class="mmtab ${S.tab === "mm" ? "on" : ""}" data-act="mmtoggle" ${S.tab === "mm" ? 'aria-current="page"' : ""}><span class="mmball">${XICO.mm}</span><span>${S.tab === "mm" ? "일반모드" : n}</span>${liveAny() ? '<i class="mmlive"></i>' : ""}</button>` : `<button data-act="tab" data-v="${k}" ${S.tab === k || false || !S.admin && k === "mhome" && ["sched", "draft"].includes(S.tab) ? 'aria-current="page"' : ""}>${XICO[S.admin && k === "settings" ? "gear" : TAB_ICO[k]] || ""}<span>${n}</span></button>`).join("")}</nav></div>`;
}
const TAB_ICO = { todo: "check", mhome: "home", sched: "cal", results: "chart", settings: "user", draft: "run", manage: "cal", run: "run", notice: "mega", members: "users" };
function liveAny() {
  return Object.values(S.matches).some((m) => m.status === "live" && m.timer?.running);
}
function sessionPicker() {
  const ids = Object.keys(S.sessions).sort().reverse();
  if (ids.length < 2) return "";
  return `<label class="sr" for="sidpick">경기일 선택</label><select id="sidpick" class="inp" style="margin-top:12px" data-in="sidpick">${ids.map((id) => `<option value="${id}" ${id === S.sid ? "selected" : ""}>${fmtDate(id)} ${esc(S.sessions[id].time || "")}</option>`).join("")}</select>`;
}
function withSession(fn) {
  const s = cur();
  if (!s) return `<p class="empty">아직 경기일이 없음. 운영진이 만들면 여기에 보임.</p>`;
  return sessionPicker() + fn(s);
}
function vMemberNotice(s) {
  if (stageIdx(s.stage) >= stageIdx("notice")) return vNotice(s);
  if (!canDraftView(s) && (s.draftStatus === "live" || s.draftStatus === "done" || s.room?.open)) return draftSteps(s);
  if (s.draftStatus === "live") return `<div class="notice"><span class="dot"></span> 지금 드래프트가 진행 중. 실시간으로 볼 수 있음.</div>` + vDraft(s);
  if (s.draftStatus === "done") return `<div class="notice">드래프트가 끝나고 팀 밸런스를 조정하는 중. 곧 공지가 올라옴.</div>` + vTrade(s);
  const ids = s.applicants || [];
  const caps = KEYS.filter((k) => s.captains?.[k]);
  return `<h2>${fmtDate(s.date)} 경기</h2><div class="panel list2"><div><span>시간</span><b>${esc(s.time || "-")}</b></div><div><span>장소</span><b>${esc(venueTxt(s) || "-")}</b></div><div><span>진행 단계</span><b>${STAGES[stageIdx(s.stage)][1]}</b></div></div>
  ${caps.length && canDraftView(s) ? `<h2>주장</h2><div class="panel list2">${caps.map((k) => `<div><span>${tag(team(s, k))}</span><b>${CAPC} ${esc(pname(s.captains[k]))}</b></div>`).join("")}</div>` : ""}
  <h2>신청자<small>${ids.length}명</small></h2><div class="panel"><div class="chips">${byName(ids).map((id) => `<span class="chip ${id === myPid() ? "sel" : ""}">${esc(pname(id))}</span>`).join("") || '<span class="muted">아직 신청자가 없음.</span>'}</div></div>
  ${ibm(`드래프트가 시작되면 이 화면에서 실시간으로 볼 수 있음.`)}` + chatPanel();
}
function vApply(s) {
  const ad = S.admin;
  const ids = s.applicants || [];
  const cc0 = appCounts(s);
  const cap0 = s.capacity || 0;
  const st0 = sStatus(s);
  const C0 = 2 * Math.PI * 50;
  const fill0 = cap0 ? Math.min(1, cc0.sel / cap0) : 0;
  const tgt = st0.k === "soon" ? s.applyOpen : st0.k === "open" ? s.applyClose : null;
  const tms = tgt ? new Date(tgt).getTime() : 0;
  const span0 = s.applyOpen && s.applyClose ? Math.max(1, new Date(s.applyClose) - new Date(s.applyOpen)) : 0;
  const prog0 = span0 && st0.k === "open" ? Math.min(1, Math.max(0, (nowS() - new Date(s.applyOpen)) / span0)) : st0.k === "soon" ? 0 : 1;
  let h = `<div class="apkpi"><div class="panel ak-g"><svg viewBox="0 0 120 120" role="img" aria-label="정원 ${cap0 || "-"}명 중 ${cc0.sel}명 신청"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="14"/>${fill0 ? `<circle cx="60" cy="60" r="50" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C0 * fill0).toFixed(1)} ${C0.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ""}<text x="60" y="70" text-anchor="middle">${cc0.sel}</text></svg><div><small>신청 / 정원</small><b>${cc0.sel}<em> / ${cap0 || "-"}</em></b><span>${cap0 ? `<i class="g">남은 자리 ${Math.max(0, cap0 - cc0.sel)}</i>` : ""}<i>대기 ${cc0.wait}</i></span></div></div>
    <div class="panel ak-t"><small>${st0.k === "soon" ? "신청 오픈까지" : st0.k === "open" ? "마감까지" : "신청"}</small><b>${tms ? `<span data-cd="${tms}">${cdTxt(tms - nowS())}</span>` : "마감됨"}</b><div class="ak-bar"><i style="width:${Math.round(prog0 * 100)}%"></i></div><div class="ak-se"><span>오픈 ${s.applyOpen ? fmtDT(s.applyOpen) : "-"}</span><span>마감 ${s.applyClose ? fmtDT(s.applyClose) : "-"}</span></div></div>
    <div class="panel ak-i"><div><small>순위 규칙</small><b>${isBase(s) ? "The Base 0~4순위" : "선착순"}</b></div><div><small>구장 예약자</small><b>${xns(s.date, "p0", s.p0)}${ad ? ` <button class="btn sm apedit" data-act="staffedit" data-id="${s.date}" data-v="p0" title="구장 예약자 변경">변경</button>` : ""}</b></div></div></div>`;
  const ast = sStatus(s);
  const cc = appCounts(s);
  h += `<h2 class="aph">신청자<small>신청 ${cc.sel + cc.wait}${s.capacity ? " / " + s.capacity : ""}명${cc.wait ? `, 대기 ${cc.wait}명` : ""}</small><span class="st st-${ast.k}">${ast.label}</span></h2>`;
  const tb0 = vApplyTable(s);
  const ni = tb0.indexOf('<div class="apnotes">');
  const tbl = ni < 0 ? tb0 : tb0.slice(0, ni), notes = ni < 0 ? "" : tb0.slice(ni);
  h += tbl;
  if (ad && s.stage === "apply") {
    cc.sel >= 3;
    h += `<div class="apbar"><div class="apadd"><input class="inp" type="text" placeholder="한 명씩 추가 (게스트는 이름(게))" data-in="addone" id="addone"><button class="btn" data-act="addone">추가</button></div></div>`;
  }
  if (ad && S.rejNames?.length && ["apply", "captain"].includes(s.stage)) h += `<div class="panel pad rejbox"><span>명단에 없는 이름: <b>${S.rejNames.map(esc).join(", ")}</b></span><div class="row"><button class="btn sm primary" data-act="rejguest">게스트로 추가</button><button class="btn sm" data-act="rejclose">닫기</button></div></div>`;
  if (ad && ast.k === "open" && s.stage !== "apply") h += `<div class="row" style="margin-top:10px"><button class="btn" data-act="closenow">지금 신청 마감하기</button></div>`;
  {
    const nT2 = TK(s).length;
    if (s.stage !== "apply" && ids.length % nT2 && ids.length) h += `<p class="note">${ids.length}명은 ${nT2}팀으로 딱 나눠지지 않아서 ${TK(s).map((_, i) => Math.floor(ids.length / nT2) + (i < ids.length % nT2 ? 1 : 0)).join("·")}명으로 나뉨.</p>`;
  }
  h += notes;
  if (ad && s.stage !== "apply") h += resetBar(s);
  return h;
}
function courtSec(s) {
  const ad = S.admin;
  const ap = new Set(s.applicants || []);
  const pool2 = Object.keys(S.players).filter((p) => !isGone(S.players[p])).sort((a, b) => ap.has(b) - ap.has(a) || pname(a).localeCompare(pname(b), "ko"));
  const opt = (cur2) => `<option value="">선택</option>` + pool2.map((p) => `<option value="${p}" ${p === cur2 ? "selected" : ""}>${esc(pname(p))}${ap.has(p) ? "" : " (미신청)"}</option>`).join("");
  const row = (c) => {
    const op = (s.ops || [])[c - 1] || "", rs = (s.p0 || [])[c - 1] || "";
    return `<div class="ct-row"><b class="ct-n">${c}구장</b><label class="ct-v"><small>구장</small><input class="inp" data-in="ctvenue" data-c="${c}" value="${esc(c === 1 ? s.venue || "" : s.venue2 || "")}" placeholder="${c === 2 ? "예: The Base 8구장" : ""}" ${ad ? "" : "disabled"}></label><label><small>경기 운영자</small><select class="inp ${op ? "" : "need"}" data-in="ctset" data-c="${c}" data-f="ops" ${ad ? "" : "disabled"}>${opt(op)}</select></label><label><small>구장 예약자</small><select class="inp ${rs ? "" : "need"}" data-in="ctset" data-c="${c}" data-f="p0" ${ad ? "" : "disabled"}>${opt(rs)}</select></label></div>`;
  };
  return `<section class="hp-sec hp-courts"><div class="hp-hd"><b>🏟 구장 2면 운영${ib(`4팀은 두 구장에서 동시에 경기함. 구장마다 경기 운영자(정산 0원)와 구장 예약자(사례금)를 1명씩 정함`)}</b></div>${row(1)}${row(2)}</section>`;
}
function vCaptain(s, only) {
  const ad = S.admin && (s.draftStatus || "ready") === "ready" && !s.ladder;
  const sid = s.date;
  const closed = applyClosed(s);
  const C = {};
  const card = (n, cls, title, tip, ok, stTxt, body, sum) => {
    C[n] = { cls, title, tip, ok, stTxt, body, sum };
    return "";
  };
  const hd = (n, c, tip) => `<header><span class="hc-n">${n}</span><b>${c.title}</b>${tip ? ib(c.tip) : ""}<span class="hc-st ${c.ok ? "ok" : ""}">${c.ok ? "✓ " : ""}${c.stTxt}</span></header>`;
  const full = (n) => {
    const c = C[n];
    return c ? `<section class="hc hc-full ${c.cls}">${hd(n, c, c.tip)}<div class="hc-b">${c.body}</div></section>` : "";
  };
  const sumCard = (n) => {
    const c = C[n];
    return `<div class="hc hc-sum ${c.cls}" role="button" tabindex="0" data-act="hcopen" data-v="${n}" data-id="${sid}">${hd(n, c, "")}<div class="hc-b hs-b">${c.sum || ""}</div><em class="hs-go" aria-hidden="true">›</em></div>`;
  };
  const chips = (L) => `<div class="hs-chips">${L.join("")}</div>`;
  const nA = (s.applicants || []).length || appCounts(s).sel;
  const cur2 = nT(s);
  const rec = recTeams(nA);
  const split = (n) => Array.from({ length: n }, (_, i) => Math.floor(nA / n) + (i < nA % n ? 1 : 0)).join("·");
  const OPT = [[2, "2팀 맞대결", `${split(2)}명</small><small>경기 수 직접`], [3, "3팀 풀리그", `${split(3)}명</small><small>9경기`], [4, "4팀 풀리그", `${split(4)}명</small><small>구장 2면`]];
  const teamCard = card(
    1,
    "hc-nt",
    "팀 구성",
    `팀 수는 드래프트 방을 열기 전까지 바꿀 수 있음. 신청 ${nA}명 기준 ${rec}팀을 추천함.`,
    true,
    `${cur2}팀${cur2 !== rec ? ` · 추천 ${rec}팀` : ""}`,
    `<div class="nt-opts">${OPT.map(([v, tt, d]) => `<button class="nt-opt ${cur2 === v ? "on" : ""}" data-act="nteams" data-v="${v}" aria-pressed="${cur2 === v}" ${ad ? "" : "disabled"}><span class="ntc">${["#2F5BEA", "#E5483B", "#F2F4F7", "#F5C400"].slice(0, v).map((c) => `<i style="background:${c}"></i>`).join("")}</span><b>${tt}${v === rec ? "<i>추천</i>" : ""}</b><small>${d}</small></button>`).join("")}</div>`,
    `<b class="hs-big">${(OPT.find((o) => o[0] === cur2) || [0, cur2 + "팀"])[1]}</b><small class="hs-sub">${split(cur2)}명${cur2 === 3 ? " · 9경기" : cur2 === 4 ? " · 구장 2면" : ""}</small>`
  );
  const nOp = (s.ops || []).filter((p) => p && S.players[p]).length;
  const opsCard = nC(s) === 2 ? card(2, "hc-ops", "구장 2면 운영", "4팀은 두 구장에서 동시에 경기함. 구장마다 경기 운영자(정산 0원)와 구장 예약자(사례금)를 1명씩 정함", nOp >= 2, `운영자 ${Math.min(nOp, 2)}/2`, courtSec(s).replace(/<div class="hp-hd">.*?<\/div>/, ""), chips([1, 2].map((c) => `<span><i>${c}구장</i>${(s.ops || [])[c - 1] && S.players[(s.ops || [])[c - 1]] ? esc(pname(s.ops[c - 1])) + xb(sid, "ops", s.ops[c - 1]) : "미정"}</span>`))) : card(
    2,
    "hc-ops",
    "경기 운영자",
    "참가자 중에서 정함. 신청 마감 전에도 미리 지정할 수 있음. 운영비 정산에서 0원",
    nOp > 0,
    nOp ? `${nOp}명` : "미지정",
    `<div class="hc-row"><span class="hc-names ${nOp ? "" : "muted"}">${xns(sid, "ops", s.ops, "아직 지정하지 않음")}</span>${S.admin ? `<button class="btn sm" data-act="staffedit" data-id="${sid}" data-v="ops">${nOp ? "변경" : "지정"}</button>` : ""}</div>`,
    `<b class="hs-big ${nOp ? "" : "muted"}">${xns(sid, "ops", s.ops, "미지정")}</b>`
  );
  const nCap = TK(s).filter((k) => s.captains?.[k]).length;
  const capCard = card(
    3,
    "hc-cap",
    "주장",
    "카드를 눌러 팀마다 주장을 정함. 주장은 드래프트에서 팀 색과 선수를 고름",
    nCap === nT(s),
    `${nCap}/${nT(s)}`,
    `<div class="capgrid${" n" + nT(s)}">${TK(s).map((k) => {
      const c = s.captains?.[k];
      return `<div class="capwrap"><button class="capcard ${c ? "on" : ""}" data-act="capslot" data-k="${k}" ${ad ? "" : "disabled"}><span class="cc-tag" style="background:${NEUTRAL[k]};color:${inkOn(NEUTRAL[k])}">${k}팀</span><b class="cc-name">${c ? esc(pname(c)) : "＋ 주장 선택"}</b></button>${ad && c ? xb(sid, "cap:" + k, c) : ""}</div>`;
    }).join("")}</div>${S.admin ? capStatBox(s) : ""}`,
    chips(TK(s).map((k) => `<span><i>${k}팀</i>${s.captains?.[k] ? esc(pname(s.captains[k])) + (ad ? xb(sid, "cap:" + k, s.captains[k]) : "") : "미정"}</span>`)) + (S.admin ? (({ L, no }) => L.length ? `<small class="hs-sub">신청자 현황 · 주장 경험 ${L.length - no}명, 없음 ${no}명</small>` : "")(capStat(s)) : "")
  );
  let h = teamCard + opsCard + capCard;
  if (S.admin) {
    const pa = parkApps(s), win = s.parkWin || [];
    const pN = parkN(s);
    const need = Math.min(pa.length, pN);
    const pStep = `<div class="hc-row"><span class="hc-lab">자리</span><div class="stepper sm"><button class="btn sm" data-act="parkn" data-d="-1" data-id="${sid}" ${pN <= 0 ? "disabled" : ""} aria-label="줄이기">−</button><b>${pN ? pN + "대" : "없음"}</b><button class="btn sm" data-act="parkn" data-d="1" data-id="${sid}" aria-label="늘리기">＋</button></div></div>`;
    h += card(
      4,
      "hc-park",
      "주차",
      pN ? `신청자 중 ${pN}명을 사다리로 뽑음. 신청자가 자리보다 많으면 지난 경기 당첨자는 빠짐. 0으로 줄이면 이번 경기는 주차 신청을 받지 않음.` : "이번 경기는 주차 자리가 없음. 회원 화면에서 주차 신청이 숨겨짐.",
      !pN || !pa.length || win.length >= need,
      !pN ? "주차 없음" : pa.length ? `${win.length}/${need} · 신청 ${pa.length}` : "신청 없음",
      pStep + `<div class="hp-list">${win.length ? win.map((id) => {
        const a = (s.park || {})[id] || {};
        return `<span class="hp-pill win"><b>${esc(pname(id))}</b>${a.car ? `<small>${esc(a.car)}</small>` : ""}${xb(sid, "parkWin", id)}</span>`;
      }).join("") : `<span class="hp-empty">${!pN ? "이번 경기는 주차 없음" : pa.length ? closed ? "사다리를 타서 정함" : "신청이 마감되면 사다리를 탐" : "주차 신청자가 없음"}</span>`}</div>
      <div class="hc-acts">${closed && pa.length ? `<button class="btn sm hc-go" data-act="parkdraw" data-id="${sid}">${win.length ? "사다리 다시 타기" : "사다리 타기"}</button>` : ""}${s.parkLadder ? `<button class="btn sm" data-act="parkview" data-id="${sid}">결과 · 이미지</button>` : ""}<button class="btn sm" data-act="parkedit" data-id="${sid}">명단 · 직접 지정</button></div>`,
      (win.length ? chips(win.map((id) => `<span>${esc(pname(id))}${xb(sid, "parkWin", id)}</span>`)) : `<span class="hs-none">${!pN ? "이번 경기는 주차 없음" : pa.length ? closed ? "사다리를 타서 정함" : "신청 마감 후 사다리" : "주차 신청자 없음"}</span>`) + `<small class="hs-sub">자리 ${pN ? pN + "대" : "없음"}${pa.length ? ` · 신청 ${pa.length}명` : ""}</small>`
    );
    const d = s.duty || {};
    const ps0 = participants(s);
    const spin = S.dspin && S.dspin.sid === sid ? S.dspin : null;
    const duty = (n0, kind, nm) => {
      const sel = d[kind] || [], other = kind === "drink" ? d.ball || [] : d.drink || [];
      const n = dutyN(s, kind);
      const req = dutyReqs(s, kind).filter((id) => ps0.includes(id) && !other.includes(id));
      const sp0 = spin && spin.kind === kind;
      const show = sp0 ? spin.show || dutyPool(s, kind) : [.../* @__PURE__ */ new Set([...sel, ...req])];
      return card(
        n0,
        "hc-duty",
        nm,
        `${req.length === n ? `신청자 ${n}명을 그대로 확정함.` : req.length > n ? `신청자 ${req.length}명 중 ${n}명을 추첨함.` : req.length ? `신청자 ${req.length}명은 자동 포함, 부족한 ${n - req.length}명은 추첨함.` : `참가자 중에서 ${n}명을 추첨함.`}${kind === "drink" ? " 공당은 제외됨." : ""}`,
        sel.length >= n,
        sel.length ? `${sel.length}/${n}` : `미정 · 신청 ${req.length}`,
        `${kind === "drink" ? drinkEditor(s, sid) : ""}${kind === "drink" && drinkItems(s).length ? `<div class="hc-row"><span class="hc-lab">인원</span><b class="di-n">${n}명 <small>구입 목록 수만큼</small></b></div>` : `<div class="hc-row"><span class="hc-lab">인원</span><div class="stepper sm"><button class="btn sm" data-act="dutyn" data-kind="${kind}" data-d="-1" data-id="${sid}" ${n <= 1 ? "disabled" : ""} aria-label="줄이기">−</button><b>${n}명</b><button class="btn sm" data-act="dutyn" data-kind="${kind}" data-d="1" data-id="${sid}" aria-label="늘리기">＋</button></div></div>`}
        <div class="hp-list">${show.length ? show.map((id) => sp0 ? `<span class="hp-pill ${spin.hl.includes(id) ? "win" : ""} ${(spin.fixed || []).includes(id) ? "fixed" : spin.hl.includes(id) ? "spin" : ""}"><b>${esc(pname(id))}</b>${req.includes(id) ? "<small>신청</small>" : ""}</span>` : closed && sel.includes(id) ? `<span class="hp-pill win">✓ <b>${esc(pname(id))}</b>${kind === "drink" && drinkTaskOf(s, id) ? `<small class="di-task">${esc(drinkTaskOf(s, id))}</small>` : req.includes(id) ? "<small>신청</small>" : ""}${xb(sid, kind, id)}</span>` : closed ? `<button class="hp-pill tog ${sel.includes(id) ? "win" : ""}" data-act="dutytog" data-kind="${kind}" data-id="${id}" data-sid="${sid}">${sel.includes(id) ? "✓ " : ""}<b>${esc(pname(id))}</b>${kind === "drink" && sel.includes(id) && drinkTaskOf(s, id) ? `<small class="di-task">${esc(drinkTaskOf(s, id))}</small>` : req.includes(id) ? "<small>신청</small>" : ""}</button>` : `<span class="hp-pill"><b>${esc(pname(id))}</b><small>신청</small></span>`).join("") : '<span class="hp-empty">아직 신청자가 없음</span>'}</div>
        <div class="hc-acts"><button class="btn sm hc-go" data-act="dutydraw" data-kind="${kind}" data-id="${sid}" ${closed && !spin && dutyPool(s, kind).length ? "" : "disabled"}>${sel.length ? "다시 뽑기" : `${n}명 뽑기`}</button><button class="btn sm" data-act="dutyedit" data-id="${sid}">직접 고르기</button>${isSuper() ? `<button class="btn sm" data-act="dutylogopen" data-id="${sid}">🔒 처리 기록</button>` : ""}${kind === "drink" && sel.length && drinkItems(s).length ? `<button class="btn sm" data-act="drinkshuffle" data-id="${sid}">🎲 물품 다시 배정</button>` : ""}</div>`,
        sel.length ? chips(sel.filter((id) => S.players[id]).map((id) => `<span>${esc(pname(id))}${kind === "drink" && drinkTaskOf(s, id) ? `<small>${esc(drinkTaskOf(s, id))}</small>` : ""}${xb(sid, kind, id)}</span>`)) : `<span class="hs-none">아직 정하지 않음${req.length ? ` · 신청 ${req.length}명` : ""}</span>`
      );
    };
    h += duty(5, "ball", "공당") + duty(6, "drink", "물당");
  }
  if (only) return full(only);
  h = `<div class="hgrid hsum">${Object.keys(C).map(sumCard).join("")}</div>`;
  if (S.admin) {
    h += resetBar(s);
  }
  return h;
}
const LADDER_MS = 4200;
const CARD_REVEAL_MS = 2600;
function orderDecided(s) {
  return !!(s.ladder || s.cardgame?.doneAt);
}
function roomPhase(s) {
  if (s.draftStatus === "done") return "done";
  if (!s.room?.open && s.draftStatus !== "live") return "closed";
  if (!allPicked(s)) return s.room?.colorOpen ? "color" : "lobby";
  if (s.cardgame && !s.cardgame.doneAt) return "cards";
  if (s.cardgame?.doneAt && nowS() < s.cardgame.doneAt + CARD_REVEAL_MS) return "cardsrev";
  if (!orderDecided(s)) return "order";
  if (s.ladder && nowS() < s.ladder.at + LADDER_MS) return "ladder";
  return s.draftStatus === "live" ? "draft" : "order";
}
function joinedCount(s) {
  return TK(s).filter((k) => s.room?.[k]?.in).length;
}
function makeLadder(n = 3) {
  const rows = 9;
  const rungs = [];
  for (let r = 0; r < rows; r++) {
    const x = Math.random();
    const c = Math.floor(x * n);
    if (c < n - 1 && x < 0.82) rungs.push({ r, c });
  }
  if (rungs.length < n + 1) return makeLadder(n);
  return { rows, rungs, at: nowS(), n };
}
function rungList(L) {
  return (L.rungs || []).map((g) => Array.isArray(g) ? { r: g[0], c: g[1] } : g);
}
function ladderPaths(L) {
  let RG;
  const X = { 2: [100, 240], 3: [60, 170, 280], 4: [42, 128, 214, 300] }[L.n || 3], top = 34, bot = 206;
  const ry = (r) => top + (bot - top) * (r + 1) / (L.rows + 1);
  const res = [];
  for (let c0 = 0; c0 < X.length; c0++) {
    let c = c0;
    const pts = [[X[c], top]];
    for (let r = 0; r < L.rows; r++) {
      const y = ry(r);
      const g0 = (RG ?? (RG = rungList(L))).find((x) => x.r === r && (x.c === c || x.c === c - 1));
      const g = g0 && [g0.r, g0.c];
      if (g) {
        pts.push([X[c], y]);
        c = g[1] === c ? c + 1 : c - 1;
        pts.push([X[c], y]);
      }
    }
    pts.push([X[c], bot]);
    res.push({ from: c0, to: c, pts });
  }
  return { X, top, bot, ry, res };
}
function ladderOrder(L) {
  const { res } = ladderPaths(L);
  const o = [];
  res.forEach((p) => o[p.to] = KEYS[p.from]);
  return o;
}
function ladderSVG(s) {
  const L = s.ladder;
  const P = ladderPaths(L);
  const el = nowS() - L.at;
  const done = el >= LADDER_MS;
  const len = (pts) => pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
  let g = `<svg viewBox="0 0 340 250" class="ladder" role="img" aria-label="사다리 타기">`;
  P.X.forEach((x, i) => {
    const t2 = team(s, KEYS[i]);
    g += `<line x1="${x}" y1="${P.top}" x2="${x}" y2="${P.bot}" class="lg"/><rect x="${x - 36}" y="4" width="72" height="22" rx="6" fill="${t2.color}" stroke="rgba(255,255,255,.8)"/><text x="${x}" y="20" class="lt" style="fill:${inkOn(t2.color)}">${esc(t2.name)}</text><text x="${x}" y="${P.bot + 30}" class="lb">${i + 1}번</text>`;
  });
  rungList(L).forEach(({ r, c }) => {
    g += `<line x1="${P.X[c]}" y1="${P.ry(r)}" x2="${P.X[c + 1]}" y2="${P.ry(r)}" class="lg"/>`;
  });
  P.res.forEach((p) => {
    const l = len(p.pts);
    const off = done ? 0 : Math.max(0, l * (1 - el / LADDER_MS));
    const tc = team(s, KEYS[p.from]).color;
    const anim = `stroke-dasharray:${l};stroke-dashoffset:${off};${done ? "" : `animation:ladder ${Math.max(0, LADDER_MS - el)}ms linear forwards`}`;
    const pts = p.pts.map((q) => q.join(",")).join(" ");
    g += `<polyline points="${pts}" class="lp under" style="${anim}"/><polyline points="${pts}" class="lp" style="stroke:${tc};${anim}"/>`;
  });
  return g + "</svg>";
}
function seatHTML(s, k, ph) {
  const cap = s.captains?.[k];
  const t2 = team(s, k);
  const o = (s.order || []).indexOf(k);
  const inRoom = !!s.room?.[k]?.in;
  const turn = ph === "draft" && !allIn(s) && (s.picks || []).length < draftTotal(s) && pickTeamAt(s, (s.picks || []).length) === k;
  const cturn = ph === "color" && !t2.picked && inRoom;
  const me = myTeam(s) === k;
  const ps = pickOrder(s, k);
  return `<div class="seat ${t2.picked ? "picked" : ""} ${turn || cturn ? "onturn" : ""} ${turn ? "balltgt" : ""} ${me ? "me" : ""} ${inkOn(t2.color) === "#131C2B" ? "light" : ""}" data-k="${k}" style="--tc:${t2.color};--ti:${inkOn(t2.color)}">
    ${bubbleFor((m) => m.team === k)}
    <div class="sv2 shd">${t2.picked ? `<img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true">` : ""}<div class="snm">${orderDecided(s) && o >= 0 && ph !== "ladder" && ph !== "cards" ? `<em class="ord2">${o + 1}</em>` : ""}<b>${esc(pname(cap) || "미정")}</b><i class="dot ${inRoom ? "on" : ""}" title="${inRoom ? "입장" : "대기"}"></i>${me ? '<span class="meb">나</span>' : ""}</div>
      <div class="sinfo">${s.draftStatus === "done" && t2.picked && (S.admin || me) ? `<button class="tok tok-c" data-act="colorpick" data-k="${k}" title="팀 색 바꾸기">${esc(t2.name)} ▾</button>` : `<span class="tok">${esc(t2.name)}</span>`}<b class="cnt2">${cap ? ps.length + 1 : 0}<small>명</small></b></div></div>
    ${(() => {
    const mine = me || S.admin;
    const adm = S.admin;
    const pend = s.pending && s.pending.t === k ? s.pending.p : null;
    const last = (s.picks || []).slice(-1)[0];
    const seen2 = S.seenStk ?? (S.seenStk = /* @__PURE__ */ new Set());
    const items = ps.map((id) => {
      const key = s.date + ":" + id;
      const nw = !seen2.has(key);
      seen2.add(key);
      const can = adm && last && last.p === id && last.t === k;
      return can ? `<button class="jf mini vest ${nw ? "new" : ""} ${can ? "undo" : ""}" data-act="unpick" data-id="${id}" data-pid="${id}" title="${can ? "눌러서 선택 취소" : ""}">${figHTML(pname(id) + (can ? " ✕" : ""))}</button>` : `<div class="jf mini vest ${nw ? "new" : ""}" data-pid="${id}">${figHTML(pname(id))}</div>`;
    });
    if (pend) items.push(mine ? `<button class="jf mini vest pendstk" data-act="unpick" data-id="${pend}" data-pid="${pend}">${figHTML(pname(pend) + " ✕")}</button>` : `<div class="jf mini vest pendstk" data-pid="${pend}">${figHTML(pname(pend))}</div>`);
    return items.length ? `<div class="stk pfs-row">${items.join("")}</div>` : "";
  })()}
    ${me && !inRoom && ph !== "done" ? `<button class="btn sm primary cta" data-act="joinroom" data-k="${k}">입장하기</button>` : ""}</div>`;
}
const BUBBLE_MS = 9e3;
function bubbleFor(pred) {
  const now = nowS();
  for (let i = S.chat.length - 1; i >= 0; i--) {
    const m = S.chat[i];
    if (now - (m.at || 0) > BUBBLE_MS) break;
    if (m.uid !== "sys" && pred(m)) {
      const bk = m.id || m.at + m.text;
      const nw = !(S.seenBub ?? (S.seenBub = /* @__PURE__ */ new Set())).has(bk);
      S.seenBub.add(bk);
      return `<div class="bubble ${nw ? "new" : ""}" role="status">${esc(m.text)}</div>`;
    }
  }
  return "";
}
function scheduleBubbles() {
  if (S.bubT) return;
  const now = nowS();
  const live = S.chat.filter((m) => m.uid !== "sys" && (m.team || m.admin) && now - (m.at || 0) < BUBBLE_MS);
  if (!live.length) return;
  const next = Math.min(...live.map((m) => m.at + BUBBLE_MS - now)) + 50;
  S.bubT = setTimeout(() => {
    S.bubT = null;
    render();
  }, Math.max(100, next));
}
function recolorBtns(s, my) {
  if (orderDecided(s) || s.cardgame) return "";
  if (S.admin) {
    const ks = KEYS.filter((k) => team(s, k).picked);
    return ks.length ? `<div class="admsel"><small>색 다시 고르기</small>${ks.map((k) => `<button class="btn sm" data-act="recolor" data-k="${k}">${esc(team(s, k).name)} 해제</button>`).join("")}</div>` : "";
  }
  return my && team(s, my).picked ? `<button class="btn sm" data-act="recolor" data-k="${my}">↺ 우리 팀 색 다시 고르기</button>` : "";
}
function feltHTML(s, ph) {
  const my = myTeam(s);
  if (ph === "closed") return `<div class="fx"><b>드래프트 방이 아직 열리지 않음</b><p>${S.admin ? "주장이 모두 정해졌으면 방을 열어 드래프트를 시작함." : "운영진이 방을 열면 입장할 수 있음."}</p>${S.admin ? `<button class="btn primary" data-act="openroom">▶ 드래프트 방 열기</button>` : ""}</div>`;
  if (ph === "lobby") {
    const n = joinedCount(s);
    return `<div class="fx"><div class="rnd">READY</div><div class="big">${n}<small>/${TK(s).length}</small></div><b>${n < TK(s).length ? "주장 입장을 기다리는 중" : `주장 ${TK(s).length}명이 모두 입장함`}</b><p>${S.admin ? "준비되면 색 선택을 시작하기." : "운영진이 색 선택을 시작하면 팀 색을 고를 수 있음."}</p>
      ${S.admin ? `<button class="btn primary" data-act="coloropen">색 선택 시작</button>` : ""}</div>`;
  }
  if (ph === "color") {
    const n = joinedCount(s);
    const can = S.admin ? !!S.adminTeam : my && s.room?.[my]?.in && !team(s, my).picked;
    return `<div class="fx"><div class="rnd">STEP 1 · 팀 색 선택</div><b>${my && !s.room?.[my]?.in ? "입장하기를 누르면 팀 색을 고를 수 있음" : my && team(s, my).picked ? "다른 주장들이 색을 고르는 중" : my ? "우리 팀 색을 고르기!" : "주장들이 팀 색을 고르는 중"}</b><p>주장 입장 ${n}/3, 먼저 고른 팀이 그 색을 가져감.</p>
      <div class="cswatch sm">${PALETTE.map((p) => {
      const by = KEYS.find((o) => s.teams?.[o]?.colorName === p.name);
      return `<button class="csw tgr" style="--tc:${p.color};--ti:${inkOn(p.color)}" data-act="pickcolor" data-c="${p.name}" ${by || !can ? "disabled" : ""}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><span>${p.name}</span>${by ? `<small>${by}팀</small>` : ""}</button>`;
    }).join("")}</div>
      ${S.admin ? `<div class="admsel"><small>대신 고르기</small>${TK(s).filter((k) => !team(s, k).picked).map((k) => `<button class="btn sm${S.adminTeam === k ? " primary" : ""}" data-act="adminteam" data-k="${k}">${k}팀</button>`).join("")}</div>` : ""}${recolorBtns(s, my)}</div>`;
  }
  if (ph === "order") {
    const n = joinedCount(s);
    const rc = recolorBtns(s, my);
    return `<div class="fx"><div class="rnd">STEP 2 · 순번 정하기</div><b>팀 색이 모두 정해짐!</b><p>${S.admin ? "순번 정하는 방법을 고르기." : "운영진이 순번 정하기를 시작하면 참여할 수 있음."}</p>${rc}
      ${S.admin ? `<div class="row" style="justify-content:center"><button class="btn primary" data-act="cardstart">🃏 카드 뽑기${n < TK(s).length ? ` (입장 ${n}/${TK(s).length})` : ""}</button><button class="btn" data-act="ladder">사다리 타기</button></div>` : ""}</div>`;
  }
  if (ph === "cards") {
    const g = s.cardgame;
    const drawn = TK(s).filter((k) => g.picks?.[k] != null).length;
    const my2 = S.admin ? S.adminTeam : my;
    const canDraw = my2 && g.picks?.[my2] == null && (S.admin || s.room?.[my2]?.in);
    return `<div class="fx"><div class="rnd">STEP 2 · 순번 카드 뽑기 ${drawn}/${TK(s).length}</div><b>${my && g.picks?.[my] != null ? `${g.deck[g.picks[my]]}번 카드! 다른 주장을 기다리는 중` : my ? "카드를 한 장 골라 뒤집기!" : "주장들이 카드를 뽑는 중"}</b>
      <div class="ocards">${(g.deck || [1, 2, 3]).map((_, i) => i).map((i) => {
      const by = TK(s).find((k) => g.picks?.[k] === i);
      if (by) {
        const t2 = team(s, by);
        const rk = s.date + ":oc" + i;
        const nw = !(S.seenStk ?? (S.seenStk = /* @__PURE__ */ new Set())).has(rk);
        S.seenStk.add(rk);
        return `<div class="ocard up ${nw ? "new" : ""}" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><em>${g.deck[i]}</em><small>${esc(t2.name)}</small></div>`;
      }
      return `<button class="ocard back" data-act="drawcard" data-i="${i}" ${canDraw ? "" : "disabled"} aria-label="${i + 1}번째 카드 뽑기"><span>WF</span></button>`;
    }).join("")}</div>
      ${S.admin ? `<div class="admsel"><small>대신 뽑기</small>${TK(s).filter((k) => g.picks?.[k] == null).map((k) => `<button class="btn sm${S.adminTeam === k ? " primary" : ""}" data-act="adminteam" data-k="${k}">${esc(team(s, k).name)}</button>`).join("")}</div>` : ""}</div>`;
  }
  if (ph === "cardsrev") {
    if (!S.revT) S.revT = setTimeout(() => {
      S.revT = null;
      render();
    }, Math.max(50, s.cardgame.doneAt + CARD_REVEAL_MS - Date.now() + 60));
    const g = s.cardgame;
    return `<div class="fx"><div class="rnd">STEP 2 · 순번 결정</div><div class="ocards">${(s.order || TK(s)).map((k) => {
      const t2 = team(s, k);
      return `<div class="ocard up big2" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><em>${g.deck[g.picks[k]]}</em><small>${esc(t2.name)}</small></div>`;
    }).join("")}</div><b>곧 팀원 선택을 시작함!</b></div>`;
  }
  if (ph === "ladder") {
    if (!S.ladderT) S.ladderT = setTimeout(() => {
      S.ladderT = null;
      render();
    }, Math.max(50, s.ladder.at + LADDER_MS - Date.now() + 60));
    return `<div class="fx"><div class="rnd">STEP 2 · 순번 정하기</div>${ladderSVG(s)}<p>순번을 정하는 중…</p></div>`;
  }
  if (ph === "draft" && allIn(s)) return `<div class="fx fx-allin"><div class="ai-ico">🏁</div><b>모든 선수 배치 완료!</b><div class="ai-sub">${S.admin ? "배치를 확인하고 확정하면 드래프트가 끝나요. 고칠 게 있으면 되돌리기를 누르기." : "운영진이 확정하면 드래프트가 끝나요. 잠시만 기다리기."}</div>${S.admin ? '<button class="btn primary cta done-btn" data-act="finishdraft">✅ 드래프트 확정</button>' : '<div class="ai-wait">운영진 확정 대기 중…</div>'}</div>`;
  if (ph === "draft") {
    const i = (s.picks || []).length, tot = draftTotal(s);
    const k = pickTeamAt(s, i);
    const pd = s.pending && s.pending.t === k ? s.pending.p : null;
    const from = Math.max(0, i - 3), to = Math.min(tot, from + 10);
    const flow = `<div class="flow2" aria-label="지명 순서 ${i + 1} / ${tot}">${from > 0 ? "<em>…</em>" : ""}${Array.from({ length: to - from }, (_, x) => {
      const j = from + x;
      const tt = team(s, pickTeamAt(s, j));
      return `<i class="${j < i ? "past" : j === i ? "cur" : ""}" style="--tc:${tt.color}" title="${j + 1}번째 · ${esc(tt.name)}">${j === i ? `<b>${j + 1}</b>` : ""}</i>`;
    }).join("")}${to < tot ? "<em>…</em>" : ""}<small>${i + 1}/${tot}</small></div>`;
    return `<div class="fx fx-draft">${flow}
      ${S.poolHTML || ""}
      ${my === k || S.admin ? `<div class="row" style="justify-content:center"><button class="btn primary cta done-btn" data-act="nextturn" ${pd ? "" : "disabled"}>${pd ? `${esc(pname(pd))} 선택 완료 ▶` : "선수를 고르기"}</button></div>` : ""}</div>`;
  }
  return `<div class="fx"><b>드래프트 완료! 🎉</b><p>팀원조정 단계에서 밸런스를 맞춤.</p></div>`;
}
function vDraft(s) {
  const ph = roomPhase(s);
  const my = myTeam(s);
  const turnK = ph === "draft" && pool(s).length ? pickTeamAt(s, (s.picks || []).length) : null;
  {
    const mine = !!my && turnK === my;
    if (mine && !S.wasMyTurn) {
      try {
        navigator.vibrate?.([120, 80, 120]);
      } catch {
      }
      toast("내 차례! 선수를 고르기.");
    }
    S.wasMyTurn = mine;
  }
  const canPick = ph === "draft" && (S.admin || my && my === turnK && s.room?.[my]?.in);
  if (S.admin && !isMaster() && s.room?.open && !s.room?.admin?.in && !S.adminJoin?.[S.sid]) {
    (S.adminJoin ?? (S.adminJoin = {}))[S.sid] = 1;
    w(() => S.store.update(sp(S.sid), { "room.admin": { in: true, name: S.me || "운영진", at: Date.now() } }));
  }
  let h = S.admin ? draftRestoreBar(s) : "";
  const pk = {};
  (s.picks || []).forEach((x, i) => pk[x.p] = { t: x.t, n: i + 1 });
  const caps = captainsOf(s);
  const inTeam = new Set(KEYS.flatMap((k) => teamPlayers(s, k)));
  const list = byName((s.applicants || []).filter((id) => !caps.includes(id) && !pk[id] && !inTeam.has(id)));
  S.poolHTML = ph === "draft" ? `<div class="pool"><div class="pool-hd">남은 선수 ${list.length}명 · ${canPick ? "눌러서 선택" : "내 차례에만 선택할 수 있음"}</div><div class="namegrid">${list.map((id) => {
    const pend = s.pending?.p === id;
    const pt = pend ? team(s, s.pending.t) : null;
    return `<button class="jf pfb ${pend ? "pend vest" : ""}" ${pt ? `style="--tc:${pt.color};--ti:${inkOn(pt.color)}"` : ""} data-act="pick" data-id="${id}" ${canPick ? "" : "disabled"}>${figHTML(pname(id))}</button>`;
  }).join("")}</div></div>` : "";
  const o = s.order && orderDecided(s) && ph !== "ladder" && ph !== "cards" ? s.order : TK(s);
  const [L, B, R2] = o;
  const n3 = nT(s) === 3;
  const hIn = presAdmins().length > 0, np = (s.picks || []).length;
  const hostH = `<div class="seat host hostbox ${hIn ? "" : "off"}">${bubbleFor((m) => m.admin)}<div class="hb-id"><span class="hb-av">운영</span><span class="hb-nm"><b>운영진${presAdmins().length > 1 ? ` ${presAdmins().length}명` : ""}</b>${(() => {
    const ns = presAdmins().filter((n) => n !== "운영진");
    const list2 = ns.length ? ns : [];
    return list2.length ? `<span class="hb-names">${list2.map((n) => `<i>${esc(n)}</i>`).join("")}</span>` : "";
  })()}</span><i class="dot ${hIn ? "on" : ""}" title="${hIn ? "진행 중" : "대기 중"}"></i></div>
    ${S.admin && ph !== "closed" ? `<div class="hb-act">${ph === "draft" && allIn(s) ? '<button class="hbtn ok" data-act="finishdraft">✅ 확정</button>' : ""}${ph === "draft" && np ? '<button class="hbtn undo" data-act="undo">↶ 되돌리기</button>' : ""}${ph === "draft" && !np ? '<button class="hbtn" data-act="ordedit">✎ 순번 바꾸기</button>' : ""}<button class="hbtn more" data-act="roommenu" aria-label="진행 메뉴">⋯ 메뉴</button></div>` : `<span class="hb-st">${hIn ? "진행 중" : "대기 중"}</span>`}</div>`;
  const seatsRow = `<div class="seatrow sr-n${nT(s)}">${o.map((k) => `<div class="pos-x">${seatHTML(s, k, ph)}</div>`).join("")}</div>`;
  h += !n3 ? S.dm ? `<div class="board-table dmbt flat">${hostH}<div class="felt">${feltHTML(s, ph)}</div>${seatsRow}</div>` : `<h2>드래프트 테이블</h2><div class="board-table flat">${hostH}<div class="felt">${feltHTML(s, ph)}</div>${seatsRow}</div>` : S.dm ? `<div class="board-table dmbt">${hostH}<div class="felt">${feltHTML(s, ph)}</div><div class="seatrow"><div class="pos-l">${seatHTML(s, L, ph)}</div><div class="pos-b">${seatHTML(s, B, ph)}</div><div class="pos-r">${seatHTML(s, R2, ph)}</div></div></div>` : `<h2>드래프트 테이블</h2><div class="board-table">${hostH}
    <div class="pos-l">${seatHTML(s, L, ph)}</div><div class="felt">${feltHTML(s, ph)}</div><div class="pos-r">${seatHTML(s, R2, ph)}</div><div class="pos-b">${seatHTML(s, B, ph)}</div></div>`;
  if ((S.chatSeen ?? (S.chatSeen = {}))[S.sid] === void 0 && S.chatSid === S.sid && S.chat.length) S.chatSeen[S.sid] = S.chat.length;
  h += chatPanel(true);
  return h;
}
async function redoDraft() {
  const s = cur();
  if (!s) return;
  if (sessMatches(s.date).some((m) => m.status !== "pending")) {
    toast("이미 진행된 경기가 있어서 드래프트를 다시 할 수 없음.");
    return;
  }
  if (!confirm("드래프트를 다시 할까요?\n주장과 팀 색은 그대로 두고, 순번 정하기부터 팀원 선택까지 다시 함. 지금 팀 구성은 지워짐.")) return;
  const teams = Object.fromEntries(KEYS.map((k) => [k, { ...s.teams?.[k] || {}, players: [] }]));
  const ok = await w(() => S.store.update(sp(S.sid), {
    ...bakPatch(s),
    stage: "draft",
    draftStatus: "ready",
    picks: [],
    pending: null,
    ladder: null,
    cardgame: null,
    order: [...TK(s)],
    teams,
    room: { open: true, A: { in: false }, B: { in: false }, C: { in: false }, admin: { in: true, name: S.me || "운영진", at: Date.now() } }
  }));
  if (ok) {
    sysChat("드래프트를 다시 함. 주장님들 다시 입장하기! 순번부터 새로 정함.");
    toast("드래프트를 다시 시작함.");
    S.step = "draft";
    render();
    window.scrollTo(0, 0);
  }
}
const BAK_F = ["stage", "draftStatus", "picks", "pending", "ladder", "cardgame", "order", "teams", "room", "captains", "captainTokens"];
function hasDraft(s) {
  return !!s && ((s.picks || []).length > 0 || KEYS.some((k) => (s.teams?.[k]?.players || []).length > 1));
}
function bakPatch(s) {
  if (!hasDraft(s)) return {};
  const o = { at: Date.now(), by: S.me || "운영진" };
  BAK_F.forEach((f) => {
    o[f] = s[f] === void 0 ? null : s[f];
  });
  return { draftBak: o };
}
function chatBak(s) {
  if (!s || S.chatSid !== s.date || !S.chat?.length) return null;
  const col = {};
  let curP = [], curCol = null, last = null, done = false;
  const snap = () => {
    if (curP.length) last = { picks: curP, col: curCol, done };
  };
  S.chat.filter((m) => m.uid === "sys").forEach((m) => {
    const t2 = String(m.text || "");
    let r;
    if (r = t2.match(/^([A-D])팀\((.+?) 주장\)은 이제 (.+)!$/)) col[r[1]] = r[3];
    else if (r = t2.match(/^(\d+)순위 (.+?): (.+)$/)) {
      if (+r[1] === 1) {
        snap();
        curP = [];
        done = false;
        curCol = { ...col };
      }
      curP.push({ n: +r[1], tn: r[2], name: r[3], at: m.at || Date.now() });
    } else if (t2.startsWith("드래프트 완료")) done = true;
    else if (t2.startsWith("드래프트를 다시 함") || t2.startsWith("드래프트 대기 중")) {
      snap();
      curP = [];
      done = false;
    }
  });
  snap();
  if (!last) return null;
  const byCol = Object.fromEntries(Object.entries(last.col || {}).map(([k, c]) => [c, k]));
  const ids = /* @__PURE__ */ new Set([...s.applicants || [], ...Object.keys(S.players)]);
  const caps = captainsOf(s);
  const picks = [];
  for (const x of last.picks.sort((a, b) => a.n - b.n)) {
    const k = byCol[x.tn] || TK(s).find((t2) => team(s, t2).name === x.tn);
    const cand = [...ids].filter((id) => pname(id) === x.name && !caps.includes(id));
    const p = cand.find((id) => (s.applicants || []).includes(id)) || cand[0];
    if (!k || !p) return null;
    picks.push({ t: k, p, at: x.at });
  }
  const n = TK(s).length;
  if (picks.length < n) return null;
  const teams = Object.fromEntries(KEYS.map((k) => [k, { ...s.teams?.[k] || {}, ...last.col?.[k] ? { colorName: last.col[k] } : {}, players: last.done && TK(s).includes(k) ? [s.captains?.[k], ...picks.filter((x) => x.t === k).map((x) => x.p)].filter(Boolean) : [] }]));
  return { at: null, by: "채팅 기록", picks, order: picks.slice(0, n).map((x) => x.t), teams, pending: null, ladder: null, cardgame: null, draftStatus: last.done ? "done" : "live", stage: last.done ? "trade" : "draft", fromChat: true };
}
function restorable(s) {
  if (!S.admin || !s || hasDraft(s) || s.stage === "match" || sessMatches(s.date).some((m) => m.status !== "pending")) return null;
  return s.draftBak || chatBak(s);
}
function draftRestoreBar(s) {
  const b = restorable(s);
  if (!b) return "";
  const np = (b.picks || []).length || KEYS.reduce((a, k) => a + Math.max(0, (b.teams?.[k]?.players || []).length - 1), 0);
  const tm = b.at ? new Date(b.at).toTimeString().slice(0, 5) + " 초기화 전 결과" : "채팅에 남은 지명 기록";
  return `<div class="panel pad redobar"><div><b>↶ 지워진 드래프트 결과가 있음</b><p class="muted" style="margin:4px 0 0">${tm} · ${np}명 지명${b.draftStatus === "done" ? " · 확정까지 됨" : ""}. 누르면 그때 팀 구성으로 돌아감.</p></div><button class="btn primary" data-act="draftrestore">초기화 되돌리기</button></div>`;
}
async function draftRestore() {
  const s = cur();
  const b = restorable(s);
  if (!b) {
    toast("되돌릴 드래프트 결과가 없음.");
    return;
  }
  const sum = TK(s).map((k) => `${b.teams?.[k]?.colorName || team(s, k).name}: ${((b.teams?.[k]?.players || []).length ? b.teams[k].players : [s.captains?.[k], ...(b.picks || []).filter((x) => x.t === k).map((x) => x.p)]).map(pname).join(", ")}`).join("\n");
  if (!confirm("초기화 전 드래프트 결과로 되돌릴까요?\n\n" + sum + "\n\n지금 진행 중인 순번·색 선택은 이 결과로 바뀜.")) return;
  const patch = { draftBak: null };
  ["stage", "draftStatus", "picks", "pending", "ladder", "cardgame", "order", "teams", "captains", "captainTokens"].forEach((f) => {
    if (b[f] !== void 0 && !(b.fromChat && (f === "captains" || f === "captainTokens"))) patch[f] = b[f];
  });
  if (b.room !== void 0 && !b.fromChat) patch.room = b.room;
  if (await w(() => S.store.update(sp(s.date), patch), "드래프트 결과를 되돌림.")) {
    sysChat("운영진이 초기화 전 드래프트 결과로 되돌림.");
    S.step = patch.stage || S.step;
    S.sheet = null;
    render();
    window.scrollTo(0, 0);
  }
}
async function openRoom() {
  const s = cur();
  if (TK(s).some((k) => !s.captains?.[k])) {
    toast(`주장 ${TK(s).length}명을 먼저 정하기.`);
    return;
  }
  const tokens = { ...s.captainTokens || {} };
  TK(s).forEach((k) => {
    if (!tokens[k]) tokens[k] = rand();
  });
  const ok = await w(() => S.store.update(sp(S.sid), {
    ...bakPatch(s),
    stage: "draft",
    draftStatus: "ready",
    picks: [],
    pending: null,
    ladder: null,
    cardgame: null,
    order: [...TK(s)],
    captainTokens: tokens,
    room: { open: true, ...Object.fromEntries(KEYS.map((k) => [k, { in: !!s.room?.[k]?.in }])), admin: { in: true, name: S.me || "운영진", at: Date.now() } },
    teams: Object.fromEntries(KEYS.map((k) => [k, { players: [], colorName: null }]))
  }));
  if (ok) {
    sysChat("드래프트 대기 중… 주장님들 입장하기!");
    S.step = "draft";
    render();
  }
}
async function joinRoom(k) {
  const s = cur();
  if (myTeam(s) !== k) return;
  if (await w(() => S.store.update(sp(S.sid), { [`room.${k}`]: { in: true, at: Date.now() } }))) sysChat(`Ⓒ ${pname(s.captains[k])} 주장 입장`);
}
async function leaveRoom() {
  const s = cur();
  const k = myTeam(s);
  if (k && s.room?.[k]?.in) {
    await w(() => S.store.update(sp(S.sid), { [`room.${k}`]: { in: false, at: Date.now() } }));
    sysChat(`${pname(s.captains[k])} 주장이 나감`);
  }
  if (S.admin && s.room?.admin?.in) {
    await w(() => S.store.update(sp(S.sid), { "room.admin": { in: false, at: Date.now() } }));
    if (S.adminJoin) delete S.adminJoin[S.sid];
  }
  S.dIn = null;
  if (S.admin) {
    S.step = "captain";
  } else {
    S.tab = "mhome";
    S.sub = null;
  }
  render();
  window.scrollTo(0, 0);
}
async function startCards() {
  const s = cur();
  if (!allPicked(s)) {
    toast("팀 색을 먼저 모두 정하기.");
    return;
  }
  if (joinedCount(s) < TK(s).length && !confirm("아직 모든 주장이 입장하지 않음. 그래도 카드 뽑기를 시작할까요?")) return;
  const deck = TK(s).map((_, i) => i + 1);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (await w(() => S.store.update(sp(S.sid), { cardgame: { deck, picks: { A: null, B: null, C: null }, at: Date.now(), doneAt: null }, ladder: null, draftStatus: "ready", picks: [], pending: null })))
    sysChat("순번 카드 뽑기! 각 주장님이 카드를 한 장씩 고르기. 숫자가 작을수록 먼저 뽑음.");
}
async function drawCard(i) {
  const s = cur();
  const k = S.admin ? S.adminTeam : myTeam(s);
  if (!k) {
    toast(S.admin ? "먼저 어느 팀 대신 뽑을지 고르기." : "주장만 뽑을 수 있음.");
    return;
  }
  if (!S.admin && !s.room?.[k]?.in) {
    toast("먼저 입장하기.");
    return;
  }
  let got = null, order = null;
  const ok = await w(() => S.store.txn(sp(S.sid), (d) => {
    const g = d?.cardgame;
    if (!g || g.doneAt) return null;
    g.picks = g.picks || {};
    if (g.picks[k] != null || Object.values(g.picks).includes(i)) return null;
    g.picks[k] = i;
    got = g.deck[i];
    if (TK(d).every((t2) => g.picks[t2] != null)) {
      order = [...TK(d)].sort((a, b) => g.deck[g.picks[a]] - g.deck[g.picks[b]]);
      d.order = order;
      g.doneAt = nowS();
      d.draftStatus = "live";
      d.picks = [];
      d.pending = null;
    }
    d.cardgame = g;
    return d;
  }));
  if (!ok) {
    if (String(S.lastErr?.message || "aborted") === "aborted") toast("이미 뽑힌 카드. 다른 카드를 고르기.");
    return;
  }
  S.adminTeam = null;
  sysChat(`${team(s, k).name}(${pname(s.captains[k])}) ${got}번 카드!`);
  if (order) sysChat(`순번 결정: ${order.map((t2, n) => `${n + 1}번 ${team(s, t2).name}`).join(", ")}. 1순위부터 팀원을 고름!`);
}
async function resetOrder() {
  const s = cur();
  if ((s.picks || []).length) {
    toast("이미 지명이 시작돼서 순번을 다시 정할 수 없음.");
    return;
  }
  if (await w(() => S.store.update(sp(S.sid), { ladder: null, cardgame: null, draftStatus: "ready", order: [...TK(cur())], picks: [], pending: null }))) sysChat("순번을 다시 정함.");
}
const DRAFT_WATCH = () => [MASTER_PID, Object.keys(S.players).find((id) => nhash(S.players[id]?.name) === "1i6o2ep")].filter(Boolean);
async function draftStartPush(s) {
  try {
    if (!s?.date || s.draftPushAt) return;
    const pids = DRAFT_WATCH();
    if (!pids.length) return;
    await queuePush({ type: "notice", title: "Ⓒ 드래프트 시작", body: `${fmtDate(s.date)} 경기 드래프트가 시작됨. (${TK(s).map((k) => team(s, k).name).join(" · ")})`, target: "pids", pids, sid: s.date });
    await S.store.update(sp(s.date), { draftPushAt: Date.now() });
  } catch (e) {
    console.warn("draft push", e);
  }
}
async function draftPickPush(n, last, picks) {
  try {
    if (n % 2 && !last) return;
    const s = cur();
    const P = (picks || s.picks || []).slice(0, n).slice(n % 2 ? -1 : -2);
    if (!P.length) return;
    await queuePush({ type: "notice", title: `Ⓒ 드래프트 ${n}순위까지`, body: P.map((x, i) => `${n - P.length + i + 1}순위 ${team(s, x.t).name}: ${pname(x.p)}`).join("\n") + (last ? "\n모든 선수 배치 완료 · 운영진 확정 대기" : ""), target: "pids", pids: [MASTER_PID], sid: s.date });
  } catch (e) {
    console.warn("draft push", e);
  }
}
async function draftDonePush(s) {
  try {
    await queuePush({ type: "notice", title: "Ⓒ 드래프트 완료 · 팀 결과", body: `${fmtDate(s.date)} 경기
` + TK(s).map((k) => `${team(s, k).name}: ${pickOrder(s, k).length ? [pname(s.captains?.[k]) + "(C)", ...pickOrder(s, k).map(pname)].join(", ") : pname(s.captains?.[k])}`).join("\n"), target: "pids", pids: [MASTER_PID], sid: s.date });
  } catch (e) {
    console.warn("draft push", e);
  }
}
async function runLadder() {
  const s = cur();
  if (!allPicked(s)) {
    toast("팀 색을 먼저 모두 정하기.");
    return;
  }
  if (joinedCount(s) < TK(s).length && !confirm("아직 모든 주장이 입장하지 않음. 그래도 사다리를 탈까요?")) return;
  const L = makeLadder(TK(s).length);
  const order = ladderOrder(L);
  if (await w(() => S.store.update(sp(S.sid), { ladder: L, order, cardgame: null, draftStatus: "live", picks: [], pending: null }))) {
    draftStartPush(s);
    setTimeout(() => sysChat(`사다리 결과: ${order.map((k, i) => `${i + 1}번 ${team(s, k).name}(${pname(s.captains[k])})`).join(", ")}. 1순위부터 팀원을 고름!`), LADDER_MS);
  }
}
async function setPending(pid) {
  const s = cur();
  const k = pickTeamAt(s, (s.picks || []).length);
  if (!(S.admin || myTeam(s) === k && s.room?.[k]?.in)) {
    toast("내 차례에만 고를 수 있음.");
    return;
  }
  await w(() => S.store.txn(sp(S.sid), (d) => {
    if (!d || d.draftStatus !== "live") return null;
    if (pickTeamAt(d, (d.picks || []).length) !== k || !pool(d).includes(pid)) return null;
    d.pending = { t: k, p: pid, at: Date.now() };
    return d;
  }));
}
async function nextTurn() {
  const s = cur();
  if (!s.pending) return;
  let info = null, done = false;
  const ok = await w(() => S.store.txn(sp(S.sid), (d) => {
    if (!d || d.draftStatus !== "live" || !d.pending) return null;
    const k = pickTeamAt(d, (d.picks || []).length);
    if (d.pending.t !== k || !pool(d).includes(d.pending.p)) return null;
    info = { ...d.pending, n: (d.picks || []).length + 1 };
    d.picks = [...d.picks || [], { t: k, p: d.pending.p, at: Date.now() }];
    d.pending = null;
    info.picks = d.picks;
    if (!pool(d).length) done = true;
    return d;
  }));
  if (ok && info) {
    sysChat(`${info.n}순위 ${team(s, info.t).name}: ${pname(info.p)}`);
    if (done) sysChat("모든 선수 배치 완료! 운영진이 확정하면 드래프트가 끝나요.");
    draftPickPush(info.n, done, info.picks);
  }
}
function allIn(s) {
  return !!s && s.draftStatus === "live" && (s.picks || []).length > 0 && !pool(s).length && !s.pending;
}
async function finishDraft() {
  if (!needAdmin()) return;
  const s = cur();
  if (!allIn(s)) {
    toast("아직 배치되지 않은 선수가 있음.");
    return;
  }
  if (!confirm("이 팀 구성으로 드래프트를 확정할까요?\n확정하면 팀원조정 단계로 넘어감.")) return;
  const ok = await w(() => S.store.txn(sp(S.sid), (d) => {
    if (!d || d.draftStatus !== "live" || pool(d).length || d.pending) return null;
    d.draftStatus = "done";
    d.stage = "trade";
    d.teams = d.teams || {};
    TK(d).forEach((t2) => {
      d.teams[t2] = { ...d.teams[t2] || {}, players: [d.captains[t2], ...(d.picks || []).filter((x) => x.t === t2).map((x) => x.p)] };
    });
    return d;
  }));
  if (ok) {
    sysChat("드래프트 완료! 🎉");
    toast("드래프트를 확정함.");
    draftDonePush(s);
  }
}
function myUid() {
  return load("uid", null) || (() => {
    const u = Math.random().toString(36).slice(2, 10);
    save("uid", u);
    return u;
  })();
}
function chatMsgs() {
  const uid = myUid();
  return `<div class="msgs" aria-live="polite">${S.chat.length ? S.chat.map((m) => m.uid === "sys" ? `<div class="msg sys"><div class="b">${esc(m.text)}</div></div>` : `<div class="msg ${m.uid === uid ? "me" : ""}"><div class="n">${m.team ? CAPC + " " : m.admin ? "🛡️ " : ""}${esc(m.name)}${m.team ? ` (${esc(team(cur(), m.team).name)} 주장)` : m.admin && m.name !== "운영진" ? " (운영진)" : ""}<time>${new Date(m.at).toTimeString().slice(0, 5)}</time></div><div class="b">${esc(m.text)}</div></div>`).join("") : '<p class="empty">아직 메시지가 없음.</p>'}</div>`;
}
function chatLines() {
  const uid = myUid();
  const c = cur();
  const list = S.chat.slice(-60);
  if (!list.length) return '<p class="cl-empty">아직 메시지가 없음. 첫 메시지를 남겨 보기.</p>';
  return list.map((m) => {
    if (m.uid === "sys") return `<div class="cl sys">${esc(m.text)}</div>`;
    const t2 = m.team ? team(c, m.team) : null;
    const who2 = m.team ? `${esc(m.name)}` : m.admin ? `운영진${m.name && m.name !== "운영진" ? " " + esc(m.name) : ""}` : esc(m.name);
    return `<div class="cl ${m.uid === uid ? "me" : ""}"><b ${t2 ? `style="--tc:${t2.color};--ti:${inkOn(t2.color)}" class="tm"` : m.admin ? 'class="ad"' : ""}>${who2}</b><span>${esc(m.text)}</span><time>${new Date(m.at).toTimeString().slice(0, 5)}</time></div>`;
  }).join("");
}
function chatPanel(room, nolog) {
  const me = S.me;
  const mk = myTeam(cur());
  const ph = mk ? esc(pname(cur().captains[mk])) + " 주장으로" : S.admin ? "운영진에게" : me ? esc(me) + "(으)로" : "메시지 (처음엔 이름을 물어봄)";
  if (!S.admin && !mk && quietView()) return `<div class="chatdock${nolog ? " nolog" : ""}"><div class="cd-log msgs" aria-live="polite" aria-label="최근 채팅">${chatLines()}</div><div class="cd-bar"><button type="button" class="btn cd-ic" data-act="chatlog" aria-label="메시지 전체 내역">💬</button><span class="cd-ro">보기 전용</span></div></div><div class="chatdock-space"></div>`;
  return `<div class="chatdock${nolog ? " nolog" : ""}"><div class="cd-log msgs" aria-live="polite" aria-label="최근 채팅">${chatLines()}</div>
    <form data-form="chat" class="cd-bar"><button type="button" class="btn cd-ic" data-act="chatlog" aria-label="메시지 전체 내역">💬</button><label class="sr" for="chatin">메시지</label><input id="chatin" class="inp" type="text" placeholder="${ph}" maxlength="300" autocomplete="off" enterkeyhint="send"><button class="btn primary" type="submit">보내기</button>${room ? '<button type="button" class="btn cd-out" data-act="leaveroom">나가기</button>' : ""}</form></div><div class="chatdock-space"></div>`;
}
function vTrade(s) {
  const ad = S.admin && s.draftStatus === "done";
  const my = myTeam(s);
  let h = s.draftStatus !== "done" ? `<div class="notice">드래프트가 끝나면 팀 구성을 볼 수 있음.</div>` : "";
  h += `<div class="tradehd"><b>밸런스 조정</b>${ib(ad ? "선수 한 명을 누르고 다른 팀 선수를 누르면 맞바꿈. 팀 색 이름을 누르면 색을 바꿀 수 있음." : my ? "팀 색 이름을 누르면 우리 팀 색을 바꿀 수 있음. 운영진이 밸런스를 조정하는 중." : "운영진이 팀 밸런스를 조정하는 중.")}</div>`;
  h += `<div class="tradehost">${bubbleFor((m) => m.admin)}<span class="av on hostav">운영</span><b>운영진</b></div>`;
  const selK = S.sel ? TK(s).find((k) => teamPlayers(s, k).includes(S.sel)) : null;
  if (ad) h += `<p class="tswap-hint ${S.sel ? "on" : ""}">${S.sel ? `<b>${esc(pname(S.sel))}</b> 선택 · 바꿀 선수를 누르기` : "선수를 누르고, 다른 팀 선수를 누르면 서로 맞바꿈"}</p>`;
  h += `<div class="tcards${" n" + nT(s)}">${TK(s).map((k) => {
    const t2 = team(s, k);
    const ps = teamPlayers(s, k).slice(0, 1).concat(pickOrder(s, k));
    const canC = S.admin || my === k;
    return `<div class="tcard ${my === k ? "me" : ""}" style="--tc:${t2.color};--ti:${inkOn(t2.color)}">${bubbleFor((m) => m.team === k)}
      <button class="tchd" data-act="${canC ? "colorpick" : "noop"}" data-k="${k}" ${canC ? "" : 'tabindex="-1"'}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><span>${esc(t2.name)}</span>${canC ? "<i>색 변경 ▾</i>" : ""}<small>${ps.length}명</small></button>
      <ol class="tpl">${ps.map((id, j) => {
      if (j === 0) return `<li><span class="tp cap"><b>${esc(pname(id))}</b><em>C</em></span></li>`;
      const on = S.sel === id, tgt = ad && selK && selK !== k;
      return `<li>${ad ? `<button class="tp ${on ? "on" : ""} ${tgt ? "tgt" : ""} ${ad && selK === k && !on ? "dim" : ""}" data-act="selswap" data-id="${id}" aria-pressed="${on}"><b>${esc(pname(id))}</b></button>` : `<span class="tp"><b>${esc(pname(id))}</b></span>`}</li>`;
    }).join("")}</ol></div>`;
  }).join("")}</div>`;
  if (ad) h += `<div class="trd-btns"><button class="btn" data-act="substopen">🔁 불참 교체</button><button class="btn" data-act="goposter" data-id="${s.date}" ${allPicked(s) ? "" : "disabled"}>👥 팀 공지 이미지</button><button class="btn" data-act="teamnoti" ${allPicked(s) ? "" : "disabled"}>🔔 팀 발표 알림${s.teamNoticeAt ? " ✓" : ""}</button><button class="btn trd-redo" data-act="redodraft">↺ 드래프트 다시하기</button></div>${(s.subs || []).length ? `<p class="subs-log">교체 기록 · ${(s.subs || []).map((x) => `${esc(pname(x.out))} → <b>${esc(pname(x.in))}</b>`).join(" · ")}</p>` : ""}`;
  h += chatPanel(!!(my || S.admin), S.dm);
  if (S.admin) h += resetBar(s);
  return h;
}
function vNotice(s, inMenu) {
  const ad = S.admin;
  const img = S.poster[S.sid];
  const ready = allPicked(s);
  const form = ad ? `<h2>포스터에 들어갈 내용${ib(`입력하면 바로 반영됨`)}</h2><div class="panel pad pform">
    <div class="field"><label for="f-ev">🔒 엘리베이터(E/V) 비밀번호</label><input id="f-ev" class="inp" type="text" inputmode="text" maxlength="20" placeholder="예: 1234*" value="${esc(s.evpw || "")}" data-in="sfield" data-f="evpw"></div>
    <div class="field"><label for="f-nt">📢 공지사항 <small class="muted">최대 3줄 · { }로 감싼 글자는 강조색</small></label><textarea id="f-nt" class="inp" rows="3" maxlength="120" placeholder="예: {조끼 지참} 부탁드림
주차는 B2 이용" data-in="sfield" data-f="notice">${esc(s.notice || "")}</textarea></div></div>` : "";
  if (!ready) return form + `<div class="notice warn" style="margin-top:12px">아직 팀 색을 고르지 않은 팀이 있음. 팀 색이 정해지면 포스터가 만들어짐. 위 내용은 미리 입력해 둘 수 있음.</div>`;
  if (!img) queueMicrotask(refreshPoster);
  const picker = ad ? designPanel("team", S.sid, teamDesign(s)) : "";
  if (ad) queueMicrotask(() => fillThumbs("team", S.sid));
  const my0 = myTeam(s);
  const crow = ad || my0 ? `<h2>팀 색${ib("팀 색을 누르면 바꿀 수 있음. 바꾸면 포스터도 새로 만들어짐.")}</h2><div class="tcolrow" style="--n:${nT(s)}">${TK(s).map((k) => {
    const t2 = team(s, k);
    const can = ad || my0 === k;
    return `<button class="tcol tgr" style="--tc:${t2.color};--ti:${inkOn(t2.color)}" ${can ? `data-act="colorpick" data-k="${k}"` : "disabled"}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><b>${esc(t2.name)}</b>${can ? "<small>색 변경 ▾</small>" : ""}</button>`;
  }).join("")}</div>` : "";
  let h = `<div class="dgrid"><section>${crow}${form}${picker}</section><section><h2>포스터 미리보기</h2><img class="poster" alt="매치데이 공지 이미지 미리보기" src="${img || ""}" width="1086" height="1448">
  <div class="row" style="margin-top:10px"><button class="btn primary" data-act="share">공유하기</button><button class="btn" data-act="download">이미지 저장</button></div>
  <button class="btn block" style="margin-top:8px" data-act="copytext">공지 텍스트 복사</button>`;
  if (ad && !inMenu) h += sessMatches(s.date).length ? `<div style="height:14px"></div><button class="btn block" data-act="gorun" data-id="${s.date}" data-step="match">경기 진행 화면으로</button>` : `<div style="height:14px"></div><button class="btn primary block" data-act="mkmatches">팀 확정 · 경기진행으로</button>`;
  return h + "</section></div>";
}
function pairSheet() {
  const s = cur();
  const ms = s ? sessMatches(s.date) : [];
  const D = S.pairDraft || {};
  const opt = (sel, mid, side) => `<select class="inp" data-in="pairsel" data-id="${mid}" data-side="${side}" aria-label="${side === "h" ? "왼쪽" : "오른쪽"} 팀">${TK(s).map((k) => `<option value="${k}" ${k === sel ? "selected" : ""}>${esc(team(s, k).name)}</option>`).join("")}</select>`;
  return `<h4>1~${NG(s)}경기 대진 변경${ib(`경기마다 맞붙는 두 팀을 고름. 좌우만 바꾸면 골 기록은 그대로. 끝난 경기에서 한 팀을 다른 팀으로 바꾸면, 빠진 팀의 골 기록이 새로 들어온 팀으로 옮겨져서 점수는 그대로 유지됨.`)}</h4><div class="pairlist">${ms.map((m) => {
    const [hh, aa] = D[m.id] || [m.home, m.away];
    const bad = hh === aa;
    const ch = hh !== m.home || aa !== m.away;
    const [a, b] = (() => {
      const [x, y] = score(m);
      return hh === m.away && aa === m.home ? [y, x] : [x, y];
    })();
    return `<div class="pairrow${bad ? " bad" : ""}${ch ? " ch" : ""}"><b class="pn">${m.n}경기<small>${m.status === "done" ? `종료 ${a}:${b}` : m.status === "live" ? "진행 중" : `${m.round}R`}</small></b>${bib(team(s, hh).color)}${opt(hh, m.id, "h")}<button class="btn sm" data-act="pairswap" data-id="${m.id}" aria-label="좌우 바꾸기">⇄</button>${opt(aa, m.id, "a")}${bib(team(s, aa).color)}</div>`;
  }).join("")}</div>
    <div class="row" style="margin-top:12px"><button class="btn primary cta" data-act="pairsave">변경 저장</button></div>`;
}
async function pairSave() {
  const s = cur();
  const ms = sessMatches(s.date);
  const D = S.pairDraft || {};
  const ch = ms.filter((m) => D[m.id] && (D[m.id][0] !== m.home || D[m.id][1] !== m.away));
  if (!ch.length) {
    S.sheet = null;
    S.pairDraft = null;
    render();
    return;
  }
  const bad = ch.find((m) => D[m.id][0] === D[m.id][1]);
  if (bad) {
    toast(`${bad.n}경기는 같은 팀끼리 붙을 수 없음.`);
    return;
  }
  const started = ch.filter((m) => m.status !== "pending");
  if (started.length && !confirm(`${started.map((m) => m.n + "경기").join(", ")}는 이미 진행됐거나 끝난 경기. 대진을 바꾸고 골 기록도 바뀐 팀으로 옮길까요?`)) return;
  const ok = await w(async () => {
    for (const m of ch) {
      const [nh, na] = D[m.id];
      const nw = [nh, na], od = [m.home, m.away];
      const add = nw.find((t2) => !od.includes(t2));
      const map = Object.fromEntries(od.map((t2) => [t2, nw.includes(t2) ? t2 : add]));
      await withTimeout(S.store.update(mp(m.id), { home: nh, away: na }), 1e4);
      for (const e of evsOf(m.id)) if (map[e.team] && map[e.team] !== e.team) await withTimeout(S.store.update("events/" + e.id, { team: map[e.team] }), 1e4);
    }
  });
  if (ok) {
    S.sheet = null;
    S.pairDraft = null;
    toast(`${ch.map((m) => m.n + "경기").join(", ")} 대진을 바꿈.`);
    render();
  }
}
function vMatchDay(s) {
  const ms = sessMatches(S.sid);
  if (!ms.length) return `<div class="notice">아직 대진이 없음. 경기 시작할 때(시작 1시간 전부터) 경기모드에서 대진을 정함.${S.admin && S.tab !== "mm" ? ' <button class="btn sm primary" data-act="mmtoggle">⚽ 경기모드 열기</button>' : ""}</div>`;
  const done = ms.filter((m) => m.status === "done").length;
  const T = timing(s);
  let h = attPanel(s) + (S.admin ? "" : `<p class="note" style="margin-top:12px">전반 ${T.h1 / 60}분, GK 교체 ${T.gk}초, 후반 ${T.h2 / 60}분</p>`);
  const live = ms.filter((m) => m.status === "live");
  const nx = live.length ? live : ms.filter((m) => m.status === "pending").slice(0, 1);
  if (nx.length) h += `<h2>${live.length ? '<span class="dot"></span> 지금 경기' : "다음 경기"}</h2>${nx.map((m) => {
    const [a, b] = score(m);
    return `<button class="live" data-act="open" data-id="${m.id}"><span class="ph" data-phase="${m.id}"></span><span class="sc">${bib(team(s, m.home).color)}<span class="n">${esc(team(s, m.home).name)}</span><b>${a}</b>:<b>${b}</b><span class="n">${esc(team(s, m.away).name)}</span>${bib(team(s, m.away).color)}</span><span class="tm" data-clock="${m.id}"></span></button>`;
  }).join("")}`;
  h += `<h2>순위${done === NG(s) ? '<span class="final">최종</span>' : `<small>${done}/${NG(s)}경기 반영</small>`}</h2><div class="panel tblwrap"><table><thead><tr><th>순위</th><th class="l">팀</th><th>경기</th><th>승</th><th>무</th><th>패</th><th>득</th><th>실</th><th>득실</th><th>승점</th></tr></thead><tbody>
  ${standings(S.sid).map((r) => {
    const t2 = team(s, r.k);
    return `<tr><td class="rank">${r.p ? r.rank : "-"}</td><td class="l"><span class="teamcell">${bib(t2.color)}${esc(t2.name)}</span></td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf}</td><td>${r.ga}</td><td>${r.gf - r.ga > 0 ? "+" : ""}${r.gf - r.ga}</td><td class="pts">${r.pts}</td></tr>`;
  }).join("")}</tbody></table></div>
  ${ibm(`승 3점, 무 1점. 승점이 같으면 골득실, 다득점, 승자승 순.`)}`;
  let sch = `<h2>경기 일정<small>${done}/${ms.length} 완료</small></h2><div class="gstrip gsched" style="--gc:${nT(s) === 4 ? 4 : 3}">${[...ms].sort((x, y) => x.n - y.n).map((m) => gameCard(s, m)).join("")}</div>`;
  if (S.admin) {
    sch += `<h2>경기 설정 · 관리${ib(`경기 수·전반·하프타임·후반은 “바꾸기”로 정함. 이미 한 경기는 그대로 두고 남은 경기만 바뀜. 대진 삭제는 경기 일정(대진표)과 경기 기록만 지움. 신청자, 팀 구성, 공지는 그대로 남고, 다시 “경기 일정 만들기”로 새 대진을 만들 수 있음.`)}</h2><div class="mm-setup adm"><div><b>⚙️ 오늘 경기 설정</b><small>${NG(s)}경기 · 전반 ${T.h1 / 60}분 · 하프타임 ${T.gk}초 · 후반 ${T.h2 / 60}분</small></div><div class="mm-setup-b"><button class="btn sm primary" data-act="admsetup">바꾸기</button></div></div><div class="mg-row"><div class="mg-btns"><button class="btn" data-act="substopen">🔁 불참 교체</button><button class="btn primary" data-act="pairedit">⇄ 대진 변경</button><button class="btn danger" data-act="delmatches">대진 삭제</button></div></div>`;
  }
  return `<div class="dgrid"><section>${h}</section><section>${sch}</section></div>`;
}
function viewMatch() {
  const m = M(S.openMatch);
  const s = S.sessions[m.session];
  if (!s) return "";
  const H = team(s, m.home), A = team(s, m.away);
  const [a, b] = score(m);
  const run = !!m.timer?.running;
  const T = timing(s);
  const next = sessMatches(m.session).find((x) => x.n > m.n && x.status !== "done");
  const can = S.admin;
  let h = `<div class="overlay" role="dialog" aria-label="${m.n}경기"><div class="wrap"><div class="obar"><button class="btn sm" data-act="close">← 목록</button><span class="muted">${m.round}라운드 ${m.slot}경기</span>${(() => {
    const y = ytFor(s);
    return y?.v[m.id] ? ytBtn(y.v[m.id], "영상보기", false, "ob") : "";
  })()}</div>
  <div class="dgrid ovgrid"><section><div class="board"><div class="teams"><div class="t"><div class="bar" style="background:${H.color}"></div><div class="num">${a}</div><div class="nm">${esc(H.name)}</div></div><div class="colon">:</div><div class="t"><div class="bar" style="background:${A.color}"></div><div class="num">${b}</div><div class="nm">${esc(A.name)}</div></div></div>
  <div class="phase" data-phase="${m.id}"></div><div class="clock" data-bigclock="${m.id}"></div>
  <div class="prog" style="grid-template-columns:${T.h1}fr ${Math.max(T.gk, T.h1 / 20)}fr ${T.h2}fr" aria-hidden="true"><span class="seg"><i data-seg="${m.id}:0"></i></span><span class="seg"><i data-seg="${m.id}:1"></i></span><span class="seg"><i data-seg="${m.id}:2"></i></span></div></div>`;
  if (can) {
    if (m.status !== "done") h += `<div class="goalbtns"><button class="goalbtn" style="background:${H.color};color:${inkOn(H.color)}" data-act="goal" data-team="${m.home}">+ 골<small>${esc(H.name)}</small></button><button class="goalbtn" style="background:${A.color};color:${inkOn(A.color)}" data-act="goal" data-team="${m.away}">+ 골<small>${esc(A.name)}</small></button></div>`;
    h += `<div class="row ctrl">`;
    if (m.status !== "done") {
      h += run ? `<button class="btn" data-act="pause">일시정지</button>` : `<button class="btn primary" data-act="start">${m.status === "pending" ? "휘슬, 경기 시작" : "다시 시작"}</button>`;
      h += `<button class="btn" data-act="reset" ${elapsed(m) < 1 ? "disabled" : ""}>초기화</button></div><div class="row ctrl"><button class="btn block" data-act="end" ${m.status === "pending" ? "disabled" : ""}>경기 종료, 순위 반영</button>`;
    } else {
      h += `<button class="btn" data-act="reopen">종료 취소</button>`;
      if (next) h += `<button class="btn primary" data-act="open" data-id="${next.id}">다음 경기</button>`;
    }
    h += "</div>";
  } else h += `<p class="note">기록은 운영진 모드에서 할 수 있음.</p>`;
  const evs = evsOf(m.id).reverse();
  h += `</section><section><h2>골 기록</h2><div class="panel">${evs.length ? evs.map((e) => {
    const t2 = team(s, e.team);
    const second = e.half === "h2" || e.half === "full" || e.sec >= T.h1 + T.gk;
    const mn = second ? Math.floor((e.sec - T.h1 - T.gk) / 60) + 1 : Math.floor(e.sec / 60) + 1;
    return `<div class="ev"><span class="min">${second ? "후" : "전"} ${Math.max(1, mn)}'</span>${bib(t2.color)}<span class="who"><b>${e.scorer ? esc(pname(e.scorer)) : esc(t2.name) + " 골"}</b>${e.scorer ? `<small>${e.og ? esc(t2.name) + " 득점 · 자책골" : esc(t2.name)}</small>` : ""}</span>${can ? `<button class="x" data-act="delev" data-id="${e.id}" aria-label="골 기록 삭제">×</button>` : ""}</div>`;
  }).join("") : '<p class="empty">골이 나면 위의 팀 버튼을 누르기.</p>'}</div></section></div></div></div>`;
  return h;
}
function viewSheet() {
  const sh = S.sheet;
  let h = `<div class="scrim" data-act="closesheet"><div class="sheet${sh.type === "stltbl" ? " wide" : ""}" role="dialog" aria-modal="true" data-stop><div class="grab"></div>`;
  if (sh.type === "adminpin") h += `<h4>운영모드</h4><p>운영진 비밀번호를 입력하기.</p><div class="panel"><div class="field"><label for="ap-pin">비밀번호</label><input id="ap-pin" class="inp pin" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" placeholder="••••"></div></div><div class="row" style="margin-top:12px"><button class="btn primary cta" data-act="adminpinok">운영모드 들어가기</button></div>`;
  else if (sh.type === "cappop") {
    const s = S.sessions[sh.sid];
    const k = myTeam(s);
    h += `<div class="cappop"><div class="cp-crown">${CAPC}</div><h4>${esc(pname(myPid()))} 님, 주장으로 지정됨!</h4><p>${fmtDate(sh.sid)} ${esc(s.time || "")} 경기의 <b>${esc(team(s, k).name)}</b> 주장.<br>${s.room?.open ? s.draftStatus === "live" ? "드래프트 진행 중… 지금 입장하기." : "드래프트 대기 중… 지금 입장하기." : "운영진이 드래프트 방을 열면 팀원을 선정함."}</p><button class="btn primary block cta" data-act="gocap" data-id="${sh.sid}">팀 선정 화면으로 가기</button></div>`;
  } else if (sh.type === "import") h += importSheet();
  else if (sh.type === "attimp") h += attImpSheet();
  else if (sh.type === "attp") h += attPersonSheet(sh.id);
  else if (sh.type === "caph") h += capSheet(sh.id);
  else if (sh.type === "duty") h += dutySheet(sh.sid);
  else if (sh.type === "park") h += parkSheet(sh.sid);
  else if (sh.type === "drinkbuy") {
    h += drinkBuySheet(sh.sid);
  } else if (sh.type === "mmgoal") {
    h += mmGoalSheet(sh);
  } else if (sh.type === "gedit") {
    h += guestEditSheet(sh);
  } else if (sh.type === "mmsetup") {
    const ss = S.sessions[sh.sid];
    if (ss) {
      S.mmSid = sh.sid;
      h += mmSetupView(ss, true);
    }
  } else if (sh.type === "stltbl") {
    const s1 = S.sessions[sh.sid];
    if (s1) {
      const C1 = stlCalc(s1);
      h += `<h4>📋 정산표 <small class="muted">${fmtDate(sh.sid)}</small>${ib(`정산 금액은 계산 금액을 ${wn(C1.unit)}원 단위로 맞춘 값. ${wn(C1.unit)}원으로 나눈 나머지가 ${wn(C1.cut)}원 미만이면 버리고, 이상이면 올림. 벌금은 그대로 더함. 칩을 눌러 역할을 바꾸면 바로 다시 계산됨.`)}</h4><div id="stl-tb">${stlTable(s1, C1)}</div>`;
    }
  } else if (sh.type === "feeedit") {
    h += feeEditSheet(sh.sid);
  } else if (sh.type === "mmpair") {
    const m = M(sh.mid), s = S.sessions[S.mmSid] || cur();
    h += m && s && (m.status === "pending" || m.status === "live") ? mmPairPick(s, m) : '<p class="empty">대진을 바꿀 수 있는 경기가 없음.</p>';
  } else if (sh.type === "dutylog") {
    h += dutyLogSheet(sh);
  } else if (sh.type === "rcpt") {
    const v = S.sessions[sh.sid]?.drinkBuy?.[sh.pid] || {};
    const L = sh.imgs;
    h += `<h4>🧾 ${esc(pname(sh.pid))} 님 영수증${L?.length > 1 ? ` <small class="muted">${L.length}장</small>` : ""}</h4><p>${fmtDate(sh.sid)} 경기 · 구입 금액 ${wn(+v.amt || 0)}원</p>${v.memo ? `<p class="rc-memo">📝 ${esc(v.memo)}</p>` : ""}${L === null ? '<p class="empty">불러오는 중…</p>' : L.length ? L.map((u, i) => `<img class="rcpt-big" src="${u}" alt="영수증 ${i + 1}" referrerpolicy="no-referrer">${sh.drives?.[i] ? `<a class="btn sm" style="margin:6px 0 14px" href="https://drive.google.com/file/d/${esc(sh.drives[i])}/view" target="_blank" rel="noopener">구글 드라이브에서 보기${L.length > 1 ? ` (${i + 1})` : ""}</a>` : ""}`).join("") : '<p class="empty">영수증 사진이 없음.</p>'}`;
  } else if (sh.type === "rcptsetup") {
    h += rcptSetupSheet();
  } else if (sh.type === "parkapply") {
    h += `<h4>🚗 주차 신청${ib(`${fmtDate(sh.sid)} 경기 주차를 신청함. 신청자 중 ${parkN(S.sessions[sh.sid])}명을 추첨함.`)}</h4><div class="panel"><div class="field"><label for="pk-car2">차량번호</label><input id="pk-car2" class="inp" type="text" maxlength="12" placeholder="예: 12가3456" value="${esc(myCar())}"></div>${ibm(`내 정보에 차량번호를 저장해 두면 자동으로 채워짐.`)}</div><div class="row" style="margin-top:12px"><button class="btn primary" data-act="parksave">신청</button></div>`;
  } else if (sh.type === "tier") h += tierSheet(sh);
  else if (sh.type === "tierwhy") {
    const ss = S.sessions[sh.sid];
    const c = ss && classify(ss);
    const r = c && c.rows.find((x) => x.k === sh.k);
    h += !r ? "<h4>순위 사유</h4><p>신청 정보를 찾지 못함.</p>" : `<h4>${r.pid ? esc(pname(r.pid)) : "이름 입력 대기"} · ${c.base ? `<b class="${tierCls(r.tier)}">${TIER[r.tier]}</b>` : r.tier >= 3 ? '<b class="t3">후순위</b>' : "선착순"}</h4><p class="tier-why big">💡 ${esc(r.why)}</p><p class="muted">${r.sel ? "지금 선발." : `지금 대기 ${r.wn}번.`}</p>${c.base ? `<details class="rules-d"><summary>순위 규칙 보기</summary><ul class="tier-rules">${[0, 1, 2, 3, 4].map((t2) => `<li><b class="${tierCls(t2)}">${TIER[t2]}</b> ${TIER_DESC[t2]}</li>`).join("")}</ul><p class="muted">같은 순위 안에서는 신청 순서대로 선발됨.</p></details>` : ""}`;
  } else if (sh.type === "calpick") h += `<h4>📅 캘린더에 추가${ib(`${fmtDate(sh.id)} ${esc(S.sessions[sh.id]?.time || "")} 경기를 내 캘린더에 넣음. 경기 2시간 전에 알림이 옴.`)}</h4><div class="pick" style="grid-template-columns:1fr"><button data-act="calics" data-id="${sh.id}">🍎 아이폰·기본 캘린더 (일정 파일)</button><button data-act="calgoo" data-id="${sh.id}">📆 구글 캘린더</button></div>`;
  else if (sh.type === "inbox") h += inboxSheet();
  else if (sh.type === "notiblock") h += notiBlockSheet();
  else if (sh.type === "subst") h += substSheet();
  else if (sh.type === "rule") h += ruleSheet();
  else if (sh.type === "kakao") {
    const L = S.kk || null;
    h += `<h4>📋 카톡 투표 명단 반영</h4>${S.ocrBusy ? `<div class="ocrbox"><div class="ocrspin"></div><b>${S.ocrMsg || "글자 읽는 중…"}</b>${ib(`처음 한 번은 한글 인식 데이터를 받느라 조금 걸림.`)}</div>` : !L ? `<p>카톡 투표 <b>참여자 목록 화면</b>을 캡처해서 올리기. 스크롤해서 여러 장이면 <b>위에서부터 순서대로</b> 모두 고르기. 겹치는 이름은 한 번만 읽음.</p>
      <label class="btn primary block" style="cursor:pointer">📷 캡처 이미지 올리기 (여러 장 가능)<input type="file" accept="image/*" multiple data-in="kkimg" hidden></label>
      <details class="kk-alt" ${S.sid === "2026-10-29" ? "open" : ""}><summary>글자로 붙여넣기</summary><textarea id="kk-text" class="inp" rows="6" placeholder="예)
김민혁
이도형
안준영">${S.sid === "2026-10-29" ? "창민\n양성필\n손준민\nHY\n강휘민\n고광원\n도형\n이도형\nF.M. 한준호\n정광호\nF.M. 이영수\nF.M. 김민준\nF.M. 김바우\nF.M. 이정욱\nF.M. 조덕기\nF.M. 강래형\n태현\njb\nF.M. 권순업\nF.M. 손효석\nF.M. 김희태\nDean\nF.M. 백종성\n동환\n알레" : ""}</textarea><button class="btn block" style="margin-top:8px" data-act="kakaoparse">이름 확인하기</button></details>` : `<p>${L.filter((x) => x.use).length}명을 이 순서대로 맨 앞에 놓음. 이름이 맞는지 확인하고 반영을 누르기.${S.kkFromImg ? " 카톡 화면에 보이는 순서(위→아래)대로 읽음. 투표 순서가 반대라면 <b>순서 뒤집기</b>를 누르기." : ""}</p>${S.kkFromImg ? '<button class="btn sm" data-act="kakaorev" style="margin-bottom:8px">⇅ 순서 뒤집기</button>' : ""}<div class="kk-list">${L.map((x, i) => `<div class="kk-row ${x.pid ? "" : x.guess ? "warn" : "bad"}"><em>${i + 1}</em><span>${esc(x.raw)}</span><select class="inp" data-in="kkpick" data-i="${i}"><option value="">${x.pid || x.guess ? "건너뛰기" : "명단에 없음 · 건너뛰기"}</option>${byName(Object.keys(S.players)).map((id) => `<option value="${id}" ${x.use === id ? "selected" : ""}>${esc(pname(id))}${x.guess === id && !x.pid ? " (혹시?)" : ""}</option>`).join("")}</select></div>`).join("")}</div>
      <div class="row" style="margin-top:10px"><button class="btn" data-act="kakaoback">← 다시 하기</button><button class="btn primary" data-act="kakaoapply">반영하기</button></div>`}`;
  } else if (sh.type === "colf") h += colFilterSheet(sh.k);
  else if (sh.type === "mdetail") h += mDetailSheet(sh.id);
  else if (sh.type === "mypref") h += prefSheet(sh.k);
  else if (sh.type === "myfield") h += myFieldSheet(sh.k);
  else if (sh.type === "rxpop") h += rxPopSheet(sh);
  else if (sh.type === "rxall") h += rxAllSheet(sh);
  else if (sh.type === "myrec") h += myRecSheet();
  else if (sh.type === "hidlog") {
    const L = sh.list;
    h += `<h4>숨김 접속 기록 <small class="muted">마스터만 봄</small></h4>${!L ? '<p class="note">불러오는 중…</p>' : !L.length ? '<p class="note">기록 없음</p>' : `<div class="panel tblwrap"><table><thead><tr><th class="l">시각</th><th class="l">이름</th><th>기기</th></tr></thead><tbody>${L.map((x) => {
      const d = new Date(x.at || 0);
      return `<tr><td class="l num">${d.getMonth() + 1}.${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}</td><td class="l">${esc(x.name || "")}</td><td>${x.dev || ""}</td></tr>`;
    }).join("")}</tbody></table></div>`}`;
  } else if (sh.type === "hcard") {
    const s0 = S.sessions[sh.sid];
    h += s0 ? vCaptain(s0, +sh.n) : "";
  } else if (sh.type === "rosters") {
    const s = S.sessions[sh.sid];
    h += s ? `<h4>팀 명단 · ${fmtDate(s.date)}</h4>${rosterGrid(s)}` : "";
  } else if (sh.type === "flow") h += flowSheet();
  else if (sh.type === "parkladder") h += parkLadderSheet(sh.sid);
  else if (sh.type === "changelog") h += `<h4>업데이트 내용</h4>${sh.fresh ? `<p class="cl-new">🎉 ${APP_VERSION} 버전으로 업데이트됨</p>` : ""}<div class="cl">${CHANGELOG.map(([v, d, items], i) => `<section class="${i === 0 ? "cur" : ""}"><div class="cl-hd"><b>${v}</b><small>${d}</small>${v === APP_VERSION ? "<em>현재</em>" : ""}</div><ul>${items.map((t2) => `<li>${esc(t2)}</li>`).join("")}</ul></section>`).join("")}</div>`;
  else if (sh.type === "staffedit") {
    const ss = S.sessions[sh.sid];
    h += `<h4>${fmtDate(sh.sid)} ${sh.only === "p0" ? "구장 예약자" : sh.only === "ops" ? "경기 운영자" : "예약자 · 운영자"}${ib(`구장 예약자는 직접 참가 신청을 하면 0순위가 됨(신청하지 않으면 명단에 나오지 않음). 경기 운영자는 신청 마감 전에도 미리 지정할 수 있음(자동 신청·0순위 없음). 여러 명은 쉼표로 구분함.`)}</h4><div class="panel">
       <div class="field" ${sh.only === "ops" ? "hidden" : ""}>${(ss.p0 || []).filter(Boolean).length ? `<div class="dset"><small class="muted">지정됨 · × 누르면 바로 빠짐</small> ${xns(sh.sid, "p0", ss.p0)}</div>` : ""}<label>구장 예약자<input id="se-res" class="inp" type="text" list="mem-list2" value="${esc(idsToNames(ss.p0))}"></label></div>
       <div class="field" ${sh.only === "p0" ? "hidden" : ""}>${opsLocked() ? `<span>경기 운영자</span><p class="note" style="margin:4px 0 0">신청 마감(${fmtDT(ss.applyClose)}) 뒤에 참가자 중에서 정함.</p>${(ss.ops || []).filter(Boolean).length ? `<div class="dset"><small class="muted">이미 지정됨 · × 누르면 바로 빠짐</small> ${xns(sh.sid, "ops", ss.ops)}</div>` : ""}<input id="se-ops" type="hidden" value="${esc(idsToNames(ss.ops))}">` : `${(ss.ops || []).filter(Boolean).length ? `<div class="dset"><small class="muted">지정됨 · × 누르면 바로 빠짐</small> ${xns(sh.sid, "ops", ss.ops)}</div>` : ""}<label>경기 운영자<input id="se-ops" class="inp" type="text" list="ops-list2" value="${esc(idsToNames(ss.ops))}" placeholder="참가자 중에서 고름"></label>${opsPickChips(ss)}`}</div>
      <datalist id="ops-list2">${opsPool(ss).map((p) => `<option value="${esc(pname(p))}">`).join("")}</datalist><datalist id="mem-list2">${memberNames().map((n) => `<option value="${esc(n)}">`).join("")}</datalist></div>${sh.only === "ops" && opsLocked() ? "" : `<div class="row" style="margin-top:12px"><button class="btn primary" data-act="staffsave">저장</button></div>`}`;
  } else if (sh.type === "appname") {
    memberNames();
    h += `<h4>신청 순번 확보 완료! 🎉${ib(`이름과 비밀번호 4자리로 로그인하면 신청이 확정됨. 팀 명단에 쓰이는 이름 그대로 적기.`)}</h4><div class="panel">${myPid() ? `<div class="field"><span>이름</span><b>${esc(pname(myPid()))}</b></div>` : loginFields("an", S.me)}${parkFields(S.sessions[sh.sid], myPid())}</div><div class="row" style="margin-top:12px"><button class="btn primary" data-act="appnamego">${myPid() ? "신청 확정" : "로그인하고 신청 확정"}</button></div>${ibm(`지금 닫아도 순번은 유지됨. 나중에 홈의 "이름 입력하기"로 입력할 수 있음.`)}`;
  } else if (sh.type === "colorpick") {
    const s = cur();
    const cur0 = s.teams?.[sh.k]?.colorName;
    h += `<h4>${esc(team(s, sh.k).name)} 팀 색 바꾸기</h4><p>다른 팀이 쓰는 색은 고를 수 없음.</p><div class="pick cpick">${PALETTE.map((p) => {
      const by = KEYS.find((o) => o !== sh.k && s.teams?.[o]?.colorName === p.name);
      return `<button class="tgr${cur0 === p.name ? " cur" : ""}" style="--tc:${p.color};--ti:${inkOn(p.color)}" data-act="colorset" data-c="${p.name}" ${by ? "disabled" : ""}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><span>${p.name}</span>${by ? "<small>사용 중</small>" : cur0 === p.name ? "<small>지금 색</small>" : ""}</button>`;
    }).join("")}</div>`;
  } else if (sh.type === "roommenu") {
    const s = cur();
    const ph = roomPhase(s);
    h += `<h4>진행 메뉴</h4><p>드래프트 진행을 조정함.</p><div class="pick" style="grid-template-columns:1fr">${ph === "draft" && (s.picks || []).length ? '<button data-act="undo">↶ 마지막 지명 되돌리기</button>' : ""}${ph === "draft" && !(s.picks || []).length ? '<button data-act="ordedit">✎ 순번 직접 바꾸기</button>' : ""}${(ph === "draft" || ph === "cards") && !(s.picks || []).length ? '<button data-act="reorder">순번 다시 정하기</button>' : ""}<button class="alt" data-act="resetroom">드래프트 처음부터 다시</button><button class="alt" data-act="stageback" data-v="captain">↺ 주장 지정 단계로 되돌리기</button><button class="alt" data-act="stageback" data-v="apply">↺ 신청 단계로 되돌리기</button></div>`;
  } else if (sh.type === "order") {
    const s = cur();
    const o = S.ordDraft || s.order || TK(s);
    const can = roomPhase(s) === "draft" && !(s.picks || []).length;
    h += `<h4>순번 직접 바꾸기${ib(`${s.ladder ? "사다리" : s.cardgame ? "카드" : ""} 결과로 정해진 순번을 바꿈. 첫 지명 전까지만 바꿀 수 있고, 지명은 1→2→3→3→2→1 순서로 돌아감.`)}</h4><div class="ordlist">${o.map((k, i) => {
      const t2 = team(s, k);
      return `<div class="ordrow"><b class="ordn">${i + 1}번</b><span class="tok" style="background:${t2.color};color:${inkOn(t2.color)}">${esc(t2.name)}</span><span class="ordc">${esc(pname(s.captains?.[k]))} 주장</span><button class="btn sm" data-act="ordmv" data-i="${i}" data-d="-1" ${i ? "" : "disabled"} aria-label="위로">▲</button><button class="btn sm" data-act="ordmv" data-i="${i}" data-d="1" ${i < o.length - 1 ? "" : "disabled"} aria-label="아래로">▼</button></div>`;
    }).join("")}</div>
      <div class="row" style="margin-top:12px"><button class="btn primary cta" data-act="ordsave" ${can ? "" : "disabled"}>이 순번으로 확정</button></div>${can ? "" : '<p class="note">이미 지명이 시작돼서 바꿀 수 없음.</p>'}`;
  } else if (sh.type === "pairs") h += pairSheet();
  else if (sh.type === "chatlog") {
    (S.chatSeen ?? (S.chatSeen = {}))[S.sid] = S.chat.length;
    h += `<h4>메시지 내역</h4><div class="panel chat logsheet">${chatMsgs()}</div>`;
  } else if (sh.type === "cal") h += calSheet();
  else if (sh.type === "madd") h += `<h4>회원 추가</h4><div class="panel"><div class="field"><label>이름<input id="ma-name" class="inp" type="text" maxlength="20"></label></div>
    <div class="field"><label>연락처<input id="ma-phone" class="inp" type="tel" placeholder="010-0000-0000"></label></div>
    <div class="field"><label>구분<select id="ma-st" class="inp">${Object.entries(MSTAT).map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select></label></div>
    <div class="field"><label>메모<input id="ma-memo" class="inp" type="text"></label></div></div><div class="row" style="margin-top:12px"><button class="btn primary" data-act="maddgo">추가</button></div>`;
  else if (sh.type === "mbulk") h += `<h4>명단 붙여넣기${ib(`한 줄에 한 명씩 "이름 생년월일" 또는 "이름 연락처" 형식으로 붙여넣기(예: 김환석 890331, 나강일 90). 생년월일·연락처는 없어도 되고, 게스트는 이름 뒤에 (게)를 붙임. 이미 있는 이름은 정보만 보탬. 회원 명단에 있는 사람만 앱에 로그인할 수 있음.`)}</h4>
    <textarea id="mb-txt" class="inp" style="min-height:180px" placeholder="김민혁 010-1234-5678&#10;이도형 01023456789&#10;배기문(게)"></textarea><div class="row" style="margin-top:12px"><button class="btn primary" data-act="mbulkgo">등록</button></div>`;
  else if (sh.type === "capslot") {
    const s = cur(), CM = capMap();
    const taken = KEYS.filter((k) => k !== sh.k).map((k) => s.captains?.[k]);
    h += `<h4>${esc(team(s, sh.k).name)} 주장</h4><p>신청자 중에서 고르기. 이름 아래 C 표시는 최근 주장한 날과 횟수.</p><div class="pick cappick">${byName([...selSet(s)].filter((id) => S.players[id])).map((id) => `<button class="${s.captains?.[sh.k] === id ? "cur" : ""}" data-act="pickcap" data-id="${id}" ${taken.includes(id) ? "disabled" : ""}>${esc(pname(id))}<small class="capl-s${CM[id] ? "" : " no"}">${capTxt(CM[id])}</small></button>`).join("")}${s.captains?.[sh.k] ? '<button class="alt" data-act="pickcap" data-id="">선택 취소</button>' : ""}</div>`;
  } else if (sh.type === "goal") {
    const m = M(sh.match);
    const s = S.sessions[m.session];
    const t2 = team(s, sh.team);
    const ps = teamPlayers(s, sh.team);
    const ci = clockInfo(m);
    if (sh.step === "scorer") h += `<h4>${esc(t2.name)} 골! 누가 넣었나요?</h4><p>${esc(ci.label)} ${esc(ci.time)} 시점으로 기록됨.</p><div class="pick">${ps.map((id) => `<button data-act="pickscorer" data-id="${id}">${captainOf(s, sh.team) === id ? CAPC + " " : ""}${esc(pname(id))}</button>`).join("")}<button class="alt" data-act="pickscorer" data-id="">선수 미지정</button><button class="alt" data-act="pickog">상대 자책골</button></div>`;
    else h += `<h4>도움은 누가 했나요?</h4><p>득점 ${esc(pname(sh.scorer))}</p><div class="pick">${ps.filter((id) => id !== sh.scorer).map((id) => `<button data-act="pickassist" data-id="${id}">${esc(pname(id))}</button>`).join("")}<button class="alt" data-act="pickassist" data-id="">도움 없음</button></div>`;
  }
  h += `<div class="row" style="margin-top:14px"><button class="btn" data-act="closesheet">닫기</button></div></div></div>`;
  return h;
}
const CHANGELOG = [
  ["0.6.153", "2026.12.30", ["기록 화면 위쪽 1~3위 카드: 색과 높이가 실제 순위를 따름. 공동 1위는 둘 다 금색으로 보임"]],
  ["0.6.152", "2026.12.30", ["휴대폰에서 알림이 차단돼 ON이 안 켜질 때, 내 휴대폰에 맞는 푸는 방법을 팝업으로 알려 줘요", "설정에서 허용하고 앱으로 돌아오면 알림이 자동으로 켜져요"]],
  ["0.6.151", "2026.12.29", ["휴대폰 드래프트 방에서 운영진이 보낸 채팅이 말풍선으로 안 뜨던 문제를 고쳤어요. 위쪽 「운영진 입장」 아래에 떠요"]],
  ["0.6.150", "2026.12.29", ["「크롬플래시」 테마에서 홈 화면 날짜의 오른쪽 끝이 잘리던 문제를 고쳤어요", "화면이 좁은 휴대폰에서도 날짜와 D-day가 한 줄에 나와요"]],
  ["0.6.149", "2026.12.29", ["홈 화면의 「신청자 N명」 버튼이 신청 마감 뒤에도 경기가 끝날 때까지 그대로 보임. 신청하지 않은 사람에게도 보임", "신청이 확정된 뒤에도 홈 카드에 내 신청 순번과 순위가 계속 보임", "주차 추첨 뒤 홈 카드에 당첨·미당첨을 글자로 표시"]],
  ["0.6.148", "2026.12.29", ["신청 현황에서 주장 정보를 뺌 (운영모드에서만 보임)", "[운영진] 팀·도우미의 주장 칸을 누르면 신청자 전원의 최근 주장 날짜와 횟수가 보임. 주장을 안 해 본 사람, 맡은 지 오래된 사람 순", "[운영진] 신청 확정 전에도 주장 고르는 창에 현재 선발된 신청자가 나오도록 고침", "[운영진] 밝은 테마에서 아래쪽 단계 줄 글씨가 안 보이던 것을 고침"]],
  ["0.6.147", "2026.12.29", ["주장 표시를 왕관에서 노란 C 아이콘으로 모두 바꿈 (화면, 채팅, 알림, 공지 이미지)", "[운영진] 신청자 명단의 이름 바로 아래에 최근 주장한 날과 횟수를 표시. 누르면 주장 이력이 열림", "[운영진] 주장을 고르는 창에도 최근 주장한 날과 횟수를 표시"]],
  ["0.6.146", "2026.12.28", ["신청자 목록과 회원 정보에서 최근 주장한 날과 횟수를 볼 수 있음. 누르면 주장 이력(날짜·팀·순위)이 보임"]],
  ["0.6.145", "2026.12.24", ["신청 단계로 되돌린 경기에서 먼저 신청한 사람의 신청 시각과 순번이 안 보이던 문제 수정"]],
  ["0.6.144", "2026.12.24", ["신청 마감 전에 「신청 확정 · 팀·도우미로」나 「드래프트 방 열기」를 누르면 경고창을 먼저 띄우고, 확인하면 진행"]],
  ["0.6.143", "2026.12.24", ["신청 받는 중에는 「신청 확정 · 팀·도우미로」가 눌리지 않게 함 (먼저 끝내려면 「지금 마감」)", "홈에서 내 신청 카드가 두 번 나오고 찌그러지던 문제 수정", "스크롤할 때 홈·다가오는 경기·월간 일정 메뉴가 카드 글씨를 덮던 문제 수정", "마감 시각 전에 명단이 확정된 경기는 취소해도 3순위 불이익 없음"]],
  ["0.6.142", "2026.12.24", ["기록 → 개인 승점: 「총 승점 / 경기당 평균」 전환 추가 (평균 순위는 3경기 이상 뛴 사람만)", "나의 승점과 전체 순위에 경기당 평균 승점 함께 표시"]],
  ["0.6.141", "2026.12.23", ["경기모드: 「대진 선택 · 대진 변경」 버튼이 팀 카드에 가려지던 문제 수정 (점수판 맨 윗줄로)", "밝은 테마에서 경기모드 글씨가 어두운 바탕에 묻히던 문제 수정", "경기 시간이 끝나면 「일시정지」 없이 「경기 시간 종료」만 표시"]],
  ["0.6.140", "2026.12.23", ["경기모드 점수판: 휴대폰에서 시계가 두 줄로 넘어가던 문제 수정 (화면 폭에 맞춰 항상 한 줄), PC에서 시계가 팀 칸에 가려지던 문제 수정"]],
  ["0.6.139", "2026.12.22", ["드래프트 채팅이 안 보내지던 문제 수정: 보내기를 누르는 순간 화면이 갱신되면 전송이 취소되던 것, 서버 응답이 한 번 늦으면 그 뒤 채팅이 모두 막히던 것", "채팅을 입력하는 동안에도 지명 · 메시지가 바로 보이고, 입력 중인 글자와 키보드가 끊기지 않음", "안내 문구가 채팅 입력칸을 가려도 누를 수 있음 · 휴대폰 시계가 틀려도 말풍선이 제때 보임"]],
  ["0.6.138", "2026.12.22", ["신청 순위: 게스트는 4순위(모든 회원 다음, 맨 뒤). 다른 구장 경기에서도 맨 뒤. 2026.12.22 이후 경기부터 적용", "[운영진] 순위 직접 바꾸기에 4순위 추가"]],
  ["0.6.137", "2026.12.22", ["[운영진] 할 일 순서: 앞으로 할 경기 → 다음 달 일정 → 지난 경기 (끝내지 않은 지난 경기가 맨 앞에 뜨던 문제 해결)", "지난 경기 할 일에 날짜 표시"]],
  ["0.6.136", "2026.12.18", ["테마 고르기를 드롭다운으로 (기본 · 밝은 · 어두운 · 시즌 묶음) — 이름이 잘려 보이던 문제 해결"]],
  ["0.6.135", "2026.12.18", ["새 테마 8종: 텔레텍스트 · 리소매거진 · 테라스니트 · 클레이코트 · 애시드라인 · 버블트랙 · 레이더허브 · 크롬플래시 (MY → 테마)", "네오 팝 · 스트릿 · 전술판 테마는 없앰 (쓰던 기기는 나이트 피치로)", "모든 새 테마에서 마우스 올림 · 주차/공당/물당 신청 상태까지 글씨·바탕 대비 점검"]],
  ["0.6.134", "2026.12.18", ["글씨·바탕 대비 2차 점검: 마우스를 올렸을 때 흰 바탕에 흰 글씨가 되던 아래 메뉴(네오 팝·스트릿)를 고침", "주차·공당·물당 신청 후 흰 바탕에 연노랑 글씨로 안 보이던 칸 → 연노랑 바탕에 진한 글씨 (화이트·네오 팝·스트릿)", "어두운 테마에서 보라·파랑 글씨가 묻히던 곳(신청함 표시, 보기 ›, 신청 인원 등)을 밝은 색으로", "「내 팀」 표시, D-day, 크리스마스 빨강 칸 등 흐린 글씨 진하게"]],
  ["0.6.133", "2026.12.18", ["떠 있는 경기 신청 바가 아래 메뉴와 겹치지 않게 간격을 넓히고, 화면 크기 · 주소창이 바뀔 때도 위치를 다시 맞춤", "신청 버튼을 가로로 길게(바의 절반) · 더 높게 해서 누르기 쉽게"]],
  ["0.6.132", "2026.12.18", ["전술판 테마: 손글씨 글꼴을 빼고 기본 글꼴로", "밝은 테마(화이트 · 네오 팝 · 스트릿) 로그인 화면 제목 · 설명이 흰 카드에 묻혀 안 보이던 것 수정", "글씨 · 바탕 대비 점검: 휘슬 ON · 득점왕 골 수 · 마감 시각 · D-day 배지 · 아래 메뉴 선택 칸 · 스트릿 메뉴 글씨 등 잘 안 보이던 곳 진하게"]],
  ["0.6.131", "2026.12.18", ["새 테마 3가지 추가: 「네오 팝」(노랑 바탕 · 굵은 검정 테두리 카드), 「스트릿」(콘크리트 벽 · 테이프 스티커 카드 · 형광 포인트), 「전술판」(칠판 · 분필 작전 그림 · 손글씨 제목). MY → 테마에서 고름"]],
  ["0.6.130", "2026.12.18", ["경기 탭 하위 메뉴 세 칸을 같은 너비로", "지난 경기 카드: 우승 팀을 팀 색 큰 칸 · WINNER 표시 · 트로피 · 반짝임으로 강조하고, 나머지 팀은 괘선 목록, 득점왕 배지"]],
  ["0.6.129", "2026.12.18", ["경기 탭 첫 화면을 홈 · 다가오는 경기 · 월간 일정으로 나눔. 홈에는 지난 경기와 다음 경기 1개 (경기 날에는 지난 경기 · 오늘 경기 · 다음 경기), 다가오는 경기에는 예정된 경기 모두"]],
  ["0.6.128", "2026.12.17", ["경기 화면 「+ 골」: 누르면 득점 선수를 고르는 창이 먼저 뜸 (선수 미지정·상대 자책골도 고를 수 있음, 시간은 누른 시점으로 기록)"]],
  ["0.6.127", "2026.12.16", ["팀 확정 때 경기 대진을 미리 만들지 않음. 「팀 확정 · 경기진행으로」만 하고, 대진은 경기 시작할 때 경기모드에서 정함"]],
  ["0.6.126", "2026.12.16", ["초기화 되돌리기 줄이 대진만 미리 만들어 둔 경기에서도 보이게 함 (이미 시작한 경기가 있을 때만 숨김)"]],
  ["0.6.125", "2026.12.16", ["드래프트 초기화 되돌리기 줄이 휴대폰 운영진의 드래프트 입장 전 화면과 경기 진행 요약에도 보이게 함 (전에는 드래프트 방 안에서만 보였음)"]],
  ["0.6.124", "2026.12.16", ["드래프트 초기화 되돌리기: 「드래프트 다시하기」·「처음부터 다시」·이전 단계로 되돌리기를 하기 전 팀 구성을 자동으로 남겨 두고, 드래프트 화면 위 「초기화 되돌리기」로 한 번에 돌아감 (예전에 지워진 경기는 채팅의 지명 기록으로 다시 만듦)"]],
  ["0.6.123", "2026.12.14", ["다음 경기 카드: 밤 날씨의 달 그림이 D-day 숫자와 겹치던 것 — 달 그림은 빼고 별만 (날씨 칩에 🌙 표시)"]],
  ["0.6.122", "2026.12.14", ["홈 다음 신청: 맨 위 경기가 아직 신청 중이어도 그다음 경기(UPCOMING 카드 · 아래 신청 바의 오픈 카운트다운)가 보이게 (12.16 신청 중 · 12.17 오픈 예정처럼 신청 기간이 겹칠 때 12.17이 안 보이던 문제)", "아래 신청 바: 맨 위 경기 → 그다음 경기 순서로, 내가 아직 신청 안 한 첫 경기를 보여 줌"]],
  ["0.6.121", "2026.12.11", ["[운영진] 구장 예약자 · 경기 운영자 · 공당 · 물당 · 주차 당첨 · 주장 이름 옆 ×를 누르면 바로 빠짐", "[운영진] 경기 운영자를 신청 마감 전에도 미리 지정할 수 있음"]],
  ["0.6.120", "2026.12.11", ["운영진으로 지정된 회원은 숨김 보기 대신 일반 운영모드로 들어감"]],
  ["0.6.119", "2026.12.11", ["경기 운영자 지정을 취소한 뒤 예약자 · 운영자 창에서 저장하면 운영자가 다시 들어가던 문제 수정"]],
  ["0.6.118", "2026.12.11", ["신청 마감 전이라도 이미 지정된 공당 · 물당 · 경기 운영자를 취소할 수 있음"]],
  ["0.6.117", "2026.12.09", ["앱을 열 때 로딩 화면에 배경 사진이 다시 보임"]],
  ["0.6.116", "2026.12.09", ["경기 탭에 「다가오는 경기 · 월간 일정」 하위 메뉴 추가 · 월간 달력에서 내가 신청한 날 ✓ 표시, 그달 경기·내 신청 횟수 요약"]],
  ["0.6.115", "2026.12.08", ["물당 영수증 등록 창이 다시 뜸 (2026년 경기 정산을 끄면서 함께 숨겨졌던 문제) · 홈 안내 · 경기 카드에서 등록 가능"]],
  ["0.6.114", "2026.12.08", ["크게 보기 스코어 숫자를 2배로 · 팀명도 조금 크게 (가로 화면)"]],
  ["0.6.113", "2026.12.08", ["크게 보기 스코어 카드 높이를 2배로 (가로 화면)"]],
  ["0.6.112", "2026.12.08", ["시간을 플립 시계 모양으로 (숫자 카드 · 바뀔 때 넘어가는 효과)", "시간 숫자: 흰색 · 각지고 두꺼운 글꼴", "크게 보기 스코어 카드: 점수 · 팀명 세로 가운데 정렬"]],
  ["0.6.111", "2026.12.08", ["크게 보기 배경: 검은 바탕에 은은한 줄무늬 · 점무늬 · 가운데 빛", "시간 숫자를 개나리색으로"]],
  ["0.6.110", "2026.12.08", ["점수판 팀 칸 꾸밈: 팀 색 그라데이션 · 가는 사선 줄무늬 · 바깥쪽 점무늬 · 광택 · 엠블럼 워터마크 (경기모드 · 크게 보기)"]],
  ["0.6.109", "2026.12.08", ["가상 테스트를 끝내면 예약된 휘슬 · 알림을 모두 취소 (끝낸 뒤에도 휘슬이 울리던 문제)", "크게 보기: 팀 칸을 원래 팀 색 배경으로, 스코어는 바깥쪽 · 팀명은 가운데 쪽", "크게 보기: 스코어 칸을 낮추고 시간을 훨씬 크게"]],
  ["0.6.108", "2026.12.08", ["경기모드 점수판 · 크게 보기: 전광판 느낌으로 (검은 판 · 은은하게 빛나는 숫자 · 팀 색 띠)", "크게 보기: + 골 · − 버튼 없애고 아래 줄을 스코어 · 팀명 · 일시정지 · 종료 · 팀명 · 스코어 순으로 — 팀 칸을 누르면 득점자 선택", "크게 보기: 아래에 팀별 득점자 목록 (✕로 골 취소)", "시계: 숫자마다 고정 칸이라 시간이 바뀌어도 숫자 자리와 가운데 : 위치가 그대로"]],
  ["0.6.107", "2026.12.08", ["경기모드 크게 보기: 아래 떠 있는 메뉴 숨김", "경기모드 크게 보기에서도 + 골을 누르면 득점자 선택 창이 점수판 위에 뜸 (선수 · 자책골 선택)"]],
  ["0.6.106", "2026.12.08", ["[운영진] 가상 테스트 › 경기모드: 대진 · 경기 시간을 정해도 다시 대진 고르기로 돌아가던 문제 수정 → 경기 시작 · 골 기록 · 크게 보기까지 그대로 해 볼 수 있음"]],
  ["0.6.105", "2026.12.08", ["나이트 피치 · 화이트: 포인트 색을 아쿠아에서 바이올렛으로 (버튼 · 강조 글씨 · 선택 표시 · 하단 메뉴 등) — 크리스마스는 그대로"]],
  ["0.6.104", "2026.12.08", ["나이트 피치: 배경을 한 톤 어둡게 하고 카드마다 얇은 밝은 선 + 그림자로 경계를 또렷하게", "화이트: 배경을 조금 진하게, 흰 카드에 선명한 테두리 + 부드러운 그림자", "날씨 효과(안개 · 구름)가 카드를 뿌옇게 덮지 않게 은은하게", '화이트: 오늘 경기 "전체 팀" 버튼과 경기 결과 점수가 흰 글씨라 안 보이던 것 수정']],
  ["0.6.103", "2026.12.08", ["MY: 맨 아래 안내(i)를 앱 버전 오른쪽으로 옮겨서 페이지 스크롤이 생기지 않게"]],
  ["0.6.102", "2026.12.08", ["MY: 내 정보의 차량번호 · 연락처 · 생년월일을 한 줄 칸으로 — 누르면 팝업에서 입력", "MY: 화면 · 소리를 테마와 소리로 나누고 알림 · 테마 · 소리를 한 줄 칸으로 — 누르면 팝업에서 설정"]],
  ["0.6.101", "2026.12.08", ["MY › 화면 · 소리: 크리스마스 기간에도 나이트 피치 · 화이트 · 크리스마스 테마를 직접 고를 수 있음 (고르기 전에는 크리스마스가 기본)"]],
  ["0.6.100", "2026.12.08", ["팀 구성 카드: 게스트도 주장처럼 이름 칸 오른쪽 끝에 노란 G 띠로 표시, 주장 C · 게스트 G 띠를 가는 대각선으로"]],
  ["0.6.99", "2026.12.08", ["[운영진] 모바일 회원 관리: 표 대신 이름 · 회원 유형 · 상세보기만 보이는 목록으로 — 상세보기를 누르면 생년월일 · 연락처 · 메모 · 로그인 · 출석을 보고 바로 고침", "MY › 내 정보: 연락처 · 생년월일을 직접 입력해서 저장 (운영진 회원 관리에 그대로 반영)", "차량번호를 저장할 때 운영진이 적어 둔 연락처 · 메모가 지워지던 문제 수정"]],
  ["0.6.98", "2026.12.08", ["드래프트 팀 색 고르기 · 팀 색 바꾸기 팝업 · 팀 공지 팀 색 줄 · 드래프트 입장 주장 카드도 팀 카드와 같은 디자인으로 (그라데이션 + 엠블럼 무늬)"]],
  ["0.6.97", "2026.12.08", ["기록 › 경기 결과: 득점자가 없는 경기도 같은 카드 모양(득점자 칸 포함)으로 표시", "PC: 경기 카드를 화면 끝까지 늘리지 않고 알맞은 고정 크기로, 득점자가 많으면 카드 안에서 스크롤"]],
  ["0.6.96", "2026.12.08", ["기록 › 경기 결과: 경기 카드 높이를 화면에 맞춰 고정하고, 득점자가 많으면 득점자 칸만 터치·휠로 스크롤 (전체 페이지 스크롤 없음)"]],
  ["0.6.95", "2026.12.08", ['[운영진] 설정 › 연습·샘플 → "가상 테스트": 연습 경기를 서버에 만들지 않고, 이 기기 화면 안에서만 신청 · 도우미 · 드래프트 · 팀원조정 · 경기모드 화면을 띄워 눌러 봄. 바꾼 내용은 저장되지 않고 다른 사람에게 보이지 않음. 위쪽 노란 줄의 "끝내기"로 종료']],
  ["0.6.94", "2026.12.08", ['[운영진] 설정 › 운영에서 "서비스 상태(베타테스트 중)"와 "기록실 개인 순위 방식" 항목 삭제 (지금 적용된 상태 그대로 유지: 베타 기능 사용 · 순위는 승점)']],
  ["0.6.93", "2026.12.08", ['휴대폰 운영 모드 드래프트: 한 화면에 다 담기 어려워 입장 카드만 먼저 보여 주고, "드래프트 입장"을 누르면 상단·하단 메뉴 없이 드래프트 전용 화면으로 전환 (‹ 로 돌아오기)']],
  ["0.6.92", "2026.12.08", ["휴대폰 드래프트 화면: 화면 세로가 짧을 때 가운데 경기장(카드 뽑기 · 선수 고르기)이 납작하게 눌리던 것 → 팀 칸 빈 공간을 줄여 경기장 높이 확보"]],
  ["0.6.91", "2026.12.08", ["팀 구성 카드: 휴대폰에서 주장 C 띠가 이름을 가리던 것 → 띠를 오른쪽 끝에 작게, 이름은 가운데에 다 보이게"]],
  ["0.6.90", "2026.12.08", ["기록 1~3위 시상대 카드 세로를 줄여 아이폰에서 스크롤 없게"]],
  ["0.6.89", "2026.12.08", ["기록 4탭 위 1~3위: 예전 시상대(육각 카드) 디자인으로 되돌림 · 출석 현황에도 1~3위 (회원 비공개일 때는 ?로)"]],
  ["0.6.88", "2026.12.08", ["운영모드에서도 위 오른쪽 알림 아이콘이 보임 (운영 토글 오른쪽)"]],
  ["0.6.87", "2026.12.08", ["설정 토글(알림 · 휘슬 등): ON/OFF 글자 오른쪽에 스위치, 칸 오른쪽 끝에 맞춤"]],
  ["0.6.86", "2026.12.08", ["권한: 마스터는 마스터 계정만"]],
  ["0.6.85", "2026.12.08", ["권한 정리: 마스터 = 앱의 모든 기능 열람·수정 · 운영진 = 운영모드 추가 · 나머지 회원(특별회원 포함) = 일반 모드만"]],
  ["0.6.84", "2026.12.08", ["운영모드 아래 메뉴(휴대폰 · 태블릿): 아이콘 위, 이름 아래 두 줄로 — 가로로 꽉 차 보이던 것 정리"]],
  ["0.6.83", "2026.12.08", ["운영모드 토글을 위 오른쪽 알림 아이콘 왼쪽으로 (운영모드 중에는 종료 버튼 대신 ON 토글) — MY 화면의 운영모드 칸은 뺌"]],
  ["0.6.82", "2026.12.08", ["MY 운영모드 토글: 운영모드를 켠 상태에서도 보이고(ON), 끄면 회원 화면으로"]],
  ["0.6.81", "2026.12.08", ["팀 구성 카드 · 드래프트 자리 카드 위쪽 팀 색 부분을 홈 내 팀 카드와 같은 디자인으로 (그라데이션 + 엠블럼 무늬)", "팀·도우미: 화면에는 1~6 카드마다 정한 결과만 같은 크기로 보이고, 카드를 누르면 팝업에서 세부 설정 (팀 구성 → 3팀 풀리그처럼 결과만)", "드래프트 자리 카드(BLACK 등 어두운 팀): 팀 이름 칸 흰 선과 카드 테두리가 겹치던 것 정리 → 둥근 테두리 하나만"]],
  ["0.6.80", "2026.12.08", ["MY: 운영모드를 쓸 수 있는 계정은 알림 왼쪽에 운영모드 토글 (운영모드 · 알림 · 화면/소리 한 줄) — 내 정보 옆 운영모드 버튼은 토글로 대신", "다음 경기 카드: 신청 단계(오픈 → 마감 → 팀 발표)를 장소 · 정원 오른쪽에 (PC)", "PC: 위 타이틀 · 앱 설치 · 알림을 본문 카드와 같은 가로 폭으로", "오늘 경기 카드 전체 팀 버튼을 배경과 구분되게 (밝은 테두리)", "MY: 알림 · 화면/소리 칸 높이 맞춤", "경기 결과 스코어보드: 날짜 · 시간 빼고, 두 팀 점수 모두 흰색", "게스트: 이름 뒤 (게) 대신 이름 오른쪽에 노란 G 아이콘 (팀 구성 · 명단 등 모든 화면)", "팀 구성 카드: 이름은 모두 가운데 · 주장은 이름 칸 오른쪽에 팀 색 대각선 띠로 C 표시"]],
  ["0.6.79", "2026.12.08", ["신청 당일 · 신청 기간: 아래 메뉴 바로 위에 신청 바가 떠 있음 — 오픈 전엔 남은 시간, 오픈 후엔 신청하기 버튼 (내가 신청하면 사라짐)", "다음 경기 카드의 “신청 오픈까지” 칸 삭제, 신청 칸은 떠 있는 신청 바로 대신", "아이폰 첫 화면 스크롤 없이 (오늘 · 다음 경기 카드 + 신청 바)", "순위 카드: 순위 배지 오른쪽에 팀 · 이름 (경기 결과 스크롤 없이)", "MY: 알림 · 화면/소리를 한 줄에, 최근 5경기 카드를 누르면 내 경기별 기록 전체 팝업 (아래 표 삭제)", "아이폰 프로 · 아이폰 15 크기에서 모든 회원 화면 세로 스크롤 없음", "날씨를 상자 없이 오른쪽 정렬 (오늘 · 다음 경기 카드 오른쪽 끝 맞춤)", "D-day를 날짜 오른쪽으로"]],
  ["0.6.78", "2026.12.08", ["오늘 경기 카드: 팀원 이름표를 알맞은 크기로 오른쪽 정렬 (6명 이하 3명씩, 7~8명 4명씩 2줄)", "전체 팀 · 경기 현황 버튼을 작게 줄여 구장 줄 오른쪽에 (날씨와 겹치지 않게)"]],
  ["0.6.77", "2026.12.08", ["오늘 경기 카드 다시 배치: 위 시간 · 킥오프까지 · 장소, 오른쪽에 전체 팀 · 경기 현황 정사각 버튼 나란히, 아래 내 팀(왼쪽 팀 이름 · 오른쪽 팀원 3칸씩)"]],
  ["0.6.76", "2026.12.08", ["오늘 경기 카드: 왼쪽 시간 · 장소, 오른쪽 내 팀(이름 작게) · 그 아래 전체 팀 / 경기 현황 버튼 — 카드 높이 줄임", "홈에서 지난 경기 카드 삭제 (오늘 · 다음 경기까지만)", "기록 4화면을 아이폰 한 화면 안에: 카드 높이 줄이고, 나의 기록의 경기별 기록은 가로 한 줄로 밀어서 보기", "앱처럼: 글자 선택 · 화면 확대/축소 막음 (입력칸은 그대로)"]],
  ["0.6.75", "2026.12.08", ["기록 4화면 구성 통일: 맨 위 1 · 2 · 3위 카드 → 나의 기록 → 전체 순위 보기 버튼(누르면 팝업)", "출석 현황 · 개인 승점 · 득점 순위도 1~3위를 금 · 은 · 동 색 카드로", "PC 회원 화면(홈 · 기록 · MY · 경기 현황)을 모두 모바일처럼 세로 한 줄로 (폭 760px 가운데) — 운영모드만 PC 넓은 화면 그대로", "경기 결과 PC: 오른쪽 경기 카드(득점자)가 잘리던 문제 해결"]],
  ["0.6.74", "2026.12.08", ["경기 결과: 맨 위 우승 카드 삭제 (팀 순위부터 바로 보임)", "팀 순위 1 · 2 · 3위를 우승 카드처럼 팀 색 카드로 (순위 · 팀 이름 · 승점 · 전적)"]],
  ["0.6.73", "2026.12.08", ["경기 결과: 팀 순위를 1 · 2 · 3위 가로 한 줄로, 승점은 팀 이름 아래에", "개인 득점 · 팀 구성은 버튼으로 바꾸고 누르면 팝업으로 보기"]],
  ["0.6.72", "2026.12.08", ["다음 경기 카드: 신청 일정은 좁게 왼쪽, 신청 버튼(오픈 전엔 남은 시간)은 오른쪽에", "내 팀 칸을 더 촘촘하게 줄임", "비 · 이슬비 · 눈 효과가 무작위로 떨어지도록"]],
  ["0.6.71", "2026.12.08", ["크리스마스 테마: 맨 위 장식 띠가 앱 설치 · 알림 버튼 아래쪽과 겹치던 것 수정"]],
  ["0.6.70", "2026.12.08", ["홈: 내 시즌 기록 카드 삭제", "오늘 경기의 내 팀 칸 여백 축소 (내용 높이만큼만)"]],
  ["0.6.69", "2026.12.08", ["홈을 경기 하나 = 카드 하나로 정리: 오늘 경기 카드 안에 시간 · 킥오프까지 남은 시간 · 구장 · 내 팀 · 버튼을 한 번에", "내 팀: 팀 색 이름을 크게, 그 아래에 팀원 이름", "다음 경기 카드: 날짜 · 구장 · 정원 먼저, 그 아래 신청 일정(오픈 → 마감 → 팀 발표)과 남은 시간 또는 신청 버튼", "다가오는 경기 목록 대신 지난 경기 카드(팀 순위 · 내 팀 결과 · 득점왕, 누르면 경기 결과)"]],
  ["0.6.68", "2026.12.08", ["PC 홈: 다음 신청 카드 아래 빈 공간에 그 경기 정보(날짜 · 구장 · 회차 · 정원 · 신청 오픈까지 남은 시간)와 신청 일정(오픈 → 마감 → 경기) 표시", "하단 메뉴(경기 · 기록 · MY): 아이콘을 함께 보여주고, 지금 메뉴는 테마 강조색으로 채워 또렷하게"]],
  ["0.6.67", "2026.12.07", ["크리스마스 테마 바탕을 초록 대신 짙은 밤 네이비로 (빨강 · 금색 포인트 · 크리스마스 띠 · 눈은 그대로)"]],
  ["0.6.66", "2026.12.07", ["[운영진] 경기 진행 단계 띠: 모든 단계 이름을 항상 표시, 지금 단계만 굵게 강조하고 나머지는 흐리게 · 단계 사이 연결선 (끝난 구간은 포인트 색)"]],
  ["0.6.65", "2026.12.07", ["홈 다음 경기 카드 날씨: 예전 앱처럼 카드 안에서 움직이는 날씨(구름 · 비 · 눈 · 뇌우 · 안개, 밤에는 별 · 달)와 날씨 칩(날씨 · 기온 · 강수확률)으로 되돌림"]],
  ["0.6.64", "2026.12.07", ["크리스마스 테마는 12.25까지만: 12.26 0시부터 테마 선택은 나이트 피치 · 화이트만, 크리스마스를 쓰던 기기는 나이트 피치로 (기존 주소 · v2 모두)"]],
  ["0.6.63", "2026.12.07", ["오류 수정: 홈에서 “처리 중 오류: Can't find variable: ytParse” — 0.6.60 정리 때 잘못 지운 경기 영상 제목 해석 함수 복구"]],
  ["0.6.62", "2026.12.07", ["기존 앱 주소(/system/)도 v2로 업데이트: 12.25까지는 크리스마스 테마만, 12.26부터 나이트 피치 · 화이트도 선택 가능", "예전 앱(0.5.31)은 /system/v1.html 에 보관"]],
  ["0.6.61", "2026.12.07", ["테마 정리: 나이트 피치 · 화이트 · 크리스마스 3가지 (모두 같은 레이아웃) — 설정 → 내 정보 → 화면·소리에서 선택", "화이트: 밝은 바탕 · 흰 카드 · 아쿠아 포인트", "크리스마스: 숲색 바탕 · 빨강/금색 포인트 · 위쪽 크리스마스 띠 · 눈 내리는 효과", "예전 라이트 글래스 · 크리스마스 테마 삭제 (쓰던 기기는 나이트 피치로)"]],
  ["0.6.60", "2026.12.07", ["전체 점검: 쓰지 않는 함수 14개 정리, 변경 기록 문구 간결체로 통일, 맞춤법(셋팅→세팅)", "PC 드래프트·팀 조정: 채팅 입력줄을 다음 단계 바와 한 줄로, 드래프트 판은 화면 높이에 맞춰 축소, 드래프트 다시하기를 버튼 줄로 옮김", "운영 할 일: 지금 할 일 · 다가오는 경기(단계·신청 인원) 2단 구성", "설정 운영·연습 탭 두 단 균형 배치, 알림·일정 상세·팀 공지 화면도 PC에서 페이지 스크롤 없이", "경기 진행 출석 체크 팀 이름을 색 점 + 흰 글씨로 (어두운 팀 색 대비 개선)", "숨김 라벨 때문에 생기던 불필요한 페이지 스크롤 제거"]],
  ["0.6.59", "2026.12.07", ["모서리 더 각지게: 큰 박스 16→10px · 버튼·입력 12→8px · 배지 8→6px · 아래 메뉴 18→12px"]],
  ["0.6.58", "2026.12.07", ["[마스터] 공당·물당 처리 기록: 뽑기 · 다시 뽑기 · 직접 추가/제외 · 물품 재배정 · 추천 채우기를 누가 언제 했는지 남기고, 경기 진행 화면 공당·물당 카드의 “🔒 처리 기록”에서 확인 (마스터 계정만 보임)"]],
  ["0.6.57", "2026.12.07", ["운영진 출석 관리 PC: 왼쪽 단에 관리 · 시즌 요약 · 경기별 출석 인원 (오른쪽 치우침 해소)", "표가 화면에 다 들어가면 표 안 스크롤을 만들지 않음 (탈퇴·제명 표 등)", "표 관리 칸 줄 어긋남 수정"]],
  ["0.6.56", "2026.12.07", ["순위 화면 PC: 두 단 높이를 왼쪽 내용 끝에 맞추고 오른쪽 순위 목록은 그 안에서 스크롤"]],
  ["0.6.55", "2026.12.07", ["순위 화면 내 기록 카드: 빈 공간 대신 경기별 기록 목록 표시 (PC는 카드 안에서 스크롤)"]],
  ["0.6.54", "2026.12.07", ["PC 2단 아래 끝 맞춤: 경기 결과는 왼쪽 팀 구성 끝에 오른쪽 득점 목록 끝을 맞춤 · 순위 화면은 왼쪽 내 기록 카드를 오른쪽 목록 끝까지"]],
  ["0.6.53", "2026.12.07", ["PC 2단: 화면에 자리가 있으면 내용보다 5% 여유 있게 영역을 잡아 왼쪽 단 스크롤 없앰 · 아래 여백을 메뉴 높이에 맞춤"]],
  ["0.6.52", "2026.12.07", ["경기 결과 PC: 팀 구성 카드는 내용 높이만큼 · 오른쪽 득점 목록을 왼쪽 단 높이에 맞춰 줄이고 스크롤"]],
  ["0.6.51", "2026.12.07", ["켜기·끄기 스위치를 둥근 사각형으로 (바탕 8px · 손잡이 6px)"]],
  ["0.6.50", "2026.12.07", ["모서리 곡률 통일: 카드·패널 16px · 버튼·입력·칸 12px · 작은 배지 8px · 엠블럼·아이콘은 원형"]],
  ["0.6.49", "2026.12.07", ["상단 로고·버튼을 본문 좌우 끝과 같은 선에 정렬 (PC·태블릿·모바일)", "카드 안 표 첫 칸·끝 칸 안쪽 여백 14px", "홈 PC 폭을 다른 화면과 통일", "경기별 결과를 스코어보드 형식으로: 팀 이름 · 팀 엠블럼 · 점수 · 경기종료 / 아래 칸 나눠 득점자", "팀 색 점 대신 팀 색 원 + 클럽 엠블럼", "경기 결과 PC: 왼쪽 우승·팀 순위·팀 구성 · 오른쪽 경기별 결과·득점"]],
  ["0.6.48", "2026.12.07", ["화면 점검 수정: 아래 고정 바(다음 단계·채팅) 자리 여백이 이중으로 잡혀 생기던 빈 공간 제거 (PC·모바일)", "모바일 홈 경기 카드 안쪽 여백 통일", "팀·도우미 공당·물당 카드의 빈 안내문 자리 제거", "운영 할 일 하나일 때 카드 전체 폭", "PC 경기 진행 화면: 신청 명단 표·팀·도우미 카드가 화면 높이에 맞게 표시"]],
  ["0.6.47", "2026.12.07", ["경기 결과 PC: 팀 순위 박스와 경기별 결과 박스를 같은 높이로"]],
  ["0.6.46", "2026.12.07", ["경기 결과 PC: 남는 높이를 팀 순위 1~3위 줄이 나눠 가짐 (글씨 크게) · 경기별 결과 칸은 내용만큼"]],
  ["0.6.45", "2026.12.07", ["PC: 전체 화면 스크롤 없이 한 화면에 — 2단은 두 열 높이 같게, 긴 목록(득점자 · 순위 · 시즌 기록 표 등)만 그 안에서 스크롤", "MY · 운영 설정 PC 2단 (왼쪽 내 정보·시즌 기록 · 오른쪽 알림·화면·버전)", "낮은 PC 화면: 홈 카드·달력 칸 높이 자동 축소", "기록 시트 원본 링크는 운영모드에서만", "유튜브 버튼 재생 아이콘 가운데 정렬"]],
  ["0.6.44", "2026.12.07", ["상단 오른쪽 알림 버튼 왼쪽에 앱 버전 표시"]],
  ["0.6.43", "2026.12.07", ["PC 화면 정리: 상단 여백 62 → 16px, 홈·할 일 폭을 다른 화면과 통일", "기록(출석 · 개인 승점 · 승률 · 득점) PC 2단: 왼쪽 시상대·내 기록(고정) · 오른쪽 순위 목록", "경기 결과 PC 2단: 왼쪽 우승·팀 순위·경기별 결과 · 오른쪽 득점·팀 구성", "MY · 운영 설정 PC 2단 배치", "일정 메뉴: 달력/목록 탭과 오른쪽 버튼 겹침 해결", "운영 할 일 PC: 지금 할 일 카드 왼쪽 · 나머지 목록 오른쪽"]],
  ["0.6.42", "2026.12.07", ["신청 카드 높이 축소: 카드 안 이중 테두리 제거, 고정 높이 해제, PC는 오픈 시각과 버튼 가로 배치", "PC 홈: 내 팀 카드 늘리지 않음 · 2줄 높이 274 → 124", "신청 오픈 전 버튼은 시각만 (13:00 Open · 정원 18명)"]],
  ["0.6.41", "2026.12.07", ["PC 홈: 왼쪽 = 다음 경기(경기 카드 · 내 팀 · 경기 현황), 오른쪽 = 지난 경기·시즌 기록 · 다음 신청"]],
  ["0.6.40", "2026.12.07", ["PC 홈: 2줄 배치 — 1줄 다음 경기(경기 카드 · 내 팀/신청 상태), 2줄 지난 기록 · 다음 신청, 같은 줄 높이 같게", "내 미션에서 주차 제외 (공 당번 · 물 당번만)"]],
  ["0.6.39", "2026.12.07", ["신청 오픈 전 카드: 정원을 버튼 안에 넣고 아래 안내 줄 삭제", "PC 홈: 왼쪽·오른쪽 열 아래 끝 높이 맞춤"]],
  ["0.6.38", "2026.12.07", ["시각 안내를 짧게: ○○에 열림 → ○○ Open, 신청이 마감됨 → 신청 마감"]],
  ["0.6.37", "2026.12.07", ["화면 문구를 간결한 종결로 통일 (~해요 → ~함 · ~됨 · ~기) · 확인 질문(~할까요?)은 유지"]],
  ["0.6.36", "2026.12.07", ["홈 경기 당일: 내 경기 순서 카드 제거 (경기 현황에서 확인)"]],
  ["0.6.35", "2026.12.07", ["유니폼 이름: 모두 같은 글씨 크기 · 유니폼 안에만 표시 (긴 이름은 가로로만 좁힘)", "게스트: 이름의 (게) 대신 왼쪽 어깨 G 견장 · 선택 취소 ✕는 오른쪽 어깨 동그라미", "운영 단계 막대: 완료 체크를 아이콘으로 바꾸고 글씨 대비 높임", "나이트 피치: 공통 화면에 남아 있던 라임·초록 포인트를 아쿠아로 통일 · 일정 달력 칸 글씨 대비 개선"]],
  ["0.6.34", "2026.12.07", ["흐름 재정립 반영 — 회원: 신청 → 확정 → 경기 당일 → 결과, 운영진: 준비 → 모집 → 팀 → 경기·정산", "회원 홈: 신청 후 마감 후 취소 안내 · 경기 당일 킥오프 카운트다운 · 내 미션(당번·주차) · 내 경기 순서 · 경기 후 3일간 내 결과 카드(팀 순위 · 승점 · 내 골 · 시즌 순위 변화 · 오늘의 득점왕)", "신청 마감 결과 알림 자동 발송 (선발 · 대기, 한 번만)", "운영 할 일: 4단계 막대 + 지금 할 일 카드", "경기 추가: 같은 요일 매주 반복 4 · 8 · 12주 선택", "팀·도우미 단계: 추천으로 채우기 (운영자 · 주장 · 자원한 당번, 빈자리만)", "운영비 정산 4단계 → 2단계 (지출 확인 / 금액 확정 · 입금)"]],
  ["0.6.33", "2026.12.07", ["PC 홈 배치: 왼쪽 열 경기 카드 · 내 시즌 카드 · 다가오는 경기, 오른쪽 열 내 팀 · 신청 — 빈 공간 제거"]],
  ["0.6.32", "2026.12.07", ["이전에 저장된 테마(라이트 글래스 · 크리스마스)를 나이트 피치로 한 번 전환 — 이후 설정에서 다시 선택 가능"]],
  ["0.6.31", "2026.12.07", ["나이트 피치 테마 적용 (기본): 네이비 바탕 · 톤다운 아쿠아 #2E8F8D 포인트 · 테두리 없는 평평한 면", "홈: 내 시즌 카드 (금색 카드 · 승점 순위 · 누르면 개인 승점)", "개인 승점 · 득점 순위: 1~3위 시상대 카드", "설정 테마: 나이트 피치 / 라이트 글래스 / 크리스마스"]],
  ["0.6.30", "2026.12.07", ["경기모드 전체화면 재점검: 시계 숫자와 위쪽 버튼 겹침, 팀 이름 잘림(Y.. · BL...), 세로 화면 제목 잘림, 점수와 팀 이름 겹침 수정", "알림은 켜기 · 끄기만: 예전에 항목별로 꺼 둔 알림도 켜진 상태면 모두 받음"]],
  ["0.6.29", "2026.12.03", ["드래프트 참관자 기능 삭제 (지정 메뉴 · 참관 입장 모두)", "운영 메뉴: 신청 안내 글 삭제, 알림 보내기 → 알림, 경기별 입출금 → 정산", "설명 문구 정리: 사다리 안내 · 선수 맞바꾸기 안내 · 골 입력 안내 · 신청 현황 순서 안내 등 삭제"]],
  ["0.6.28", "2026.12.03", ["운영모드 아래 플로팅 메뉴를 한 줄로: 할 일 · 일정 · 경기 · 운영 · 회원 · 설정 (하위 메뉴 줄 없앰)"]],
  ["0.6.27", "2026.12.03", ["운영모드 정리: 경기 진행 화면의 지금 할 일 안내 카드, 할 일 화면의 일정 · 경기 진행 · 운영 바로가기 목록을 없앰 (아래 플로팅 하위 메뉴로 이동)"]],
  ["0.6.26", "2026.12.03", ["PC 화면: 휴대폰 화면 틀을 없애고 넓은 화면 그대로 활용 (홈 · 운영 할 일은 왼쪽/오른쪽 두 칸)", "PC에서도 위쪽 전구 줄 없이, 메뉴는 앱처럼 아래 플로팅 바로"]],
  ["0.6.25", "2026.12.03", ["접속 오류 수정: 0.6.23에서 바꾼 앱 불러오기 방식이 아이폰 · 맥 사파리에서 멈출 수 있어 원래 방식으로 되돌림"]],
  ["0.6.24", "2026.12.03", ["운영모드: 할 일 · 일정 · 경기 진행 · 운영 화면에서는 아래 플로팅 메뉴 위에 일정 · 경기 진행 · 운영 하위 메뉴가 함께 보임"]],
  ["0.6.23", "2026.12.03", ["PC로 접속하면 휴대폰 앱과 똑같은 화면을 가운데에 띄움: 위쪽 전구 줄 · 위쪽 메뉴 없이 하단 메뉴로"]],
  ["0.6.22", "2026.12.03", ["모서리 곡률 마무리: 작은 배지 · 상태 라벨 · 칩 · 단계 버튼까지 전부 6으로 (토글 스위치 · 색 점만 원형)", "배경을 한 단계 더 어둡게", "홈 내 팀 카드: 팀 이름 오른쪽에 팀원, 인원 수 표시 없앰, 칩을 작게 해서 카드 높이 줄임"]],
  ["0.6.21", "2026.12.03", ["홈 주차 · 공 당번 · 물 당번 · 캘린더 타일: 신청 · 신청함 같은 글자를 빼고 아이콘 + 이름만. 신청하면 금색 박스 + 체크 표시"]],
  ["0.6.20", "2026.12.03", ["홈 내 팀 카드: 공 당번 · 물 당번 · 주차를 글자 대신 아이콘(공 · 물병 · P)으로, 팀원 모두에게 표시"]],
  ["0.6.19", "2026.12.03", ["홈 내 팀 카드: 주장은 글자 대신 C 배지, (나) 표시는 빼고 내 이름은 흰 칩으로만 구분"]],
  ["0.6.18", "2026.12.03", ["신청 후 홈 정리: 신청자 수 · 신청 취소 버튼을 선발 카드 오른쪽에, 주차 · 공 당번 · 물 당번 · 캘린더는 가로 한 줄 타일로 (스크롤 없이 한 화면)"]],
  ["0.6.17", "2026.12.03", ["크리스마스 테마 톤다운: 배경 초록 · 빨강 버튼 · 금색 글자 채도를 한 단계 낮추고 보케 조명도 은은하게"]],
  ["0.6.16", "2026.12.03", ["전체 화면 점검: 카드 · 버튼 · 입력칸 모서리 곡률을 6으로 통일 (둥근 배지 · 토글만 예외)", "경기 진행 단계 표시줄: 6단계가 한 줄에 다 들어감 (지금 단계만 이름 표시)", "경기모드 위쪽: 카드 여백 추가, 경기 선택칸이 잘리지 않게 한 줄 전체로", "달력 알림 아이콘이 날짜 숫자와 겹치지 않게, 팀 구성 카드 설명 두 줄 정리", "회원 화면 시트가 아래 메뉴까지 덮고, 자동 알림 시간 입력칸 · 채팅 입력칸 글자가 잘리지 않게"]],
  ["0.6.15", "2026.12.03", ["경기 진행 중에도 아래 할 일 · 회원 · 설정 메뉴가 다시 보임. 다음 단계 버튼 · 채팅 패널은 메뉴 바로 위에 한 덩어리로 붙음"]],
  ["0.6.14", "2026.12.03", ["경기 진행 화면 간결하게: 진행 중에는 아래 메뉴를 숨기고(위 종료로 나가기) 다음 단계 버튼 · 채팅을 한 패널로 합침", "위 단계 표시줄을 낮고 촘촘하게 줄임"]],
  ["0.6.13", "2026.12.03", ["운영 경기 진행 화면 정리: 단계 표시줄이 화면 맨 위에 고정되고 불투명해져 내용과 겹치지 않음", "아래 버튼 줄 · 채팅 입력줄도 불투명 배경으로, 하단 메뉴 위에 차례로 쌓임"]],
  ["0.6.12", "2026.12.03", ["운영비 정산은 2027년 경기부터: 2026년 경기는 할 일 · 경기 진행 단계에서 정산을 빼고, 물당 구입 금액 등록 안내도 숨김"]],
  ["0.6.11", "2026.12.03", ["기록 경기별 결과: 위에 1~9 경기 버튼, 누른 경기만 크게 보임 (버튼 아래 색 줄 = 이긴 팀)"]],
  ["0.6.10", "2026.12.03", ["크리스마스 테마 채도 올리기: 더 진한 전나무 초록 배경, 선명한 빨강 버튼 · 금색 글자, 보케 조명 밝게"]],
  ["0.6.9", "2026.12.03", ["기록: 표 대신 간결한 카드 목록(순위 배지 · 큰 숫자 · 나의 기록 카드), 곡률 6 통일", "경기 결과: 날짜 이동 한 줄, 우승 팀 카드, 경기별 결과 한 줄씩", "상단 오른쪽은 알림 버튼(안 읽은 수 표시), MY 내 정보 제목 오른쪽에 운영모드 버튼", "알림 · 휘슬은 ON/OFF 토글 하나로", "아래 메뉴에 가려지던 고정 바·화면 끝 위치 맞춤, 경기모드 크게 보기에서 메뉴가 가리던 문제 수정"]],
  ["0.6.8", "2026.12.03", ["시안 원본 값 그대로: 글꼴(Noto Sans KR · Barlow Condensed), 유리판, 카드 크기·간격, 아래 메뉴", "신청 후: 신청자 · 캘린더 추가 · 신청 취소를 시안처럼 세로 목록으로", "날씨: 경기 카드 오른쪽에 큰 아이콘, 설명은 아래 작게 · 비/눈은 화면 배경에", "운영 할 일: 시안 카드 · 단계 막대", "크리스마스: 시안 숲 배경, 전구 줄 빼기"]],
  ["0.6.7", "2026.12.03", ["시안 그대로: 홈 경기 카드(큰 날짜 · 장소 아래 줄 · 날씨), 신청 링 · 선발 카드 크기, 지난 경기 · 당번 칸 빼기", "드래프트 방: 가로 축구장 + 팀 카드 + 맨 아래 채팅", "운영 할 일: 큰 제목, 바로가기는 아래로", "상단 바 글꼴, 알림 종은 안 읽은 알림 있을 때만"]],
  ["0.6.6", "2026.12.03", ["E안 상단 바: WD FUTSAL + 내 이니셜(MY), 운영모드는 MY에서 · 운영 중엔 종료", "하단 메뉴 경기 · 기록 · MY (일정은 홈 다가오는 경기의 전체 일정)", "드래프트 방: 상단 바(‹ 드래프트 · 회차 · 운영진 상태)만, 하단 메뉴 없이"]],
  ["0.6.5", "2026.12.03", ["전체 화면 E안 스타일: 섹션 제목 라벨 · 상단 하위 메뉴 유리 세그먼트", "기록실 경기별 결과 2칸 배치", "일정 달력 아쿠아 선택 · 신청 현황 순위 배지 대비 · 내 정보 프로필 한 줄"]],
  ["0.6.4", "2026.12.03", ["운영모드 하단 메뉴 3칸 (할 일 · 회원 · 설정), 일정 · 경기 진행 · 운영은 할 일 화면 위 바로가기로"]],
  ["0.6.3", "2026.12.03", ["세로 압축: 홈 경기 카드에 장소를 날짜 옆으로, 신청자·캘린더·신청 취소를 한 줄로, 주차·공당·물당 낮게", "운영 할 일 · 기록실 · 내 정보 여백 줄이기, 테마·휘슬 한 칸으로", "팝업 창 불투명하게 (뒤 글씨와 겹치지 않게)"]],
  ["0.6.2", "2026.12.03", ["운영모드 할 일 (E안): 경기마다 지금 단계와 진행 막대, 다음 달 일정 없으면 알림", "크리스마스 눈: 가까운 눈은 유리판 앞(선명), 먼 눈은 유리판 뒤(흐리게)", "유리판 테두리 반사광 · 기울기에 따라 움직이는 빛줄기"]],
  ["0.6.1", "2026.12.03", ["회원 홈을 E안 레이아웃으로: 경기 카드 · 신청 링 · 선발 카드 · 내 팀 카드 · 다가오는 경기", "하단 메뉴 유리 막대", "드래프트 잔디 밝게"]],
  ["0.6.0", "2026.12.03", ["v2: 기능별 파일 분리 + Vite 빌드, /v2/ 주소에서 기존 앱과 같은 데이터로 동작", "E안 라이트 글래스 디자인 (화이트 + 아쿠아 스플래시, 6px 모서리, 자이로 배경)", "크리스마스 테마 (다크 파인 글래스, 눈 효과) · 설정에서 누구나 테마 선택"]],
  ["0.5.25", "2026.12.02", ['드래프트 중 "서버 응답이 늦음/연결이 불안정함"로 선수 선택이 안 되던 문제: 폰이 잠들었다 깨거나 오래 켜 둔 화면에서 서버 연결이 멈춰 있던 경우. 저장이 늦으면 자동으로 서버에 다시 연결해서 한 번 더 시도하고, 앱으로 돌아올 때(30초 이상 지난 뒤)와 인터넷이 다시 연결될 때도 자동으로 다시 연결함 (새로고침하지 않아도 됨)', "같은 폰에서 앱을 두 개 이상 열어 둬도 저장이 막히지 않음"]],
  ["0.5.24", "2026.12.02", ["마스터 계정에 드래프트 진행 알림: 2명 뽑힐 때마다 순위 · 팀 · 이름, 드래프트 확정 뒤 팀별 결과", "모바일 드래프트 화면의 축구장도 PC처럼 가로로 보임", "드래프트 화면에서 채팅창이 맨 아래에 붙지 않고 위로 떠 있던 문제를 고침"]],
  ["0.5.23", "2026.12.02", ["드래프트가 시작되면(사다리로 순번이 정해지면) 마스터에게 알림이 감 (경기마다 한 번)"]],
  ["0.5.22", "2026.12.02", ["드래프트 화면(모바일 · PC · 운영모드)에서도 크리스마스 언덕 · 나무가 배경으로 보임 · 아래 채팅창에 가리지 않게 채팅창 바로 위에 깔림"]],
  ["0.5.21", "2026.12.02", ["크리스마스 언덕 · 나무를 다시 배경으로 돌림: 모든 화면(운영모드 포함)에서 카드와 버튼 뒤에 깔리고, 맨 아래까지 내리면 보임"]],
  ["0.5.20", "2026.12.02", ["크리스마스 테마의 눈 덮인 언덕 · 나무가 운영모드를 포함한 모든 화면 아래쪽에 낮게 깔림 (눌러도 아래 버튼이 그대로 눌리고, 맨 아래 내용은 여백을 둬서 가려지지 않음)"]],
  ["0.5.19", "2026.12.02", ["드래프트 화면의 축구장을 반쪽 그림 대신 전체 축구장으로 바꿈: 양쪽 페널티 박스 · 골 에어리어 · 골대 · 센터 서클 · 코너까지, 실제 축구장 비율(105:68)로 PC는 가로, 모바일은 세로로 보임", "크리스마스 테마의 눈 덮인 언덕과 나무가 PC 홈 화면에서도 보임"]],
  ["0.5.18", "2026.12.02", ["크리스마스 눈이 더 자연스럽게 내림: 가까운 눈은 크고 빠르고 살짝 흐리게, 먼 눈은 작고 느리게(원근감), 눈송이마다 흔들림이 달라서 반복 무늬가 보이지 않음 · 가끔 바람 방향이 바뀜"]],
  ["0.5.17", "2026.12.02", ["모바일 드래프트 탭(드래프트가 끝난 뒤 팀 카드 화면)도 팀원을 뽑은 순서대로 보임"]],
  ["0.5.16", "2026.12.02", ["드래프트 화면의 팀원은 뽑은 순서대로 보임. 팀 현황 · 경기 진행 등 다른 화면은 주장 다음 가나다순"]],
  ["0.5.15", "2026.12.02", ["용산 순위 계산에서 직전 용산 경기가 아직 진행 전이어도 인원이 확정(신청 마감·확정)됐으면 그 명단을 기준으로 함 (예: 12/8 순위는 12/3 확정 명단 기준)"]],
  ["0.5.14", "2026.11.30", ["시즌은 매년 1월 1일에 새로 시작함. 기록실 출석 현황 · 개인 승점(승률) · 득점 순위를 전체/올해/최근 3개월 대신 시즌(연도) 드롭다운으로 골라 봄 (기본은 올해 시즌)", "내 정보의 시즌 기록(출석률 · 골 · 팀 우승 · 승점)도 올해 시즌 기준"]],
  ["0.5.13", "2026.11.30", ["기록실의 출석 현황 · 개인 승점(승률) · 득점 순위에서 게스트를 뺌"]],
  ["0.5.12", "2026.11.30", ["개인 승점 · 승률 · 득점 순위는 앱 사용을 시작한 9월 22일 이후 경기만 셈", "경기 수는 내가 참가한 경기 수 (개인 승점과 득점 순위가 같음) · 득점 순위는 경기당 골, 승점은 경기당 평균 승점"]],
  ["0.5.11", "2026.11.30", ["개인 승점 · 승률 · 득점 순위의 경기 수를 앱으로 경기를 진행해 기록한 경기만 셈. 엑셀·시트로 결과를 올린 예전 경기는 득점자가 있어도 빠짐"]],
  ["0.5.10", "2026.11.30", ["개인 승점 · 승률 · 득점 순위 모두 득점자 기록이 있는 경기일만 셈 (득점자 없이 결과만 올린 예전 경기는 빠짐)", "개인 승점도 경기일 대신 경기 수(내 팀이 뛴 게임 수)로 보임: 3점/1점/0점/경기 수 · 득점 순위의 경기 수와 같음"]],
  ["0.5.9", "2026.11.30", ["득점 순위의 경기 수를 골 기록이 처음 있는 날부터 셈 (그 전 경기는 골 기록이 없어서 뺌)"]],
  ["0.5.8", "2026.11.30", ["득점 순위를 경기일 대신 경기 수(내 팀이 뛴 게임 수) 기준으로 바꿈: 골 · 경기 수 · 경기당 골, 골이 같으면 경기당 골이 높은 사람이 앞"]],
  ["0.5.7", "2026.11.30", ["득점 순위에서 도움을 뺌 (도움은 기록하지 않음). 골이 같으면 경기일당 골이 높은 사람이 앞"]],
  ["0.5.6", "2026.11.30", ["기록실에 득점 순위를 추가함: 골(자책골 제외) · 도움 · 경기일 · 경기일당 골, 전체 · 올해 · 최근 3개월로 볼 수 있고 이름을 누르면 날짜별 골이 보임 · 골이 같으면 도움이 많은 사람이 앞"]],
  ["0.5.5", "2026.11.30", ["개인 승점 순위표의 1위/2위/경기일 칸을 3점/1점/0점/경기일로 바꿈 (받은 승점별 경기일 수)"]],
  ["0.5.4", "2026.11.30", ["[운영진] 설정 › 운영에서 기록실 개인 순위 방식을 승점 · 승률 중에서 고를 수 있음 (기본 승점). 고른 방식이 기록실 탭과 내 정보 시즌 기록에 모든 회원에게 같이 적용됨"]],
  ["0.5.3", "2026.11.30", ["개인 승률을 개인 승점으로 바꿈: 경기일마다 팀 순위로 1위 3점 · 2위 1점 · 3위 0점 (2팀으로 한 날은 1위 3점 · 2위 0점), 공동 순위는 같은 점수", "승점 합계로 순위를 매기고, 같으면 1위 횟수 → 경기일당 평균 승점 순 · 이름을 누르면 날짜별 순위와 받은 승점이 보임", "내 정보 시즌 기록의 승률도 승점으로 바꿈"]],
  ["0.5.2", "2026.11.30", ["기록실에 개인 승률을 추가함: 경기를 끝까지 마친 날 우리 팀이 그날 1위(공동 1위 포함)면 1승, 승률 = 1위 한 경기 ÷ 참가한 경기 수", "전체 · 올해 · 최근 3개월로 볼 수 있고, 이름을 누르면 날짜별 팀 순위가 보임 · 3경기일 미만은 순위에서 빼고 아래에 따로 보임", "내 정보 시즌 기록에 승률을 추가하고, 팀 우승 횟수가 0으로만 나오던 문제를 고침"]],
  ["0.5.1", "2026.11.29", ["12월 1일부터 25일까지 크리스마스 테마가 자동으로 켜짐: 한밤 남색 배경에 눈이 내리고, 상단 전구 줄 · 눈 쌓인 경기 카드 · 아래쪽 눈 덮인 전나무 언덕, 버튼은 크리스마스 레드 · D-day는 초록과 금색 별", "12월 26일이 되면 원래 테마로 돌아감"]],
  ["0.5.0", "2026.11.29", ["경기 운영자는 이제 자동으로 신청되지 않음. 신청을 다 받은 뒤(마감 후) 운영진이 참가자 중에서 지정함", "0순위는 직접 신청한 구장 예약자뿐 (경기 운영자 0순위 없음)", "[운영진] 경기 추가 화면에서 경기 운영자 칸을 뺌. 팀·도우미 지정 단계에서 참가자 이름을 눌러 고름 · 신청 마감 전에는 운영자를 정할 수 없음", "이미 신청이 열린 경기(12월 3일 등)는 예전 규칙 그대로"]],
  ["0.4.99", "2026.11.19", ["경기 결과의 경기별 득점자 옆에 득점 시간이 나옴 (예: 홍길동 4’, 11’ · 경기 시작부터 몇 분째에 넣었는지)"]],
  ["0.4.98", "2026.11.18", ["[운영진] 운영모드 경기 진행 단계의 “경기 시간 설정 · 관리”를 “경기 설정 · 관리”로 바꿈: 바꾸기를 누르면 경기모드와 같은 설정 창에서 경기 수·전반·하프타임·후반을 정함"]],
  ["0.4.97", "2026.11.18", ["[경기모드] 첫 경기 시작 전 경기 화면 맨 위에 “오늘 경기 설정”이 나옴: 경기 수 · 전반/후반 시간 · 하프타임을 한 화면에서 그날그날 정하고 시작함 (기본: 3팀 9경기 · 전후반 6분 · 하프타임 3초)", "[경기모드] 경기를 시작한 뒤에도 “⚙ 경기 수·시간”으로 남은 경기 수와 시간을 바꿀 수 있음 (이미 한 경기는 그대로)", "[경기모드] 3팀 경기도 경기 수(3~15경기)를 정할 수 있음"]],
  ["0.4.96", "2026.11.16", ["[운영진] 신청자 표에서 게스트 이름 옆 ✏️를 누르면 게스트 정보를 나중에 고칠 수 있음: 이름·연락처·메모, 정회원으로 바꾸기, 이미 있는 회원과 합치기(신청·팀·경기 기록·골이 회원 쪽으로 옮겨짐)"]],
  ["0.4.95", "2026.11.16", ["신청 현황의 일반 취소자(마감 전 취소·대기 취소) 목록은 운영모드에서만 보임 · 마감 후 취소자는 지금처럼 모두에게 보임"]],
  ["0.4.94", "2026.11.13", ["경기 결과의 득점왕: 1위가 여러 명이면 3명까지 이름을 모두 보여 주고, 더 많으면 “n명 공동 1위”로 표시함"]],
  ["0.4.93", "2026.11.13", ["[경기모드] 3팀 경기 순서: 1경기·2경기 대진을 고르면 3경기는 남은 두 팀으로 정해지고, 4경기부터는 1·2·3경기 순서를 되풀이함 (2경기 때 바꾼 대진이 5·8경기 등에도 반영)"]],
  ["0.4.92", "2026.11.13", ["[경기모드] 골이 들어가면 그 팀 점수를 누름 → 양 팀 선수 목록이 팝업으로 떠서 넣은 선수를 고름 (상대 팀 선수를 고르면 자책골, 선수 미지정 골도 가능)", "[경기모드] 선수 목록 자리에 “골 기록 · 현재 순위 · 경기별 기록”을 한 화면에 몸 · 경기별 기록에서 끝난 경기를 눌러 점수를 고침", "[경기모드] 대진 선택·변경은 점수판 위 “⇅ 대진” 버튼으로 함 · 위쪽 고정 점수바의 점수를 눌러도 골을 기록함"]],
  ["0.4.91", "2026.11.11", ["[운영진] 주차 추첨이 “저장할 수 없는 값이 있음” 오류로 안 되던 문제를 고침 (사다리 모양을 저장하는 방식 수정)", "[운영진] 주차 신청자 목록에서 “대기 · 선발되면 대상” 글씨가 두 줄로 꺾이지 않게 정리"]],
  ["0.4.90", "2026.11.10", ["대기 중에 신청을 취소한 사람도 신청 현황의 취소자 명단에 “대기 취소”로 남음 (전에는 선발 상태에서 취소한 사람만 남음)"]],
  ["0.4.89", "2026.11.06", ["알림이 기본으로 켜짐: 로그인한 회원이 아직 알림 허용을 정하지 않았으면 처음 화면을 누를 때 한 번 허용을 물어봄 (직접 끈 사람은 그대로 꺼 둠)", "앱이 업데이트돼도 알림이 계속 오도록 업데이트 직후 알림 등록을 다시 맞춤 · 휘슬·알림 설정은 이 폰과 서버에 함께 저장돼 업데이트 뒤에도 그대로"]],
  ["0.4.88", "2026.11.06", ["날씨 배경을 경기 당일뿐 아니라 다음 경기 카드에도 보임: 그 경기 날 킥오프 시각의 예보로 표현 (예보는 15일 뒤 경기까지 나옴)"]],
  ["0.4.87", "2026.11.06", ["경기 당일에는 다음 경기 카드 배경에 그 구장의 킥오프 시각 날씨가 움직이는 그림으로 나옴 (맑음·구름·비·눈·뇌우·안개, 밤에는 별·달) · 카드 위에 날씨·기온·강수확률 표시 · 30분마다 새로 받음"]],
  ["0.4.86", "2026.11.06", ["내 신청 카드의 대기 번호 배지를 “대기 / 1 / 번” 세 줄에서 큰 번호 + “대기” 두 줄로 정리 (신청 완료 배지와 같은 모양)"]],
  ["0.4.85", "2026.11.06", ["신청 현황과 내 신청 카드에서 순위(0~3순위·후순위)를 누르면 왜 그 순위인지 사유가 나옴 (예: 직전 용산 경기에 참가하지 않아 1순위, 직전 경기에서 마감 후 취소해서 3순위)", "[운영진] 순위 변경 창에도 자동 계산 사유가 함께 나옴"]],
  ["0.4.84", "2026.11.06", ["신청 마감 후 취소한 사람은 구장과 상관없이 바로 다음 경기에서 맨 뒤 순위로 밀림 (용산은 3순위, 다른 구장은 신청 순서와 상관없이 맨 뒤 · 신청 현황에 “후순위” 표시)"]],
  ["0.4.83", "2026.11.06", ["[운영진] 정산 ③ 금액 확정의 “정산표 자세히 보기”가 팝업으로 열림 (PC에서는 넓게)"]],
  ["0.4.82", "2026.11.06", ["[운영진] 정산 안내 문구 정리: 경기 운영자·운영진이 구장을 예약한 경우 경고 대신 “○○ 님(경기 운영자)이 구장을 예약해서 사례금이 없음” 안내가 나옴 · 예약자를 아직 안 정했으면 ② 참가자·역할에서 “예약”을 누르도록 안내"]],
  ["0.4.81", "2026.11.06", ["[운영진] 이 경기 입출금의 “들어온 돈”은 실제로 입금 확인한 회원 입금만 잡힘. 정산 전(지출 확인 단계)에는 0원이고, 받을 돈 남은 금액과 “다 받으면 남는 돈”은 따로 보임"]],
  ["0.4.80", "2026.11.06", ["작은 버튼 글자가 두 줄로 꺾이지 않게 정리 (정산 화면 위 “예약자·운영자”, “정산 규칙” 버튼 등)"]],
  ["0.4.79", "2026.11.06", ["물당 구입 금액에서 “미제출”과 “0원(산 것 없음)”을 구분함. 가지고 있던 물을 가져왔다면 물당 등록 화면의 “산 게 없음”로 0원 등록", "[운영진] 정산 ① 지출 확인의 물당 칸: 비어 있으면 미제출, “0원 처리” 버튼으로 0원 기록 · 칸을 지우면 다시 미제출로 돌아감 · 미제출이 있으면 지출 확인 단계가 완료로 표시되지 않음"]],
  ["0.4.78", "2026.11.06", ["[운영진] 운영비 정산을 4단계로 새로 만듦: ① 지출 확인(구장 사용료·사례금·물 구입·송금) → ② 참가자·역할(정산 대상과 제외 인원을 나눠서) → ③ 금액 확정(1인 계산·누가 얼마·정산표) → ④ 공지·입금", "[운영진] 새 기능: ④ 단계에서 회원 입금(받을 돈)과 모임에서 보낸 돈을 이름을 눌러 체크함. 정산을 잠근 뒤에도 체크할 수 있음", "[운영진] 아래 버튼이 단계를 따라 “다음: …” → “정산 확정하고 잠그기” → “공지·입금 확인”으로 바뀜"]],
  ["0.4.77", "2026.11.06", ["예약자 사례금 계산을 바로잡음: 구장 예약비(구장 사용료 + 사례금)로 예약자에게 미리 보내고, 정산에서는 사례금을 참가자가 나눠 냄(예약자는 사례금 몫에서 빠짐). 미리 받았으니 정산에서 예약자에게 −사례금으로 빼 주지 않음", "운영진이 구장을 예약한 경우 사례금이 없음 (참가자도 사례금 몫을 안 냄)", "정산 공지 이미지·안내문에 다시 사례금이 지출로 나옴", "이미 정산 완료한 경기도 같은 규칙으로 다시 보임 (예약자에게 빼 주던 사례금만 없어짐)"]],
  ["0.4.76", "2026.11.06", ["예약자 사례금은 구장 예약비와 함께 미리(구장 예약 때) 보내는 돈이라, 경기 정산에서 예약자에게 −사례금으로 빼 주지 않음 · 예약자도 다른 참가자와 똑같이 자기 몫을 냄", "[운영진] 정산 화면의 송금 기록이 “구장비 · 사례금 송금”으로 바뀌어 예약자마다 구장비 + 사례금 = 보낼 돈을 보여 주고, 지급 완료 체크 하나로 둘 다 기록함", "[운영진] 이 경기 입출금의 사례금도 구장비 송금 상태(송금 전/완료)를 따라감"]],
  ["0.4.75", "2026.11.06", ["[운영진] 통장 잔액 기능(잔액 넣기·잔액 계산·잔액 다시 맞추기)을 모두 뺌", "[운영진] 정산 화면의 통장 잔액 카드 자리에 “이 경기 입출금”이 생김: 들어온 돈(회원 입금·기타 매입)과 나간 돈(구장 예약비·예약자 사례금·회원에게 보낼 돈·기타 지출), 남는 돈을 한눈에 보고, 찬조금·장비 구입 같은 기타 매입·지출을 그 경기에 넣음", "[운영진] 운영 → “회비 관리”는 “경기별 입출금”으로 바뀌어 경기마다 들어온 돈·나간 돈·남는 돈과 달별 합계를 보임"]],
  ["0.4.74", "2026.11.06", ["[운영진] 경기 추가(일정 등록) 때 구장 예약비와 예약자 사례금(1인당)을 넣고, 예약비를 예약자에게 보냈으면 “지급 완료”를 체크함", "[운영진] 경기 일정 관리 표에 “예약비 · 사례금” 칸이 생김. 눌러서 이미 만든 경기도 금액과 지급 여부를 고침", "운영비 정산은 일정에 넣은 예약비·사례금을 그대로 불러옴", "예약자 사례금은 이제 경기 정산(회원이 낼 돈·정산 공지 이미지·안내문)에 넣지 않고, 회비 관리 내역에 “예약자 사례금” 지출로만 들어감 · 이미 정산 완료한 경기는 예전 방식 그대로"]],
  ["0.4.73", "2026.11.06", ["신청 현황의 신청 시각을 서버에 기록된 자리수까지 모두 보임: 시:분:초 + 소수점 6자리(마이크로초), 서버 시각이 없는 신청은 3자리(밀리초)", "같은 밀리초 안의 신청도 마이크로초까지 비교해서 순서를 정함", "모바일에서는 시:분:초 아래 줄에 소수점 이하를 작게 표시"]],
  ["0.4.72", "2026.11.06", ["용산(The Base) 경기 신청 순위: 1순위(직전 경기 미참여)와 3순위(직전 경기 마감 후 취소)를 바로 앞 경기가 아니라 직전 용산 경기 기준으로 따짐 · 다른 구장 경기 참석·취소는 용산 순위에 영향 없음"]],
  ["0.4.71", "2026.11.05", ["경기 기록: 선수 목록을 내려도 화면 위쪽에 점수·시간 바가 고정돼서 계속 보임", "선수 이름 버튼을 조금 촘촘하게 줄이고, 점수판으로 대진을 고르게 되면서 팀 색 고르기 줄은 뺌(3팀 이상)"]],
  ["0.4.70", "2026.11.05", ["경기 대진: 따로 있던 대진 선택 칸을 없애고, 경기 화면의 점수판을 누르면 대진을 고르거나 바꿀 수 있음 · 다음 경기 대진을 고를 차례면 점수판에 노란 안내 표시"]],
  ["0.4.69", "2026.11.05", ["경기 대진: 1경기만 먼저 고르고, 앞 경기가 끝나면 경기 화면에서 다음 경기 대진을 고름 (쉬는 팀 표시) · 진행 중인 경기도 대진을 바꿀 수 있음(빠진 팀의 골은 새 팀으로)", "물당 구입 등록: 메모(선택)를 남길 수 있고, 영수증 사진을 여러 장 한 번에 고를 수 있음 · 정산 화면과 영수증 보기에 메모·장수 표시"]],
  ["0.4.68", "2026.11.03", ["[운영진] 포스터 “🎲 새 시안 보기”를 누르면 “newDesigns” 오류가 나던 문제 수정 (0.3.0 정리 때 빠진 함수 복구)"]],
  ["0.4.67", "2026.11.03", ["대기자는 신청 마감 후에도(드래프트·팀 발표 뒤에도) 언제든 “대기 취소” 가능 · 대기 취소는 마감 후 취소(3순위) 기록이 남지 않음"]],
  ["0.4.66", "2026.11.03", ["[운영진] PC에서 운영 단계 칩 첫 단계가 잘리던 문제: PC는 경기 선택 줄 아래 한 줄을 통째로 써서 7단계가 전체 이름으로 가운데 정렬, 화면 폭이 좁으면 짧은 이름으로"]],
  ["0.4.65", "2026.11.03", ["[운영진] 운영 화면 위 단계 표시를 크게: 번호 + 이름이 있는 칩(높이 40px)으로 바꾸고 지금 단계는 형광색으로 채워 강조, 끝난 단계는 ✓", "휴대폰은 가로로 밀어서 보고 지금 단계가 자동으로 가운데에 옴 · PC는 7단계가 한 줄에 다 보임"]],
  ["0.4.64", "2026.11.03", ["공지 이미지·공지 텍스트에 구장 예약자 추가: 예약 · 공당 · 물당(물품) · 주차 한 줄 (길면 자동으로 두 줄)"]],
  ["0.4.63", "2026.11.03", ["[운영진] 물당 구입 목록: “물 3개 · 음료 2개 · 물 4개”처럼 먼저 적어 두면 물당 인원이 목록 수로 맞춰지고, 추첨된 물당에게 하나씩 임의로 배정 (🎲 물품 다시 배정 가능, 직접 고르기에도 자동 배정)", "회원 화면·경기 당일 카드·공지 이미지·공지 텍스트에 “조주원(물 3개)”처럼 각자 사 올 물품 표시"]],
  ["0.4.62", "2026.11.03", ["팀 공지 이미지에 공당 · 물당 · 주차 당첨자 줄 추가 (E/V 비밀번호와 공지 사이)", "[운영진] 주차 자리 수를 경기마다 공당·물당처럼 ± 로 설정 (0 = 이번 경기 주차 없음 → 회원 화면의 주차 신청이 숨겨지고 운영 체크도 통과)"]],
  ["0.4.61", "2026.11.03", ["[운영진] 드래프트 방 열기 버튼이 안 보이던 문제 수정: 주장이 방이 열리기 전에 먼저 입장해 두면 “팀·도우미” 단계가 바로 “드래프트로”로 넘어가고, 드래프트 화면에도 방 열기 버튼이 없음", "드래프트 화면에서도 방이 안 열려 있으면 “▶ 드래프트 방 열기” 버튼이 보임 · 먼저 입장한 주장은 입장 상태 그대로 유지"]],
  ["0.4.60", "2026.11.03", ["[운영진] 공당·물당 추첨: 신청자를 포함해 정한 인원만큼 — 신청자가 인원보다 적으면 신청자는 확정하고 나머지만 추첨, 인원 이상이면 신청자 중에서 인원만큼 추첨", "추첨 화면에서도 확정된 신청자는 고정 표시, 나머지 자리만 돌아감"]],
  ["0.4.59", "2026.11.03", ["다음 경기 카드 맨 위 표시를 경기 단계로: 신청 전 → 신청 중 → 경기 전 → 경기 중 (내 신청 상태는 카드 안 신청 카드에서)"]],
  ["0.4.58", "2026.11.03", ["신청 당일: 맨 위 신청 카드와 겹치던 다음 경기 카드의 신청 인원 줄 숨김"]],
  ["0.4.57", "2026.11.03", ["홈: 신청 완료 카드와 주차·공당·물당 신청을 한 묶음으로 다음 경기 카드 안에(PC는 바로 옆 “내 신청” 칸)", "다음 경기 신청 카드: 신청 당일 전에는 “신청 오픈 일시” 안내만, 당일에는 맨 위에 카운트다운 + 신청 버튼 대기", "신청 중(여러 날 열려 있는 경우)에도 다음 경기 카드에서 바로 신청·취소 · 신청했으면 상태가 “신청 완료”로 바뀜", "중복 버튼 정리: 신청 현황 버튼은 한 곳에만"]],
  ["0.4.56", "2026.11.03", ["홈 중복 정리: 신청 마감 후 따로 있던 “신청이 마감됨 · 신청자 보기” 카드를 없애고, 신청 현황은 다음 경기 카드의 “신청 현황 ›” 하나로", "다음 경기 카드 상태 표시: 신청했으면 “신청 완료”(대기는 “대기 신청”), 안 했으면 “신청 마감”", "내 신청 카드(순번·참가 취소)는 휴대폰은 다음 경기 카드 안에, PC는 바로 옆 “내 신청” 칸에 — 중복된 신청 현황 버튼 제거"]],
  ["0.4.55", "2026.11.03", ["홈: 다음 경기 신청 카드는 신청이 열리는 당일에만 맨 위에, 평소에는 다음 경기 안내가 먼저 나오고 신청 카드는 그 아래에"]],
  ["0.4.54", "2026.11.02", ["[운영진] 경기 운영비 정산에 “구장비 송금” 기록: 구장을 예약하고 구장비를 먼저 낸 예약자에게 구장비를 보냈으면 체크 (체크 시각·운영진 이름 자동 기록, 실제 입금 일시는 선택)", "송금액은 구장 사용료로 자동 입력(구장 2곳이면 구장별), 필요하면 수정 · 정산 확정(잠금) 뒤에도 기록 가능", "송금 대기 인원·금액이 정산 화면과 정산 완료 칸, 운영 단계 안내에 표시"]],
  ["0.4.53", "2026.10.30", ["경기모드 전체화면 위쪽에 이 기기 휘슬 상태 표시(🔊 켜짐 / 🔇 꺼짐·켜기) — 꺼져 있으면 빨갛게 깜빡이고 누르면 바로 켜짐", "진행자가 아닌 보기 기기도 전체화면에서 휘슬이 켜져 있으면 휘슬이 울림", "휴대폰 세로 화면에서는 버튼을 아이콘으로 줄여 한 줄에 보임"]],
  ["0.4.52", "2026.10.30", ["PC 경기 결과 오른쪽: 득점 순위와 팀 구성의 높이를 같게, 팀 구성 이름을 더 크게(17px) 줄 간격 고르게"]],
  ["0.4.51", "2026.10.30", ["득점 순위 표 아래에 겹쳐 보이던 “자책골은 개인 득점에서 빠짐” 안내 문구 삭제"]],
  ["0.4.50", "2026.10.30", ["PC 경기별 결과: 득점자를 점수 아래 줄(각 팀 이름 아래)로, 게임 카드 높이를 같게 · 오른쪽 득점 순위는 그만큼 길게"]],
  ["0.4.49", "2026.10.30", ["도움은 기록하지 않음: 골 기록 후 도움 묻기 삭제, 득점 순위·내 시즌 기록·명단 내보내기에서 도움 칸 삭제", "PC 경기 결과: 왼쪽·오른쪽 폭을 같게, 경기별 결과는 GAME 01~09를 세로 한 줄씩(득점자는 각 팀 옆에) 표시"]],
  ["0.4.48", "2026.10.30", ["PC 경기별 결과 카드: “:”를 카드 정가운데로, 팀 이름이 잘리지 않게 폭 조정"]],
  ["0.4.47", "2026.10.30", ["PC 경기 결과를 한 화면에: 위쪽 우승·득점왕 띠 삭제, 왼쪽 팀 순위 + 경기별 결과(2열), 오른쪽 득점 순위 + 그 아래 팀 구성", "1280×900 이상 화면에서 세로 스크롤 없이 보임"]],
  ["0.4.46", "2026.10.30", ["경기별 결과를 눌러 들어가던 세부 화면을 없애고, 각 게임 줄 아래에 팀별 득점자(멀티골 ×2, 자책골 표시)를 바로 보여줌"]],
  ["0.4.45", "2026.10.30", ["앱 마스터 기능: 비밀번호 없이 운영모드, 모든 드래프트·접속자 보기, 샘플 데이터 관리", "경기모드에서 언제든 기록 가져오기(강제) 가능 · 회원 모드에서도 가능"]],
  ["0.4.44", "2026.10.30", ["경기 기록 권한을 넘겨받은 사람이 골 넣은 선수를 눌러도 기록되지 않던 문제 수정 (넘겨준 운영진 기기가 진행을 자동으로 다시 가져가던 문제)", "넘겨받은 사람은 경기모드를 열면 바로 진행을 맡음 (같은 사람에게 다시 넘겨도)", "운영진·경기 운영자는 상대 수락 없이 “기록 가져오기”로 바로 권한을 가져올 수 있음 · 가져가면 상대에게 알림"]],
  ["0.4.43", "2026.10.29", ["경기 영상 자동 확인 주기를 3시간 → 30분으로 (경기 결과 화면을 열 때 확인)"]],
  ["0.4.42", "2026.10.29", ["[운영진] 경기 영상 지금 찾기 저장 오류(Nested arrays) 수정"]],
  ["0.4.41", "2026.10.29", ["[운영진] 유튜브 권한 오류 해결: Apps Script 설정 파일(appsscript.json)에 드라이브·유튜브 권한을 직접 적도록 안내 + 설정 파일 복사 버튼"]],
  ["0.4.40", "2026.10.29", ["[운영진] 유튜브 권한 오류 안내 개선 · Apps Script 코드에 authorize(권한 허용) 함수 추가"]],
  ["0.4.39", "2026.10.29", ["유튜브 영상 버튼을 작고 차분하게 줄임"]],
  ["0.4.38", "2026.10.29", ["경기별 결과의 점수 “:”가 줄 정가운데에 오고 숫자 높이 가운데에 맞도록 정렬 (게임 번호 칸과 영상 버튼 칸 폭을 같게)", "홈 MATCH REVIEW·경기 카드의 “:” 높이도 함께 맞춤"]],
  ["0.4.37", "2026.10.29", ["유튜브 영상 버튼 디자인 개선: 입체감 있는 빨간 재생 칩, 전체 영상·영상보기는 알약형 버튼"]],
  ["0.4.36", "2026.10.29", ["10월 21일·9월 29일 경기 영상을 미리 넣어 둬서 유튜브 연결 전에도 ▶ 버튼이 보임"]],
  ["0.4.35", "2026.10.29", ["경기 결과 순서를 팀 순위 → 경기별 결과 → 팀 구성으로, 경기별 결과는 왼쪽 게임 번호 · 가운데 점수 · 오른쪽 끝 ▶ 유튜브 버튼 한 줄로 정리", "경기 결과에 유튜브 경기 영상 연결: 재생목록 날짜로 경기를, 영상 제목의 라운드·게임 번호와 두 팀 색으로 게임을 맞춰 ▶ 버튼 표시 (맞는 영상만)", "휴대폰은 유튜브 앱, PC는 유튜브 사이트에서 열림 · 경기 상세 화면에도 영상보기 버튼", "[운영진] 설정 → 기록 시트 → 경기 영상: 채널·키워드 설정, 지금 찾기 (3시간마다 자동)"]],
  ["0.4.34", "2026.10.29", ["물당 영수증을 Firebase 대신 운영진 구글 드라이브(WD_FUTSAL 영수증 폴더)에 저장 · 설정 → 기록 시트에서 연결", "예전 영수증도 버튼 하나로 드라이브로 옮기고 Firebase에서는 삭제"]],
  ["0.4.33", "2026.10.29", ["[운영진] 설정을 탭으로 정리: 내 정보 · 운영(서비스 상태·정산 규칙·운영모드 비밀번호) · 기록 시트 · 꾸미기(로딩 배경) · 연습·샘플", "휴대폰에서 앱 버전 칸·비밀번호 입력칸·샘플 데이터 버튼이 꺾이거나 잘리던 것 정리"]],
  ["0.4.32", "2026.10.29", ["주차: 지난 경기 당첨자도 주차 신청을 할 수 있음. 추첨 때 신청자가 자리보다 많으면 지난 경기 당첨자는 빠지고, 자리가 남을 때만 지난 당첨자끼리 사다리로 정함", "신청 완료 카드 안 오른쪽에 “신청 현황 17/18 보기” 버튼"]],
  ["0.4.31", "2026.10.29", ["경기 신청 카드 아래에 “📋 신청 현황 보기 (17 / 18명)” 버튼 추가 — 신청한 뒤에도 바로 신청자 명단을 볼 수 있음"]],
  ["0.4.30", "2026.10.29", ["[운영진] 출석 현황 공개 설정: 회원 → 출석 관리 맨 위 스위치로 회원에게 출석 순위를 공개하거나 숨김", "비공개로 하면 회원은 기록실 → 출석 현황에서 자기 출석 기록만 보고, 다른 회원의 기록은 보이지 않음"]],
  ["0.4.29", "2026.10.29", ["설치 가이드(install.html)에 “설치 후” 장 추가: 로그인 · 알림 켜기 · 경기 신청(카운트다운→정각 버튼) · 업데이트, 도움말에 알림·새 기능 안내 추가", "내 정보의 “알림 켜기” 버튼이 두 줄로 꺾이던 것 수정"]],
  ["0.4.28", "2026.10.29", ["신청이 열리는 순간 버튼 위치가 움직이지 않게: “13:00에 열림” 자리에 그대로 “경기 신청하기” 버튼이 같은 크기로 나타나요"]],
  ["0.4.27", "2026.10.29", ["경기 신청 카드의 카운트다운은 신청 오픈 당일(0시부터)에만 보임. 그 전에는 오픈 날짜·시각을 크게 보여줌"]],
  ["0.4.26", "2026.10.29", ["경기 신청 카드를 항상 홈 맨 위에: 신청 예정(카운트다운)·신청 중인 경기가 있으면 언제나 첫 화면 맨 위에 나옴 (아래 경기 정보와 중복 표시 없음)", "정각 열림 이중 안전장치: 서버 시계 기준 예약 + 매초 확인으로, 폰이 잠들었다 깨어나도 바로 신청 버튼으로 바뀜"]],
  ["0.4.25", "2026.10.29", ["다음 경기 신청을 오늘 경기보다 우선: 신청 오픈 24시간 전부터 홈 맨 위에 “NEXT APPLY” 카드가 고정됨 (신청을 마치고 1시간이 지나면 오늘 경기 아래로)", "경기 당일에는 오늘 경기 칸 제목이 TODAY MATCH로 보임"]],
  ["0.4.24", "2026.10.29", ["경기 당일에도 다음 경기 신청을 홈에서 바로: 다음 경기 신청이 1시간 안에 열리거나 신청 중이면 홈 맨 위에 “NEXT APPLY” 카드(카운트다운 → 신청 버튼 → 내 순번)가 나옴", "신청 오픈 카운트다운이 1초 일찍 00:00:00이 되던 것을 바로잡음", "시뮬레이션: sim/open.html에서 12:59:50부터 13:00 신청 오픈 장면을 볼 수 있음"]],
  ["0.4.23", "2026.10.28", ["[운영진] 팀 확정 후 불참 교체: 밸런스 조정 화면과 경기진행 화면의 “🔁 불참 교체”에서 불참자를 고르고, 대신 들어올 사람을 회원 목록(드롭다운)에서 고르거나 게스트 이름으로 추가함", "불참자는 마감 후 취소로 기록돼 다음 경기 신청 때 3순위가 되고, 같은 팀 같은 자리(주장이면 주장 자리)에 새 사람이 들어감. 공당·물당·주차 명단에서도 빠지고, 포스터는 새로 만들어짐"]],
  ["0.4.22", "2026.10.28", ["한 번 바꾼 개인 설정(휘슬 켜기/끄기, 전체화면 점수판 방향)도 서버에 함께 저장해서, 앱 업데이트나 폰 저장공간 정리 뒤에도 그대로 유지됨 (알림 설정·차량번호는 원래 서버에 저장)"]],
  ["0.4.21", "2026.10.28", ["앱을 업데이트해도 알림이 꺼지지 않게: 알림을 켜 둔 폰은 앱을 열 때마다 알림 등록을 자동으로 다시 맞춤 (토큰이 바뀌면 새 것으로 교체)"]],
  ["0.4.20", "2026.10.28", ["받은 알림 목록이 깨져 보이던 문제 수정: 알림마다 아이콘·제목·내용·시간이 카드로 보이고, 안 읽은 알림은 테두리로 구분"]],
  ["0.4.19", "2026.10.28", ["경기 시간: 전반 6분 · GK 교체(하프타임) 3초 · 후반 6분으로 맞추고, 경기 사이 쉬는 시간을 없앰. 경기 시간이 끝나면 타이머가 더 이상 올라가지 않고 00:00에서 멈춤", "밸런스 조정: 선수 이름을 큼직한 버튼으로 바꿈 — 한 명 누르고 다른 팀 선수를 누르면 바로 맞바꿈 (교체 가능한 선수는 점선 표시)", "밸런스 조정 화면 팀 카드와 아래 버튼 폭을 맞추고, BLACK 같은 어두운 팀 머리줄을 다른 팀과 같은 모양으로", "다음 단계 버튼이 채팅 입력창과 겹치지 않게 채팅창 위로 올림", "포스터 글꼴은 드롭다운에서 고르고, 포스터 시안은 한 줄로 정렬", "경기진행(운영): 경기 일정을 GAME 01~09 카드로 크게, 경기 시간은 ＋/−가 위아래인 칸 3개와 대진 변경·삭제 버튼을 한 줄에 배치"]],
  ["0.4.18", "2026.10.28", ["드래프트가 끝난 뒤에도 팀 색을 바꿀 수 있음: 드래프트 테이블의 팀 이름(▾)을 누르거나, 팀 공지 화면 맨 위 “팀 색”에서 바꿈 (운영진은 모든 팀, 회원은 자기 팀) · 바꾸면 포스터도 새로 만들어짐"]],
  ["0.4.17", "2026.10.28", ["홈 드래프트 카드: 팀별 주장을 세로 목록 대신 팀마다 칸을 나눠 가로로 표시 (2·3·4팀 모두 한 줄)"]],
  ["0.4.16", "2026.10.28", ["경기 번호를 “GAME 01” 형식으로 크게 표시 (홈 경기 리뷰, 기록실·운영모드 경기별 결과)"]],
  ["0.4.15", "2026.10.28", ["PC 홈 배치 변경: 윗줄은 지난 경기(팀 순위 | 경기별 결과), 아랫줄은 다음 경기(경기 정보 | 진행 카드)로 가로 배치 — 팀 순위가 쓸데없이 늘어나던 문제 해결", "경기별 결과 점수 글씨 크게", "신청 마감 카드에도 공당·물당·주차 칸 표시 (PC)", "모바일 홈 드래프트 카드를 더 촘촘하게"]],
  ["0.4.14", "2026.10.28", ["기록실 팀 구성: 주장 C 표시를 이름 뒤로 옮겨 이름 줄을 맞추고, PC에서는 2열로 배치해 빈 공간을 줄임", "기록실 PC: 득점 순위를 왼쪽(팀 순위+팀 구성) 높이에 맞추고 박스 안에서 스크롤 · 제목줄 고정 → 경기별 결과까지 한 화면에"]],
  ["0.4.13", "2026.10.28", ["기록실: 팀 구성을 팀 순위 바로 아래로 옮김", "경기별 결과를 1~9경기 가로 카드로 크게 배치 (큰 점수, 이긴 팀 점수 강조, 팀 이름 표시) · 모바일은 3개씩 줄바꿈"]],
  ["0.4.12", "2026.10.28", ["달력: 칸 안 글씨가 잘리던 문제 수정 — 운영 달력은 시간·구장(예: 21:00 3구장)을 한 줄로, 신청 개시·마감 표시는 칸 아래에 고정 / 회원 달력은 📢·⏰ 아이콘만 칸 오른쪽 위에", "운영 달력 입력: 회차·시간·정원 한 줄, 장소·신청 오픈·신청 마감은 한 줄 전체로 넓혀 날짜가 잘리지 않게", "기록실 PC 배치: 왼쪽 팀 순위 + 경기별 결과, 오른쪽 득점 순위로 빈 공간 없앰 · 표 머리줄이 혼자 떠 있던 문제 수정", "BLACK처럼 어두운 팀 카드: 흰 테두리 대신 밝은 회색 머리줄로 통일"]],
  ["0.4.11", "2026.10.28", ["표가 둥근 카드 모서리를 벗어나 각진 모서리가 보이던 문제 수정 (기록실 팀 순위·득점 순위, 신청자 표 등)", "운영모드 ‘지금 할 일’ 체크 항목을 칩으로 정리하고, 팀 구성 카드의 ‘추천’ 배지 줄바꿈 해결", "모바일 하단 다음 단계 버튼 영역을 불투명 배경으로 바꿔 뒤 내용과 겹쳐 보이지 않게 함", "입력 칸 제목 옆 ⓘ가 다음 줄로 떨어지던 문제, 통장 잔액 입력칸 폭, 설정 화면 PC 정렬, 홈 경기 리뷰 카드 빈 공간 정리"]],
  ["0.4.10", "2026.10.28", ["주장·참관자용 드래프트 카드도 같은 디자인으로 통일 (작은 “드래프트 보기” 버튼, 줄바꿈 없음)", "공당·물당·주차 아이콘을 선 아이콘으로 통일, 신청 마감 카드도 같은 3칸 카드로 정리", "글자 대비 전수 점검: 일정 달력 경기일 칸의 날짜·신청 표시, 토·일 요일 글씨, 마감 배지, 팀 색 변경 버튼, D팀 색 보정"]],
  ["0.4.9", "2026.10.28", ["회원 홈 드래프트 카드 재설계: 진행 단계(대기·진행·완료)를 한 줄 막대로 정리하고 겹침 해결", "공당·물당·주차를 큰 글씨의 3칸 카드로 분리 (내가 맡은 칸은 강조)"]],
  ["0.4.8", "2026.10.28", ["팀이 확정·공개되기 전에는 주장과 팀 구성이 보이지 않고, 드래프트 진행 상황(대기 · 진행 · 완료)만 보임. 확정되면 홈에 “팀 결과 보기” 버튼이 나옴", "화면 위 “참관” 버튼을 없앰 (지정된 참관자는 홈의 “드래프트 테이블 보기”로 들어감)"]],
  ["0.4.7", "2026.10.28", ["드래프트 상태를 “드래프트 대기 중…” · “드래프트 진행 중…”으로 보여줌", "회원 화면에서도 오른쪽 위에 현재 버전이 보임", "드래프트 테이블의 운영진 접속 표시가 실제로 화면을 보고 있는 운영진만 기준으로 바뀜. 나간 운영진이 계속 접속 중으로 보이던 문제를 고침"]],
  ["0.4.6", "2026.10.28", ["[운영진] 내부 안정성 수정"]],
  ["0.4.5", "2026.10.28", ["[운영진] 숨김 참관 · 개발자 권한이 있던 계정은 모두 일반 회원 권한으로 바꿈", "[운영진] 마스터 계정을 새로 만듦. 회원 명단에 없고, 운영모드를 비밀번호 없이 쓰며, 드래프트 접속자 목록 · 채팅 · 기록에 이름이 남지 않음"]],
  ["0.4.4", "2026.10.28", ["[운영진] 테스트 계정(이름 “테스트”)으로 로그인하면 일반 회원 화면을 그대로 볼 수 있음. 회원 명단에는 들어가지 않고, 보기 전용이라 신청·채팅 등은 저장되지 않음"]],
  ["0.4.3", "2026.10.28", ["드래프트 테이블은 운영진 · 주장 · 운영진이 지정한 참관자만 볼 수 있음. 다른 회원에게는 드래프트 보기 버튼이 나오지 않음", "[운영진] 주차는 사다리타기로 뽑음. 결과를 이미지로 저장하거나 공유해서 카톡방에 올릴 수 있음", "[운영진] 팀·도우미 화면을 팀 구성 · 경기 운영자 · 주장 · 주차 · 공당 · 물당 6개 카드로 정리함. 카드마다 번호 · 상태(✓/남은 수) · 버튼 자리가 같음"]],
  ["0.4.2", "2026.10.28", ["[운영진] 모든 운영 단계에서 다음 단계로 넘어가는 버튼이 같은 자리(PC 오른쪽 아래 · 휴대폰 아래 메뉴 위)에 나옴. 할 일이 남아 있으면 버튼이 잠기고, 남은 항목(✓/○)이 버튼 옆에 보임", "[운영진] 팀·도우미 단계는 경기 운영자 · 주장 · 공당 · 물당 · 주차를 모두 정하면 “드래프트 방 열기”가 열림", "[운영진] 휴대폰 운영 단계 막대는 지금 단계 이름만 보여줌"]],
  ["0.4.1", "2026.10.28", ["[운영진] 경기진행 화면에 경기 일정이 없을 때 버튼 글자가 깨져 보이던 문제를 고침 (예: “9경기 일정 만들기”)"]],
  ["0.4.0", "2026.10.28", ["화면을 숫자·그래프 중심으로 정리함. 한눈에 볼 것은 큰 숫자·게이지로, 자세히 관리할 것은 표로 보여줌", "홈: 신청 → 마감 → 팀 발표 → 경기 단계 막대, 신청 오픈까지 카운트다운, 남은 자리 칸과 큰 “경기 신청하기” 버튼, 신청 후 내 순번을 크게 보여줌", "기록실: 우승팀·득점왕 요약, 경기 결과를 라운드별 칸으로, 득점 순위는 표로 바꿈", "내 정보: 내 시즌 기록(출석률 · 골 · 도움 · 팀 우승 · 최근 팀 순위 · 경기별 기록)을 볼 수 있음", "경기모드: 선수를 눌러 골을 넣으면 바로 “도움은?” 줄이 뜸. 골 기록은 표로 보여주고, 회원 화면에는 실시간 순위 표가 나옴", "[운영진] 운영 단계는 진행 막대로, 신청접수는 신청 게이지·마감 카운트다운·예약자 칸으로, 팀·도우미는 준비 상황 링으로, 경기진행 일정은 경기 칸으로, 정산은 지출 비율 막대와 1인 몫 계산식으로 보여줌"]],
  ["0.3.5", "2026.10.28", ["[운영진] 신청접수 화면 공당·물당: PC는 지정·신청 명단을 한눈에 보여주고, 모바일은 신청자 수만 보여줌 (숫자를 누르면 명단)"]],
  ["0.3.4", "2026.10.28", ["[운영진] 신청접수 화면에서 공당·물당은 신청자 수만 보임. 숫자를 누르면 신청한 사람 명단이 뜸 (지정은 도우미 지정 단계에서 함)"]],
  ["0.3.3", "2026.10.28", ["화면 속 긴 설명을 ⓘ 아이콘으로 바꿈. 아이콘을 누르면(PC는 마우스를 올리면) 설명이 뜸", "설명이 빠진 자리만큼 화면을 줄여서, 스크롤 없이 한 화면에 더 많이 보임 (도우미 지정 · 공당/물당 · 운영 단계 안내 · 정산표 등)", "[운영진] 드래프트 참관자 목록은 접어 두고, 눌렀을 때 펼침"]],
  ["0.3.2", "2026.10.28", ["[운영진] 경기를 2팀 · 3팀 · 4팀으로 운영할 수 있음. 도우미 지정의 “팀 구성”에서 고르고, 신청 인원에 맞는 팀 수를 추천함 (12명 이하 2팀 · 13~21명 3팀 · 22명 이상 4팀)", "2팀은 맞대결을 원하는 경기 수(기본 6경기)만큼, 3팀은 지금처럼 9경기, 4팀은 풀리그 6경기를 1~3바퀴 진행함. 드래프트 · 타이머 · 휘슬 · 골 기록 · 순위 · 포스터가 팀 수에 맞춰 나옴", "[운영진] 4팀은 구장 2면에서 동시에 경기함. 구장마다 경기 운영자와 구장 예약자를 1명씩 정하고, 경기모드에서 구장을 골라 각자 기록함. 정산은 두 구장 사용료를 합쳐 나누고 예약자 2명 모두 사례금을 받음", "[운영진] 운영 단계마다 “지금 할 일” 안내와 “운영 흐름” 안내를 보여줌. 팀 확정 후 “팀 발표 알림”을 보내고, 경기진행 화면에서 지각 · 불참 출석 체크를 하면 정산에 그대로 반영됨", "PC 드래프트 화면에서 2팀 · 4팀일 때 화면 폭을 모두 씀"]],
  ["0.3.1", "2026.10.27", ["경기 신청 순번은 서버에 도착한 시각(마이크로초 단위)으로 정함. 휴대폰 시계와 상관없고 조작할 수 없는 기준", "오픈 시각보다 먼저 도착한 신청은 인정하지 않고, 앱이 자동으로 다시 보내 오픈 이후 시각으로 다시 찍음", "신청 버튼을 누르면 화면을 다시 그리기 전에 저장 요청부터 보냄. 오픈 1분 30초 전에 서버 시계를 다시 맞춰 버튼이 정확한 시각에 열림"]],
  ["0.3.0", "2026.10.27", ["정식 배포 전 최종 점검 버전", "경기 신청: 버튼에 손가락이 닿은 순간(서버 시계 기준)으로 순번을 정함. 처음 신청은 서버 왕복을 한 번으로 줄여 더 빨리 저장됨", "신청 오픈·마감 시각이 되는 순간 신청 버튼이 바로 열리고 닫힘 (예전에는 최대 1초 늦을 수 있음)", "드래프트 상태 값이 비어 있는 경기에서 신청 취소가 막히던 문제를 고침", "없앤 '직접 설정' 타이머 코드와 쓰지 않는 기능을 정리해 앱이 더 가볍게 동작함 (0.25초마다 돌던 점검도 없앰)", "10월 21일 예약자 자동 보정은 딱 한 번만 실행되고, 이후 운영진이 바꾼 값은 그대로 둠", "[운영진] 업데이트 내용은 운영모드에서만 볼 수 있음. 샘플 데이터 도구는 개발자에게만 보임"]],
  ["0.21.134", "2026.10.27", ["경기모드 버튼은 경기 시작 1시간 전에 나타나고, 경기가 끝나고 30분 뒤에 사라짐", "경기모드의 '직접 설정' 타이머는 없앰. 경기 운영자는 지금처럼 기록·관리를 모두 하고, 다른 회원은 Live로 경기 기록을 볼 수 있음", "경기모드(일정 경기) 기록은 그 경기의 경기 운영자만 할 수 있음. 다른 회원은 보기만 할 수 있고, 🙋 기록 권한 요청을 보내면 운영자 화면에 수락/거절이 뜸. 수락하면 기록 권한이 요청한 사람에게 넘어감", "경기 운영자는 넘겨준 기록 권한을 언제든 다시 가져올 수 있음. 경기 운영자를 정하지 않은 경기는 지금처럼 누구나 기록할 수 있음"]],
  ["0.21.133", "2026.10.27", ["휴대폰 일정 달력에서 신청 개시·마감 아이콘이 오늘 표시(노란 테두리)와 겹쳐 잘리던 문제를 고침. 아이콘은 날짜 칸 오른쪽 위에 작게 보임"]],
  ["0.21.132", "2026.10.27", ["일정 달력에 경기 신청 개시(📢)와 신청 마감(⏰) 날짜·시각이 표시됨. 표시된 날을 누르면 해당 경기가 선택됨"]],
  ["0.21.131", "2026.10.27", ["앱 아이콘을 새로 만듦. 엠블럼에 형광 라임 링과 경기장 라인을 더한 디자인 (이미 설치했다면 홈 화면 아이콘을 지우고 다시 추가하면 바뀜)"]],
  ["0.21.130", "2026.10.27", ["아직 앱으로 설치하지 않았다면 오른쪽 위 알림 버튼 옆에 '📲 앱 설치' 버튼이 보임. 안드로이드·PC 크롬은 바로 설치 창이 뜨고, 아이폰·삼성인터넷은 내 폰에 맞는 설치 방법 안내로 바로 연결됨"]],
  ["0.21.129", "2026.10.27", ["알림이 오면 홈 화면 앱 아이콘에 숫자가 뜸. 앱을 열어 알림을 읽으면 숫자가 줄어들고, 다 읽으면 사라짐 (아이폰은 iOS 16.4 이상 · 홈 화면에 추가 · 알림 허용 필요)"]],
  ["0.21.128", "2026.10.27", ["표가 있는 화면에서 화면 스크롤과 표 스크롤이 겹치지 않게 고침. 출석 관리·회원 관리·신청접수처럼 표가 한 화면에 들어가는 화면은 화면은 고정되고 표 안에서만 스크롤됨", "[운영진] 휴대폰 신청접수 화면을 더 간결하게 줄여 표와 버튼이 한 화면에 들어옴"]],
  ["0.21.127", "2026.10.27", ["앱의 모든 표에서 제목 줄은 고정되고 아래 내용만 스크롤됨 (회원·출석·신청 현황·운영비 정산·회비 관리·탈퇴/제명·기록 표 등)"]],
  ["0.21.126", "2026.10.27", ["[운영진] 신청접수 화면을 간결하게 바꿈. 신청 조건(정원·오픈·마감·순위 규칙·구장 예약자)은 한 줄, 공당·물당도 한 줄로 보임", "[운영진] 신청자 표는 제목 줄이 고정되고 목록만 스크롤됨. 신청자 추가 · 신청 마감 · 확정하고 주장 정하기 버튼이 한 줄로 표 바로 아래에 있어 스크롤 없이 보임", "[운영진] 경기 운영자는 '도우미 지정' 단계에서 정함", "화면 곳곳의 빈 여백을 줄여 불필요한 스크롤을 줄임"]],
  ["0.21.125", "2026.10.27", ["[운영진] 운영모드 신청접수 표 아래에도 신청했다가 취소한 사람 목록이 취소 시각과 함께 보임"]],
  ["0.21.124", "2026.10.27", ["[운영진] 연속 불참 ⚠️ 아이콘의 동그란 배경을 없애고, 이름 바로 오른쪽에 붙어 보이게 함"]],
  ["0.21.123", "2026.10.27", ["[운영진] 회원 관리 표에서 제목 줄은 고정되고 아래 회원 목록만 스크롤됨"]],
  ["0.21.122", "2026.10.27", ["[운영진] 10회 이상 연속 불참한 정회원은 회원 관리 표에서 이름 옆에 ⚠️ 아이콘이 뜸. 아이콘을 누르거나 마우스를 올리면 몇 회 연속 불참인지 보임"]],
  ["0.21.121", "2026.10.27", ["[운영진] PC에서 회원 관리 표의 메모·연락처 칸 폭을 줄여 옆으로 밀지 않아도 한 화면에 보이게 함 (메모에 마우스를 올리면 전체 내용이 보임)"]],
  ["0.21.120", "2026.10.27", ["[운영진] 회원 메뉴에 '탈퇴·제명' 관리를 추가함. 처리일과 사유를 기록하고, 정회원으로 되돌릴 수도 있음", "탈퇴·제명 처리된 회원은 로그인할 수 없음. 신청·명단에서도 빠지지만 회원 정보와 지난 경기 기록은 그대로 남음", "[운영진] 정회원이 10회 연속 불참하면 회원 관리 표에서 줄이 주황색으로 표시되고, '10회 연속 불참' 버튼으로 모아 볼 수 있음"]],
  ["0.21.119", "2026.10.26", ["[운영진] 카톡 투표 명단 반영: 이름 앞의 'F.M.' 머리말을 떼고 읽고, '창민'처럼 이름만 쓴 경우도 성까지 맞는 회원을 찾아줌. HY·jb 같은 영어 별명도 목록에 나옴", "[운영진] 별명을 회원과 한 번 짝지어 반영하면 기억해 두었다가 다음부터 자동으로 맞춤", "[운영진] '도형'과 '이도형'처럼 비슷한 이름이 함께 있을 때 정확한 이름이 빠지던 문제를 고침", "[운영진] 10월 29일 경기는 카톡 투표 순서가 미리 채워져 있음"]],
  ["0.21.118", "2026.10.26", ["[운영진] 회비 관리의 입력 버튼 이름을 '− 지출', '+ 매입'으로 짧게 바꿈"]],
  ["0.21.117", "2026.10.26", ["[운영진] 회비 관리를 경기 운영비 · 기타 지출 · 매입(찬조 등) 세 가지로 나눠 기록하고, 구분별로 골라 볼 수 있음", "[운영진] 경기가 끝나면(경기 기록이 모두 끝나거나 날짜가 지나면) 그 경기 정산표의 최종 금액이 경기 운영비로 자동으로 들어감. 정산 완료 전에 고친 금액도 바로 반영됨", "[운영진] 월별 현황에서 달마다 경기 운영비·기타 지출·매입·합계를 볼 수 있음"]],
  ["0.21.116", "2026.10.26", ["[운영진] 아래 메뉴 '공지'를 '운영'으로 바꾸고, 그 안에 '회비 관리'를 새로 만듦", "[운영진] 회비 관리: 지금 통장 잔액을 한 번 넣으면 정산 완료한 경기와 경기 외 입출금(구장비 지급·회비 입금 등)으로 잔액을 자동 계산함. 입출금 내역은 날짜별 잔액과 함께, 월별 현황도 볼 수 있음", "[운영진] 아직 정산을 완료하지 않은 경기가 있으면 완료 후 잔액을 미리 알려줌. 운영비 정산 화면에서는 지금 잔액만 간단히 보여주고 회비 관리로 바로 갈 수 있음"]],
  ["0.21.115", "2026.10.26", ["[운영진] 운영비 정산 공지 이미지에서 이름을 버튼 모양 칸에 하나씩 넣어 이름 중간에서 줄이 바뀌지 않게 함", "[운영진] 금액별 명단을 일반 참가자 → 지각 → 예약자 → 공당 → 물당 → 당일 불참 순서로 보여줌"]],
  ["0.21.114", "2026.10.26", ["[운영진] 운영비 정산 공지 이미지를 저장할 때 모든 글씨가 페이퍼로지 글꼴로 나옴. 굵기별 글꼴을 미리 받아서 기본 글꼴로 빠지지 않게 함"]],
  ["0.21.113", "2026.10.26", ["[운영진] 운영모드에서 오른쪽 위 운영모드 버튼 옆에 현재 앱 버전이 보임"]],
  ["0.21.112", "2026.10.26", ["[운영진] 정산표의 낼 금액·받을 금액을 '최종 금액' 한 칸으로 합침. 회원이 낼 돈은 +, 모임에서 회원에게 보낼 돈(사례금, 물 구입비 차액)은 −로 보임", "[운영진] 공지 이미지·안내문도 같은 방식으로 +/− 금액별 명단으로 정리함"]],
  ["0.21.111", "2026.10.26", ["[운영진] 운영비 정산 화면에 통장 잔액을 보여줌. 지금 잔액을 한 번만 넣으면, 이후 정산 완료하는 경기마다 걷는 돈은 더하고 돌려주는 돈·사례금은 빼서 자동으로 계산함", "[운영진] 구장비 지급·회비 입금처럼 경기 정산 밖의 입출금도 직접 넣을 수 있고, 정산 완료 전에는 완료하면 잔액이 얼마가 되는지 미리 보여줌"]],
  ["0.21.110", "2026.10.26", ["[운영진] 운영비 정산표를 원래처럼 항목별 칸으로 되돌리고, 칸 폭만 줄여서 옆으로 밀지 않아도 보이게 함 (구분 칩은 짧게: 운영·예약·공당·물당·지각·불참)"]],
  ["0.21.109", "2026.10.26", ['[운영진] 운영비 정산표를 옆으로 밀지 않아도 한눈에 보이게 줄임: 1인 몫 계산은 한 칸에 "구장 + 사례 + 음료 = 합계 → 정산 금액"으로 모으고, 구분 칩은 짧게(운영·예약·공당·물당·지각·불참) 바꿈. 폰에서는 한 사람씩 카드처럼 보임']],
  ["0.21.108", "2026.10.26", ["[운영진] 운영비 정산 맨 아래 '정산 완료' 버튼: 누르면 낼·받을 금액을 그대로 기록하고 그 경기의 신청·팀·경기 기록·물당 등록·정산을 모두 잠금. 진행 단계에 ✓가 붙고, 필요하면 '잠금 풀기'로 다시 고칠 수 있음"]],
  ["0.21.107", "2026.10.26", ["[운영진] 운영비 정산: 물당이 산 금액이 자기 몫보다 많으면 받을 금액 대신 낼 금액을 −로 표시함 (공지 이미지·안내문도 −금액으로 나옴)"]],
  ["0.21.106", "2026.10.26", ["[운영진] 운영비 정산: 물당이 산 물·음료 금액은 따로 돌려주지 않고, 그 물당의 낼 금액에서 바로 빼서 최종 금액을 계산함 (산 금액이 더 많으면 차액만 돌려받음)"]],
  ["0.21.105", "2026.10.26", ["[운영진] 운영비 정산: 참가자 목록과 개인별 정산표를 한 표로 합침. 표의 구분 칩을 눌러 지각·당일 불참 등을 바꾸면 금액이 바로 다시 계산됨"]],
  ["0.21.104", "2026.10.26", ["[운영진] 운영비 정산 결과를 회원 공지용 이미지로 저장하거나 바로 공유할 수 있음. 금액별 명단, 돌려받을 분, 입금 계좌가 함께 들어감", "[운영진] 설정 → 운영비 정산 규칙에서 입금 은행·계좌번호·예금주를 넣을 수 있음 (단톡방 안내문에도 함께 나옴)"]],
  ["0.21.103", "2026.10.26", ["[운영진] 운영비 정산에서 경기 운영자도 운영진처럼 0원으로 처리함", "[운영진] 신청접수 화면(신청 조건)과 운영비 정산 화면에서 구장 예약자·경기 운영자를 바꿀 수 있음. 경기가 끝난 뒤에도 바꿀 수 있음"]],
  ["0.21.102", "2026.10.26", ["[운영진] 운영비 정산: 구장만 예약하고 경기에 나오지 않은 예약자는 참가자(더치페이)에서 빼고, 사례금만 받도록 따로 보임"]],
  ["0.21.101", "2026.10.26", ["물당은 경기 후 앱에서 산 금액과 영수증 사진을 등록할 수 있음. 홈에 등록 안내가 뜨고, 경기 당일 MATCHDAY 카드에서도 등록할 수 있음", "[운영진] 운영비 정산: 물당들이 등록한 금액을 합쳐 음료비로 나누고 각자 낸 만큼 돌려주도록 자동 계산함. 영수증도 바로 볼 수 있음", "[운영진] 예약자는 구장 사용료를 이미 낸 상태라 정산에서는 사례금만 받도록 바꿈", "[운영진] 사례금·벌금·정산 단위·절삭 기준·벌금 쓰임은 설정의 '운영비 정산 규칙'에서 정하고, 정산 화면에는 구장 사용료·물당 구입비·참가자만 남겨 간결하게 함. 구장 사용료와 지각·불참 표시는 경기 정보에 저장됨"]],
  ["0.21.100", "2026.10.26", ["[운영진] 경기 진행 단계 맨 끝에 '운영비 정산'(시뮬레이션)을 넣음: 경기를 고르면 팀 명단·운영진·예약자·공당·물당을 불러와서, 구장 사용료·사례금·음료비와 지각·불참 벌금을 규칙대로 나누고 500원 단위로 맞춘 개인별 금액과 단톡방 안내문을 보임 (입력값은 이 기기에만 저장)", "10월 21일 경기 예약자를 도현우 님으로 바로잡음"]],
  ["0.21.99", "2026.10.26", ["[운영진] 신청자 목록 맨 앞에 No. 칸을 넣음. 순위순·신청순 어느 쪽으로 봐도 위에서부터 1, 2, 3… 순번이 붙음"]],
  ["0.21.98", "2026.10.23", ["대기자도 주차·공당·물당을 미리 신청해 둘 수 있음. 대기에서 선발되면 주차 추첨 대상과 공당·물당 후보에 자동으로 들어감 (선발되지 않으면 제외, 대기를 취소하면 함께 지워짐)"]],
  ["0.21.97", "2026.10.23", ["홈 화면에 앱으로 설치하면 앱 이름이 WDFS로 나옴 (이미 설치했다면 지우고 다시 설치하면 바뀜)"]],
  ["0.21.96", "2026.10.23", ["홈(휴대폰): 지난 경기 한 줄 요약은 원래대로 되돌림. 대신 경기에 신청한 뒤에는 다음 경기와 신청 상태, 주차·공당·물당 신청 버튼이 맨 위에 오고, 지난 경기 결과는 그 아래에 보임"]],
  ["0.21.95", "2026.10.23", ["홈(휴대폰): 경기에 신청한 뒤에는 지난 경기 요약을 한 줄로 줄여서, 신청 상태와 주차·공당·물당 신청 버튼까지 한 화면에 바로 보임"]],
  ["0.21.94", "2026.10.22", ["사용 가이드: 어떤 화면 크기에서도 세로 스크롤 없이 한 장이 한 화면에 꼭 맞게 들어가도록 함 (작은 폰은 그 장만 살짝 줄여서 보임)"]],
  ["0.21.93", "2026.10.22", ["사용 가이드: 아래로 길게 내리는 대신 한 화면씩 좌우로 넘겨 보는 방식으로 바꿈 (위쪽 목차로 바로 이동, 아래 이전·다음 버튼, PC는 ←·→ 키)"]],
  ["0.21.92", "2026.10.22", ["사용 가이드: 앱 설치 방법을 아이폰(사파리)·갤럭시(삼성인터넷)·안드로이드(크롬)별로 실제 화면과 함께 한 단계씩 넘겨 보며 따라 할 수 있게 바꿈"]],
  ["0.21.91", "2026.10.22", ["사용 가이드: 일부 화면 이미지가 세로로 늘어져 보이던 문제를 고침"]],
  ["0.21.90", "2026.10.22", ["사용 가이드(manual.html)를 지금 화면과 기능으로 새로 만듦: 새 디자인 화면·영상, 경기 당일 홈, 공당·물당·주차 신청, 득점 순위·출석 현황, 선수 이름으로 골 기록, 자책골, 전광판 좌우 바꾸기"]],
  ["0.21.89", "2026.10.22", ["경기모드 전체화면(보기 전용): 점수가 팀 이름보다 화면 가장자리 쪽에 오도록 바꿈 (1 BLUE ······ RED 0)"]],
  ["0.21.88", "2026.10.22", ["경기모드 전체화면(보기 전용): 오른쪽에 보이는 팀은 이름과 점수가 오른쪽에 붙도록 좌우 대칭으로 정렬함"]],
  ["0.21.87", "2026.10.22", ["경기모드 전체화면(크게 보기): 위쪽 ⇄ 좌우 바꾸기 버튼으로 두 팀 자리를 이 기기 화면에서만 바꿀 수 있음. 반대편에서 보는 전광판용 기기에 쓰면 진영이 맞게 보임 (점수·기록은 그대로, 설정은 기기에 저장됨)"]],
  ["0.21.86", "2026.10.22", ["경기모드 휘슬을 다시 만듦: 시작·전반 종료·후반 시작·경기 종료 휘슬이 화면의 경기 시간에 맞춰 울림", "경기 중에 전반·GK·후반 시간을 바꾸거나 일시정지·재개해도 남은 휘슬이 바뀐 시간에 맞춰 다시 예약됨", "울리고 있는 휘슬이 중간에 끊기거나 두 번 울리던 문제를 고쳤고, 블루투스 스피커처럼 소리가 늦게 나는 기기는 그만큼 미리 울림", "화면 시계를 더 자주(0.1초마다) 고쳐 그려서 휘슬과 숫자가 같이 바뀜"]],
  ["0.21.85", "2026.10.21", ["디자인: BLACK처럼 어두운 팀 색이 어두운 배경에서 잘 안 보이던 곳(팀 색 표시, 팀 이름표, 드래프트 유니폼·좌석, 경기모드 팀 칸, 득점 칩, 순위 등)에 밝은 테두리를 넣어 구분되게 함"]],
  ["0.21.84", "2026.10.21", ["경기 기록: 골 기록에 팀 대신 득점한 선수 이름이 나옴 (자책골·도움 표시 포함)", "경기 결과: 경기별 결과 아래에 득점자가 나오고, 그날의 득점 순위(골·도움)를 볼 수 있음. 자책골은 개인 득점에서 빠짐"]],
  ["0.21.83", "2026.10.21", ["경기모드: 게임 사이에 나오던 노란색 휴식 카운트다운을 없앰. 경기가 끝나면 바로 다음 경기 '시작 대기'로 보임"]],
  ["0.21.82", "2026.10.21", ["경기모드 휘슬이 경기 시간과 정확히 맞게 울리도록 고침. 화면이 잠깐 꺼지거나 소리가 멈췄다 돌아와도 남은 시간 기준으로 다시 맞춤"]],
  ["0.21.81", "2026.10.21", ["경기모드: 진행자 화면 아래 '경기 세팅 초기화' 버튼으로 대진·경기 시간 설정을 처음부터 다시 할 수 있음 (진행한 경기와 골 기록이 있으면 두 번 확인한 뒤 함께 지움)"]],
  ["0.21.80", "2026.10.21", ["경기모드: 게임마다 양 팀 선수 목록이 나오고, 이름을 누르면 그 선수 골로 기록됨. '자책골'을 누른 뒤 이름을 누르면 상대 팀 득점(자책)으로 기록됨", "경기모드: 아래 득점 기록 버튼을 누르면 그 골을 취소할 수 있음", "경기모드: 게임 시작 전에 왼쪽·오른쪽 팀 색을 바꿀 수 있고, 선수 목록도 따라 바뀜. 1라운드에서 바꾸면 2·3라운드 같은 순서 경기도 함께 바뀜"]],
  ["0.21.78", "2026.10.21", ["홈 경기 카드의 경기 시간과 장소를 크게, 아이콘과 함께 보이게 함"]],
  ["0.21.77", "2026.10.21", ["팀이 정해진 뒤부터 경기가 끝날 때까지 홈 화면에 공당·물당·주차 담당과 팀 명단이 바로 보임 (공지 이미지 대신 목록으로). 휴대폰에서는 '팀 명단 보기'를 누르면 팀별 명단이 뜸"]],
  ["0.21.76", "2026.10.21", ["클럽 엠블럼을 디자인 곳곳에 넣음: 홈 경기 카드·지난 경기 카드·나의 출석 카드 배경, 드래프트 축구장 가운데, 운영진 표시, 내 정보 카드"]],
  ["0.21.75", "2026.10.21", ["앱 디자인을 새로 바꿈: 어두운 바탕에 라임색 강조, 굵은 숫자 글꼴, 이모지 대신 선 아이콘", "홈 경기 카드·하단 메뉴·기록실·출석 카드를 새 디자인으로 정리함", "드래프트 화면: 어두운 축구장, 주장 카드 위쪽 팀 이름 영역 전체를 팀 색으로 표시"]],
  ["0.21.72", "2026.10.21", ["운영진 화면(기록실·출석 관리·설정)에 기록 시트 원본으로 바로 가는 링크를 넣음", "설정 → 기록 시트 연동에서 시트 원본 주소와 웹 앱 주소를 바꿀 수 있음. 바꾸면 모든 운영진 기기에 함께 적용됨", "출석 기록은 이제 기록 시트에서만 읽음. 앱에 함께 올라가 있던 출석부 사본은 지움"]],
  ["0.21.71", "2026.10.21", ["경기 기록을 구글 시트(기록 시트)에도 저장함. 운영진 기기에 연동 키를 넣으면 팀 구성·경기 결과·골·출석이 자동으로 시트에 쌓이고, 기록실 출석 현황은 시트 기록을 읽어 옴", "설정 → 기록 시트 연동에서 지금까지의 경기 기록과 출석부를 한 번에 시트로 옮길 수 있음"]],
  ["0.21.70", "2026.10.21", ["아래 메뉴의 '경기결과' 이름을 '기록실'로 바꿈 (경기 결과 · 출석 현황)"]],
  ["0.21.69", "2026.10.21", ["WDFS 출석부(2025·2026 시즌, 88경기)를 출석 현황에 기본으로 넣음. 따로 올리지 않아도 바로 반영됨"]],
  ["0.21.68", "2026.10.21", ["출석 관리의 '지난 출석 기록 올리기'에서 출석부 엑셀(.xlsx) 파일을 바로 올릴 수 있음. 이름 뒤 생년월일·(M) 표시는 자동으로 빼고 맞추고, 아직 회원이 아닌 이름도 저장해 뒀다가 나중에 회원을 추가하면 이어짐"]],
  ["0.21.67", "2026.10.20", ["공당·물당: 신청자는 자동으로 포함하고, 운영진이 정한 인원보다 신청자가 많으면 신청자 중에서, 모자라면 나머지 참가자 중에서 추첨해 확정함 (공당 먼저, 물당은 공당 제외). 물당 신청도 다시 할 수 있음", "드래프트 팀 색 고르기 버튼을 크게 키움", "운영진이 여러 명 들어오면 위쪽 운영진 박스에 이름이 하나씩 보임", "운영진 말풍선이 축구장 쪽(아래)으로 뜸"]],
  ["0.21.65", "2026.10.20", ["화면마다 제각각이던 버튼식 메뉴를 '상위 메뉴 → 하위 메뉴' 모양으로 통일함 (예: 운영모드 회원 → 회원 관리 · 출석 관리, 일정 → 달력 · 목록, 공지 → 팀 공지 · 월간 일정표 · 신청 안내 글 · 알림 보내기, 경기결과 → 경기 결과 · 출석 현황)"]],
  ["0.21.64", "2026.10.20", ["운영모드 회원 메뉴 표에 회원별 출석 횟수·출석률·최근 출석이 나옴. 출석 횟수를 누르면 참석한 경기 날짜를 볼 수 있음", "지난 출석 기록을 붙여넣기로 올릴 수 있음 (출석표, 날짜별 명단, 횟수 요약 형식)", "운영모드 화면 아래 '경기 도구' 줄을 없앰"]],
  ["0.21.63", "2026.10.20", ["공당·물당 정하는 방식을 바꿈. 공당은 운영진이 먼저 지정하고, 물당은 공당을 뺀 경기 참가자 중에서 운영진이 정한 인원만큼 랜덤으로 추첨함"]],
  ["0.21.62", "2026.10.20", ["경기결과 메뉴에 '출석 현황'을 추가함. 회원별 출석 수·출석률·최근 출석·연속 출석을 볼 수 있고, 이름을 누르면 출석한 날짜가 나옴 (운영모드는 회원 메뉴에서)", "모바일 팀원조정 화면에서도 채팅 내용 칸을 없애고 팀 현황을 더 넓게 보여줌", "채팅 입력할 때 화면이 들썩이지 않고 그대로 있고, 입력창만 키보드 위로 올라옴"]],
  ["0.21.61", "2026.10.20", ["운영모드 두 번째 단계를 '도우미 지정'으로 바꿈. 주장 3명을 가로 카드로 크게 보여주고, 같은 화면에서 주차 추첨과 공당·물당 지정까지 바로 할 수 있음", "버튼 크기와 색을 정리해 누를 곳이 더 잘 보이게 함"]],
  ["0.21.60", "2026.10.20", ["주차 추첨, 공당·물당, 신청자 관리, 달력 등 배경과 글씨색이 비슷해 잘 안 보이던 곳을 모두 찾아 글씨가 잘 보이게 고침 (특히 다크 모드)"]],
  ["0.21.57", "2026.10.19", ["신청 현황 명단에서 선발자와 대기자를 확실히 나눠 보여줌. 선발은 초록, 대기는 회색으로 표시하고 그 사이에 '여기까지 선발' 구분선을 넣음"]],
  ["0.21.56", "2026.10.19", ["홈 경기 카드의 '신청 현황 보기'를 노란 버튼으로 바꿔 더 눈에 띄게 함"]],
  ["0.21.55", "2026.10.16", ["드래프트 중에도 아래 메뉴가 바뀌지 않고 항상 홈·일정·경기모드·경기결과·내 정보로 고정됨. 드래프트 방은 오른쪽 위 버튼으로 들어감 (주장 Ⓒ 드래프트, 참관자 👀 참관)"]],
  ["0.21.54", "2026.10.16", ["차례가 넘어갈 때 축구공이 땅을 차고 포물선으로 날아가 다음 팀 카드 가운데에 착지한 뒤 다시 통통 튀도록 자연스럽게 바꿈", "드래프트 화면 위쪽의 단계·주장 정보 바를 없애고 그만큼 축구장과 카드를 여유롭게 배치함"]],
  ["0.21.53", "2026.10.16", ["차례 표시 NOW 대신, 차례인 팀 카드 위에서 축구공이 통통 튐. 차례가 넘어가면 공이 다음 팀으로 패스됨"]],
  ["0.21.52", "2026.10.16", ["드래프트 중 축구장 안의 검은 박스를 없애서 순번·선수 목록·선택 버튼이 축구장 위에 바로 보임"]],
  ["0.21.51", "2026.10.16", ["차례 표시를 '차례 · 내 차례!' 대신 주장 카드 오른쪽 위에 깜빡이는 NOW로 바꿈", "주장 카드에서 위쪽 정보와 선택된 선수 사이 구분선을 더 선명하게 함", "모바일 드래프트 화면에서 채팅 내용 칸을 없애고(💬 아이콘으로 보기) 그만큼 화면을 넓혀, 스크롤 없이 한 화면에 모두 보임"]],
  ["0.21.50", "2026.10.16", ["채팅 말풍선이 항상 맨 위에 떠서 축구장·카드·채팅창 등 다른 요소에 가려지지 않음"]],
  ["0.21.49", "2026.10.16", ["드래프트 선수 목록 박스 크기를 고정함. 남은 인원이 바뀌어도 박스 크기는 그대로", "선수 아이콘은 팀에 들어간 아이콘보다 살짝 큰 고정 크기로 보임"]],
  ["0.21.48", "2026.10.16", ["PC 운영모드 일정 메뉴의 달력이 화면 아래까지 길게 늘어나지 않고 적당한 크기로 보임", "경기 상세의 회차·시간·신청 날짜 입력칸이 좁게 찌그러지던 문제를 고침"]],
  ["0.21.47", "2026.10.16", ["PC 드래프트 화면에서 주장 카드에 들어간 선수 이름을 크게 키움. 유니폼 위로 넘쳐도 테두리 글씨라 잘 보임"]],
  ["0.21.46", "2026.10.16", ["드래프트 선수 아이콘을 머리 없는 반팔 유니폼 모양으로 단순하게 바꿈. 안 뽑힌 선수는 흰 유니폼, 뽑히면 팀색 유니폼", "이름이 길어도 잘리지 않게 글자 크기가 자동으로 맞춰짐"]],
  ["0.21.45", "2026.10.16", ["드래프트 선수 아이콘을 사람 상반신 모양으로 바꾸고, 뽑히면 팀색 훈련 조끼를 입음. 남은 인원에 맞춰 축구장을 꽉 채우는 크기로 보임", "확정된 지명 되돌리기는 운영진만 할 수 있음", "축구장 위에 운영진 박스를 주장 카드처럼 두고, 그 안에 되돌리기·확정·진행 메뉴 버튼을 몸", "마지막 선수가 배치돼도 자동으로 넘어가지 않고 그대로 멈춤. 운영진이 드래프트 확정을 눌러야 끝나요"]],
  ["0.21.44", "2026.10.16", ["주장으로 지정되면 주장 코드 없이 내 이름으로 로그인만 해도 화면 위에 Ⓒ 드래프트 입장 버튼이 보임", "띄어쓰기 등으로 이름이 조금 달라도 같은 사람이면 주장으로 알아봄"]],
  ["0.21.43", "2026.10.16", ["드래프트 이름표가 사람 상체 모양으로 바뀌고 몸통에 이름이 적힘. 팀에 뽑히면 그 팀 색 조끼를 입은 모습으로 바뀜"]],
  ["0.21.42", "2026.10.16", ['[운영진] 회원 관리에 같은 이름 회원이 있으면 "한 사람으로 합치기"가 뜸. 신청·팀·경기 기록·골/도움·연락처·로그인 비밀번호까지 한 사람으로 합쳐짐', "앞으로는 띄어쓰기나 (게) 표시만 다른 이름도 같은 회원으로 찾아서 중복이 생기지 않음"]],
  ["0.21.41", "2026.10.16", ['[운영진] 드래프트가 끝난 뒤 "드래프트 다시하기"로 주장·팀 색은 그대로 두고 순번 정하기부터 다시 할 수 있음', "[운영진] 월간 일정표 화면을 팀 공지 화면과 같은 배치(왼쪽 입력·시안·글꼴, 오른쪽 미리보기)로 맞춤"]],
  ["0.21.40", "2026.10.16", ["드래프트 남은 선수 이름표에 사람 아이콘이 붙음(이름 글자 크기는 그대로)"]],
  ["0.21.39", "2026.10.16", ['드래프트 화면을 간단하게: "○○ 주장 차례"·"직전 지명" 안내를 없애고, 지명 순서를 팀 색 동그라미로 보임. 지금 차례 동그라미가 크게 빛나요']],
  ["0.21.38", "2026.10.16", ["드래프트에서 차례인 팀 카드가 굵은 노란 테두리와 깜빡이는 빛으로 크게 강조되고, 다른 팀 카드는 흐리게 보임"]],
  ["0.21.37", "2026.10.16", ["드래프트에서 주장이 선수를 고르면 이름표가 남은 선수 명단에서 날아와 그 팀 카드 안으로 쏙 들어감", "드래프트 참관자로 지정된 회원이 PC에서도 드래프트를 실시간으로 볼 수 있음"]],
  ["0.21.36", "2026.10.16", ["신청 현황 표를 순위순과 신청순으로 바꿔 볼 수 있음"]],
  ["0.21.35", "2026.10.16", ["신청 현황 표의 제목과 내용 칸 정렬을 맞춤(PC에서는 표 폭도 알맞게 줄임)"]],
  ["0.21.34", "2026.10.16", ["신청 현황을 표로 보임: 신청순 · 이름 · 신청 시각 · 순위 · 상태(선발/대기). 취소한 사람과 마감 후 취소한 사람은 표 아래에 따로 보임"]],
  ["0.21.33", "2026.10.16", ['홈 경기 카드의 "신청 인원"이나 일정 카드의 신청 인원을 누르면 지금 신청 현황(선발·대기)을 볼 수 있음']],
  ["0.21.32", "2026.10.16", ["팀 운영진은 신청 0순위가 아님. 0순위는 그 경기의 구장 예약자(신청 시)와 경기 운영자만"]],
  ["0.21.31", "2026.10.16", ["PC 화면에서 메뉴가 위쪽 가로 메뉴로 바뀌고, 내용은 화면 가운데에 보임"]],
  ["0.21.30", "2026.10.16", ["[운영진] 공지 포스터 시안을 완전히 새로 만듦: 클래식·매거진·티켓·스플릿·전광판·타이포 6가지 구성에 색 조합 8가지", '[운영진] "🎲 새 시안 보기"를 누를 때마다 구성·색·글꼴을 새로 섞은 시안 5개가 나옴', "[운영진] 월간 일정표도 클래식·달력·리스트·전광판·타이포 시안과 글꼴을 골라 만들 수 있음"]],
  ["0.21.29", "2026.10.16", ["[운영진] 회원 관리에서 운영진 체크 대신 회원 유형(운영진·특별회원·정회원·장불회원·게스트)으로 고르도록 바꿈", "운영모드는 운영진과 특별회원만 들어갈 수 있음. 운영진은 지금처럼 신청 0순위"]],
  ["0.21.28", "2026.10.16", ['[운영진] 공지 포스터 글꼴을 페이퍼로지·에스코어드림·프리텐다드·나눔고딕·나눔명조·나눔손글씨(펜·붓) 중에서 고를 수 있음. "디자인 추천"을 고르면 디자인마다 어울리는 글꼴이 자동으로 들어감', "포스터 글꼴은 필요한 것만 그때그때 받아서 더 빨리 그려짐"]],
  ["0.21.27", "2026.10.16", ["[운영진] 공지 메뉴 맨 위에서 엘리베이터 비밀번호와 공지사항(최대 3줄)을 입력하면 포스터에 바로 반영됨. 팀 색이 정해지기 전에도 미리 입력할 수 있음", "[운영진] 공지 포스터 디자인을 스타디움·나이트·클린·팀 컬러 4가지 중에서 골라 배포할 수 있음"]],
  ["0.21.26", "2026.10.16", ["디자인 다듬기: 운영모드 버튼은 운영진에게만 보이고, 회원은 내 정보 맨 아래에서 들어갈 수 있음", "PC 홈의 MATCH REVIEW에 지난 경기 9경기 결과가 한눈에 보임", "신청자 보기에서 내 상태가 색으로 구분되고, 대기자는 대기 순번과 순위로 보임", "경기모드에서 고를 경기가 없을 때 불필요한 선택 칸을 숨김", "[운영진] 신청자 표의 순위 규칙 설명을 접어 두고, 당번 요약과 달력 범례가 휴대폰에서 깔끔하게 보임"]],
  ["0.21.25", "2026.10.16", ['일정 카드의 "📅 캘린더에 추가"로 경기 일정을 아이폰·구글 캘린더에 넣을 수 있음(경기 2시간 전 알림)', '[운영진] 신청자 직접 추가 때 회원 명단에 없는 이름은 "게스트로 추가" 버튼으로 바로 넣을 수 있음', "공지 이미지 저장 파일명에 날짜와 회차가 들어감"]],
  ["0.21.24", "2026.10.16", ["전체 코드를 다시 점검해 쓰지 않는 코드를 정리하고 더 가볍고 빠르게 만듦", "[중요] 경기 운영자가 지정되지 않은 경기에서 신청 인원이 0명으로 보이거나 신청 확정 시 명단이 비는 문제를 고침", "로그인 전에 신청한 뒤 로그인해도 내 신청이 그대로 이어짐. 이름 나중에 입력하기도 정상 동작함", "대기자는 순위(1→2→3순위) 순서로 번호가 매겨짐. 대기 상태에서는 마감 후에도 대기 취소를 할 수 있음", "신청자 보기 맨 위에 내 선발·대기 순번이 보임", "드래프트에서 내 차례가 되면 진동과 안내가 뜸", "경기 타이머·휘슬·사다리를 모든 기기에서 서버 시각 기준으로 맞춤", "경기모드에서 휘슬 켜기/끄기가 진행 중인 경기에도 바로 적용되고, 시작 버튼을 두 번 눌러도 한 번만 시작됨", "경기모드 중에는 화면을 당겨도 새로고침되지 않음", "사용 설명서 용량을 약 40% 줄임"]],
  ["0.21.23", "2026.10.16", ["경기모드 크게 보기를 태블릿에서도 스마트폰 화면을 그대로 확대한 모습으로 보임"]],
  ["0.21.22", "2026.10.16", ['[운영진] 주장 지정·드래프트·밸런스 조정 단계에서 "신청 단계" 또는 "주장 지정 단계"로 되돌릴 수 있음. 신청 단계로 되돌리면 신청자 명단을 다시 고칠 수 있음']],
  ["0.21.21", "2026.10.16", ["[운영진] 신청자 목록을 순위순과 신청순으로 바꿔 볼 수 있음"]],
  ["0.21.20", "2026.10.16", ['신청 인원을 "전체 신청 인원 / 정원"으로 보임. 정원이 차도 대기자까지 합친 전체 인원이 보임']],
  ["0.21.19", "2026.10.15", ["[운영진] 경기진행 화면에서 1~9경기 대진(맞붙는 팀)을 경기마다 바꿀 수 있음. 끝난 경기는 골 기록도 함께 옮겨짐"]],
  ["0.21.18", "2026.10.15", ["[운영진] 드래프트에서 사다리·카드로 정해진 순번을 첫 지명 전까지 직접 바꿀 수 있음"]],
  ["0.21.17", "2026.10.15", ["구장 예약자는 직접 참가 신청을 해야 0순위로 들어감. 신청하지 않으면 신청자 명단에 나오지 않음"]],
  ["0.21.16", "2026.10.15", ["[운영진] 신청자 표에서 신청을 언제든 삭제할 수 있음(마감 후에도, 3순위 기록 없이)", "[운영진] The Base 구장 신청자의 0~3순위를 직접 바꿀 수 있음. 순위 칸을 눌러 고르고, 자동 계산으로 되돌릴 수도 있음"]],
  ["0.21.15", "2026.10.02", ["크게 보기에서 시계를 화면 가득 가장 크게 보여 주도록 배치를 바꿈"]],
  ["0.21.14", "2026.10.02", ["크게 보기 화면이 일부 폰에서 모양 없이 나오던 문제를 고침", "업데이트 직후 화면 스타일이 옛 버전으로 남지 않도록 자동으로 다시 받음"]],
  ["0.21.13", "2026.10.02", ['경기모드 "⛶ 크게 보기": 점수와 시간을 화면 가득 크게 보여 주고, 휴대폰을 가로로 돌려 쓸 수 있음']],
  ["0.21.12", "2026.10.02", ["[운영진] 기본 알림(신청 오픈·마감 임박·경기 당일·대기→선발·주장 지정·팀 발표)도 자동 알림 목록에서 고치거나 끄고 지울 수 있음", "받은 알림을 하나씩 또는 모두 지울 수 있음"]],
  ["0.21.11", "2026.10.02", ["[운영진] 알림 보내기의 회원 목록을 ㄱ~ㅎ 탭으로 나눠 보임 (선택됨 탭, 탭별 모두 선택·해제)"]],
  ["0.21.10", "2026.10.02", ["오른쪽 위 🔔에서 받은 알림을 모아 볼 수 있음", "[운영진] 알림 보내기 화면을 발송 그룹 · 회원 목록 · 메시지로 나눔", "[운영진] 자동 알림: 내용·대상·보내는 때(특정 날짜, 또는 경기마다 신청 오픈·마감·경기 시작 몇 시간 전후)를 정해 두면 자동으로 보냄"]],
  ["0.21.9", "2026.10.02", ['[운영진] 공지 메뉴의 "알림 보내기"에서 전체·신청자·참가자·공당·물당·주차 신청자 또는 원하는 회원만 골라 알림을 보낼 수 있음']],
  ["0.21.8", "2026.10.02", ["휴대폰 알림: 신청 오픈, 마감 임박, 대기→선발, 주장 지정, 팀 발표, 경기 당일, 운영진 공지 (내 정보에서 켜고 종류별로 고를 수 있음)"]],
  ["0.21.7", "2026.10.02", ["운영모드를 쓰다가 앱을 닫고 다시 열면, 운영모드가 꺼지고 항상 홈에서 시작함"]],
  ["0.21.6", "2026.10.02", ["[운영진] 예전에 취소했는데 남아 있던 주차·공당·물당 기록을 신청자 화면에서 한 번에 정리할 수 있음"]],
  ["0.21.5", "2026.10.02", ["신청을 취소하거나 신청자 명단에서 빠지면 주차·공당·물당 신청과 지정도 자동으로 취소됨"]],
  ["0.21.4", "2026.10.02", ["[운영진] 신청자 목록에 본인 신청 · 운영진 추가 · 카톡 반영을 구분해서 보임", "업데이트 내용이 앱을 열 때 자동으로 뜨지 않음(내 정보 → 업데이트 내용에서 볼 수 있음)"]],
  ["0.21.3", "2026.10.02", ["[운영진] 신청자를 직접 추가할 때 회원 명단에 없는 이름은 막고, 게스트는 이름 뒤에 (게)를 붙여야 추가됨", "[운영진] 직접 추가하면 새로고침 없이 바로 목록에 반영됨"]],
  ["0.21.2", "2026.10.02", ["[운영진·베타] 카톡 투표 참여자 화면 캡처를 여러 장 올리면 이름을 자동으로 읽어서 신청 순서에 반영함"]],
  ["0.21.1", "2026.10.02", ["[운영진·베타] 카톡 투표 명단을 붙여넣으면 회원과 자동으로 맞춰 신청 순서에 한 번에 반영함", '[운영진·베타] 직접 바꾼 순서를 "실제 신청 순서"로 되돌리는 버튼', "[회원] 신청자 보기는 신청한 순서대로, 순위 표시는 The Base 구장에서만 보임", "[운영진] 경기 메뉴는 진행이 시작된 다음 경기를 먼저 보여 주고, 신청자 현황에 공당·물당 신청이 보임", "앱을 새로 열면 항상 홈에서 시작함"]],
  ["0.21", "2026.10.02", ["[운영진] 베타테스트 기간에는 신청자 순번을 바꿀 수 있음(설정 → 서비스 상태에서 정식 오픈하면 잠김)", '경기모드 "일정 경기"에서 경기 일정을 직접 고를 수 있음. 다음 경기는 시작 1시간 전부터, 지난 경기는 끝나고 1시간까지만 고를 수 있음', "[운영진] 로딩 화면 배경 사진을 최대 5장까지 올리면, 앱을 열 때마다 무작위로 보임", "배경 사진은 전체를 어둡게 깔아서 엠블럼과 글자가 또렷함", "사진 속 주인공이 가운데 엠블럼에 가리지 않게, 사진 크기와 위치를 자동으로 맞춤"]],
  ["0.20", "2026.10.02", ["[운영진] 회원 관리 표에 스프레드시트처럼 열마다 정렬(오름·내림차순)과 값 골라 보기 필터를 넣음"]],
  ["0.19", "2026.10.02", ["베타테스트 대비 전체 최적화: 다시 열 때 화면·스타일·앱 파일을 폰 저장본에서 바로 불러와 훨씬 빨라짐", "서버 연결 준비를 앱 시작과 동시에 해서 첫 화면이 빨라짐", "데이터가 한꺼번에 들어와도 화면을 한 번만 다시 그려서 더 부드러워짐", "쓰지 않는 코드와 화면 스타일을 정리하고 엠블럼 이미지를 가볍게 줄임", "드래프트 화면 아래 채팅 기록 글자가 겹쳐 보이던 문제를 고침"]],
  ["0.18", "2026.10.01", ["업데이트 내용을 내 정보에서 확인할 수 있음", "로딩 화면은 앱을 처음 열 때만 보이고, 새로고침은 바로 됨"]],
  ["0.17", "2026.10.01", ["신청 순번을 서버에 도착한 시각(1/1000초)으로 정함. 폰 시계나 조작으로 바꿀 수 없음", "마감 시각 이후에 도착한 신청은 인정되지 않음", "앱이 데이터를 폰에 저장해 두고 바뀐 것만 받아서 더 빠르고 가벼워짐"]],
  ["0.16", "2026.10.01", ["앱을 열 때 클럽 엠블럼 로딩 화면", '경기모드 "직접 설정": 일정 없이 팀·경기 수·시간을 정해 경기 진행과 결과 정리', "운영모드 비밀번호 변경", "드래프트 참관자 지정", "연습 데이터를 항목별로 지우기"]],
  ["0.15", "2026.10.01", ["NEXT MATCH 카드 배경을 풋살장으로 바꿈"]],
  ["0.14", "2026.10.01", ["신청하기 버튼을 NEXT MATCH 카드 바로 아래로 옮겨, 홈 화면이 가려지지 않음", "폰 크기에 맞춰 홈 화면 크기가 자동으로 조절돼서 신청 버튼이 항상 바로 보임"]],
  ["0.13", "2026.10.01", ["홈·운영·경기모드 화면에서 겹치는 정보를 정리함"]],
  ["0.12", "2026.10.01", ["경기 추가 때 장소를 목록에서 고르거나 직접 입력", "정식 출시 전이라 버전을 0.x로 표기함"]]
];
function composeBootBg(im) {
  const W = 1080, H = 1920;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d");
  c.imageSmoothingQuality = "high";
  const sw = 96, sh = Math.max(8, Math.round(96 * im.height / im.width));
  const t2 = document.createElement("canvas");
  t2.width = sw;
  t2.height = sh;
  const tc = t2.getContext("2d");
  tc.drawImage(im, 0, 0, sw, sh);
  const d = tc.getImageData(0, 0, sw, sh).data;
  const Lm = new Float32Array(sw * sh);
  for (let i = 0; i < sw * sh; i++) Lm[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  const E = [];
  for (let y = 1; y < sh - 1; y++) for (let x = 1; x < sw - 1; x++) {
    const i = y * sw + x;
    E.push([Math.abs(Lm[i + 1] - Lm[i - 1]) + Math.abs(Lm[i + sw] - Lm[i - sw]), x / sw, y / sh]);
  }
  E.sort((a, b) => b[0] - a[0]);
  const top = E.slice(0, Math.max(10, Math.round(E.length * 0.12)));
  let sx = 0, sy = 0, sg = 0;
  top.forEach(([g, x, y]) => {
    sx += g * x;
    sy += g * y;
    sg += g;
  });
  const fx = sg ? sx / sg : 0.5, fy = sg ? sy / sg : 0.5;
  const cov = Math.max(W / im.width, H / im.height);
  const bl = document.createElement("canvas");
  bl.width = 27;
  bl.height = 48;
  const bc = bl.getContext("2d");
  bc.imageSmoothingQuality = "high";
  const bw = im.width * cov * bl.width / W, bh = im.height * cov * bl.height / H;
  bc.drawImage(im, (bl.width - bw) / 2, (bl.height - bh) / 2, bw, bh);
  c.drawImage(bl, 0, 0, W, H);
  c.fillStyle = "rgba(0,0,0,.4)";
  c.fillRect(0, 0, W, H);
  let s = W / im.width;
  if (im.height * s > H * 1.6) s = H * 1.6 / im.height;
  const fw = im.width * s, fh = im.height * s;
  const X = Math.max(W - fw, Math.min(0, W / 2 - fx * fw));
  const target = (fy < 0.5 ? 0.24 : 0.78) * H;
  const T = fh <= H ? Math.max(0, Math.min(H - fh, target - fy * fh)) : Math.max(H - fh, Math.min(0, target - fy * fh));
  if (fw < W) c.drawImage(im, (W - fw) / 2, T, fw, fh);
  else c.drawImage(im, X, T, fw, fh);
  if (fh < H) {
    const fade = 90;
    if (T > 0) {
      const g = c.createLinearGradient(0, T, 0, T + fade);
      g.addColorStop(0, "rgba(0,0,0,.55)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(0, T, W, fade);
    }
    if (T + fh < H) {
      const g = c.createLinearGradient(0, T + fh - fade, 0, T + fh);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,.55)");
      c.fillStyle = g;
      c.fillRect(0, T + fh - fade, W, fade);
    }
  }
  return { cv, fx, fy, T, fh };
}
function bootBgs() {
  const m = S.meta || {};
  const out = [];
  Object.keys(m).filter((k) => /^bootbg(_\d+)?$/.test(k)).sort().forEach((k) => {
    if (m[k]?.img) out.push({ id: k, img: m[k].img, at: m[k].at || 0 });
  });
  return out.slice(0, 5);
}
const VAPID_KEY = "BDpr-sq8atUkF4gE-k0-yr1mwfcGt3K1vr0ZWI4TDMSsJnPnrFYSm4N-KRS7W6gPQvYHTxCKe3IB8yeoVTANOXk";
const NOTI_TYPES = [["open", "📢 신청 오픈", "신청이 열리면"], ["closing", "⏰ 마감 임박", "아직 신청 안 했을 때 마감 2시간 전"], ["promote", "🎉 대기 → 선발", "내가 선발로 올라갔을 때"], ["captain", "Ⓒ 주장 지정", "내가 주장이 됐을 때"], ["team", "📣 팀 발표", "드래프트가 끝나면 내 팀 안내"], ["day", "⚽ 경기 당일", "경기 날 낮 12시에 시간·구장 안내"], ["notice", "📝 운영진 공지", "운영진이 보내는 공지"]];
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function pushSupport() {
  if (IS_ARTIFACT || !S.fbApp) return "preview";
  if (isIOS() && !isStandalone()) return "ios-browser";
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return "unsupported";
  return "ok";
}
async function fcm() {
  const M2 = await __vitePreload(() => import("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js"), true ? [] : void 0, import.meta.url);
  if (!await M2.isSupported()) throw new Error("unsupported");
  return M2;
}
async function pushEnable() {
  const sup = pushSupport();
  if (sup !== "ok") {
    toast(sup === "ios-browser" ? '아이폰은 "홈 화면에 추가"한 앱에서만 알림을 받을 수 있음.' : "이 기기·브라우저는 알림을 지원하지 않음.");
    return;
  }
  const pid = myPid();
  if (!pid) {
    toast("로그인한 뒤에 켤 수 있음.");
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm !== "granted") {
    if (perm === "denied" && !S.pushAsking) S.sheet = { type: "notiblock" };
    else toast("허용을 눌러야 알림이 켜짐.");
    render();
    return;
  }
  try {
    const M2 = await fcm();
    const reg = await navigator.serviceWorker.ready;
    const token = await M2.getToken(M2.getMessaging(S.fbApp), { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
    if (!token) throw new Error("no token");
    save("pushToken", token);
    save("pushOff", false);
    await S.store.set("pushTokens/" + token, { pid, at: Date.now(), ua: navigator.userAgent.slice(0, 120), ios: isIOS() });
    S.np = { ...S.np || {}, ...Object.fromEntries(NOTI_TYPES.map(([k]) => [k, true])), on: true };
    await S.store.set("notifPrefs/" + pid, { ...S.np, at: Date.now() });
    pushListen();
    toast("알림을 켬! 🔔");
    render();
  } catch (e) {
    console.error(e);
    toast("알림을 켜지 못함: " + (e.code || e.message || "알 수 없음"));
  }
}
async function pushDisable() {
  save("pushOff", true);
  const pid = myPid();
  const t2 = load("pushToken", null);
  try {
    if (t2) await S.store.del("pushTokens/" + t2);
  } catch {
  }
  save("pushToken", null);
  if (pid) {
    try {
      await S.store.set("notifPrefs/" + pid, { ...S.np || {}, on: false, at: Date.now() });
    } catch {
    }
    S.np = { ...S.np || {}, on: false };
  }
  toast("이 폰의 알림을 끔.");
  render();
}
const UI_KEYS = { whistle: "whistle", fsflip: "fsFlip", theme: "theme" };
function saveUI(k, v) {
  save(k, v);
  const pid = myPid();
  if (!pid || isTest() || isMaster()) return;
  S.np = { ...S.np || {}, ui: { ...S.np?.ui || {}, [k]: v } };
  S.store.set("notifPrefs/" + pid, { ...S.np, at: Date.now() }).catch(() => {
  });
}
function restoreUI() {
  const u = S.np?.ui;
  if (!u) return;
  let ch = false;
  for (const [k, sk] of Object.entries(UI_KEYS)) {
    if (!(k in u)) continue;
    let loc;
    try {
      loc = localStorage.getItem("wf:" + k);
    } catch {
    }
    if (loc === null || loc === void 0) {
      save(k, u[k]);
      S[sk] = u[k];
      ch = true;
    }
  }
  if (ch) {
    applyTheme();
    render();
  }
}
let PUSH_SYNCED = "";
async function pushResync() {
  const pid = myPid();
  if (!pid || isTest() || isMaster() || PUSH_SYNCED === pid || pushSupport() !== "ok" || typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const old = load("pushToken", null);
  if (S.np?.on === false || load("pushOff", false)) return;
  PUSH_SYNCED = pid;
  try {
    const M2 = await fcm();
    const reg = await navigator.serviceWorker.ready;
    const token = await M2.getToken(M2.getMessaging(S.fbApp), { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
    if (!token) return;
    if (token !== old) {
      save("pushToken", token);
      if (old) {
        try {
          await S.store.del("pushTokens/" + old);
        } catch {
        }
      }
    }
    await S.store.set("pushTokens/" + token, { pid, at: Date.now(), ua: navigator.userAgent.slice(0, 120), ios: isIOS() });
    if (!S.np?.on) {
      S.np = { ...S.np || {}, ...Object.fromEntries(NOTI_TYPES.map(([k]) => [k, true])), on: true };
      await S.store.set("notifPrefs/" + pid, { ...S.np, at: Date.now() });
    }
    pushListen();
    render();
  } catch (e) {
    PUSH_SYNCED = "";
    console.warn("push resync", e);
  }
}
let PUSH_LISTEN = false;
async function pushListen() {
  if (PUSH_LISTEN || pushSupport() !== "ok" || Notification.permission !== "granted") return;
  PUSH_LISTEN = true;
  try {
    const M2 = await fcm();
    M2.onMessage(M2.getMessaging(S.fbApp), (m) => {
      const n = m.notification || {};
      toast(`${n.title || "알림"} · ${n.body || ""}`);
    });
  } catch (e) {
    console.warn(e);
  }
}
function pushAutoAsk() {
  if (S.pushAsking || !myPid() || isTest() || isMaster() || pushSupport() !== "ok" || typeof Notification === "undefined" || Notification.permission !== "default" || S.np?.on === false || load("pushOff", false) || load("pushAsked", 0) > Date.now() - 3 * 864e5) return;
  S.pushAsking = true;
  save("pushAsked", Date.now());
  pushEnable().finally(() => {
    S.pushAsking = false;
  });
}
document.addEventListener("pointerup", () => {
  if (S.npLoaded) pushAutoAsk();
}, { passive: true });
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener?.("controllerchange", () => {
  PUSH_SYNCED = "";
  setTimeout(() => pushResync(), 1500);
});
async function loadPrefs() {
  const pid = myPid();
  if (!pid || S.npLoaded === pid) return;
  S.npLoaded = pid;
  try {
    S.np = await S.store.get("notifPrefs/" + pid) || null;
  } catch {
    S.np = null;
  }
  if (S.np && S.np.on !== false && NOTI_TYPES.some(([k]) => S.np[k] === false)) {
    S.np = { ...S.np, ...Object.fromEntries(NOTI_TYPES.map(([k]) => [k, true])) };
    S.store.set("notifPrefs/" + pid, { ...S.np, at: Date.now() }).catch(() => {
    });
  }
  restoreUI();
  render();
  pushResync();
}
const notiBlocked = () => pushSupport() === "ok" && Notification.permission === "denied";
const NB_HOST = "weekdaysfutsal.github.io";
function notiSteps() {
  const os = devOS(), app = isStandalone();
  const icon = ["홈 화면의 WD_FUTSAL 아이콘을 길게 누르기", "<b>ⓘ 앱 정보</b> › <b>알림</b> › <b>허용</b>"];
  if (os === "ios") return [[null, [["아이폰 <b>설정</b> 앱 열기"], ["<b>알림</b> › <b>WD_FUTSAL</b>"], ["<b>알림 허용</b> 켜기"]]]];
  if (os === "sam") return [app && ["앱 알림 켜기", icon.map((x) => [x])], [app ? "그래도 안 켜지면" : null, [["삼성 인터넷 앱 › 메뉴 <b>≡</b> › <b>설정</b>"], ["<b>사이트 및 다운로드</b> › <b>사이트 알림</b>"], ["오른쪽 위 <b>⋮</b> › <b>허용 또는 차단된 사이트</b>"], ["아래 주소를 <b>허용</b>으로 바꾸기", 1]]]].filter(Boolean);
  if (os === "chr") return [app && ["앱 알림 켜기", icon.map((x) => [x])], [app ? "그래도 안 켜지면" : null, [["크롬 앱 › 메뉴 <b>⋮</b> › <b>설정</b>"], ["<b>사이트 설정</b> › <b>알림</b>"], ["차단됨 목록에서 아래 주소를 눌러 <b>허용</b>", 1]]]].filter(Boolean);
  return [[null, [["주소창 왼쪽의 <b>사이트 정보</b> 아이콘 누르기"], ["<b>알림</b>을 <b>허용</b>으로 바꾸기"], ["화면 새로고침"]]]];
}
function notiBlockSheet() {
  return `<div class="nbk"><h4>알림이 차단돼 있음</h4><p class="nbk-p">${devOS() ? "휴대폰" : "브라우저"} 설정에서 직접 허용해야 켜짐.</p>${notiSteps().map(([t2, L]) => `${t2 ? `<h5>${t2}</h5>` : ""}<ol>${L.map(([x, host]) => `<li><span>${x}${host ? `<code>${NB_HOST}</code>` : ""}</span></li>`).join("")}</ol>`).join("")}<p class="nbk-n">메뉴 이름은 기종에 따라 조금 다를 수 있음.</p><button class="btn primary block" data-act="notirecheck">허용했음 · 알림 켜기</button></div>`;
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && S.sheet?.type === "notiblock" && typeof Notification !== "undefined" && Notification.permission === "granted") {
    S.sheet = null;
    pushEnable();
  }
});
function notiCard() {
  const sup = pushSupport();
  const on = typeof Notification !== "undefined" && Notification.permission === "granted" && !!load("pushToken", null) && S.np?.on !== false;
  if (sup === "preview") return `<div class="panel pad"><p class="note" style="margin:0">알림은 실제 앱 주소(GitHub)에서 켤 수 있음.</p></div>`;
  if (sup === "ios-browser") return `<div class="panel pad"><b>📱 아이폰은 홈 화면 앱에서만 알림을 받을 수 있음</b><p class="note" style="margin:6px 0 0">사파리 아래 공유 버튼 → <b>홈 화면에 추가</b> → 홈 화면의 WD_FUTSAL 아이콘으로 열고, 여기서 알림을 켜기. (iOS 16.4 이상)</p></div>`;
  if (sup !== "ok") return `<div class="panel pad"><p class="note" style="margin:0">이 기기·브라우저는 알림을 지원하지 않음. 크롬이나 홈 화면 앱으로 열기.</p></div>`;
  return `<div class="panel pad e-prefs"><div class="e-pref"><span>알림${ib("신청 오픈, 선발, 팀 발표 등을 이 폰으로 알림")}</span>${egToggle(on ? "pushoff" : "pushon", on, "알림")}</div>${notiBlocked() ? '<button class="nbk-go" data-act="notiblock"><span>휴대폰에서 차단돼 있음</span><b>푸는 방법 ›</b></button>'.replace("휴대폰", devOS() ? "휴대폰" : "브라우저") : ""}</div>`;
}
function egToggle(act, on, label) {
  return `<button class="eg-tg ${on ? "on" : ""}" data-act="${act}" role="switch" aria-checked="${!!on}" aria-label="${label}"><i aria-hidden="true"></i><span>${on ? "ON" : "OFF"}</span></button>`;
}
function selSet(s0) {
  if (!s0) return /* @__PURE__ */ new Set();
  return new Set(s0.stage === "apply" ? classify(s0).sel.map((r) => r.pid).filter(Boolean) : s0.applicants || []);
}
function watchPromote(sid, before, exclude) {
  const s0 = S.sessions[sid], q0 = S.q?.[sid];
  let n = 0;
  const chk = () => {
    const s1 = S.sessions[sid];
    if (s1 === s0 && S.q?.[sid] === q0 && ++n < 8) return setTimeout(chk, 1500);
    const after = selSet(s1);
    const up = [...after].filter((p0) => !before.has(p0) && !(exclude || []).includes(p0));
    if (up.length) queuePush({ type: "promote", pids: up, sid });
  };
  setTimeout(chk, 1500);
}
function watchInbox() {
  const pid = myPid();
  if (!S.store || S.inboxPid === pid) return;
  try {
    S.unInbox && S.unInbox();
  } catch {
  }
  S.inboxPid = pid;
  S.inbox = [];
  if (!pid) return;
  S.unInbox = S.store.watchCol("inbox/" + pid + "/items", (docs) => {
    S.inbox = docs.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 50);
    syncBadge();
    renderSoon();
  }, { order: "at", limit: 50 }, () => {
  });
}
function syncBadge() {
  const n = myPid() ? (S.inbox || []).filter((x) => !x.read).length : 0;
  if (S.badgeN === n) return;
  S.badgeN = n;
  try {
    if (n && navigator.setAppBadge) navigator.setAppBadge(n).catch(() => {
    });
    else if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {
    });
  } catch {
  }
  try {
    navigator.serviceWorker?.ready.then((r) => r.active?.postMessage({ type: "badge", n })).catch(() => {
    });
  } catch {
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    S.badgeN = null;
    syncBadge();
  }
});
function inboxSheet() {
  const L = S.inbox || [];
  const ico = { open: "📢", closing: "⏰", promote: "🎉", captain: CAPC, team: "📣", day: "⚽", notice: "📝" };
  const when = (t2) => {
    const d = new Date(t2);
    const diff = (Date.now() - t2) / 6e4;
    return diff < 1 ? "방금" : diff < 60 ? Math.floor(diff) + "분 전" : diff < 1440 ? Math.floor(diff / 60) + "시간 전" : `${d.getMonth() + 1}.${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  };
  return `<h4>🔔 받은 알림</h4>${L.length ? `<div class="inbox">${L.map((x) => `<div class="nti ${x.read ? "" : "new"}"><span class="nti-ico">${ico[x.type] || "🔔"}</span><div class="nti-b"><b>${esc(String(x.title || "").replace(/^[📢⏰🎉👑Ⓒ📣⚽📝]\s*/u, ""))}</b><p>${esc(x.body || "").replace(/\n/g, "<br>")}</p><small>${when(x.at || 0)}</small></div><button class="nti-del" data-act="ibdel" data-id="${x.id}" aria-label="이 알림 지우기">✕</button></div>`).join("")}</div>` : '<p class="empty">아직 받은 알림이 없음.</p>'}${L.length ? '<button class="btn sm danger" style="margin-top:10px" data-act="ibclear">모두 지우기</button>' : ""}${ibm(`최근 50개까지 보임. 휴대폰 알림을 켜지 않아도 여기에는 쌓임.`)}`;
}
async function markInboxRead() {
  const pid = myPid();
  const un = (S.inbox || []).filter((x) => !x.read && x.id);
  un.forEach((x) => x.read = true);
  syncBadge();
  for (const x of un) {
    try {
      await S.store.update(`inbox/${pid}/items/${x.id}`, { read: true });
    } catch {
    }
  }
}
async function queuePush(doc) {
  try {
    await S.store.add("pushQueue", { ...doc, by: myPid() || (S.admin ? "admin" : ""), at: Date.now() });
  } catch (e) {
    console.warn("push queue", e);
  }
}
async function closePush(s) {
  try {
    if (!s?.date || s.closePushAt || s.practice || !myPid() || isTest() || !s.applyClose || s.stage !== "apply") return;
    const cm = new Date(s.applyClose).getTime();
    if (!(cm <= nowS()) || nowS() - cm > 6 * 36e5) return;
    S.cpTry || (S.cpTry = {});
    if (S.cpTry[s.date]) return;
    S.cpTry[s.date] = 1;
    const c = classify(s);
    const sel = [...new Set(c.sel.map((r) => r.pid).filter(Boolean))], wait = (c.wait || []).map((r) => r.pid).filter(Boolean);
    if (!sel.length) return;
    let mine = false;
    await S.store.txn(sp(s.date), (d) => {
      if (!d || d.closePushAt) return null;
      mine = true;
      return { ...d, closePushAt: Date.now() };
    }).catch(() => {
    });
    if (!mine) return;
    const when = `${fmtDate(s.date)} ${s.time || ""} · ${venueTxt(s) || ""}`.trim();
    await queuePush({ type: "promote", title: "✅ 선발 확정", body: `${when}
선발 ${sel.length}명 확정. 팀 발표 후 알림 발송.`, target: "pids", pids: sel, sid: s.date });
    if (wait.length) await queuePush({ type: "promote", title: "⏳ 대기 확정", body: `${when}
대기 ${wait.length}명. 자리 나면 알림 발송.`, target: "pids", pids: wait, sid: s.date });
  } catch (e) {
    console.warn("close push", e);
  }
}
const sheetCfg = () => S.meta?.sheet || {};
const sheetUrl = () => String(sheetCfg().exec || CFG.recordSheet || "").trim();
const sheetView = () => String(sheetCfg().view || CFG.recordSheetView || "").trim();
const sheetLink = (cls = "btn sm") => sheetView() ? `<a class="${cls} sheetlink" href="${esc(sheetView())}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>시트 원본 열기<span class="ext">↗</span></a>` : "";
const sheetKey = () => load("sheetKey", "");
async function sheetGet(q) {
  if (!sheetUrl()) throw new Error("시트 주소가 없음");
  const r = await fetch(sheetUrl() + "?" + new URLSearchParams(q));
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || "시트 오류");
  return j.data;
}
async function sheetPost(body) {
  if (!sheetUrl()) throw new Error("시트 주소가 없음");
  const r = await fetch(sheetUrl(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ key: sheetKey(), ...body }) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || "시트 오류");
  return j.result;
}
function loadSheetRec(force) {
  if (!sheetUrl() || S.sheetRecP && !force) return;
  const c = load("sheetRec", null);
  if (c && !force) {
    S.sheetRec = c.d;
    if (Date.now() - c.at < 6e5) {
      S.sheetRecP = Promise.resolve();
      return;
    }
  }
  S.sheetRecP = sheetGet({ action: "all" }).then((d) => {
    S.sheetRec = d;
    save("sheetRec", { at: Date.now(), d });
    render();
  }).catch(() => {
  });
}
function sheetAttNamed() {
  const out = {};
  (S.sheetRec?.attendance || []).forEach((r) => {
    var _a;
    if (!r.date || !r.name) return;
    out[_a = r.date] ?? (out[_a] = []);
    if (!out[r.date].includes(r.name)) out[r.date].push(r.name);
  });
  return out;
}
function sheetPayload(sid) {
  const s = S.sessions[sid];
  if (!s) return null;
  const ms = sessMatches(sid);
  const nm = (id) => pname(id) || "";
  const rosters = [];
  KEYS.forEach((k) => {
    const t2 = team(s, k);
    teamPlayers(s, k).forEach((pid) => {
      const pk = (s.picks || []).findIndex((x) => x.p === pid);
      rosters.push({ team: k, color: t2.name, pid, name: nm(pid), captain: captainOf(s, k) === pid, pickNo: pk >= 0 ? pk + 1 : "" });
    });
  });
  const caps = new Set(KEYS.map((k) => captainOf(s, k)).filter(Boolean));
  const attendance = attPids(s).map((pid) => ({ pid, name: nm(pid), type: caps.has(pid) ? "주장" : (s.duty?.ball || []).includes(pid) ? "공당" : (s.duty?.drink || []).includes(pid) ? "물당" : "참석" }));
  const matches = ms.map((m) => {
    const [a, b] = score(m);
    return { id: m.id, n: m.n, round: m.round || "", home: team(s, m.home).name, away: team(s, m.away).name, homeScore: a, awayScore: b, status: m.status };
  });
  const events = Object.entries(S.events).filter(([, e]) => e.session === sid).map(([id, e]) => ({ id, match: e.match, team: team(s, e.team).name, scorerId: e.scorer || "", scorer: e.scorer ? nm(e.scorer) : "", assistId: e.assist || "", assist: e.assist ? nm(e.assist) : "", ownGoal: !!e.og, minute: e.sec ? Math.floor(e.sec / 60) : "" }));
  const names = (a) => (a || []).map(nm).join(", ");
  return { session: { date: sid, no: s.no || "", time: s.time || "", venue: s.venue || "", capacity: s.capacity || "", stage: s.stage || "", players: attPids(s).length, ball: names(s.duty?.ball), drink: names(s.duty?.drink), park: names(s.parkWin) }, rosters, attendance, matches, events };
}
async function sheetSyncDate(sid) {
  const p = sheetPayload(sid);
  if (!p) return;
  return sheetPost({ action: "batch", ops: [{ action: "saveSession", session: p.session, rosters: p.rosters, attendance: p.attendance }, { action: "saveMatches", date: sid, matches: p.matches }, { action: "saveEvents", date: sid, events: p.events }] });
}
function sheetAutoSync() {
  if (!S.admin || !sheetUrl() || !sheetKey() || S.ready < 3) return;
  clearTimeout(S.sheetT);
  S.sheetT = setTimeout(async () => {
    const t2 = today();
    const H = load("sheetHash", {});
    for (const sid of Object.keys(S.sessions)) {
      const s = S.sessions[sid];
      if (sid > t2 || !(s.stage === "match" || s.draftStatus === "done")) continue;
      const p = sheetPayload(sid);
      if (!p || !p.matches.length && !p.rosters.length) continue;
      const h = JSON.stringify(p).length + ":" + [...JSON.stringify(p)].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 0);
      if (H[sid] === h) continue;
      try {
        await sheetSyncDate(sid);
        H[sid] = h;
        save("sheetHash", H);
        S.sheetLast = Date.now();
      } catch (e) {
        S.sheetErr = e.message;
        break;
      }
    }
  }, 4e3);
}
const rcptCfg = () => S.meta?.receipt || {};
const rcptOn = () => !!(rcptCfg().exec && rcptCfg().token);
const rcptThumb = (id) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1600`;
async function rcptUpload(sid, pid, dataUrl, no) {
  const r = await fetch(rcptCfg().exec, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "upload", token: rcptCfg().token, sid, pid, name: (pname(pid) || pid) + (no ? "_" + no : ""), data: dataUrl }) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || "드라이브 업로드 실패");
  return j;
}
const RCPT_MANIFEST = JSON.stringify({ timeZone: "Asia/Seoul", dependencies: { enabledAdvancedServices: [{ userSymbol: "YouTube", version: "v3", serviceId: "youtube" }] }, exceptionLogging: "STACKDRIVER", runtimeVersion: "V8", oauthScopes: ["https://www.googleapis.com/auth/drive", "https://www.googleapis.com/auth/youtube.readonly"], webapp: { executeAs: "USER_DEPLOYING", access: "ANYONE_ANONYMOUS" } }, null, 2);
function rcptScript(token) {
  return `// WD_FUTSAL 물당 영수증 → 구글 드라이브 저장용 (새 Apps Script 프로젝트에 그대로 붙여 넣기)
const TOKEN = '${token}';
const FOLDER = 'WD_FUTSAL 영수증';
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.token !== TOKEN) return out({ ok: false, error: '토큰이 맞지 않음' });
    if (b.action === 'upload') {
      const m = String(b.data || '').match(/^data:(image\\/[a-z+]+);base64,(.+)$/);
      if (!m) return out({ ok: false, error: '이미지가 아님' });
      const bytes = Utilities.base64Decode(m[2]);
      if (bytes.length > 4 * 1024 * 1024) return out({ ok: false, error: '사진이 너무 큼' });
      const sub = folder(String(b.sid || '기타').replace(/[^0-9-]/g, ''), folder(FOLDER, DriveApp.getRootFolder()));
      const name = String(b.sid) + '_' + String(b.name || b.pid).replace(/[\\/:*?"<>|]/g, '') + '.jpg';
      const old = sub.getFilesByName(name); while (old.hasNext()) old.next().setTrashed(true);
      const f = sub.createFile(Utilities.newBlob(bytes, m[1], name));
      f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return out({ ok: true, id: f.getId(), url: f.getUrl() });
    }
    if (b.action === 'ping') return out({ ok: true, yt: typeof YouTube !== 'undefined' });
    if (b.action === 'yt') return out(ytLists(String(b.ch || ''), String(b.kw || '').toLowerCase()));
    return out({ ok: false, error: '알 수 없는 요청' });
  } catch (err) { return out({ ok: false, error: String(err) }) }
}
function doGet() { return out({ ok: true, app: 'wd-receipts' }) }
// 처음 한 번(또는 서비스를 추가한 뒤) 편집기에서 이 함수를 선택해 실행 → 권한 허용
function authorize() { DriveApp.getRootFolder(); if (typeof YouTube !== 'undefined') YouTube.Channels.list('id', { forHandle: 'Express_Zilpung' }); return '권한 확인 완료' }
// 유튜브 채널의 재생목록과 영상 제목 읽기 (서비스에 YouTube Data API v3 추가 필요)
function ytLists(ch, kw) {
  if (typeof YouTube === 'undefined') return { ok: false, error: 'YT_SERVICE' };
  let cid = ch.replace(/^@/, '');
  if (!/^UC[0-9A-Za-z_-]{20,}$/.test(cid)) { const c = YouTube.Channels.list('id', { forHandle: cid }); if (!c.items || !c.items.length) return { ok: false, error: '채널을 찾지 못함' }; cid = c.items[0].id }
  const lists = []; let pt;
  do { const r = YouTube.Playlists.list('snippet', { channelId: cid, maxResults: 50, pageToken: pt });
    (r.items || []).forEach(p => { if (!kw || p.snippet.title.toLowerCase().indexOf(kw) >= 0) lists.push({ id: p.id, t: p.snippet.title, v: [] }) }); pt = r.nextPageToken } while (pt);
  lists.forEach(l => { let q; do { const r = YouTube.PlaylistItems.list('snippet,status', { playlistId: l.id, maxResults: 50, pageToken: q });
    (r.items || []).forEach(i => { const s = i.snippet; if (s.resourceId && s.resourceId.videoId && (!i.status || i.status.privacyStatus !== 'private')) l.v.push([s.resourceId.videoId, s.title]) }); q = r.nextPageToken } while (q) });
  return { ok: true, cid: cid, lists: lists };
}
function folder(n, parent) { const it = parent.getFoldersByName(n); return it.hasNext() ? it.next() : parent.createFolder(n) }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON) }`;
}
function rcptCard() {
  if (!S.admin) return "";
  const c = rcptCfg();
  const on = rcptOn();
  const left = S.rcptLeft;
  return `<h2>물당 영수증 저장${ib("영수증 사진을 Firebase 대신 운영진 구글 드라이브의 “WD_FUTSAL 영수증” 폴더에 경기별로 저장함. Firebase 용량을 쓰지 않음.")}</h2><div class="panel pad sheetcard">
    <div class="sc-row"><span>저장 위치</span><b>${on ? "☁️ 구글 드라이브" : "⚠️ Firebase (드라이브 연결 전)"}</b>${on ? '<button class="btn sm" data-act="rcptping">연결 확인</button>' : ""}</div>
    <div class="sc-row"><span>업로드 주소</span><b class="url">${c.exec ? esc(c.exec.replace(/^https:\/\//, "").replace(/(.{30}).+(.{10})$/, "$1…$2")) : "<em>없음</em>"}</b><button class="btn sm" data-act="rcptsetup">${c.exec ? "다시 설정" : "연결하기"}</button></div>
    ${on ? `<div class="sc-row"><span>예전 영수증</span><b>${left == null ? "<em>확인 전</em>" : left ? `Firebase에 ${left}장` : "모두 드라이브로 옮김"}</b><button class="btn sm" data-act="rcptmigrate" ${left === 0 || S.rcptBusy ? "disabled" : ""}>${S.rcptBusy ? esc(S.rcptBusy) : left == null ? "확인" : "드라이브로 옮기기"}</button></div>` : ""}</div>`;
}
function rcptSetupSheet() {
  S.rcptTok || (S.rcptTok = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6));
  return `<h4>☁️ 영수증을 구글 드라이브에 저장하기</h4><ol class="rs-steps">
    <li><a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener"><b>script.google.com</b></a>에서 <b>새 프로젝트</b>를 만듦 (운영진 구글 계정).</li>
    <li>아래 <b>코드 복사</b>를 눌러 편집기 내용을 지우고 붙여 넣은 뒤 저장함.</li>
    <li><b>프로젝트 설정(⚙)</b> → <b>“appsscript.json” 매니페스트 파일 표시</b> 체크 → 편집기의 <b>appsscript.json</b> 내용을 지우고 아래 <b>설정 파일 복사</b>로 붙여 넣고 저장 (드라이브·유튜브 권한).</li>
    <li>위쪽 함수 선택에서 <b>authorize</b>를 고르고 <b>실행</b> → 권한 검토 → 허용.</li>
    <li><b>배포 → 새 배포 → 웹 앱</b> · 실행: <b>나</b> · 액세스: <b>모든 사용자</b> → 배포 → 권한 허용.</li>
    <li>나온 <b>웹 앱 URL</b>(…/exec)을 아래에 붙여 넣고 저장함.</li></ol>
    <div class="row stack2"><button class="btn" data-act="rcptcopy">📋 코드 복사</button><button class="btn" data-act="rcptcopy" data-f="m">⚙ 설정 파일 복사</button></div>
    <div class="field" style="margin-top:12px"><label for="rc-url">웹 앱 URL</label><input id="rc-url" class="inp" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(rcptCfg().exec || "")}"></div>
    <button class="btn primary block" data-act="rcptsave">저장하고 연결 확인</button>`;
}
const ytCfg = () => S.meta?.yt || {};
const ytCh = () => ytCfg().ch || "@Express_Zilpung";
const ytKw = () => ytCfg().kw ?? "weekdays";
const YT_COL = [["RED", /\bred\b|레드|빨강|🔴|🟥|❤️/i], ["BLUE", /\bblue\b|블루|파랑|🔵|🟦|💙/i], ["BLACK", /\bblack\b|블랙|검정|⚫|⬛|🖤/i], ["WHITE", /\bwhite\b|화이트|흰색|하양|⚪|⬜|🤍/i], ["YELLOW", /\byellow\b|옐로|노랑|🟡|🟨|💛/i], ["GREEN", /\bgreen\b|그린|초록|🟢|🟩|💚/i], ["ORANGE", /\borange\b|오렌지|주황|🟠|🟧|🧡/i], ["PURPLE", /\bpurple\b|퍼플|보라|🟣|🟪|💜/i], ["PINK", /\bpink\b|핑크|분홍|🩷/i], ["NAVY", /\bnavy\b|네이비|남색/i], ["GRAY", /\bgr[ae]y\b|그레이|회색/i]];
function ytDate(t2) {
  const m = String(t2).match(/(20\d{2})\s*[년.\-/]\s*(\d{1,2})\s*[월.\-/]\s*(\d{1,2})/);
  return m ? `${m[1]}-${p2(+m[2])}-${p2(+m[3])}` : null;
}
const YT_SEED = [
  { id: "PLLE7B0AjPR9k", d: "2026-10-21", t: "[Weekdays Futsal] 2026년 10월 21일(수)", v: [["j6j_hcIBlO8", "Round 01 Game 01 / Blue vs. Red"], ["VNR9lnPsIVQ", "Round 01 Game 02 / Red vs. Black"], ["VPURB_85BIY", "Round 01 Game 03 / Black vs. Blue"], ["CKoIQChyxpw", "Round 02 Game 01 / Blue vs. Red"], ["5CJXfvDIVWM", "Round 02 Game 02 / Red vs. Black"], ["HGq-1M1RKtk", "Round 02 Game 03 / Blue vs. Black"], ["rQF-wlrxm-s", "Round 03 Game 01 / Red vs. Blue"], ["_NgxH_fFyHg", "Round 03 Game 02 / Red vs. Black"], ["_N9StffUzx4", "Round 03 Game 03 / Black vs. Blue"]] },
  { id: "PLcymveartwmU", d: "2026-09-29", t: "[Weekdays Futsal] 2026년 9월 29일", v: [["vepgmSfr9fU", "Game 01-02 / 🔵:⚫"], ["urbG7BCZUMI", "Game 01-03 / ⚪:🔵"], ["A9q3kiCyN2w", "Game 02-01 / ⚪:⚫"], ["RrnIUNTlv9k", "Game 02-02 / 🔵:⚫"], ["0aFt46M2ISg", "Game 02-03 / ⚪:🔵"], ["xYANr16GU00", "Game 03-01 / ⚫:⚪"], ["fU90G8hwJz8", "Game 03-02 / ⚫:🔵"], ["ZrZaBpPtjeM", "Game 03-03 / ⚪:🔵"]] }
];
function ytParse(title) {
  let t2 = String(title).replace(/\[[^\]]*\]/g, " ").replace(/(20\d{2})\s*[년.\-/]\s*\d{1,2}\s*[월.\-/]\s*\d{1,2}\s*일?(\s*\([^)]*\))?/g, " ");
  let r = null, g = null, n = null, x;
  if (x = t2.match(/round\s*0*(\d+)\D{0,8}?game\s*0*(\d+)/i) || t2.match(/(\d+)\s*라운드\D{0,8}?(\d+)\s*(?:경기|게임)/) || t2.match(/(?:game|게임|경기)\s*0*(\d+)\s*[-–_.]\s*0*(\d+)/i) || t2.match(/\bR\s*0*(\d+)\s*[-_ ]?\s*G\s*0*(\d+)\b/i)) {
    r = +x[1];
    g = +x[2];
  } else if (x = t2.match(/(?:game|게임|경기)\s*0*(\d+)/i) || t2.match(/(\d+)\s*(?:경기|게임)/)) n = +x[1];
  const cols = YT_COL.map(([k, re]) => {
    const m = t2.match(re);
    return m ? [k, m.index] : null;
  }).filter(Boolean).sort((p, q) => p[1] - q[1]).map((p) => p[0]);
  return { r, g, n, pair: cols.length === 2 ? cols : null };
}
function ytFor(s) {
  const sid = s?.date;
  if (!sid) return null;
  const L = (ytCfg().lists?.length ? ytCfg().lists : YT_SEED).filter((l) => l.d === sid);
  if (!L.length) return null;
  const ms = sessMatches(sid);
  const out = {};
  const used = /* @__PURE__ */ new Set();
  const nm = (k) => String(team(s, k).name || "").toUpperCase();
  const same = (m, pair) => {
    const a = [nm(m.home), nm(m.away)].sort().join("|");
    return a === [...pair].sort().join("|");
  };
  const per = Math.max(1, ...ms.map((m) => +m.slot || 0));
  const rd = (m) => +m.round || Math.ceil(m.n / per);
  const sl = (m) => +m.slot || (m.n - 1) % per + 1;
  const vids = L.flatMap((l) => l.v || []).map((x) => Array.isArray(x) ? x : [x.i, x.t]).map(([v, t2]) => ({ v, ...ytParse(t2) }));
  const put = (m, x) => {
    if (!m || out[m.id] || used.has(x.v)) return false;
    out[m.id] = x.v;
    used.add(x.v);
    return true;
  };
  vids.forEach((x) => {
    const m = x.r ? ms.find((m2) => rd(m2) === x.r && sl(m2) === x.g) : x.n ? ms.find((m2) => m2.n === x.n) : null;
    if (m && (!x.pair || same(m, x.pair))) put(m, x);
  });
  vids.forEach((x) => {
    if (used.has(x.v) || !x.pair) return;
    const c = ms.filter((m) => !out[m.id] && same(m, x.pair) && (!x.r || rd(m) === x.r));
    if (c.length === 1) put(c[0], x);
  });
  return { pl: L[0].id, v: out };
}
const ytUrl = (id, list) => list ? `https://www.youtube.com/playlist?list=${id}` : `https://www.youtube.com/watch?v=${id}`;
function ytBtn(id, label, list, cls = "") {
  return `<a class="ytbtn ${cls}${label ? " lb" : ""}" href="${ytUrl(id, list)}" target="_blank" rel="noopener" data-act="ytopen" aria-label="${esc(label || "경기 영상 보기")}" title="${esc(label || "경기 영상 보기")}"><i class="ytic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7.9 6.9c0-1 1.1-1.6 1.9-1.1l7.6 4.6c.8.5.8 1.7 0 2.2l-7.6 4.6c-.8.5-1.9-.1-1.9-1.1z" fill="#fff"/></svg></i>${label ? `<span>${esc(label)}</span>` : ""}</a>`;
}
function ytOpen(u) {
  const path = u.replace(/^https:\/\/(www\.|m\.)?youtube\.com\//, "");
  const ua = navigator.userAgent;
  if (isIOS()) {
    let gone = false;
    const h = () => {
      if (document.hidden) gone = true;
    };
    document.addEventListener("visibilitychange", h);
    location.href = "youtube://www.youtube.com/" + path;
    setTimeout(() => {
      document.removeEventListener("visibilitychange", h);
      if (!gone && !document.hidden) window.open(u, "_blank");
    }, 1600);
    return;
  }
  if (/Android/i.test(ua)) {
    location.href = "intent://www.youtube.com/" + path + "#Intent;scheme=https;package=com.google.android.youtube;S.browser_fallback_url=" + encodeURIComponent(u) + ";end";
    return;
  }
  window.open(u, "_blank", "noopener");
}
async function ytSync(manual) {
  if (S.ytBusy || !rcptCfg().exec) return;
  S.ytBusy = true;
  if (manual) render();
  try {
    const r = await fetch(rcptCfg().exec, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "yt", token: rcptCfg().token, ch: ytCh(), kw: ytKw() }) });
    const j = await r.json();
    if (!j.ok) throw new Error(/auth\/youtube|권한이 없|permission/i.test(j.error || "") ? "Apps Script 권한이 아직 없음. 편집기에서 authorize 함수를 실행해 허용한 뒤, 배포 관리 → 새 버전으로 다시 배포하기" : j.error === "YT_SERVICE" ? "Apps Script에 YouTube Data API 서비스를 추가하기" : /알 수 없는 요청/.test(j.error || "") ? "Apps Script 코드를 새로 복사해 다시 배포하기" : j.error || "읽기 실패");
    const lists = j.lists.map((l) => ({ id: l.id, t: l.t, d: ytDate(l.t), v: (l.v || []).map(([i, t2]) => ({ i, t: t2 })) })).filter((l) => l.d);
    const nx = { ...ytCfg(), cid: j.cid, lists, at: Date.now(), err: null };
    S.meta = { ...S.meta || {}, yt: nx };
    await S.store.set("meta/yt", nx);
    S.ytErr = null;
    if (manual) toast(`재생목록 ${lists.length}개를 읽음.`);
  } catch (e) {
    S.ytErr = e.message;
    if (manual) toast("영상 찾기 오류: " + e.message);
  }
  S.ytBusy = false;
  renderSoon();
}
const YT_EVERY = 30 * 6e4;
function ytAuto() {
  if (S.ytBusy || !rcptCfg().exec) return;
  const now = Date.now();
  if (now - (ytCfg().at || 0) < YT_EVERY || now - (S.ytTried || 0) < YT_EVERY) return;
  S.ytTried = now;
  setTimeout(() => ytSync(false), 800);
}
function ytCard() {
  if (!S.admin) return "";
  const c = ytCfg();
  const on = !!rcptCfg().exec;
  const L = c.lists || [];
  const linked = L.filter((l) => S.sessions[l.d]).map((l) => {
    const y = ytFor(S.sessions[l.d]);
    return y ? Object.keys(y.v).length : 0;
  });
  const nS = linked.length, nV = linked.reduce((p, q) => p + q, 0);
  return `<h2>경기 영상 (유튜브)${ib("유튜브 채널의 재생목록 중 키워드가 들어간 것을 읽어, 재생목록 제목의 날짜로 경기를 찾고 영상 제목의 라운드·게임 번호와 두 팀 색으로 게임을 맞춤. 맞는 영상만 경기 결과에 ▶ 버튼으로 붙음. 누군가 경기 결과 화면을 열 때 마지막 확인 후 30분이 지났으면 새 영상을 찾음.")}</h2><div class="panel pad sheetcard">
    <div class="sc-row"><span>채널</span><b class="url">${esc(ytCh())}</b><button class="btn sm" data-act="ytset" data-f="ch">변경</button></div>
    <div class="sc-row"><span>키워드</span><b>${esc(ytKw() || "(전체)")}</b><button class="btn sm" data-act="ytset" data-f="kw">변경</button></div>
    <div class="sc-row"><span>연결 현황</span><b>${!on ? "<em>위 영수증 저장을 먼저 연결하기</em>" : c.at ? `재생목록 ${L.length}개 · 경기 ${nS}회 · 영상 ${nV}개` : "<em>아직 안 읽음</em>"}</b><button class="btn sm" data-act="ytsync" ${on && !S.ytBusy ? "" : "disabled"}>${S.ytBusy ? "찾는 중…" : "지금 찾기"}</button></div>
    ${S.ytErr ? `<p class="note bad">⚠️ ${esc(S.ytErr)}</p>` : c.at ? `<p class="note">마지막 확인 ${fmtDate(new Date(c.at).toISOString().slice(0, 10))} ${new Date(c.at).toTimeString().slice(0, 5)}</p>` : ""}</div>`;
}
function sheetCard() {
  if (!S.admin) return "";
  const k = sheetKey();
  const st = S.sheetPing;
  const ex = sheetUrl(), vw = sheetView();
  const short = (u) => u ? esc(u.replace(/^https:\/\//, "").replace(/(.{34}).+(.{10})$/, "$1…$2")) : "<em>없음</em>";
  return `<h2>기록 시트 연동${ib(`경기 기록은 구글 시트에, 실시간 데이터는 Firebase에`)}</h2><div class="panel pad sheetcard">
    <div class="sc-row"><span>시트 원본</span><b class="url">${vw ? short(vw) : "<em>주소 없음</em>"}</b><span class="sc-btns">${sheetLink()}<button class="btn sm" data-act="sheeturl" data-f="view">${vw ? "수정" : "입력"}</button></span></div>
    <div class="sc-row"><span>웹 앱 주소</span><b class="url">${short(ex)}${sheetCfg().exec ? "" : ex ? ' <small class="muted">(기본값)</small>' : ""}</b><button class="btn sm" data-act="sheeturl" data-f="exec">수정</button></div>
    ${ex ? `<div class="sc-row"><span>시트 연결</span><b class="${st === true ? "ok" : st === false ? "bad" : ""}">${st === true ? `✅ 연결됨${S.sheetName ? " · " + esc(S.sheetName) : ""}` : st === false ? "⚠️ 연결 안 됨" : "확인 전"}</b><button class="btn sm" data-act="sheetping">연결 확인</button></div>` : ""}
    <div class="sc-row"><span>이 기기의 연동 키</span><b>${k ? "입력됨 ••••" + esc(k.slice(-4)) : "없음"}</b><button class="btn sm" data-act="sheetkey">${k ? "바꾸기" : "입력하기"}</button></div>
    ${ibm(`시트 주소는 모든 운영진 기기에 함께 적용되고, 연동 키는 기기마다 따로 넣음. 연동 키가 있는 운영진 기기에서 경기 기록(팀 구성·결과·골·출석)이 바뀌면 자동으로 시트에 저장됨.`)}<p class="note">${S.sheetLast ? ` 마지막 저장 ${new Date(S.sheetLast).toTimeString().slice(0, 5)}` : ""}${S.sheetErr ? ` · 오류: ${esc(S.sheetErr)}` : ""}</p>
    <div class="row stack2"><button class="btn primary" data-act="sheetmigrate" ${k && ex ? "" : "disabled"}>⬆ 지금까지 기록 모두 시트로 옮기기</button><button class="btn" data-act="sheetsum" ${k && ex ? "" : "disabled"}>선수기록 다시 계산</button></div>
    ${S.sheetMig ? `<p class="note">${esc(S.sheetMig)}</p>` : ""}</div>`;
}
function mySeason() {
  const me = myPid();
  if (!me || !S.players[me]) return "";
  playerStats().find((r) => r.id === me) || {};
  const SY = curSeason();
  const WR = winRows(SY).rows.find((r) => r.id === me), WR3 = rankMode() === "rate" ? rateRows(SY).rows.find((r) => r.id === me) : null;
  const GR = goalRows(SY).rows.find((r) => r.id === me);
  let rate = null, an = 0, at = 0;
  try {
    const A = attRows(SY);
    const r = A.rows.find((x) => x.id === me);
    if (r && A.total) {
      rate = r.rate;
      an = r.n;
      at = A.total;
    }
  } catch {
  }
  const G = pastSids().filter((id) => myTeamIn(S.sessions[id])).sort().reverse().map((id) => {
    const s = S.sessions[id];
    const k = myTeamIn(s);
    const rk = (standings(id).find((r) => r.k === k) || {}).rank;
    let g = 0, a = 0;
    sessEvents(s).forEach((e) => {
      if (e.og) return;
      if (e.scorer === me) g++;
      if (e.assist === me) a++;
    });
    const tm = team(s, k);
    return { id, rk, g, a, name: tm.name, color: tm.color };
  });
  const C = 2 * Math.PI * 48;
  const pct = rate == null ? null : Math.round(rate * 100);
  const ring = `<svg class="ms-ring" viewBox="0 0 120 120" role="img" aria-label="${pct == null ? "출석 기록 없음" : `출석률 ${pct}%`}"><circle cx="60" cy="60" r="48" fill="none" stroke="var(--line)" stroke-width="14"/>${pct ? `<circle cx="60" cy="60" r="48" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C * rate).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ""}<text x="60" y="64" text-anchor="middle">${pct == null ? "-" : pct + "%"}</text><text x="60" y="84" text-anchor="middle" class="s">${at ? `출석 ${an}/${at}` : "출석"}</text></svg>`;
  const num = (v, l, hl) => `<div><b class="${hl ? "hl" : ""}">${v}</b><small>${l}</small></div>`;
  const form = G.slice(0, 5).reverse();
  return `<div class="panel ms-card">${ring}<div class="ms-nums">${num(GR ? GR.g : 0, "골")}${num(WR ? WR.r1 : 0, "팀 우승", true)}${rankMode() === "rate" ? num(WR3 ? Math.round(WR3.rate * 100) + "<i>%</i>" : "-", "승률") : num(WR ? WR.pts : "-", "승점")}</div></div>
  ${form.length ? `<button class="panel ms-form ms-formbtn" data-act="myrec" aria-label="내 경기별 기록 전체 보기"><span>최근 ${form.length}경기 팀 순위</span><div>${form.map((x) => `<i class="r${x.rk || 0}" title="${fmtDate(x.id)} ${x.rk || "-"}위">${x.rk || "-"}</i>`).join("")}</div><em aria-hidden="true">›</em></button>` : ""}`;
}
function myRecSheet() {
  const me = myPid();
  if (!me) return "";
  const G = pastSids().filter((id) => myTeamIn(S.sessions[id])).sort().reverse().map((id) => {
    const s = S.sessions[id];
    const k = myTeamIn(s);
    const rk = (standings(id).find((r) => r.k === k) || {}).rank;
    let g = 0;
    sessEvents(s).forEach((e) => {
      if (!e.og && e.scorer === me) g++;
    });
    const tm = team(s, k);
    return { id, rk, g, name: tm.name, color: tm.color };
  });
  return `<h4>내 경기별 기록 <small class="muted">${G.length}경기</small></h4>${G.length ? `<div class="panel tblwrap ms-tbl rx-pop-l"><table><thead><tr><th class="l">날짜</th><th class="l">팀</th><th>순위</th><th>골</th></tr></thead><tbody>${G.map((x) => `<tr><td class="l num">${md(x.id)}</td><td class="l"><span class="teamcell">${bib(x.color)}${esc(x.name)}</span></td><td>${x.rk ? x.rk + "위" : "-"}</td><td><b>${x.g || "-"}</b></td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">아직 뛴 경기가 없음.</p>'}`;
}
function notiState() {
  const sup = pushSupport();
  if (sup !== "ok") return "안내";
  if (notiBlocked()) return "차단됨";
  const on = typeof Notification !== "undefined" && Notification.permission === "granted" && !!load("pushToken", null) && S.np?.on !== false;
  return on ? "ON" : "OFF";
}
function prefTiles() {
  const T = [];
  if (S.auth && !S.admin) T.push(["noti", "알림", notiState()]);
  T.push(["theme", "테마", (THEMES.find((x) => x[0] === curTheme()) || THEMES_ALL.find((x) => x[0] === curTheme()) || ["", "-"])[1]]);
  T.push(["sound", "소리", `휘슬 ${S.whistle ? "ON" : "OFF"}`]);
  const IC = { noti: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', theme: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', sound: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>' };
  return `<div class="qtiles" style="--n:${T.length}">${T.map(([k, l, v]) => `<button class="qtile" data-act="mypref" data-k="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg><b>${l}</b><small class="${v === "ON" || /ON$/.test(v) ? "on" : ""}">${esc(v)}</small></button>`).join("")}</div>`;
}
function prefSheet(k) {
  if (k === "noti") return `<h4>알림</h4>${notiCard()}`;
  if (k === "theme") return `<h4>테마</h4><div class="panel pad e-prefs qp-theme">${themeRow()}</div>${ibm("이 기기에만 적용됨.")}`;
  return `<h4>소리</h4><div class="panel pad e-prefs"><div class="e-pref"><span>휘슬</span>${egToggle("whistle", S.whistle, "휘슬")}</div></div>${ibm("웹에서는 휘슬이 울리려면 경기 화면을 켜 두어야 함.")}`;
}
function viewSettings() {
  const TABS = [["me", "내 정보"], ["ops", "운영"], ["sync", "기록 시트"], ["design", "꾸미기"], ["practice", "가상 테스트"]];
  const cur2 = TABS.some((x) => x[0] === S.setv) ? S.setv : "me";
  const sx = (k) => S.admin && k !== cur2 ? "hidden" : "";
  return `${S.admin ? subnav(TABS, cur2, "setv") : ""}<div class="setwrap ${S.admin ? "tabbed" : ""}"><div class="setsec" ${sx("me")}><h2 class="e-h2row">내 정보${ib(`이름 + 비밀번호 4자리로 로그인함`)}</h2>${loginCard()}${S.auth ? `<h2>내 시즌 기록</h2>${mySeason()}` : ""}
  </div><div class="setsec ss-quick" ${sx("me")}>${prefTiles()}
  </div><div class="setsec" ${sx("sync")}>${sheetCard()}${rcptCard()}${ytCard()}
    </div><div class="setsec" ${sx("ops")}>${S.admin ? `<h2>운영비 정산 규칙</h2><div class="panel pad stl-cfg">${(() => {
    const cf = stlCfg();
    return STL_CFG.map(([k, l, d]) => `<label class="stl-f"><span><b>${l}</b>${ib(d)}</span><span class="stl-m"><input class="inp" inputmode="numeric" data-in="stlcfg" data-k="${k}" value="${(+cf[k] || 0).toLocaleString("ko-KR")}" aria-label="${l}"><em>원</em></span></label>`).join("") + [["bank", "입금 은행", "예: 카카오뱅크"], ["acct", "계좌번호", "예: 3333-01-1234567"], ["holder", "예금주", "예: 박종현"]].map(([k, l, ph]) => `<label class="stl-f"><span><b>${l}</b>${k === "bank" ? ib("정산 공지 이미지와 안내문에 나옴") : ""}</span><input class="inp stl-t" type="text" data-in="stlcfgt" data-k="${k}" value="${esc(cf[k] || "")}" placeholder="${ph}" aria-label="${l}"></label>`).join("") + `<div class="stl-f"><span><b>벌금 쓰임</b><small>보태면 구장 사용료에서 먼저 빼고 나눔</small></span><span class="stl-seg" role="group">${[[true, "운영비에 보태기"], [false, "회비로 적립"]].map(([v, t2]) => `<button class="${!!cf.penUse === v ? "on" : ""}" data-act="stlpen" data-v="${v ? 1 : 0}" aria-pressed="${!!cf.penUse === v}">${t2}</button>`).join("")}</span></div><p class="note" style="margin-bottom:0">예) ${[13180, 13260].map((x) => `${wn(x)} → ${wn(stlRound(x, +cf.unit || 0, +cf.cut || 0))}`).join(" · ")}</p>`;
  })()}</div>` : ""}
  </div><div class="setsec" ${sx("design")}>${S.admin ? (() => {
    const L = bootBgs();
    const VG = "linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.62))";
    return `<h2>로딩 화면 배경${ib(`최대 5장 · 앱을 열 때마다 무작위로 보임`)}</h2><div class="panel pad"><div class="bggrid">${Array.from({ length: 5 }, (_, i) => {
      const x = L[i];
      return x ? `<div class="bgslot" style="background-image:${VG},url('${x.img}')"><img src="${EMBLEM_SRC}" alt=""><button class="bgdel" data-act="bootbgdel" data-k="${x.id}" aria-label="${i + 1}번 배경 지우기">✕</button></div>` : `<label class="bgslot empty" style="cursor:pointer">＋<input type="file" accept="image/*" multiple data-in="bootbg" hidden></label>`;
    }).join("")}</div>
    <p class="note" style="margin:8px 0 0">${L.length}/5장${ibm(`사진 속 주인공이 가운데 엠블럼에 가리지 않게 크기와 위치를 자동으로 맞추고, 전체를 어둡게 처리함. 여러 장을 한 번에 골라도 됨.`)}</p></div>`;
  })() : ""}
  </div><div class="setsec" ${sx("ops")}>${S.admin ? `<h2>운영모드 비밀번호</h2><div class="panel pad"><div class="pinrow"><input id="apc-cur" class="inp pin" type="text" inputmode="numeric" maxlength="8" placeholder="현재"><input id="apc-new" class="inp pin" type="text" inputmode="numeric" maxlength="8" placeholder="새 번호"><input id="apc-new2" class="inp pin" type="text" inputmode="numeric" maxlength="8" placeholder="한 번 더"></div><button class="btn block" style="margin-top:8px" data-act="adminpinchange">비밀번호 변경</button>${ibm(`숫자 4~8자리. 바꾸면 모든 운영진이 새 번호로 들어옴.`)}</div>` : ""}
  </div><div class="setsec" ${sx("practice")}>${S.admin ? `<h2>가상 테스트${ib(`서버에 아무것도 만들지 않고 이 화면에서만 해 봄`)}</h2><div class="panel pad">${ibm(`실제 회원 명단으로 원하는 단계의 가상 경기를 이 기기 화면 안에서만 띄움. 누르고 바꾸는 모든 것이 서버에 저장되지 않고, 다른 사람에게도 보이지 않음. 위쪽 "끝내기"나 새로고침하면 사라짐.`)}
    <div class="simgrid vtgrid">${[...Object.entries(SIM).map(([k, [n]]) => [k, n, { apply: "신청 중인 경기, 신청자 12명", captain: "신청 마감, 18명 확정", draft: "주장 3명 입장한 드래프트 방", trade: "팀 구성이 끝난 상태" }[k]]), ["mm", "경기모드", "팀 구성 완료, 경기 진행"]].map(([k, n, d]) => `<div class="simcell"><button class="btn ${S.vt?.kind === k ? "primary" : ""}" data-act="vtstart" data-k="${k}"><b>${n}</b><small>${d}</small></button></div>`).join("")}</div>
    ${(() => {
    const n = Object.values(S.sessions).filter((x) => x.practice && !x.vt).length;
    return n ? `<button class="btn danger block" style="margin-top:10px" data-act="clrpractice">예전에 만든 연습 데이터 지우기 (${n}개)</button>` : "";
  })()}</div>` : ""}
  </div><div class="setsec" ${sx("practice")}>${S.admin && isMaster() ? `<h2>숨김 접속 기록${ib("숨김 보기 권한으로 운영모드에 들어온 기록. 마스터만 볼 수 있음")}</h2><div class="panel pad"><button class="btn" data-act="hidlog">기록 보기</button></div>` : ""}${S.admin && isSuper() ? `<h2>샘플 데이터</h2><div class="panel pad">${ibm(`화면 확인용 가상 회원, 지난 경기 2개, 다음 경기 1개를 넣거나 지움. 직접 입력한 데이터는 건드리지 않음.`)}<div class="row stack2"><button class="btn" data-act="addsample">샘플 데이터 넣기</button><button class="btn danger" data-act="clearsample">샘플 데이터 모두 지우기</button></div></div>` : ""}
  </div><div class="setsec" ${sx("me")}><div class="verbox"><div><span>앱 버전</span><b>${APP_VERSION}</b>${ib(`새 기능이 안 보이면 "최신 버전 확인"을 누르기.`)}</div><div class="verbtns">${S.admin ? '<button class="btn sm" data-act="changelog">업데이트 내용</button>' : ""}<button class="btn sm" data-act="appreload">최신 버전 확인</button></div></div></div></div>`;
}
function dt(str) {
  return str ? new Date(str) : null;
}
function fmtDT(str) {
  const d = dt(str);
  if (!d || isNaN(d)) return "-";
  return `${d.getMonth() + 1}.${d.getDate()} (${DOW[d.getDay()]}) ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}
const WX_SPOTS = [[/the base|아이파크|용산/i, 37.5294, 126.9648], [/월드컵/, 37.5682, 126.8972], [/토모|답십리/, 37.5669, 127.0567]];
function wxSpot(s) {
  const v = String(s?.venue || "");
  const m = WX_SPOTS.find((x) => x[0].test(v));
  return m ? [m[1], m[2]] : [37.5665, 126.978];
}
function wxKind(c) {
  return c == null ? null : c >= 95 ? "storm" : c >= 71 && c <= 77 || c === 85 || c === 86 ? "snow" : c >= 51 && c <= 67 || c >= 80 && c <= 82 ? c <= 57 ? "drizzle" : "rain" : c === 45 || c === 48 ? "fog" : c === 3 ? "cloud" : c === 1 || c === 2 ? "partly" : "clear";
}
const WX_LAB = { clear: ["☀️", "맑음", "🌙"], partly: ["⛅", "구름 조금", "☁️"], cloud: ["☁️", "흐림"], fog: ["🌫", "안개"], drizzle: ["🌦", "이슬비"], rain: ["🌧", "비"], snow: ["🌨", "눈"], storm: ["⛈", "뇌우"] };
function wxGet(s) {
  if (!s?.date || s.date < today() || s.date > shiftDate(today(), -15).slice(0, 10)) return null;
  const ttl = s.date === today() ? 30 * 6e4 : 3 * 36e5;
  const [la, lo] = wxSpot(s);
  const key = `wx:${s.date}:${la},${lo}`;
  S.wx ?? (S.wx = {});
  let c = S.wx[key];
  if (!c) {
    try {
      c = JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      c = null;
    }
    if (c) S.wx[key] = c;
  }
  if ((!c || Date.now() - c.at > ttl) && !S.wxBusy?.[key] && typeof fetch === "function") {
    (S.wxBusy ?? (S.wxBusy = {}))[key] = 1;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&hourly=temperature_2m,precipitation_probability,weathercode,is_day&timezone=Asia%2FSeoul&start_date=${s.date}&end_date=${s.date}`).then((r) => r.json()).then((j) => {
      const H = j.hourly || {};
      const hh = Math.min(23, Math.max(0, parseInt(String(s.time || "20").slice(0, 2), 10) || 20));
      const i = (H.time || []).findIndex((t2) => +t2.slice(11, 13) === hh);
      if (i < 0) return;
      const v = { at: Date.now(), code: H.weathercode?.[i], temp: H.temperature_2m?.[i], pop: H.precipitation_probability?.[i], day: H.is_day?.[i] === 1 };
      S.wx[key] = v;
      try {
        localStorage.setItem(key, JSON.stringify(v));
      } catch {
      }
      if (S.tab === "mhome" || S.tab === "home") render();
    }).catch(() => {
    }).finally(() => {
      delete S.wxBusy[key];
    });
  }
  if (!c || c.code == null) return null;
  const k = wxKind(c.code);
  const L = WX_LAB[k];
  return { k, night: !c.day, ico: !c.day && L[2] ? L[2] : L[0], lab: L[1], temp: c.temp, pop: c.pop };
}
const WX_RND = [];
function wxR(i, j) {
  const a = WX_RND[i] ?? (WX_RND[i] = Array.from({ length: 6 }, Math.random));
  return a[j];
}
function wxLayer(w2) {
  if (!w2) return "";
  const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join("");
  const drop = (i, d0, d1, h0, h1, o0, o1, cls = "") => {
    const dur = d0 + wxR(i, 2) * (d1 - d0);
    return `<i class="wx-d${cls}" style="left:${(wxR(i, 0) * 104 - 2).toFixed(1)}%;top:${(-35 + wxR(i, 1) * 25).toFixed(1)}%;animation-delay:${(-wxR(i, 3) * dur * 1.6).toFixed(2)}s;animation-duration:${dur.toFixed(2)}s;height:${Math.round(h0 + wxR(i, 4) * (h1 - h0))}px;opacity:${(o0 + wxR(i, 5) * (o1 - o0)).toFixed(2)}"></i>`;
  };
  const fx = w2.k === "rain" || w2.k === "storm" ? n(w2.k === "storm" ? 52 : 42, (i) => drop(i, 0.5, 0.9, 14, 30, 0.45, 0.95)) : w2.k === "drizzle" ? n(24, (i) => drop(i, 1, 1.7, 8, 15, 0.35, 0.7, " sm")) : w2.k === "snow" ? n(30, (i) => `<i class="wx-s" style="left:${(wxR(i, 0) * 100).toFixed(1)}%;animation-delay:${-(wxR(i, 3) * 8).toFixed(2)}s;animation-duration:${(4.5 + wxR(i, 2) * 4).toFixed(1)}s;--sz:${(3 + wxR(i, 4) * 5).toFixed(1)}px"></i>`) : w2.k === "clear" || w2.k === "partly" ? w2.night ? n(26, (i) => `<i class="wx-st" style="left:${i * 53 % 100}%;top:${i * 29 % 70}%;animation-delay:${-(i * 0.37 % 3).toFixed(2)}s"></i>`) + '<i class="wx-moon"></i>' : '<i class="wx-sun"></i>' : "";
  const clouds = ["partly", "cloud", "drizzle", "rain", "storm", "snow", "fog"].includes(w2.k) ? n(w2.k === "partly" ? 2 : 4, (i) => `<i class="wx-c c${i}"></i>`) : "";
  return `<div class="wx wx-${w2.k} ${w2.night ? "night" : "day"}" aria-hidden="true">${clouds}${fx}${w2.k === "storm" ? '<i class="wx-fl"></i>' : ""}${w2.k === "fog" ? '<i class="wx-fog"></i><i class="wx-fog f2"></i>' : ""}</div>`;
}
function wxChip(w2) {
  return w2 ? `<span class="wx-chip" title="경기일 킥오프 시각 예보 (Open-Meteo)">${w2.ico} ${w2.lab}${w2.temp != null ? ` ${Math.round(w2.temp)}°` : ""}${w2.pop >= 20 ? ` · ☔${w2.pop}%` : ""}</span>` : "";
}
function dday(id) {
  const [y, m, d] = id.split("-");
  const t2 = /* @__PURE__ */ new Date();
  const a = new Date(+y, +m - 1, +d), b = new Date(t2.getFullYear(), t2.getMonth(), t2.getDate());
  const n = Math.round((a - b) / 864e5);
  return n === 0 ? "D-DAY" : n > 0 ? `D-${n}` : `D+${-n}`;
}
function scheduleFlip() {
  const now = nowS();
  let nx = Infinity;
  for (const x of Object.values(S.sessions)) {
    if (!x || x.stage !== "apply") continue;
    for (const v of [x.applyOpen, x.applyClose]) {
      if (!v) continue;
      const t2 = new Date(v).getTime();
      if (t2 > now && t2 < nx) nx = t2;
    }
  }
  if (nx === Infinity || nx - now > 6 * 36e5) return;
  if (nx - now < 9e4 && Date.now() - (S.skewAt || 0) > 45e3 && !S.syncing) {
    S.syncing = true;
    syncClock().finally(() => {
      S.syncing = false;
    });
  }
  if (nx - now > 9e4) {
    clearTimeout(S.preSyncT);
    S.preSyncT = setTimeout(() => {
      try {
        render();
      } catch {
      }
    }, nx - now - 85e3);
  }
  if (S.flipAt === nx && S.flipT) return;
  clearTimeout(S.flipT);
  S.flipAt = nx;
  S.flipT = setTimeout(function fire() {
    const d = S.flipAt - nowS();
    if (d > 4) {
      S.flipT = setTimeout(fire, d);
      return;
    }
    S.flipT = null;
    S.flipAt = 0;
    render();
  }, Math.max(0, nx - now));
}
function sStatus(s) {
  const ms = sessMatches(s.date);
  const now = nowS();
  if (ms.length && ms.every((m) => m.status === "done")) return { k: "done", label: "경기 종료" };
  if (ms.some((m) => m.status !== "pending")) return { k: "live", label: "경기 중" };
  if (stageIdx(s.stage) >= stageIdx("notice")) return { k: "teams", label: "팀 발표" };
  if (s.draftStatus === "live") return { k: "draft", label: "드래프트 중" };
  if (s.room?.open && (s.draftStatus || "ready") === "ready") return { k: "draft", label: "드래프트 준비" };
  if (s.draftStatus === "done") return { k: "draft", label: "팀 구성 중" };
  const o = s.applyOpen ? dt(s.applyOpen).getTime() : 0, c = s.applyClose ? dt(s.applyClose).getTime() : Infinity;
  if (stageIdx(s.stage) > stageIdx("apply")) return { k: "closed", label: "신청 마감" };
  if (now < o) return { k: "soon", label: "신청 예정" };
  if (now < c) return { k: "open", label: "신청 중" };
  return { k: "closed", label: "신청 마감" };
}
function nextApplySid(sid) {
  if (!sid) return null;
  return Object.keys(S.sessions).sort().find((id) => {
    if (id <= sid || isComplete(id)) return false;
    const s = S.sessions[id];
    if (s.stage !== "apply") return false;
    const k = sStatus(s).k;
    return k === "open" || k === "soon" && !!s.applyOpen;
  }) || null;
}
function nextSid() {
  const t2 = today();
  const ids = Object.keys(S.sessions).sort();
  return ids.find((id) => id >= t2 && !isComplete(id)) || null;
}
function pastSids() {
  const t2 = today();
  return Object.keys(S.sessions).filter((id) => sessMatches(id).some((m) => m.status === "done") || S.cut && id < S.cut && id < t2 && (S.sessions[id].stage === "match" || S.sessions[id].imported)).sort().reverse();
}
async function loadOld(sid) {
  if (!S.cut || sid >= S.cut || (S.oldLoaded ?? (S.oldLoaded = {}))[sid] || !S.store?.query) return;
  S.oldLoaded[sid] = 1;
  try {
    const [ms, ev] = await Promise.all([S.store.query("matches", [["session", "==", sid]]), S.store.query("events", [["session", "==", sid]])]);
    S.oldMatches ?? (S.oldMatches = {});
    S.oldEvents ?? (S.oldEvents = {});
    ms.forEach((d) => {
      const { id, ...r } = d;
      S.oldMatches[id] = r;
      S.matches[id] = r;
    });
    ev.forEach((d) => {
      const { id, ...r } = d;
      S.oldEvents[id] = r;
      S.events[id] = r;
    });
    render();
  } catch (e) {
    S.oldLoaded[sid] = 0;
    console.warn(e);
  }
}
const TEST_PID = "__test", TEST_P = { name: "테스트", status: "active", test: true };
function isTest() {
  return S.auth?.pid === TEST_PID;
}
function guardTest() {
  if (!S.store || S.store.__tg) return;
  S.store.__tg = 1;
  const st = S.store;
  ["set", "update", "add", "del", "txn", "patch"].forEach((m) => {
    const f = st[m];
    if (typeof f !== "function") return;
    st[m] = (...a) => {
      const hid = hiddenRO() && !/^(pres\/|accessLog)/.test(String(a[0] || ""));
      if (!isTest() && !hid) return f.apply(st, a);
      if (Date.now() - (S.lastTap || 0) < 1500 && Date.now() - (S.testToast || 0) > 1500) {
        S.testToast = Date.now();
        toast(hid ? "숨김 모드는 보기만 할 수 있음. 저장되지 않음." : "테스트 계정은 보기만 할 수 있음. 저장되지 않음.");
      }
      return Promise.reject(new Error("aborted"));
    };
  });
}
addEventListener("pointerdown", () => {
  S.lastTap = Date.now();
}, true);
function myPid() {
  return S.auth?.pid && S.players[S.auth.pid] ? S.auth.pid : null;
}
function myTeamIn(s) {
  const me = myPid();
  return me ? KEYS.find((k) => teamPlayers(s, k).includes(me)) || null : null;
}
function backbar(label) {
  return `<button class="backlink" data-act="sub" data-v="">‹ ${label}</button>`;
}
const XICO = { park: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17h14M6 17V11l2-5h8l2 5v6"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/></svg>', ball: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m12 7 4.5 3.3-1.7 5.2H9.2L7.5 10.3z"/></svg>', drink: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l-1 18H8z"/><path d="M7.5 9h9"/></svg>', pin: '<svg class="xi xpin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>', clock: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', bell: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>', home: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>', cal: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>', chart: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>', user: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>', run: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4v16M5 5h11l-2 4 2 4H5"/></svg>', mega: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11v2l13 5V6zM16 9.5a3 3 0 0 1 0 5M7 13.5V19h3v-4.3"/></svg>', users: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c1.8.6 3 2.4 3.5 5.5"/></svg>', gear: '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>', mm: '<svg class="xi mmi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m12 7 4.5 3.3-1.7 5.2H9.2L7.5 10.3z"/></svg>' };
function viewMHome() {
  if (S.sub) {
    const s = cur();
    if (!s) {
      S.sub = null;
    } else {
      if (S.sub === "draft" && s.draftStatus !== "done" && !canDraftView(s)) {
        S.sub = null;
        return viewMHome();
      }
      const body = S.sub === "draft" ? s.draftStatus === "done" ? vTrade(s) : vDraft(s) : S.sub === "poster" ? vNotice(s) : vMatchDay(s);
      if (S.sub === "draft" && S.dm && s.draftStatus !== "done") return `<div class="dmroot">${eDraftBar(s)}${vDraft(s)}</div>`;
      return backbar("홈으로") + body;
    }
  }
  if (!S.sub) {
    const v = ["up", "cal"].includes(S.mhv) ? S.mhv : "home";
    return subnav([["home", "홈"], ["up", "다가오는 경기"], ["cal", "월간 일정"]], v, "mhv") + (v === "cal" ? viewSchedule() : v === "up" ? viewEUpcoming() : viewEMain());
  }
  const sid = nextSid();
  let h = "";
  const fit = S.dm;
  let dock = "";
  const rvDown0 = fit && !!sid && S.sessions[sid]?.draftStatus !== "done" && (applyState(S.sessions[sid]).k !== "none" || ["open", "soon"].includes(sStatus(S.sessions[sid]).k));
  const dd = myDrinkDue();
  const na = nextApplySid(sid);
  let naCard = "", naTop = false;
  if (na) {
    const s2 = S.sessions[na];
    const [, m2, d2] = na.split("-");
    const k2 = sStatus(s2).k;
    const openDay = (s2.applyOpen || "").slice(0, 10) === today();
    const infoOnly = k2 === "soon" && !openDay;
    const od = s2.applyOpen ? new Date(s2.applyOpen) : null;
    naCard = `<div class="nxapply${infoOnly ? " info" : ""}"><div class="nxa-hd"><span class="st st-${k2}">${sStatus(s2).label}</span><b>${+m2}.${+d2} (${dow(na)}) ${esc(s2.time || "")} 경기 신청</b><small>${s2.no ? s2.no + "회 · " : ""}${esc(venueTxt(s2) || "")}</small></div>${infoOnly && od ? `<div class="nxa-open"><span>신청 오픈</span><b>${od.getMonth() + 1}.${od.getDate()} (${DOW[od.getDay()]}) ${p2(od.getHours())}:${p2(od.getMinutes())}</b>${s2.capacity ? `<small>정원 ${s2.capacity}명</small>` : ""}</div>` : ""}${infoOnly ? "" : applyBox(s2)}${k2 === "open" && !["in", "wait"].includes(applyState(s2).k) ? `<button class="nxa-list" data-act="applist" data-id="${na}"><span>📋 신청 현황 보기</span><em>${appTotal(s2)}${s2.capacity ? " / " + s2.capacity : ""}명 ›</em></button>` : ""}</div>`;
    naTop = openDay;
  }
  S.naTopSid = naTop ? na : null;
  h += `${fit ? `<div class="homefit${rvDown0 || dd || nextApplySid(sid) ? " hf-scroll" : ""}">` : ""}${naTop ? `<div class="nxtop"><div class="sec-lab"><span>NEXT APPLY</span></div>${naCard}</div>` : ""}<div class="dgrid homegrid"><section>`;
  {
    if (dd) h += `<button class="dbnudge" data-act="dbopen" data-id="${dd}">🥤 <span><b>${fmtDate(dd)} 물당 구입 금액을 등록하기</b></span><em>등록 ›</em></button>`;
  }
  const mdOn = !!(sid && S.sessions[sid]?.draftStatus === "done");
  const last = fit && mdOn ? null : pastSids().find((id) => id !== sid);
  const rvDown = rvDown0 && !!last;
  let rv = "";
  if (!(fit && mdOn)) rv += `<div class="sec-lab"><span>MATCH REVIEW</span>${last ? `<small>${fmtDate(last)}</small>` : ""}</div>`;
  if (fit && mdOn) ;
  else if (!last) rv += `<div class="review empty-r">아직 지난 경기가 없음.</div>`;
  else {
    const s = S.sessions[last];
    const rows = standings(last);
    const mt = myTeamIn(s);
    const done = sessMatches(last).filter((m) => m.status === "done").length;
    rv += `<button class="review" data-act="result" data-id="${last}">${done < NG(S.sessions[last]) ? `<div class="rv-note">${done}/${NG(S.sessions[last])}경기 기준</div>` : ""}
      <div class="rv-rows">${rows.map((r) => {
      const t2 = team(s, r.k);
      return `<div class="rc-row ${mt === r.k ? "mine" : ""} ${r.rank === 1 ? "first" : ""}"><em class="rk rk${r.rank}">${r.rank === 1 ? "🏆" : r.rank}</em>${bib(t2.color)}<span class="rcn"><b>${esc(t2.name)}</b>${mt === r.k ? '<i class="mytag" title="내 팀">MY</i>' : ""}</span><span class="wdl"><i class="w">${r.w}승</i><i class="d">${r.d}무</i><i class="l">${r.l}패</i></span><span class="pt">${r.pts}점</span></div>`;
    }).join("")}</div>
      ${(() => {
      const ms = sessMatches(last);
      if (!ms.length) return "";
      return `<div class="rv-games">${ms.map((m) => {
        const [a, b] = score(m);
        const H = team(s, m.home), A = team(s, m.away);
        return `<span class="rg ${m.status === "done" ? "" : "pend"}"><em class="gno">${gno(m.n)}</em>${bib(H.color)}<b>${m.status === "pending" ? "-" : a}</b><i>:</i><b>${m.status === "pending" ? "-" : b}</b>${bib(A.color)}</span>`;
      }).join("")}</div>`;
    })()}
      <span class="more">경기 결과 자세히 보기 ›</span></button>`;
  }
  if (!rvDown) h += rv;
  h += "</section><section>";
  h += `<div class="sec-lab"><span>${sid && sid === today() ? "TODAY MATCH" : "NEXT MATCH"}</span></div>`;
  h += '<div class="nextwrap">';
  if (!sid) h += `<div class="hero"><div class="hero-empty">예정된 경기가 없음</div><p>새 경기일이 열리면 여기에 보임.</p></div>`;
  else {
    S.sid = sid;
    const s = S.sessions[sid];
    const st = sStatus(s);
    const n = appTotal(s);
    const cap = s.capacity || 0;
    const [, m, d] = sid.split("-");
    const myA = st.k === "closed" || st.k === "open" ? applyState(s) : null;
    const mine = myA && (myA.k === "in" || myA.k === "wait");
    const myW = ["draft", "teams"].includes(st.k) && applyState(s).k === "wait";
    const inH = S.naTopSid === sid ? "" : st.k === "open" ? fit ? applyBox(s) : "" : mine || myW ? applyBox(s, true, true) : "";
    inH.indexOf('<div class="extras">');
    const heroAp = fit ? inH : "";
    S.heroEx = fit ? "" : inH;
    const PH = { soon: ["pre", "신청 전"], none: ["pre", "신청 전"], open: ["open", "신청 중"], closed: ["before", "경기 전"], draft: ["before", "경기 전"], teams: ["before", "경기 전"], live: ["live", "경기 중"], done: ["done", "경기 종료"] };
    const ph = PH[st.k] || ["before", "경기 전"];
    const pill = `<span class="st st-ph st-ph-${ph[0]}">${ph[0] === "live" ? '<i class="dot"></i>' : ""}${ph[1]}</span>`;
    const wx = wxGet(s);
    h += `<div class="hero ${s.draftStatus === "done" ? "md" : ""} ${wx ? "has-wx" : ""}">${wxLayer(wx)}<div class="hero-top">${pill}<span class="hero-tr">${wxChip(wx)}<span class="dday">${dday(sid)}</span></span></div>
      <div class="hero-date">${m}.${d}<small>${dow(sid)}요일</small></div><div class="hero-info"><div class="hi-row hi-time"><span class="hi-ico">${XICO.clock}</span><b>${esc(s.time || "시간 미정")}</b><small>킥오프</small></div>
      <div class="hi-row hi-venue"><span class="hi-ico">${XICO.pin}</span><b>${esc(venueTxt(s) || "장소 미정")}</b></div></div>
      ${memFlow(s, st)}
      ${st.k === "open" || S.naTopSid === sid ? "" : `<div class="cap capbtn" role="button" tabindex="0" data-act="applist" data-id="${sid}" aria-label="신청 현황 보기"><div class="cap-row"><span>신청 인원${appCounts(s).wait ? ` · 대기 ${appCounts(s).wait}` : ""}<em class="caplink">신청 현황 ›</em></span><b>${n}<small> / ${cap || "-"}명</small></b></div>${cap ? `<div class="bar"><i style="width:${Math.min(100, n / cap * 100)}%"></i></div>` : ""}</div>`}${heroAp ? `<div class="hero-ap">${heroAp}</div>` : ""}</div>`;
    h += homeAction(s, st, fit);
  }
  if (naCard && !naTop && na !== sid) h += `</div><div class="sec-lab nxa-lab"><span>NEXT APPLY</span></div>${naCard}<div class="nx-dummy">`;
  if (rvDown) h += `</div><div class="rv-down">${rv}`;
  return h + `</div></section></div>${fit ? "</div>" : ""}${dock}`;
}
function memFlow(s, st) {
  const k = st.k;
  const cur2 = k === "soon" ? -1 : k === "open" ? 0 : k === "closed" ? 1 : k === "draft" ? 2 : k === "teams" ? 2 : 3;
  const F = [["신청", s.applyOpen ? fmtDT(s.applyOpen).replace(/ \(.\)/, "") : "-"], ["마감", s.applyClose ? fmtDT(s.applyClose).replace(/ \(.\)/, "") : "-"], ["팀 발표", "마감 후"], ["경기", `${md(s.date).replace(/\(.\)/, "")} ${esc(s.time || "")}`]];
  return `<ol class="mflow">${F.map(([n, w2], i) => `<li class="${i < cur2 ? "done" : i === cur2 ? "now" : ""}"><i></i><b>${n}</b><small>${w2}</small></li>`).join("")}</ol>`;
}
function homeAction(s, st, fit) {
  myTeamIn(s);
  const AB = fit ? () => "" : applyBox;
  if (fit && (st.k === "open" || st.k === "soon")) return "";
  if ((st.k === "open" || st.k === "soon") && S.naTopSid === s.date) return "";
  if (st.k === "soon") return `<div class="act">${AB(s)}</div>`;
  if (st.k === "open") {
    const ap = ["in", "wait"].includes(applyState(s).k);
    return `<div class="act${ap ? " act-closed" : ""}">${ap && !fit ? '<b class="act-h">내 신청</b>' : ""}${AB(s)}${appTotal(s) && !ap ? `<button class="btn sm" data-act="applist">신청자 보기</button>` : ""}</div>`;
  }
  dutyLine(s);
  if (st.k === "closed") {
    const cl = fit ? "" : capsLine(s);
    const ex = fit ? "" : S.heroEx || "";
    return ex || cl ? `<div class="act act-closed">${ex ? '<b class="act-h">내 신청</b>' + ex : ""}${cl}</div>` : "";
  }
  if (st.k === "draft") {
    const done = s.draftStatus === "done";
    return canDraftView(s) ? draftSteps(s, `<button class="btn sm primary mdr-act" data-act="sub" data-v="draft">${done ? "팀 구성 보기" : "드래프트 보기"}</button>`, fit ? "" : capsLine(s)) : draftSteps(s);
  }
  if (st.k === "teams") return matchdayCard(s, fit);
  const live = sessMatches(s.date).filter((m) => m.status === "live");
  return `<div class="act live"><b><span class="dot"></span> 경기 진행 중</b>${live.map((m) => {
    const [a, b] = score(m);
    return `<div class="lv">${bib(team(s, m.home).color)}${esc(team(s, m.home).name)} <b>${a} : ${b}</b> ${esc(team(s, m.away).name)}${bib(team(s, m.away).color)} <span data-clock="${m.id}"></span></div>`;
  }).join("")}<button class="btn primary block" data-act="sub" data-v="match">경기 현황과 순위 보기</button></div>${matchdayCard(s, fit, true)}`;
}
function mdHelpers(s) {
  const d = s.duty || {};
  const me = myPid();
  const car = me ? (s.park || {})[me]?.car : "";
  const tile = (k, nm, ids, sub) => {
    const mine = ids.includes(me);
    return `<div class="mdt ${mine ? "mine" : ""} ${ids.length ? "" : "none"}"><div class="mdt-hd">${XICO[k]}<b>${nm}</b>${mine ? '<i class="mdt-me">나</i>' : ""}</div><div class="mdt-ns">${ids.length ? ids.map((id) => `<span class="${id === me ? "me" : ""}">${esc(pname(id))}${k === "drink" && drinkTaskOf(s, id) ? `<small class="mdt-task">${esc(drinkTaskOf(s, id))}</small>` : ""}</span>`).join("") : "<em>미정</em>"}</div>${mine && sub ? `<small>${sub}</small>` : ""}</div>`;
  };
  return `<div class="mdh">${tile("ball", "공당", d.ball || [], "공을 챙겨 오기")}${tile("drink", "물당", d.drink || [], drinkTaskOf(s, me) ? `${esc(drinkTaskOf(s, me))} 사 오기` : "물을 챙겨 오기")}${tile("park", "주차", s.parkWin || [], car ? `내 차 ${esc(car)}` : "주차 등록됨")}</div>${me && (d.drink || []).includes(me) ? `<button class="btn sm block dbbtn" data-act="dbopen" data-id="${s.date}">🥤 물·음료 구입 금액 ${s.drinkBuy?.[me]?.amt ? `${wn(+s.drinkBuy[me].amt)}원 등록됨 · 수정` : "· 영수증 등록하기"}</button>` : ""}`;
}
function rosterGrid(s) {
  const me = myPid();
  const mt = myTeamIn(s);
  const ks = mt ? [mt, ...TK(s).filter((k) => k !== mt)] : TK(s);
  return `<div class="rgrid">${ks.map((k) => {
    const t2 = team(s, k);
    const ps = teamPlayers(s, k);
    const cap = captainOf(s, k);
    return `<div class="rcard ${k === mt ? "mine" : ""}" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><div class="rcard-hd"><b>${esc(t2.name)}</b><span>${ps.length}명</span></div><ol>${ps.map((id) => `<li class="${id === me ? "me" : ""}">${id === cap ? '<i class="cb">C</i>' : ""}<span>${esc(pname(id))}</span>${id === me ? '<i class="mdt-me">나</i>' : ""}</li>`).join("")}</ol></div>`;
  }).join("")}</div>`;
}
function matchdayCard(s, fit, live) {
  const mt = myTeamIn(s);
  const t2 = mt && team(s, mt);
  return `<div class="mdcard"><div class="md-lab"><span>MATCHDAY · ${fmtDate(s.date)}</span>${live ? '<i class="mdlive">LIVE</i>' : s.draftStatus === "done" && s.stage === "trade" ? '<i class="mdadj">팀 조정 중</i>' : ""}</div>
    ${mdHelpers(s)}
    <div class="md-team">${t2 ? `<div class="md-my" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><span>내 팀</span><b>${esc(t2.name)}</b><small>주장 ${esc(pname(captainOf(s, mt)) || "-")} · ${teamPlayers(s, mt).length}명</small></div>` : '<div class="md-my none"><span>팀 명단</span><b>3팀</b></div>'}
    ${fit ? `<button class="btn md-rbtn" data-act="rosters" data-id="${s.date}">팀 결과 보기</button>` : ""}</div>
    ${fit ? "" : rosterGrid(s)}</div>`;
}
function draftSteps(s, act = "", extra = "") {
  const k = s.draftStatus === "done" ? 2 : s.draftStatus === "live" ? 1 : 0;
  const L = [["대기", "드래프트 대기 중…"], ["진행", "드래프트 진행 중…"], ["완료", "드래프트 완료 · 팀 밸런스 조정 중"]];
  const note = act ? k === 2 ? "운영진이 팀 밸런스를 마지막으로 맞추고 있음." : "주장과 지정된 참관자만 드래프트 테이블을 볼 수 있음." : k === 2 ? "팀 밸런스를 조정하고 확정되면 팀 결과를 볼 수 있음." : "팀이 확정되기 전까지 주장과 팀 구성은 공개되지 않음.";
  return `<section class="mdraft"><div class="mdr-top">${k < 2 ? '<span class="dot"></span>' : ""}<b>${L[k][1]}</b>${act}</div>
    <ol class="mdr-steps">${L.map(([n], i) => `<li class="${i < k ? "done" : i === k ? "now" : ""}"><i></i><span>${n}</span></li>`).join("")}</ol>
    <p class="mdr-note">${note}</p>${extra}${dutyTiles(s)}</section>`;
}
function capsLine(s) {
  if (!teamsPublic(s) && !canDraftView(s)) return "";
  const ks = TK(s);
  if (!ks.some((k) => s.captains?.[k])) return "";
  const me = myPid();
  return `<div class="cap-tiles" style="--n:${ks.length}">${ks.map((k) => {
    const c = s.captains?.[k];
    return `<div class="mdr-t cap-t ${c && c === me ? "mine" : ""}"><span class="mdr-h">${tag(team(s, k))}</span><span class="mdr-n">${c ? `<i class="${c === me ? "me" : ""}">${CAPC} ${esc(pname(c))}</i>` : "<em>미정</em>"}</span></div>`;
  }).join("")}</div>`;
}
function calEvent(id) {
  const s = S.sessions[id] || {};
  const st = /* @__PURE__ */ new Date(`${id}T${s.time || "21:00"}:00+09:00`), en = new Date(st.getTime() + 2 * 36e5);
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const club = CFG.club?.short || "WF";
  return { title: `${club} 풋살${s.no ? ` ${s.no}회` : ""}`, loc: s.venue || "", desc: `${CFG.club?.name || "WEEKDAYS FUTSAL CLUB"} 경기${s.applyClose ? `
신청 마감: ${fmtDT(s.applyClose)}` : ""}
${location.origin + location.pathname}`, start: z(st), end: z(en) };
}
function calIcs(id) {
  const e = calEvent(id);
  const x = (t2) => String(t2).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//WD_FUTSAL//KO", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", `UID:wf-${id}@weekdaysfutsal`, `DTSTAMP:${(/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`, `DTSTART:${e.start}`, `DTEND:${e.end}`, `SUMMARY:${x(e.title)}`, `LOCATION:${x(e.loc)}`, `DESCRIPTION:${x(e.desc)}`, "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:${x(e.title)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
function calGoogle(id) {
  const e = calEvent(id);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${e.start}/${e.end}&location=${encodeURIComponent(e.loc)}&details=${encodeURIComponent(e.desc)}`;
}
async function calDownload(id) {
  const b = new Blob([calIcs(id)], { type: "text/calendar" });
  const name = `WF_경기_${id.slice(5).replace("-", "")}.ics`;
  if (S.store?.dl) {
    try {
      await S.store.dl.save({ filename: name, data: b });
      return;
    } catch {
    }
  }
  const file = new File([b], name, { type: "text/calendar" });
  if (isIOS() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1500);
  toast("일정 파일을 받음. 파일을 열면 캘린더에 추가됨.");
}
function schedCard(id, noApply) {
  let h = "";
  const ids = [id];
  for (const id2 of ids) {
    const s = S.sessions[id2];
    const st = sStatus(s);
    const now = Date.now();
    const steps = [["신청 오픈", s.applyOpen, s.applyOpen && dt(s.applyOpen) <= now], ["신청 마감", s.applyClose, s.applyClose && dt(s.applyClose) <= now], ["팀 발표", null, stageIdx(s.stage) >= stageIdx("notice")], ["경기", `${id2}T${s.time || "00:00"}`, st.k === "live" || st.k === "done"]];
    const curI = steps.findIndex((x) => !x[2]);
    h += `<div class="panel sched"><div class="sched-hd"><div><b>${fmtDate(id2)} ${esc(s.time || "")}</b><span>📍 ${esc(venueTxt(s) || "")}</span></div><span class="dday sm">${dday(id2)}</span></div>
      <ol class="tl">${steps.map(([l, v, done], i) => `<li class="${done ? "done" : i === curI ? "now" : ""}"><i></i><span>${l}</span><em>${v ? fmtDT(v) : done ? "완료" : i === 2 ? "신청 마감 후" : "-"}</em></li>`).join("")}</ol>
      <div class="sched-ft"><span class="st st-${st.k}">${st.label}</span><button class="linkbtn appcnt" data-act="applist" data-id="${id2}">신청 ${appTotal(s)}${s.capacity ? " / " + s.capacity : ""}명${appCounts(s).wait ? `, 대기 ${appCounts(s).wait}` : ""} ›</button>${id2 >= today() ? `<button class="btn sm calbtn" data-act="caladd2" data-id="${id2}">📅 캘린더에 추가</button>` : ""}</div>${noApply ? "" : st.k === "open" || applyState(s)?.k === "in" ? `<div style="margin-top:10px">${applyBox(s)}</div>` : ""}</div>`;
  }
  return h;
}
function applyMarks() {
  const M2 = {};
  Object.values(S.sessions).forEach((x) => {
    if (!x || x.practice) return;
    [["open", x.applyOpen], ["close", x.applyClose]].forEach(([k, v]) => {
      if (!v) return;
      const d = String(v).slice(0, 10);
      (M2[d] ?? (M2[d] = [])).push({ k, sid: x.date, t: String(v).slice(11, 16) });
    });
  });
  return M2;
}
const markHtml = (L) => L ? `<span class="amk">${L.map((x) => `<i class="amk-${x.k}" title="${fmtDate(x.sid)} 경기 신청 ${x.k === "open" ? "개시" : "마감"} ${x.t}">${x.k === "open" ? "📢" : "⏰"}<small>${x.k === "open" ? "신청" : "마감"}${x.t ? " " + x.t : ""}</small></i>`).join("")}</span>` : "";
function viewSchedule() {
  const all = Object.keys(S.sessions).sort();
  const nx = nextSid();
  const fit = S.dm;
  if (!S.schSel || !S.sessions[S.schSel]) S.schSel = nx || all[all.length - 1] || today();
  const ym = S.schM || S.schSel.slice(0, 7);
  const [y, m] = ym.split("-").map(Number);
  const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), pad = first.getDay(), t2 = today();
  const rows = Math.ceil((pad + days) / 7);
  const AM = applyMarks();
  let cells = "";
  for (let i = 0; i < pad; i++) cells += '<span class="scd blank"></span>';
  for (let d = 1; d <= days; d++) {
    const id = `${y}-${p2(m)}-${p2(d)}`;
    const s = S.sessions[id];
    const wd = (pad + d - 1) % 7;
    const st = s ? sStatus(s) : null;
    const me = s && S.auth && ["in", "wait"].includes(applyState(s).k);
    cells += `<button class="scd${s ? " has st-" + st.k : ""}${me ? " me" : ""}${AM[id] ? " mk" : ""}${id === t2 ? " today" : ""}${id === S.schSel ? " sel" : ""}${id < t2 ? " past" : ""}${wd === 0 ? " sun" : wd === 6 ? " sat" : ""}" data-act="schday" data-id="${id}" aria-pressed="${id === S.schSel}"><span class="dn">${d}</span>${s ? `<em class="ev"><b>${esc((s.time || "").slice(0, 5))}</b><small>${esc(venueShort(s))}</small></em>` : ""}${markHtml(AM[id])}</button>`;
  }
  for (let i = pad + days; i < rows * 7; i++) cells += '<span class="scd blank"></span>';
  const cnt = all.filter((id) => id.startsWith(ym)).length;
  const myN = S.auth ? all.filter((id) => id.startsWith(ym) && ["in", "wait"].includes(applyState(S.sessions[id]).k)).length : 0;
  const cal = `<div class="scal panel"><div class="cal-hd"><button data-act="schm" data-d="-1" aria-label="이전 달">‹</button><b>${y}년 ${m}월<small>${cnt ? ` · 경기 ${cnt}회${myN ? ` · 내 신청 ${myN}회` : ""}` : ""}</small></b><button data-act="schm" data-d="1" aria-label="다음 달">›</button></div>
    <div class="scw">${"일월화수목금토".split("").map((x, i) => `<span class="${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${x}</span>`).join("")}</div>
    <div class="scgrid" style="grid-template-rows:repeat(${rows},minmax(0,1fr))">${cells}</div>
    <div class="cal-leg"><span><i class="lg-open"></i>신청 중</span><span><i class="lg-game"></i>경기</span><span><i class="lg-done"></i>종료</span><span>📢 신청 개시</span><span>⏰ 신청 마감</span>${S.auth ? '<span><i class="lg-me"></i>내 신청</span>' : ""}</div></div>`;
  const sel = S.sessions[S.schSel];
  const det = sel ? schedCard(S.schSel, fit) : `<div class="panel sched"><p class="empty">${fmtDate(S.schSel)}에는 경기가 없음.<br>색칠된 날짜를 눌러 보기.</p></div>`;
  const dock = "";
  return `<div class="schwrap${fit ? " schfit" : ""}">${cal}<div class="schdetail">${det}</div></div>${dock}`;
}
function sessEvents(s) {
  const ids = new Set(sessMatches(s.date).map((m) => m.id));
  return Object.entries(S.events).filter(([, e]) => ids.has(e.match)).map(([id, e]) => ({ id, ...e })).sort((a, b) => (a.sec ?? 0) - (b.sec ?? 0));
}
function pTeamK(s, id) {
  return KEYS.find((k) => (s.teams?.[k]?.players || []).includes(id));
}
function scorerRank(s) {
  const R2 = {};
  let ogN = 0;
  const g = (id) => R2[id] ?? (R2[id] = { id, g: 0, a: 0 });
  sessEvents(s).forEach((e) => {
    if (e.og) {
      ogN++;
      return;
    }
    if (e.scorer) g(e.scorer).g++;
    if (e.assist) g(e.assist).a++;
  });
  const list = Object.values(R2).filter((r) => r.g > 0).sort((x, y) => y.g - x.g || y.a - x.a || pname(x.id).localeCompare(pname(y.id), "ko"));
  list.forEach((r, i) => {
    r.rank = i && list[i - 1].g === r.g && list[i - 1].a === r.a ? list[i - 1].rank : i + 1;
    const k = pTeamK(s, r.id);
    if (k) {
      const t2 = team(s, k);
      r.color = t2.color;
      r.tname = t2.name;
    }
  });
  list.ogN = ogN;
  return list;
}
const EG_PIN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
function eRing(n, cap) {
  const p = cap ? Math.min(100, Math.round(n / cap * 100)) : 0;
  return `<div class="eg-ring" role="img" aria-label="신청 ${n} / ${cap || "-"}" style="--p:${p}%"><div class="eg-ring-bar" aria-hidden="true"></div><div class="eg-ring-n"><span class="bc tn">${n}</span><small class="bc">/ ${cap || "-"}</small></div></div>`;
}
function eRow(act, id, label, cls = "", extra = "") {
  return `<button class="eg-row ${cls}" data-act="${act}" data-id="${id}" ${extra}><span>${label}</span><i aria-hidden="true">›</i></button>`;
}
const EG_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>';
function eTile(act, id, ico, label, st = "", extra = "", note = "") {
  const inner = `<span class="eg-ti">${ico}</span><b>${label}</b>${note ? `<small>${note}</small>` : ""}${st === "on" ? '<i class="eg-tck" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></i>' : ""}`;
  return act ? `<button class="gl eg-tile ${st}" data-act="${act}" data-id="${id}" ${extra}>${inner}</button>` : `<div class="gl eg-tile info ${st}" role="note" aria-label="${label} ${st === "on" ? "확정" : "제외"}">${inner}</div>`;
}
function eExtraRows(s, sid) {
  const me = myPid();
  if (!me) return "";
  let h = "";
  const open = sStatus(s).k === "open";
  if (parkN(s) || s.park?.[me]?.car) {
    const mine = s.park?.[me];
    const won = (s.parkWin || []).includes(me);
    if (s.parkDrawAt) {
      if (mine?.car) h += eTile("", "", EG_RI.park, "주차", won ? "on" : "off", "", won ? "당첨" : participants(s).includes(me) ? "미당첨" : "추첨 제외");
    } else if (mine?.car) h += open ? eTile("parkcancel", s.date, EG_RI.park, "주차", "on", 'aria-pressed="true" aria-label="주차 신청 취소"') : eTile("", "", EG_RI.park, "주차", "on");
    else if (open) h += eTile("parkapply", s.date, EG_RI.park, "주차", "", 'aria-pressed="false" aria-label="주차 신청"');
  }
  if (s.stage !== "match") {
    const d = s.duty || {}, rq = s.dutyReq || {};
    for (const [k, nm] of [["ball", "공 당번"], ["drink", "물 당번"]]) {
      const set2 = d[k] || [];
      if (set2.length) {
        const mine = set2.includes(me);
        h += eTile("", "", EG_RI[k], nm, mine ? "on" : "off", "", mine && k === "drink" && drinkTaskOf(s, me) ? esc(drinkTaskOf(s, me)) : "");
        continue;
      }
      const on = !!rq[k]?.[me];
      h += eTile("dutyreq", s.date, EG_RI[k], nm, on ? "on" : "", `data-k="${k}" aria-pressed="${on}" aria-label="${nm} ${on ? "신청 취소" : "신청"}"`);
    }
  }
  if (sid) h += eTile("caladd2", sid, EG_CAL, "캘린더", "", 'aria-label="캘린더에 추가"');
  return h ? `<div class="eg-tiles">${h}</div>` : "";
}
function eHero(s, sid, st, inner = "", o = {}) {
  const [, m, d] = sid.split("-");
  const isToday = sid === today();
  const md2 = ["teams", "live"].includes(st.k) || s.draftStatus === "done";
  const wx = wxGet(s);
  const v = venueTxt(s) || "장소 미정";
  const vm = v.match(/^(.*?)\s*(The Base.*|[^\s]*구장.*)$/);
  const vMain = vm ? vm[2] : v, vSub = [vm ? vm[1] : "", o.cap && s.capacity ? `정원 ${s.capacity}명` : ""].filter(Boolean).join(" · ");
  const ko = isToday && !(st.k === "live") ? eKick(s, sid) : 0;
  const big = isToday && md2 ? `<div class="eg-big"><span class="bc tn">${esc(s.time || "--:--")}</span><div><span>오늘</span><span class="bc tn ko">KICK OFF</span></div>${ko ? `<div class="egm-ko"><small>킥오프까지</small><b class="bc tn" data-cd="${ko}">${cdTxt(ko - nowS())}</b></div>` : ""}</div>` : `<div class="eg-big"><span class="bc tn">${+m}.${p2(+d)}</span><div><span>${dow(sid)}요일</span><span class="bc tn">${esc(s.time || "")}</span></div><span class="eg-dday3 bc tn">${dday(sid)}</span></div>`;
  const lab = o.lab || (isToday ? "TODAY" : "NEXT MATCH");
  return `<section class="gl eg-hero ${inner ? "eg-mcard" : ""} ${wx ? "has-wx" : ""}" aria-label="${isToday ? "오늘 경기" : "다음 경기"}">${wxLayer(wx)}${wx ? `<span class="eg-hero-tr">${wxChip(wx)}</span>` : ""}<span class="eg-lab">${lab}${s.no ? ` · ${s.no}회` : ""}</span>${big}<div class="eg-venue">${EG_PIN}<span><b>${esc(vMain)}</b>${vSub ? `<span>${esc(vSub)}</span>` : ""}</span></div>${inner ? `<div class="egm-body">${inner}</div>` : ""}</section>`;
}
function eListBtn(s, sid) {
  return `<button class="eg-mini" data-act="applist" data-id="${sid}">신청자 <b class="tn">${appTotal(s)}</b>명 ›</button>`;
}
function eMatchBody(s, sid, st) {
  const h = eMatchBody0(s, sid, st);
  return ["soon", "done"].includes(st.k) || !appTotal(s) || h.includes('data-act="applist"') ? h : h + `<div class="eg-aplast">${eListBtn(s, sid)}</div>`;
}
function eMatchBody0(s, sid, st) {
  const me = myPid();
  const d = s.duty || {};
  if (["teams", "live"].includes(st.k) || s.draftStatus === "done" && st.k !== "done") {
    const mt = myTeamIn(s);
    const live = sessMatches(s.date).some((m) => m.status === "live");
    let h = "";
    const roleIco = (id) => [(d.ball || []).includes(id) && ["ball", "공 당번"], (d.drink || []).includes(id) && ["drink", "물 당번"], (s.parkWin || []).includes(id) && ["park", "주차"]].filter(Boolean).map(([k, n]) => `<i class="eg-ri" role="img" aria-label="${n}" title="${n}">${EG_RI[k]}</i>`).join("");
    if (mt) {
      const t2 = team(s, mt);
      const ps = teamPlayers(s, mt);
      const cap0 = captainOf(s, mt);
      h += `<div class="egm-team" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><img src="${EMBLEM_SRC}" alt=""><span class="egm-tlab">내 팀</span><b class="bc egm-tn">${esc(t2.name)}</b><div class="eg-chips">${ps.map((id) => `<span class="${id === me ? "me" : ""}">${id === cap0 ? '<i class="cb" aria-label="주장">C</i>' : ""}${esc(pname(id))}${roleIco(id)}</span>`).join("")}</div></div>`;
    }
    if (me) {
      const L = [(d.ball || []).includes(me) && ["ball", "공 당번", "공 챙기기"], (d.drink || []).includes(me) && ["drink", "물 당번", drinkTaskOf(s, me) || "물·음료 준비"]].filter(Boolean);
      if (L.length) h += `<div class="egm-mis">${L.map(([k, n, t2]) => `<div class="np-mrow"><i class="eg-ri">${EG_RI[k]}</i><span>${n}</span><b>${esc(t2)}</b></div>`).join("")}</div>`;
    }
    h += `<div class="eg-btns"><button class="gl" data-act="rosters" data-id="${sid}">전체 팀</button><button class="eg-cta" data-act="sub" data-v="match">${live ? '<i class="eg-dot"></i>LIVE' : "경기 현황"}</button></div>`;
    return h + (me && dbOn(s) && (d.drink || []).includes(me) ? `<div class="eg-menu">${eRow("dbopen", s.date, `물·음료 구입 ${s.drinkBuy?.[me]?.amt ? `${wn(+s.drinkBuy[me].amt)}원 등록됨` : "영수증 등록"}`)}</div>` : "");
  }
  if (st.k === "soon" && s.applyOpen && s.stage === "apply") {
    new Date(s.applyOpen).getTime();
    const steps = [["신청 오픈", fmtDT(s.applyOpen)], ["신청 마감", s.applyClose ? fmtDT(s.applyClose) : "-"], ["팀 발표", "마감 후 드래프트"]];
    return `<div class="egm-apl"><ol class="egm-tl">${steps.map(([k, t2], i) => `<li class="${i ? "" : "now"}"><i aria-hidden="true"></i><b>${k}</b><span class="tn">${t2}</span></li>`).join("")}</ol></div>`;
  }
  return eState(s, sid, st);
}
function ePrev(before) {
  const sid = pastSids().find((id) => {
    if (before && id >= before) return false;
    const ms = sessMatches(id);
    return ms.length && ms.every((m) => m.status === "done");
  });
  if (!sid) return "";
  const s = S.sessions[sid];
  const rows = standings(sid);
  if (!rows.length) return "";
  const me = myPid();
  const mt = me ? myTeamIn(s) : null;
  const myG = me ? Object.values(S.events).filter((e) => e.session === sid && e.scorer === me && !e.og).length : 0;
  const rk = scorerRank(s);
  const top = rk[0] && rk[0].g > 0 ? rk.filter((r) => r.g === rk[0].g) : [];
  const mine = mt && rows.find((r) => r.k === mt);
  const w0 = rows[0];
  const W = team(s, w0.k);
  const gd = (r) => {
    const v = r.gf - r.ga;
    return v > 0 ? "+" + v : String(v);
  };
  const rec = (r) => `${r.w}승 ${r.d}무 ${r.l}패`;
  return `<button class="gl egp egp2" data-act="result" data-id="${sid}" aria-label="지난 경기 결과 보기" style="--wc:${W.color};--wi:${inkOn(W.color)}"><span class="egp-hd"><span class="eg-lab">LAST MATCH${s.no ? ` · ${s.no}회` : ""}</span><small>${fmtDate(sid)}</small></span>
    <span class="egp-win"><span class="egp-cf" aria-hidden="true"></span><span class="egp-wt"><span class="egp-crown"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="egpg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset=".55" stop-color="#F5B921"/><stop offset="1" stop-color="#B9780B"/></linearGradient></defs><path fill="url(#egpg1)" d="M18 6h28v6h10v6c0 8-6 14-13 15-2 5-6 8-9 9v8h8c2 0 4 2 4 4v4H18v-4c0-2 2-4 4-4h8v-8c-3-1-7-4-9-9C14 32 8 26 8 18v-6h10V6zm-4 12c0 5 3 8 6 9-1-3-2-6-2-9h-4zm32 0c0 3-1 6-2 9 3-1 6-4 6-9h-4z"/><path fill="#fff" opacity=".45" d="M24 10h4v14c0 3 1 6 3 8-4-1-7-5-7-10V10z"/></svg>WINNER${w0.k === mt ? " · 내 팀" : ""}</span><b class="egp-wn bc">${esc(W.name)}</b><span class="egp-ws"><b class="bc tn">${w0.pts}</b><small>점</small><span>${rec(w0)} · 득실 ${gd(w0)}</span></span></span><span class="egp-tro" aria-hidden="true"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="egpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset=".55" stop-color="#F5B921"/><stop offset="1" stop-color="#B9780B"/></linearGradient></defs><path fill="url(#egpg)" d="M18 6h28v6h10v6c0 8-6 14-13 15-2 5-6 8-9 9v8h8c2 0 4 2 4 4v4H18v-4c0-2 2-4 4-4h8v-8c-3-1-7-4-9-9C14 32 8 26 8 18v-6h10V6zm-4 12c0 5 3 8 6 9-1-3-2-6-2-9h-4zm32 0c0 3-1 6-2 9 3-1 6-4 6-9h-4z"/><path fill="#fff" opacity=".45" d="M24 10h4v14c0 3 1 6 3 8-4-1-7-5-7-10V10z"/></svg></span></span>
    <span class="egp-rest">${rows.slice(1).map((r) => {
    const T = team(s, r.k);
    return `<span class="egp-q ${r.k === mt ? "mine" : ""}"><i class="rk">${r.rank}</i><i class="egp-dot" style="--tc:${T.color}"></i><b class="bc">${esc(T.name)}</b>${r.k === mt ? '<em class="egp-me">내 팀</em>' : ""}<small>${rec(r)}</small><span class="tn">${r.pts}점</span></span>`;
  }).join("")}</span>
    <span class="egp-ft">${top.length ? `<span class="egp-boot"><i aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff" stroke="#1A1400" stroke-width="1.6"/><path fill="#1A1400" d="M12 7.2l3.6 2.6-1.4 4.2H9.8L8.4 9.8z"/><path stroke="#1A1400" stroke-width="1.3" fill="none" d="M12 7.2V3M15.6 9.8l4-1.4M14.2 14l2.5 3.5M9.8 14l-2.5 3.5M8.4 9.8l-4-1.4"/></svg></i><small>득점왕</small><b>${top.length <= 2 ? top.map((x) => esc(pname(x.id))).join(" · ") : top.length + "명"}</b><em class="tn">${top[0].g}골</em></span>` : ""}${mine ? `<span class="egp-mine">내 팀 <b>${mine.rank}위</b> · 승점 +${dayPts(mine.rank, nT(s))}${myG ? ` · ${myG}골` : ""}</span>` : ""}<i aria-hidden="true">›</i></span></button>`;
}
const EG_RI = { ball: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m12 7.5 4 2.9-1.5 4.7h-5L8 10.4z"/><path d="M12 3v4.5M21 10l-5 .4M17.5 19.5l-3-4.4M6.5 19.5l3-4.4M3 10l5 .4"/></svg>', drink: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h5M10 2.5v3L7.5 9v11a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5V9L14 5.5v-3"/><path d="M7.5 13h9"/></svg>', park: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M10 16.5v-9h3a2.75 2.75 0 0 1 0 5.5h-3"/></svg>' };
function eState(s, sid, st) {
  let a = applyState(s);
  if (s.stage !== "apply" && ["in", "wait"].includes(a.k)) {
    const r = classify(s).rows.find((x) => x.pid && x.pid === myPid());
    if (r) a = { ...a, n: a.n || r.n, tier: r.tier, auto: !!r.auto };
  }
  const c = appCounts(s);
  const cap = s.capacity || 0;
  if (st.k === "open" && !["in", "wait"].includes(a.k)) {
    const full = cap && c.sel >= cap;
    const left = Math.max(0, cap - c.sel);
    const cm = s.applyClose ? new Date(s.applyClose).getTime() : 0;
    const busy = S.applyBusy === s.date;
    return `<section class="gl eg-apply" aria-label="신청"><div class="eg-aprow">${eRing(c.sel, cap)}<div class="eg-apinfo"><span class="eg-pill">신청 중</span><span class="eg-left">${full ? `대기 ${c.wait}` : `남은 자리 ${left}`}</span>${cm ? `<span class="eg-close">마감 ${fmtDT(s.applyClose)}</span><span class="bc tn eg-cd" data-cd="${cm}">${cdTxt(cm - nowS())}</span>` : ""}</div></div><button class="eg-cta applybtn" data-act="apply" data-id="${s.date}" ${busy ? 'disabled aria-busy="true"' : ""}>${busy ? "신청 저장 중…" : full ? "대기 신청하기" : "신청하기"}</button></section>`;
  }
  if (["in", "wait"].includes(a.k) && a.n && !a.noname && !a.auto && !["teams", "live"].includes(st.k) && s.draftStatus !== "done") {
    const w2 = a.k === "wait";
    const canC = st.k === "open" || w2 || (s.draftStatus || "ready") === "ready" && ["apply", "captain"].includes(s.stage) && st.k !== "done";
    const tier = a.tier != null && isBase(s) ? ` · <button class="tierlink" data-act="tierwhy">${TIER[a.tier]}</button>` : "";
    return `<section class="gl eg-done ${w2 ? "wait" : ""}" aria-label="내 신청"><div class="eg-check" aria-hidden="true">${w2 ? `<span class="bc tn">${a.n}</span>` : '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'}</div><div class="eg-doneinfo"><span class="eg-st">${w2 ? "대기" : "선발"}</span><span class="tn">신청 ${a.n}번째${tier}</span><span>${st.k === "open" && s.applyClose ? `팀 발표 ${fmtDT(s.applyClose).replace(/ \d+:\d+$/, "")}` : w2 ? "자리가 나면 알림" : "팀 발표 대기"}</span></div><div class="eg-doneact">${eListBtn(s, sid)}${canC ? `<button class="eg-mini danger" data-act="applycancel" data-id="${sid}">${w2 ? "대기 취소" : st.k === "open" ? "신청 취소" : "참가 취소"}</button>` : ""}</div></section>
${canC && !w2 ? '<p class="np-warn">마감 후 취소 시 다음 경기 신청 순위 맨 뒤</p>' : ""}${eExtraRows(s, sid)}`;
  }
  if (["teams", "live"].includes(st.k) || s.draftStatus === "done" && st.k !== "done") {
    const mt = myTeamIn(s);
    const me = myPid();
    const d = s.duty || {};
    const roleIco = (id) => [(d.ball || []).includes(id) && ["ball", "공 당번"], (d.drink || []).includes(id) && ["drink", "물 당번"], (s.parkWin || []).includes(id) && ["park", "주차"]].filter(Boolean).map(([k, n]) => `<i class="eg-ri" role="img" aria-label="${n}" title="${n}">${EG_RI[k]}</i>`).join("");
    const live = sessMatches(s.date).some((m) => m.status === "live");
    let h = "";
    if (mt) {
      const t2 = team(s, mt);
      const ps = teamPlayers(s, mt);
      const cap0 = captainOf(s, mt);
      h += `<section class="eg-team" aria-label="내 팀" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><img src="${EMBLEM_SRC}" alt=""><div class="eg-team-in"><span class="bc eg-tn">${esc(t2.name)}</span><div class="eg-chips">${ps.map((id) => `<span class="${id === me ? "me" : ""}">${id === cap0 ? '<i class="cb" aria-label="주장">C</i>' : ""}${esc(pname(id))}${roleIco(id)}</span>`).join("")}</div></div></section>`;
    }
    h += eMatchday(s, sid, mt, live);
    h += `<div class="eg-btns"><button class="gl" data-act="rosters" data-id="${sid}">전체 팀</button><button class="eg-cta" data-act="sub" data-v="match">${live ? '<i class="eg-dot"></i>LIVE' : "경기 현황"}</button></div>`;
    return h + (me && dbOn(s) && (d.drink || []).includes(me) ? `<section class="gl eg-menu">${eRow("dbopen", s.date, `물·음료 구입 ${s.drinkBuy?.[me]?.amt ? `${wn(+s.drinkBuy[me].amt)}원 등록됨` : "영수증 등록"}`)}</section>` : "");
  }
  const ab = applyBox(s, true, true);
  S.heroEx = "";
  const act = ab && ["open", "soon"].includes(st.k) ? "" : homeAction(s, st, false);
  return `${ab ? `<section class="gl eg-misc">${ab}</section>` : ""}${act && !act.includes("apbig") ? `<section class="gl eg-misc">${act}</section>` : ""}`;
}
function eKick(s, sid) {
  if (sid !== today() || !s.time) return 0;
  const t2 = (/* @__PURE__ */ new Date(`${sid}T${s.time}`)).getTime();
  return t2 > nowS() ? t2 : 0;
}
function eMatchday(s, sid, mt, live) {
  const me = myPid();
  const d = s.duty || {};
  let h = "";
  const ko = live ? 0 : eKick(s, sid);
  if (ko) h += `<section class="gl np-kick"><small>킥오프까지</small><b class="bc tn" data-cd="${ko}">${cdTxt(ko - nowS())}</b><span>${esc(s.time)} · ${esc(venueTxt(s) || "")}</span></section>`;
  if (me) {
    const L = [(d.ball || []).includes(me) && ["ball", "공 당번", "공 챙기기"], (d.drink || []).includes(me) && ["drink", "물 당번", drinkTaskOf(s, me) || "물·음료 준비"]].filter(Boolean);
    if (L.length) h += `<section class="gl np-mis"><small>내 미션</small>${L.map(([k, n, t2]) => `<div class="np-mrow"><i class="eg-ri">${EG_RI[k]}</i><span>${n}</span><b>${esc(t2)}</b></div>`).join("")}</section>`;
  }
  return h;
}
function viewEMain() {
  const t2 = today();
  let h = "";
  const dd = myDrinkDue();
  if (dd) h += `<button class="dbnudge" data-act="dbopen" data-id="${dd}">🥤 <span><b>${fmtDate(dd)} 물당 구입 금액 등록</b></span><em>등록 ›</em></button>`;
  const ids = Object.keys(S.sessions).sort();
  const tod = S.sessions[t2] ? t2 : null;
  const nx = ids.find((id) => id > t2 && !isComplete(id)) || null;
  h += ePrev(t2);
  S.sid = tod || nx || S.sid;
  S.naTopSid = null;
  S.heroEx = "";
  if (tod) {
    const s = S.sessions[tod];
    const st = sStatus(s);
    h += eHero(s, tod, st, eMatchBody(s, tod, st), { cap: !["teams", "live"].includes(st.k) });
  }
  if (nx) {
    const s2 = S.sessions[nx];
    const st2 = sStatus(s2);
    h += eHero(s2, nx, st2, eMatchBody(s2, nx, st2), tod ? { lab: "NEXT MATCH", cap: true } : { cap: !["teams", "live"].includes(st2.k) });
  }
  if (!tod && !nx) h += `<section class="gl eg-hero"><span class="eg-lab">NEXT MATCH</span><div class="eg-empty">예정된 경기 없음</div></section>`;
  [tod, nx].forEach((x) => x && closePush(S.sessions[x]));
  return `<div class="e-home eg eg-v3">${h}</div>`;
}
function viewEUpcoming() {
  const t2 = today();
  const ids = Object.keys(S.sessions).sort().filter((id) => id >= t2 && !isComplete(id));
  if (!ids.length) return `<div class="e-home eg eg-v3"><section class="gl eg-hero"><span class="eg-lab">UPCOMING</span><div class="eg-empty">예정된 경기 없음</div></section></div>`;
  const h = ids.map((id, i) => {
    const s = S.sessions[id];
    const st = sStatus(s);
    return eHero(s, id, st, eMatchBody(s, id, st), i ? { lab: "UPCOMING", cap: true } : { cap: !["teams", "live"].includes(st.k) });
  }).join("");
  ids.forEach((x) => closePush(S.sessions[x]));
  return `<div class="e-home eg eg-v3">${h}</div>`;
}
function applyFloat() {
  if (S.admin || !S.auth || S.tab === "mm" || S.tab === "draft" || S.openMatch || S.sheet) return "";
  const ok = (id) => {
    const x = S.sessions[id];
    if (!x || x.stage !== "apply" || isComplete(id)) return false;
    const k = sStatus(x).k;
    return (k === "open" || k === "soon" && (x.applyOpen || "").slice(0, 10) === today()) && !["in", "wait"].includes(applyState(x).k);
  };
  const n0 = nextSid();
  const na = [n0, nextApplySid(n0)].find((id) => id && ok(id));
  if (!na) return "";
  const s = S.sessions[na];
  const st = sStatus(s);
  const [, m, d] = na.split("-");
  const lab = `${+m}.${+d} (${dow(na)}) ${esc(s.time || "")} 경기 신청`;
  if (st.k === "soon") {
    const oT = new Date(s.applyOpen).getTime();
    const hm = new Date(oT);
    return `<div class="apfloat soon" role="status"><div class="apf-t"><small>${lab}</small><span>오픈까지 <b class="bc tn" data-cd="${oT}">${cdTxt(oT - nowS())}</b></span></div><button class="eg-cta" disabled>${p2(hm.getHours())}:${p2(hm.getMinutes())} 오픈</button></div>`;
  }
  if (st.k !== "open") return "";
  const c = appCounts(s);
  const cap = s.capacity || 0;
  const full = cap && c.sel >= cap;
  const busy = S.applyBusy === s.date;
  return `<div class="apfloat open"><div class="apf-t"><small>${lab}</small><span>${full ? `대기 <b class="tn">${c.wait}</b>명` : `남은 자리 <b class="tn">${Math.max(0, cap - c.sel)}</b>${cap ? ` / ${cap}` : ""}`}</span></div><button class="eg-cta applybtn" data-act="apply" data-id="${na}" ${busy ? 'disabled aria-busy="true"' : ""}>${busy ? "저장 중…" : full ? "대기 신청" : "신청하기"}</button></div>`;
}
function eDraftBar(s) {
  if (!s) return "";
  const host = !!s.room?.admin?.in;
  return `<div class="e-dbar"><button class="e-dback" data-act="${S.tab === "draft" ? "gohome" : "sub"}" data-v="" aria-label="나가기">‹</button><b>드래프트${s.no ? ` · ${s.no}회` : ""}</b><span class="e-dhost ${host ? "on" : ""}">${host ? "운영진 입장" : "운영진 대기"}</span></div>`;
}
function attPids(s) {
  const ps = /* @__PURE__ */ new Set();
  KEYS.forEach((k) => (s.teams?.[k]?.players || []).forEach((p) => p && ps.add(p)));
  if (!ps.size) (s.applicants || []).forEach((p) => p && ps.add(p));
  return [...ps];
}
function attFind(n) {
  const id = findPlayer(n);
  if (id) return id;
  const k = normName(String(n).replace(/\(M\)|\d+/gi, ""));
  if (!k) return null;
  const hit = Object.entries(S.players).filter(([, p]) => normName(String(p.name || "").replace(/\(M\)|\d+/gi, "")) === k);
  return hit.length === 1 ? hit[0][0] : null;
}
function attUp() {
  return S.meta?.att || {};
}
function attEntries(period) {
  const t2 = today();
  const up = attUp().dates || {};
  const E = {};
  Object.keys(S.sessions).forEach((id) => {
    const s = S.sessions[id];
    if (id <= t2 && (s.stage === "match" || s.imported)) {
      const ps = attPids(s);
      if (ps.length) E[id] = ps;
    }
  });
  loadSheetRec();
  const seed = sheetAttNamed();
  const nm0 = attUp().named || {};
  const nm = {};
  Object.keys(seed).forEach((d) => {
    if (!up[d] && !nm0[d]) nm[d] = seed[d];
  });
  Object.assign(nm, nm0);
  [.../* @__PURE__ */ new Set([...Object.keys(up), ...Object.keys(nm)])].forEach((d) => {
    if (d > t2 || E[d]) return;
    const ps = new Set((up[d] || []).filter((p) => S.players[p]));
    (nm[d] || []).forEach((n) => {
      const id = attFind(n);
      if (id) ps.add(id);
    });
    if ((up[d] || []).length || (nm[d] || []).length) E[d] = [...ps];
  });
  let ids = Object.keys(E).sort();
  if (period !== "all") {
    const y = seasonOf(period);
    ids = ids.filter((id) => id.startsWith(y));
  }
  return { ids, E };
}
function attRows(period, noGuest) {
  const { ids, E } = attEntries(period);
  const m = {};
  ids.forEach((id) => E[id].forEach((p) => (m[p] ?? (m[p] = [])).push(id)));
  const up = attUp();
  const useBase = period === "all";
  const base = useBase ? up.base || {} : {};
  const total = ids.length + (useBase ? +up.baseTotal || 0 : 0);
  const pids = /* @__PURE__ */ new Set([...Object.keys(m), ...Object.keys(base).filter((p) => S.players[p]), ...Object.keys(S.players).filter((id) => !["guest", "dormant", "left", "expelled"].includes(mstatus(S.players[id])))]);
  const rows = [...pids].filter((id) => S.players[id] && !(noGuest && mstatus(S.players[id]) === "guest")).map((id) => {
    const a = m[id] || [];
    const b = +base[id] || 0;
    let st = 0;
    for (let i = ids.length - 1; i >= 0 && a.includes(ids[i]); i--) st++;
    const n = a.length + b;
    return { id, n, base: b, rate: total ? Math.min(1, n / total) : 0, last: a[a.length - 1] || "", dates: a, streak: st, guest: mstatus(S.players[id]) === "guest" };
  });
  rows.sort((x, y) => y.n - x.n || (y.last > x.last ? 1 : y.last < x.last ? -1 : 0) || pname(x.id).localeCompare(pname(y.id), "ko"));
  let rk = 0, prev = -1;
  rows.forEach((r, i) => {
    if (r.n !== prev) {
      rk = i + 1;
      prev = r.n;
    }
    r.rank = rk;
  });
  return { ids, rows, total };
}
function attDate(t2) {
  t2 = String(t2 || "").trim().replace(/[년월]/g, ".").replace(/일/g, "").replace(/\s+/g, "");
  let m = t2.match(/^(\d{2,4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})\.?$/);
  let y, mo, d;
  if (m) {
    y = +m[1];
    if (y < 100) y += 2e3;
    mo = +m[2];
    d = +m[3];
  } else {
    m = t2.match(/^(\d{1,2})[.\-\/](\d{1,2})\.?$/);
    if (!m) return null;
    mo = +m[1];
    d = +m[2];
    y = +today().slice(0, 4);
    if (`${y}-${p2(mo)}-${p2(d)}` > today()) y--;
  }
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return `${y}-${p2(mo)}-${p2(d)}`;
}
function attParse(text, total) {
  const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const res = { kind: "", dates: {}, base: {}, unknown: /* @__PURE__ */ new Set(), baseTotal: 0 };
  if (!lines.length) return res;
  const split = (l) => l.includes("	") ? l.split("	") : l.includes(",") ? l.split(",") : l.split(/\s+/);
  const pid = (n) => {
    n = String(n || "").trim();
    if (!n) return null;
    const id = findPlayer(n);
    if (!id) res.unknown.add(n);
    return id;
  };
  const head = split(lines[0]).map((x) => x.trim());
  const hd = head.slice(1).map(attDate);
  if (hd.filter(Boolean).length >= 1 && hd.filter(Boolean).length >= hd.length / 2) {
    res.kind = "table";
    const yes = /^(o|ㅇ|○|●|◯|v|✓|✔|y|yes|1|출|출석|참|참석|true)$/i;
    lines.slice(1).forEach((l) => {
      const cs = split(l).map((x) => x.trim());
      const id = pid(cs[0]);
      if (!id) return;
      hd.forEach((d, i) => {
        var _a;
        if (d && yes.test(cs[i + 1] || "")) ((_a = res.dates)[d] ?? (_a[d] = [])).push(id);
      });
    });
    return res;
  }
  if (attDate(split(lines[0])[0])) {
    res.kind = "dates";
    lines.forEach((l) => {
      const cs = split(l).map((x) => x.trim()).filter(Boolean);
      const d = attDate(cs[0]);
      if (!d) return;
      cs.slice(1).forEach((n) => {
        var _a;
        const id = pid(n);
        if (id && !((_a = res.dates)[d] ?? (_a[d] = [])).includes(id)) res.dates[d].push(id);
      });
    });
    return res;
  }
  res.kind = "summary";
  res.baseTotal = Math.max(0, +total || 0);
  lines.forEach((l) => {
    const cs = split(l).map((x) => x.trim()).filter(Boolean);
    const num = cs.find((x) => /^\d+$/.test(x));
    const nm = cs.filter((x) => !/^\d+$/.test(x)).join("");
    if (!num || !nm) return;
    const id = pid(nm);
    if (id) res.base[id] = +num;
  });
  return res;
}
async function readXlsx(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 7e4); i--) if (dv.getUint32(i, true) === 101010256) {
    eocd = i;
    break;
  }
  if (eocd < 0) throw new Error("엑셀 파일이 아님");
  const n = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const files = {};
  for (let k = 0; k < n; k++) {
    const meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    files[name] = { meth, csz, lo };
    p += 46 + nl + xl + cl;
  }
  const get = async (name) => {
    const f = files[name];
    if (!f) return null;
    const ds = f.lo + 30 + dv.getUint16(f.lo + 26, true) + dv.getUint16(f.lo + 28, true);
    const raw = u8.subarray(ds, ds + f.csz);
    if (f.meth === 0) return new TextDecoder().decode(raw);
    const s = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return await new Response(s).text();
  };
  const X = (t2) => new DOMParser().parseFromString(t2 || "<x/>", "application/xml");
  const ss = [...X(await get("xl/sharedStrings.xml")).getElementsByTagName("si")].map((e) => e.textContent);
  const wb = X(await get("xl/workbook.xml")), rel = X(await get("xl/_rels/workbook.xml.rels"));
  const rmap = {};
  [...rel.getElementsByTagName("Relationship")].forEach((r) => rmap[r.getAttribute("Id")] = r.getAttribute("Target"));
  const out = [];
  for (const sh of wb.getElementsByTagName("sheet")) {
    const rid = sh.getAttribute("r:id") || sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
    let tg = rmap[rid] || "";
    tg = tg.replace(/^\/?xl\//, "");
    const doc = X(await get("xl/" + tg));
    const rows = [];
    for (const c of doc.getElementsByTagName("c")) {
      const ref = c.getAttribute("r") || "";
      const m = ref.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      let col = 0;
      for (const ch of m[1]) col = col * 26 + ch.charCodeAt(0) - 64;
      const row = +m[2] - 1;
      const t2 = c.getAttribute("t");
      const v = c.getElementsByTagName("v")[0]?.textContent;
      let val = t2 === "s" ? ss[+v] : t2 === "inlineStr" ? c.textContent : t2 === "b" ? v === "1" : t2 === "str" ? v : v != null && v !== "" ? +v : null;
      (rows[row] ?? (rows[row] = []))[col - 1] = val;
    }
    out.push({ name: sh.getAttribute("name"), rows });
  }
  return out;
}
function attFromSheets(sheets) {
  const res = { kind: "xlsx", dates: {}, named: {}, unknown: /* @__PURE__ */ new Set(), sheets: [], base: {}, baseTotal: 0 };
  const yes = /^(o|ㅇ|○|●|◯|v|✓|✔|y|1|출|출석|참|참석|주|당|true)$/i;
  const toD = (v) => {
    if (typeof v === "number" && v > 3e4 && v < 7e4) {
      const d = new Date(Date.UTC(1899, 11, 30) + v * 864e5);
      return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
    }
    return typeof v === "string" ? attDate(v) : null;
  };
  const pick = sheets.filter((s) => /출결|출석/.test(s.name) && !/용어|설정|test/i.test(s.name));
  for (const sh of pick.length ? pick : sheets.filter((s) => !/test/i.test(s.name))) {
    const R2 = sh.rows;
    let hi = -1, dcols = [];
    for (let i = 0; i < Math.min(R2.length, 15); i++) {
      const ds = (R2[i] || []).map((v, j) => [j, toD(v)]).filter((x) => x[1]);
      if (ds.length >= 3) {
        hi = i;
        dcols = ds;
        break;
      }
    }
    if (hi < 0) continue;
    const first = dcols[0][0];
    let nc = 0, best = -1;
    for (let j = 0; j < first; j++) {
      const cnt = R2.slice(hi + 1).filter((r) => typeof r?.[j] === "string" && r[j].trim()).length;
      if (cnt > best) {
        best = cnt;
        nc = j;
      }
    }
    const yr = {};
    dcols.forEach(([, d]) => yr[d.slice(0, 4)] = (yr[d.slice(0, 4)] || 0) + 1);
    const Y = Object.entries(yr).sort((a, b) => b[1] - a[1])[0][0];
    const got = {};
    R2.slice(hi + 1).forEach((r) => {
      const raw = r?.[nc];
      if (typeof raw !== "string") return;
      if (/총인원|표기법|^\s*[(\-]/.test(raw)) return;
      const nm = raw.replace(/\(M\)|\(m\)|\d+|\?/g, "").trim();
      if (!nm) return;
      dcols.forEach(([j, d]) => {
        const v = r[j];
        if (typeof v === "number" && v > 0 || typeof v === "string" && yes.test(v.trim())) (got[d] ?? (got[d] = /* @__PURE__ */ new Set())).add(nm);
      });
    });
    let used = 0;
    Object.entries(got).forEach(([d, set2]) => {
      const dd = d.slice(0, 4) === Y ? d : Y + d.slice(4);
      used++;
      set2.forEach((nm) => {
        var _a, _b;
        const id = attFind(nm);
        if (id) {
          if (!((_a = res.dates)[dd] ?? (_a[dd] = [])).includes(id)) res.dates[dd].push(id);
        } else {
          res.unknown.add(nm);
          if (!((_b = res.named)[dd] ?? (_b[dd] = [])).includes(nm)) res.named[dd].push(nm);
        }
      });
    });
    if (used) res.sheets.push(`${sh.name} ${used}경기`);
  }
  return res;
}
function attImpSheet() {
  const st = S.attImp || {};
  const r = st.res;
  const up = attUp();
  const nd = (/* @__PURE__ */ new Set([...Object.keys(up.dates || {}), ...Object.keys(up.named || {})])).size, nb = Object.keys(up.base || {}).length;
  return `<h4>⬆ 지난 출석 기록 올리기${ib(`엑셀·구글시트에서 복사해서 붙여넣으면 됨. 아래 세 가지 형식을 자동으로 알아봄.`)}</h4>
  <div class="panel pad att-fmt"><b>① 출석표</b> 첫 줄에 날짜, 각 줄에 이름과 O/X (1, ✓, 출석도 됨)<pre>이름	9.1	9.14	9.28
김일	O		O
이이	O	O	O</pre>
    <b>② 날짜별 명단</b> 줄마다 날짜와 그날 온 사람<pre>2026.09.01 김일 이이 박삼
2026.09.14 이이 정오</pre>
    <b>③ 횟수 요약</b> 이름과 출석 횟수 (날짜 없이 합계만 있을 때)<pre>김일 12
이이 15</pre></div>
  <div class="panel pad att-file"><b>📄 엑셀 파일로 올리기</b>${ib(`출석부 엑셀(.xlsx)을 고르면 '출결' 시트들을 읽어서 날짜별로 넣음. 이름 뒤 생년월일·(M) 표시는 자동으로 빼고 맞춤.`)}<input type="file" id="att-file" accept=".xlsx"></div>
  <label class="field"><span>또는 붙여넣기</span><textarea id="att-txt" class="inp" rows="8" placeholder="여기에 붙여넣기">${esc(st.text || "")}</textarea></label>
  <label class="field"><span>③ 요약일 때 전체 경기 수 (출석률 계산용)</span><input id="att-tot" class="inp" type="number" min="0" value="${esc(st.total || "")}" placeholder="예: 20"></label>
  <div class="row"><button class="btn" data-act="attparse">확인하기</button></div>
  ${r ? `<div class="panel pad att-prev"><b>${{ xlsx: `엑셀 파일(${esc(st.fname || "")})을`, table: "① 출석표로", dates: "② 날짜별 명단으로", summary: "③ 횟수 요약으로" }[r.kind] || "알 수 없는 형식. 예시를 확인하기"}${r.kind ? " 읽음" : ""}</b>${r.kind === "xlsx" ? `<p class="muted" style="margin:4px 0 0">${r.sheets.map(esc).join(" · ") || "출결 시트를 찾지 못함"}</p>` : ""}
    <p>${r.kind === "summary" ? `${Object.keys(r.base).length}명의 출석 횟수 · 전체 경기 ${r.baseTotal || "(입력 안 함)"}회` : `${(/* @__PURE__ */ new Set([...Object.keys(r.dates), ...Object.keys(r.named || {})])).size}경기 · 출석 ${Object.values(r.dates).reduce((a, b) => a + b.length, 0) + Object.values(r.named || {}).reduce((a, b) => a + b.length, 0)}건 (${Object.keys(r.dates).sort()[0] || "-"} ~ ${Object.keys(r.dates).sort().slice(-1)[0] || "-"})`}</p>
    ${r.unknown.size && r.kind === "xlsx" ? `<p class="warn">ℹ️ 지금 회원 명단에 없는 이름 ${r.unknown.size}명도 이름으로 저장해 둠. 나중에 같은 이름으로 회원을 추가하면 자동으로 출석이 이어짐: ${[...r.unknown].slice(0, 20).map(esc).join(", ")}${r.unknown.size > 20 ? " …" : ""}</p>` : ""}${r.unknown.size && r.kind !== "xlsx" ? `<p class="warn">⚠️ 회원 명단에 없는 이름 ${r.unknown.size}개는 빼고 저장함: ${[...r.unknown].slice(0, 12).map(esc).join(", ")}${r.unknown.size > 12 ? " …" : ""}</p>` : ""}
    <button class="btn primary block" data-act="attsave" ${(r.kind === "summary" ? Object.keys(r.base).length : Object.keys(r.dates).length + Object.keys(r.named || {}).length) ? "" : "disabled"}>저장하기</button></div>` : ""}
  ${nd || nb ? `<div class="panel pad" style="margin-top:10px"><b>지금 올라가 있는 기록</b><p class="muted" style="margin:4px 0 8px">${nd ? `날짜별 ${nd}경기` : ""}${nd && nb ? " · " : ""}${nb ? `횟수 요약 ${nb}명 (전체 ${up.baseTotal || 0}경기)` : ""}</p><button class="btn sm danger" data-act="attclear">올린 기록 모두 지우기</button></div>` : ""}
  ${ibm(`같은 날짜를 다시 올리면 새 내용으로 바뀜. 앱에서 진행한 경기와 날짜가 겹치면 앱 기록이 우선. 횟수 요약은 '전체' 기간에만 더해짐.`)}`;
}
function attPersonSheet(id) {
  const { rows, total } = attRows("all");
  const r = rows.find((x) => x.id === id) || { n: 0, rate: 0, dates: [], base: 0 };
  const md2 = (d) => {
    const [y, mm, dd] = d.split("-");
    return `${y.slice(2)}.${+mm}.${+dd}`;
  };
  return `<h4>${esc(pname(id))} 출석 현황</h4><div class="att-me"><div class="am-top"><span>전체 출석</span><b>${r.n}<small>/${total}경기</small></b><em>${Math.round(r.rate * 100)}%</em></div><div class="att-bar big"><i style="width:${Math.round(r.rate * 100)}%"></i></div>
    <div class="am-sub">${r.last ? `최근 출석 ${fmtDate(r.last)}` : "날짜가 있는 출석 기록이 없음"}${r.streak > 1 ? ` · 🔥 ${r.streak}경기 연속` : ""}${r.base ? ` · 이전 기록 ${r.base}회 포함` : ""}</div></div>
    ${r.dates.length ? `<b class="dk">참석한 경기 ${r.dates.length}회</b><div class="att-dates list">${r.dates.slice().reverse().map((d) => `<span>${md2(d)}</span>`).join("")}</div>` : ""}`;
}
function capMap() {
  const t2 = today(), M2 = {};
  Object.keys(S.sessions).sort().reverse().forEach((id) => {
    const s = S.sessions[id];
    if (!s || s.practice || id > t2 || !(s.stage === "match" || s.imported)) return;
    KEYS.forEach((k) => {
      const p = captainOf(s, k);
      if (p) (M2[p] ?? (M2[p] = [])).push({ sid: id, k });
    });
  });
  return M2;
}
const ymd = (d) => {
  const [y, m, dd] = d.split("-");
  return `${y.slice(2)}.${+m}.${+dd}`;
};
const capTxt = (L) => L?.length ? `${CAPC} ${rxMd(L[0].sid)} · ${L.length}회` : "주장 없음";
function capLine(id, CM) {
  return id ? `<button class="capl${CM[id] ? "" : " no"}" data-act="caph" data-id="${id}" aria-label="${esc(pname(id))} 주장 이력 보기">${capTxt(CM[id])}</button>` : "";
}
function capStat(s) {
  const CM = capMap();
  const L = byName([...selSet(s)].filter((id) => S.players[id])).sort((a, b) => (CM[a]?.[0].sid || "").localeCompare(CM[b]?.[0].sid || ""));
  const no = L.filter((id) => !CM[id]).length;
  return { L, CM, no };
}
function capStatBox(s) {
  const { L, CM, no } = capStat(s);
  if (!L.length) return '<p class="hp-empty">아직 신청자가 없음</p>';
  return `<div class="cst"><div class="cst-h"><b>신청자 주장 현황</b><small>${L.length}명 중 ${no}명은 주장 없음 · 맡은 지 오래된 순</small></div><div class="cst-g">${L.map((id) => {
    const k = TK(s).find((t2) => s.captains?.[t2] === id);
    return `<button class="cst-i${k ? " on" : ""}" data-act="caph" data-id="${id}" aria-label="${esc(pname(id))} 주장 이력 보기"><b>${esc(pname(id))}${k ? `<i>${k}팀 주장</i>` : ""}</b><small class="${CM[id] ? "" : "no"}">${capTxt(CM[id])}</small></button>`;
  }).join("")}</div></div>`;
}
function capSheet(id) {
  const L = capMap()[id] || [];
  const last = L[0]?.sid;
  const past = Object.keys(S.sessions).filter((d) => {
    const s = S.sessions[d];
    return d <= today() && !s.practice && (s.stage === "match" || s.imported) && attPids(s).includes(id);
  });
  const since = last ? past.filter((d) => d > last).length : 0;
  return `<h4>${esc(pname(id))} 주장 이력</h4><div class="att-me"><div class="am-top"><span>주장</span><b>${L.length}<small>회 / 9월 22일 이후 참가 ${past.length}경기</small></b></div>
    <div class="am-sub">${last ? `최근 주장 ${fmtDate(last)} · ${since ? `그 뒤 ${since}경기 참가` : "그 뒤 참가한 경기 없음"}` : "아직 주장을 맡은 기록이 없음"}</div></div>
    ${L.length ? `<ul class="caph">${L.map(({ sid, k }) => {
    const s = S.sessions[sid];
    const r = isComplete(sid) ? standings(sid).find((x) => x.k === k)?.rank : 0;
    return `<li><span class="caph-d"><b>${ymd(sid)}</b><small>${s.no ? s.no + "회 · " : ""}${esc((venueTxt(s) || "").replaceAll("용산 아이파크몰 ", ""))}</small></span>${tag(team(s, k))}<em>${r ? r === 1 ? "🏆 1위" : r + "위" : "-"}</em></li>`;
  }).join("")}</ul>` : ""}
    ${ibm("앱에서 팀을 확정한 경기만 셈 (2026년 9월 22일부터). 그 전 경기는 누가 주장이었는지 기록이 없음.")}`;
}
const WIN_MIN = 3;
const APP_START = "2026-09-22";
const curSeason = () => today().slice(0, 4);
const seasonOf = (v) => /^\d{4}$/.test(v || "") ? v : curSeason();
function seasonSel(cur2, years, key) {
  const Y = [.../* @__PURE__ */ new Set([...years, curSeason()])].sort().reverse();
  return `<label class="season-sel"><span class="sr">시즌</span><select class="inp" data-in="season" data-k="${key}" aria-label="시즌 선택">${Y.map((y) => `<option value="${y}" ${y === cur2 ? "selected" : ""}>${y} 시즌</option>`).join("")}</select></label>`;
}
const rankYears = () => [...new Set(Object.keys(S.sessions).filter((id) => id >= APP_START && id <= today()).map((id) => id.slice(0, 4)))];
function recSids(period) {
  const t2 = today();
  const y = period === "all" ? "" : seasonOf(period);
  return Object.keys(S.sessions).filter((id) => (!y || id.startsWith(y)) && id <= t2 && id >= APP_START && isComplete(id)).sort();
}
const isGuest = (id) => mstatus(S.players[id]) === "guest";
function teamGames(sid, k) {
  return sessMatches(sid).filter((x) => x.status === "done" && (x.home === k || x.away === k)).length;
}
function rateRows(period) {
  const ids = recSids(period);
  const m = {};
  ids.forEach((sid) => {
    const s = S.sessions[sid];
    const st = standings(sid);
    KEYS.forEach((k) => {
      const rk2 = (st.find((r) => r.k === k) || {}).rank;
      teamPlayers(s, k).forEach((pid) => {
        if (!S.players[pid] || isGuest(pid)) return;
        const r = m[pid] ?? (m[pid] = { id: pid, n: 0, w: 0, days: [] });
        r.n++;
        if (rk2 === 1) r.w++;
        r.days.push({ sid, rk: rk2 || 0, tn: team(s, k).name });
      });
    });
  });
  const rows = Object.values(m).map((r) => ({ ...r, rate: r.n ? r.w / r.n : 0, ok: r.n >= WIN_MIN }));
  rows.sort((x, y) => y.ok - x.ok || y.rate - x.rate || y.w - x.w || y.n - x.n || pname(x.id).localeCompare(pname(y.id), "ko"));
  let rk = 0, pv = null;
  rows.forEach((r, i) => {
    if (!r.ok) {
      r.rank = 0;
      return;
    }
    const key = r.rate + "/" + r.w;
    if (key !== pv) {
      rk = i + 1;
      pv = key;
    }
    r.rank = rk;
  });
  return { ids, rows };
}
function dayPts(rk, nt) {
  return rk === 1 ? 3 : rk === 2 && nt >= 3 ? 1 : 0;
}
function winRows(period) {
  const ids = recSids(period);
  const m = {};
  ids.forEach((sid) => {
    const s = S.sessions[sid];
    const st = standings(sid);
    const ks = KEYS.filter((k) => teamPlayers(s, k).length);
    const nt = ks.length;
    ks.forEach((k) => {
      const rk2 = (st.find((r) => r.k === k) || {}).rank || 0;
      const pt = dayPts(rk2, nt);
      const gn = teamGames(sid, k);
      teamPlayers(s, k).forEach((pid) => {
        if (!S.players[pid] || isGuest(pid)) return;
        const r = m[pid] ?? (m[pid] = { id: pid, n: 0, gn: 0, pts: 0, r1: 0, r2: 0, c3: 0, c1: 0, c0: 0, days: [] });
        r.n++;
        r.gn += gn;
        r.pts += pt;
        if (rk2 === 1) r.r1++;
        else if (rk2 === 2) r.r2++;
        if (pt === 3) r.c3++;
        else if (pt === 1) r.c1++;
        else r.c0++;
        r.days.push({ sid, rk: rk2, pt, nt, tn: team(s, k).name });
      });
    });
  });
  const rows = Object.values(m).map((r) => ({ ...r, avg: r.n ? r.pts / r.n : 0 }));
  rows.sort((x, y) => y.pts - x.pts || y.r1 - x.r1 || y.avg - x.avg || pname(x.id).localeCompare(pname(y.id), "ko"));
  let rk = 0, pv = null;
  rows.forEach((r, i) => {
    const key = r.pts + "/" + r.r1 + "/" + r.avg;
    if (key !== pv) {
      rk = i + 1;
      pv = key;
    }
    r.rank = rk;
  });
  return { ids, rows };
}
const winBy = () => S.winBy === "avg" ? "avg" : "pts";
function avgRows(period) {
  const { ids, rows: R2 } = winRows(period);
  const rows = R2.map((r) => ({ ...r, ok: r.n >= WIN_MIN }));
  rows.sort((x, y) => y.ok - x.ok || y.avg - x.avg || y.pts - x.pts || y.r1 - x.r1 || pname(x.id).localeCompare(pname(y.id), "ko"));
  let rk = 0, pv = null;
  rows.forEach((r, i) => {
    if (!r.ok) {
      r.rank = 0;
      return;
    }
    const key = r.avg + "/" + r.pts + "/" + r.r1;
    if (key !== pv) {
      rk = i + 1;
      pv = key;
    }
    r.rank = rk;
  });
  return { ids, rows };
}
function goalRows(period) {
  const sids = recSids(period);
  const m = {};
  const g = (id) => m[id] ?? (m[id] = { id, g: 0, a: 0, n: 0, days: {} });
  sids.forEach((sid) => {
    const s = S.sessions[sid];
    KEYS.forEach((k) => teamPlayers(s, k).forEach((pid) => {
      if (S.players[pid] && !isGuest(pid)) g(pid).n++;
    }));
    sessEvents(s).forEach((e) => {
      if (e.og) return;
      if (e.scorer && S.players[e.scorer] && !isGuest(e.scorer)) {
        const r = g(e.scorer);
        r.g++;
        r.days[sid] = (r.days[sid] || 0) + 1;
      }
      if (e.assist && S.players[e.assist]) g(e.assist).a++;
    });
  });
  const rows = Object.values(m).filter((r) => r.g).map((r) => ({ ...r, gpd: r.n ? r.g / r.n : 0 }));
  rows.sort((x, y) => y.g - x.g || y.gpd - x.gpd || pname(x.id).localeCompare(pname(y.id), "ko"));
  let rk = 0, pv = null;
  rows.forEach((r, i) => {
    const key = r.g + "/" + r.gpd;
    if (key !== pv) {
      rk = i + 1;
      pv = key;
    }
    r.rank = rk;
  });
  return { sids, rows };
}
function subnav(items, cur2, act) {
  return `<nav class="subnav" role="tablist">${items.map(([k, n]) => `<button role="tab" data-act="${act}" data-k="${k}" aria-selected="${cur2 === k}">${n}</button>`).join("")}</nav>`;
}
function viewResults() {
  const rv = ["att", "win", "goal"].includes(S.resv) ? S.resv : "res";
  const tg = subnav([["res", "경기 결과"], ["att", "출석 현황"], ["win", rankMode() === "rate" ? "개인 승률" : "개인 승점"], ["goal", "득점 순위"]], rv, "resv");
  const lk = S.admin && sheetView() ? `<div class="reslink">${sheetLink("linkbtn")}</div>` : "";
  if (rv === "att") return tg + lk + viewAttendance();
  if (rv === "win") return tg + viewWinRate();
  if (rv === "goal") return tg + viewGoalRank();
  return tg + lk + viewResults0();
}
function viewApplicants() {
  const s = cur();
  const me = myPid();
  const base = isBase(s);
  const c = classify(s);
  const frozen = s.stage !== "apply";
  let rows = [...c.sel, ...c.wait];
  if (frozen) {
    const find = (pid) => c.rows.find((r) => r.pid === pid) || { pid, n: "-", tier: 2 };
    rows = [...(s.applicants || []).map((pid) => ({ ...find(pid), sel: true })), ...(s.waitlist || []).map((pid, i) => ({ ...find(pid), sel: false, wn: i + 1 }))];
  }
  const byTime = S.apord === "time";
  if (byTime) rows = rows.slice().sort((a, b) => (a.auto ? 0 : 1) - (b.auto ? 0 : 1) || (typeof a.n === "number" ? a.n : 1e9) - (typeof b.n === "number" ? b.n : 1e9));
  const inList = new Set(rows.map((r) => r.pid).filter(Boolean));
  const late = Object.entries(s.late || {}).filter(([, v]) => v);
  const lateSet2 = new Set(late.map(([p0]) => p0));
  const canc = Object.entries(s.cancels || {}).filter(([p0, v]) => v && !inList.has(p0) && !lateSet2.has(p0));
  const off = [...late.map(([p0, t2]) => ({ pid: p0, t: t2, k: "late" })), ...S.admin ? canc.map(([p0, t2]) => ({ pid: p0, t: t2, k: "cancel" })) : []].filter((x) => S.players[x.pid]).sort((a, b) => a.t - b.t);
  const mine = rows.find((r) => r.pid && r.pid === me) || !frozen && myApp(s) && rows.find((r) => r.k === myApp(s).k);
  const myLine = mine ? `<div class="mypos ${mine.sel ? "in" : "wt"}">${mine.sel ? `✓ 나는 <b>선발</b>${base ? ` · ${TIER[mine.tier]}` : ""}${typeof mine.n === "number" ? ` · ${mine.n}번째 신청` : mine.auto ? " · 자동 신청" : ""}` : `⏳ 나는 <b>대기 ${mine.wn}번</b>${base ? ` · ${TIER[mine.tier]}` : ""}`}</div>` : "";
  const tr = (r) => `<tr class="${r.sel ? "srow" : "wrow"} ${mine && r === mine ? "me" : ""}"><td class="num">${r.auto ? "자동" : r.n}</td><td class="nm"><b>${r.pid ? esc(pname(r.pid)) : '<i class="muted">이름 입력 대기</i>'}</b>${mine && r === mine ? '<i class="metag">나</i>' : ""}${!base && r.tier >= 3 ? `<button class="metag late" data-act="tierwhy" data-k="${esc(r.k)}" title="사유 보기">후순위</button>` : ""}</td><td class="num muted">${r.at ? fmtTSh(r.at) : "-"}</td>${base ? `<td><button class="tb ${tierCls(r.tier)} tbw" data-act="tierwhy" data-k="${esc(r.k)}" title="순위 사유 보기">${TIER[r.tier]}</button></td>` : ""}<td>${r.sel ? '<b class="ok">선발</b>' : `<b class="tw">대기 ${r.wn}</b>`}</td></tr>`;
  const cols = base ? 5 : 4;
  return '<div class="apwrap">' + backbar("홈으로") + myLine + `<h2>신청 현황<small>신청 ${rows.length}${s.capacity ? " / " + s.capacity : ""}명 · 선발 ${rows.filter((r) => r.sel).length} · 대기 ${rows.filter((r) => !r.sel).length}</small></h2>
  <div class="vtog" role="group" aria-label="정렬"><button class="btn sm${byTime ? "" : " primary"}" data-act="apord" data-v="rank">순위순</button><button class="btn sm${byTime ? " primary" : ""}" data-act="apord" data-v="time">신청순</button><small>${byTime ? "신청이 들어온 순서대로 보임." : "선발 → 대기 순서로 보임."}</small></div><div class="panel sheetwrap"><table class="grid aptbl"><colgroup><col class="c-n"><col class="c-nm"><col class="c-t">${base ? '<col class="c-r">' : ""}<col class="c-s"></colgroup><thead><tr><th>신청순</th><th>이름</th><th>신청 시각</th>${base ? "<th>순위</th>" : ""}<th>상태</th></tr></thead><tbody>
  ${rows.length ? byTime ? rows.map(tr).join("") : (() => {
    const sel = rows.filter((r) => r.sel), wt = rows.filter((r) => !r.sel);
    return `<tr class="aphd in"><td colspan="${cols}">✅ 선발 ${sel.length}명</td></tr>${sel.map(tr).join("")}${wt.length ? `<tr class="apcut"><td colspan="${cols}"><span>✂ 여기까지 선발 · 아래는 대기</span></td></tr><tr class="aphd wt"><td colspan="${cols}">⏳ 대기 ${wt.length}명 <small>선발자가 취소하면 순서대로 올라감</small></td></tr>${wt.map(tr).join("")}` : ""}`;
  })() : `<tr><td colspan="${cols}" class="empty">아직 신청자가 없음.</td></tr>`}
  ${off.length ? `<tr class="offhd"><td colspan="${cols}">취소 ${off.length}명</td></tr>${off.map((x) => `<tr class="offrow"><td class="num">-</td><td class="nm">${esc(pname(x.pid))}${x.pid === me ? '<i class="metag">나</i>' : ""}</td><td class="num muted">${fmtTSh(x.t)}</td>${base ? "<td></td>" : ""}<td>${x.k === "late" ? '<b class="t3">마감 후 취소</b>' : s.cancelW?.[x.pid] ? '<b class="muted">대기 취소</b>' : '<b class="muted">취소</b>'}</td></tr>`).join("")}` : ""}
  </tbody></table></div>
  ${ibm(`${base ? "순위: 0순위 구장 예약자(직접 신청한 경우) → 1순위 직전 용산 경기 미참여 → 2순위 그 외 선착순 → 3순위 직전 경기(구장 상관없이) 마감 후 취소자 → 4순위 게스트. 1순위는 다른 구장 경기를 따지지 않음. 같은 순위 안에서는 신청 순서대로 선발됨. " : "이 구장은 신청한 순서대로 선발하되, 직전 경기(구장 상관없이)에서 마감 후 취소한 사람은 뒤로, 게스트는 맨 뒤로 밀림. "}신청 시각은 서버에 도착한 시각. 취소한 시각은 이 버전부터 기록됨.`)}</div>`;
}
function rxMd(id) {
  const [, mm, dd] = id.split("-");
  return `${+mm}.${+dd}`;
}
function rxHd(title, sub, sel) {
  return `<div class="rx-hd"><div><b>${title}</b><small>${sub}</small></div>${sel || ""}</div>`;
}
function rxRank(n) {
  return `<span class="rx-rk ${n >= 1 && n <= 3 ? "top t" + n : ""} bc tn">${n || "-"}</span>`;
}
function rxBar(p) {
  return `<span class="rx-bar" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></span>`;
}
function rxMe(label, big, unit, right, pct, sub, chips, hist) {
  return `<section class="gl rx-me"><div class="rx-me-t"><span>${label}</span><em class="bc tn">${right}</em></div><div class="rx-me-n"><b class="bc tn">${big}</b><small>${unit}</small></div>${rxBar(pct)}${sub ? `<p>${sub}</p>` : ""}${""}${hist || ""}</section>`;
}
function rxHist(list, title) {
  if (!list.length) return "";
  return `<div class="rx-me-h"><div class="rx-me-ht"><span>${title || "경기별 기록"}</span><small>${list.length}경기</small></div><div class="rx-me-hl ${list.every((x) => !x[1]) ? "dt" : ""}">${list.map(([d, v, hi]) => `<span class="${hi ? "hi" : ""}"><i class="tn">${rxMd(d)}</i>${v ? `<b>${v}</b>` : ""}</span>`).join("")}</div></div>`;
}
function rxPod(rows, val, unit, hide) {
  const t2 = rows.filter((r) => r.rank >= 1 && r.rank <= 3).slice(0, 3);
  if (!hide && t2.length < 3) return "";
  const me = myPid();
  const c = (r, cls, rk) => hide ? `<div class="np-pc ${cls} np-q"><span class="np-card ${cls}"><b>?</b><small>${unit}</small></span><b>?</b><em class="bc tn">${rk}위</em></div>` : `<div class="np-pc ${cls} ${r.id === me ? "me" : ""}"><span class="np-card ${cls}"><b>${val(r)}</b><small>${unit}</small></span><b>${esc(pname(r.id))}</b><em class="bc tn">${r.rank}위</em></div>`;
  const sc = (i) => "s" + (hide ? i + 1 : t2[i].rank);
  return `<section class="np-pod" aria-label="1~3위">${c(t2[1], sc(1), 2)}${c(t2[0], sc(0), 1)}${c(t2[2], sc(2), 3)}</section>`;
}
function rxChips(list) {
  return list.length ? `<div class="rx-chips">${list.join("")}</div>` : "";
}
function rxRow(o) {
  return `<button class="rx-row ${o.me ? "me" : ""} ${o.cls || ""}" ${o.act ? `data-act="${o.act}" data-id="${o.id}" aria-expanded="${!!o.open}"` : ""}>${rxRank(o.rank)}<span class="rx-nm"><b>${o.name}</b>${o.me ? '<i class="rx-metag">나</i>' : ""}${o.tag || ""}${o.sub ? `<small>${o.sub}</small>` : ""}</span><span class="rx-val"><b class="bc tn">${o.val}</b>${o.unit ? `<small>${o.unit}</small>` : ""}</span></button>${o.open && o.more ? `<div class="rx-more">${o.more}</div>` : ""}`;
}
function viewResults0() {
  const ids = pastSids();
  if (!ids.length) return `<section class="gl rx-empty">아직 끝난 경기가 없음.</section>`;
  if (!S.detail || !ids.includes(S.detail)) S.detail = ids[0];
  const i = ids.indexOf(S.detail);
  const s = S.sessions[S.detail];
  S.sid = S.detail;
  loadOld(S.detail);
  const older = ids[i + 1], newer = ids[i - 1];
  return `<div class="rdswipe rx ${S.rdAnim || ""}"><section class="gl rx-dnav"><button data-act="rdgo" data-id="${older || ""}" ${older ? "" : "disabled"} aria-label="이전 경기">‹</button><div><b><span class="bc tn">${rxMd(S.detail)}</span> ${dow(S.detail)}${s.no ? ` · ${s.no}회` : ""}</b><small>${esc(venueTxt(s) || "")}</small></div><button data-act="rdgo" data-id="${newer || ""}" ${newer ? "" : "disabled"} aria-label="이후 경기">›</button></section>${vResultDetail(s)}</div>`;
}
function vResultDetail(s) {
  const sid = s.date;
  const ms = sessMatches(sid);
  const done = ms.filter((m) => m.status === "done").length;
  const rows = standings(sid);
  const me = myPid();
  const myK = pTeamK(s, me);
  const fin = done === ms.length && ms.length;
  const rk = scorerRank(s);
  const top = rk[0];
  const tops = top && top.g > 0 ? rk.filter((r) => r.g === top.g) : [];
  let h = "";
  h += `<div class="rx-sec">팀 순위${fin ? " · 최종" : ""}</div><section class="rx-rankh n${rows.length}">${rows.map((r) => {
    const t2 = team(s, r.k);
    const gd = r.gf - r.ga;
    return `<div class="rx-champ rx-rh ${r.k === myK ? "me" : ""}" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><img src="${EMBLEM_SRC}" alt=""><span class="rx-pill">${r.p ? r.rank + "위" : "-"}</span><b class="bc rx-rh-nm">${esc(t2.name)}</b><span class="rx-rh-pt"><b class="bc tn">${r.pts}</b><small>점</small></span><small class="rx-rh-sub">${r.w}승 ${r.d}무 ${r.l}패 · 득실 ${gd > 0 ? "+" : ""}${gd}</small></div>`;
  }).join("")}</section>`;
  h += `<div class="rx-pops"><button class="gl rx-pop" data-act="rxpop" data-id="${sid}" data-v="score"><i aria-hidden="true">${EG_RI.ball}</i><span><b>개인 득점</b><small>${rk.length ? `${rk.length}명${rk.ogN ? ` · 자책 ${rk.ogN}` : ""}${tops.length ? ` · 최다 ${esc(pname(tops[0].id))}${tops.length > 1 ? ` 외 ${tops.length - 1}명` : ""} ${top.g}골` : ""}` : "기록 없음"}</small></span><em aria-hidden="true">›</em></button><button class="gl rx-pop" data-act="rxpop" data-id="${sid}" data-v="teams"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.2c2.7.2 4.5 2.6 4.5 5.8"/></svg></i><span><b>팀 구성</b><small>${nT(s)}팀 · ${TK(s).reduce((n, k) => n + teamPlayers(s, k).length, 0)}명</small></span><em aria-hidden="true">›</em></button></div>`;
  const yt = ytFor(s);
  ytAuto();
  const gmin = (e) => e.sec != null ? `${Math.floor(e.sec / 60) + 1}'` : "";
  const gCard = (m) => {
    const H = team(s, m.home), A = team(s, m.away);
    const [a, b] = score(m);
    const pend = m.status === "pending", live = m.status === "live";
    const v = yt?.v[m.id];
    const evs = Object.values(S.events).filter((e) => e.match === m.id).sort((x, y) => (x.sec ?? 0) - (y.sec ?? 0));
    const scl = (k) => evs.filter((e) => e.team === k).map((e) => `<span class="${e.og ? "og" : ""}"><i class="gc-ball" aria-hidden="true">${EG_RI.ball}</i>${e.scorer ? esc(pname(e.scorer)) : "미지정"}${e.og ? " (자책)" : ""}${gmin(e) ? ` <em>${gmin(e)}</em>` : ""}</span>`).join("");
    const emb = (T) => `<i class="gc-emb" style="--tc:${T.color};--ti:${inkOn(T.color)}" aria-hidden="true"></i>`;
    const hs = scl(m.home), as = scl(m.away);
    return `<div class="gc"><div class="gc-hd"><b>${m.n}경기</b>${v ? ytBtn(v, "", false, "row") : ""}</div>
      <div class="gc-sb"><div class="gc-t h"><b>${esc(H.name)}</b>${emb(H)}</div><b class="gc-s bc tn ${!pend && a > b ? "w" : ""}">${pend ? "-" : a}</b><span class="gc-st ${live ? "live" : ""}">${pend ? "경기 전" : live ? "LIVE" : "경기종료"}</span><b class="gc-s bc tn ${!pend && b > a ? "w" : ""}">${pend ? "-" : b}</b><div class="gc-t a">${emb(A)}<b>${esc(A.name)}</b></div></div>
      <div class="gc-sc"><div class="h">${hs}</div><div class="a">${as}</div></div></div>`;
  };
  const all = [...ms].sort((x, y) => x.n - y.n);
  if (S.rxGd !== sid) {
    S.rxGd = sid;
    S.rxG = (all.find((m) => m.status === "live") || all[0] || {}).n;
  }
  const cur2 = all.find((m) => m.n === S.rxG) || all[0];
  const btn = (m) => {
    const [a, b] = score(m);
    const H = team(s, m.home), A = team(s, m.away);
    const w2 = m.status === "done" ? a > b ? H.color : a < b ? A.color : "" : "";
    return `<button class="rx-gb ${m === cur2 ? "on" : ""} st-${m.status}" data-act="rxg" data-v="${m.n}" aria-pressed="${m === cur2}" aria-label="${m.n}경기 ${esc(H.name)} ${m.status === "pending" ? "대" : a + "대" + b} ${esc(A.name)}" style="--wc:${w2 || "transparent"}"><b class="bc tn">${m.n}</b><small class="bc tn">${m.status === "pending" ? "-" : m.status === "live" ? "LIVE" : a + ":" + b}</small></button>`;
  };
  const h0 = h;
  h = "";
  h += `<div class="rx-sec">경기별 결과${yt ? ytBtn(yt.pl, "전체 영상", true, "h2") : ""}</div>${all.length ? `<div class="rx-gbs" style="--n:${Math.min(all.length, 9)}">${all.map(btn).join("")}</div><section class="gl rx-list rx-games rx-one">${gCard(cur2)}</section>` : '<section class="gl rx-empty">경기 기록이 없음.</section>'}`;
  const gS = h;
  h = "";
  return `<div class="rx-v1">${h0}${gS}</div>`;
}
function rxPopSheet(sh) {
  const s = S.sessions[sh.sid];
  if (!s) return "";
  const me = myPid();
  const rows = standings(s.date);
  if (sh.v === "score") {
    const rk = scorerRank(s);
    return `<h4>개인 득점 · ${fmtDate(s.date)}${rk.ogN ? ` <small class="muted">자책 ${rk.ogN}</small>` : ""}</h4>${rk.length ? `<section class="gl rx-list rx-pop-l">${rk.map((r) => rxRow({ rank: r.rank, name: esc(pname(r.id)), me: r.id === me, tag: r.tname ? `<i class="rx-dot" style="--tc:${r.color};--ti:${inkOn(r.color)}" title="${esc(r.tname)}"></i>` : "", val: r.g, unit: "골" })).join("")}</section>` : '<section class="gl rx-empty">이름으로 기록된 골이 없음.</section>'}`;
  }
  return `<h4>팀 구성 · ${fmtDate(s.date)}</h4><div class="rx-teams rx-pop-t n${nT(s)}">${TK(s).map((k) => {
    const t2 = team(s, k);
    const ps = teamPlayers(s, k);
    const rr2 = rows.find((r) => r.k === k);
    return `<section class="gl rx-tm" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><div class="rx-tm-hd"><b class="bc">${esc(t2.name)}</b><small>${rr2 && rr2.p ? rr2.rank + "위" : ""}</small></div><ul>${ps.map((id) => `<li class="${id === me ? "me" : ""}">${esc(pname(id))}${captainOf(s, k) === id ? "<em>C</em>" : ""}</li>`).join("")}</ul></section>`;
  }).join("")}</div>`;
}
function rxAllBtn(v, n, label) {
  return `<button class="gl rx-pop rx-allbtn" data-act="rxall" data-v="${v}"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg></i><span><b>${"전체 순위 보기"}</b><small>${n}명</small></span><em aria-hidden="true">›</em></button>`;
}
function rxAllList(v) {
  const me = myPid();
  if (v === "att") {
    const per2 = seasonOf(S.attPer);
    const { rows: rows2 } = attRows(per2, true);
    const pct = (r) => Math.round(r.rate * 100);
    return { t: `출석 현황 · ${per2} 시즌`, n: rows2.length, h: `<section class="gl rx-list">${rows2.map((r) => rxRow({ act: "attopen", id: r.id, rank: r.n ? r.rank : 0, name: esc(pname(r.id)), me: r.id === me, cls: r.n ? "" : "zero", tag: r.streak > 2 ? `<i class="rx-stk">${r.streak}연속</i>` : "", sub: rxBar(pct(r)), val: `${pct(r)}%`, unit: `${r.n}회`, open: S.attOpen === r.id, more: r.dates.length ? rxChips(r.dates.slice().reverse().map((id) => `<span>${rxMd(id)}</span>`)) : "<small>출석한 경기가 없음.</small>" })).join("")}</section>${ibm("팀에 들어가 경기를 뛴 날을 출석으로 셈. 이름을 누르면 출석한 날짜가 나옴.")}` };
  }
  if (v === "win") {
    const per2 = seasonOf(S.winPer);
    const av = winBy() === "avg";
    const { rows: rows2 } = av ? avgRows(per2) : winRows(per2);
    const row = (r) => rxRow({ act: "winopen", id: r.id, rank: r.rank, name: esc(pname(r.id)), me: r.id === me, cls: av && !r.ok ? "zero" : "", sub: av ? `${r.n}경기 · 총 ${r.pts}점` : `${r.n}경기 · 경기당 ${r.avg.toFixed(2)}점`, val: av ? r.avg.toFixed(2) : r.pts, unit: "점", open: S.winOpen === r.id, more: rxChips(r.days.slice().reverse().map((d) => `<span class="${d.rk === 1 ? "w1" : ""}">${rxMd(d.sid)} <b>${d.rk ? d.rk + "위" : "-"}</b> +${d.pt}</span>`)) });
    const A = av ? rows2.filter((r) => r.ok) : rows2, B = av ? rows2.filter((r) => !r.ok) : [];
    return { t: `${av ? "경기당 평균 승점" : "개인 승점"} · ${per2} 시즌`, n: rows2.length, h: `<section class="gl rx-list">${A.map(row).join("")}${B.length ? `<div class="rx-sep">${WIN_MIN}경기 미만 · 순위 제외 ${B.length}명</div>${B.map(row).join("")}` : ""}</section>${ibm(`경기일마다 내가 뛴 팀의 순위로 승점을 받음. 3팀 이상이면 1위 3점 · 2위 1점, 2팀이면 1위 3점. ${av ? `경기당 평균 = 총 승점 ÷ 뛴 경기 수. ${WIN_MIN}경기 이상 뛰면 순위에 들어감. 평균이 같으면 총 승점, 1위 횟수 순.` : "승점이 같으면 1위 횟수, 평균 순."} 이름을 누르면 날짜별 순위가 나옴.`)}` };
  }
  if (v === "rate") {
    const per2 = seasonOf(S.winPer);
    const { rows: rows2 } = rateRows(per2);
    const pct = (r) => Math.round(r.rate * 100);
    const row = (r) => rxRow({ act: "winopen", id: r.id, rank: r.ok ? r.rank : 0, name: esc(pname(r.id)), me: r.id === me, cls: r.ok ? "" : "zero", sub: `${r.w} / ${r.n}경기`, val: `${pct(r)}%`, open: S.winOpen === r.id, more: rxChips(r.days.slice().reverse().map((d) => `<span class="${d.rk === 1 ? "w1" : ""}">${rxMd(d.sid)} <b>${d.rk ? d.rk + "위" : "-"}</b></span>`)) });
    const A = rows2.filter((r) => r.ok), B = rows2.filter((r) => !r.ok);
    return { t: `개인 승률 · ${per2} 시즌`, n: rows2.length, h: `<section class="gl rx-list">${A.map(row).join("")}${B.length ? `<div class="rx-sep">${WIN_MIN}경기 미만 · 순위 제외 ${B.length}명</div>${B.map(row).join("")}` : ""}</section>` };
  }
  const per = seasonOf(S.goalPer);
  const { rows } = goalRows(per);
  return { t: `득점 순위 · ${per} 시즌`, n: rows.length, h: `<section class="gl rx-list">${rows.map((r) => {
    const ds = Object.entries(r.days).sort((a, b) => b[0].localeCompare(a[0]));
    return rxRow({ act: "goalopen", id: r.id, rank: r.rank, name: esc(pname(r.id)), me: r.id === me, sub: `${r.n}경기 · 경기당 ${r.gpd.toFixed(2)}`, val: r.g, unit: "골", open: S.goalOpen === r.id, more: rxChips(ds.map(([d, n]) => `<span class="w1">${rxMd(d)} <b>${n}골</b></span>`)) });
  }).join("")}</section>` };
}
function rxAllSheet(sh) {
  const L = rxAllList(sh.v);
  return `<h4>${L.t} <small class="muted">${L.n}명</small></h4><div class="rx-pop-l">${L.h}</div>`;
}
function viewAttendance() {
  const per = seasonOf(S.attPer);
  const { rows, total } = attRows(per, true);
  const me = myPid();
  const mine = rows.find((r) => r.id === me);
  const pct = (r) => Math.round(r.rate * 100);
  let h = `<div class="rx rx-v1">${rxHd("출석 현황", `${per} 시즌 · 끝난 경기 ${total}회`, seasonSel(per, attEntries("all").ids.map((id) => id.slice(0, 4)), "attPer"))}`;
  const admH = `<section class="gl rx-adm"><div class="e-pref"><span>회원에게 공개${ib(attPublic() ? "회원도 모든 사람의 출석 순위를 볼 수 있음." : "회원은 자기 출석 기록만 볼 수 있음.")}</span>${egToggle("attpub", attPublic(), "회원에게 출석 현황 공개")}</div><div class="rx-adm-b"><button class="btn sm" data-act="attimp">지난 출석 기록 올리기</button>${sheetLink()}</div>${sheetUrl() && S.sheetRec && !(S.sheetRec.attendance || []).length ? '<p class="notice warn">기록 시트에 아직 출석 기록이 없음. 설정 → 기록 시트에서 기록을 옮기거나 출석부 엑셀을 다시 올리기.</p>' : ""}</section>`;
  if (!total) return h + (S.admin ? admH : "") + `<section class="gl rx-empty">이 기간에 끝난 경기가 없음.</section></div>`;
  const priv = !S.admin && !attPublic();
  const m2 = mine || (priv && me ? { n: 0, rate: 0, dates: [], last: null, streak: 0 } : null);
  h += rxPod(rows.filter((r) => r.n), (r) => pct(r), "%", priv);
  if (m2 && !S.admin) h += rxMe("나의 출석", m2.n, `/ ${total}경기`, `${pct(m2)}%`, pct(m2), `${m2.last ? `최근 ${rxMd(m2.last)}` : "아직 출석 기록이 없음"}${m2.streak > 1 ? ` · ${m2.streak}경기 연속` : ""}`, "", rxHist(m2.dates.slice().reverse().map((id) => [id, ""]), "출석한 날"));
  if (priv) return h + `<section class="gl rx-empty">다른 회원의 출석 기록은 운영진만 볼 수 있음.</section></div>`;
  h += rxAllBtn("att", rows.length);
  if (S.admin) {
    const cnt = {};
    rows.forEach((r) => r.dates.forEach((d) => {
      cnt[d] = (cnt[d] || 0) + 1;
    }));
    const ds = Object.keys(cnt).sort().reverse();
    const mx = Math.max(1, ...ds.map((d) => cnt[d]));
    const avg = ds.length ? ds.reduce((a, d) => a + cnt[d], 0) / ds.length : 0;
    const act = rows.filter((r) => r.n).length;
    const ar = act ? Math.round(rows.filter((r) => r.n).reduce((a, r) => a + r.rate, 0) / act * 100) : 0;
    h += admH + `<section class="gl rx-sum"><div><small>끝난 경기</small><b class="bc tn">${total}<i>회</i></b></div><div><small>평균 출석</small><b class="bc tn">${avg.toFixed(1)}<i>명</i></b></div><div><small>참여 회원</small><b class="bc tn">${act}<i>명</i></b></div><div><small>평균 출석률</small><b class="bc tn">${ar}<i>%</i></b></div></section>`;
    if (ds.length) h += `<div class="rx-sec">경기별 출석 인원</div><section class="gl rx-list rx-attm">${ds.map((d) => `<div class="rx-row"><span class="rx-nm"><b class="tn">${rxMd(d)}</b>${rxBar(cnt[d] / mx * 100)}</span><span class="rx-val"><b class="bc tn">${cnt[d]}</b><small>명</small></span></div>`).join("")}</section>`;
  }
  return h + "</div>";
}
function viewWinRate() {
  if (rankMode() === "rate") return viewRateRank();
  const per = seasonOf(S.winPer);
  const { ids, rows } = winRows(per);
  const me = myPid();
  let h = `<div class="rx rx-v1">${rxHd("개인 승점", `${per} 시즌 · 경기 ${ids.length}회 · 1위 3점 · 2위 1점`, seasonSel(per, rankYears(), "winPer"))}`;
  if (!rows.length) return h + `<section class="gl rx-empty">이 기간에 끝난 경기가 없음.</section></div>`;
  const by = winBy(), av = by === "avg";
  const hist = (r) => rxHist(r.days.slice().reverse().map((d) => [d.sid, `${d.rk ? d.rk + "위" : "-"} <small>+${d.pt}</small>`, d.rk === 1]));
  h += `<div class="seg rx-by" role="tablist" aria-label="승점 보기 방식">${[["pts", "총 승점"], ["avg", "경기당 평균"]].map(([k, l]) => `<button role="tab" data-act="winby" data-k="${k}" aria-selected="${by === k}">${l}</button>`).join("")}</div>`;
  if (av) {
    const R2 = avgRows(per).rows, ok = R2.filter((r) => r.ok);
    const m = R2.find((r) => r.id === me);
    h += ok.length ? rxPod(ok, (r) => r.avg.toFixed(2), "점") : `<section class="gl rx-empty">${WIN_MIN}경기 이상 뛴 사람이 아직 없음.</section>`;
    if (m) h += rxMe("나의 경기당 평균", m.avg.toFixed(2), `점 · ${m.n}경기`, m.ok ? `${m.rank}위` : "-", m.avg / 3 * 100, m.ok ? `총 ${m.pts}점 · ${ok.length}명 중 ${m.rank}위` : `총 ${m.pts}점 · ${WIN_MIN}경기 이상 뛰면 순위에 들어감`, "", hist(m));
    return h + rxAllBtn("win", rows.length) + "</div>";
  }
  const mine = rows.find((r) => r.id === me);
  const top = Math.max(1, ...rows.map((r) => r.pts));
  h += rxPod(rows, (r) => r.pts, "승점");
  if (mine) h += rxMe("나의 승점", mine.pts, `점 · ${mine.n}경기`, `${mine.rank}위`, mine.pts / top * 100, `경기당 평균 ${mine.avg.toFixed(2)}점 · 3점 ${mine.c3}회 · 1점 ${mine.c1}회 · 0점 ${mine.c0}회`, "", hist(mine));
  return h + rxAllBtn("win", rows.length) + "</div>";
}
function viewRateRank() {
  const per = seasonOf(S.winPer);
  const { ids, rows } = rateRows(per);
  const me = myPid();
  const pct = (r) => Math.round(r.rate * 100);
  let h = `<div class="rx rx-v1">${rxHd("개인 승률", `${per} 시즌 · 경기 ${ids.length}회 · 그날 1위 = 승`, seasonSel(per, rankYears(), "winPer"))}`;
  if (!rows.length) return h + `<section class="gl rx-empty">이 기간에 끝난 경기가 없음.</section></div>`;
  const mine = rows.find((r) => r.id === me);
  h += rxPod(rows.filter((r) => r.ok), (r) => pct(r), "%");
  if (mine) h += rxMe("나의 승률", mine.w, `/ ${mine.n}경기`, `${pct(mine)}%`, pct(mine), mine.ok ? `${rows.filter((r) => r.ok).length}명 중 ${mine.rank}위` : `${WIN_MIN}경기 이상 뛰면 순위에 들어감`, "", rxHist(mine.days.slice().reverse().map((d) => [d.sid, d.rk === 1 ? "승" : d.rk ? d.rk + "위" : "-", d.rk === 1])));
  return h + rxAllBtn("rate", rows.length) + "</div>";
}
function viewGoalRank() {
  const per = seasonOf(S.goalPer);
  const { sids, rows } = goalRows(per);
  const me = myPid();
  let h = `<div class="rx rx-v1">${rxHd("득점 순위", `${per} 시즌 · 경기 ${sids.length}회 · 자책골 제외`, seasonSel(per, rankYears(), "goalPer"))}`;
  if (!rows.length) return h + `<section class="gl rx-empty">이 기간에 기록된 골이 없음.</section></div>`;
  const top = Math.max(1, ...rows.map((r) => r.g));
  const mine = rows.find((r) => r.id === me);
  h += rxPod(rows, (r) => r.g, "골");
  if (mine) h += rxMe("나의 득점", mine.g, `골 · ${mine.n}경기`, `${mine.rank}위`, mine.g / top * 100, `경기당 ${mine.gpd.toFixed(2)}골`, "", rxHist(Object.entries(mine.days).sort((a, b) => b[0].localeCompare(a[0])).map(([d, n]) => [d, `${n}골`, n >= 3]), "득점한 날"));
  return h + rxAllBtn("goal", rows.length) + "</div>";
}
function fitRx() {
  const el = document.querySelector(".rx-one");
  if (!el) return;
  el.style.removeProperty("height");
  const nv = document.querySelector(".tabs nav");
  const nb = nv && nv.offsetParent !== null ? nv.getBoundingClientRect().top : innerHeight;
  const top = el.getBoundingClientRect().top + window.scrollY;
  let h = Math.floor(nb + window.scrollY - top - 10);
  const hd = el.querySelector(".gc-hd"), sb = el.querySelector(".gc-sb");
  const minH = (hd?.offsetHeight || 0) + (sb?.offsetHeight || 0) + 26;
  if (h < minH) h = minH;
  if (isDesk()) {
    el.style.height = (hd?.offsetHeight || 0) + (sb?.offsetHeight || 0) + 190 + "px";
    h = 0;
  }
  if (h) el.style.height = h + "px";
  const over = document.scrollingElement.scrollHeight - innerHeight;
  if (h && over > 0 && h - over >= minH) el.style.height = h - over + "px";
  const sc = el.querySelector(".gc-sc");
  if (sc) {
    const f = () => sc.classList.toggle("more", sc.scrollTop + sc.clientHeight < sc.scrollHeight - 4);
    f();
    if (!sc.__f) {
      sc.__f = 1;
      sc.addEventListener("scroll", f, { passive: true });
    }
  }
}
addEventListener("resize", () => fitRx());
async function deleteSessionBy(sid) {
  if (!confirm(fmtDate(sid) + " 경기를 통째로 지울까요? 신청자, 경기 기록도 함께 지워지고 되돌릴 수 없음.")) return;
  const ok = await w(async () => {
    const evs = new Set(Object.entries(S.events).filter(([, ev]) => ev.session === sid).map(([eid]) => eid)), mts = new Set(sessMatches(sid).map((m) => m.id));
    try {
      (await S.store.query("events", [["session", "==", sid]])).forEach((d) => evs.add(d.id));
      (await S.store.query("matches", [["session", "==", sid]])).forEach((d) => mts.add(d.id));
    } catch {
    }
    for (const eid of evs) await S.store.del("events/" + eid);
    for (const id of mts) await S.store.del(mp(id));
    await S.store.del(sp(sid));
  }, "삭제함.");
  if (ok && S.sid === sid) S.sid = null;
  render();
}
const RUN_STEPS = [["apply", "신청접수"], ["captain", "팀·도우미"], ["draft", "드래프트"], ["trade", "팀 확정·공지"], ["match", "경기진행"], ["result", "경기결과"], ["settle", "운영비 정산"]];
const STL_FROM = "2027-01-01";
function stlOn(s) {
  return !!s && String(s.date || "") >= STL_FROM;
}
function dbOn(s) {
  return !!s;
}
function runSteps(s) {
  return RUN_STEPS.filter(([k]) => k !== "settle" || stlOn(s));
}
function stepDone(s, k) {
  if (k === "settle") return !stlOn(s) || !!s.closed;
  if (k === "result" || k === "match") {
    const ms = sessMatches(s.date);
    return ms.length > 0 && ms.every((m) => m.status === "done");
  }
  if (k === "notice") return stageIdx(s.stage) > stageIdx("notice");
  return stageIdx(k) < stageIdx(s.stage);
}
function shiftDate(sid, days, time) {
  const d = /* @__PURE__ */ new Date(sid + "T00:00");
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${time || "12:00"}`;
}
function adminSid() {
  if (S.sid && S.sessions[S.sid]) return S.sid;
  return defaultSid();
}
function viewManageList() {
  const t2 = today();
  const f = S.mfilter || "up";
  let ids = Object.keys(S.sessions).sort();
  if (f === "up") ids = ids.filter((id) => id >= t2);
  else if (f === "past") ids = ids.filter((id) => id < t2).reverse();
  const all = Object.keys(S.sessions);
  const up = all.filter((id) => id >= t2).length;
  let h = `<div class="seg" role="tablist" style="margin-top:12px">${[["up", `예정 ${up}`], ["past", `지난 ${all.length - up}`], ["all", `전체 ${all.length}`]].map(([k, n]) => `<button role="tab" data-act="mfilter" data-k="${k}" aria-selected="${f === k}">${n}</button>`).join("")}</div>`;
  if (!ids.length) return h + `<div class="panel"><p class="empty">${f === "up" ? "예정된 경기가 없음. 달력에서 경기를 추가해 보기." : "경기가 없음."}</p></div>`;
  h += `<div class="panel sheetwrap"><table class="grid"><thead><tr><th class="stick">날짜</th><th>회차</th><th>시간</th><th>장소</th><th>정원</th><th>예약자 · 운영자</th><th>예약비 · 사례금</th><th>신청</th><th>공당 · 물당</th><th>주차</th><th>신청 오픈</th><th>신청 마감</th><th>상태</th><th>관리</th></tr></thead><tbody>
  ${ids.map((id) => {
    const s = S.sessions[id];
    const st = sStatus(s);
    const movable = !sessMatches(id).length;
    return `<tr><td class="stick"><button class="cellbtn" data-act="calmove" data-id="${id}" ${movable ? "" : "disabled"} title="${movable ? "눌러서 날짜 변경" : "경기 기록이 있어 날짜를 바꿀 수 없음"}"><b>${id.slice(5).replace("-", ".")}</b> <span class="dw${dow(id) === "일" ? " sun" : dow(id) === "토" ? " sat" : ""}">${dow(id)}</span></button></td>
      <td><input class="cell w-num" type="number" min="1" value="${s.no || ""}" placeholder="${(s._nn = nextNoFor(id)) || "-"}" title="비어 있으면 이전 회차 다음 번호(${s._nn || "없음"})를 추천함" data-in="cell" data-sid="${id}" data-f="no"></td>
      <td><input class="cell" type="time" value="${esc(s.time || "")}" data-in="cell" data-sid="${id}" data-f="time"></td>
      <td><input class="cell w-venue" type="text" value="${esc(venueTxt(s) || "")}" list="venue-list" data-in="cell" data-sid="${id}" data-f="venue"></td>
      <td><input class="cell w-num" type="number" min="3" max="60" value="${s.capacity || ""}" data-in="cell" data-sid="${id}" data-f="capacity"></td>
      <td><div class="cellbtn staffcell" role="button" tabindex="0" data-act="staffedit" data-id="${id}">${(s.p0 || []).length || (s.ops || []).length ? `<span>예약 ${xns(id, "p0", s.p0)}</span><span>운영 ${xns(id, "ops", s.ops)}</span>` : '<span class="muted">+ 지정</span>'}</div></td>
      <td>${(() => {
      const st2 = stlGet(id), L = stlPayList(s);
      const fee = st2.fee + (nC(s) === 2 ? st2.fee2 : 0);
      const paid = L.length && L.filter((x) => x.amt > 0 || x.def > 0 || x.rw > 0).every((x) => x.done);
      return `<button class="cellbtn staffcell" data-act="feeedit" data-id="${id}">${fee ? `<span>예약비 ${wn(fee)}${L.length ? paid ? ' <b class="ok-t">✓지급</b>' : ' <b class="warn-t">미지급</b>' : ""}</span>` : '<span class="muted">예약비 + 입력</span>'}<span>사례금 ${wn(st2.reward ?? (+stlCfg().reward || 0))}${st2.reward == null ? ' <small class="muted">기본</small>' : ""}</span></button>`;
    })()}</td>
      <td class="num"><b>${appTotal(s)}</b>${s.capacity ? `<small class="muted"> / ${s.capacity}</small>` : ""}</td>
      <td><div class="cellbtn staffcell" role="button" tabindex="0" data-act="dutyedit" data-id="${id}">${(s.duty?.ball || []).length || (s.duty?.drink || []).length ? `<span>공 ${xns(id, "ball", s.duty?.ball)}</span><span>물 ${xns(id, "drink", s.duty?.drink)}</span>` : `<span class="muted">${dutyReqLabel(s) || (applyClosed(s) ? "+ 지정" : "신청 없음")}</span>`}</div></td>
      <td><div class="cellbtn staffcell" role="button" tabindex="0" data-act="parkedit" data-id="${id}"><span>신청 ${parkApps(s).length}명</span><span>${(s.parkWin || []).length ? "당첨 " + xns(id, "parkWin", s.parkWin) : '<span class="muted">추첨 전</span>'}</span></div></td>
      <td><input class="cell w-dt" type="datetime-local" value="${esc(s.applyOpen || "")}" data-in="cell" data-sid="${id}" data-f="applyOpen"></td>
      <td><input class="cell w-dt" type="datetime-local" value="${esc(s.applyClose || "")}" data-in="cell" data-sid="${id}" data-f="applyClose"></td>
      <td><span class="st st-${st.k}">${st.label}</span></td>
      <td class="acts"><button class="btn sm" data-act="gorun" data-id="${id}">진행</button><button class="btn sm" data-act="gonotice" data-id="${id}">공지</button><button class="btn sm danger" data-act="delrow" data-id="${id}" aria-label="삭제">삭제</button></td></tr>`;
  }).join("")}</tbody></table></div>
  ${ibm(`칸을 눌러 바로 고치면 저장됨. 날짜를 누르면 달력에서 바꿀 수 있음(경기 기록이 생기기 전까지). 표는 옆으로 밀어서 볼 수 있음.`)}`;
  return h;
}
function calendarHTML() {
  const c = S.cal;
  const first = new Date(c.y, c.m, 1);
  const pad = first.getDay();
  const days = new Date(c.y, c.m + 1, 0).getDate();
  const t2 = today();
  let cells = "";
  for (let i = 0; i < pad; i++) cells += "<span></span>";
  for (let d = 1; d <= days; d++) {
    const id = `${c.y}-${p2(c.m + 1)}-${p2(d)}`;
    const has = !!S.sessions[id];
    const sel = c.sel.includes(id);
    const wd = (pad + d - 1) % 7;
    cells += `<button class="cd${sel ? " sel" : ""}${has ? " has" : ""}${id === t2 ? " today" : ""}${id < t2 ? " past" : ""}${wd === 0 ? " sun" : wd === 6 ? " sat" : ""}" data-act="calday" data-id="${id}" ${has ? "disabled" : ""} aria-pressed="${sel}">${d}</button>`;
  }
  return `<div class="cal"><div class="cal-hd"><button data-act="calnav" data-d="-1" aria-label="이전 달">‹</button><b>${c.y}년 ${c.m + 1}월</b><button data-act="calnav" data-d="1" aria-label="다음 달">›</button></div>
  <div class="cal-grid">${"일월화수목금토".split("").map((x, i) => `<span class="cw${i === 0 ? " sun" : i === 6 ? " sat" : ""}">${x}</span>`).join("")}${cells}</div>
  <div class="cal-leg"><span><i class="lg-sel"></i>선택</span><span><i class="lg-has"></i>이미 있는 경기</span></div></div>`;
}
function calSheet() {
  const c = S.cal;
  const f = c.f;
  if (c.mode === "move") return `<h4>${fmtDate(c.from)} 경기 날짜 변경</h4><p>새 날짜를 누르기.</p>${calendarHTML()}<div class="row" style="margin-top:12px"><button class="btn primary" data-act="calmovego" ${c.sel.length ? "" : "disabled"}>${c.sel.length ? fmtDate(c.sel[0]) + "로 변경" : "날짜를 고르기"}</button></div>`;
  return `<h4>경기 추가${ib(`날짜를 여러 개 눌러서 한 번에 추가할 수 있음.`)}</h4>${calendarHTML()}
  <div class="panel" style="margin-top:12px"><div class="field grid2c"><label>시간<input class="inp" type="time" value="${esc(f.time)}" data-in="calf" data-f="time"></label><label>정원<input class="inp" type="number" min="3" max="60" value="${f.capacity}" data-in="calf" data-f="capacity"></label></div>
  <div class="field"><label>장소</label>${venuePicker(f.venueCustom ? f.venue || "__custom" : f.venue, 'data-in="calfvenue"', 'data-in="calf" data-f="venue" id="calf-venue"')}</div>
  <div class="field"><label>회차 ${c.sel.length > 1 ? "(첫 경기, 이후 날짜 순으로 +1)" : ""}<input class="inp w-num" type="number" min="1" placeholder="${c.sel.length ? "이전 회차가 없음" : "날짜를 먼저 고르기"}" value="${f.no || ""}" data-in="calf" data-f="no" data-noauto="1"></label><span class="note" style="margin:0">${f.noAuto !== false && f.no ? "이전 회차에 이어서 자동으로 넣음. 고칠 수 있음." : ""}</span></div>
  <div class="field"><label>구장 예약자 (신청하면 0순위)<input class="inp" type="text" list="mem-list" placeholder="이름 (여러 명은 쉼표로)" value="${esc(f.res || "")}" data-in="calf" data-f="res"></label></div>
  <p class="note" style="margin:-2px 0 10px">경기 운영자는 신청을 다 받은 뒤 ‘팀·도우미 지정’ 단계에서 참가자 중에서 정함.</p>
  <datalist id="mem-list">${memberNames().map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
  ${feeFields({ fee: f.fee, paid: !!f.paid, reward: f.reward, attr: (f2) => `data-in="calf" data-f="${f2}"`, hasRes: true })}
  <div class="field"><span>신청 오픈</span><div class="offs">경기 <input class="inp w-num" type="number" min="0" max="30" value="${f.openD}" data-in="calf" data-f="openD">일 전 <input class="inp" type="time" value="${esc(f.openT)}" data-in="calf" data-f="openT"></div></div>
  <div class="field"><span>신청 마감</span><div class="offs">경기 <input class="inp w-num" type="number" min="0" max="30" value="${f.closeD}" data-in="calf" data-f="closeD">일 전 <input class="inp" type="time" value="${esc(f.closeT)}" data-in="calf" data-f="closeT"></div></div></div>
  ${c.sel.length ? `<div class="np-rep"><span>${dow(c.sel.slice().sort()[0])}요일 매주 반복</span>${[4, 8, 12].map((n) => `<button class="chip" data-act="calrep" data-v="${n}">${n}주</button>`).join("")}</div><p class="note">${c.sel.slice().sort().map((id) => fmtDate(id)).join(", ")}</p>` : ""}
  <div class="row" style="margin-top:12px"><button class="btn primary" data-act="caladdgo" ${c.sel.length ? "" : "disabled"}>${c.sel.length ? `${c.sel.length}개 경기 추가` : "날짜를 고르기"}</button></div>`;
}
function feeFields({ fee, paid, reward, attr, hasRes, two, fee2, paid2 }) {
  const m = (v) => v != null && v !== "" && +v ? (+v).toLocaleString("ko-KR") : "";
  const dflt = wn(+stlCfg().reward || 0);
  const row = (lab, f, v, pf, pv) => `<div class="fee-it"><span class="fee-t">${lab}</span><div class="fee-ctl"><span class="stl-m"><input class="inp" inputmode="numeric" placeholder="0" value="${m(v)}" ${attr(f)} aria-label="${lab}"><em>원</em></span><label class="fee-paid ${hasRes ? "" : "off"}"><input type="checkbox" ${pv ? "checked" : ""} ${hasRes ? "" : "disabled"} ${attr(pf)}><span>예약자에게 지급 완료 <small>(예약비 + 사례금)</small></span></label></div></div>`;
  return `<div class="field"><span>구장 예약비 · 예약자 사례금${ib("여기 넣은 금액이 경기 정산에 그대로 불러와짐. 예약비는 구장을 예약하며 먼저 낸 예약자에게 모임 돈으로 보내 주는 돈. 사례금(운영진이 예약하면 없음)도 그때 함께 보냄. 보냈으면 “지급 완료”를 체크함. 경기 정산에서는 사례금을 참가자가 나눠 내고(예약자 제외), 미리 받았으니 예약자에게 다시 빼 주지 않음.")}</span><div class="fee-box">
    ${two ? row("1구장 예약비", "fee", fee, "paid", paid) + row("2구장 예약비", "fee2", fee2, "paid2", paid2) : row("구장 예약비", "fee", fee, "paid", paid)}
    ${hasRes ? "" : '<small class="muted">지급 완료 체크는 구장 예약자를 정하면 할 수 있음.</small>'}
    <div class="fee-it"><span class="fee-t">예약자 사례금 <small>1인당 · 예약비와 함께 미리 지급 · 참가자가 나눠 냄(예약자 제외) · 운영진이 예약하면 없음</small></span><div class="fee-ctl"><span class="stl-m"><input class="inp" inputmode="numeric" placeholder="${dflt}" value="${reward != null && reward !== "" ? (+reward).toLocaleString("ko-KR") : ""}" ${attr("reward")} aria-label="예약자 사례금 1인당"><em>원</em></span>${reward == null || reward === "" ? `<small class="muted">비우면 기본 ${dflt}원</small>` : ""}</div></div></div></div>`;
}
function guestEditSheet(sh) {
  const id = sh.pid;
  const p = S.players[id];
  if (!p) return "<h4>게스트</h4><p>정보를 찾지 못함.</p>";
  const c = S.contacts?.[id] || {};
  const d = S.gDraft || {};
  const mem = byName(Object.keys(S.players).filter((x) => x !== id && !isGone(S.players[x]) && mstatus(S.players[x]) !== "guest"));
  return `<h4>✏️ 게스트 정보 <small class="muted">${esc(pname(id))}</small></h4>
  <div class="field"><label for="ge-name">이름</label><input id="ge-name" class="inp" maxlength="20" value="${esc(d.name ?? p.name)}"></div>
  <div class="field"><label for="ge-phone">연락처 <small class="muted">(선택)</small></label><input id="ge-phone" class="inp" inputmode="tel" maxlength="20" value="${esc(d.phone ?? c.phone ?? "")}" placeholder="010-0000-0000"></div>
  <div class="field"><label for="ge-memo">메모 <small class="muted">(선택 · 예: 홍길동 지인)</small></label><input id="ge-memo" class="inp" maxlength="40" value="${esc(d.memo ?? c.memo ?? "")}"></div>
  <div class="ge-chk"><label><input type="checkbox" id="ge-member" ${d.member ? "checked" : ""}><span>정회원으로 바꾸기<small>이름 뒤 (게) 표시가 빠짐</small></span></label></div>
  <div class="row" style="margin-top:8px"><button class="btn primary block" data-act="gesave" data-id="${id}">저장</button></div>
  <details class="ge-merge"><summary>이미 있는 회원이었나요? 회원과 합치기</summary><p class="note">게스트로 들어간 사람이 사실 회원이면, 그 회원으로 합침. 신청·팀·경기 기록·골이 모두 회원 쪽으로 옮겨지고 게스트는 지워짐.</p>
    <div class="stl-add"><input id="ge-to" class="inp" list="ge-list" placeholder="회원 이름"><datalist id="ge-list">${mem.map((x) => `<option value="${esc(S.players[x].name)}">`).join("")}</datalist><button class="btn sm" data-act="gemerge" data-id="${id}">합치기</button></div></details>`;
}
function feeEditSheet(sid) {
  const s = S.sessions[sid];
  if (!s) return "";
  const st = stlGet(sid);
  const L = stlPayList(s);
  const two = nC(s) === 2;
  const d = S.feeDraft || {};
  const pd = (i) => d["paid" + (i ? 2 : "")] ?? !!L[i]?.done;
  return `<h4>💰 ${fmtDate(sid)} 구장 예약비 · 사례금</h4><p class="muted" style="margin-top:-4px">예약자: ${esc(idsToNames(s.p0) || "없음")}</p>
  ${feeFields({ fee: d.fee ?? st.fee, fee2: d.fee2 ?? st.fee2, paid: pd(0), paid2: pd(1), reward: d.reward !== void 0 ? d.reward : st.reward, two, hasRes: L.length > 0, attr: (f) => `data-in="feef" data-f="${f}"` })}
  ${s.closed ? '<p class="stl-warn">정산이 끝나 잠긴 경기라 금액은 바꿀 수 없음. 지급 완료 체크만 바꿀 수 있음.</p>' : ""}
  <div class="row" style="margin-top:12px"><button class="btn primary block" data-act="feesave" data-id="${sid}">저장</button></div>`;
}
function nextNoFor(date) {
  const prev = Object.keys(S.sessions).filter((id) => id < date && +S.sessions[id].no).sort().pop();
  if (prev) return +S.sessions[prev].no + 1;
  const after = Object.keys(S.sessions).filter((id) => id > date && +S.sessions[id].no).sort()[0];
  if (after) {
    const k = Object.keys(S.sessions).filter((id) => id >= date && id < after).length;
    return Math.max(1, +S.sessions[after].no - k - 1);
  }
  return "";
}
async function fillNos() {
  const ids = Object.keys(S.sessions).sort();
  let n = 0;
  const todo = [];
  for (const id of ids) {
    const v = +S.sessions[id].no;
    if (v) {
      n = v;
      continue;
    }
    if (n) {
      n++;
      todo.push([id, n]);
    }
  }
  if (!todo.length) {
    toast(Object.values(S.sessions).some((x) => +x.no) ? "비어 있는 회차가 없음." : "먼저 한 경기에 회차를 입력하면 그 뒤로 이어서 채워짐.");
    return;
  }
  if (!confirm(`회차가 빈 ${todo.length}경기에 이전 회차에 이어서 번호를 넣을까요?
${todo.slice(0, 6).map(([id, v]) => `${fmtDate(id)} → ${v}회`).join("\n")}${todo.length > 6 ? "\n…" : ""}`)) return;
  await w(async () => {
    for (const [id, v] of todo) await S.store.update(sp(id), { no: v });
  }, "회차를 채움.");
}
const numOf = (v) => {
  const r = String(v ?? "").replace(/[^\d]/g, "");
  return r === "" ? null : +r;
};
function feeInit(f, res) {
  const fee = numOf(f.fee) || 0, rw = numOf(f.reward);
  const settle = {};
  if (fee) settle.fee = fee;
  if (rw != null) settle.reward = rw;
  if (f.paid && res[0]) settle.payout = { [res[0]]: { done: true, amt: fee, at: Date.now(), by: S.me || "운영진", paidAt: null } };
  return Object.keys(settle).length ? { settle } : {};
}
async function addSessions() {
  const c = S.cal;
  const f = c.f;
  let n = 0;
  const res = await namesToIds(f.res), ops = [];
  const sorted = c.sel.slice().sort();
  let no0 = +f.no || 0;
  const ok = await w(async () => {
    for (const sid of c.sel.slice().sort()) {
      if (S.sessions[sid]) continue;
      await S.store.set(sp(sid), {
        date: sid,
        time: f.time || DEFAULTS.time,
        venue: f.venue || DEFAULTS.venue,
        evpw: "",
        notice: DEFAULTS.notice || "",
        capacity: +f.capacity || 18,
        applyOpen: shiftDate(sid, +f.openD || 0, f.openT),
        applyClose: shiftDate(sid, +f.closeD || 0, f.closeT),
        stage: "apply",
        applicants: [],
        captains: { A: null, B: null, C: null },
        captainTokens: { A: null, B: null, C: null },
        order: [...K3],
        picks: [],
        draftStatus: "ready",
        teams: { A: { players: [] }, B: { players: [] }, C: { players: [] } },
        timing: DEF_TIMING,
        mom: {},
        p0: res,
        ops,
        no: no0 ? no0 + sorted.indexOf(sid) : 0,
        createdAt: Date.now(),
        ...feeInit(f, res)
      });
      n++;
    }
  });
  if (ok && f.paid && !res[0]) setTimeout(() => toast("구장 예약자가 없어 “지급 완료”는 기록하지 않음."), 600);
  if (ok) {
    if (c.sel.some((id) => id < today())) S.mfilter = "all";
    S.sheet = null;
    S.cal = null;
    toast(n ? `${n}개 경기를 추가함.` : "이미 경기가 있는 날짜라 추가하지 않음.");
    render();
  }
}
async function moveSession() {
  const c = S.cal;
  const from = c.from, to = c.sel[0];
  if (!to || S.sessions[to]) return;
  const s = S.sessions[from];
  const ok = await w(async () => {
    const d = JSON.parse(JSON.stringify(s));
    d.date = to;
    if (s.applyOpen) {
      const diff = (new Date(to) - new Date(from)) / 864e5;
      const mv = (x) => {
        const t2 = new Date(x);
        t2.setDate(t2.getDate() + diff);
        return `${t2.getFullYear()}-${p2(t2.getMonth() + 1)}-${p2(t2.getDate())}T${p2(t2.getHours())}:${p2(t2.getMinutes())}`;
      };
      d.applyOpen = mv(s.applyOpen);
      if (s.applyClose) d.applyClose = mv(s.applyClose);
    }
    await S.store.set(sp(to), d);
    await S.store.del(sp(from));
  });
  if (ok) {
    if (S.sid === from) S.sid = to;
    S.sheet = null;
    S.cal = null;
    toast(`${fmtDate(to)}로 옮김.`);
    render();
  }
}
function aDraftBar(s) {
  const host = !!s.room?.admin?.in;
  return `<div class="e-dbar"><button class="e-dback" data-act="dexit" aria-label="나가기">‹</button><b>드래프트${s.no ? ` · ${s.no}회` : ""}</b><span class="e-dhost ${host ? "on" : ""}">${host ? "운영진 입장" : "운영진 대기"}</span></div>`;
}
function dEntry(s) {
  const ks = KEYS.filter((k) => s.captains?.[k]);
  const np = (s.picks || []).length;
  const st = s.draftStatus === "done" ? "드래프트 완료" : s.draftStatus === "live" ? `진행 중 · ${np}픽` : s.cardgame && !s.cardgame.doneAt ? "카드 뽑는 중" : "시작 전";
  const caps = ks.map((k) => {
    const t2 = team(s, k);
    const on = !!s.room?.[k]?.in;
    return `<li class="${t2.picked ? "tgr" : ""}" style="--tc:${t2.color || "#888"};--ti:${inkOn(t2.color || "#888")}">${t2.picked ? `<img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true">` : ""}<i></i><b>${esc(pname(s.captains[k]))}</b><small>${t2.picked ? esc(t2.name) : k + "팀"}${on ? " · 입장" : ""}</small></li>`;
  }).join("");
  return `<div class="dentry"><div class="de-hd"><b>드래프트</b><span class="de-st ${s.draftStatus || ""}">${st}</span></div>${caps ? `<ul class="de-caps">${caps}</ul>` : ""}<button class="btn primary de-go" data-act="denter">드래프트 입장 ›</button><small class="de-tip">드래프트 전용 화면으로 들어갑니다</small></div>`;
}
function viewRun() {
  const sid = adminSid();
  if (!sid) return `<div class="panel" style="margin-top:14px"><p class="empty">경기가 없음. 일정 메뉴에서 먼저 추가하기.</p></div>`;
  S.sid = sid;
  const s = S.sessions[sid];
  const ms = sessMatches(sid);
  let step = S.step || (s.stage === "match" && ms.length && ms.every((m) => m.status === "done") ? "result" : s.stage);
  if (step === "draft" && S.dm) return S.dIn === sid ? `<div class="dmroot">${aDraftBar(s)}${vDraft(s)}</div>${s.draftStatus === "done" ? nextBar(s, "draft") : ""}` : adminBar() + draftRestoreBar(s) + dEntry(s) + (s.draftStatus === "done" ? nextBar(s, "draft") : "");
  let h = adminBar();
  if (step === "notice") step = "trade";
  if (step === "settle") h += stlOn(s) ? vSettle(s) : '<div class="panel pad"><p class="note" style="margin:0">운영비 정산은 2027년 경기부터 사용함.</p></div>';
  else if (step === "result") h += ms.length ? vResultDetail(s) + `` : `<div class="panel pad" style="margin-top:14px"><p class="empty" style="padding:8px 0">아직 경기 기록이 없음. 팀 확정 단계에서 경기 일정을 만들거나, "기록 붙여넣기"로 지난 기록을 넣을 수 있음.</p><button class="btn sm" style="margin-top:8px" data-act="impopen">📋 기록 붙여넣기</button></div>`;
  else h += { apply: vApply, captain: vCaptain, draft: vDraft, trade: vTrade, match: vMatchDay }[step](s);
  return h + nextBar(s, step);
}
function nextBar(s, step) {
  if (!S.admin) return "";
  const ms = sessMatches(s.date);
  stageIdx(s.stage);
  const go = (v) => `data-act="flowgo" data-v="${v}"`;
  let items = [], btn = "", label = "", on = true, sec = "";
  const chk = (ok, txt) => items.push([!!ok, txt]);
  if (step === "apply") {
    const c = appCounts(s);
    if (s.stage === "apply") {
      chk(c.sel >= 3, `선발 ${c.sel}명`);
      chk(applyClosed(s), applyClosed(s) ? "신청 마감" : "신청 받는 중");
      on = c.sel >= 3;
      btn = 'data-act="gostage" data-v="captain"';
      label = "신청 확정 · 팀·도우미로";
      if (sStatus(s).k === "open") sec = '<button class="btn" data-act="closenow">지금 마감</button>';
    } else {
      btn = go("captain");
      label = "팀·도우미로";
    }
  } else if (step === "captain") {
    const nOp = (s.ops || []).filter((p) => p && S.players[p]).length, nCap = TK(s).filter((k) => s.captains?.[k]).length;
    const pk = parkApps(s).length, pw = (s.parkWin || []).length;
    chk(nOp >= nC(s), `운영자 ${Math.min(nOp, nC(s))}/${nC(s)}`);
    chk(nCap === nT(s), `주장 ${nCap}/${nT(s)}`);
    chk((s.duty?.ball || []).length, "공당");
    chk((s.duty?.drink || []).length, "물당");
    chk(!parkN(s) || !pk || pw >= Math.min(pk, parkN(s)), !parkN(s) ? "주차 없음" : pk ? `주차 ${pw}/${Math.min(pk, parkN(s))}` : "주차 신청 없음");
    if ((s.draftStatus || "ready") !== "ready" || s.room?.open) {
      btn = go("draft");
      label = "드래프트로";
      items = [];
    } else {
      on = items.every((x) => x[0]);
      btn = 'data-act="openroom"';
      label = "드래프트 방 열기";
      if (!on) sec = `<button class="btn" data-act="autoroles" data-id="${s.date}">추천으로 채우기</button>`;
    }
  } else if (step === "draft") {
    const tot = (s.applicants || []).length, picked2 = TK(s).reduce((a, k) => a + teamPlayers(s, k).length, 0);
    if (s.draftStatus === "done") {
      btn = go("trade");
      label = "팀 확정·공지로";
    } else {
      chk(false, s.draftStatus === "live" ? `지명 ${picked2}/${tot}` : "드래프트 시작 전");
      on = false;
      btn = go("trade");
      label = "팀 확정·공지로";
    }
  } else if (step === "trade") {
    chk(s.draftStatus === "done", "드래프트 완료");
    chk(!!s.teamNoticeAt, s.teamNoticeAt ? "팀 발표 알림 보냄" : "팀 발표 알림 (선택)");
    items = items.map((x, i) => i === 1 ? [true, x[1], !s.teamNoticeAt] : x);
    on = s.draftStatus === "done" && allPicked(s);
    if (ms.length) {
      btn = go("match");
      label = "경기진행으로";
    } else {
      btn = 'data-act="mkmatches"';
      label = "팀 확정 · 경기진행으로";
    }
  } else if (step === "match") {
    const d = ms.filter((m) => m.status === "done").length;
    chk(ms.length && d === ms.length, `경기 ${d}/${ms.length || NG(s)}`);
    on = !!ms.length && d === ms.length;
    btn = go("result");
    label = "경기결과로";
  } else if (step === "result") {
    if (stlOn(s)) {
      btn = go("settle");
      label = "운영비 정산으로";
    } else {
      btn = "";
      label = "모든 단계 완료 ✓";
    }
  } else if (step === "settle") {
    if (s.closed) {
      const k = stlStepOf(s);
      if (k < 1) {
        btn = 'data-act="stlstep" data-v="1"';
        label = "공지·입금 확인";
        on = true;
      } else {
        const R2 = stlRecv(s, stlCalc(s));
        on = false;
        label = R2.todo.length ? `입금 확인 ${R2.done}/${R2.todo.length}` : "정산 완료됨 ✓";
        btn = "";
      }
    } else if (S.stlConfirm === s.date) {
      btn = 'data-act="stlclose" data-v="1"';
      label = "정말 정산 완료";
      sec = '<button class="btn" data-act="stlclose" data-v="0">취소</button>';
    } else {
      const C = stlCalc(s);
      const k = stlStepOf(s);
      chk(C.F > 0, "구장 사용료");
      if (k < 1) {
        btn = `data-act="stlstep" data-v="${k + 1}"`;
        label = `다음: ${STL_STEPS[k + 1][1]}`;
        on = true;
      } else {
        btn = 'data-act="stlclose"';
        label = "정산 확정하고 잠그기";
        on = C.F > 0;
      }
    }
  } else return "";
  const chips = items.map(([ok, txt, opt]) => `<span class="nb-c ${ok ? opt ? "opt" : "ok" : ""}">${ok && !opt ? "✓" : "○"} ${esc(txt)}</span>`).join("");
  setTimeout(() => {
    const d = document.querySelector(".chatdock");
    document.documentElement.style.setProperty("--cdh", (d && d.getClientRects().length ? Math.round(d.getBoundingClientRect().height) : 0) + "px");
  }, 0);
  return `<div class="nb-sp"></div><div class="nextbar ${step === "draft" ? "up" : ""}" role="region" aria-label="다음 단계"><div class="nb-in"><div class="nb-left">${chips}</div>${sec}<button class="btn primary nb-go ${S.stlConfirm === s.date && step === "settle" ? "danger" : ""}" ${btn} ${on && btn ? "" : "disabled"}>${esc(label)}${btn && !/v="1"/.test(btn) && step !== "settle" ? " →" : ""}</button></div></div>`;
}
XICO.check = '<svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>';
function todoItems() {
  const ids = Object.keys(S.sessions).filter((id) => !S.sessions[id]?.practice).sort();
  const t2 = today();
  const L = [];
  const nx = nextSid();
  const cand = ids.filter((id) => !S.sessions[id].closed && (id <= t2 ? sessMatches(id).length || S.sessions[id].stage !== "apply" : id === nx || id === runSid()));
  for (const id of cand) {
    const s = S.sessions[id];
    const k = RUN_STEPS.findIndex(([x]) => !stepDone(s, x));
    if (k < 0) continue;
    const [key, lab] = RUN_STEPS[k];
    const c = appCounts(s);
    const sub = key === "apply" ? `신청 ${appTotal(s)}${s.capacity ? " / " + s.capacity : ""}${s.applyClose ? " · 마감 " + fmtDT(s.applyClose).replace(/ \(.\)/, "") : ""}` : key === "settle" ? "정산 대기" : key === "result" || key === "match" ? `${sessMatches(id).filter((m) => m.status === "done").length} / ${sessMatches(id).length || NG(s)}경기` : `확정 ${c.sel}명`;
    L.push({ id, no: s.no || "-", lab, sub, k, key, N: runSteps(s).length });
  }
  const d = new Date(nowS());
  const nm = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  const ym = `${nm.getFullYear()}-${p2(nm.getMonth() + 1)}`;
  if (d.getDate() >= 15 && !ids.some((id) => id.startsWith(ym))) L.push({ plan: true, no: `${nm.getMonth() + 1}월`, lab: "일정 생성", sub: `${nm.getMonth() + 1}월 경기 일정 없음` });
  const up = L.filter((x) => !x.plan && x.id >= t2), plan = L.filter((x) => x.plan), past = L.filter((x) => !x.plan && x.id < t2).reverse();
  return [...up, ...plan, ...past];
}
const PHASES = ["준비", "모집", "팀", "경기·정산"];
function phaseOf(x) {
  const s = S.sessions[x.id];
  if (x.key === "apply") return s?.applyOpen && new Date(s.applyOpen).getTime() > nowS() ? 0 : 1;
  return ["captain", "draft", "trade"].includes(x.key) ? 2 : 3;
}
function todoNow(x) {
  if (!x || x.plan) return "";
  const ph = phaseOf(x);
  const s = S.sessions[x.id];
  const what = { apply: ph === 0 ? "신청 오픈 대기 · 일정 확인" : "신청 접수 중 · 마감 후 역할 지정", captain: "경기 운영자 · 주장 · 당번 지정", draft: "드래프트 진행", trade: "팀 확정 · 팀 발표", match: "경기 진행", result: "경기 결과 확인", settle: "운영비 정산" }[x.key] || x.lab;
  return `<section class="gl np-now"><div class="np-ph" role="img" aria-label="4단계 중 ${ph + 1}단계 ${PHASES[ph]}">${PHASES.map((n, i) => `<div class="${i < ph ? "done" : i === ph ? "cur" : ""}"><i></i><span>${n}</span></div>`).join("")}</div>
    <small>${fmtDate(x.id)}${s?.no ? ` · ${s.no}회` : ""}</small><b>${esc(what)}</b><span>${esc(x.sub)}</span><button class="eg-cta" data-act="gorun" data-id="${x.id}">${esc(x.lab)} 열기</button></section>`;
}
function todoUpcoming() {
  const t2 = today();
  const ids = Object.keys(S.sessions).filter((id) => id >= t2 && !S.sessions[id]?.practice).sort().slice(0, 5);
  if (!ids.length) return "";
  return `<div class="rx-sec">다가오는 경기</div><section class="gl rx-list np-up">${ids.map((id) => {
    const s = S.sessions[id];
    const k = RUN_STEPS.findIndex(([x]) => !stepDone(s, x));
    const lab = k < 0 ? "완료" : RUN_STEPS[k][1];
    const n = appTotal(s), cap = s.capacity || 0;
    return `<button class="rx-row" data-act="gorun" data-id="${id}"><span class="rx-rk bc tn">${esc(String(s.no || "-"))}</span><span class="rx-nm"><b>${fmtDate(id)}</b><small>${esc(s.time || "")}${s.venue ? " · " + esc(String(s.venue).replace(/^.*아이파크몰\s*/, "")) : ""}</small></span><span class="np-up-st">${esc(lab)}</span><span class="rx-val"><b class="bc tn">${n}</b><small>${cap ? "/" + cap : ""}명</small></span></button>`;
  }).join("")}</section>`;
}
function viewTodo() {
  const L = todoItems();
  const rest = L.slice(L[0] && !L[0].plan ? 1 : 0);
  const tasks = rest.length ? `<div class="rx-sec">${rest.length < L.length ? "다른 할 일" : "할 일 목록"}</div><section class="eg-tasks">${rest.map((x) => `<button class="gl eg-task" ${x.plan ? 'data-act="tab" data-v="manage"' : `data-act="gorun" data-id="${x.id}"`}><div class="eg-task-r"><span class="bc eg-no">${esc(String(x.no))}</span><span class="eg-tt"><b>${esc(x.lab)}</b><span>${!x.plan && x.id < today() ? fmtDate(x.id) + " · " : ""}${esc(x.sub)}</span></span><i aria-hidden="true">›</i></div><div class="eg-seg" ${x.plan ? 'aria-hidden="true"' : `role="img" aria-label="${x.N}단계 중 ${x.k}단계 완료"`}>${Array.from({ length: x.N || 7 }, (_, j) => `<i class="${!x.plan && j < x.k ? "on" : ""}"></i>`).join("")}</div></button>`).join("")}</section>` : "";
  return `<div class="e-home eg np-todo">${rxHd("할 일", L.length ? `${L.length}건 · 다가오는 경기부터` : "지금 할 일 없음")}<div class="np-todo-g"><div class="np-todo-l">${L[0] && !L[0].plan ? '<div class="rx-sec">지금 할 일</div>' : ""}${todoNow(L[0]) || (L.length ? "" : '<section class="gl eg-misc"><b>할 일 없음</b></section>')}${tasks}</div><div class="np-todo-r">${todoUpcoming()}</div></div></div>`;
}
const LOCK_ACTS = /* @__PURE__ */ new Set(["stlrole", "stlrm", "stladd", "staffsave", "p0toggle", "apprm", "latecancel", "tierset", "tierpick", "appmove", "appmoveto", "addone", "delev", "goal", "pickscorer", "pickassist", "pickog", "start", "pause", "end", "reset", "reopen", "pairedit", "pairsave", "pairswap", "delmatches", "mkmatches", "mmpg", "mmog", "mmdelg", "mmgoal", "mmungoal", "mmstart", "mmend", "mmpause", "mmresume", "mmreset", "mmteam", "mmsw", "mmsidesw", "mmpairsave", "mmtimesave", "dutytog", "dutyfill", "dutydraw", "dutyboth", "dutyn", "parkdraw", "parkwin", "parkdel", "parkadd", "capslot", "adminteam", "stageback", "gostage", "redodraft", "draftrestore", "impgo", "dbsave"]);
const STL_ROLES = [["staff", "운영진"], ["res", "예약자"], ["ball", "공당"], ["drink", "물당"], ["late", "지각"], ["absent", "당일 불참"]];
const STL_CFG = [["reward", "예약자 사례금 기본값 (1인당)", "경기마다 일정 관리에서 바꿀 수 있음 · 구장 예약비와 함께 예약자에게 미리 보내고, 정산에서 참가자가 나눠 냄(예약자 제외) · 운영진이 예약하면 없음", 5e3], ["pLate", "지각 벌금", "", 1e3], ["pAbsent", "당일 불참 벌금", "불참자는 운영비는 안 내고 벌금만 냄", 1e4], ["unit", "정산 단위", "", 500], ["cut", "절삭 기준", "단위로 나눈 나머지가 이 금액 미만이면 버리고, 이상이면 올림", 200]];
function stlCfg() {
  return { ...Object.fromEntries(STL_CFG.map((x) => [x[0], x[3]])), penUse: false, ...S.meta?.settle || {} };
}
function stlGet(sid) {
  const s = S.sessions[sid] || {};
  const v = s.settle || {};
  return { fee: +v.fee || 0, fee2: +v.fee2 || 0, reward: v.reward != null && v.reward !== "" ? +v.reward : null, ov: v.ov || {}, add: v.add || [], rm: v.rm || [] };
}
async function stlPut(sid, patch) {
  return await w(() => S.store.update(sp(sid), Object.fromEntries(Object.entries(patch).map(([k, v]) => ["settle." + k, v]))));
}
function stlRound(x, unit, cut) {
  if (unit <= 0) return Math.round(x);
  const b = Math.floor(x / unit) * unit;
  return x - b < cut ? b : b + unit;
}
function stlPeople(s) {
  const st = stlGet(s.date);
  const ids = /* @__PURE__ */ new Set([...attPids(s), ...s.applicants || [], ...s.duty?.drink || [], ...st.add]);
  st.rm.forEach((p) => ids.delete(p));
  return [...ids].filter((p) => S.players[p]);
}
function stlRoles(s, pid) {
  const st = stlGet(s.date);
  const op = (s.ops || []).includes(pid);
  const b = { op, staff: mstatus(S.players[pid]) === "staff" || op, res: (s.p0 || []).includes(pid), ball: (s.duty?.ball || []).includes(pid), drink: (s.duty?.drink || []).includes(pid), late: false, absent: false };
  const o = st.ov[pid] || {};
  return { ...b, staff: op ? true : o.staff ?? b.staff, late: !!o.late, absent: !!o.absent };
}
const dbReg = (v) => !!v && v.amt != null && v.amt !== "" && !isNaN(+v.amt);
function drinkBuys(s) {
  return Object.entries(s.drinkBuy || {}).filter(([, v]) => dbReg(v)).map(([pid, v]) => ({ pid, amt: Math.max(0, +v.amt), at: v.at, img: !!v.img, zero: +v.amt === 0 }));
}
function rwdRes(s) {
  return (s.p0 || []).filter((pid) => S.players[pid] && mstatus(S.players[pid]) !== "staff" && !(s.ops || []).includes(pid));
}
function stlCalc(s) {
  const st = stlGet(s.date), cf = stlCfg();
  const n = (v) => Math.max(0, Math.round(+v || 0));
  const F = n(st.fee) + (nC(s) === 2 ? n(st.fee2) : 0), Rper = n(st.reward ?? cf.reward), rb = false, pL = n(cf.pLate), pA = n(cf.pAbsent), unit = n(cf.unit), cut = n(cf.cut);
  const P = stlPeople(s).map((pid) => ({ pid, r: stlRoles(s, pid) }));
  const sk = (x) => x.r.away ? 4 : x.r.absent ? 3 : x.r.staff ? 2 : 0;
  P.sort((a, b) => sk(a) - sk(b) || pname(a.pid).localeCompare(pname(b.pid), "ko"));
  new Set(P.map((p) => p.pid));
  const playing = P.filter((p) => !p.r.absent && !p.r.away), payers = playing.filter((p) => !p.r.staff), resv = P.filter((p) => p.r.res);
  const buys = drinkBuys(s);
  const buyOf = (pid) => buys.find((b) => b.pid === pid)?.amt || 0;
  const D = buys.reduce((a, b) => a + b.amt, 0);
  const Rtot = Rper * rwdRes(s).length;
  const pen = (p) => p.r.absent ? pA : p.r.late ? pL : 0;
  const penTot = P.reduce((a, p) => a + pen(p), 0);
  const penUsed = cf.penUse ? Math.min(F, penTot) : 0;
  const Fpool = F - penUsed;
  const divF = payers.length, divR = payers.filter((p) => !p.r.res).length, divD = payers.filter((p) => !p.r.ball && !p.r.drink).length;
  const sF = divF ? Fpool / divF : 0, sR = divR ? Rtot / divR : 0, sD = divD ? D / divD : 0;
  P.sort((a, b) => sk(a) - sk(b) || pname(a.pid).localeCompare(pname(b.pid), "ko"));
  const rows = P.map((p) => {
    const pay = !p.r.absent && !p.r.staff && !p.r.away;
    const fS = pay ? sF : 0, rS = pay && !p.r.res && !rb ? sR : 0, dS = pay && !p.r.ball && !p.r.drink ? sD : 0;
    const raw = fS + rS + dS;
    const ba = buyOf(p.pid);
    const net = raw - ba;
    const rd = net >= 0 ? pay ? stlRound(net, unit, cut) : 0 : 0;
    const back = net < 0 ? stlRound(-net, unit, cut) : 0;
    const pn = pen(p);
    let get = 0;
    const why = [];
    return { ...p, pay, fS, rS, dS, raw, buy: ba, net, rd, back, pen: pn, owe: rd + pn - back - get, get, why };
  });
  const collected = rows.reduce((a, x) => a + x.rd, 0);
  return { st, cf, rb, F, Rper, Rtot, D, buys, unit, cut, rows, playing, payers, resv, divF, divR, divD, sF, sR, sD, Fpool, penTot, penUsed, collected, owed: rows.reduce((a, x) => a + x.owe, 0), inSum: rows.reduce((a, x) => a + Math.max(0, x.owe), 0), outSum: rows.reduce((a, x) => a + Math.max(0, -x.owe), 0), gets: rows.reduce((a, x) => a + x.get, 0), spend: F + Rtot + D, diff: collected - rows.reduce((a, x) => a + x.back + x.get, 0) - Fpool - Rtot };
}
const wn = (v) => (v < 0 ? "-" : "") + Math.abs(Math.round(v)).toLocaleString("ko-KR");
const pm = (v) => v > 0 ? "+" + wn(v) : v < 0 ? "−" + wn(-v) : "0";
const stlWhy = (x) => x.owe < 0 ? x.get && x.back ? "사례금 + 물 구입비 차액, 모임에서 보냄" : x.get ? x.rd || x.pen ? `사례금 ${wn(x.get)}에서 낼 돈을 빼고 모임에서 보냄` : "사례금, 모임에서 보냄" : "물 구입비가 더 많아 모임에서 보냄" : x.get ? `낼 돈에서 사례금 ${wn(x.get)}을 뺌` : x.pen ? `운영비 ${wn(x.rd)} + 벌금 ${wn(x.pen)}` : x.buy ? "물 구입비를 뺀 금액" : x.rd ? "운영비" : "내지도 받지도 않음";
function stlGroups(C) {
  const g = {};
  C.rows.forEach((x) => {
    var _a;
    const lab = x.r.away ? "예약자 (경기 미참가)" : x.r.absent ? "당일 불참" : x.r.staff ? "운영진·경기 운영자 (정산 제외)" : [x.r.res && !C.rb && "예약자", x.r.ball && "공당", x.r.drink && "물당", x.r.late && "지각"].filter(Boolean).join(" · ") || "일반 참가자";
    (g[_a = lab + "|" + x.owe] ?? (g[_a] = { lab, owe: x.owe, rd: x.rd, pen: x.pen, get: x.get, back: x.back, buy: x.buy, names: [] })).names.push(pname(x.pid));
  });
  const rk = (l) => l.startsWith("일반") ? 0 : l === "지각" ? 1 : l.startsWith("예약자 (") ? 7 : l.includes("공당") ? 3 : l.includes("물당") ? 4 : l.startsWith("예약자") ? 2 : l.startsWith("당일") ? 5 : 6;
  return Object.values(g).sort((a, b) => rk(a.lab) - rk(b.lab) || b.names.length - a.names.length || b.owe - a.owe);
}
function stlKakao(s, C) {
  const L = [`[WDFS ${fmtDate(s.date)} 경기 운영비 정산]`, `지출 ${wn(C.spend)}원 (구장 ${wn(C.F)}${C.rb ? "" : ` · 사례금 ${wn(C.Rtot)}`} · 음료 ${wn(C.D)})`];
  stlGroups(C).filter((x) => x.owe !== 0).forEach((x) => L.push(`· ${x.lab} ${pm(x.owe)}원${x.owe < 0 ? " (모임에서 보냄)" : ""} : ${x.names.join(", ")}`));
  L.push("", "+는 입금할 금액, −는 모임에서 보내드릴 금액.");
  const sf = C.rows.filter((x) => x.r.staff && !x.r.absent && !x.r.away);
  if (sf.length) L.push("", `운영진·경기 운영자(${sf.map((x) => pname(x.pid)).join(", ")})는 정산에서 빠짐.`);
  const ac = stlAcct();
  if (ac) L.push("", `[입금 계좌] ${ac.line}${ac.holder ? " (" + ac.holder + ")" : ""}`, "입금자명은 본인 이름으로 하기.");
  return L.join("\n");
}
function stlSummary(s, C) {
  const drinkers = C.rows.filter((x) => x.r.drink && !x.r.absent);
  const warn = [];
  if (!C.F) warn.push("구장 사용료를 넣기.");
  else if (nC(s) === 2 && !+stlGet(s.date).fee2) warn.push("2구장 사용료가 아직 없음.");
  if (nC(s) === 2 && (s.p0 || []).filter((p) => p && S.players[p]).length < 2) warn.push("구장이 2곳이라 예약자도 2명이어야 함. (도우미 지정에서 구장별로 정함)");
  const p0v = (s.p0 || []).filter((p) => S.players[p]);
  const info = [];
  if (!p0v.length) warn.push("구장 예약자가 아직 정해지지 않음. ② 참가자·역할에서 예약한 사람의 “예약”을 누르기. 운영진·경기 운영자가 예약했다면 사례금은 없음.");
  else if (C.Rper && !rwdRes(s).length) info.push(`${esc(idsToNames(p0v))} 님(${p0v.every((p) => (s.ops || []).includes(p)) ? "경기 운영자" : "운영진"})이 구장을 예약해서 사례금이 없음.`);
  drinkers.filter((x) => !C.buys.some((b) => b.pid === x.pid)).forEach((x) => warn.push(`물당 ${esc(pname(x.pid))} 님이 구입 금액을 아직 안 냄 (미제출). 산 게 없으면 0원으로 처리함.`));
  return `<div class="stl-sum"><div class="kpi"><small>총 지출</small><b>${wn(C.spend)}</b>${C.spend ? `<span class="stl-ratio" role="img" aria-label="구장 ${wn(C.F)}원,${C.rb ? "" : ` 사례금 ${wn(C.Rtot)}원,`} 음료 ${wn(C.D)}원">${[[C.F, "#6EA8FF"], [C.rb ? 0 : C.Rtot, "var(--accent)"], [C.D, "#7FE3F0"]].filter((x) => x[0] > 0).map(([v, c]) => `<i style="flex:${v} 1 0;background:${c}"></i>`).join("")}</span>` : ""}<i><em class="d1"></em>구장${nC(s) === 2 ? " 2곳" : ""} ${wn(C.F)} · ${C.rb ? "" : `<em class="d2"></em>사례 ${wn(C.Rtot)} · `}<em class="d3"></em>음료 ${wn(C.D)}</i></div><div class="kpi hl"><small>걷는 돈 (운영비)</small><b>${wn(C.collected)}</b><i>${C.payers.length}명</i></div><div class="kpi"><small>벌금</small><b>${wn(C.penTot)}</b><i>${C.cf.penUse ? `운영비에 ${wn(C.penUsed)} 보탬` : "회비로 적립"}</i></div><div class="kpi"><small>정산 차액</small><b class="${C.diff < 0 ? "neg" : "pos"}">${C.diff > 0 ? "+" : ""}${wn(C.diff)}</b><i>${C.diff < 0 ? "모자란 돈 · 회비에서" : "남는 돈 · 회비로"}</i></div></div>
  <div class="stl-eq" role="group" aria-label="1인 몫 계산"><div><small class="c1">구장${ib(`${wn(C.Fpool)}원 ÷ ${C.divF}명 (운영진·경기 운영자·불참자 제외)`)}</small><b>${wn(C.sF)}</b></div>${C.rb ? "" : `<span>+</span><div><small class="c2">사례${ib(`${wn(C.Rper)}원 × 예약자 ${rwdRes(s).length}명 ÷ ${C.divR}명 (운영진·예약자 제외) · 운영진이 예약하면 사례금 없음 · 사례금은 구장 예약비와 함께 예약자에게 미리 보냄`)}</small><b>${wn(C.sR)}</b></div>`}<span>+</span><div><small class="c3">음료${ib(`물당 구입 합계 ${wn(C.D)}원 ÷ ${C.divD}명 (공당·물당 제외) · 물당은 산 금액만큼 낼 금액에서 뺌`)}</small><b>${wn(C.sD)}</b></div><span>≈</span><div class="t"><small>1인</small><b>${wn(stlRound(C.sF + C.sR + C.sD, +C.cf.unit || 0, +C.cf.cut || 0))}</b></div></div>
  ${warn.length ? `<div class="stl-warn">⚠️ ${warn.join("<br>⚠️ ")}</div>` : ""}${info.length ? `<div class="stl-info">ℹ️ ${info.join("<br>ℹ️ ")}</div>` : ""}`;
}
function stlTable(s, C) {
  const lock = !!s.closed;
  const c = (v) => v ? wn(v) : '<span class="muted">-</span>';
  const SHORT = { staff: "운영", res: "예약", ball: "공당", drink: "물당", late: "지각", absent: "불참" };
  const chip = (x, k) => {
    const dis = lock || k === "ball" || k === "drink" || k === "staff" && x.r.op || x.r.away && k !== "res" ? "disabled" : "";
    const tip = k === "ball" || k === "drink" ? "도우미 지정 단계에서 바꿈" : k === "staff" && x.r.op ? "경기 운영자" : STL_ROLES.find((r) => r[0] === k)[1];
    return `<button class="stl-chip r-${k}" data-act="stlrole" data-id="${x.pid}" data-k="${k}" aria-pressed="${!!x.r[k]}" title="${tip}" aria-label="${tip}" ${dis}>${k === "staff" && x.r.op ? "운영자" : SHORT[k]}</button>`;
  };
  return `<div class="panel stl-tw"><table class="stl-tbl cmp"><thead><tr><th class="seq">No.</th><th class="l">이름</th><th class="l">구분</th><th>구장</th>${C.rb ? "" : "<th>사례</th>"}<th>음료</th><th>계산</th><th>물 구입</th><th>정산</th><th>벌금</th><th class="fin">최종 금액<small>+낼 · −받을</small></th><th></th></tr></thead><tbody>
  ${C.rows.map((x, i) => `<tr class="${x.r.staff && !x.r.absent && !x.r.away ? "staff" : ""} ${x.r.absent ? "absent" : ""} ${x.r.away ? "away" : ""}"><td class="seq">${i + 1}</td><td class="l nm"><b>${esc(pname(x.pid))}</b>${x.r.away ? "<small>경기 미참가</small>" : ""}</td><td class="l roles"><div class="stl-chips">${x.r.away ? chip(x, "res") : STL_ROLES.map(([k]) => chip(x, k)).join("")}</div></td><td class="v">${c(x.fS)}</td>${C.rb ? "" : `<td class="v">${c(x.rS)}</td>`}<td class="v">${c(x.dS)}</td><td class="v">${x.pay ? wn(x.raw) : `<span class="muted">${x.r.away ? C.rb ? "경기 미참가" : "사례금만" : "제외"}</span>`}</td><td class="v buy">${x.buy ? "−" + wn(x.buy) : '<span class="muted">-</span>'}</td><td class="v">${x.pay || x.buy ? x.back ? "−" + wn(x.back) : wn(x.rd) : "-"}</td><td class="v">${c(x.pen)}</td><td class="fin ${x.owe < 0 ? "neg" : x.owe > 0 ? "pos" : ""}">${pm(x.owe)}</td><td class="rm">${x.r.away || lock ? "" : `<button class="x" data-act="stlrm" data-id="${x.pid}" aria-label="${esc(pname(x.pid))} 빼기" title="명단에서 빼기">×</button>`}</td></tr>`).join("")}
  </tbody><tfoot><tr><td></td><td class="l" colspan="2">합계 <small>경기 ${C.playing.length} · 정산 ${C.payers.length}명</small></td><td class="v">${wn(C.rows.reduce((a, x) => a + x.fS, 0))}</td>${C.rb ? "" : `<td class="v">${wn(C.rows.reduce((a, x) => a + x.rS, 0))}</td>`}<td class="v">${wn(C.rows.reduce((a, x) => a + x.dS, 0))}</td><td class="v">${wn(C.rows.reduce((a, x) => a + x.raw, 0))}</td><td class="v buy">${C.D ? "−" + wn(C.D) : "-"}</td><td class="v">${wn(C.collected)}</td><td class="v">${wn(C.penTot)}</td><td class="fin">${pm(C.owed)}<small>+${wn(C.inSum)} · −${wn(C.outSum)}</small></td><td></td></tr></tfoot></table></div>`;
}
function stlMore(s, C) {
  return `<h3 class="stl-h">누가 얼마를 내고 받나요 <small>+ 낼 돈 · − 모임에서 보낼 돈</small></h3><div class="stl-groups">${stlGroups(C).map((x) => `<div class="stl-g"><small>${x.lab} · ${x.names.length}명</small><b class="${x.owe < 0 ? "neg" : ""}">${pm(x.owe)}원</b><span>${stlWhy(x)}</span><span>${esc(x.names.join(", "))}</span></div>`).join("")}</div>
  <h3 class="stl-h">회원 공지</h3><div class="stl-share"><button class="btn primary" data-act="stlimg" data-v="dl">🖼 이미지로 저장</button><button class="btn" data-act="stlimg" data-v="share">📤 이미지 공유</button><button class="btn" data-act="stlcopy">📋 안내문 복사</button></div>${stlAcct() ? `<p class="note" style="margin:6px 0 0">입금 계좌: ${esc(stlAcct().line)}${stlAcct().holder ? " (" + esc(stlAcct().holder) + ")" : ""} · 설정에서 바꿈</p>` : '<p class="stl-warn" style="margin:6px 0 0">⚠️ 입금 계좌가 없음. 설정 → 운영비 정산 규칙에서 넣으면 이미지와 안내문에 함께 나옴.</p>'}<pre class="stl-kk" style="margin-top:10px">${esc(stlKakao(s, C))}</pre>`;
}
function stlRefresh(s) {
  const C = stlCalc(s);
  const g = document.getElementById("stl-grp");
  if (g) g.innerHTML = stlGroupsHTML(C);
  const a = document.getElementById("stl-res"), b = document.getElementById("stl-tb"), m = document.getElementById("stl-more");
  if (a) a.innerHTML = stlSummary(s, C);
  if (b) b.innerHTML = stlTable(s, C);
  if (m) m.innerHTML = stlMore(s, C);
  const bk = document.getElementById("stl-bank");
  if (bk && !bk.contains(document.activeElement)) bk.innerHTML = stlLedger(s, C);
  const py = document.getElementById("stl-pay");
  if (py && !py.contains(document.activeElement)) py.innerHTML = stlPayPanel(s);
}
function stlDrinkPanel(s) {
  const ids = (s.duty?.drink || []).filter((p) => S.players[p]);
  const db = s.drinkBuy || {};
  if (!ids.length) return `<p class="note" style="margin:0">물당이 지정되지 않음. 도우미 지정 단계에서 물당을 정하기.</p>`;
  return `<div class="stl-dk">${ids.map((pid) => {
    const v = db[pid] || {};
    const reg = dbReg(v), zero = reg && +v.amt === 0;
    return `<div class="stl-dr ${reg ? "" : "unreg"}"><b>🥤 ${esc(pname(pid))}${drinkTaskOf(s, pid) ? ` <small class="muted">${esc(drinkTaskOf(s, pid))}</small>` : ""}</b><span class="stl-m"><input class="inp" inputmode="numeric" data-in="stldb" data-id="${pid}" value="${reg ? (+v.amt).toLocaleString("ko-KR") : ""}" placeholder="미제출" aria-label="${esc(pname(pid))} 구입 금액 (0원 가능)"><em>원</em></span>${zero ? '<span class="db-zero">0원 · 산 것 없음</span>' : !reg ? `<button class="btn sm" data-act="stldb0" data-id="${pid}" title="가지고 있던 물을 가져와 산 게 없을 때">0원 처리</button>` : ""}${v.img ? `<button class="btn sm" data-act="rcptview" data-id="${s.date}" data-p="${pid}">🧾 영수증${rcptCount(v) > 1 ? " " + rcptCount(v) + "장" : ""}</button>` : reg && !zero ? '<span class="muted stl-nor">영수증 없음</span>' : ""}${!reg ? '<span class="warn-t stl-nor">미제출</span>' : ""}${v.memo ? `<small class="stl-memo">📝 ${esc(v.memo)}</small>` : ""}<small>${reg && v.at ? `${v.by && v.by !== pid ? "운영진 입력 · " : "본인 등록 · "}${fmtTS(v.at).replace(/:\d\d\.\d{3}$/, "")}` : "물당 본인이 경기 후 앱에서 등록함 · 산 게 없으면 0원으로"}</small></div>`;
  }).join("")}</div>`;
}
const tsDay = (t2) => {
  const d = new Date(t2 || Date.now());
  return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
};
function gameEnded(x) {
  if (x.date < today()) return true;
  const ms = sessMatches(x.date);
  return ms.length > 0 && ms.every((m) => m.status === "done");
}
const sgn = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + wn(Math.abs(v));
function ledgerOf(s, C) {
  C = C || stlCalc(s);
  const ex = Array.isArray(s.settle?.extra) ? s.settle.extra.filter((x) => x && +x.amt) : [];
  const pay = stlPayList(s).filter((x) => x.amt > 0 || x.rw > 0);
  const court = pay.length ? pay.reduce((a, x) => a + x.amt, 0) : C.F;
  const rec = s.settle?.recv || {};
  const owers = C.rows.filter((x) => x.owe > 0);
  const got = owers.filter((x) => rec[x.pid]);
  const memIn = got.reduce((a, x) => a + x.owe, 0);
  const pending = C.inSum - memIn;
  const IN = [{ k: "mem", memo: `회원 입금 (확인 ${got.length}/${owers.length}명)`, amt: memIn, keep: owers.length > 0, wait: pending }, ...ex.filter((x) => x.k === "in").map((x) => ({ ...x, k: "xin" }))].filter((x) => x.amt > 0 || x.keep);
  const OUT = [
    { k: "court", memo: pay.length ? `구장 예약비 (${pay.map((x) => pname(x.pid)).join(", ")})` : "구장 예약비", amt: court, left: pay.filter((x) => !x.done).length },
    ...C.Rtot ? [{ k: "rwd", memo: `예약자 사례금 (${wn(C.Rper)}원 × ${rwdRes(s).length}명 · 구장비와 함께 미리)`, amt: C.Rtot, left: pay.length ? pay.filter((x) => !x.done && x.rw).length : 0 }] : [],
    { k: "back", memo: "회원에게 보낼 돈 (물 구입비 등)", amt: C.outSum },
    ...ex.filter((x) => x.k === "out").map((x) => ({ ...x, k: "xout" }))
  ].filter((x) => x.amt > 0);
  const tin = IN.reduce((a, x) => a + x.amt, 0), tout = OUT.reduce((a, x) => a + x.amt, 0);
  return { IN, OUT, tin, tout, net: tin - tout, ex, pending, expNet: tin + pending - tout };
}
function stlLedger(s, C) {
  const L = ledgerOf(s, C);
  const ad = S.admin;
  const kd = S.lgKind || "out";
  const li = (x) => `<li class="lg-${x.k}"><span>${esc(x.memo)}${x.left ? ` <b class="warn-t">송금 전</b>` : ""}${x.wait ? ` <small class="lg-wait">받을 돈 ${wn(x.wait)}원 남음</small>` : ""}${x.by && (x.k === "xin" || x.k === "xout") ? ` <small>${esc(x.by)}</small>` : ""}</span><b>${wn(x.amt)}</b>${ad && (x.k === "xin" || x.k === "xout") ? `<button class="x" data-act="lgdel" data-id="${x.id}" aria-label="지우기" title="지우기">×</button>` : ""}</li>`;
  return `<section class="panel pad lg"><h3 class="stl-h">이 경기 입출금${ib("통장 잔액과 상관없이 이 경기에서 들어온 돈과 나간 돈만 정리함. 회원 입금은 ④ 공지·입금 단계에서 입금 확인을 체크한 돈만 들어온 돈으로 잡힘(정산 전에는 0). 구장 예약비·사례금·물 구입비는 정산에서 자동으로 들어오고, 찬조금이나 장비 구입처럼 이 경기에 딸린 돈은 아래에서 직접 넣음. 정산을 확정한 뒤에도 넣고 지울 수 있음.")}<small class="${L.pending ? "muted" : L.net < 0 ? "warn" : "ok"}">${L.pending ? `입금 다 받으면 ${L.expNet < 0 ? "모자라는 돈" : "남는 돈"} ${wn(Math.abs(L.expNet))}원` : `${L.net < 0 ? "모자라는 돈" : "남는 돈"} ${wn(Math.abs(L.net))}원`}</small></h3>
    <div class="lg-cols"><div class="lg-col in"><div class="lg-hd"><b>＋ 들어온 돈</b><em>${wn(L.tin)}</em></div><ul>${L.IN.map(li).join("") || '<li class="muted"><span>아직 없음</span></li>'}</ul></div>
    <div class="lg-col out"><div class="lg-hd"><b>− 나간 돈</b><em>${wn(L.tout)}</em></div><ul>${L.OUT.map(li).join("") || '<li class="muted"><span>아직 없음</span></li>'}</ul></div></div>
    ${ad ? `<div class="lg-add"><div class="stl-seg" role="group" aria-label="구분">${[["out", "− 지출"], ["in", "＋ 매입"]].map(([k, t2]) => `<button class="${kd === k ? "on" : ""}" data-act="lgkind" data-v="${k}" aria-pressed="${kd === k}">${t2}</button>`).join("")}</div><input id="lg-memo" class="inp" maxlength="40" placeholder="${kd === "out" ? "내용 (예: 조끼 구입, 공 바람 넣기)" : "내용 (예: 홍길동 찬조, 게스트비)"}"><span class="stl-m"><input id="lg-amt" class="inp" inputmode="numeric" placeholder="0" aria-label="금액"><em>원</em></span><button class="btn sm primary" data-act="lgadd" data-id="${s.date}">추가</button></div>` : ""}
    <p class="note" style="margin:8px 0 0"><button class="linkbtn" data-act="gofee">경기별 입출금 모아 보기 ›</button></p></section>`;
}
const stlRwdPer = (s) => {
  const v = s?.settle?.reward;
  return Math.max(0, Math.round(v != null && v !== "" ? +v : +stlCfg().reward || 0));
};
function stlPayList(s) {
  const st = stlGet(s.date);
  const rec = s.settle?.payout || {};
  const two = nC(s) === 2;
  return (s.p0 || []).filter((p) => p && S.players[p]).map((pid, i) => {
    const def = two ? i === 0 ? st.fee : i === 1 ? st.fee2 : 0 : i === 0 ? st.fee : 0;
    const r = rec[pid] || {};
    const rw = rwdRes(s).includes(pid) ? stlRwdPer(s) : 0;
    return { pid, court: two ? i + 1 : 0, def, rw, amt: r.amt != null ? +r.amt : def, done: !!r.done, at: r.at || 0, by: r.by || "", paidAt: r.paidAt || "" };
  });
}
const stlPayLeft = (s) => stlPayList(s).filter((x) => !x.done && x.amt + x.rw > 0);
function stlPayPanel(s) {
  const L = stlPayList(s);
  const dt2 = (v) => {
    const d = new Date(v);
    return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  };
  const body = !L.length ? '<p class="note" style="margin:0">예약자를 정하면 여기에 나옴.</p>' : L.map((x) => `<div class="pay-r ${x.done ? "done" : ""}">
    <button class="pay-ck" data-act="stlpay" data-id="${x.pid}" aria-pressed="${x.done}" aria-label="${esc(pname(x.pid))} 구장비 송금 ${x.done ? "완료 취소" : "완료"}">${x.done ? "✓" : ""}</button>
    <div class="pay-who"><b>${esc(pname(x.pid))}</b>${x.rw ? `<span class="pay-sum">구장비 ${wn(x.amt)} + 사례금 ${wn(x.rw)} = <b>${wn(x.amt + x.rw)}원</b></span>` : ""}<small>${x.court ? x.court + "구장 예약자" : "예약자"}${x.done ? ` · ✓ 송금 완료 <span class="muted">(${dt2(x.at)} 체크${x.by ? " · " + esc(x.by) : ""})</span>` : " · 송금 전"}</small></div>
    <span class="stl-m pay-amt"><input class="inp" inputmode="numeric" data-in="stlpayamt" data-id="${x.pid}" value="${x.amt ? x.amt.toLocaleString("ko-KR") : ""}" placeholder="0" aria-label="${esc(pname(x.pid))} 구장비"><em>원</em></span>
    ${x.done ? `<label class="pay-at"><small>입금 일시 <span class="muted">(선택)</span></small><input class="inp" type="datetime-local" data-in="stlpayat" data-id="${x.pid}" value="${esc(x.paidAt)}" aria-label="${esc(pname(x.pid))} 실제 입금 일시"></label>` : ""}</div>`).join("");
  const left = stlPayLeft(s);
  return `<section class="panel pad pay-card"><h3 class="stl-h">구장비 · 사례금 송금${ib("사례금은 경기 정산에 넣지 않고, 구장 예약비를 보낼 때 함께 미리 보냄(보통 경기 전, 구장을 예약했을 때). 칸에는 구장비를 넣고, 사례금은 자동으로 더해짐. 구장을 예약하며 구장비를 먼저 낸 예약자에게 모임 돈으로 구장비를 보내면 체크함. 체크한 시각과 운영진 이름이 자동으로 남고, 실제 입금 일시는 필요할 때만 적음. 정산을 확정해 잠근 뒤에도 기록할 수 있음.")}<small class="${left.length ? "warn" : "ok"}">${!L.length ? "" : left.length ? `송금 대기 ${left.length}명 · ${wn(left.reduce((a, x) => a + x.amt + x.rw, 0))}원` : "모두 송금 완료"}</small></h3>${body}</section>`;
}
const STL_STEPS = [["exp", "지출 확인"], ["out", "금액 확정 · 입금"]];
function stlStepOf(s) {
  const v = (S.stlStep || {})[s.date];
  return v != null ? Math.min(1, v) : s.closed ? 1 : 0;
}
function stlChip(x, k, lock) {
  const SHORT = { staff: "운영", res: "예약", ball: "공당", drink: "물당", late: "지각", absent: "불참" };
  const dis = lock || k === "ball" || k === "drink" || k === "staff" && x.r.op || x.r.away && k !== "res" ? "disabled" : "";
  const tip = k === "ball" || k === "drink" ? "도우미 지정 단계에서 바꿈" : k === "staff" && x.r.op ? "경기 운영자" : STL_ROLES.find((r) => r[0] === k)[1];
  return `<button class="stl-chip r-${k}" data-act="stlrole" data-id="${x.pid}" data-k="${k}" aria-pressed="${!!x.r[k]}" title="${tip}" aria-label="${esc(pname(x.pid))} ${tip}" ${dis}>${k === "staff" && x.r.op ? "운영자" : SHORT[k]}</button>`;
}
function stlStepDone(s, C) {
  const drinkers = (s.duty?.drink || []).filter((p) => S.players[p]);
  const R2 = stlRecv(s, C);
  return [C.F > 0 && drinkers.every((p) => C.buys.some((b) => b.pid === p)) && C.payers.length > 0, !!s.closed && R2.todo.length > 0 && R2.done === R2.todo.length];
}
function stlRecv(s, C) {
  const rec = s.settle?.recv || {};
  const todo = C.rows.filter((x) => x.owe !== 0);
  return { rec, todo, done: todo.filter((x) => rec[x.pid]).length };
}
function stlRoleList(s, C) {
  const lock = !!s.closed;
  const ex = (x) => x.r.staff || x.r.absent || x.r.away;
  const row = (x) => `<div class="sr-r ${ex(x) ? "ex" : ""}"><div class="sr-n"><b>${esc(pname(x.pid))}</b><small>${x.r.absent ? "당일 불참 · 벌금만" : x.r.staff ? x.r.op ? "경기 운영자 · 정산 제외" : "운영진 · 정산 제외" : [x.r.res && "예약자 (사례금 몫 제외)", x.r.ball && "공당 (음료 몫 제외)", x.r.drink && "물당 (음료 몫 제외)", x.r.late && "지각 벌금"].filter(Boolean).join(" · ") || "일반 참가자"}</small></div><div class="stl-chips">${STL_ROLES.map(([k]) => stlChip(x, k, lock)).join("")}</div>${x.r.away || lock ? "" : `<button class="x" data-act="stlrm" data-id="${x.pid}" aria-label="${esc(pname(x.pid))} 빼기" title="명단에서 빼기">×</button>`}</div>`;
  const inc = C.rows.filter((x) => !ex(x)), out = C.rows.filter(ex);
  const ps = stlPeople(s);
  const all = byName(Object.keys(S.players).filter((p) => !ps.includes(p)));
  return `<section class="panel pad"><h3 class="stl-h">정산 대상 ${inc.length}명${ib("칩을 눌러 운영진·예약자·지각·당일 불참을 바꿈. 공당·물당은 도우미 지정 단계에서 바꿈. 경기 기록(출석)과 신청 명단으로 자동으로 채워짐.")}</h3><div class="sr-list">${inc.map(row).join("") || '<p class="note">정산할 사람이 없음.</p>'}</div></section>
  <section class="panel pad"><h3 class="stl-h">정산 제외 ${out.length}명 <small>운영진 · 경기 운영자 · 당일 불참(벌금만)</small></h3><div class="sr-list">${out.map(row).join("") || '<p class="note" style="margin:0">없음.</p>'}</div></section>
  ${lock ? "" : `<div class="stl-add"><input id="stl-add" class="inp" list="stl-list" placeholder="명단에 없는 회원 추가 (당일 불참자 등)"><datalist id="stl-list">${all.map((p) => `<option value="${esc(pname(p))}">`).join("")}</datalist><button class="btn sm" data-act="stladd" data-id="${s.date}">추가</button></div>`}`;
}
function stlGroupsHTML(C) {
  return `<div class="stl-groups">${stlGroups(C).map((x) => `<div class="stl-g"><small>${x.lab} · ${x.names.length}명</small><b class="${x.owe < 0 ? "neg" : ""}">${pm(x.owe)}원</b><span>${stlWhy(x)}</span><span>${esc(x.names.join(", "))}</span></div>`).join("")}</div>`;
}
function stlShare(s, C) {
  return `<section class="panel pad"><h3 class="stl-h">회원 공지</h3><div class="stl-share"><button class="btn primary" data-act="stlimg" data-v="dl">🖼 이미지로 저장</button><button class="btn" data-act="stlimg" data-v="share">📤 이미지 공유</button><button class="btn" data-act="stlcopy">📋 안내문 복사</button></div>${stlAcct() ? `<p class="note" style="margin:6px 0 0">입금 계좌: ${esc(stlAcct().line)}${stlAcct().holder ? " (" + esc(stlAcct().holder) + ")" : ""} · 설정에서 바꿈</p>` : '<p class="stl-warn" style="margin:6px 0 0">⚠️ 입금 계좌가 없음. 설정 → 운영비 정산 규칙에서 넣으면 이미지와 안내문에 함께 나옴.</p>'}<details class="stl-kd"><summary>안내문 미리 보기</summary><pre class="stl-kk">${esc(stlKakao(s, C))}</pre></details></section>`;
}
function stlRecvPanel(s, C) {
  const R2 = stlRecv(s, C);
  const dt2 = (v) => {
    const d = new Date(v);
    return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  };
  const pays = R2.todo.filter((x) => x.owe > 0), sends = R2.todo.filter((x) => x.owe < 0);
  const row = (x) => {
    const r = R2.rec[x.pid];
    return `<button class="rv-r ${r ? "on" : ""}" data-act="stlrecv" data-id="${x.pid}" aria-pressed="${!!r}"><i>${r ? "✓" : ""}</i><b>${esc(pname(x.pid))}</b><em class="${x.owe < 0 ? "neg" : ""}">${pm(x.owe)}</em><small>${r ? dt2(r.at) : x.owe > 0 ? "입금 전" : "보내기 전"}</small></button>`;
  };
  return `<section class="panel pad"><h3 class="stl-h">입금 확인${ib("회원이 입금하면 이름을 눌러 체크함. 모임에서 보낼 돈(−)은 보낸 뒤 체크함. 정산을 확정해 잠근 뒤에도 체크할 수 있음.")}<small class="${R2.done === R2.todo.length && R2.todo.length ? "ok" : "warn"}">${R2.done}/${R2.todo.length} 완료${pays.length ? ` · 받을 돈 ${wn(pays.filter((x) => !R2.rec[x.pid]).reduce((a, x) => a + x.owe, 0))}원 남음` : ""}</small></h3>
    ${pays.length ? `<div class="rv-h">＋ 받을 돈 ${pays.filter((x) => R2.rec[x.pid]).length}/${pays.length}</div><div class="rv-list">${pays.map(row).join("")}</div>` : ""}
    ${sends.length ? `<div class="rv-h">− 보낼 돈 ${sends.filter((x) => R2.rec[x.pid]).length}/${sends.length}</div><div class="rv-list">${sends.map(row).join("")}</div>` : ""}
    ${R2.todo.length ? "" : '<p class="note" style="margin:0">주고받을 돈이 없음.</p>'}</section>`;
}
function vSettle(s) {
  const st = stlGet(s.date);
  const lock = !!s.closed;
  const C = stlCalc(s);
  const k = stlStepOf(s);
  const done = stlStepDone(s, C);
  const steps = `<nav class="stl-steps" role="tablist" aria-label="정산 단계">${STL_STEPS.map(([id, t2], i) => `<button role="tab" class="${i === k ? "on" : ""} ${done[i] ? "ok" : ""}" data-act="stlstep" data-v="${i}" aria-selected="${i === k}"><i>${done[i] && i !== k ? "✓" : i + 1}</i><span>${t2}</span></button>`).join('<b aria-hidden="true"></b>')}</nav>`;
  let body = "";
  if (k === 0) body = `<div class="stl-grid"><div class="stl-col"><section class="panel pad"><h3 class="stl-h">지출 금액</h3>${nC(s) === 2 ? [["fee", 1], ["fee2", 2]].map(([f, c]) => `<label class="stl-f"><span><b>${c}구장 사용료${c === 2 ? ib("두 구장 합계를 운영진·경기 운영자·불참자 빼고 나눠 냄") : ""}</b><small>${esc(courtShort(s, c))}</small></span><span class="stl-m"><input class="inp" inputmode="numeric" data-in="stlfee" data-f="${f}" value="${st[f] ? st[f].toLocaleString("ko-KR") : ""}" placeholder="0" aria-label="${c}구장 사용료"><em>원</em></span></label>`).join("") : `<label class="stl-f"><span><b>구장 사용료${ib("운영진·경기 운영자·불참자 빼고 모두 나눠 냄")}</b></span><span class="stl-m"><input class="inp" inputmode="numeric" data-in="stlfee" value="${st.fee ? st.fee.toLocaleString("ko-KR") : ""}" placeholder="0" aria-label="구장 사용료"><em>원</em></span></label>`}
      <label class="stl-f stl-rw"><span><b>예약자 사례금 <small style="display:inline">1인당</small>${ib(`사례금은 구장 예약비(구장 사용료 + 사례금)로 예약자에게 미리 보냄. 정산에서는 참가자가 나눠 내고(예약자 제외), 예약자에게 다시 빼 주지 않음. 운영진이 구장을 예약하면 사례금이 없음. 비워 두면 설정의 기본값(${wn(+C.cf.reward || 0)}원)을 씀.`)}</b><small>${rwdRes(s).length ? `예약자 ${rwdRes(s).length}명 · 합계 ${wn(C.Rtot)}원 · 참가자가 나눠 냄(예약자 제외)` : (s.p0 || []).length ? "운영진·운영자가 예약해서 사례금 없음" : "예약자를 아직 안 정함 (운영진·운영자 예약이면 사례금 없음)"}</small></span><span class="stl-m"><input class="inp" inputmode="numeric" data-in="stlfee" data-f="reward" value="${st.reward != null ? st.reward.toLocaleString("ko-KR") : ""}" placeholder="${wn(+C.cf.reward || 0)}" aria-label="예약자 사례금 1인당"><em>원</em></span></label>
      <div class="stl-f"><span><b>물·음료 구입비 <small style="display:inline">합계 ${wn(C.D)}원</small></b>${ib("물당이 각자 등록한 금액만큼 그 물당의 낼 금액에서 뺌")}</span></div>${stlDrinkPanel(s)}</section></div><div class="stl-col"><div id="stl-pay">${stlPayPanel(s)}</div><div id="stl-bank">${stlLedger(s, C)}</div></div></div>`;
  if (k === 0) body += `<h3 class="stl-h stl-h2">참가자·역할</h3><div id="stl-roles">${stlRoleList(s, C)}</div>`;
  else body = `<div id="stl-res">${stlSummary(s, C)}</div><section><h3 class="stl-h">누가 얼마를 내고 받나요 <small>+ 낼 돈 · − 모임에서 보낼 돈</small></h3><div id="stl-grp">${stlGroupsHTML(C)}</div></section>
    <button class="btn block stl-tbtn" data-act="stltbl">📋 정산표 자세히 보기 <small>${C.rows.length}명 · 구장·사례·음료·물 구입·벌금</small></button>
    ${s.closed ? `<section class="stl-done"><div><b>✅ 정산 완료</b><small>${fmtTS(s.closed.at).replace(/:\d\d\.\d{3}$/, "")}${s.closed.by ? " · " + esc(s.closed.by) : ""} · 이 경기의 신청·팀·경기 기록·정산이 모두 잠겨 있음.${stlPayLeft(s).length ? `<br>💸 구장비 송금 대기: ${stlPayLeft(s).map((x) => esc(pname(x.pid)) + " " + wn(x.amt + x.rw) + "원").join(", ")}` : ""}</small></div><button class="btn sm" data-act="stlunlock">🔓 잠금 풀기</button></section>` : `<section class="stl-close"><div><b>정산을 마치면 경기를 마감함${ib("낼 금액·받을 금액이 이대로 기록되고, 이 경기의 신청·팀·경기 기록·물당 등록·정산을 더 고칠 수 없게 잠금.")}</b></div></section>`}`;
  if (k === 1 && s.closed) body += `<div class="stl-grid"><div class="stl-col">${stlShare(s, C)}</div><div class="stl-col"><div id="stl-recv">${stlRecvPanel(s, C)}</div></div></div>`;
  return `<div class="stl ${lock ? "locked" : ""}"><div class="stl-head"><h2>💰 경기 운영비 정산<small>${fmtDate(s.date)} · ${esc(venueTxt(s) || "")}${lock ? ' · <b class="ok-t">정산 완료</b>' : ""}</small></h2><div class="row">${nC(s) === 2 ? `<button class="btn sm" data-act="flowgo" data-v="captain">✏️ 구장별 예약자·운영자</button>` : `<button class="btn sm" data-act="staffedit" data-id="${s.date}">✏️ 예약자·운영자</button>`}<button class="btn sm" data-act="tab" data-v="settings">⚙️ 정산 규칙</button></div></div>
  ${steps}<div class="stl-body">${body}</div>
  <div class="stl-nav">${k > 0 ? `<button class="btn" data-act="stlstep" data-v="${k - 1}">← ${STL_STEPS[k - 1][1]}</button>` : "<span></span>"}${k < 1 ? `<button class="btn primary" data-act="stlstep" data-v="${k + 1}">${STL_STEPS[k + 1][1]} →</button>` : ""}</div></div>`;
}
function stlAcct() {
  const cf = stlCfg();
  const a = [cf.bank, cf.acct].map((x) => String(x || "").trim()).filter(Boolean).join(" ");
  return a ? { line: a, holder: String(cf.holder || "").trim() } : null;
}
async function settleFont() {
  const fb = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
  if (!S.stlFont) S.stlFont = Promise.all(FONT_FILES.filter((f) => f[0] === "Paperlogy").map(async ([f0, wt, url]) => {
    try {
      const f = new FontFace(f0, `url(${url}) format('woff2')`, { weight: wt, display: "block" });
      await Promise.race([f.load(), new Promise((_, rej) => setTimeout(() => rej("timeout"), 1e4))]);
      document.fonts.add(f);
      return true;
    } catch {
      return false;
    }
  })).then((r) => r.filter(Boolean).length);
  const n = await S.stlFont;
  if (!n) {
    S.stlFont = null;
    return await loadFam("Pretendard") ? `"Pretendard",${fb}` : "";
  }
  try {
    await Promise.all([400, 500, 700, 800, 900].map((w2) => document.fonts.load(`${w2} 40px "Paperlogy"`, "정산 0123456789원 −+")));
  } catch {
  }
  return `"Paperlogy",${fb}`;
}
async function drawSettle(s) {
  const C = stlCalc(s);
  const acct = stlAcct();
  const groups = stlGroups(C).filter((x) => x.owe !== 0);
  const rc = [];
  const PF = await posterFonts([s.venue || "", ...C.rows.map((x) => pname(x.pid)), acct?.line || "", acct?.holder || "", ...groups.map((x) => x.lab)], "paperlogy");
  const img = await emblem();
  const sfnt = await settleFont();
  if (sfnt) {
    PF.BD = PF.KR = PF.LAT = sfnt;
  } else {
    PF.LAT = PF.KR;
    toast("글꼴을 받지 못해 일부 글씨가 기본 글꼴로 나올 수 있음. 인터넷 연결을 확인하기.");
  }
  const W = 1080, P = 64, BG = "#0B0D10", CARD = "#15181D", LINE = "#262B33", INK = "#F2F4F7", MUT = "#9AA4B1", ACC = "#C6FF3D", INFO = "#8FB0FF";
  const m = document.createElement("canvas").getContext("2d");
  const CH = 52, CG = 10, CP = 22, CF = `600 28px ${PF.BD}`;
  const chipRows = (x) => {
    m.font = CF;
    const max = W - P * 2 - 56;
    const rows = [[]];
    let cx = 0;
    x.names.forEach((n) => {
      const w2 = Math.ceil(m.measureText(n).width) + CP * 2;
      if (cx && cx + w2 > max) {
        rows.push([]);
        cx = 0;
      }
      rows[rows.length - 1].push({ n, x: cx, w: w2 });
      cx += w2 + CG;
    });
    return rows;
  };
  const sub = (x) => !!(x.pen || x.owe < 0 || x.get);
  const cardH = (x) => (sub(x) ? 104 : 84) + chipRows(x).length * (CH + CG) + 14;
  let H = 330 + 150 + 70;
  groups.forEach((x) => {
    H += cardH(x) + 18;
  });
  if (rc.length) H += 80 + rc.length * 56 + 20;
  H += acct ? 230 : 0;
  H += 120;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = BG;
  g.fillRect(0, 0, W, H);
  const ft0 = g.fillText.bind(g);
  g.fillText = (t2, x, y2, mw) => mw == null ? ft0(String(t2).replace(/\u2212/g, "-"), x, y2) : ft0(String(t2).replace(/\u2212/g, "-"), x, y2, mw);
  const grd = g.createRadialGradient(W, 0, 40, W, 0, 700);
  grd.addColorStop(0, "rgba(198,255,61,.16)");
  grd.addColorStop(1, "rgba(198,255,61,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, W, 700);
  if (img) {
    g.save();
    g.beginPath();
    g.arc(P + 40, 92, 40, 0, Math.PI * 2);
    g.fillStyle = "#fff";
    g.fill();
    g.clip();
    g.drawImage(img, P, 52, 80, 80);
    g.restore();
  }
  g.fillStyle = MUT;
  g.font = `800 26px ${PF.LAT}`;
  g.textBaseline = "alphabetic";
  g.fillText("WEEKDAYS FUTSAL CLUB", P + 100, 82);
  g.fillStyle = INK;
  g.font = `800 30px ${PF.KR}`;
  g.fillText(`${fmtDate(s.date)} 경기`, P + 100, 122);
  g.fillStyle = ACC;
  g.font = `900 76px ${PF.KR}`;
  g.fillText("운영비 정산", P, 232);
  g.fillStyle = MUT;
  g.font = `400 28px ${PF.BD}`;
  g.fillText(`${s.venue || ""}`.slice(0, 40), P, 282);
  let y = 330;
  g.fillStyle = CARD;
  rr(g, P, y, W - P * 2, 130, 26);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = MUT;
  g.font = `700 24px ${PF.BD}`;
  g.fillText("총 지출", P + 30, y + 46);
  g.fillStyle = INK;
  g.font = `800 52px ${PF.LAT}`;
  g.fillText(wn(C.spend) + "원", P + 30, y + 104);
  g.fillStyle = MUT;
  g.font = `500 24px ${PF.BD}`;
  g.textAlign = "right";
  {
    const L = [`구장 사용료 ${wn(C.F)}원`, ...C.rb ? [] : [`예약자 사례금 ${wn(C.Rtot)}원`], `물·음료 ${wn(C.D)}원`];
    const y0 = L.length === 2 ? 58 : 42;
    L.forEach((t2, i) => g.fillText(t2, W - P - 30, y + y0 + i * 34));
  }
  g.textAlign = "left";
  y += 150 + 20;
  g.fillStyle = INK;
  g.font = `800 34px ${PF.KR}`;
  g.fillText("이번 경기 회비", P, y + 10);
  y += 40;
  groups.forEach((x) => {
    const h = cardH(x);
    g.fillStyle = CARD;
    rr(g, P, y, W - P * 2, h, 22);
    g.fill();
    g.strokeStyle = LINE;
    g.stroke();
    g.fillStyle = MUT;
    g.font = `700 25px ${PF.BD}`;
    g.fillText(`${x.lab} · ${x.names.length}명`, P + 28, y + 44);
    g.fillStyle = x.owe < 0 ? INFO : ACC;
    g.font = `800 50px ${PF.LAT}`;
    g.textAlign = "right";
    g.fillText(pm(x.owe) + "원", W - P - 28, y + 58);
    g.textAlign = "left";
    if (x.pen || x.owe < 0 || x.get) {
      g.fillStyle = MUT;
      g.font = `500 22px ${PF.BD}`;
      g.fillText(stlWhy(x), P + 28, y + 78);
    }
    let cy = y + (sub(x) ? 104 : 84);
    g.font = CF;
    chipRows(x).forEach((row) => {
      row.forEach((cp) => {
        g.fillStyle = "#1F242C";
        rr(g, P + 28 + cp.x, cy, cp.w, CH, CH / 2);
        g.fill();
        g.strokeStyle = "#363D48";
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = INK;
        g.textAlign = "center";
        g.fillText(cp.n, P + 28 + cp.x + cp.w / 2, cy + 36);
        g.textAlign = "left";
      });
      cy += CH + CG;
    });
    y += h + 18;
  });
  if (rc.length) {
    y += 20;
    g.fillStyle = INK;
    g.font = `800 34px ${PF.KR}`;
    g.fillText("돌려받을 분", P, y + 10);
    y += 40;
    rc.forEach((x) => {
      g.fillStyle = CARD;
      rr(g, P, y, W - P * 2, 46, 14);
      g.fill();
      g.fillStyle = INK;
      g.font = `700 28px ${PF.BD}`;
      g.fillText(pname(x.pid), P + 24, y + 33);
      g.fillStyle = MUT;
      g.font = `500 22px ${PF.BD}`;
      g.fillText(x.why.join(" + "), P + 200, y + 32);
      g.fillStyle = INFO;
      g.font = `800 34px ${PF.LAT}`;
      g.textAlign = "right";
      g.fillText(wn(x.get) + "원", W - P - 24, y + 36);
      g.textAlign = "left";
      y += 56;
    });
    y += 20;
  }
  if (acct) {
    y += 10;
    g.fillStyle = ACC;
    rr(g, P, y, W - P * 2, 190, 26);
    g.fill();
    g.fillStyle = "rgba(11,13,16,.7)";
    g.font = `800 26px ${PF.BD}`;
    g.fillText("입금 계좌", P + 32, y + 50);
    g.fillStyle = "#0B0D10";
    fitFont(g, acct.line, `800 {s}px ${PF.LAT}`, 56, W - P * 2 - 64);
    g.fillText(acct.line, P + 32, y + 118);
    g.font = `700 28px ${PF.BD}`;
    g.fillText(`${acct.holder ? "예금주 " + acct.holder + " · " : ""}입금자명은 본인 이름으로 하기`, P + 32, y + 162);
    y += 210;
  }
  g.fillStyle = MUT;
  g.font = `500 22px ${PF.BD}`;
  const sf = C.rows.filter((x) => x.r.staff && !x.r.away && !x.r.absent).length;
  g.fillText(`운영진·경기 운영자${sf ? ` ${sf}명` : ""}은 정산에서 빠짐 · 1인 금액은 ${wn(C.unit)}원 단위로 맞춤`, P, y + 40);
  return c;
}
function myDrinkDue() {
  const me = myPid();
  if (!me) return null;
  const t2 = today();
  const ids = Object.keys(S.sessions).filter((id) => id <= t2 && id >= shiftDate(t2, 14).slice(0, 10)).sort().reverse();
  for (const id of ids) {
    const s = S.sessions[id];
    if (dbOn(s) && !s.closed && (s.duty?.drink || []).includes(me) && !dbReg(s.drinkBuy?.[me])) return id;
  }
  return null;
}
const rcptIds = (v) => [...Array.isArray(v?.drives) ? v.drives : [], ...v?.drive && !(v.drives || []).includes(v.drive) ? [v.drive] : []];
const rcptCount = (v) => rcptIds(v).length || (v?.n || (v?.img ? 1 : 0));
function drinkBuySheet(sid) {
  const s = S.sessions[sid];
  const me = myPid();
  const v = s?.drinkBuy?.[me] || {};
  const d = S.dbDraft || {};
  const imgs = d.imgs || [];
  const had = rcptCount(v);
  const keep = d.keep !== false;
  return `<h4>🥤 물·음료 구입 등록${ib(`${fmtDate(sid)} 경기 물당으로 산 금액과 영수증을 올리기. 등록한 금액은 운영비 정산 때 내 낼 금액에서 뺌. 영수증은 여러 장 올릴 수 있음.`)}</h4>
  <div class="panel pad"><div class="field"><label for="db-amt">구입 금액</label><div class="stl-m"><input id="db-amt" class="inp" inputmode="numeric" value="${d.amt ?? (dbReg(v) ? (+v.amt).toLocaleString("ko-KR") : "")}" placeholder="예: 18,400"><em>원</em></div><button type="button" class="btn sm db0" data-act="db0">🚰 산 게 없음 (가지고 있던 물 · 0원)</button></div>
  <div class="field"><label>영수증 사진 <small class="muted">(여러 장 가능)</small></label>
    ${had ? `<div class="rc-had"><span>✓ 등록된 영수증 ${had}장</span><label class="tgl-l"><input type="checkbox" data-in="dbkeep" ${keep ? "checked" : ""}> 그대로 두고 추가</label></div>` : ""}
    ${imgs.length ? `<div class="rc-thumbs">${imgs.map((u, i) => `<span class="rc-th"><img src="${u}" alt="새 영수증 ${i + 1}"><button data-act="dbimgdel" data-i="${i}" aria-label="${i + 1}번째 사진 빼기">×</button></span>`).join("")}</div>` : ""}
    <label class="btn block" style="cursor:pointer">📷 ${imgs.length || had ? "사진 더 고르기" : "사진 찍기 · 고르기"}<input type="file" accept="image/*" multiple data-in="dbimg" hidden></label></div>
  <div class="field"><label for="db-memo">메모 <small class="muted">(선택)</small></label><textarea id="db-memo" class="inp" rows="2" maxlength="200" placeholder="예: 생수 2박스 + 이온음료 6병, 편의점 2곳에서 나눠 삼">${esc(d.memo ?? (v.memo || ""))}</textarea></div></div>
  <div class="row" style="margin-top:12px"><button class="btn primary block" data-act="dbsave" data-id="${sid}">${dbReg(v) ? "수정해서 저장" : "등록하기"}</button></div>`;
}
async function receiptImg(file) {
  const url = await new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result);
    fr.onerror = rej;
    fr.readAsDataURL(file);
  });
  const im = await new Promise((res, rej) => {
    const g = new Image();
    g.onload = () => res(g);
    g.onerror = rej;
    g.src = url;
  });
  const k = Math.min(1, 1100 / Math.max(im.width, im.height));
  const cv = document.createElement("canvas");
  cv.width = Math.round(im.width * k);
  cv.height = Math.round(im.height * k);
  cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
  let q = 0.7, out = cv.toDataURL("image/jpeg", q);
  while (out.length > 3e5 && q > 0.3) {
    q -= 0.08;
    out = cv.toDataURL("image/jpeg", q);
  }
  return out;
}
function recruitText(s) {
  return [`[${CFG.club?.short || "WF"}] ${fmtDate(s.date)} ${s.time || ""} 경기 신청 받음`, `장소: ${s.venue || "-"}`, `정원: ${s.capacity || "-"}명`, s.applyClose ? `마감: ${fmtDT(s.applyClose)}` : "", s.applyOpen ? `신청 오픈: ${fmtDT(s.applyOpen)}` : "", `앱에서 신청하기 👉 ${location.origin}${location.pathname}`].filter(Boolean).join("\n");
}
function rng(seed) {
  return () => {
    seed |= 0;
    seed = seed + 1831565813 | 0;
    let t2 = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t2 = t2 + Math.imul(t2 ^ t2 >>> 7, 61 | t2) ^ t2;
    return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
  };
}
function dstr(d) {
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
}
function genSample(existing = {}) {
  const R2 = rng(20260930);
  const pick = (a) => a[Math.floor(R2() * a.length)];
  const names = "김민혁 이도형 안준영 한준호 윤창민 이정욱 이준현 김바우 박종현 강인호 양성필 손효석 이태명 김민준 지유균 손준민 이호열 이건 종현 오태훈 장영범".split(" ");
  const docs = [];
  const pid = {};
  names.forEach((n, i) => {
    if (existing[n]) {
      pid[n] = existing[n];
      return;
    }
    const id = "smp" + p2(i + 1);
    pid[n] = id;
    const guest = n === "장영범";
    docs.push(["players/" + id, { name: n, guest, status: guest ? "guest" : "active", createdAt: Date.now() - 864e5 * (90 - i), sample: true }]);
    docs.push(["contacts/" + id, { phone: `010-0000-${1001 + i}`, memo: guest ? "지인 소개" : "", sample: true }]);
  });
  const t2 = /* @__PURE__ */ new Date();
  t2.setHours(0, 0, 0, 0);
  const back = (t2.getDay() - 2 + 7) % 7 || 7;
  const d1 = new Date(t2);
  d1.setDate(t2.getDate() - back);
  const d0 = new Date(d1);
  d0.setDate(d1.getDate() - 7);
  const dn = new Date(d1);
  dn.setDate(d1.getDate() + 7);
  const T = { ...DEF_TIMING };
  const pairs = [["A", "B"], ["B", "C"], ["C", "A"]];
  const base = (sid, extra) => ({
    date: sid,
    time: "21:00",
    venue: "용산 7구장",
    evpw: "3310*",
    notice: DEFAULTS.notice || "",
    capacity: 18,
    timing: T,
    mom: {},
    order: [...K3],
    picks: [],
    captainTokens: { A: null, B: null, C: null },
    applyOpen: shiftDate(sid, DEFAULTS.openDays, DEFAULTS.openTime),
    applyClose: shiftDate(sid, DEFAULTS.closeDays, DEFAULTS.closeTime),
    createdAt: Date.now(),
    sample: true,
    ...extra
  });
  const past = (sid, teams, colors, mom, scores) => {
    docs.push(["sessions/" + sid, base(sid, {
      stage: "match",
      draftStatus: "done",
      applicants: teams.flat().map((n) => pid[n]),
      captains: { A: pid[teams[0][0]], B: pid[teams[1][0]], C: pid[teams[2][0]] },
      teams: Object.fromEntries(K3.map((k, i) => [k, { players: teams[i].map((n) => pid[n]), colorName: colors[i] }])),
      mom: Object.fromEntries(K3.map((k, i) => [k, pid[mom[i]]]))
    })]);
    let ev = 0;
    scores.forEach(([gh, ga], idx) => {
      const n = idx + 1, r = Math.floor(idx / 3) + 1, sl = idx % 3 + 1;
      const mid = `${sid}_${n}`;
      docs.push(["matches/" + mid, { session: sid, n, round: r, slot: sl, status: "done", timer: { running: false, acc: 605, startedAt: 0 }, endedAt: 1, sample: true }]);
      const [h, a] = pairs[sl - 1];
      for (const [side, g] of [[h, gh], [a, ga]]) {
        const tm = teams[K3.indexOf(side)];
        for (let i = 0; i < g; i++) {
          const sc = pick(tm);
          const as = R2() < 0.75 ? pick(tm.filter((x) => x !== sc)) : null;
          const sec = 15 + Math.floor(R2() * 585);
          ev++;
          docs.push([`events/smp${sid.replace(/-/g, "")}e${String(ev).padStart(3, "0")}`, { session: sid, match: mid, team: side, scorer: pid[sc], assist: as ? pid[as] : null, og: false, sec, half: sec < 300 ? "h1" : "h2", at: Date.now() + ev, sample: true }]);
        }
      }
    });
  };
  past(
    dstr(d0),
    [["김민혁", "종현", "이준현", "강인호", "이호열", "이건"], ["이태명", "이도형", "김바우", "양성필", "지유균", "오태훈"], ["박종현", "안준영", "한준호", "윤창민", "김민준", "손준민"]],
    ["RED", "BLACK", "YELLOW"],
    ["종현", "김바우", "박종현"],
    [[2, 1], [1, 1], [3, 2], [0, 2], [2, 2], [1, 3], [2, 0], [3, 1], [1, 2]]
  );
  past(
    dstr(d1),
    [["김민혁", "이도형", "안준영", "한준호", "윤창민", "이정욱"], ["이준현", "김바우", "박종현", "강인호", "양성필", "손효석"], ["이태명", "김민준", "지유균", "손준민", "이호열", "이건"]],
    ["BLUE", "BLACK", "WHITE"],
    ["이정욱", "박종현", "지유균"],
    [[1, 2], [2, 1], [2, 2], [0, 1], [3, 1], [2, 3], [1, 1], [2, 0], [1, 2]]
  );
  const nid = dstr(dn);
  docs.push(["sessions/" + nid, base(nid, {
    stage: "apply",
    draftStatus: "ready",
    applicants: ["종현", "김민혁", "이도형", "안준영", "이준현", "김바우", "박종현", "강인호", "이태명", "김민준", "지유균", "손준민", "오태훈", "장영범"].map((n) => pid[n]),
    captains: { A: null, B: null, C: null },
    teams: { A: { players: [] }, B: { players: [] }, C: { players: [] } }
  })]);
  return docs;
}
async function maybeSeed() {
  if (S.seedTried) return;
  S.seedTried = true;
  try {
    const m = await S.store.get("meta/app");
    if (m) return;
    if (Object.keys(S.sessions).length || Object.keys(S.players).length) {
      await S.store.set("meta/app", { seeded: false, at: Date.now() });
      return;
    }
    await S.store.set("meta/app", { seeded: true, at: Date.now() });
    const docs = genSample();
    for (let i = 0; i < docs.length; i += 12) await Promise.all(docs.slice(i, i + 12).map(([p, d]) => S.store.set(p, d)));
    toast("처음 실행이라 샘플 데이터를 넣음. 운영모드 설정에서 지울 수 있음.");
  } catch (e) {
    console.error(e);
  }
}
async function addSampleManual() {
  if (!confirm("샘플 데이터(가상 회원, 지난 경기 2개, 다음 경기 1개)를 넣을까요? 이미 있는 날짜의 경기와 같은 이름의 회원은 건드리지 않음.")) return;
  const existing = {};
  for (const [id, p] of Object.entries(S.players)) existing[p.name] = id;
  const all = genSample(existing);
  const skipSid = new Set(all.filter(([p]) => p.startsWith("sessions/") && S.sessions[p.slice(9)]).map(([p]) => p.slice(9)));
  const docs = all.filter(([p, d]) => !(p.startsWith("sessions/") && skipSid.has(p.slice(9))) && !(d.session && skipSid.has(d.session)));
  const ok = await w(async () => {
    for (let i = 0; i < docs.length; i += 12) await Promise.all(docs.slice(i, i + 12).map(([p, d]) => S.store.set(p, d)));
  });
  if (ok) toast(skipSid.size ? `샘플을 넣음. ${[...skipSid].map(fmtDate).join(", ")}은 이미 경기가 있어서 건너뜀.` : "샘플 데이터를 넣음.");
}
function listCol(path) {
  return new Promise((res) => {
    let un = null, done = false;
    const t2 = setTimeout(() => {
      if (!done) {
        done = true;
        try {
          un && un();
        } catch {
        }
        res([]);
      }
    }, 4e3);
    un = S.store.watchCol(path, (docs) => {
      if (done) return;
      done = true;
      clearTimeout(t2);
      setTimeout(() => {
        try {
          un && un();
        } catch {
        }
      }, 0);
      res(docs);
    }, null, () => {
      if (!done) {
        done = true;
        res([]);
      }
    });
  });
}
function freeDate(from) {
  let d = from || today();
  const x0 = () => {
    const x = /* @__PURE__ */ new Date(d + "T00:00");
    x.setDate(x.getDate() + 1);
    d = `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}`;
  };
  while (S.sessions[d]) x0();
  return d;
}
const SIM = { apply: ["신청접수", "apply"], captain: ["도우미 지정", "captain"], draft: ["드래프트", "draft"], trade: ["팀원조정", "trade"] };
function vtDoc(kind) {
  const pool2 = Object.entries(S.players).filter(([, p]) => !isOut(p)).map(([id]) => id);
  if (pool2.length < 12) {
    toast("회원이 12명 이상 있어야 가상 테스트를 할 수 있음.");
    return null;
  }
  const tmr = /* @__PURE__ */ new Date();
  tmr.setDate(tmr.getDate() + 1);
  const d = freeDate(`${tmr.getFullYear()}-${p2(tmr.getMonth() + 1)}-${p2(tmr.getDate())}`);
  const mix2 = [...pool2].sort(() => Math.random() - 0.5);
  const n = Math.min(18, mix2.length - mix2.length % 3);
  const pick = mix2.slice(0, n);
  const now = Date.now();
  const base = {
    simKind: kind,
    date: d,
    time: "21:00",
    venue: "용산 아이파크몰 The Base 7구장",
    evpw: "",
    notice: DEFAULTS.notice || "",
    capacity: 18,
    no: 0,
    captainTokens: { A: null, B: null, C: null },
    order: [...K3],
    picks: [],
    pending: null,
    timing: { ...DEF_TIMING },
    mom: {},
    practice: true,
    vt: true,
    createdAt: now,
    teams: Object.fromEntries(KEYS.map((k) => [k, { players: [], colorName: null }])),
    captains: { A: null, B: null, C: null }
  };
  let doc;
  if (kind === "mm") {
    const d0 = freeDate(today());
    const teams = {}, captains = {};
    const per = n / 3;
    ["RED", "BLUE", "WHITE"].forEach((c, i) => {
      const ps = pick.slice(i * per, (i + 1) * per);
      teams[K3[i]] = { players: ps, colorName: c };
      captains[K3[i]] = ps[0];
    });
    return [d0, { ...base, date: d0, simKind: "mm", applyOpen: shiftDate(d0, DEFAULTS.openDays, DEFAULTS.openTime), applyClose: shiftDate(d0, DEFAULTS.closeDays, DEFAULTS.closeTime), capacity: n, stage: "trade", draftStatus: "done", applicants: pick, waitlist: [], teams, captains }];
  }
  if (kind === "apply") {
    const aps = mix2.slice(0, 12);
    doc = {
      ...base,
      applyOpen: today() + "T00:00",
      applyClose: d + "T18:00",
      stage: "apply",
      draftStatus: "ready",
      applicants: [],
      waitlist: [],
      p0: [mix2[12]].filter(Boolean),
      ops: [],
      apps: aps.map((pid, i) => ({ k: "sim" + i, pid, uid: "sim", at: now - (12 - i) * 6e4 }))
    };
  } else {
    const closed = { applyOpen: shiftDate(d, 6, "13:00"), applyClose: shiftDate(d, 2, "20:00") };
    const per = n / 3;
    if (kind === "captain") doc = { ...base, ...closed, capacity: n, stage: "captain", draftStatus: "ready", applicants: pick, waitlist: [], apps: pick.map((pid, i) => ({ k: "sim" + i, pid, uid: "sim", at: now - (n - i) * 6e4 })) };
    else if (kind === "draft") doc = {
      ...base,
      ...closed,
      capacity: n,
      stage: "draft",
      draftStatus: "ready",
      applicants: pick,
      waitlist: [],
      captains: { A: pick[0], B: pick[1], C: pick[2] },
      room: { open: true, A: { in: true, at: now }, B: { in: true, at: now }, C: { in: true, at: now }, admin: { in: true, name: S.me || "운영진", at: now } }
    };
    else {
      const teams = {}, captains = {};
      ["RED", "BLUE", "WHITE"].forEach((c, i) => {
        const ps = pick.slice(i * per, (i + 1) * per);
        teams[K3[i]] = { players: ps, colorName: c };
        captains[K3[i]] = ps[0];
      });
      doc = { ...base, ...closed, capacity: n, stage: "trade", draftStatus: "done", applicants: pick, waitlist: [], teams, captains };
    }
  }
  return [d, doc];
}
async function clearPractice(kind) {
  const sids = Object.entries(S.sessions).filter(([, s]) => s.practice && true).map(([id]) => id);
  if (!sids.length) {
    toast("지울 연습 데이터가 없음.");
    return;
  }
  if (!confirm(`연습 경기 ${sids.length}개(${sids.map(fmtDate).join(", ")})와 그 경기의 신청, 드래프트, 채팅, 경기 기록을 모두 지울까요?`)) return;
  const chats = [];
  for (const sid of sids) for (const c of await listCol(sp(sid) + "/chat")) chats.push(sp(sid) + "/chat/" + c.id);
  const targets = [...chats, ...Object.entries(S.events).filter(([, e]) => sids.includes(e.session)).map(([id]) => "events/" + id), ...Object.entries(S.matches).filter(([, m]) => sids.includes(m.session)).map(([id]) => "matches/" + id), ...sids.map((id) => "sessions/" + id)];
  if (await w(async () => {
    for (const t2 of targets) await S.store.del(t2);
  }, "연습 데이터를 모두 지움.")) {
    S.mmPick = null;
    if (sids.includes(S.sid)) S.sid = null;
    S.planSel = null;
    render();
  }
}
async function clearSample() {
  if (!confirm("샘플 데이터(가상 회원, 경기, 기록)를 모두 지울까요? 직접 입력한 데이터는 남음.")) return;
  const sids = Object.entries(S.sessions).filter(([, s]) => s.sample).map(([id]) => id);
  const targets = [
    ...Object.entries(S.events).filter(([, e]) => e.sample || sids.includes(e.session)).map(([id]) => "events/" + id),
    ...Object.entries(S.matches).filter(([, m]) => m.sample || sids.includes(m.session)).map(([id]) => "matches/" + id),
    ...sids.map((id) => "sessions/" + id),
    ...Object.entries(S.players).filter(([, p]) => p.sample).map(([id]) => "players/" + id),
    ...Object.entries(S.contacts || {}).filter(([, c]) => c.sample).map(([id]) => "contacts/" + id)
  ];
  const ok = await w(async () => {
    for (let i = 0; i < targets.length; i += 12) await Promise.all(targets.slice(i, i + 12).map((p) => S.store.del(p)));
  });
  if (ok) toast(`샘플 데이터 ${targets.length}건을 지움.`);
}
const vtClone = (d) => d == null ? null : JSON.parse(JSON.stringify(d));
function vtKind(p, d) {
  if (!S.vt) return null;
  p = String(p || "");
  const ms = /^sessions\/([^/]+)(\/.*)?$/.exec(p);
  if (ms && ms[1] === S.vt.sid) return ms[2] ? "sub" : "sess";
  if (/^(pres\/|accessLog)/.test(p)) return "pass";
  const mm = /^(matches|events)(?:\/(.+))?$/.exec(p);
  if (mm) {
    const id = mm[2], box = mm[1] === "matches" ? S.vt.m : S.vt.e;
    if (d?.session === S.vt.sid || id && (box[id] || id.startsWith(S.vt.sid))) return mm[1][0];
  }
  return "drop";
}
function vtGet(k, p) {
  const id = p.split("/").pop();
  if (k === "sess") return S.vt.doc;
  if (k === "m" || k === "e") return S.vt[k][id];
  return S.vt.col[p.slice(0, p.lastIndexOf("/"))]?.[id];
}
function vtPut(k, p, d) {
  var _a;
  const id = p.split("/").pop();
  const cl = vtClone(d);
  if (k === "sess") {
    if (!cl) {
      vtEnd();
      return;
    }
    S.vt.doc = cl;
    S.sessions[S.vt.sid] = cl;
  } else if (k === "m" || k === "e") {
    const live = { ...k === "m" ? S.matches : S.events };
    if (cl) {
      S.vt[k][id] = cl;
      live[id] = cl;
    } else {
      delete S.vt[k][id];
      delete live[id];
    }
    if (k === "m") S.matches = live;
    else S.events = live;
  } else {
    const c = p.slice(0, p.lastIndexOf("/"));
    const o = (_a = S.vt.col)[c] || (_a[c] = {});
    if (cl) o[id] = cl;
    else delete o[id];
    vtNotify(c);
  }
  renderSoon();
}
function vtList(c) {
  return Object.entries(S.vt?.col[c] || {}).map(([id, d]) => ({ id, ...vtClone(d) }));
}
function vtNotify(c) {
  for (const [cb, opt] of S.vt?.w[c] || []) {
    let L = vtList(c);
    if (opt?.order) L = L.sort((a, b) => (a[opt.order] || 0) - (b[opt.order] || 0)).slice(-(opt.limit || 100));
    try {
      cb(L);
    } catch (e) {
      console.error(e);
    }
  }
}
function vtDrop() {
  if (Date.now() - (S.vtToast || 0) > 2500 && Date.now() - (S.lastTap || 0) < 1500) {
    S.vtToast = Date.now();
    toast("가상 테스트 중이라 실제 데이터에는 저장하지 않음.");
  }
}
function vtPatch(d, ops) {
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const at = (path) => {
    const ks = path.split(".");
    let o = d;
    for (let i = 0; i < ks.length - 1; i++) {
      if (o[ks[i]] == null || typeof o[ks[i]] !== "object") o[ks[i]] = {};
      o = o[ks[i]];
    }
    return [o, ks[ks.length - 1]];
  };
  Object.entries(ops.set || {}).forEach(([k, v]) => {
    const [o, key] = at(k);
    o[key] = v;
  });
  Object.entries(ops.union || {}).forEach(([k, v]) => {
    const [o, key] = at(k);
    const arr = Array.isArray(o[key]) ? o[key] : [];
    v.forEach((x) => {
      if (!arr.some((y) => eq(x, y))) arr.push(x);
    });
    o[key] = arr;
  });
  Object.entries(ops.remove || {}).forEach(([k, v]) => {
    const [o, key] = at(k);
    if (Array.isArray(o[key])) o[key] = o[key].filter((y) => !v.some((x) => eq(x, y)));
  });
  return d;
}
function vtWrap() {
  const st = S.store;
  if (!st || st.__vt) return;
  st.__vt = 1;
  const W = (m, fn) => {
    const f = st[m];
    if (typeof f !== "function") return;
    st[m] = (...a) => {
      const k = vtKind(a[0], m === "set" || m === "add" ? a[1] : null);
      if (!k || k === "pass" || k === "drop" && (m === "get" || m === "query" || m === "watchCol")) return f.apply(st, a);
      return fn(k, ...a);
    };
  };
  W("set", async (k, p, d) => {
    if (k === "drop") return vtDrop();
    vtPut(k, p, d);
  });
  W("update", async (k, p, d) => {
    if (k === "drop") return vtDrop();
    const cur2 = vtGet(k, p);
    if (!cur2) throw Object.assign(new Error("not-found"), { code: "not-found" });
    const n = vtClone(cur2);
    for (const [kk, v] of Object.entries(d)) setDotted(n, kk, v);
    vtPut(k, p, n);
  });
  W("add", async (k, p, d) => {
    const id = "vt" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (k === "drop") {
      vtDrop();
      return id;
    }
    vtPut(k, p + "/" + id, d);
    return id;
  });
  W("del", async (k, p) => {
    if (k === "drop") return vtDrop();
    vtPut(k, p, null);
  });
  W("txn", async (k, p, fn) => {
    if (k === "drop") {
      vtDrop();
      return;
    }
    const nd = fn(vtClone(vtGet(k, p)));
    if (nd == null) throw new Error("aborted");
    vtPut(k, p, nd);
  });
  W("patch", async (k, p, ops) => {
    if (k === "drop") return vtDrop();
    const cur2 = vtGet(k, p);
    if (!cur2) throw Object.assign(new Error("not-found"), { code: "not-found" });
    vtPut(k, p, vtPatch(vtClone(cur2), ops));
  });
  W("get", async (k, p) => vtClone(vtGet(k, p)));
  W("query", async (k, p, where) => {
    const L = k === "m" || k === "e" ? Object.entries(S.vt[k]).map(([id, d]) => ({ id, ...vtClone(d) })) : vtList(p);
    return L.filter((d) => (where || []).every(([f, op, v]) => op === "==" ? d[f] === v : op === ">=" ? d[f] >= v : true));
  });
  W("watchCol", (k, p, cb, opt) => {
    var _a;
    if (k !== "sub") return () => {
    };
    const ent = [cb, opt];
    ((_a = S.vt.w)[p] || (_a[p] = [])).push(ent);
    setTimeout(() => vtNotify(p), 0);
    const vt = S.vt;
    return () => {
      const a = vt.w[p] || [];
      const i = a.indexOf(ent);
      if (i >= 0) a.splice(i, 1);
    };
  });
  {
    const q = st.query;
    if (typeof q === "function") st.query = (p, where) => {
      if (S.vt && (p === "matches" || p === "events") && (where || []).some((w2) => w2[0] === "session" && w2[2] === S.vt.sid)) return Promise.resolve(Object.entries(S.vt[p[0]]).map(([id, d]) => ({ id, ...vtClone(d) })));
      return q.call(st, p, where);
    };
  }
  {
    const sf = st.stamp;
    if (typeof sf === "function") st.stamp = () => S.vt ? Date.now() : sf.call(st);
  }
}
function vtStart(kind) {
  if (S.vt) vtEnd(true);
  const r = vtDoc(kind);
  if (!r) return;
  const [d, doc] = r;
  S.vt = { sid: d, kind, doc, m: {}, e: {}, col: {}, w: {} };
  S.sessions[d] = doc;
  S.sid = d;
  S.planSel = d;
  S.dIn = null;
  S.sheet = null;
  if (kind === "mm") {
    S.mmPick = d;
    S.tab = "mm";
  } else {
    S.tab = "run";
    S.step = SIM[kind][1];
  }
  try {
    S.unsubChat && S.unsubChat();
  } catch {
  }
  S.unsubChat = null;
  S.chat = [];
  S.chatSid = null;
  watchChat();
  toast(`가상 테스트 시작: ${kind === "mm" ? "경기모드" : SIM[kind][0]}. 저장되지 않음.`);
  render();
  window.scrollTo(0, 0);
}
function vtEnd(quiet) {
  const v = S.vt;
  if (!v) return;
  Object.keys(v.m).forEach((id) => {
    try {
      whOff(id, true);
    } catch {
    }
    try {
      const m = S.matches[id];
      if (m && CAP()?.LocalNotifications) nativeSchedule({ ...m, id }, timing(S.sessions[v.sid] || {}), false);
    } catch {
    }
    delete S.schedSig?.[id];
  });
  if (S.mmSid === v.sid) S.mmSid = null;
  if (S.fs) {
    try {
      fsExit();
    } catch {
    }
    S.fs = false;
  }
  if (S.openMatch && v.m[S.openMatch]) S.openMatch = null;
  S.vt = null;
  delete S.sessions[v.sid];
  const M0 = { ...S.matches }, E0 = { ...S.events };
  Object.keys(v.m).forEach((id) => delete M0[id]);
  Object.keys(v.e).forEach((id) => delete E0[id]);
  S.matches = M0;
  S.events = E0;
  if (S.sid === v.sid) {
    S.sid = null;
    try {
      S.unsubChat && S.unsubChat();
    } catch {
    }
    S.unsubChat = null;
    S.chat = [];
    S.chatSid = null;
  }
  if (S.mmPick === v.sid) S.mmPick = null;
  S.step = null;
  S.dIn = null;
  S.sheet = null;
  if (!quiet) {
    S.tab = S.admin ? "settings" : "mhome";
    S.setv = "practice";
    toast("가상 테스트를 끝냄.");
    render();
    window.scrollTo(0, 0);
  }
}
function vtBar() {
  let b = document.getElementById("vtbar");
  if (!S.vt) {
    b && b.remove();
    document.body.classList.remove("vt-on");
    return;
  }
  if (!b) {
    b = document.createElement("div");
    b.id = "vtbar";
    document.body.appendChild(b);
  }
  document.body.classList.add("vt-on");
  const n = S.vt.kind === "mm" ? "경기모드" : SIM[S.vt.kind][0];
  const html = `<span>🧪<br>가상<br>테스트</span><small>${n} · 저장 안 됨</small><button data-act="vtend" aria-label="가상 테스트 끝내기">끝내기</button>`;
  if (b.innerHTML !== html) b.innerHTML = html;
}
const TIER = ["0순위", "1순위", "2순위", "3순위", "4순위"];
const GUEST_LAST_FROM = "2026-12-22";
function guestLast(s, pid) {
  return !!pid && String(s?.date || "") >= GUEST_LAST_FROM && mstatus(S.players[pid]) === "guest";
}
const tierCls = (t2) => "t" + Math.min(t2, 3);
const tsMs = (v) => v == null ? null : typeof v === "number" ? v : v.toMillis ? v.toMillis() : v.seconds ? v.seconds * 1e3 + (v.nanoseconds || 0) / 1e6 : +v;
function qTime(d) {
  const v = d.at;
  const a = v && v.seconds != null ? v.seconds * 1e3 + (v.nanoseconds || 0) / 1e6 : tsMs(v);
  return a ?? (+d.tap || 0);
}
function queueApps(s) {
  const q = S.q?.[s?.date];
  if (!q) return [];
  const open = s.applyOpen ? new Date(s.applyOpen).getTime() : null, close = s.applyClose ? new Date(s.applyClose).getTime() : null;
  return Object.entries(q).map(([id, d]) => ({ k: "q" + id, q: id, pid: d.pid || null, uid: d.uid, at: qTime(d), srv: true })).filter((a) => (!open || a.at >= open) && (!close || a.at <= close));
}
function ensureQueues() {
  if (!S.store) return;
  S.qUn ?? (S.qUn = {});
  S.q ?? (S.q = {});
  const want = new Set(Object.keys(S.sessions).filter((id) => ["apply", "captain"].includes(S.sessions[id].stage) && id >= today()));
  for (const id of Object.keys(S.qUn)) if (!want.has(id)) {
    try {
      S.qUn[id]();
    } catch {
    }
    delete S.qUn[id];
    delete S.q[id];
  }
  for (const id of want) if (!S.qUn[id]) S.qUn[id] = S.store.watchCol(sp(id) + "/q", (docs) => {
    const o = {};
    docs.forEach((d) => {
      const { id: di, ...r } = d;
      o[di] = r;
    });
    S.q[id] = o;
    renderSoon();
  }, { est: true }, () => {
  });
}
function appsOf(s) {
  const qa = queueApps(s);
  if (qa.length) {
    const qp = new Set(qa.map((a) => a.pid).filter(Boolean));
    const base = Array.isArray(s.apps) ? s.apps : appsOf0(s).filter((a) => !qp.has(a.pid));
    return appsOf0({ ...s, apps: [...base, ...qa] });
  }
  return appsOf0(s);
}
function appsOf0(s) {
  if (Array.isArray(s.apps)) {
    const seen2 = /* @__PURE__ */ new Set();
    return s.apps.filter((a) => a && typeof a === "object").map((a, i) => ({ a, i })).sort((x, y) => (x.a.at || 0) - (y.a.at || 0) || x.i - y.i).map((x) => x.a).filter((a) => {
      if (!a.pid) return true;
      if (seen2.has(a.pid)) return false;
      seen2.add(a.pid);
      return true;
    }).map((a, i) => ({ a, i })).sort((x, y) => {
      const O = s.appOrder;
      if (!Array.isArray(O) || !O.length) return x.i - y.i;
      const rx = O.indexOf(x.a.k), ry = O.indexOf(y.a.k);
      return (rx < 0 ? O.length + x.i : rx) - (ry < 0 ? O.length + y.i : ry);
    }).map((x) => x.a);
  }
  return [...s.applicants || [], ...s.waitlist || []].map((pid, i) => ({ k: "L" + i, pid, at: 0 }));
}
function rosterOf(id) {
  const x = S.sessions[id];
  if (!x) return [];
  const tp = KEYS.flatMap((k) => teamPlayers(x, k));
  if (tp.length) return tp;
  if ((x.applicants || []).length) return x.applicants.filter((p) => S.players[p]);
  if (x.stage === "apply" && x.applyClose && nowS() >= dt(x.applyClose).getTime() && hasApps(x)) {
    try {
      return classify(x).sel.map((r) => r.pid);
    } catch {
    }
  }
  return [];
}
function prevSessionId(s) {
  const ids = Object.keys(S.sessions).filter((id) => id < s.date && (!isBase(s) || isBase(S.sessions[id]))).sort().reverse();
  return ids.find((id) => rosterOf(id).length) || null;
}
const OPS_RULE_AT = "2026-11-29T00:00";
function opsAuto(s) {
  return !!(s && s.applyOpen && s.applyOpen < OPS_RULE_AT);
}
function opsLocked(s) {
  return false;
}
function staffSet(s) {
  return /* @__PURE__ */ new Set([...s.p0 || [], ...opsAuto(s) ? s.ops || [] : []]);
}
function autoIds(s) {
  return opsAuto(s) ? [.../* @__PURE__ */ new Set([...s.ops || []])].filter((id) => S.players[id]) : [];
}
function opsPool(s) {
  const L = s.stage === "apply" && hasApps(s) ? classify(s).sel.map((r) => r.pid) : s.applicants || [];
  return [...new Set(L)].filter((p) => p && S.players[p]);
}
function opsPickChips(s) {
  const P = opsPool(s);
  if (!P.length) return "";
  const on = new Set(s.ops || []);
  return `<div class="opchips" role="group" aria-label="참가자에서 고르기">${P.map((p) => `<button type="button" class="chip ${on.has(p) ? "on" : ""}" data-act="opspick" data-id="${p}" aria-pressed="${on.has(p)}">${esc(pname(p))}</button>`).join("")}</div>`;
}
function roleOf(s, id) {
  return (s.p0 || []).includes(id) ? "구장 예약자" : (s.ops || []).includes(id) ? "경기 운영자" : "";
}
async function namesToIds(txt) {
  const out = [];
  for (const nm of (txt || "").split(/[,，、\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const id = await ensurePlayer(nm);
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}
function idsToNames(ids) {
  return (ids || []).map((id) => S.players[id]?.name).filter(Boolean).join(", ");
}
const CL_CACHE = /* @__PURE__ */ new WeakMap();
function classify(s) {
  const key = S.q?.[s?.date];
  const c = s && CL_CACHE.get(s);
  if (c && c.q === key && c.p === S.players && c.ss === S.sessions && c.m === S.matches) return c.r;
  const r = classify0(s);
  if (s) CL_CACHE.set(s, { q: key, p: S.players, ss: S.sessions, m: S.matches, r });
  return r;
}
function classify0(s) {
  const apps = appsOf(s);
  const prev = prevSessionId(s);
  const played = prev ? new Set(rosterOf(prev)) : null;
  const staff = staffSet(s);
  const late = lateSet(s);
  const base = isBase(s);
  const applied = new Set(apps.map((a) => a.pid).filter(Boolean));
  const autos = (base ? autoIds(s) : []).filter((id) => !applied.has(id)).map((id) => ({ k: "auto-" + id, pid: id, auto: true, n: 0, tier: 0 }));
  const ov = base && s.tierOv || {};
  const rows = [...autos, ...apps.map((a, i) => {
    const t0 = !base ? guestLast(s, a.pid) ? 4 : a.pid && late.has(a.pid) ? 3 : 2 : a.tier != null ? a.tier : !a.pid ? 2 : staff.has(a.pid) ? 0 : guestLast(s, a.pid) ? 4 : late.has(a.pid) ? 3 : played && !played.has(a.pid) ? 1 : 2;
    const o = ov[a.k];
    const has = base && [0, 1, 2, 3, 4].includes(o);
    return { ...a, n: i + 1, tier0: t0, tierOv: has, tier: has ? o : t0 };
  })];
  const lp = prevAnyId(s);
  const fd = (id) => id ? `${+id.slice(5, 7)}/${+id.slice(8, 10)}` : "";
  const why0 = (r) => {
    if (r.auto) return "이 경기 경기 운영자라 자동으로 신청되고 0순위.";
    if (!base) return guestLast(s, r.pid) ? "게스트라서 회원 다음, 맨 뒤로 밀림." : r.pid && late.has(r.pid) ? `직전 경기(${fd(lp)})에서 신청 마감 후 취소해서 맨 뒤로 밀림.` : "이 구장은 순위 없이 신청한 순서대로 선발함.";
    if (!r.pid) return "이름을 아직 넣지 않아 선착순(2순위)으로 봄.";
    if (staff.has(r.pid)) return (s.p0 || []).includes(r.pid) ? "이 경기 구장 예약자이고 직접 신청해서 0순위. 정원과 상관없이 선발됨." : "이 경기 경기 운영자라 0순위. 정원과 상관없이 선발됨.";
    if (guestLast(s, r.pid)) return "게스트라서 4순위(회원 다음, 맨 뒤).";
    if (late.has(r.pid)) return `직전 경기(${fd(lp)})에서 신청 마감 후 취소해서 3순위(회원 중 맨 뒤).`;
    if (!prev) return "직전 용산 경기 기록이 없어 선착순(2순위).";
    return played.has(r.pid) ? `직전 용산 경기(${fd(prev)})에 참가해서 선착순(2순위).` : `직전 용산 경기(${fd(prev)})에 참가하지 않아 1순위.`;
  };
  rows.forEach((r) => {
    r.why0 = why0(r);
    r.why = r.tierOv ? `운영진이 ${TIER[r.tier]}로 직접 정함. (자동 계산이면 ${TIER[r.tier0]}: ${r.why0})` : r.why0;
  });
  const cap = s.capacity || Infinity;
  const sel = /* @__PURE__ */ new Set();
  for (const t2 of [0, 1, 2, 3, 4]) for (const r of rows) if (r.tier === t2 && (t2 === 0 && base || sel.size < cap)) sel.add(r.k);
  rows.forEach((r) => r.sel = sel.has(r.k));
  const wait = rows.filter((r) => !r.sel).sort((a, b) => a.tier - b.tier || a.n - b.n);
  wait.forEach((r, i) => r.wn = i + 1);
  return { rows, sel: rows.filter((r) => r.sel).sort((a, b) => a.tier - b.tier || a.n - b.n), wait, prev, base };
}
function appTotal(s) {
  const c = appCounts(s);
  return c.sel + c.wait;
}
function hasApps(s) {
  return Array.isArray(s.apps) || autoIds(s).length > 0 || queueApps(s).length > 0;
}
function appCounts(s) {
  if (!hasApps(s) || s.stage !== "apply") return { sel: (s.applicants || []).length, wait: (s.waitlist || []).length };
  const c = classify(s);
  return { sel: c.sel.length, wait: c.wait.length };
}
function myApp(s) {
  const uid = myUid(), me = myPid();
  return appsOf(s).find((a) => me ? a.pid === me || !a.pid && a.uid && a.uid === uid : !a.pid && a.uid && a.uid === uid) || (me && autoIds(s).includes(me) ? { k: "auto-" + me, pid: me, auto: true } : null);
}
function applyState(s) {
  const me0 = myPid();
  if (me0 && s.stage === "apply" && isBase(s) && autoIds(s).includes(me0)) return { k: "in", auto: true, tier: 0, role: roleOf(s, me0) };
  const a = myApp(s);
  if (!a) return { k: "none" };
  if (s.stage !== "apply") {
    if ((s.applicants || []).includes(a.pid)) return { k: "in", tier: null };
    return { k: "wait", n: (s.waitlist || []).indexOf(a.pid) + 1 };
  }
  const r = classify(s).rows.find((x) => x.k === a.k);
  if (!r) return { k: "none" };
  return r.sel ? { k: "in", tier: r.tier, n: r.n, noname: !a.pid, key: a.k, auto: !!r.auto, role: roleOf(s, a.pid) } : { k: "wait", n: r.wn, order: r.n, tier: r.tier, noname: !a.pid, key: a.k };
}
function cdTxt(ms) {
  if (!(ms > 0)) return "00:00:00";
  const s = Math.ceil(ms / 1e3), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  return d ? `${d}일 ${p2(h)}:${p2(m)}:${p2(x)}` : `${p2(h)}:${p2(m)}:${p2(x)}`;
}
function apListBtn(s) {
  return `<button class="aplist" data-act="applist" data-id="${s.date}"><small>신청 현황</small><b>${appTotal(s)}${s.capacity ? `<em>/${s.capacity}</em>` : ""}</b><i>보기 ›</i></button>`;
}
function applyBox(s, compact, inHero) {
  const st = sStatus(s);
  const a = applyState(s);
  const c = appCounts(s);
  const nameBtn = a.noname ? `<button class="btn sm primary" data-act="appname" data-id="${s.date}">이름 입력하기</button>` : "";
  if (st.k === "soon") {
    const om = new Date(s.applyOpen).getTime();
    const od = new Date(om);
    const sameDay = od.toDateString() === new Date(nowS()).toDateString();
    return `<div class="apbig soon"><div class="aptop">${sameDay ? `<small>신청 오픈까지</small><b class="apcd" data-cd="${om}">${cdTxt(om - nowS())}</b>` : `<small>신청 오픈</small><b class="apcd apday">${od.getMonth() + 1}.${od.getDate()} (${DOW[od.getDay()]}) ${p2(od.getHours())}:${p2(od.getMinutes())}</b>`}</div><button class="applybtn soonbtn" disabled>${(s.applyOpen || "").slice(11, 16)} Open${s.capacity ? ` · 정원 ${s.capacity}명` : ""}</button></div>`;
  }
  if (a.k === "in" && a.auto) return `<div class="applied"><span>✓ 자동 신청 · 0순위<small>${a.role}(으)로 자동 참가 신청돼 있음. 빠지려면 운영진에게 ${a.role} 해제를 요청하기.</small></span></div>${(() => {
    const x = parkBox(s) + dutyBox(s);
    return x ? `<div class="extras">${x}</div>` : "";
  })()}`;
  const canLate = !a.auto && st.k !== "open" && (s.draftStatus || "ready") === "ready" && ["apply", "captain"].includes(s.stage);
  if (a.k === "in" && a.n && !a.noname) return `<div class="apbig done"><div class="apno"><b>${a.n}</b><small>번째</small></div><div class="apinfo2"><b>신청 완료${a.tier != null && isBase(s) ? ` · <button class="tierlink" data-act="tierwhy" title="순위 사유 보기">${TIER[a.tier]} ⓘ</button>` : ""}</b><small>${st.k === "open" ? "정원 안에 들어옴" : "이번 경기 참가자"}</small>${st.k === "open" ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">신청 취소</button>` : canLate ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">참가 취소</button>` : ""}</div>${inHero ? "" : apListBtn(s)}</div>${(() => {
    const x = parkBox(s) + dutyBox(s);
    return x ? `<div class="extras">${x}</div>` : "";
  })()}`;
  if (a.k === "in") return `<div class="applied"><span>✓ 신청 완료${a.tier != null && isBase(s) ? ` · <button class="tierlink" data-act="tierwhy" title="순위 사유 보기">${TIER[a.tier]} ⓘ</button>` : ""}<small>${a.noname ? `${a.n}번째 신청 순번을 확보함. 이름을 입력하기!` : a.n ? `${a.n}번째로 신청함` : "이번 경기 참가자"}</small></span>${nameBtn}${st.k === "open" ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">취소</button>` : canLate ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">참가 취소</button>` : ""}</div>${a.noname ? "" : (() => {
    const x = parkBox(s) + dutyBox(s);
    return x ? `<div class="extras">${x}</div>` : "";
  })()}`;
  if (a.k === "wait") {
    const canW = st.k !== "done";
    if (!a.noname) return `<div class="apbig done wait"><div class="apno"><b>${a.n}</b><small>대기</small></div><div class="apinfo2"><b>대기 신청${a.tier != null && isBase(s) && s.stage === "apply" ? ` · <button class="tierlink" data-act="tierwhy" title="순위 사유 보기">${TIER[a.tier]} ⓘ</button>` : ""}</b><small>${st.k === "open" ? "자리가 나면 자동으로 선발됨" : "자리가 나면 운영진이 알림"}</small>${canW ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">${st.k === "open" ? "취소" : "대기 취소"}</button>` : ""}</div>${inHero ? "" : apListBtn(s)}</div>${(() => {
      const x = parkBox(s) + dutyBox(s);
      return x ? `<div class="extras">${x}</div>` : "";
    })()}`;
    return `<div class="applied wait"><span>대기 ${a.n}번${a.tier != null && isBase(s) && s.stage === "apply" ? ` · ${TIER[a.tier]}` : ""}<small>${a.noname ? "이름을 입력하기!" : st.k === "open" ? "자리가 나면 자동으로 선발됨" : "신청 마감. 자리가 나면 운영진이 알림"}</small></span>${nameBtn}${canW ? `<button class="btn sm" data-act="applycancel" data-id="${s.date}">${st.k === "open" ? "취소" : "대기 취소"}</button>` : ""}</div>${a.noname ? "" : (() => {
      const x = parkBox(s) + dutyBox(s);
      return x ? `<div class="extras">${x}</div>${ibm(`대기 중에도 미리 신청해 둘 수 있음. 선발되면 주차 추첨·당번 후보에 자동으로 들어감.`)}` : "";
    })()}`;
  }
  if (st.k !== "open") return "";
  const full = s.capacity && c.sel >= s.capacity;
  const cap = s.capacity || 0;
  const left = Math.max(0, cap - c.sel);
  const cm = s.applyClose ? new Date(s.applyClose).getTime() : 0;
  const seats = cap && cap <= 40 ? `<div class="apseats" role="img" aria-label="정원 ${cap}자리 중 ${Math.min(cap, c.sel)}자리 찼음" style="--n:${cap}">${Array.from({ length: cap }, (_, i) => `<i class="${i < c.sel ? "on" : ""}"></i>`).join("")}</div>` : "";
  return `<div class="apbig open"><div class="aptop"><div class="apnums"><div><small>지금 신청</small><b>${c.sel}${cap ? `<em> / ${cap}</em>` : ""}</b></div><div class="r"><small>${full ? "대기" : "남은 자리"}</small><b class="${full ? "w" : "g"}">${full ? c.wait : left}</b></div></div>${seats}</div><button class="btn primary block applybtn cta" data-act="apply" data-id="${s.date}" ${S.applyBusy === s.date ? 'disabled aria-busy="true"' : ""}>${S.applyBusy === s.date ? "신청 저장 중…" : `<span>${full ? "대기 신청하기" : "경기 신청하기"}</span><small>누르는 순간 순번이 정해짐</small>`}</button><div class="apfoot">${cm ? `<span>마감 ${fmtDT(s.applyClose)}</span><span>남은 시간 <b data-cd="${cm}">${cdTxt(cm - nowS())}</b></span>` : ""}</div></div>`;
}
async function fixEarly(sid, qp, doc) {
  const open = S.sessions[sid]?.applyOpen ? new Date(S.sessions[sid].applyOpen).getTime() : 0;
  if (!open) return;
  for (let i = 0; i < 4; i++) {
    let at = null;
    try {
      at = tsMs((await S.store.get(qp))?.at);
    } catch {
      return;
    }
    if (at == null || at >= open) return;
    await new Promise((r) => setTimeout(r, Math.min(1500, open - at + 5)));
    try {
      await S.store.set(qp, { ...doc, at: S.store.stamp() });
    } catch {
      return;
    }
  }
}
async function doApply(sid, cancel) {
  if (isMaster()) {
    toast("마스터 계정은 신청 기록을 남기지 않음.");
    return;
  }
  if (isTest()) {
    toast("테스트 계정은 보기만 할 수 있음. 신청은 저장되지 않음.");
    return;
  }
  const tap0 = S.applyTap && Date.now() - S.applyTap.local < 2e3 ? S.applyTap.srv : nowS();
  S.applyTap = null;
  const s = S.sessions[sid];
  if (!s) {
    toast("경기 정보를 찾지 못함. 화면을 새로고침하기.");
    return;
  }
  if (cancel) {
    const mine = myApp(s);
    if (!mine) return;
    if (mine.auto) {
      toast("자동 신청은 운영진에게 말하기.");
      return;
    }
    await cancelApp(sid, mine.pid, mine.k, false);
    return;
  }
  if (S.applyBusy && Date.now() - S.applyBusyAt < 2e4) return;
  const st = sStatus(s);
  if (st.k === "soon") {
    toast(`신청 전 · ${fmtDT(s.applyOpen)} Open`);
    return;
  }
  if (st.k !== "open" || s.stage !== "apply") {
    toast("신청 마감.");
    return;
  }
  if (myApp(s) && !myApp(s).auto) {
    toast("이미 신청돼 있음.");
    return;
  }
  const uid = myUid(), pid = myPid();
  const entry = { k: rand() + rand(), pid: pid || null, uid, at: tap0 };
  S.applyBusy = sid;
  S.applyBusyAt = Date.now();
  document.querySelectorAll(`[data-act="apply"][data-id="${sid}"]`).forEach((b) => {
    b.disabled = true;
    b.setAttribute("aria-busy", "true");
    b.textContent = "신청 저장 중…";
  });
  setTimeout(render, 80);
  let ok = false, err = null, slow = false;
  try {
    if (S.store.stamp) {
      const qid = pid || uid;
      const qp = sp(sid) + "/q/" + qid;
      const doc = { pid: pid || null, uid, at: S.store.stamp(), tap: entry.at };
      const pr = S.q?.[sid] && !S.q[sid][qid] ? S.store.set(qp, doc) : S.store.txn(qp, (d) => d ? null : doc);
      try {
        await withTimeout(pr, 9e3);
        ok = true;
        await fixEarly(sid, qp, doc);
      } catch (e) {
        if (String(e?.message) === "aborted") {
          ok = true;
        } else if (String(e?.code).includes("deadline")) {
          slow = true;
          pr.then(() => {
            toast("신청이 저장됨!");
            render();
          }).catch((e2) => {
            if (String(e2?.message) !== "aborted") toast(errMsg(e2).replace(/\.$/, "") + ". 신청이 저장되지 않음. 다시 누르기.");
          });
        } else err = e;
      }
    } else if (Array.isArray(s.apps)) {
      const pr = S.store.patch(sp(sid), { union: { apps: [entry] } });
      try {
        await withTimeout(pr, 9e3);
        ok = true;
      } catch (e) {
        if (String(e?.code).includes("deadline")) {
          slow = true;
          pr.then(() => {
            toast("신청이 저장됨!");
            render();
          }).catch((e2) => toast(errMsg(e2).replace(/\.$/, "") + ". 신청이 저장되지 않음. 다시 누르기."));
        } else err = e;
      }
    } else {
      await S.store.txn(sp(sid), (d) => {
        if (!d) return null;
        const apps = appsOf(d);
        if (apps.some((a) => pid ? a.pid === pid : !a.pid && a.uid === uid)) return null;
        d.apps = [...apps, entry];
        return d;
      });
      ok = true;
    }
  } catch (e) {
    if (String(e?.message) !== "aborted") err = e;
    else ok = true;
  } finally {
    S.applyBusy = null;
  }
  render();
  if (ok) {
    const s2 = S.sessions[sid] || s;
    const cur2 = appsOf(s2);
    const mineNow = cur2.find((a) => pid ? a.pid === pid : a.uid === uid);
    const pos = mineNow ? cur2.indexOf(mineNow) + 1 : appsOf0({ apps: [...cur2, entry] }).findIndex((a) => a.k === entry.k) + 1;
    toast(pos > 0 ? `${pos}번째 신청 순번을 확보함!` : "신청함!");
    if (!pid) {
      S.sheet = { type: "appname", sid, key: S.store.stamp ? "q" + uid : entry.k };
      render();
    }
    return;
  }
  if (slow) {
    toast("연결이 느려서 저장을 기다리고 있음. 앱을 닫지 말고 잠시만 기다리기.");
    return;
  }
  console.error(err);
  toast(errMsg(err).replace(/\.$/, "") + ". 신청이 저장되지 않음. 다시 누르기.");
}
async function setAppName(sid, key, name) {
  name = name.replace(/\(\s*게(스트)?\s*\)/g, "").trim().slice(0, 20);
  if (!name) return false;
  let pid = findPlayer(name);
  if (!pid && !S.admin) {
    toast("회원 명단에 없는 이름.");
    return false;
  }
  if (!pid) {
    if (!confirm(`"${name}" 이름이 회원 명단에 없음. 새 회원으로 등록할까요?`)) return false;
    pid = await S.store.add("players", { name, guest: false, status: "active", createdAt: Date.now() });
    S.players[pid] = { name };
  }
  let merged = false;
  if (String(key).startsWith("q") && S.q?.[sid]?.[key.slice(1)]) {
    const qid = key.slice(1);
    const all = appsOf(S.sessions[sid]);
    const me = all.findIndex((a) => a.k === key);
    const j = all.findIndex((a) => a.pid === pid && a.k !== key);
    const ok2 = await w(async () => {
      if (j >= 0 && j < me) {
        await S.store.del(sp(sid) + "/q/" + qid);
        merged = true;
        return;
      }
      await S.store.update(sp(sid) + "/q/" + qid, { pid });
      if (j >= 0) {
        const o = all[j];
        if (o.q) await S.store.del(sp(sid) + "/q/" + o.q);
        else await S.store.patch(sp(sid), { remove: { apps: (S.sessions[sid].apps || []).filter((a) => a && a.k === o.k) } });
        merged = true;
      }
    });
    if (ok2) {
      if (!S.admin) {
        S.me = name;
        save("me", name);
      }
      toast(merged ? "이미 신청된 이름이라 앞선 순번 하나로 합침." : `${name} 이름으로 신청됨.`);
    }
    return ok2;
  }
  const ok = await w(() => S.store.txn(sp(sid), (d) => {
    if (!d) return null;
    const apps = appsOf(d);
    const i = apps.findIndex((a) => a.k === key);
    if (i < 0) return null;
    const j = apps.findIndex((a) => a.pid === pid && a.k !== key);
    if (j >= 0) {
      if (j < i) {
        apps.splice(i, 1);
      } else {
        apps[i] = { ...apps[i], pid };
        apps.splice(j, 1);
      }
      merged = true;
    } else apps[i] = { ...apps[i], pid };
    d.apps = apps;
    return d;
  }));
  if (ok) {
    if (!S.admin) {
      S.me = name;
      save("me", name);
    }
    toast(merged ? "이미 신청된 이름이라 앞선 순번 하나로 합침." : `${name} 이름으로 신청됨.`);
  }
  return ok;
}
const STAGE_BACK = { apply: "신청 단계", captain: "주장 지정 단계" };
function resetBar(s) {
  if (!S.admin || !s) return "";
  const rb = draftRestoreBar(s);
  const cur0 = stageIdx(s.stage);
  const opts = ["apply", "captain"].filter((st) => stageIdx(st) < cur0);
  if (!opts.length || s.stage === "match") return rb;
  return rb + `<div class="panel pad resetbar"><b>↺ 이전 단계로 되돌리기</b>${ibm(`${opts.includes("captain") ? "주장 지정 단계로 되돌리면 드래프트(팀 색·순번·지명)가 지워지고 주장은 그대로 남음. " : ""}신청 단계로 되돌리면 주장 지정과 드래프트가 모두 지워지고, 신청자 명단을 다시 고칠 수 있음. 신청 기록 자체는 지워지지 않음.`)}<div class="row">${opts.slice().reverse().map((st) => `<button class="btn sm${st === "apply" ? " danger" : ""}" data-act="stageback" data-v="${st}">${STAGE_BACK[st]}로 되돌리기</button>`).join("")}</div></div>`;
}
async function stageBack(st) {
  const s = cur();
  if (!s || !STAGE_BACK[st] || stageIdx(st) >= stageIdx(s.stage)) return;
  if (sessMatches(s.date).length) {
    toast("경기 대진이 이미 만들어져 있음. 경기진행 화면에서 대진을 먼저 삭제하기.");
    return;
  }
  if (!confirm(st === "apply" ? "신청 단계로 되돌릴까요?\n주장 지정·드래프트(팀 색, 순번, 지명, 팀 구성)가 모두 지워지고 신청자 명단을 다시 고칠 수 있음." : "주장 지정 단계로 되돌릴까요?\n드래프트(팀 색, 순번, 지명, 팀 구성)가 지워지고 주장은 그대로 남음.")) return;
  const clear = { ...bakPatch(s), draftStatus: "ready", picks: [], pending: null, ladder: null, cardgame: null, order: [...TK(s)], room: null, teams: Object.fromEntries(KEYS.map((k) => [k, { players: [], colorName: null }])), stage: st };
  if (st === "apply") Object.assign(clear, { captains: { A: null, B: null, C: null }, captainTokens: { A: null, B: null, C: null } });
  if (await w(() => S.store.update(sp(s.date), clear), `${STAGE_BACK[st]}로 되돌림.`)) {
    if (S.adminJoin) delete S.adminJoin[s.date];
    S.step = st;
    S.sheet = null;
    render();
    window.scrollTo(0, 0);
  }
}
function earlyCloseOk(s) {
  if (!s || s.stage !== "apply" || applyClosed(s)) return true;
  const c = appCounts(s);
  const soon = sStatus(s).k === "soon";
  return confirm(`⚠️ 아직 신청 ${soon ? "시작 전" : "받는 중"}인 경기입니다.

${fmtDate(s.date)}${s.no ? ` · ${s.no}회` : ""}
${soon ? `신청 시작: ${fmtDT(s.applyOpen)}
` : ""}${s.applyClose ? `신청 마감: ${fmtDT(s.applyClose)}
` : ""}현재 신청: ${c.sel + c.wait}명${s.capacity ? ` / 정원 ${s.capacity}명` : ""}

계속하면 지금 바로 신청이 마감되어 다른 회원이 더 신청할 수 없습니다.
그래도 진행할까요?`);
}
async function freezeApps(s) {
  if (!earlyCloseOk(s)) return false;
  if (!hasApps(s) || s.stage !== "apply") return true;
  const c = classify(s);
  const nn = c.rows.filter((r) => !r.pid).length;
  if (nn && !confirm(`이름을 입력하지 않은 신청 ${nn}건은 드래프트 명단에서 빠짐. 계속할까요?`)) return false;
  return await w(() => S.store.update(sp(s.date), { applicants: c.sel.filter((r) => r.pid).map((r) => r.pid), waitlist: c.wait.filter((r) => r.pid).map((r) => r.pid) }));
}
const PARK_SLOTS = +(CFG.parkingSlots || 2);
const parkN = (s) => {
  const v = s?.parkN;
  return v == null || v === "" ? PARK_SLOTS : Math.max(0, +v || 0);
};
function participants(s) {
  if (s.stage === "apply") return classify(s).sel.map((r) => r.pid).filter(Boolean);
  return [...s.applicants || []];
}
function applyClosed(s) {
  const st = sStatus(s);
  return st.k !== "soon" && st.k !== "open";
}
function prevAnyId(s) {
  return Object.keys(S.sessions).filter((id) => id < s.date).sort().pop() || null;
}
function parkPlan(s) {
  const ps = new Set(participants(s));
  const base = parkApps(s).filter((a) => ps.has(a.pid)).map((a) => a.pid);
  const prev = base.filter((id) => parkBanned(s, id)), fresh = base.filter((id) => !parkBanned(s, id));
  const SL = parkN(s);
  if (base.length <= SL) return { base, cands: base, seats: base.length, auto: [], excluded: [] };
  if (fresh.length >= SL) return { base, cands: fresh, seats: SL, auto: [], excluded: prev };
  return { base, cands: prev, seats: SL - fresh.length, auto: fresh, excluded: [] };
}
function parkBanned(s, pid) {
  const p = prevAnyId(s);
  return !!(p && (S.sessions[p].parkWin || []).includes(pid));
}
function parkApps(s) {
  return Object.entries(s.park || {}).filter(([, v]) => v && v.car).map(([pid, v]) => ({ pid, ...v })).sort((a, b) => (a.at || 0) - (b.at || 0));
}
function dutyTiles(s) {
  const d = s.duty || {};
  const me = myPid();
  const tile = (ico, nm, ids) => `<div class="mdr-t ${ids.includes(me) ? "mine" : ""}"><span class="mdr-h">${XICO[ico] || ""}<b>${nm}</b></span><span class="mdr-n">${ids.length ? ids.map((id) => `<i class="${id === me ? "me" : ""}">${esc(pname(id))}</i>`).join("") : "<em>미정</em>"}</span></div>`;
  return `<div class="mdr-duty">${tile("ball", "공당", d.ball || [])}${tile("drink", "물당", d.drink || [])}${tile("park", "주차", s.parkWin || [])}</div>`;
}
function dutyLine(s) {
  const d = s.duty || {};
  if (!(d.ball || []).length && !(d.drink || []).length && !(s.parkWin || []).length) return "";
  return dutyTiles(s);
}
function dutyReqs(s, k) {
  return Object.entries(s.dutyReq?.[k] || {}).filter(([, v]) => v).sort((a, b) => a[1] - b[1]).map(([pid]) => pid);
}
function drinkEditor(s, sid) {
  const items = drinkItems(s);
  (s.draftStatus || "ready") === "ready" || true;
  return `<div class="di-ed"><span class="hc-lab">구입 목록</span><div class="di-list">${items.map((t2, i) => `<span class="di-chip">${esc(t2)}<button data-act="drinkitemdel" data-i="${i}" data-id="${sid}" aria-label="${esc(t2)} 빼기">×</button></span>`).join("") || '<span class="hp-empty">없으면 인원만큼 그냥 뽑음</span>'}</div>${`<div class="di-add"><input id="di-in" class="inp" placeholder="예: 물 3개, 음료 2개" maxlength="20" enterkeyhint="done"><button class="btn sm" data-act="drinkitemadd" data-id="${sid}">추가</button></div>`}</div>`;
}
function dutyN(s, kind) {
  if (kind === "drink" && drinkItems(s).length) return drinkItems(s).length;
  return Math.max(1, +(kind === "drink" ? s.drinkN : s.ballN) || 1);
}
const drinkItems = (s) => (s?.drinkItems || []).map((x) => String(x || "").trim()).filter(Boolean);
const drinkTaskOf = (s, pid) => (s?.drinkTask || {})[pid] || "";
function drinkAssign(s, people, keep) {
  const items = drinkItems(s);
  if (!items.length || !people.length) return {};
  const out = {};
  const left = items.slice();
  if (keep) people.forEach((p) => {
    const t2 = (s.drinkTask || {})[p];
    const i = t2 ? left.indexOf(t2) : -1;
    if (i >= 0) {
      out[p] = t2;
      left.splice(i, 1);
    }
  });
  const sh = left.sort(() => Math.random() - 0.5);
  const free = people.filter((p) => !out[p]).sort(() => Math.random() - 0.5);
  free.forEach((p, i) => {
    if (sh[i]) out[p] = sh[i];
  });
  sh.slice(free.length).forEach((t2, i) => {
    const p = people[i % people.length];
    out[p] = out[p] ? out[p] + " + " + t2 : t2;
  });
  return out;
}
function dutyPool(s, kind) {
  const d = s.duty || {};
  const other = kind === "drink" ? d.ball || [] : d.drink || [];
  return participants(s).filter((id) => !other.includes(id));
}
function dutyPick(s, kind) {
  const n = dutyN(s, kind);
  const pool2 = dutyPool(s, kind);
  const req = dutyReqs(s, kind).filter((id) => pool2.includes(id));
  const sh = (a) => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  if (req.length >= n) return sh(req).slice(0, n);
  return [...req, ...sh(pool2.filter((id) => !req.includes(id))).slice(0, n - req.length)];
}
function dutySpin(sid, kind, done) {
  const ss = S.sessions[sid];
  const pool2 = dutyPool(ss, kind);
  const n0 = dutyN(ss, kind);
  const req = dutyReqs(ss, kind).filter((id) => pool2.includes(id));
  const pick = dutyPick(ss, kind);
  const n = pick.length;
  const t0 = Date.now();
  const fixed = req.length < n0 ? req : [];
  const rollFrom = req.length >= n0 ? req : pool2.filter((id) => !req.includes(id));
  const rollN = Math.max(0, n - fixed.length);
  S.dspin = { sid, kind, hl: [...fixed], fixed, show: [.../* @__PURE__ */ new Set([...req, ...rollFrom])] };
  clearInterval(S.dspinT);
  S.dspinT = setInterval(() => {
    if (Date.now() - t0 > 1300) {
      clearInterval(S.dspinT);
      S.dspin = null;
      done(pick);
      return;
    }
    S.dspin.hl = [...fixed, ...rollFrom.slice().sort(() => Math.random() - 0.5).slice(0, rollN)];
    render();
  }, 110);
}
function dutyReqLabel(s) {
  const b = dutyReqs(s, "ball").length, d = dutyReqs(s, "drink").length;
  return b || d ? `신청 공 ${b} · 물 ${d}` : "";
}
function dutyBox(s) {
  const me = myPid();
  if (!me || s.stage === "match") return "";
  const d = s.duty || {};
  const rq = s.dutyReq || {};
  const one = (k, ico, nm) => {
    const set2 = d[k] || [];
    if (set2.length) return set2.includes(me) ? `<span class="xpill fixed"><b>${XICO[k] || ico} ${nm}</b><small>${k === "drink" && drinkTaskOf(s, me) ? esc(drinkTaskOf(s, me)) + " 사 오기" : "지정됨"}</small></span>` : "";
    const on = !!rq[k]?.[me];
    return `<button class="xpill ${on ? "on" : ""}" data-act="dutyreq" data-k="${k}" data-id="${s.date}" aria-pressed="${on}"><b>${XICO[k] || ico} ${nm}</b><small>${on ? "신청함 ✓" : "신청하기"}</small></button>`;
  };
  return one("ball", "⚽", "공당") + one("drink", "🥤", "물당");
}
function parkBox(s) {
  const me = myPid();
  if (!me) return "";
  if (!parkN(s) && !s.park?.[me]?.car) return "";
  const mine = s.park?.[me];
  const won = (s.parkWin || []).includes(me);
  const drawn = !!s.parkDrawAt;
  const open = sStatus(s).k === "open";
  const pill = (cls, sub, attrs) => `<${attrs ? "button" : "span"} class="xpill ${cls}" ${attrs || ""}><b>${XICO.park} 주차</b><small>${sub}</small></${attrs ? "button" : "span"}>`;
  if (drawn) return mine?.car ? pill(won ? "fixed" : "off", won ? `당첨! ${esc(mine.car)}` : participants(s).includes(me) ? "추첨 미당첨" : "대기라 추첨 제외") : "";
  if (mine?.car) return open ? pill("on", `신청함 ✓ ${esc(mine.car)}`, `data-act="parkcancel" data-id="${s.date}" aria-pressed="true"`) : pill("on", `신청함 ✓ ${esc(mine.car)}`);
  if (!open) return "";
  return pill("", "신청하기", `data-act="parkapply" data-id="${s.date}"`);
}
function parkFields(s, pid) {
  if (!parkN(s)) return "";
  return `<div class="field parkf"><label class="ck"><input type="checkbox" id="pk-on" ${""}> 🚗 주차 신청 (선택사항)</label>${`<input id="pk-car" class="inp" type="text" maxlength="12" placeholder="차량번호 (예: 12가3456)" value="${esc(myCar())}">${ibm(`신청자 중 ${parkN(s)}명을 추첨함. 차량번호는 운영진만 볼 수 있음.`)}`}</div>`;
}
async function saveParking(sid, pid, car) {
  if (car) save("car", (car || "").replace(/\s+/g, "").slice(0, 12));
  S.sessions[sid];
  car = (car || "").replace(/\s+/g, "").slice(0, 12);
  if (!car) {
    toast("차량번호를 입력하기.");
    return false;
  }
  return await w(() => S.store.update(sp(sid), { [`park.${pid}`]: { car, at: Date.now() } }), "주차 신청을 받음.");
}
function dutySheet(sid) {
  const s = S.sessions[sid];
  const ps = byName(participants(s));
  const d = s.duty || {};
  if (!applyClosed(s)) {
    const lst = (k) => {
      const ids = dutyReqs(s, k);
      return (ids.length ? `<div class="dpick">${ids.map((id, i) => `<span class="chip req"><small class="muted">${i + 1}</small> ${esc(pname(id))}${participants(s).includes(id) ? "" : ' <small class="muted">대기</small>'}</span>`).join("")}</div>` : '<p class="muted" style="margin:6px 0 0">아직 신청한 회원이 없음.</p>') + ((d[k] || []).length ? `<div class="dset"><small class="muted">이미 지정됨 · × 누르면 바로 빠짐</small> ${xns(sid, k, d[k])}</div>` : "");
    };
    return `<h4>${fmtDate(sid)} 공당 · 물당 신청 현황${ib(`회원들이 신청한 순서. 대기자의 신청은 선발되면 후보에 들어감. 경기 신청이 마감되면 이 창에서 신청자 중에서 확정할 수 있음.`)}</h4>
    <div class="panel pad"><b class="dk">⚽ 공 당번 신청 <small>${dutyReqs(s, "ball").length}명</small></b>${lst("ball")}</div><div style="height:10px"></div>
    <div class="panel pad"><b class="dk">🥤 음료 당번 신청 <small>${dutyReqs(s, "drink").length}명</small></b>${lst("drink")}</div>`;
  }
  const rq = s.dutyReq || {};
  const vol = (kind) => ps.filter((id) => rq[kind]?.[id]);
  const row = (kind) => `<div class="dpick">${[...vol(kind), ...ps.filter((id) => !rq[kind]?.[id])].map((id) => `<button class="chip ${(d[kind] || []).includes(id) ? "sel" : ""} ${rq[kind]?.[id] ? "req" : ""}" data-act="dutytog" data-kind="${kind}" data-id="${id}">${rq[kind]?.[id] ? "🙋 " : ""}${esc(pname(id))}</button>`).join("") || '<span class="muted">선발된 신청자가 없음.</span>'}</div>${vol(kind).length ? `<button class="btn sm" style="margin-top:8px" data-act="dutyfill" data-kind="${kind}" data-id="${sid}">🙋 신청자 ${vol(kind).length}명으로 지정</button>` : ""}`;
  return `<h4>${fmtDate(sid)} 공당 · 물당${ib(`선발된 신청자 중에서 눌러서 고르기. 🙋 표시는 직접 신청한 회원. 여러 명을 고를 수 있고, 다시 누르면 빠짐.`)}</h4>
    <div class="panel pad"><b class="dk">⚽ 공 당번 <small>${(d.ball || []).length}명</small></b>${row("ball")}</div><div style="height:10px"></div>
    <div class="panel pad"><b class="dk">🥤 음료 당번 <small>${(d.drink || []).length}명</small></b>${row("drink")}</div>`;
}
function parkSheet(sid) {
  const s = S.sessions[sid];
  const list = parkApps(s).sort((a, b) => pname(a.pid).localeCompare(pname(b.pid), "ko"));
  const ps = new Set(participants(s));
  const win = s.parkWin || [];
  const P = parkPlan(s);
  const elig = P.cands;
  const exc = new Set(P.excluded), auto = new Set(P.auto);
  const spin = S.parkSpin && S.parkSpin.sid === sid;
  let h = `<h4>${fmtDate(sid)} 주차 추첨</h4><p>${P.auto.length ? `${P.auto.length}명 확정 + ` : ""}대상 ${elig.length}명 중 ${P.seats}명 추첨${ib("선발된 신청자만 추첨함. 신청자가 자리보다 많으면 지난 경기 당첨자는 추첨에서 빠지고, 자리가 남을 때만 지난 당첨자끼리 추첨함.")}</p>`;
  h += `<div class="panel plist ${spin ? "spin" : ""}">${list.length ? list.map((a) => {
    const ok = ps.has(a.pid) && !exc.has(a.pid);
    const w0 = win.includes(a.pid);
    return `<div class="prow ${ok ? "" : "x"} ${w0 ? "won" : ""} ${spin && S.parkSpin.hl === a.pid ? "hl" : ""}"><div class="pnm"><b>${esc(pname(a.pid))}</b><small>${w0 ? "🎉 당첨" : !ps.has(a.pid) ? "신청 대기 중 · 선발되면 추첨 대상" : exc.has(a.pid) ? "지난 경기 당첨 · 이번엔 제외" : auto.has(a.pid) ? "자리 확정" : parkBanned(s, a.pid) && P.base.length > parkN(s) ? "지난 당첨 · 남는 자리 추첨" : "추첨 대상"}</small></div><span class="car">${esc(a.car)}</span><button class="btn sm" data-act="parkwin" data-id="${a.pid}">${w0 ? "당첨 취소" : "당첨"}</button><button class="btn sm danger" data-act="parkdel" data-id="${a.pid}" aria-label="삭제">×</button></div>`;
  }).join("") : '<p class="empty">아직 주차 신청자가 없음.</p>'}</div>`;
  h += `<div class="panel pad" style="margin-top:10px"><b class="dk">직접 추가</b><div style="display:flex;gap:6px;flex-wrap:wrap"><input id="pk-nm" class="inp" style="flex:1;min-width:110px" type="text" list="pk-list" placeholder="이름"><datalist id="pk-list">${byName(participants(s)).map((id) => `<option value="${esc(pname(id))}">`).join("")}</datalist><input id="pk-cr" class="inp" style="flex:1;min-width:110px" type="text" placeholder="차량번호"><button class="btn" data-act="parkadd" data-id="${sid}">추가</button></div></div>`;
  if (!applyClosed(s)) h += `<p class="note">마감 후 추첨할 수 있음.${ibm(`당첨자는 목록의 "당첨" 버튼으로 직접 정할 수도 있음.`)}</p>`;
  else h += `<div class="row" style="margin-top:12px"><button class="btn primary" data-act="parkdraw" data-id="${sid}" ${P.base.length && !spin ? "" : "disabled"}>${win.length ? "🎲 다시 추첨" : `🎲 ${Math.min(PARK_SLOTS, P.base.length)}명 추첨하기`}</button></div>`;
  return h;
}
function parkLadderMake(names, seats = PARK_SLOTS) {
  const n = names.length;
  const rows = Math.max(8, n * 2);
  const rungs = [];
  for (let r = 0; r < rows; r++) {
    if (n < 2) break;
    const c = Math.floor(Math.random() * (n - 1));
    if (Math.random() < 0.85) rungs.push({ r, c });
  }
  const slots = Array.from({ length: n }, (_, i) => i < Math.min(seats, n));
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return { names, rows, rungs, slots, at: Date.now() };
}
function parkLadderPaths(L, W, top, bot, pad = 40) {
  const n = L.names.length;
  const X = (i) => n < 2 ? W / 2 : pad + i * (W - pad * 2) / (n - 1);
  const ry = (r) => top + (bot - top) * (r + 1) / (L.rows + 1);
  return L.names.map((pid, c0) => {
    let c = c0;
    const pts = [[X(c), top]];
    for (let r = 0; r < L.rows; r++) {
      const g = rungList(L).map((x) => [x.r, x.c]).find((x) => x[0] === r && (x[1] === c || x[1] === c - 1));
      if (g) {
        const y = ry(r);
        pts.push([X(c), y]);
        c = g[1] === c ? c + 1 : c - 1;
        pts.push([X(c), y]);
      }
    }
    pts.push([X(c), bot]);
    return { pid, to: c, pts, win: !!L.slots[c] };
  });
}
const PL_COL = ["#C6FF3D", "#6EA8FF", "#FFB547", "#FF7A9A", "#7FE3F0", "#B9C3FF", "#F5C400", "#9BE8A0", "#FF9F6E", "#D9A6FF"];
function parkLadderSVG(s) {
  const L = s.parkLadder;
  if (!L) return "";
  const n = L.names.length;
  const W = Math.max(320, n * 74), top = 46, bot = 46 + Math.max(220, L.rows * 22), H = bot + 50;
  const P = parkLadderPaths(L, W, top, bot);
  const X = (i) => n < 2 ? W / 2 : 40 + i * (W - 80) / (n - 1);
  const ry = (r) => top + (bot - top) * (r + 1) / (L.rows + 1);
  const len = (pts) => pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
  return `<svg class="pl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="주차 사다리 결과: ${P.filter((p) => p.win).map((p) => esc(pname(p.pid))).join(", ")} 당첨">
    ${L.names.map((_, i) => `<line x1="${X(i)}" y1="${top}" x2="${X(i)}" y2="${bot}" class="pl-v"/>`).join("")}
    ${rungList(L).map(({ r, c }) => `<line x1="${X(c)}" y1="${ry(r)}" x2="${X(c + 1)}" y2="${ry(r)}" class="pl-v"/>`).join("")}
    ${P.map((p, i) => {
    const l = len(p.pts).toFixed(0);
    return `<polyline points="${p.pts.map((q) => q.join(",")).join(" ")}" fill="none" stroke="${PL_COL[i % PL_COL.length]}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" style="stroke-dasharray:${l};stroke-dashoffset:${l};animation:pl-draw 1.1s ease ${(i * 0.45).toFixed(2)}s forwards"/>`;
  }).join("")}
    ${L.names.map((pid, i) => `<text x="${X(i)}" y="${top - 16}" text-anchor="middle" class="pl-nm" fill="${PL_COL[i % PL_COL.length]}">${esc(pname(pid))}</text>`).join("")}
    ${L.slots.map((w2, i) => `<g><rect x="${X(i) - 30}" y="${bot + 10}" width="60" height="28" rx="8" class="${w2 ? "pl-win" : "pl-lose"}"/><text x="${X(i)}" y="${bot + 29}" text-anchor="middle" class="${w2 ? "pl-wt" : "pl-lt"}">${w2 ? "당첨" : "꽝"}</text></g>`).join("")}
  </svg>`;
}
function parkLadderSheet(sid) {
  const s = S.sessions[sid];
  if (!s?.parkLadder) return '<p class="empty">사다리 결과가 없음.</p>';
  const win = s.parkWin || [];
  return `<h4>🚗 ${fmtDate(sid)} 주차 사다리</h4><div class="pl-wrap">${parkLadderSVG(s)}</div>${(s.parkLadder.auto || []).length ? `<p class="note" style="margin:8px 0 0">${s.parkLadder.auto.map(pname).map(esc).join(", ")} 님은 자리가 남아 바로 확정됐고, 남은 자리를 지난 경기 당첨자끼리 사다리로 정함.</p>` : ""}<div class="pl-res"><b>당첨</b>${win.map((id) => `<span class="hp-pill win"><b>${esc(pname(id))}</b>${(s.park || {})[id]?.car ? `<small>${esc(s.park[id].car)}</small>` : ""}</span>`).join("")}</div>
    <div class="row" style="margin-top:12px"><button class="btn primary" data-act="parkimg" data-id="${sid}" data-v="dl">이미지로 저장</button><button class="btn" data-act="parkimg" data-id="${sid}" data-v="share">이미지 공유</button></div>`;
}
async function drawParkImg(sid) {
  const s = S.sessions[sid];
  const L = s.parkLadder;
  const n = L.names.length;
  const W = Math.max(760, n * 140), top = 150, bot = top + Math.max(360, L.rows * 34), H = bot + 220;
  const PD = 100;
  const P = parkLadderPaths(L, W, top, bot, PD);
  try {
    await document.fonts?.ready;
  } catch {
  }
  const c = document.createElement("canvas");
  c.width = W * 2;
  c.height = H * 2;
  const g = c.getContext("2d");
  g.scale(2, 2);
  const F = '"Noto Sans KR","Apple SD Gothic Neo",sans-serif';
  g.fillStyle = "#0B0D10";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#C6FF3D";
  g.font = `900 30px ${F}`;
  g.textAlign = "left";
  g.fillText(`${fmtDate(sid)} 주차 추첨`, 40, 64);
  g.fillStyle = "#9AA3AE";
  g.font = `500 18px ${F}`;
  g.fillText(`${venueTxt(s) || ""} · 신청 ${n}명 · ${PARK_SLOTS}자리`, 40, 96);
  const X = (i) => n < 2 ? W / 2 : PD + i * (W - PD * 2) / (n - 1);
  const ry = (r) => top + (bot - top) * (r + 1) / (L.rows + 1);
  g.strokeStyle = "#3D4450";
  g.lineWidth = 4;
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.moveTo(X(i), top);
    g.lineTo(X(i), bot);
    g.stroke();
  }
  rungList(L).forEach(({ r, c: cc }) => {
    g.beginPath();
    g.moveTo(X(cc), ry(r));
    g.lineTo(X(cc + 1), ry(r));
    g.stroke();
  });
  P.forEach((p, i) => {
    g.strokeStyle = PL_COL[i % PL_COL.length];
    g.lineWidth = 6;
    g.lineJoin = "round";
    g.beginPath();
    p.pts.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
    g.stroke();
    g.fillStyle = PL_COL[i % PL_COL.length];
    g.font = `800 20px ${F}`;
    g.textAlign = "center";
    g.fillText(pname(p.pid), X(i), top - 16);
  });
  L.slots.forEach((w2, i) => {
    g.fillStyle = w2 ? "#C6FF3D" : "#262B33";
    rr(g, X(i) - 44, bot + 14, 88, 40, 10);
    g.fill();
    g.fillStyle = w2 ? "#0B0D10" : "#9AA3AE";
    g.font = `900 20px ${F}`;
    g.textAlign = "center";
    g.fillText(w2 ? "당첨" : "꽝", X(i), bot + 41);
  });
  g.textAlign = "left";
  g.fillStyle = "#F2F4F7";
  g.font = `900 24px ${F}`;
  g.fillText("당첨", 40, bot + 110);
  let x = 110;
  (s.parkWin || []).forEach((id) => {
    const tx = pname(id) + ((s.park || {})[id]?.car ? `  ${s.park[id].car}` : "");
    g.font = `800 20px ${F}`;
    const w2 = g.measureText(tx).width + 28;
    g.fillStyle = "#C6FF3D";
    rr(g, x, bot + 86, w2, 36, 18);
    g.fill();
    g.fillStyle = "#0B0D10";
    g.fillText(tx, x + 14, bot + 110);
    x += w2 + 10;
  });
  g.fillStyle = "#5D6878";
  g.font = `500 14px ${F}`;
  g.fillText("WEEKDAYS FUTSAL CLUB", 40, H - 28);
  return c;
}
async function drawParking(sid) {
  const s = S.sessions[sid];
  const P = parkPlan(s);
  const elig = P.cands;
  if (!P.base.length) return;
  if ((s.parkWin || []).length && !confirm("이미 추첨 결과가 있음. 사다리를 다시 탈까요?")) return;
  const L = parkLadderMake(elig, P.seats);
  L.auto = P.auto;
  const win = [...P.auto, ...parkLadderPaths(L, 400, 0, 100).filter((p) => p.win).map((p) => p.pid)];
  if (await w(() => S.store.update(sp(sid), { parkWin: win, parkDrawAt: Date.now(), parkLadder: L }))) {
    S.sheet = { type: "parkladder", sid };
    render();
    setTimeout(() => toast(`주차 당첨: ${win.map(pname).join(", ")}`), Math.min(6e3, 1100 + elig.length * 450));
  }
}
function autoRoles(s) {
  const ps = participants(s).filter((p) => p && S.players[p] && !isGuest(p));
  const up = {};
  const SY = s.date.slice(0, 4);
  const past = Object.values(S.sessions).filter((x) => x && x.date < s.date && x.date.startsWith(SY));
  const opN = (p) => past.filter((x) => (x.ops || []).includes(p)).length, attN = (p) => past.filter((x) => (x.applicants || []).includes(p)).length;
  const caps = TK(s).map((k) => s.captains?.[k]).filter(Boolean);
  let ops = (s.ops || []).filter((p) => p && S.players[p]);
  if (ops.length < nC(s)) {
    const add = ps.filter((p) => !ops.includes(p) && !caps.includes(p)).sort((a, b) => opN(a) - opN(b) || attN(b) - attN(a)).slice(0, nC(s) - ops.length);
    if (add.length) {
      ops = [...ops, ...add];
      up.ops = ops;
    }
  }
  const miss = TK(s).filter((k) => !s.captains?.[k]);
  if (miss.length) {
    const pts = Object.fromEntries(winRows(SY).rows.map((r) => [r.id, r.pts]));
    const cand = ps.filter((p) => !ops.includes(p) && !caps.includes(p)).sort((a, b) => (pts[b] || 0) - (pts[a] || 0) || attN(b) - attN(a));
    miss.forEach((k, i) => {
      if (cand[i]) {
        up["captains." + k] = cand[i];
        up["captainTokens." + k] = rand();
      }
    });
  }
  for (const k of ["ball", "drink"]) {
    if ((s.duty?.[k] || []).length) continue;
    const vol = ps.filter((p) => s.dutyReq?.[k]?.[p]);
    if (!vol.length) continue;
    up["duty." + k] = vol;
    if (k === "drink") {
      const tk = drinkAssign(s, vol);
      if (tk) up.drinkTask = tk;
    }
  }
  return up;
}
function dutyLog(sid, kind, act, before, after, extra) {
  if (isTest()) return;
  const s = S.sessions[sid] || {};
  const me = myPid();
  const e = { sid, kind, act, before: (before || []).slice(), after: (after || []).slice(), req: dutyReqs(s, kind), pool: dutyPool(s, kind).length, n: dutyN(s, kind), by: me || null, byName: me ? pname(me) : S.me || "운영진", at: Date.now(), ...extra || {} };
  S.store.add("dutyLog", e).catch(() => {
  });
}
const DLOG_ACT = { draw: "뽑기", redraw: "다시 뽑기", add: "직접 추가", del: "직접 제외", shuffle: "물품 다시 배정", auto: "추천으로 채우기" };
function dutyLogSheet(sh) {
  const L = sh.list;
  let h = `<h4>🔒 공당·물당 처리 기록 <small class="muted">${rxMd(sh.sid)} · 마스터 전용</small></h4>`;
  if (!L) return h + '<p class="muted">불러오는 중…</p>';
  if (!L.length) return h + '<p class="muted">기록 없음. 이 기능(v0.6.58) 이후 처리부터 남음.</p>';
  const nm = (ids) => (ids || []).length ? ids.map((p) => esc(pname(p))).join(", ") : "-";
  const tm = (t2) => {
    const d = new Date(t2);
    return `${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  };
  return h + `<div class="dlog">${L.map((e) => `<div class="dlog-r ${["add", "del"].includes(e.act) ? "man" : ""}"><div class="dlog-h"><b>${e.kind === "drink" ? "물당" : "공당"} · ${DLOG_ACT[e.act] || e.act}${e.who ? ` <em>${esc(pname(e.who))}</em>` : ""}</b><small class="tn">${tm(e.at)} · ${esc(e.byName || "-")}</small></div>
    <p>결과: <b>${nm(e.after)}</b>${e.task ? ` <small>(${Object.entries(e.task).map(([p, t2]) => `${esc(pname(p))} ${esc(t2)}`).join(" · ")})</small>` : ""}</p><p class="muted">이전: ${nm(e.before)} · 신청자 ${(e.req || []).length}명${(e.req || []).length ? `(${nm(e.req)})` : ""} · 후보 ${e.pool}명 · 인원 ${e.n}명</p></div>`).join("")}</div>`;
}
function xCan() {
  return !!S.admin && !hiddenRO();
}
function xb(sid, f, id) {
  return xCan() && id ? `<button type="button" class="xn-x" data-act="xdel" data-sid="${sid}" data-f="${f}" data-id="${id}" aria-label="${esc(pname(id))} 빼기" title="빼기">×</button>` : "";
}
function xns(sid, f, ids, empty = "-") {
  const L = (ids || []).filter((p) => p && S.players[p]);
  return L.length ? `<span class="xns">${L.map((id) => `<span class="xn"><b>${esc(pname(id))}</b>${xb(sid, f, id)}</span>`).join("")}</span>` : empty;
}
async function xDel(sid, f, id) {
  const ss = S.sessions[sid];
  if (!ss || !id) return;
  let up, lg = null;
  if (f.startsWith("cap:")) {
    const k = f.slice(4);
    if (ss.captains?.[k] !== id) return;
    up = { [`captains.${k}`]: null, [`captainTokens.${k}`]: null };
  } else if (f === "ball" || f === "drink") {
    const b0 = (ss.duty?.[f] || []).slice();
    const nx = b0.filter((x) => x !== id);
    up = { [`duty.${f}`]: nx };
    if (f === "drink" && drinkItems(ss).length) {
      const tk = drinkAssign(ss, nx, true);
      if (tk) up.drinkTask = tk;
    }
    lg = [b0, nx];
  } else if (f === "p0" || f === "ops" || f === "parkWin") {
    const a0 = ss[f] || [];
    up = { [f]: nC(ss) === 2 && f !== "parkWin" ? a0.map((x) => x === id ? "" : x) : a0.filter((x) => x !== id) };
  } else return;
  if (await w(() => S.store.update(sp(sid), up), `${pname(id)} 님을 뺌.`) && lg) dutyLog(sid, f, "del", lg[0], lg[1], { who: id });
}
function fmtTSh(ms) {
  const t2 = fmtTS(ms);
  const [d, hm] = t2.split(" ");
  const [hms, fr] = hm.split(".");
  return `<span class="ts"><span class="tsd">${d} </span><b>${hms}</b><small>.${fr}</small></span>`;
}
function fmtTS(ms) {
  const d = new Date(Math.floor(ms));
  const us = Math.round((ms - Math.floor(ms)) * 1e3);
  return `${d.getMonth() + 1}.${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, "0")}${Number.isInteger(ms) ? "" : String(Math.min(us, 999)).padStart(3, "0")}`;
}
function lateSet(s) {
  const p = prevAnyId(s);
  return new Set(Object.entries(p && S.sessions[p].late || {}).filter(([, v]) => v).map(([k]) => k));
}
function substSheet() {
  const s = cur();
  const f = S.subst || (S.subst = { mode: "member" });
  const inTeams = new Set(TK(s).flatMap((k) => teamPlayers(s, k)));
  const pool2 = byName(Object.keys(S.players).filter((id) => !inTeams.has(id) && !isGone(S.players[id]) && !S.players[id]?.guest));
  return `<h4>🔁 불참 교체</h4><p>불참하는 사람을 고르고, 대신 들어올 사람을 정하기. 불참자는 <b>마감 후 취소</b>로 처리돼 다음 경기 신청 때 3순위가 됨.</p>
  <h5 class="sb-h">① 불참하는 사람</h5><div class="sb-teams" style="--n:${nT(s)}">${TK(s).map((k) => {
    const t2 = team(s, k);
    return `<div class="sb-col" style="--tc:${t2.color};--ti:${inkOn(t2.color)}"><b class="sb-tn">${esc(t2.name)}</b>${teamPlayers(s, k).map((id) => `<button class="sb-p ${f.out === id ? "on" : ""}" data-act="substout" data-id="${id}">${esc(pname(id))}${captainOf(s, k) === id ? "<em>C</em>" : ""}</button>`).join("")}</div>`;
  }).join("")}</div>
  <h5 class="sb-h">② 대신 들어올 사람</h5><div class="seg sb-seg"><button class="${f.mode === "member" ? "on" : ""}" data-act="substmode" data-v="member">회원에서 선택</button><button class="${f.mode === "guest" ? "on" : ""}" data-act="substmode" data-v="guest">게스트 추가</button></div>
  ${f.mode === "member" ? `<label class="sr" for="sb-mem">회원 선택</label><select id="sb-mem" class="inp" data-in="substin"><option value="">회원을 고르기 (${pool2.length}명)</option>${pool2.map((id) => `<option value="${id}" ${f.in === id ? "selected" : ""}>${esc(pname(id))}</option>`).join("")}</select>` : `<label class="sr" for="sb-g">게스트 이름</label><input id="sb-g" class="inp" type="text" maxlength="12" placeholder="게스트 이름 (예: 홍길동)" value="${esc(f.guest || "")}" data-in="substguest">`}
  <button class="btn primary block sb-go" data-act="substdo" ${f.out ? "" : "disabled"}>${f.out ? `${esc(pname(f.out))} 대신 넣기` : "불참하는 사람을 먼저 고르기"}</button>`;
}
async function substDo() {
  const s = cur();
  const f = S.subst || {};
  const out = f.out;
  if (!out) return;
  const k = TK(s).find((x) => teamPlayers(s, x).includes(out));
  if (!k) {
    toast("팀에서 찾을 수 없음.");
    return;
  }
  let inId = f.mode === "member" ? document.getElementById("sb-mem")?.value || f.in || "" : "";
  if (f.mode === "guest") {
    const nm = (document.getElementById("sb-g")?.value || f.guest || "").trim();
    if (!nm) {
      toast("게스트 이름을 입력하기.");
      return;
    }
    const ex = findPlayer(nm);
    inId = ex && !isGone(S.players[ex]) ? ex : await ensurePlayer(nm + "(게)");
  }
  if (!inId) {
    toast("대신 들어올 사람을 고르기.");
    return;
  }
  if (TK(s).some((x) => teamPlayers(s, x).includes(inId))) {
    toast(`${pname(inId)} 님은 이미 팀에 있음.`);
    return;
  }
  const tn = team(s, k).name;
  if (!confirm(`${pname(out)} (${tn}) 불참 → ${pname(inId)} 님으로 교체할까요?
${pname(out)} 님은 마감 후 취소로 처리됨.`)) return;
  const now = Date.now();
  const rp = (a) => (a || []).map((x) => x === out ? inId : x);
  const ok = await w(() => S.store.txn(sp(S.sid), (d) => {
    if (!d) return null;
    const pl = d.teams?.[k]?.players;
    if (Array.isArray(pl) && pl.length) d.teams[k].players = rp(pl);
    else if (d.picks) d.picks = d.picks.map((x) => x.p === out ? { ...x, p: inId } : x);
    if (d.captains?.[k] === out) d.captains[k] = inId;
    d.applicants = (d.applicants || []).includes(out) ? rp(d.applicants) : [...d.applicants || [], inId];
    d.late = { ...d.late || {}, [out]: now };
    if (d.duty) {
      d.duty.ball = (d.duty.ball || []).filter((x) => x !== out);
      d.duty.drink = (d.duty.drink || []).filter((x) => x !== out);
    }
    d.parkWin = (d.parkWin || []).filter((x) => x !== out);
    if (d.ops) d.ops = d.ops.map((x) => x === out ? null : x).filter((x, i, a) => x || a.length > 1);
    d.subs = [...d.subs || [], { out, in: inId, team: k, at: now }];
    return d;
  }), `${pname(out)} → ${pname(inId)} 교체함.`);
  if (ok) {
    sysChat(`교체: ${pname(out)}(${tn}) 불참 → ${pname(inId)}`);
    delete S.poster[S.sid];
    S.subst = null;
    S.sheet = null;
    render();
  }
}
async function cancelApp(sid, pid, key, byAdmin, force) {
  const s = S.sessions[sid];
  if (!s) return;
  const selBefore = selSet(s);
  const closed = applyClosed(s);
  const wasSel = s.stage === "apply" ? classify(s).sel.some((r) => key && r.k === key || pid && r.pid === pid) : (s.applicants || []).includes(pid);
  if (wasSel && ((s.draftStatus || "ready") !== "ready" || !["apply", "captain"].includes(s.stage))) {
    toast(byAdmin ? "드래프트가 시작된 뒤에는 여기서 취소할 수 없음." : "드래프트가 시작돼서 앱에서 취소할 수 없음. 운영진에게 알리기.");
    return;
  }
  const penal = !force && closed && wasSel && pid && (!s.applyClose || nowS() >= new Date(s.applyClose).getTime());
  const markCancel = () => {
    if (!force && !penal && pid) S.store.update(sp(sid), { [`cancels.${pid}`]: nowS(), [`cancelW.${pid}`]: wasSel ? null : true }).catch(() => {
    });
  };
  if (force ? !confirm(`${pid ? pname(pid) + " 님의 " : "이름 입력 전 "}신청을 삭제할까요?
주차·공당·물당 신청도 함께 취소되고, 마감 후 취소(3순위) 기록은 남지 않음.`) : !confirm(penal ? `${byAdmin ? pname(pid) + " 님의 " : ""}신청 마감 후 취소. 취소하면 다음 경기 신청 때 3순위가 됨. 그래도 취소할까요?` : "신청을 취소할까요?")) return;
  const qdel = Object.entries(S.q?.[sid] || {}).filter(([qi, d]) => pid && d.pid === pid || key && "q" + qi === key).map(([qi]) => qi);
  if (qdel.length && !Array.isArray(s.apps)) {
    if (!await w(() => Promise.all(qdel.map((qi) => withTimeout(S.store.del(sp(sid) + "/q/" + qi), 1e4))))) return;
    if (!(s.applicants || []).includes(pid) && !appsOf0(s).some((a) => a.pid === pid)) {
      if (penal) await w(() => S.store.update(sp(sid), { [`late.${pid}`]: Date.now() }));
      if (key && s.tierOv?.[key] != null) S.store.update(sp(sid), { [`tierOv.${key}`]: null }).catch(() => {
      });
      if (pid) await clearExtras(sid, pid);
      markCancel();
      toast(force ? "삭제함." : penal ? "취소함. 마감 후 취소로 기록됨." : "취소함.");
      watchPromote(sid, selBefore, [pid]);
      render();
      return;
    }
  }
  if (s.stage === "apply" && Array.isArray(s.apps)) {
    const vals = s.apps.filter((a) => a && (key && a.k === key || pid && a.pid === pid));
    const set2 = {};
    if (pid && s.park?.[pid]) set2[`park.${pid}`] = null;
    if (penal) set2[`late.${pid}`] = Date.now();
    for (const kk of /* @__PURE__ */ new Set([key, ...vals.map((a) => a.k), ...appsOf(s).filter((a) => pid && a.pid === pid).map((a) => a.k)])) if (kk && s.tierOv?.[kk] != null) set2[`tierOv.${kk}`] = null;
    const remove = { apps: vals };
    if (pid && (s.duty?.ball || []).includes(pid)) remove["duty.ball"] = [pid];
    if (pid && (s.duty?.drink || []).includes(pid)) remove["duty.drink"] = [pid];
    if (pid && s.dutyReq?.ball?.[pid]) set2[`dutyReq.ball.${pid}`] = null;
    if (pid && s.dutyReq?.drink?.[pid]) set2[`dutyReq.drink.${pid}`] = null;
    const qids = Object.entries(S.q?.[sid] || {}).filter(([qi, d]) => pid && d.pid === pid || key && "q" + qi === key).map(([qi]) => qi);
    const ok2 = await w(async () => {
      await Promise.all(qids.map((qi) => withTimeout(S.store.del(sp(sid) + "/q/" + qi), 1e4)));
      if (vals.length || Object.keys(set2).length || remove["duty.ball"] || remove["duty.drink"]) await withTimeout(S.store.patch(sp(sid), { set: set2, remove }), 1e4);
    });
    if (ok2) {
      markCancel();
      toast(force ? "삭제함." : penal ? "취소함. 마감 후 취소로 기록됨." : "취소함.");
      watchPromote(sid, selBefore, [pid]);
    }
    render();
    return;
  }
  const ok = await w(() => S.store.txn(sp(sid), (d) => {
    if (!d || ((d.draftStatus || "ready") !== "ready" || !["apply", "captain"].includes(d.stage)) && (d.applicants || []).includes(pid)) return null;
    d.apps = appsOf(d).filter((a) => !(key && a.k === key || pid && a.pid === pid));
    if (d.stage !== "apply") {
      const was = (d.applicants || []).includes(pid);
      d.applicants = (d.applicants || []).filter((x) => x !== pid);
      d.waitlist = (d.waitlist || []).filter((x) => x !== pid);
      if (was && d.waitlist.length) d.applicants.push(d.waitlist.shift());
      KEYS.forEach((k) => {
        if (d.captains?.[k] === pid) d.captains[k] = null;
      });
    }
    if (pid && d.park?.[pid]) d.park[pid] = null;
    if (pid && d.duty) ["ball", "drink"].forEach((k) => {
      if (d.duty[k]) d.duty[k] = d.duty[k].filter((x) => x !== pid);
    });
    if (pid && d.dutyReq) ["ball", "drink"].forEach((k) => {
      if (d.dutyReq[k]?.[pid]) d.dutyReq[k][pid] = null;
    });
    if (penal) d.late = { ...d.late || {}, [pid]: Date.now() };
    return d;
  }));
  if (ok) watchPromote(sid, selBefore, [pid]);
  if (ok) markCancel();
  if (ok) {
    const s2 = S.sessions[sid];
    if (!byAdmin && pid && isBase(s) && autoIds(s2 || s).includes(pid)) toast(`신청은 취소했지만 ${roleOf(s2 || s, pid)}(이)라 자동 참가로 남아 있음. 운영진에게 해제를 요청하기.`);
    else toast(force ? "삭제함." : penal ? "취소함. 마감 후 취소로 기록됨." : "취소함.");
  }
}
const TIER_DESC = ["직접 신청한 구장 예약자, 정원과 상관없이 선발", "직전 용산 경기 미참여자", "그 외 선착순", "직전 경기(구장 상관없이) 마감 후 취소자", "게스트 (회원 다음, 맨 뒤)"];
function tierSheet(sh) {
  const ss = S.sessions[sh.sid];
  const r = ss && classify(ss).rows.find((x) => x.k === sh.k);
  if (!r) return "<h4>순위 변경</h4><p>신청자를 찾지 못함. 이미 삭제됐을 수 있음.</p>";
  return `<h4>순위 변경 · ${r.pid ? esc(pname(r.pid)) : "이름 입력 대기"}</h4><p class="tier-why">💡 ${esc(r.why0)}</p><p>지금 ${TIER[r.tier]}${r.tierOv ? " (직접 지정)" : ""} · 자동 계산이면 ${TIER[r.tier0]}. 바꾸면 선발·대기가 바로 다시 계산됨.</p><div class="tierpick">${[0, 1, 2, 3, 4].map((t2) => `<button class="btn${r.tier === t2 ? " primary" : ""}" data-act="tierpick" data-v="${t2}"><b class="${tierCls(t2)}">${TIER[t2]}</b><small>${TIER_DESC[t2]}</small></button>`).join("")}</div>${r.tierOv ? '<div class="row" style="margin-top:12px"><button class="btn block" data-act="tierpick" data-v="auto">↺ 자동 계산으로 되돌리기</button></div>' : ""}`;
}
function stickyTopH() {
  let h = 0;
  document.querySelectorAll(".appbar, .tabs, .abar, .subnav").forEach((e) => {
    const cs = getComputedStyle(e);
    if (cs.position !== "sticky" && cs.position !== "fixed") return;
    const r = e.getBoundingClientRect();
    if (r.top < innerHeight / 2 && r.height < innerHeight / 3) h = Math.max(h, parseFloat(cs.top || 0) + r.height);
  });
  return h;
}
function fitOne(w2, minH, top0, nav) {
  const de = document.documentElement;
  w2.style.maxHeight = "none";
  w2.style.overflow = "";
  w2.style.removeProperty("--sth");
  w2.style.removeProperty("--sfb");
  const top = w2.getBoundingClientRect().top + scrollY;
  const below = de.scrollHeight - (top + w2.offsetHeight);
  const fit = Math.floor(innerHeight - top - below - 2);
  if (w2.scrollHeight <= fit + 4 || de.scrollHeight <= innerHeight + 1) return;
  if (fit >= minH) {
    w2.style.maxHeight = fit + "px";
    return;
  }
  const t2 = w2.querySelector("table");
  if (t2 && t2.scrollWidth <= w2.clientWidth + 1) {
    w2.style.overflow = "visible";
    w2.style.setProperty("--sth", top0 + "px");
    w2.style.setProperty("--sfb", nav + "px");
  }
}
function fitTables() {
  const nav = innerWidth < 900 ? document.querySelector(".tabs")?.offsetHeight || 64 : 0;
  const top0 = stickyTopH();
  const ws = [...document.querySelectorAll(".sheetwrap:not(.apscroll):not(.memwrap), .tblwrap, .stl-tw")];
  ws.forEach((w2) => {
    w2.style.maxHeight = "none";
  });
  ws.forEach((w2) => fitOne(w2, ws.length === 1 ? 220 : 1e9, top0, nav));
}
function fitAp() {
  const nb = document.querySelector(".nextbar");
  const nv = document.querySelector(".tabs nav");
  document.documentElement.style.setProperty("--nbh", (nb ? Math.max(0, Math.round((nv ? nv.getBoundingClientRect().top : innerHeight) - nb.getBoundingClientRect().top)) : 0) + "px");
  setTimeout(pcFit, 0);
  clearTimeout(S.pcfT2);
  S.pcfT2 = setTimeout(() => {
    if (isDesk() && document.documentElement.scrollHeight > innerHeight + 2) pcFit();
  }, 600);
  clearTimeout(S.pcfT3);
  S.pcfT3 = setTimeout(() => {
    if (isDesk() && document.documentElement.scrollHeight > innerHeight + 2) pcFit();
  }, 1500);
  fitTables();
  const nav = innerWidth < 900 ? document.querySelector(".tabs")?.offsetHeight || 64 : 0;
  const top0 = stickyTopH();
  [".apscroll", ".memwrap"].forEach((sel) => {
    const w2 = document.querySelector(sel);
    if (w2) fitOne(w2, innerWidth < 900 ? 200 : 220, top0, nav);
  });
}
addEventListener("resize", () => {
  clearTimeout(S.fitT);
  S.fitT = setTimeout(fitAp, 120);
});
function vApplyTable(s) {
  const CM = capMap();
  const ad = S.admin;
  const c = classify(s);
  const frozen = s.stage !== "apply";
  const closed = applyClosed(s);
  const late = lateSet(s);
  prevAnyId(s);
  let rows = [...c.sel, ...c.wait];
  const byTime = ad && !frozen && S.aview === "time";
  if (byTime) rows = rows.slice().sort((a, b) => (a.auto ? 0 : 1) - (b.auto ? 0 : 1) || (a.n || 0) - (b.n || 0));
  const mvOn = ad && !frozen && betaOn() && !byTime;
  if (frozen) {
    const A = s.applicants || [], W = s.waitlist || [];
    rows = [...A.map((pid) => ({ ...c.rows.find((r) => r.pid === pid) || { k: "f" + pid, pid, tier: 2, n: "-" }, sel: true })), ...W.map((pid, i) => ({ ...c.rows.find((r) => r.pid === pid) || { k: "w" + pid, pid, tier: 2, n: "-" }, sel: false, wn: i + 1 }))];
  }
  const tb = (t2) => c.base ? `<b class="${tierCls(t2)}">${TIER[t2]}</b>` : '<b class="t2">선착순</b>';
  const canTier = ad && !frozen && c.base;
  const canRm = ad && (s.draftStatus || "ready") === "ready" && ["apply", "captain"].includes(s.stage);
  const tcell = (r) => canTier && !r.auto ? `<button class="tierbtn ${tierCls(r.tier)}${r.tierOv ? " ov" : ""}" data-act="tierset" data-k="${r.k}" title="순위 변경">${TIER[r.tier]}${r.tierOv ? " ✎" : ""}</button>` : tb(r.tier);
  const dline = (k, ico, nm) => {
    const req = Object.entries(s.dutyReq?.[k] || {}).filter(([, v]) => v).sort((a, b) => a[1] - b[1]).map(([p]) => p);
    return `<span class="dcnt-i"><b>${ico} ${nm} 신청</b>${req.length ? `<span class="ibc" role="button" tabindex="0" aria-label="${nm} 신청자 보기" data-t="${esc(`<b>${ico} ${nm} 신청 ${req.length}명</b><br>${req.map((p, i) => `${i + 1}. ${esc(pname(p))}`).join("<br>")}`)}">${req.length}명</span>` : '<span class="dcnt0">0명</span>'}</span>`;
  };
  const dlineP = (k, ico, nm) => {
    const req = Object.entries(s.dutyReq?.[k] || {}).filter(([, v]) => v).sort((a, b) => a[1] - b[1]).map(([p]) => p);
    const fix = s.duty?.[k] || [];
    return `<div class="dsum-row"><b>${ico} ${nm}</b><span>${fix.length ? `<em class="ok">지정</em> ${xns(s.date, k, fix)}` : '<em class="muted">미지정</em>'}</span><span>${req.length ? `🙋 신청 ${req.length}명 · ${req.map((p) => esc(pname(p))).join(", ")}` : '<span class="muted">신청 없음</span>'}</span>${ad ? `<button class="btn sm" data-act="dutyedit" data-id="${s.date}">${applyClosed(s) ? "지정하기" : "신청 현황"}</button>` : ""}</div>`;
  };
  const stale = ad ? staleExtraPids(s) : [];
  const dsum = `<div class="dcnt">${dline("ball", "⚽", "공당")}${dline("drink", "🥤", "물당")}</div><div class="panel dsum dsum-pc">${dlineP("ball", "⚽", "공당")}${dlineP("drink", "🥤", "물당")}</div>${stale.length ? `<div class="panel dsum">` : ""}${stale.length ? `<div class="dsum-row stale"><b>⚠️ 정리</b><span>신청자가 아닌 ${stale.map((p) => esc(pname(p))).join(", ")} 님의 주차·공당·물당 기록이 남아 있음.</span><span></span><button class="btn sm danger" data-act="stalefix">정리하기</button></div></div>` : ""}`;
  const betaNote = ad && !frozen && betaOn() ? `<div class="betatools"><button class="btn sm primary" data-act="kakaopaste">📷 카톡 투표 명단 반영</button>${Array.isArray(s.appOrder) && s.appOrder.length ? '<button class="btn sm" data-act="orderreset">↺ 실제 신청 순서로 되돌리기</button>' : ""}</div>${ibm(`🧪 베타테스트 기간이라 신청 순번을 바꿀 수 있음. ▲▼로 한 칸씩, #으로 원하는 자리로 옮김. 0~4순위 규칙은 그대로라 같은 순위 안에서만 옮겨짐. (설정에서 정식 오픈하면 잠김)`)}` : "";
  const vtog = ad && !frozen ? `<div class="vtog" role="group" aria-label="정렬"><button class="btn sm${byTime ? "" : " primary"}" data-act="aview" data-v="rank">순위순</button><button class="btn sm${byTime ? " primary" : ""}" data-act="aview" data-v="time">신청순</button><small>${byTime ? `신청이 들어온 순서대로 보임. 상태 칸에서 선발·대기를 확인하기.${betaOn() ? " (▲▼ 순번 변경은 순위순에서 할 수 있음)" : ""}` : "순위(0~4순위)에 따라 선발 → 대기 순으로 보임."}</small></div>` : "";
  const h = dsum + (betaNote || vtog ? `<div class="aptools">${betaNote}${vtog}</div>` : "") + `<div class="panel sheetwrap apscroll"><table class="grid atbl"><thead><tr><th class="seq">No.</th><th>신청순</th><th class="stick">이름</th><th>순위</th><th>구분</th><th>신청 시각</th>${mvOn ? "<th>순번 변경</th>" : ""}<th>주차</th><th>공당</th><th>물당</th><th>상태</th><th>마감 후 취소</th>${ad ? "<th>관리</th>" : ""}</tr></thead><tbody>
  ${rows.length ? rows.map((r, i) => {
    const pk = r.pid && s.park?.[r.pid]?.car;
    return `<tr class="${r.sel ? "" : "wrow"}"><td class="num seq">${i + 1}</td><td class="num">${r.auto ? "자동" : r.n}</td><td class="stick"><b>${r.pid ? esc(pname(r.pid)) : '<i class="nn">이름 입력 대기</i>'}</b>${r.pid && S.players[r.pid]?.guest ? `<button class="gedit-b" data-act="gedit" data-id="${r.pid}" title="게스트 정보 고치기" aria-label="${esc(pname(r.pid))} 게스트 정보 고치기">✏️</button>` : ""}${(() => {
      const [k, t2] = appSrc(s, r);
      return k === "auto" ? "" : `<span class="src src-${k}">${t2}</span>`;
    })()}${!c.base && r.tier >= 3 ? `<button class="metag late" data-act="tierwhy" data-k="${esc(r.k)}" title="사유 보기">후순위</button>` : ""}${capLine(r.pid, CM)}</td><td>${tcell(r)}</td>
      <td class="muted">${r.auto ? roleOf(s, r.pid) + " (자동)" : r.pid ? roleOf(s, r.pid) || (late.has(r.pid) ? "지난 경기 마감 후 취소" : "") : ""}</td>
      <td class="num muted">${r.at ? fmtTS(r.at) : "-"}</td>
      ${mvOn ? `<td class="mv">${r.auto ? "" : `<button class="btn sm" data-act="appmove" data-k="${r.k}" data-d="-1" aria-label="위로">▲</button><button class="btn sm" data-act="appmove" data-k="${r.k}" data-d="1" aria-label="아래로">▼</button><button class="btn sm" data-act="appmoveto" data-k="${r.k}" aria-label="순번 입력">#</button>`}</td>` : ""}
      <td class="muted">${pk ? `🚗 ${esc(pk)}` : ""}</td>${["ball", "drink"].map((k) => {
      const fixed = r.pid && (s.duty?.[k] || []).includes(r.pid), req = r.pid && s.dutyReq?.[k]?.[r.pid];
      return `<td class="num">${fixed ? '<b class="ok">✓ 지정</b>' : req ? '<span class="dreq">🙋 신청</span>' : ""}</td>`;
    }).join("")}<td>${r.sel ? '<b class="ok">선발</b>' : `<b class="tw">대기 ${r.wn}</b>`}</td>
      <td class="num"><input type="checkbox" class="staffck" ${ad && closed && r.pid && !r.auto ? `data-in="latetoggle" data-id="${r.pid}"` : "disabled"} aria-label="마감 후 취소"></td>
      ${ad ? `<td class="acts">${r.pid && !r.auto ? `<button class="btn sm" data-act="p0toggle" data-id="${r.pid}">${(s.p0 || []).includes(r.pid) ? "예약자 해제" : "예약자"}</button>` : ""}${r.auto ? `<button class="btn sm" data-act="staffedit" data-id="${s.date}">변경</button>` : ""}${!r.pid ? `<button class="btn sm" data-act="appnameadmin" data-id="${r.k}">이름</button>` : ""}${closed && r.pid && !r.auto ? `<button class="btn sm danger" data-act="latecancel" data-id="${r.pid}">${r.sel ? "마감 후 취소" : "대기 취소"}</button>` : ""}${canRm && !r.auto ? `<button class="btn sm danger" data-act="apprm" data-id="${r.k}" data-pid="${r.pid || ""}" aria-label="삭제" title="신청 삭제 (3순위 기록 없음)">삭제</button>` : ""}</td>` : ""}</tr>`;
  }).join("") : `<tr><td colspan="${11 + (mvOn ? 1 : 0) + (ad ? 1 : 0)}" class="empty">아직 신청자가 없음.</td></tr>`}${Object.entries(s.late || {}).filter(([, v]) => v).map(([pid, t2]) => `<tr class="lrow"><td class="num seq"></td><td class="num">-</td><td class="stick"><b>${esc(pname(pid))}</b></td><td></td><td class="muted">신청 마감 후 취소</td><td class="num muted">${fmtTS(t2)}</td>${mvOn ? "<td></td>" : ""}<td></td><td></td><td></td><td><b class="t3">취소</b></td><td class="num"><input type="checkbox" class="staffck" checked ${ad ? `data-in="lateuntoggle" data-id="${pid}"` : "disabled"} aria-label="마감 후 취소 해제"></td>${ad ? "<td></td>" : ""}</tr>`).join("")}${(() => {
    const inL = new Set(rows.map((r) => r.pid).filter(Boolean));
    const cc = Object.entries(s.cancels || {}).filter(([p0, v]) => v && S.players[p0] && !inL.has(p0) && !s.late?.[p0]).sort((x, y) => x[1] - y[1]);
    const cols = 11 + (mvOn ? 1 : 0) + (ad ? 1 : 0);
    return cc.length ? `<tr class="offhd"><td colspan="${cols}">취소 ${cc.length}명 <small>신청했다가 취소한 사람 (선발·대기 모두)</small></td></tr>` + cc.map(([pid, t2]) => `<tr class="offrow"><td class="num seq"></td><td class="num">-</td><td class="stick">${esc(pname(pid))}</td><td></td><td class="muted">취소</td><td class="num muted">${fmtTS(t2)}</td>${mvOn ? "<td></td>" : ""}<td></td><td></td><td></td><td><b class="muted">${s.cancelW?.[pid] ? "대기 취소" : "취소"}</b></td><td></td>${ad ? "<td></td>" : ""}</tr>`).join("") : "";
  })()}</tbody></table></div>`;
  const tip = ad && (canTier || canRm) ? `<p>🛠 운영진 도움말${ibm(`${canTier ? "순위 칸을 누르면 0~4순위를 직접 바꿀 수 있음(✎ 표시는 직접 바꾼 순위). " : ""}${canRm ? "“삭제”는 마감 후 취소(3순위) 기록 없이 명단에서 지움. 다음 경기 3순위로 남기려면 “마감 후 취소”를 쓰기." : ""}`)}</p>` : "";
  const prevB = c.base ? prevSessionId(s) : null;
  return h + `<div class="apnotes"><details class="rules-d"><summary>신청 ${c.sel.length + c.wait.length}${s.capacity ? " / " + s.capacity : ""}명 (선발 ${c.sel.length}명, 대기 ${c.wait.length}명)${c.base ? "" : " · <b>선착순 구장</b>"} · 순위 규칙·운영 도움말 보기</summary>${c.base ? "" : "<p><b>The Base 구장이 아니라서 순위 없이 신청 순서대로(선착순) 선발함.</b></p>"}<p>0순위 구장 예약자·경기 운영자(정원 무관) → 1순위 직전 용산 경기${prevB ? `(${fmtDate(prevB)})` : ""} 미참여 → 2순위 선착순 → 3순위 직전 경기(구장 상관없이) 신청 마감 후 취소자 → 4순위 게스트. 같은 순위 안에서는 신청 순서대로. 1순위는 다른 구장 경기를 따지지 않음. (순위는 The Base 구장에만 적용 · 다른 구장도 마감 후 취소자는 뒤로, 게스트는 맨 뒤)</p>${tip}</details></div>`;
}
const PCFIT_SEL = ".hgrid, .dgrid > section, .pside, .pncol, .rx-list, .tblwrap, .sheetwrap, .memwrap, .apscroll, .stl-groups, .rx-teams, .setsec, .capgrid, .ms-tbl, div:has(>table)";
function pcFit() {
  document.querySelectorAll("[data-pcfit]").forEach((e) => {
    e.style.maxHeight = "";
    e.style.overflowY = "";
    e.removeAttribute("data-pcfit");
  });
  document.querySelectorAll(".rx-cols.pcf").forEach((c) => {
    c.classList.remove("pcf");
    c.style.height = "";
  });
  document.querySelectorAll(".board-table").forEach((b) => {
    b.style.zoom = "";
  });
  if (!isDesk() || !S.admin || S.fs || S.dm || S.tab === "mm" || /* 회원 화면은 PC도 모바일처럼 세로 한 줄 (운영모드만 PC 넓게) */
  document.querySelector(".dmroot,.mmfs")) return;
  {
    const bt = document.querySelector(".wrap .board-table");
    if (bt) {
      const nb = document.querySelector(".nextbar"), nv = document.querySelector(".tabs nav");
      const r = bt.getBoundingClientRect();
      const trail = document.documentElement.scrollHeight - (r.bottom + scrollY);
      const lim = Math.min((nb ? nb.getBoundingClientRect().top : nv ? nv.getBoundingClientRect().top : innerHeight) - 12, innerHeight - trail);
      if (r.bottom > lim && r.height > 0) bt.style.zoom = Math.max(0.5, (lim - r.top) / r.height).toFixed(3);
    }
  }
  {
    const nv = document.querySelector(".tabs nav");
    document.documentElement.style.setProperty("--pbw", Math.max(16, Math.round(innerHeight - (nv ? nv.getBoundingClientRect().top : innerHeight) + 8)) + "px");
  }
  document.querySelectorAll(".setwrap:not(.st2)").forEach((w2) => {
    [...w2.children].filter((x) => x.classList.contains("setsec") && !x.children.length).forEach((x) => x.remove());
    const secs = [...w2.children].filter((x) => x.classList.contains("setsec") && x.offsetHeight > 0);
    if (secs.length < 2) return;
    const L = document.createElement("div"), R2 = document.createElement("div");
    L.className = "rx-l";
    R2.className = "rx-r";
    if ((S.setv || "me") === "me") {
      L.appendChild(secs[0]);
      secs.slice(1).forEach((x) => R2.appendChild(x));
    } else {
      const hs = secs.map((x) => x.offsetHeight);
      let a = 0, b = 0;
      secs.forEach((x, i) => {
        if (a <= b) {
          L.appendChild(x);
          a += hs[i];
        } else {
          R2.appendChild(x);
          b += hs[i];
        }
      });
    }
    [...w2.children].filter((x) => x !== L && x !== R2).forEach((x) => R2.appendChild(x));
    w2.append(L, R2);
    w2.classList.add("st2", "rx-cols");
  });
  const nav = document.querySelector(".tabs nav");
  const bottom = (nav ? nav.getBoundingClientRect().top : innerHeight) - 14;
  document.querySelectorAll(".rx-cols").forEach((c) => {
    const cols = [...c.children];
    const top = c.getBoundingClientRect().top + scrollY;
    const lb = !!c.querySelector(":scope>.rx-l>.rx-me");
    const hx = () => lb ? [...cols[0].querySelectorAll(".rx-me-hl")].reduce((a, e) => a + e.scrollHeight - e.clientHeight, 0) : 0;
    const nat = lb ? cols[0].scrollHeight + hx() : Math.max(...cols.map((x) => x.scrollHeight));
    const avail = bottom + scrollY - top;
    const res = c.classList.contains("rx-cols-res");
    const h = Math.max(260, res ? Math.ceil(nat) + 2 : Math.min(avail, Math.ceil(nat) + 2));
    c.style.height = h + "px";
    c.classList.add("pcf");
    {
      const d = Math.max(...cols.map((x) => lb && x !== cols[0] ? 0 : x.scrollHeight - x.clientHeight + (x === cols[0] ? hx() : 0)));
      if (d > 0 && (res || h + d <= avail)) c.style.height = h + d + "px";
    }
    const over = document.documentElement.scrollHeight - innerHeight;
    if (over > 0 && !res) c.style.height = Math.max(260, h - over) + "px";
  });
  const docH = () => document.documentElement.scrollHeight;
  for (let k = 0; k < 6; k++) {
    const over = docH() - innerHeight;
    if (over <= 0) break;
    const C = [...document.querySelectorAll(".wrap " + PCFIT_SEL.split(", ").join(", .wrap "))].filter((e2) => !e2.closest(".rx-cols.pcf") && !e2.hasAttribute("data-pcfit") && e2.scrollHeight > 200 && !e2.querySelector("[data-pcfit]")).sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height);
    const e = C.find((x) => !C.some((y) => y !== x && x.contains(y) && y.getBoundingClientRect().height > x.getBoundingClientRect().height - over));
    if (!e) break;
    const h = e.getBoundingClientRect().height;
    e.style.maxHeight = Math.max(e.matches(".tcards") ? 300 : 160, Math.floor(h - over)) + "px";
    e.style.overflowY = "auto";
    e.setAttribute("data-pcfit", "1");
  }
  for (const F of document.querySelectorAll("[data-pcfit]")) {
    innerHeight - document.documentElement.scrollHeight - (document.documentElement.scrollHeight > innerHeight ? 0 : 0);
    innerHeight - Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    innerHeight - (document.querySelector(".tabs nav")?.getBoundingClientRect().top || innerHeight);
    const cur2 = F.getBoundingClientRect().height, need = F.scrollHeight;
    if (need > cur2 + 2) {
      const btm = (document.querySelector(".nextbar")?.getBoundingClientRect().top || document.querySelector(".tabs nav")?.getBoundingClientRect().top || innerHeight) - 12;
      const last = [...document.querySelectorAll(".wrap > *:not(.nb-sp):not(.nextbar):not(.chatdock):not(.chatdock-space)")].filter((e) => e.getBoundingClientRect().height).pop();
      const free = last ? Math.floor(btm - last.getBoundingClientRect().bottom) : 0;
      if (free > 4) F.style.maxHeight = Math.min(need, cur2 + free) + "px";
    }
  }
  const left = document.documentElement.scrollHeight - innerHeight;
  if (left > 0) {
    const F = [...document.querySelectorAll("[data-pcfit]")].sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0];
    if (F) F.style.maxHeight = Math.max(120, Math.round(F.getBoundingClientRect().height - left)) + "px";
  }
}
function monthsWithSessions() {
  return [...new Set(Object.keys(S.sessions).map((id) => id.slice(0, 7)))].sort();
}
function defaultMonth() {
  const ms = monthsWithSessions();
  const t2 = today().slice(0, 7);
  const d = /* @__PURE__ */ new Date();
  const nx = `${d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()}-${p2(d.getMonth() === 11 ? 1 : d.getMonth() + 2)}`;
  return ms.includes(nx) ? nx : ms.includes(t2) ? t2 : ms[ms.length - 1] || t2;
}
function schedCfg() {
  return { tag: "WEEKDAYS FUTSAL CLUB", footer: "", ...S.meta?.sched || {} };
}
function md(id) {
  const [, m, d] = id.split("-");
  return `${+m}/${+d}(${dow(id)})`;
}
async function drawSchedule(ym, fk) {
  const ss0 = Object.keys(S.sessions).filter((id) => id.startsWith(ym));
  const fl = schedCfg().footer.split("\n").filter((l, i, a) => i < 8).length;
  const W = 1080, H = Math.max(1515, 895 + 124 + 66 * Math.max(6, ss0.length) + 80 + fl * 50 + 50);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const ssT = Object.keys(S.sessions).filter((id) => id.startsWith(ym)).map((id) => S.sessions[id]);
  const PF = await posterFonts([schedCfg().footer, schedCfg().tag, ...ssT.map((x) => (x.venue || "") + idsToNames(x.p0))], fk);
  const img = await emblem();
  const LAT = PF.LAT;
  PF.KR;
  const BD = PF.BD;
  let gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#2A7A3B");
  gr.addColorStop(1, "#2E8744");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#23693A";
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(W, 0);
  g.lineTo(W, 520);
  g.lineTo(0, 150);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.92)";
  g.lineWidth = 34;
  g.beginPath();
  g.moveTo(-20, 160);
  g.lineTo(W + 20, 520);
  g.stroke();
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(640, 360);
  g.lineTo(W + 20, 230);
  g.stroke();
  g.fillStyle = "#fff";
  g.font = `30px ${BD}`;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillText(schedCfg().tag, 36, 56);
  g.save();
  g.shadowColor = "rgba(0,0,0,.4)";
  g.shadowBlur = 30;
  g.shadowOffsetY = 12;
  badge(g, img, W / 2, 272, 170);
  g.restore();
  badge(g, img, W / 2, 272, 170);
  const [y, m] = ym.split("-");
  g.textAlign = "center";
  g.fillStyle = "#FF9F1C";
  g.font = `112px ${LAT}`;
  g.fillText(`${y}. ${m}.`, W / 2, 610);
  g.fillStyle = "#fff";
  g.font = `112px ${LAT}`;
  g.fillText("WEEKDAYS", W / 2, 730);
  g.fillText("MATCH SCHEDULE", W / 2, 850);
  const ss = Object.keys(S.sessions).filter((id) => id.startsWith(ym)).sort().map((id) => S.sessions[id]);
  const openHs = [...new Set(ss.map((s) => (s.applyOpen || "").slice(11, 13)).filter(Boolean))];
  const fixedH = openHs.length === 1 ? +openHs[0] : null;
  const cols = [["회차", 150], ["일시", 270], ["장소", 210], [fixedH != null ? `신청
(${fixedH}시 고정)` : "신청 오픈", 180], ["예약자", 150]];
  const x0 = (W - cols.reduce((a, c2) => a + c2[1], 0)) / 2, ty = 895, hh = 124, rh = 66, nrows = Math.max(6, ss.length);
  g.fillStyle = "#A9D18E";
  g.fillRect(x0, ty, W - 2 * x0, hh);
  g.fillStyle = "#fff";
  g.fillRect(x0, ty + hh, W - 2 * x0, rh * nrows);
  g.strokeStyle = "#9AA3A0";
  g.lineWidth = 2;
  g.strokeRect(x0, ty, W - 2 * x0, hh + rh * nrows);
  let cx = x0;
  cols.forEach(([t2, w2], i) => {
    if (i) {
      g.beginPath();
      g.moveTo(cx, ty);
      g.lineTo(cx, ty + hh + rh * nrows);
      g.stroke();
    }
    g.fillStyle = "#131C2B";
    g.font = `34px ${BD}`;
    const ls = t2.split("\n");
    ls.forEach((l, j) => g.fillText(l, cx + w2 / 2, ty + hh / 2 + 12 + (j - (ls.length - 1) / 2) * 42));
    cx += w2;
  });
  for (let r = 0; r <= nrows; r++) {
    g.beginPath();
    g.moveTo(x0, ty + hh + r * rh);
    g.lineTo(W - x0, ty + hh + r * rh);
    g.stroke();
  }
  ss.forEach((s, r) => {
    const yy = ty + hh + r * rh + rh / 2 + 12;
    let cx2 = x0;
    const vals = [[s.no ? `${s.no}회` : "", "#131C2B"], [`${md(s.date)} ${+String(s.time || "00").slice(0, 2)}시`, "#C0392B"], [s.venue || "", "#131C2B"], [s.applyOpen ? md(s.applyOpen.slice(0, 10)) + (fixedH == null ? " " + s.applyOpen.slice(11, 16) : "") : "", "#131C2B"], [idsToNames(s.p0), "#131C2B"]];
    vals.forEach(([v, col], i) => {
      const w2 = cols[i][1];
      g.fillStyle = col;
      fitFont(g, v, `{s}px ${BD}`, 32, w2 - 16);
      g.fillText(v, cx2 + w2 / 2, yy);
      cx2 += w2;
    });
  });
  const fy = ty + hh + rh * nrows + 70;
  g.textAlign = "left";
  g.fillStyle = "#fff";
  g.font = `34px ${BD}`;
  schedCfg().footer.split("\n").slice(0, 8).forEach((l, i) => {
    fitFont(g, l, `{s}px ${BD}`, 34, W - 2 * x0);
    g.fillText(l, x0 + 10, fy + i * 50);
  });
  return c;
}
async function refreshSchedule() {
  const ym = S.schedYm || defaultMonth();
  const c = await drawSched(ym);
  (S.schedImg ?? (S.schedImg = {}))[ym] = c.toDataURL("image/png");
  const el = document.querySelector("img.schedimg");
  if (el) el.src = S.schedImg[ym];
  else render();
}
async function shareBlob(b, name, download) {
  const file = new File([b], name, { type: "image/png" });
  if (!download && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  if (S.store?.dl) {
    try {
      await S.store.dl.save({ filename: name, data: b });
      toast("이미지를 저장함.");
    } catch (e) {
      if (e?.code !== "declined") toast("이 화면에서는 저장할 수 없음.");
    }
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1e3);
  toast("이미지를 저장함.");
}
function schedPanel() {
  const ms = monthsWithSessions();
  const ym = S.schedYm || defaultMonth();
  const img = S.schedImg?.[ym];
  if (!img && !S.schedBusy) {
    S.schedBusy = 1;
    queueMicrotask(() => refreshSchedule().catch((e) => console.error(e)).finally(() => {
      S.schedBusy = 0;
    }));
  }
  const cf = schedCfg();
  const ss = Object.keys(S.sessions).filter((id) => id.startsWith(ym));
  const noNo = ss.filter((id) => !S.sessions[id].no).length;
  if (S.admin) queueMicrotask(() => fillThumbs("sched", ym));
  const monthSel = `<select id="sch-ym" class="inp" style="margin-top:12px;max-width:460px" data-in="schedym">${ms.map((x) => `<option value="${x}" ${x === ym ? "selected" : ""}>${x.replace("-", "년 ")}월 (${Object.keys(S.sessions).filter((id) => id.startsWith(x)).length}경기)</option>`).join("")}</select>`;
  const form = `<h2>포스터에 들어갈 내용${ib(`입력하면 바로 반영됨`)}</h2><div class="panel pad pform">
    <div class="field"><label for="sch-tag">🏷️ 왼쪽 위 문구</label><input id="sch-tag" class="inp" type="text" value="${esc(cf.tag)}" data-in="schedf" data-f="tag"></div>
    <div class="field"><label for="sch-ft">📢 아래 안내 문구 <small class="muted">줄바꿈으로 여러 줄</small></label><textarea id="sch-ft" class="inp" rows="3" data-in="schedf" data-f="footer" placeholder="회장 홍길동 : 010-0000-0000&#10;※매달 변경 가능성 있음">${esc(cf.footer)}</textarea></div>
    ${ibm(`경기관리에 입력한 일정(회차, 날짜·시간, 장소, 신청 오픈, 구장 예약자)으로 자동으로 만들어짐.`)}<p class="note" style="margin:6px 0 0">${noNo ? ` 회차가 비어 있는 경기가 ${noNo}개 있음. 경기관리 표의 "회차" 칸에 입력하면 표에 들어감.` : ""}</p></div>`;
  return monthSel + `<div class="dgrid"><section>${S.admin ? form + designPanel("sched", ym, schedDesign()) : ""}</section><section><h2>포스터 미리보기</h2>
    <img class="poster schedimg" alt="${ym} 월별 일정표 미리보기" src="${img || ""}" width="1080" height="1515">
    <div class="row" style="margin-top:10px"><button class="btn primary" data-act="schedshare">공유하기</button><button class="btn" data-act="scheddl">이미지 저장</button></div></section></div>`;
}
const CMAP = { "흰": "WHITE", "화": "WHITE", "검": "BLACK", "블": "BLACK", "파": "BLUE", "빨": "RED", "레": "RED", "노": "YELLOW", "옐": "YELLOW", "초": "GREEN", "그": "GREEN" };
function colorWord(w2) {
  w2 = (w2 || "").trim();
  const up = w2.toUpperCase();
  const p = PALETTE.find((x) => up.startsWith(x.name));
  if (p) return p.name;
  return CMAP[w2[0]] || null;
}
function parseRecord(txt) {
  const sec = {};
  let cur2 = null;
  for (const raw of txt.split(/\r?\n/)) {
    const l = raw.trim();
    if (!l) continue;
    const m = l.match(/^\[(.+?)\]\s*(.*)$/);
    if (m) {
      cur2 = m[1].replace(/\s/g, "");
      sec[cur2] = sec[cur2] || [];
      if (m[2]) sec[cur2].push(m[2]);
      continue;
    }
    if (cur2) sec[cur2].push(l);
  }
  const pick = (...keys) => {
    const k = Object.keys(sec).find((x) => keys.some((y) => x.includes(y)));
    return k ? sec[k] : [];
  };
  const names = (lines) => lines.join(" ").split(/[\s,]+/).map((x) => x.trim()).filter((x) => x && x !== "없음");
  const teams = [];
  for (const l of pick("팀")) {
    const m = l.match(/^(\S+)(?:\s+(\S+))?\s*[:：]\s*(.+)$/);
    if (!m) continue;
    const col = colorWord(m[2] || m[1]) || colorWord(m[1]);
    if (col) teams.push({ color: col, players: names([m[3]]) });
  }
  const results = [];
  for (const l of pick("결과")) {
    const m = l.match(/^(\S+)\s+(\d+)\s+(\d+)\s+(\S+)$/);
    if (m) {
      const a = colorWord(m[1]), b = colorWord(m[4]);
      if (a && b) results.push({ home: a, hg: +m[2], ag: +m[3], away: b });
    }
  }
  return { ops: names(pick("운영")), res: names(pick("예약")), t1: names(pick("1순위")), t2: names(pick("2순위")), t3: names(pick("3순위")), wait: names(pick("대기")), late: names(pick("마감", "취소")), teams, results };
}
function importTemplate() {
  return `[경기운영] 없음
[경기장 예약자] 김바우

[1순위]
손효석 이도형 김민혁 손준민 안준영 이호열
박종현 지유균

[2순위 참확정]
김민준 강인호 한준호 윤창민 이준현 양성필
이정욱 이태명 이건

[대기]
도현우 고광원 권순업 문태웅

[마감취소]
김동준

[팀] (맨 앞 이름이 주장)
파 BLUE: 김민혁 이도형 안준영 한준호 윤창민 이정욱
검 BLACK: 이준현 김바우 박종현 강인호 양성필 손효석
흰 WHITE: 이태명 김민준 지유균 손준민 이호열 이건

[경기결과]
흰 0 0 검
파 0 2 검
파 1 5 흰
파 2 1 검
흰 0 1 검
흰 4 1 파
흰 1 1 검
파 1 0 검
파 3 3 흰`;
}
async function importRecord(f) {
  const r = parseRecord(f.text);
  const sid = f.date;
  if (r.teams.length !== 3) {
    toast("[팀] 칸에 세 팀(색: 이름들)을 적기.");
    return false;
  }
  if (!r.results.length) {
    toast("[경기결과]를 찾지 못함.");
    return false;
  }
  const tcol = r.teams.map((t4) => t4.color);
  const bad = r.results.find((x) => !tcol.includes(x.home) || !tcol.includes(x.away));
  if (bad) {
    toast(`결과의 색(${bad.home}/${bad.away})이 팀 색과 맞지 않음.`);
    return false;
  }
  if (S.sessions[sid] && !confirm(`${fmtDate(sid)} 경기 기록이 이미 있음. 붙여넣은 내용으로 바꿀까요? (기존 대진과 골 기록은 지워짐)`)) return false;
  const id = async (n) => await ensurePlayer(n);
  const ids = async (arr) => {
    const o = [];
    for (const n of arr) {
      const x = await id(n);
      if (x && !o.includes(x)) o.push(x);
    }
    return o;
  };
  const ops = await ids(r.ops), res = await ids(r.res), t1 = await ids(r.t1), t2 = await ids(r.t2), t3 = await ids(r.t3), wait = await ids(r.wait), late = await ids(r.late);
  const K = {};
  const teams = {};
  const captains = {};
  for (let i = 0; i < 3; i++) {
    const k = KEYS[i];
    K[r.teams[i].color] = k;
    const ps = await ids(r.teams[i].players);
    teams[k] = { players: ps, colorName: r.teams[i].color };
    captains[k] = ps[0] || null;
  }
  const applicants = [.../* @__PURE__ */ new Set([...res, ...ops, ...t1, ...t2, ...t3])];
  const at0 = (/* @__PURE__ */ new Date(sid + "T12:00")).getTime();
  const tierOf = (p) => t1.includes(p) ? 1 : t3.includes(p) ? 3 : 2;
  const apps = applicants.filter((p) => !res.includes(p) && !ops.includes(p)).concat(wait).map((p, i) => ({ k: "imp" + i, pid: p, uid: "import", at: at0 + i * 1e3, tier: tierOf(p) }));
  const doc = {
    date: sid,
    time: f.time || DEFAULTS.time,
    venue: f.venue || DEFAULTS.venue,
    evpw: "",
    notice: DEFAULTS.notice || "",
    capacity: +f.capacity || DEFAULTS.capacity || 18,
    applyOpen: shiftDate(sid, DEFAULTS.openDays, DEFAULTS.openTime),
    applyClose: shiftDate(sid, DEFAULTS.closeDays, DEFAULTS.closeTime),
    stage: "match",
    draftStatus: "done",
    applicants,
    waitlist: wait,
    apps,
    p0: res,
    ops,
    late: Object.fromEntries(late.map((p) => [p, at0])),
    captains,
    captainTokens: { A: null, B: null, C: null },
    order: [...K3],
    picks: [],
    pending: null,
    teams,
    timing: DEF_TIMING,
    mom: {},
    no: S.sessions[sid]?.no || 0,
    imported: true,
    createdAt: Date.now()
  };
  return await w(async () => {
    for (const [eid, e] of Object.entries(S.events)) if (e.session === sid) await S.store.del("events/" + eid);
    for (const m of sessMatches(sid)) await S.store.del(mp(m.id));
    await S.store.set(sp(sid), doc);
    let ev = 0;
    for (let i = 0; i < r.results.length; i++) {
      const x = r.results[i];
      const n = i + 1;
      const mid = `${sid}_${n}`;
      const hk = K[x.home], ak = K[x.away];
      await S.store.set(mp(mid), { session: sid, n, round: Math.floor(i / 3) + 1, slot: i % 3 + 1, home: hk, away: ak, status: "done", timer: { running: false, acc: 605, startedAt: 0 }, endedAt: at0 + n });
      for (const [tk, g] of [[hk, x.hg], [ak, x.ag]]) for (let j = 0; j < g; j++) {
        ev++;
        await S.store.set(`events/imp${sid.replace(/-/g, "")}e${String(ev).padStart(3, "0")}`, { session: sid, match: mid, team: tk, scorer: null, assist: null, og: false, sec: 60 * (j + 1), half: "h1", at: at0 + ev });
      }
    }
  }, `${fmtDate(sid)} 경기 기록을 넣음.`);
}
function importSheet() {
  const f = S.imp || (S.imp = { date: Object.keys(S.sessions).filter((id) => id <= today() && !sessMatches(id).length).sort().pop() || today(), time: "21:00", venue: "용산 7구장", capacity: 18, text: importTemplate() });
  return `<h4>경기 기록 붙여넣기${ib(`정리해 둔 지난 경기 기록을 붙여넣으면 경기 기록으로 저장됨. [팀] 칸은 "색 이름: 선수들" 형식이고, 맨 앞 이름이 주장. 경기결과는 "흰 0 0 검"처럼 한 줄에 한 경기. 득점자는 비워 두고, 나중에 경기진행 → 경기에서 채울 수 있음.`)}</h4>
  <div class="panel"><div class="field grid2c"><label>날짜<input class="inp" type="date" value="${esc(f.date)}" data-in="impf" data-f="date"></label><label>시간<input class="inp" type="time" value="${esc(f.time)}" data-in="impf" data-f="time"></label></div>
  <div class="field grid2c"><label>장소<input class="inp" type="text" value="${esc(f.venue)}" list="venue-list" data-in="impf" data-f="venue"></label><label>정원<input class="inp" type="number" value="${f.capacity}" data-in="impf" data-f="capacity"></label></div>
  <div class="field"><label>기록<textarea class="inp" style="min-height:300px;font-size:14px" data-in="impf" data-f="text">${esc(f.text)}</textarea></label></div></div>
  <div class="row" style="margin-top:12px"><button class="btn primary" data-act="impgo">기록 저장</button></div>`;
}
async function sha(txt) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const pinHash = (pid, pin) => sha(`${pid}:${pin}:wd-futsal-v1`);
function loadAuth() {
  try {
    const s = sessionStorage.getItem("wf:auth");
    if (s) return JSON.parse(s);
  } catch {
  }
  return load("auth", null);
}
function saveAuth(a, remember) {
  try {
    sessionStorage.removeItem("wf:auth");
  } catch {
  }
  save("auth", null);
  if (!a) return;
  if (remember) save("auth", a);
  else try {
    sessionStorage.setItem("wf:auth", JSON.stringify(a));
  } catch {
  }
}
function loginFields(prefix, name) {
  return `<div class="field"><label for="${prefix}-name">이름</label><input id="${prefix}-name" class="inp" type="text" maxlength="20" value="${esc(name || "")}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><p class="lgerr" id="${prefix}-err" role="alert" hidden></p></div>
  <div class="field"><label for="${prefix}-pin">비밀번호 (숫자 4자리)</label><input id="${prefix}-pin" class="inp pin" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="••••">${ibm(`처음이면 지금 입력한 번호가 내 비밀번호로 등록됨.`)}</div>
  <label class="ck autock"><input type="checkbox" id="${prefix}-auto" checked> 자동 로그인 (이 기기에서 다음에도 로그인 유지)</label>`;
}
async function loginFlow(name, pin, remember) {
  name = (name || "").replace(/\(\s*게\s*\)/g, "").trim().slice(0, 20);
  pin = (pin || "").trim();
  if (!name) {
    toast("이름을 입력하기.");
    return null;
  }
  if (!/^\d{4}$/.test(pin)) {
    toast("비밀번호는 숫자 4자리로 입력하기.");
    return null;
  }
  if (name === MASTER_P.name && pin === "1009" && !findPlayer(name)) {
    S.players[MASTER_PID] = MASTER_P;
    S.auth = { pid: MASTER_PID, h: "m" };
    saveAuth(S.auth, remember);
    S.me = "운영진";
    toast("마스터 계정으로 들어옴");
    return MASTER_PID;
  }
  if (name === TEST_P.name && pin === "9999" && !findPlayer(name)) {
    S.players[TEST_PID] = TEST_P;
    S.auth = { pid: TEST_PID, h: "test" };
    saveAuth(S.auth, remember);
    S.me = name;
    save("me", name);
    guardTest();
    toast("테스트 계정으로 들어옴 · 일반 회원 화면 (보기 전용)");
    return TEST_PID;
  }
  const pid = findPlayer(name);
  if (!pid) {
    const msg = "회원 명단에 없는 이름. 이름을 다시 확인하기.";
    toast(msg);
    document.querySelectorAll(".lgerr").forEach((e) => {
      e.textContent = `"${name}" — ${msg}`;
      e.hidden = false;
    });
    return null;
  }
  if (isGone(S.players[pid])) {
    const msg = `${MSTAT[mstatus(S.players[pid])]} 처리된 회원이라 로그인할 수 없음. 운영진에게 문의하기.`;
    toast(msg);
    document.querySelectorAll(".lgerr").forEach((e) => {
      e.textContent = msg;
      e.hidden = false;
    });
    return null;
  }
  const h = await pinHash(pid, pin);
  let a = null;
  try {
    a = await S.store.get("auth/" + pid);
  } catch {
  }
  if (!a || !a.h) {
    if (!confirm(`${name} 님의 비밀번호를 ${pin.replace(/./g, "•")}(으)로 등록할까요? 다른 기기에서도 이 번호로 로그인함.`)) return null;
    if (!await w(() => S.store.set("auth/" + pid, { h, at: Date.now() }))) return null;
    toast("비밀번호를 등록함.");
  } else if (a.h !== h) {
    toast("비밀번호가 다름. 잊었다면 운영진에게 초기화를 요청하기.");
    return null;
  }
  S.auth = { pid, h };
  saveAuth(S.auth, remember);
  S.me = name;
  save("me", name);
  return pid;
}
function loginScreen() {
  return `<div class="lgscreen"><div class="lgcard"><img src="${EMBLEM_SRC}" alt="" class="lgemb"><h1>${esc(CFG.club?.name || "WEEKDAYS FUTSAL CLUB")}</h1><p class="lgsub">이름과 비밀번호 4자리로 로그인함</p>
    <div class="panel">${loginFields("lg", S.me)}<div class="pad" style="padding-top:4px"><button class="btn primary block lgbtn cta" data-act="login">로그인</button></div></div>
    ${ibm(`처음이면 지금 입력한 비밀번호로 바로 등록됨. 비밀번호를 잊었다면 운영진에게 초기화를 요청하기.`)}
    <button class="linkbtn" data-act="opmode">운영진이신가요? 운영모드로 들어가기 ›</button></div></div>`;
}
function logout() {
  setTimeout(() => {
    S.badgeN = null;
    syncBadge();
  }, 0);
  const pt = load("pushToken", null);
  if (pt) {
    S.store?.del("pushTokens/" + pt).catch(() => {
    });
    save("pushToken", null);
  }
  S.auth = null;
  saveAuth(null);
  S.me = "";
  save("me", "");
  toast("로그아웃함.");
  render();
}
async function verifyAuth() {
  if (!S.auth) return;
  if (isMaster()) {
    S.players[MASTER_PID] = MASTER_P;
    S.me = "운영진";
    render();
    return;
  }
  if (isTest()) {
    S.players[TEST_PID] = TEST_P;
    S.me = TEST_P.name;
    guardTest();
    render();
    return;
  }
  try {
    const a = await S.store.get("auth/" + S.auth.pid);
    if (!a || a.h !== S.auth.h || !S.players[S.auth.pid] || isGone(S.players[S.auth.pid])) {
      const g = isGone(S.players[S.auth.pid]);
      S.auth = null;
      saveAuth(null);
      toast(g ? "탈퇴·제명 처리되어 로그아웃됨." : "다시 로그인하기.");
      render();
    } else {
      S.me = S.players[S.auth.pid].name;
      render();
    }
  } catch {
  }
}
const devOS = () => {
  const ua = navigator.userAgent;
  return /SamsungBrowser/i.test(ua) ? "sam" : /Android/i.test(ua) ? "chr" : /iPhone|iPad|iPod/i.test(ua) || /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1 ? "ios" : "";
};
function installable() {
  return !isStandalone() && !S.installed && (!!S.bip || !!devOS());
}
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  S.bip = e;
  try {
    render();
  } catch {
  }
});
addEventListener("appinstalled", () => {
  S.installed = true;
  S.bip = null;
  try {
    render();
  } catch {
  }
});
function myContact() {
  const pid = myPid();
  if (!pid) return {};
  if (S.contacts?.[pid]) return S.contacts[pid];
  if (S.myC?.pid === pid) return S.myC.d || {};
  if (S.store && !S.myCLoading) {
    S.myCLoading = true;
    S.store.get("contacts/" + pid).then((d) => {
      S.myC = { pid, d: d || {} };
      S.myCLoading = false;
      render();
    }).catch(() => {
      S.myCLoading = false;
    });
  }
  return {};
}
async function saveMyContact(patch) {
  const pid = myPid();
  if (!pid) return false;
  const cur2 = await S.store.get("contacts/" + pid) || {};
  delete cur2.id;
  const d = { ...cur2, ...patch };
  await S.store.set("contacts/" + pid, d);
  S.myC = { pid, d };
  if (S.contacts) S.contacts[pid] = d;
  return true;
}
const fmtTel = (v) => {
  const n = String(v || "").replace(/[^0-9]/g, "");
  return n.replace(/^(01\d)(\d{3,4})(\d{4})$/, "$1-$2-$3") || "";
};
function myInfoTiles() {
  const c = myContact();
  const T = [["car", "차량번호", myCar()], ["phone", "연락처", c.phone || ""], ["birth", "생년월일", c.birth || ""]];
  const IC = { car: '<path d="M5 17h14M5 17a2 2 0 1 1-4 0v-5l2-5h18l2 5v5a2 2 0 1 1-4 0"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>', phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>', birth: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>' };
  return `<div class="qtiles qt-me" style="--n:3">${T.map(([k, l, v]) => `<button class="qtile" data-act="myfield" data-k="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg><b>${l}</b><small class="${v ? "set" : ""}">${v ? esc(v) : "입력하기"}</small></button>`).join("")}</div>`;
}
function myFieldSheet(k) {
  const c = myContact();
  if (k === "car") return `<h4>🚗 내 차량번호</h4><p>주차 신청할 때 자동으로 채워짐.</p><input id="me-car" class="inp" type="text" maxlength="12" placeholder="예: 12가3456" value="${esc(myCar())}" autocomplete="off"><div class="row" style="margin-top:12px"><button class="btn primary" data-act="carsave">저장</button></div>`;
  if (k === "phone") return `<h4>📞 연락처</h4><p>운영진만 볼 수 있음. 경기 연락이 필요할 때 씀.</p><input id="me-phone" class="inp" type="tel" inputmode="tel" maxlength="13" placeholder="010-0000-0000" value="${esc(c.phone || "")}" autocomplete="tel"><div class="row" style="margin-top:12px"><button class="btn primary" data-act="mesave">저장</button></div>`;
  return `<h4>🎂 생년월일</h4><p>숫자 6자리 (예: 900101)</p><input id="me-birth" class="inp" type="text" inputmode="numeric" maxlength="8" placeholder="예: 900101" value="${esc(c.birth || "")}" autocomplete="off"><div class="row" style="margin-top:12px"><button class="btn primary" data-act="mesave">저장</button></div>`;
}
function myCar() {
  const pid = myPid();
  return pid && S.contacts?.[pid]?.car || load("car", "") || "";
}
async function adminPinOk(pin) {
  const h = S.meta?.admin?.h;
  if (h) return await sha("wd-admin:" + pin) === h;
  return pin === String(CFG.adminPin ?? "0000");
}
function loginCard() {
  if (S.auth && S.players[S.auth.pid]) {
    const auto = !!load("auth", null);
    return `<div class="panel pad logged"><div class="lg-me"><span class="av on">${esc(pname(S.auth.pid).slice(-2))}</span><div><b>${esc(pname(S.auth.pid))}</b><small>${auto ? "자동 로그인 켜짐" : "이번 접속에만 로그인"}</small></div></div>
      <div class="row"><button class="btn" data-act="pinchange">비밀번호 변경</button><button class="btn" data-act="logout">로그아웃</button></div>
      ${myInfoTiles()}</div>`;
  }
  return `<div class="panel">${loginFields("lg", S.me)}<div class="pad" style="padding-top:4px"><button class="btn primary block" data-act="login">로그인</button></div></div>`;
}
function pushGroups(s0) {
  if (!s0) return {};
  const c = s0.stage === "apply" ? classify(s0) : null;
  const all = c ? c.rows.map((r) => r.pid) : [...s0.applicants || [], ...s0.waitlist || []];
  const sel = c ? c.sel.map((r) => r.pid) : s0.applicants || [];
  const duty = (k) => {
    const fix = s0.duty?.[k] || [];
    return fix.length ? fix : Object.entries(s0.dutyReq?.[k] || {}).filter(([, v]) => v).map(([p0]) => p0);
  };
  const uniq = (a) => [...new Set(a.filter((p0) => p0 && S.players[p0]))];
  return { apps: uniq(all), sel: uniq(sel), ball: uniq(duty("ball")), drink: uniq(duty("drink")), park: uniq(Object.keys(s0.park || {}).filter((p0) => s0.park[p0])) };
}
const RULE_TARGETS = [["all", "전체 회원"], ["apps", "신청자 (대기 포함)"], ["unapplied", "아직 신청 안 한 회원"], ["sel", "참가자 (대기 제외)"], ["ball", "⚽ 공당"], ["drink", "🥤 물당"], ["park", "🚗 주차 신청자"]];
const RULE_EVENTS = [["applyOpen", "신청 오픈"], ["applyClose", "신청 마감"], ["match", "경기 시작"]];
const SYS_RULES = {
  sys_open: { sys: "open", ptype: "open", kind: "event", event: "applyOpen", offsetMin: 0, target: "all", title: "📢 경기 신청 Open", body: "{날짜} {시간} · {구장}\n지금 앱에서 신청하기! (선착순)" },
  sys_closing: { sys: "closing", ptype: "closing", kind: "event", event: "applyClose", offsetMin: -120, target: "unapplied", title: "⏰ 신청 마감 2시간 전", body: "{날짜} {시간} · {구장}\n아직 신청하지 않음." },
  sys_day: { sys: "day", ptype: "day", kind: "event", event: "match", offsetMin: -540, target: "sel", title: "⚽ 오늘 {시간} 경기가 있음", body: "{구장}\n공당 {공당} · 물당 {물당}" },
  sys_promote: { sys: "promote", ptype: "promote", kind: "trigger", trigger: "promote", title: "🎉 선발됨!", body: "{날짜} 경기 대기에서 선발로 올라감. 꼭 참석하기!" },
  sys_captain: { sys: "captain", ptype: "captain", kind: "trigger", trigger: "captain", title: "Ⓒ 주장으로 지정됨", body: "{날짜} 경기 주장. 앱에서 드래프트에 참여하기." },
  sys_team: { sys: "team", ptype: "team", kind: "trigger", trigger: "team", title: "📣 팀 발표! 내 팀은 {팀}", body: "{날짜} 경기 · 주장 {주장}\n팀원 {팀원}" }
};
const TRIGGER_DESC = { promote: ["누군가 취소해서 대기에서 선발로 올라갔을 때", "올라간 회원 본인", "{날짜} {시간} {구장}"], captain: ["운영진이 주장으로 지정했을 때", "주장이 된 회원", "{날짜} {시간} {구장} {팀} {주장}"], team: ["드래프트가 끝났을 때", "각 팀원", "{날짜} {시간} {구장} {팀} {주장} {팀원}"] };
async function fixCapRule() {
  const t2 = S.rules?.sys_captain?.title;
  if (!S.admin || S.capRuleFix || !t2?.includes("👑")) return;
  S.capRuleFix = true;
  try {
    await S.store.update("pushRules/sys_captain", { title: t2.replaceAll("👑", "Ⓒ") });
  } catch (e) {
    console.warn(e);
  }
}
async function seedSysRules() {
  if (S.sysSeeding || !S.rules || !S.admin) return;
  const miss = Object.keys(SYS_RULES).filter((id) => !S.rules[id]);
  if (!miss.length) return;
  S.sysSeeding = true;
  try {
    for (const id of miss) {
      const def = SYS_RULES[id];
      const sentFor = {};
      if (def.kind === "event") Object.entries(S.sessions).forEach(([sid, x]) => {
        const n = x.notified || {};
        if (n[def.sys]) sentFor[sid] = n[def.sys];
      });
      await S.store.set("pushRules/" + id, { ...def, on: true, sentFor, createdAt: 1 });
    }
  } catch (e) {
    console.warn(e);
  }
  S.sysSeeding = false;
}
function ruleDesc(R2) {
  if (R2.kind === "trigger") {
    const d = TRIGGER_DESC[R2.trigger] || ["", ""];
    return `${d[0]} · ${d[1]}`;
  }
  const tg = (RULE_TARGETS.find((x) => x[0] === R2.target) || [, "전체 회원"])[1];
  if (R2.kind === "date") return `${R2.at ? R2.at.replace("T", " ") : "-"} 한 번 · ${tg}${R2.sentAt ? " · ✓ 보냄" : ""}`;
  const m = Math.abs(+R2.offsetMin || 0), h = Math.floor(m / 60), mm = m % 60;
  const off = m ? `${h ? h + "시간" : ""}${mm ? " " + mm + "분" : ""} ${+R2.offsetMin < 0 ? "전" : "후"}` : "그 시각";
  return `경기마다 · ${(RULE_EVENTS.find((x) => x[0] === R2.event) || [, "-"])[1]} ${off.trim()} · ${tg}`;
}
const CHO = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"], CHO_BASE = { "ㄲ": "ㄱ", "ㄸ": "ㄷ", "ㅃ": "ㅂ", "ㅆ": "ㅅ", "ㅉ": "ㅈ" };
const CHO_TABS = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
function choOf(name) {
  const c = String(name || "").trim().charCodeAt(0);
  if (c >= 44032 && c <= 55203) {
    const k = CHO[Math.floor((c - 44032) / 588)];
    return CHO_BASE[k] || k;
  }
  return "기타";
}
function pushComposer() {
  const ids = Object.keys(S.sessions).filter((id) => !S.sessions[id].practice).sort().reverse().slice(0, 12);
  if (!S.pnSid || !S.sessions[S.pnSid]) S.pnSid = runSid() || ids[0] || null;
  const s0 = S.pnSid ? S.sessions[S.pnSid] : null;
  const G = pushGroups(s0);
  S.pnSel ?? (S.pnSel = []);
  const members = byName(Object.keys(S.players).filter((id) => !isOut(S.players[id])));
  const grp = [["all", "전체 회원", members.length], ["apps", "신청자 (대기 포함)", G.apps?.length || 0], ["sel", "참가자 (대기 제외)", G.sel?.length || 0], ["ball", "⚽ 공당", G.ball?.length || 0], ["drink", "🥤 물당", G.drink?.length || 0], ["park", "🚗 주차 신청자", G.park?.length || 0]];
  const sel = new Set(S.pnSel);
  const q = (S.pnQ || "").trim();
  const byCho = {};
  members.forEach((id) => {
    const k = choOf(pname(id));
    (byCho[k] ?? (byCho[k] = [])).push(id);
  });
  const tabs2 = [...CHO_TABS, ...byCho["기타"] ? ["기타"] : []];
  if (!S.pnTab || S.pnTab !== "sel" && !byCho[S.pnTab]) S.pnTab = tabs2.find((t2) => byCho[t2]) || "ㄱ";
  const shown = q ? members.filter((id) => pname(id).includes(q)) : S.pnTab === "sel" ? members.filter((id) => sel.has(id)) : byCho[S.pnTab] || [];
  const choTabs = `<div class="chotabs" role="tablist"><button role="tab" class="cho sel-tab" data-act="pntab" data-k="sel" aria-selected="${S.pnTab === "sel" && !q}">선택됨<b>${sel.size}</b></button>${tabs2.map((t2) => {
    const n = (byCho[t2] || []).length, m = (byCho[t2] || []).filter((id) => sel.has(id)).length;
    return `<button role="tab" class="cho" data-act="pntab" data-k="${t2}" aria-selected="${S.pnTab === t2 && !q}" ${n ? "" : "disabled"}>${t2}${m ? `<i>${m}</i>` : ""}</button>`;
  }).join("")}</div>`;
  seedSysRules();
  const order = Object.keys(SYS_RULES);
  const all = Object.entries(S.rules || {});
  const delSys = all.filter(([id, R2]) => R2.sys && R2.deleted);
  const rules = all.filter(([, R2]) => !R2.deleted).sort((x, y) => {
    const a = order.indexOf(x[0]), b = order.indexOf(y[0]);
    if (a >= 0 || b >= 0) return (a < 0 ? 99 : a) - (b < 0 ? 99 : b);
    return (y[1].createdAt || 0) - (x[1].createdAt || 0);
  });
  return `<div class="pnwrap"><div class="pncol">
    <section class="panel pad"><h3 class="pnh">① 발송 그룹</h3><label class="pf"><span>기준 경기</span><select class="inp" data-in="pnsid">${ids.map((id) => `<option value="${id}" ${id === S.pnSid ? "selected" : ""}>${fmtDate(id)} ${esc(S.sessions[id].time || "")} · ${esc(S.sessions[id].venue || "")}</option>`).join("")}</select></label>
      <div class="pngrp">${grp.map(([k, n, c]) => `<button class="pgbtn" data-act="pngrp" data-k="${k}" ${c ? "" : "disabled"}><span>${n}</span><b>${c}</b></button>`).join("")}</div>${ibm(`그룹을 누르면 아래 회원 목록에 그 사람들이 선택됨.`)}</section>
    <section class="panel pad"><div class="pnh2"><h3 class="pnh">② 회원 목록 <small>${sel.size}명 선택</small></h3><button class="linkbtn" data-act="pngrp" data-k="none">선택 해제</button></div>
      <input class="inp" type="search" placeholder="이름 검색 (전체에서 찾기)" value="${esc(S.pnQ || "")}" data-in="pnq" style="margin:8px 0">${choTabs}
      <div class="dpick pnchips">${shown.map((id) => `<button class="chip ${sel.has(id) ? "sel" : ""}" data-act="pntog" data-id="${id}">${sel.has(id) ? "✓ " : ""}${esc(pname(id))}</button>`).join("") || `<span class="muted">${S.pnTab === "sel" && !q ? "아직 선택한 회원이 없음." : "맞는 회원이 없음."}</span>`}</div>${!q && S.pnTab !== "sel" && shown.length ? `<div class="chotools"><button class="linkbtn" data-act="pnchoall">${S.pnTab} 모두 선택</button><button class="linkbtn" data-act="pnchonone">${S.pnTab} 모두 해제</button></div>` : ""}</section></div>
  <div class="pncol pnright"><section class="panel pad pnmsg"><h3 class="pnh">③ 메시지</h3>
    <input id="pn-title" class="inp" maxlength="40" placeholder="제목 (예: 이번 주 구장 변경 안내)" value="${esc(S.pnTitle || "")}"><textarea id="pn-body" class="inp" rows="6" maxlength="200" placeholder="내용" style="margin-top:8px">${esc(S.pnBody || "")}</textarea>
    <div class="pnto">받는 사람 <b>${sel.size}명</b>${sel.size ? ` · ${[...sel].slice(0, 4).map((id) => esc(pname(id))).join(", ")}${sel.size > 4 ? ` 외 ${sel.size - 4}명` : ""}` : ""}</div>
    <button class="btn primary block" data-act="pushsend" ${sel.size ? "" : "disabled"}>${sel.size ? `${sel.size}명에게 지금 보내기` : "받는 사람을 고르기"}</button></section>
  <section class="panel pad"><div class="pnh2"><h3 class="pnh">⏰ 자동 알림 <small>${rules.length}개</small></h3><button class="btn sm primary" data-act="rulenew">＋ 새 자동 알림</button></div>
    ${ibm(`정해 둔 때가 되면 서버가 자동으로 보냄(5분 단위). <b>기본</b> 표시는 앱에 처음부터 있던 알림이고, 내용·대상·시기를 고치거나 끌 수 있음.`)}
    ${rules.length ? `<div class="rules">${rules.map(([id, R2]) => `<div class="rule ${R2.on === false ? "off" : ""}"><div><b>${R2.sys ? '<em class="sysb">기본</em>' : ""}${esc(R2.title)}</b><small>${esc(ruleDesc(R2))}</small></div><label class="sw"><input type="checkbox" data-in="ruleon" data-id="${id}" ${R2.on === false ? "" : "checked"}><i></i></label><button class="btn sm" data-act="ruleedit" data-id="${id}">수정</button><button class="btn sm danger" data-act="ruledel" data-id="${id}" aria-label="삭제">×</button></div>`).join("")}</div>` : '<p class="muted" style="margin:0">아직 자동 알림이 없음.</p>'}${delSys.length ? `<button class="linkbtn" style="margin-top:8px" data-act="sysrestore">지운 기본 알림 ${delSys.length}개 되살리기</button>` : ""}</section></div></div>`;
}
function ruleSheet() {
  const R2 = S.ruleF || {};
  const kind = R2.kind || "event";
  if (kind === "trigger") {
    const d = TRIGGER_DESC[R2.trigger] || ["", "", ""];
    return `<h4>기본 알림 수정</h4><p class="note" style="margin:0 0 10px"><b>보내는 때</b> ${d[0]}<br><b>받는 사람</b> ${d[1]}</p>
    <label class="pf"><span>제목</span><input class="inp" id="rf-title" maxlength="40" value="${esc(R2.title || "")}"></label>
    <label class="pf"><span>내용</span><textarea class="inp" id="rf-body" rows="3" maxlength="200">${esc(R2.body || "")}</textarea></label>
    ${ibm(`쓸 수 있는 글자: <b>${d[2].split(" ").join("</b> <b>")}</b>`)}
    <div class="row" style="margin-top:8px"><button class="btn" data-act="rulereset">처음 내용으로</button><button class="btn primary" data-act="rulesave">저장</button></div>`;
  }
  return `<h4>${S.ruleId ? "자동 알림 수정" : "새 자동 알림"}</h4>
    <label class="pf"><span>제목</span><input class="inp" id="rf-title" maxlength="40" value="${esc(R2.title || "")}" placeholder="예: {날짜} 경기 신청이 곧 마감"></label>
    <label class="pf"><span>내용</span><textarea class="inp" id="rf-body" rows="3" maxlength="200" placeholder="예: {시간} {구장} · 아직 신청 안 했다면 서두르기">${esc(R2.body || "")}</textarea></label>
    ${ibm(`글 속에 <b>{날짜}</b> <b>{시간}</b> <b>{구장}</b> <b>{마감}</b> <b>{공당}</b> <b>{물당}</b>을 쓰면 그 경기 정보로 바뀜.`)}
    <label class="pf"><span>받는 대상</span><select class="inp" id="rf-target">${RULE_TARGETS.map(([k, n]) => `<option value="${k}" ${(R2.target || "all") === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <div class="pf"><span>보내는 때</span><div class="seg"><button role="tab" data-act="rulekind" data-k="event" aria-selected="${kind === "event"}">경기마다 반복</button><button role="tab" data-act="rulekind" data-k="date" aria-selected="${kind === "date"}">특정 날짜·시간</button></div></div>
    ${kind === "date" ? `<label class="pf"><span>날짜·시간</span><input class="inp" type="datetime-local" id="rf-at" value="${esc(R2.at || "")}"></label>${ibm(`경기 관련 대상(신청자, 공당 등)은 가장 가까운 다음 경기 기준.`)}` : `<div class="rf-ev"><select class="inp" id="rf-event">${RULE_EVENTS.map(([k, n]) => `<option value="${k}" ${(R2.event || "applyClose") === k ? "selected" : ""}>${n}</option>`).join("")}</select><input class="inp" id="rf-h" type="number" min="0" max="168" step="1" value="${Math.floor(Math.abs(+R2.offsetMin || 120) / 60)}"><span>시간</span><input class="inp" id="rf-m" type="number" min="0" max="59" step="5" value="${Math.abs(+R2.offsetMin || 120) % 60}"><span>분</span><select class="inp" id="rf-dir"><option value="-1" ${(+R2.offsetMin || -1) < 0 ? "selected" : ""}>전</option><option value="1" ${(+R2.offsetMin || -1) > 0 ? "selected" : ""}>후</option></select></div>${ibm(`예: "신청 마감 · 3시간 0분 · 전" → 매 경기 마감 3시간 전에 보냄.`)}`}
    <div class="row" style="margin-top:8px">${R2.sys ? '<button class="btn" data-act="rulereset">처음 내용으로</button>' : ""}<button class="btn primary" data-act="rulesave">저장</button></div>`;
}
function readRuleForm() {
  const g = (id) => document.getElementById(id);
  const R2 = { ...S.ruleF || {} };
  if (g("rf-title")) R2.title = g("rf-title").value.trim();
  if (g("rf-body")) R2.body = g("rf-body").value.trim();
  if (g("rf-target")) R2.target = g("rf-target").value;
  if (g("rf-at")) R2.at = g("rf-at").value;
  if (g("rf-event")) {
    R2.event = g("rf-event").value;
    R2.offsetMin = +g("rf-dir").value * ((+g("rf-h").value || 0) * 60 + (+g("rf-m").value || 0));
  }
  return R2;
}
function viewFee() {
  const ids = Object.keys(S.sessions).filter((id) => {
    const s = S.sessions[id];
    return s && (s.closed || +s.settle?.fee > 0 || +s.settle?.fee2 > 0 || (s.settle?.extra || []).length || gameEnded(s) && sessMatches(id).length);
  }).sort().reverse();
  const rows = ids.map((id) => {
    const s = S.sessions[id];
    const L = ledgerOf(s);
    return { id, s, L };
  }).filter((r) => r.s.closed || r.L.tin || r.L.tout);
  const months = {};
  rows.forEach((r) => {
    var _a;
    return (months[_a = r.id.slice(0, 7)] ?? (months[_a] = [])).push(r);
  });
  const mk = Object.keys(months);
  const sel = S.feeMonth && months[S.feeMonth] ? S.feeMonth : "all";
  const shown = sel === "all" ? rows : months[sel];
  const T = (k) => shown.reduce((a, r) => a + r.L[k], 0);
  return `<div class="fee">
  <div class="fee-kpi"><div class="kpi"><small>들어온 돈 (매입)</small><b class="pos">${wn(T("tin"))}<em>원</em></b><i>${shown.length}경기</i></div><div class="kpi"><small>나간 돈 (지출)</small><b class="neg">${wn(T("tout"))}<em>원</em></b><i>구장비·사례금·환급·기타</i></div><div class="kpi hl"><small>${T("net") < 0 ? "모자라는 돈" : "남는 돈"}</small><b class="${T("net") < 0 ? "neg" : ""}">${T("net") < 0 ? "−" : ""}${wn(Math.abs(T("net")))}<em>원</em></b><i>들어온 돈 − 나간 돈</i></div></div>
  ${mk.length > 1 ? `<div class="stl-seg fee-ft" role="group" aria-label="달">${[["all", "전체"], ...mk.map((m) => [m, +m.slice(5) + "월"])].map(([k, t2]) => `<button class="${sel === k ? "on" : ""}" data-act="feemonth" data-v="${k}">${t2}</button>`).join("")}</div>` : ""}
  <div class="fee-games">${shown.map(({ id, s, L }) => `<section class="panel pad lg fg"><div class="fg-hd"><button class="linkbtn" data-act="gosettle" data-id="${id}">${fmtDate(id)} 경기</button><small>${esc(venueTxt(s) || "")} · ${s.closed ? "정산 완료" : "정산 전"}</small><b class="${L.net < 0 ? "neg" : "pos"}">${L.net < 0 ? "모자람 " : "남음 "}${sgn(L.net)}</b>${L.pending ? `<small class="lg-wait" style="flex-basis:100%">아직 받을 돈 ${wn(L.pending)}원 · 다 받으면 ${sgn(L.expNet)}</small>` : ""}</div>
    <div class="lg-cols"><div class="lg-col in"><div class="lg-hd"><b>＋ 들어온 돈</b><em>${wn(L.tin)}</em></div><ul>${L.IN.map((x) => `<li><span>${esc(x.memo)}${x.wait ? ` <small class="lg-wait">받을 돈 ${wn(x.wait)}원 남음</small>` : ""}</span><b>${wn(x.amt)}</b></li>`).join("") || '<li class="muted"><span>없음</span></li>'}</ul></div>
    <div class="lg-col out"><div class="lg-hd"><b>− 나간 돈</b><em>${wn(L.tout)}</em></div><ul>${L.OUT.map((x) => `<li><span>${esc(x.memo)}${x.left ? ' <b class="warn-t">송금 전</b>' : ""}</span><b>${wn(x.amt)}</b></li>`).join("") || '<li class="muted"><span>없음</span></li>'}</ul></div></div></section>`).join("") || '<p class="note">아직 정리할 경기가 없음. 경기 일정에 구장 예약비를 넣으면 여기에 나옴.</p>'}</div>
  ${ibm("경기 날짜를 누르면 그 경기의 정산 화면으로 감. 기타 매입·지출은 정산 화면의 “이 경기 입출금”에서 넣음. 회원 입금은 정산 ④ 단계에서 입금 확인한 돈만 들어온 돈으로 잡힘.")}</div>`;
}
function viewNoticeMenu() {
  const nt = S.noticeTab && S.noticeTab !== "recruit" ? S.noticeTab : "team";
  let h = subnav([["team", "팀 공지"], ["month", "월간 일정표"], ["push", "알림"], ["fee", "정산"]], nt, "ntab");
  if (nt === "fee") return h + viewFee();
  if (nt === "push") return h + pushComposer();
  if (nt === "month") return h + (Object.keys(S.sessions).length ? schedPanel() : `<div class="panel"><p class="empty">경기를 먼저 추가하기.</p></div>`);
  if (nt === "recruit") {
    const up = Object.keys(S.sessions).filter((id) => id >= today()).sort();
    if (!up.length) return h + `<div class="panel"><p class="empty">예정된 경기가 없음.</p></div>`;
    if (!up.includes(S.nsid)) S.nsid = up.includes(S.sid) ? S.sid : up[0];
    const s = S.sessions[S.nsid];
    return h + `<select class="inp" style="margin-top:12px;max-width:460px" data-in="nsid">${up.map((id) => `<option value="${id}" ${id === S.nsid ? "selected" : ""}>${fmtDate(id)} ${esc(S.sessions[id].time || "")} · ${esc(S.sessions[id].venue || "")}</option>`).join("")}</select><div class="panel pad" style="margin-top:10px;max-width:760px"><pre class="pre">${esc(recruitText(s))}</pre><button class="btn primary block" data-act="copyrecruit">신청 안내 글 복사</button></div>`;
  }
  const done = Object.keys(S.sessions).filter((id) => S.sessions[id].draftStatus === "done").sort().reverse();
  if (!done.length) return h + `<div class="panel pad"><p class="empty" style="padding:10px 0">아직 팀 선정이 끝난 경기가 없음. 경기 메뉴에서 드래프트를 마치면 여기서 팀 공지 이미지를 만들 수 있음.</p></div>`;
  if (!done.includes(S.sid)) {
    const up = done.filter((id) => id >= today());
    S.sid = up.length ? up[up.length - 1] : done[0];
  }
  return h + `<select class="inp" style="margin-top:12px;max-width:460px" data-in="sidpick">${done.map((id) => `<option value="${id}" ${id === S.sid ? "selected" : ""}>${fmtDate(id)} ${esc(S.sessions[id].time || "")} · ${esc(S.sessions[id].venue || "")}</option>`).join("")}</select>` + vNotice(S.sessions[S.sid], true);
}
function viewPlan() {
  const mv = S.mview || "cal";
  let h = subnav([["cal", "달력"], ["list", "목록"]], mv, "mview") + `<div class="subact up"><button class="btn sm" data-act="fillnos">회차 자동 채우기</button><button class="btn primary sm" data-act="caladd">＋ 경기 추가</button></div>`;
  if (mv === "list") return h + viewManageList();
  const all = Object.keys(S.sessions).sort();
  const nx = nextSid();
  if (!S.planSel) S.planSel = S.sid && S.sessions[S.sid] ? S.sid : nx || all[all.length - 1] || today();
  const ym = S.planM || S.planSel.slice(0, 7);
  S.planM = ym;
  const [y, m] = ym.split("-").map(Number);
  const AM = applyMarks();
  const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), pad = first.getDay(), t2 = today();
  const rows = Math.ceil((pad + days) / 7);
  let cells = "";
  for (let i = 0; i < pad; i++) cells += '<span class="scd blank"></span>';
  for (let d = 1; d <= days; d++) {
    const id = `${y}-${p2(m)}-${p2(d)}`;
    const s = S.sessions[id];
    const wd = (pad + d - 1) % 7;
    const st = s ? sStatus(s) : null;
    cells += `<button class="scd${s ? " has st-" + st.k : ""}${AM[id] ? " mk" : ""}${id === t2 ? " today" : ""}${id === S.planSel ? " sel" : ""}${id < t2 ? " past" : ""}${wd === 0 ? " sun" : wd === 6 ? " sat" : ""}" data-act="planday" data-id="${id}"><span class="dn">${d}</span>${s ? `<em class="ev"><b>${esc((s.time || "").slice(0, 5))}</b><small>${esc(venueShort(s))}</small></em>` : ""}${markHtml(AM[id])}</button>`;
  }
  for (let i = pad + days; i < rows * 7; i++) cells += '<span class="scd blank"></span>';
  const cnt = all.filter((id) => id.startsWith(ym)).length;
  const cal = `<div class="scal panel"><div class="cal-hd"><button data-act="planm" data-d="-1" aria-label="이전 달">‹</button><b>${y}년 ${m}월<small>${cnt ? ` · 경기 ${cnt}회` : ""}</small></b><button data-act="planm" data-d="1" aria-label="다음 달">›</button></div>
    <div class="scw">${"일월화수목금토".split("").map((x, i) => `<span class="${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${x}</span>`).join("")}</div>
    <div class="scgrid" style="grid-template-rows:repeat(${rows},minmax(0,1fr))">${cells}</div>
    <div class="cal-leg"><span><i class="lg-open"></i>신청 중</span><span><i class="lg-game"></i>경기</span><span><i class="lg-done"></i>종료</span><span>📢 신청 개시</span><span>⏰ 신청 마감</span>${ib("빈 날짜를 누르면 경기를 추가할 수 있음")}</div></div>`;
  return h + `<div class="schwrap planwrap">${cal}<div class="schdetail">${planSide(S.planSel)}</div></div>`;
}
function planSide(id) {
  const s = S.sessions[id];
  if (!s) return `<div class="panel sched pside"><div class="sched-hd"><div><b>${fmtDate(id)}</b><span>경기가 없는 날</span></div></div><div class="pad0"><button class="btn primary block" data-act="caladdon" data-id="${id}">＋ 이 날 경기 추가</button></div></div>`;
  const st = sStatus(s);
  const movable = !sessMatches(id).length;
  const c = appCounts(s);
  const f = (lab, fld, type, extra = "") => `<label class="pf"><span>${lab}</span><input class="inp" type="${type}" value="${esc(s[fld] ?? "")}" data-in="cell" data-sid="${id}" data-f="${fld}" ${extra}></label>`;
  return `<div class="panel sched pside"><div class="sched-hd"><div><b>${fmtDate(id)}${s.no ? ` · ${s.no}회` : ""}</b><span><span class="st st-${st.k}">${st.label}</span> 신청 ${c.sel + c.wait}${s.capacity ? "/" + s.capacity : ""}명${c.wait ? `, 대기 ${c.wait}` : ""}</span></div><span class="dday sm">${dday(id)}</span></div>
    <button class="btn primary block" data-act="gorun" data-id="${id}">이 경기 진행 화면 열기 →</button>
    <div class="pgrid">${f("회차", "no", "number", 'min="1"')}${f("시간", "time", "time")}${f("정원", "capacity", "number", 'min="3"')}<label class="pf pf-w"><span>장소</span>${venuePicker((S.venueCustom ?? (S.venueCustom = {}))[id] ? s.venue && !VENUES.includes(s.venue) ? s.venue : "__custom" : s.venue, `data-in="venuesel" data-sid="${id}"`, `data-in="cell" data-sid="${id}" data-f="venue"`)}</label>${f("신청 오픈", "applyOpen", "datetime-local")}${f("신청 마감", "applyClose", "datetime-local")}</div>
    <div class="plinks">
      <div class="plink" role="button" tabindex="0" data-act="staffedit" data-id="${id}"><span>구장 예약자 · 운영자</span><b>${xns(id, "p0", s.p0)} · ${xns(id, "ops", s.ops)}</b></div>
      <div class="plink" role="button" tabindex="0" data-act="dutyedit" data-id="${id}"><span>공당 · 물당</span><b>${(s.duty?.ball || []).length || (s.duty?.drink || []).length ? `⚽ ${xns(id, "ball", s.duty?.ball)} · 🥤 ${xns(id, "drink", s.duty?.drink)}` : dutyReqLabel(s) || (applyClosed(s) ? "지정하기" : "아직 신청 없음")}</b></div>
      <div class="plink" role="button" tabindex="0" data-act="parkedit" data-id="${id}"><span>주차</span><b>신청 ${parkApps(s).length}명${(s.parkWin || []).length ? " · 당첨 " + xns(id, "parkWin", s.parkWin) : ""}</b></div>
    </div>
    <div class="row" style="margin-top:auto">${movable ? `<button class="btn sm" data-act="calmove" data-id="${id}">날짜 옮기기</button>` : ""}<button class="btn sm danger" data-act="delrow" data-id="${id}">경기 삭제</button></div></div>`;
}
function mmHasTeams(id) {
  const s = S.sessions[id];
  return s && TK(s).every((k) => teamPlayers(s, k).length);
}
function mmWindow(s) {
  const st = (/* @__PURE__ */ new Date(`${s.date}T${s.time || "21:00"}`)).getTime();
  const T = timing(s);
  const n = Math.ceil((sessMatches(s.date).length || 9) / nC(s));
  const dur = n * (T.h1 + T.gk + T.h2 + 0) * 1e3;
  const ms = sessMatches(s.date);
  const done = ms.length && ms.every((m) => m.status === "done");
  const endA = done ? Math.max(...ms.map((m) => m.endedAt || 0)) : 0;
  const end = endA || st + dur;
  return { open: st - 36e5, start: st, end, close: end + 18e5 };
}
function mmOpenNow() {
  return Object.keys(S.sessions).some((id) => !S.sessions[id].practice && mmHasTeams(id) && mmAvail(id) === "ok") || liveAny();
}
function mmAvail(id) {
  const s = S.sessions[id];
  if (!s) return "none";
  if (s.practice || sessMatches(id).some((m) => m.status === "live")) return "ok";
  const w0 = mmWindow(s), now = nowS();
  return now < w0.open ? "soon" : now > w0.close ? "past" : "ok";
}
function mmSid() {
  const ids = Object.keys(S.sessions).filter(mmHasTeams).sort();
  if (!ids.length) return null;
  const ok = ids.filter((id) => mmAvail(id) === "ok");
  if (S.mmPick && ok.includes(S.mmPick)) return S.mmPick;
  return ok.find((id) => !S.sessions[id].practice) || ok[0] || null;
}
function pairsOf(s) {
  return (s.mm?.pairs || []).map((p) => Array.isArray(p) ? p : String(p).split(""));
}
function mmReady(s) {
  return !!s.mm?.pairs && sessMatches(s.date).length === NG(s);
}
const CTL_STALE = 6e4;
function mmCtl(s, ct) {
  const c = s?.[CK("mmCtl", ct || mmC(s))];
  const me = myUid();
  if (!c || !c.uid) return { free: true };
  return { mine: c.uid === me, stale: nowS() - (c.beat || 0) > CTL_STALE, name: c.name || "회원" };
}
function mmAuthIds(s, ct) {
  if (!s) return [];
  const c = ct || mmC(s);
  const a = s[CK("mmAuth", c)];
  if (a && S.players[a]) return [a];
  return courtOps(s, c);
}
function mmCanRec(s, ct) {
  if (S.admin || isSuper()) return true;
  const ids = mmAuthIds(s, ct);
  if (!ids.length) return true;
  const me = myPid();
  return !!me && ids.includes(me);
}
function mmDesig(s, ct) {
  const ids = mmAuthIds(s, ct);
  if (!ids.length) return true;
  const me = myPid();
  return !!me && ids.includes(me);
}
const mmCanGrab = (s, ct) => S.admin || isSuper() || mmIsOps(s);
async function mmGrab(sid) {
  const s = S.sessions[sid];
  if (!s || !mmCanGrab(s)) return;
  const c = mmC(s);
  const cur0 = s[CK("mmCtl", c)];
  const prev = cur0 && cur0.uid !== myUid() ? cur0 : null;
  const holder = prev?.name || mmAuthIds(s, c).map(pname).join(", ") || "";
  if (!confirm(`${holder ? holder + " 님의 " : ""}기록 권한을 가져올까요?
상대가 수락하지 않아도 바로 내 기기로 넘어옴.`)) return;
  const me = myPid();
  const ok = await w(() => S.store.update(sp(sid), { [CK("mmAuth", c)]: me || null, [CK("mmReq", c)]: null, [CK("mmCtl", c)]: { uid: myUid(), pid: me || null, name: S.me || pname(me) || "운영자", at: nowS(), beat: nowS() } }), "기록 권한을 가져옴. 이제 내가 기록함.");
  if (!ok) return;
  S.mmBeat = Date.now();
  if (S.mmRel) S.mmRel[sid + c] = null;
  if (prev?.pid && prev.pid !== me) {
    try {
      await S.store.add(`inbox/${prev.pid}/items`, { kind: "notice", title: "경기 기록 권한 이동", body: `${S.me || pname(me) || "운영자"} 님이 ${fmtDate(sid)}${nC(s) === 2 ? " " + c + "구장" : ""} 경기 기록 권한을 가져감.`, at: nowS(), read: false });
    } catch {
    }
  }
}
function mmIsOps(s, ct) {
  const me = myPid();
  return !!me && courtOps(s, mmC(s)).includes(me);
}
function mmReqFor(s, ct) {
  const r = s?.[CK("mmReq", ct || mmC(s))];
  return r && r.pid && !r.denied && S.players[r.pid] ? r : null;
}
async function mmAskRec(sid) {
  const s = S.sessions[sid];
  const me = myPid();
  if (!s || !me) {
    toast("로그인한 회원만 요청할 수 있음.");
    return;
  }
  const c = mmC(s);
  const r = { pid: me, name: pname(me), at: nowS(), court: c };
  if (await w(() => S.store.update(sp(sid), { [CK("mmReq", c)]: r }), "기록 권한을 요청함. 담당자가 수락하면 바로 기록할 수 있음.")) {
    for (const to of mmAuthIds(s, c)) {
      try {
        await S.store.add(`inbox/${to}/items`, { kind: "notice", title: "경기 기록 권한 요청", body: `${pname(me)} 님이 ${fmtDate(sid)}${nC(s) === 2 ? " " + c + "구장" : ""} 경기 기록 권한을 요청함. 경기모드에서 수락하거나 거절하기.`, at: nowS(), read: false });
      } catch {
      }
    }
  }
}
async function mmAnswerRec(sid, ok, ct) {
  const s = S.sessions[sid];
  const c = ct || mmC(s);
  const r = mmReqFor(s, c);
  if (!r) return;
  if (!ok) {
    await w(() => S.store.update(sp(sid), { [CK("mmReq", c)]: { ...r, denied: true } }), "요청을 거절함.");
    return;
  }
  await w(() => S.store.update(sp(sid), { [CK("mmAuth", c)]: r.pid, [CK("mmReq", c)]: null, [CK("mmCtl", c)]: null }), `${r.name} 님에게 경기 기록 권한을 넘김.`);
}
function mmReqBar(s, ct) {
  const c = ct || mmC(s);
  const r = mmReqFor(s, c);
  if (!r || !mmCanRec(s, c) || !myPid() || r.pid === myPid()) return "";
  return `<div class="mm-reqbar"><span>🙋 <b>${esc(r.name)}</b> 님이 ${nC(s) === 2 ? c + "구장 " : ""}경기 기록 권한을 요청함</span><div class="row"><button class="btn sm" data-act="mmrecno" data-id="${s.date}" data-c="${c}">거절</button><button class="btn sm primary" data-act="mmrecok" data-id="${s.date}" data-c="${c}">수락하고 넘기기</button></div></div>`;
}
function mmReqGlobal() {
  if (S.tab === "mm" || !myPid()) return "";
  const t2 = today();
  let hc = 1;
  const hit = Object.values(S.sessions).find((x) => x && x.date >= t2 && [1, 2].slice(0, nC(x)).some((c) => {
    const ok = mmReqFor(x, c) && mmCanRec(x, c) && !S.admin && mmReqFor(x, c).pid !== myPid();
    if (ok) hc = c;
    return ok;
  }));
  return hit ? `<div class="mm-reqglobal">${mmReqBar(hit, hc)}</div>` : "";
}
function mmIsCtl() {
  const s = S.sessions[S.mmSid];
  return !!(s && [1, 2].slice(0, nC(s)).some((c) => mmCtl(s, c).mine));
}
async function mmTake(sid, force) {
  const me = myUid();
  let ok = false;
  const s0 = S.sessions[sid];
  if (!mmCanRec(s0)) return false;
  const K = CK("mmCtl", mmC(s0));
  await w(() => S.store.txn(sp(sid), (d) => {
    if (!d) return null;
    const c = d[K];
    if (c && c.uid && c.uid !== me && nowS() - (c.beat || 0) <= CTL_STALE && !force) return null;
    d[K] = { uid: me, pid: myPid() || null, name: S.me || "회원", at: nowS(), beat: nowS() };
    ok = true;
    return d;
  }));
  if (ok) S.mmBeat = Date.now();
  return ok;
}
async function mmRelease(sid) {
  const me = myUid();
  const K = CK("mmCtl", mmC(S.sessions[sid]));
  await w(() => S.store.txn(sp(sid), (d) => {
    if (!d || d[K]?.uid !== me) return null;
    d[K] = null;
    return d;
  }), "진행을 내려놓음. 다른 사람이 진행할 수 있음.");
}
function mmCtlBar(s) {
  const c = mmCtl(s);
  const rq = mmReqBar(s);
  if (!mmCanRec(s)) {
    const who2 = mmAuthIds(s).map(pname).join(", ");
    const r = s.mmReq;
    const mineReq = r && r.pid === myPid();
    return `<div class="mm-cbar view"><span><b>👀 보기 전용 · 기록 담당 ${esc(who2)}</b><small>${c.free ? "아직 기록을 시작하지 않음" : esc(c.name) + " 님 기기에서 진행 중"} · ${mmIsOps(s) ? "경기 운영자는 수락 없이 바로 가져올 수 있음" : mineReq ? r.denied ? "요청이 거절됨" : "권한 요청을 보냄. 수락을 기다리는 중" : "기록하려면 담당자에게 권한을 요청하기"}</small></span>${mmIsOps(s) ? `<button class="btn sm primary" data-act="mmgrab">기록 가져오기</button>` : myPid() ? `<button class="btn sm ${mineReq && !r.denied ? "" : "primary"}" data-act="mmrecask" ${mineReq && !r.denied ? "disabled" : ""}>${mineReq && !r.denied ? "요청 보냄" : mineReq ? "다시 요청" : "🙋 기록 권한 요청"}</button>` : ""}</div>`;
  }
  if (rq) return rq + mmCtlBar0(s, c);
  return mmCtlBar0(s, c);
}
function mmCtlBar0(s, c) {
  if (c.mine) return `<div class="mm-cbar me"><span><b>🎛 내가 경기를 진행 중</b><small>다른 회원은 보기만 할 수 있음</small></span><button class="btn sm" data-act="mmrelease">진행 넘기기</button></div>`;
  if (c.free) return `<div class="mm-cbar free"><span><b>👀 보기 전용</b><small>아직 진행하는 사람이 없음</small></span><button class="btn sm primary cta" data-act="${mmDesig(s) ? "mmtake" : "mmgrab"}">내가 진행하기</button></div>`;
  if (c.stale) return `<div class="mm-cbar warn"><span><b>⚠️ ${esc(c.name)} 님과 연결이 끊긴 것 같음</b><small>1분 넘게 응답이 없음</small></span><button class="btn sm primary cta" data-act="mmtake">진행 가져오기</button></div>`;
  return `<div class="mm-cbar view"><span><b>👀 ${esc(c.name)} 님이 진행 중</b><small>보기 전용 · 점수와 시간은 실시간으로 바뀜</small></span>${mmCanGrab(s) ? '<button class="btn sm primary" data-act="mmgrab">기록 가져오기</button>' : ""}</div>`;
}
function courtTabs(s) {
  if (nC(s) !== 2) return "";
  const c0 = mmC(s);
  return `<div class="mm-courts">${[1, 2].map((c) => {
    const ms = courtMs(s, c);
    const lv = ms.find((m) => m.status === "live");
    const dn = ms.filter((m) => m.status === "done").length;
    const op = courtOps(s, c).map(pname).join(", ");
    return `<button class="${c === c0 ? "on" : ""}" data-act="mmcourt" data-v="${c}"><b>${c}구장${lv ? ' <span class="dot"></span>' : ""}</b><small>${esc(courtShort(s, c))}</small><small>운영자 ${esc(op || "미지정")} · ${dn}/${ms.length}경기</small></button>`;
  }).join("")}</div>`;
}
function viewMatchMode() {
  return viewMatchModeSched("");
}
function viewMatchModeSched(sw) {
  const all = Object.keys(S.sessions).filter(mmHasTeams).sort();
  const sid = mmSid();
  const optLabel = (id) => {
    const a = mmAvail(id);
    const x = S.sessions[id];
    return `${fmtDate(id)} ${esc(x.time || "")}${x.practice ? " · 연습" : ""}${a === "soon" ? " · 1시간 전부터" : a === "past" ? " · 종료" : ""}`;
  };
  const picker = (cur2) => all.length ? `<select class="inp mm-pick" data-in="mmpick" aria-label="경기 일정 선택">${cur2 ? "" : '<option value="" selected>경기 일정 선택</option>'}${all.slice().reverse().map((id) => `<option value="${id}" ${id === cur2 ? "selected" : ""} ${mmAvail(id) === "ok" ? "" : "disabled"}>${optLabel(id)}</option>`).join("")}</select>` : "";
  if (!sid) {
    const next = all.find((id) => mmAvail(id) === "soon");
    const nw = next && mmWindow(S.sessions[next]);
    return `<div class="mm">${sw}${all.some((id) => mmAvail(id) === "ok") ? `<div class="mm-hd"><div><b>⚽ 경기모드</b><small>일정 경기</small></div>${picker(null)}</div>` : ""}<div class="mm-empty">⚽<b>${all.length ? "지금 고를 수 있는 경기가 없음" : "일정 경기 없음"}</b><p>${next ? `다음 경기 <b>${fmtDate(next)} ${esc(S.sessions[next].time || "")}</b>는<br><b>${p2(new Date(nw.open).getHours())}:${p2(new Date(nw.open).getMinutes())}</b>부터(시작 1시간 전) 고를 수 있음.` : all.length ? "지난 경기는 끝나고 1시간이 지나면 고를 수 없음." : "팀 구성이 끝난 경기가 아직 없음."}<br>바로 해야 하면 직접 설정으로 시작하기.</p><button class="btn primary" style="margin-top:14px" data-act="mmmode" data-v="1">✏️ 직접 설정으로 시작</button></div></div>`;
  }
  S.mmSid = sid;
  const s = S.sessions[sid];
  const head = sw + `<div class="mm-hd"><div><b>⚽ 경기모드${s.practice ? ' <span class="prac">연습</span>' : ""}</b><small>${esc(venueTxt(s) || "")}</small></div>${picker(sid)}</div>`;
  const ctl = mmCtl(s).mine;
  const cb = courtTabs(s) + mmCtlBar(s);
  {
    const kk = sid + mmC(s);
    const was = (S.mmWas ?? (S.mmWas = {}))[kk];
    S.mmWas[kk] = ctl;
    const c1 = mmCtl(s);
    if (was && !ctl && !c1.free && S.tab === "mm") toast(`${c1.name} 님이 기록 권한을 가져감. 이제 보기 전용.`);
  }
  {
    const kk = sid + mmC(s), av = s[CK("mmAuth", mmC(s))] || "ops";
    if (!ctl && S.tab === "mm" && mmCtl(s).free && mmDesig(s) && (S.mmRel ?? (S.mmRel = {}))[kk] !== av) {
      const ago = Date.now() - ((S.mmTryAt ?? (S.mmTryAt = {}))[kk] || 0);
      if (ago > 2e3) {
        S.mmTryAt[kk] = Date.now();
        setTimeout(() => mmTake(sid), 50);
      } else setTimeout(renderSoon, 2100 - ago);
    }
  }
  let stage = S.mmStage || (!mmReady(s) ? "pair" : !s.mm?.timed ? "time" : "play");
  if (!ctl && stage !== "play") stage = mmReady(s) ? "play" : "wait";
  if (stage === "wait") return `<div class="mm">${head}${cb}<div class="mm-card"><h3>대진 준비 중${ib(`진행자가 대진과 경기 시간을 정하면 여기에 경기 화면이 나옴.`)}</h3></div></div>`;
  if (stage === "pair") return `<div class="mm">${head}${cb}${mmPairView(s)}</div>`;
  if (stage === "time") return `<div class="mm">${head}${cb}${mmTimeView(s)}</div>`;
  if (stage === "setup") return `<div class="mm">${head}${cb}${mmSetupView(s)}</div>`;
  return `<div class="mm${ctl ? "" : " ro"}">${head}${cb}${mmPlayView(s, ctl)}${S.fs ? fsSched(s, ctl) : ""}</div>`;
}
function teamBtn(s, k, act, sel, dis) {
  const t2 = team(s, k);
  return `<button class="mm-tb ${sel ? "on" : ""}" style="--tc:${t2.color};--ti:${inkOn(t2.color)}" data-act="${act}" data-k="${k}" ${""}>${esc(t2.name)}</button>`;
}
function genGames(s, o = {}) {
  const sw = o.swap || {};
  const out = [];
  if (nT(s) === 2) {
    const G = o.n ?? NG(s);
    for (let n = 1; n <= G; n++) {
      const flip = n % 2 === 0 !== !!sw[n];
      out.push({ n, round: 1, slot: n, home: flip ? "B" : "A", away: flip ? "A" : "B" });
    }
  } else if (nT(s) === 4) {
    const Rn = o.r ?? R4(s);
    for (let r = 0; r < Rn; r++) RR4.forEach(([a, b], j) => {
      const n = r * 6 + j + 1;
      const flip = r % 2 === 1 !== !!sw[n];
      out.push({ n, round: r + 1, slot: j + 1, court: j % 2 + 1, home: flip ? b : a, away: flip ? a : b });
    });
  }
  return out;
}
function mmNPairView(s) {
  const four = nT(s) === 4;
  const d = S.mmDraft || (S.mmDraft = { n: nT(s) === 2 ? NG(s) : null, r: four ? R4(s) : null, swap: { ...s.mm?.swap || {} } });
  if (!four && d.n == null) d.n = NG(s);
  if (four && d.r == null) d.r = R4(s);
  if (!d.swap) d.swap = {};
  const games = genGames(s, { n: d.n, r: d.r, swap: d.swap });
  const cnt = four ? d.r : d.n;
  return `<div class="mm-card"><h3>① ${four ? "4팀 풀리그 바퀴 수" : "2팀 맞대결 경기 수"}${ib(`${four ? "네 팀이 서로 한 번씩 붙으면 1바퀴(6경기). 한 팀이 연달아 뛰지 않는 순서로 짜고, 바퀴마다 좌우를 바꿈." : `${esc(team(s, "A").name)}와 ${esc(team(s, "B").name)}가 정한 경기 수만큼 맞붙음. 경기마다 좌우를 번갈아 바꿈.`}`)}</h3>
    <div class="mm-row mm-gn"><span class="mm-lab">${four ? "바퀴 수" : "경기 수"}</span><div class="stepper"><button class="btn sm" data-act="mmgn" data-d="-1" ${cnt <= 1 ? "disabled" : ""} aria-label="줄이기">−</button><b>${four ? `${cnt}바퀴 · ${cnt * 6}경기` : `${cnt}경기`}</b><button class="btn sm" data-act="mmgn" data-d="1" ${cnt >= (four ? 3 : 15) ? "disabled" : ""} aria-label="늘리기">＋</button></div></div></div>
  <div class="mm-card"><h3>전체 대진${ib(`⇄ 로 좌우 위치를 바꿀 수 있음`)}</h3><div class="mm-games">${games.map((g) => {
    const A = team(s, g.home), B = team(s, g.away);
    return `<div class="mm-g"><em>${g.n}경기</em><span>${bib(A.color)}${esc(A.name)}</span><button class="btn sm" data-act="mmsw" data-n="${g.n}" aria-label="좌우 바꾸기">⇄</button><span>${esc(B.name)}${bib(B.color)}</span></div>`;
  }).join("")}</div>
    <button class="btn primary block cta" data-act="mmpairsave" style="margin-top:10px">이 대진으로 정하기</button></div>`;
}
function mmPairView(s) {
  if (nT(s) !== 3) {
    S.mmPairs = [["A", "B"]];
    return mmNPairView(s);
  }
  const pp = pairsOf(s);
  const d = S.mmDraft || (S.mmDraft = { p1: [...pp[0] || []], p2: [], swap: { ...s.mm?.swap || {} } });
  if (d.n == null) d.n = NG(s);
  const started = sessMatches(s.date).some((m) => m.status !== "pending");
  const p1 = d.p1;
  const ok1 = p1.length === 2;
  const third = ok1 ? K3.find((k) => !p1.includes(k)) : null;
  const pairs = ok1 ? [p1, [p1[1], third], [third, p1[0]]] : null;
  if (pairs) S.mmPairs = pairs;
  return `<div class="mm-card"><h3>경기 수${ib("세 팀이 돌아가며 붙음. 1·2경기 대진을 고르면 3경기는 남은 두 팀, 4경기부터는 1·2·3경기 순서를 되풀이함.")}</h3><div class="mm-row mm-gn"><span class="mm-lab">경기 수</span><div class="stepper"><button class="btn sm" data-act="mmgn" data-d="-1" ${d.n <= 3 ? "disabled" : ""} aria-label="줄이기">−</button><b>${d.n}경기</b><button class="btn sm" data-act="mmgn" data-d="1" ${d.n >= 15 ? "disabled" : ""} aria-label="늘리기">＋</button></div></div></div>
  ${started ? `<div class="mm-card"><button class="btn primary block mm-go cta" data-act="mmcntsave">${d.n}경기로 정하기</button><p class="mm-sum">이미 진행한 경기는 그대로 두고, 아직 안 한 경기만 늘리거나 줄임.</p></div>` : `<div class="mm-card"><h3>① 1경기 대진 정하기${ib("1경기에 뛸 두 팀만 고르면 됨. 2경기부터는 앞 경기가 끝나면 경기 화면에서 그때그때 고름. 경기 중에도 대진을 바꿀 수 있음.")}</h3>
    <div class="mm-row"><span class="mm-lab">1경기</span><div class="mm-tbs">${K3.map((k) => teamBtn(s, k, "mmpk", p1.includes(k))).join("").replace(/data-act="mmpk"/g, 'data-act="mmpk" data-w="1"')}</div><small>${ok1 ? `${esc(team(s, p1[0]).name)} vs ${esc(team(s, p1[1]).name)}` : "두 팀을 고르기"}</small></div>
    ${ok1 ? `<p class="mm-sum">쉬는 팀: <b>${esc(team(s, third).name)}</b> · 2경기 대진은 1경기가 끝나면 고름</p><button class="btn primary block mm-go cta" data-act="mmpairsave">1경기 대진 확정</button>` : ""}</div>`}`;
}
function mmSetupView(s, inSheet) {
  const T = timing(s);
  const four = nT(s) === 4;
  const ms = sessMatches(s.date);
  const played = ms.filter((m) => m.status !== "pending").length;
  const f = S.mmSet || (S.mmSet = { n: four ? R4(s) : NG(s), h1: T.h1 / 60, h2: T.h2 / 60, gk: T.gk });
  const lo = four ? 1 : Math.max(nT(s) === 3 ? 3 : 1, played), hi = four ? 3 : 15;
  const st = (k, lab, unit, step, mn, mx, show) => `<div class="mm-st"><span>${lab}</span><div class="stp"><button data-act="mmsetadj" data-k="${k}" data-d="-${step}" data-min="${mn}" data-max="${mx}" ${f[k] <= mn ? "disabled" : ""} aria-label="${lab} 줄이기">−</button><b>${f[k]}<small>${unit}</small></b><button data-act="mmsetadj" data-k="${k}" data-d="${step}" data-min="${mn}" data-max="${mx}" ${f[k] >= mx ? "disabled" : ""} aria-label="${lab} 늘리기">+</button></div></div>`;
  const per = f.h1 * 60 + f.gk + f.h2 * 60, games = four ? f.n * 6 : f.n;
  return `<div class="mm-card"><h3>⚙️ 오늘 경기 설정${ib(`${nT(s)}팀 경기. 그날 사정에 맞게 경기 수와 시간을 바꾸고 시작함.${played ? ` 이미 ${played}경기를 했으면 그보다 줄일 수는 없음.` : ""}`)}</h3>
    ${four ? st("n", "바퀴 수", `바퀴 · ${f.n * 6}경기`, 1, 1, 3) : st("n", "경기 수", "경기", 1, lo, hi)}
    ${st("h1", "전반", "분", 0.5, 1, 45)}${st("gk", "하프타임", "초", 1, 0, 600)}${st("h2", "후반", "분", 0.5, 1, 45)}
    <p class="mm-sum">한 경기 ${Math.floor(per / 60)}분 ${Math.round(per % 60)}초 · 모두 ${games}경기 약 ${Math.round(per * games / 60)}분</p>
    <button class="btn block mm-dflt" data-act="mmsetdef">기본값으로 (${nT(s) === 3 ? "9경기 · " : ""}전후반 6분 · 하프타임 3초)</button>
    <button class="btn primary block mm-go cta" data-act="mmsetsave">이대로 정하기</button>${inSheet ? "" : '<button class="btn block mm-back" data-act="mmstage" data-v="">← 경기 화면</button>'}</div>`;
}
async function mmSetupSave() {
  const s = S.sessions[S.mmSid];
  const f = S.mmSet;
  if (!s || !f) return;
  const four = nT(s) === 4, t3 = nT(s) === 3;
  const ms = sessMatches(s.date);
  const by = {};
  ms.forEach((m) => by[m.n] = m);
  const N = four ? f.n * 6 : f.n;
  const gen = !t3 ? genGames(s, four ? { r: f.n, swap: s.mm?.swap || {} } : { n: N, swap: s.mm?.swap || {} }) : null;
  const ok = await w(async () => {
    for (let n = 1; n <= N; n++) {
      const ex = by[n];
      if (ex && ex.status !== "pending") continue;
      let g;
      if (t3) {
        if (ex) continue;
        const src = by[(n - 1) % 3 + 1] || {};
        g = { n, round: Math.ceil(n / 3), slot: (n - 1) % 3 + 1, court: 1, ...src.home ? { home: src.home, away: src.away } : {} };
      } else g = gen[n - 1];
      if (ex && ex.home === g.home && ex.away === g.away) continue;
      const { id: _i, ...rest } = ex || {};
      await S.store.set(mp(`${s.date}_${n}`), { ...JSON.parse(JSON.stringify(rest)), session: s.date, n, round: g.round, slot: g.slot, court: g.court || 1, ...g.home ? { home: g.home, away: g.away } : {}, status: "pending", timer: ex?.timer || { running: false, acc: 0, startedAt: 0 }, endedAt: 0 });
    }
    for (const m of ms) if (m.n > N && m.status === "pending") await S.store.del(mp(m.id));
    await S.store.update(sp(s.date), { timingV: 2, timing: { ...timing(s), h1: Math.round(f.h1 * 60), gk: +f.gk, h2: Math.round(f.h2 * 60) }, "mm.timed": true, ...four ? { rounds4: f.n } : t3 ? { games3: N } : { games2: N } });
  }, `${N}경기 · 전후반 ${f.h1}/${f.h2}분 · 하프타임 ${f.gk}초로 정함.`);
  if (ok) {
    S.mmSet = null;
    S.mmStage = null;
    if (S.sheet?.type === "mmsetup") S.sheet = null;
    render();
    if (!S.admin || S.tab === "mm") window.scrollTo(0, 0);
  }
}
function mmTimeView(s) {
  const T = timing(s);
  const f = S.mmT || (S.mmT = { h1: Math.round(T.h1 / 60 * 10) / 10, gk: T.gk, h2: Math.round(T.h2 / 60 * 10) / 10 });
  const st = (k, lab, unit, step) => `<div class="mm-st"><span>${lab}</span><div class="stp"><button data-act="mmtadj" data-k="${k}" data-d="-${step}" aria-label="${lab} 줄이기">−</button><b>${f[k]}<small>${unit}</small></b><button data-act="mmtadj" data-k="${k}" data-d="${step}" aria-label="${lab} 늘리기">+</button></div></div>`;
  return `<div class="mm-card"><h3>② 경기 시간 설정${ib(`한 경기는 전반 → GK 교체 → 후반으로 진행됨. 시작, 전반 종료, 후반 시작, 경기 종료 때 휘슬이 울림.`)}</h3>
    ${st("h1", "전반", "분", 0.5)}${st("gk", "GK 교체", "초", 1)}${st("h2", "후반", "분", 0.5)}
    <p class="mm-sum">한 경기 ${Math.floor((f.h1 * 60 + f.gk + f.h2 * 60) / 60)}분 ${Math.round((f.h1 * 60 + f.gk + f.h2 * 60) % 60)}초</p>
    <button class="btn primary block mm-go cta" data-act="mmtimesave">설정 완료</button><button class="btn block mm-back" data-act="mmstage" data-v="pair">← 이전 화면</button>${mmReady(s) ? '<button class="btn danger block mm-reset" data-act="mmreset">⟲ 경기 세팅 초기화</button>' : ""}</div>`;
}
function fsScale() {
  const el = document.querySelector(".mmfs");
  if (!el) return;
  const W = innerWidth, H = innerHeight;
  const land = W >= H;
  const rw = land ? 844 : 390, rh = land ? 390 : 844;
  const k = Math.max(1, Math.min(W / rw, H / rh));
  const vw = W / k, vh = H / k;
  Object.assign(el.style, { inset: "auto", top: "0", left: "0", width: vw + "px", height: vh + "px", transform: k > 1 ? `scale(${k})` : "", transformOrigin: "0 0" });
  el.style.setProperty("--fvw", vw / 100 + "px");
  el.style.setProperty("--fvh", vh / 100 + "px");
}
function fsFit() {
  fsScale();
  const box = document.querySelector(".fs-cl"), el = box?.querySelector(".fs-clock");
  if (!box || !el) return;
  const bw = box.clientWidth, bh = box.clientHeight;
  if (!bw || !bh) return;
  el.style.fontSize = "100px";
  const w2 = el.scrollWidth || 1, h = el.offsetHeight || 1;
  const k = Math.min(bw * 0.97 / w2, bh * 0.99 / h);
  el.style.fontSize = Math.max(40, Math.floor(100 * k)) + "px";
}
addEventListener("resize", () => requestAnimationFrame(fsFit));
addEventListener("orientationchange", () => setTimeout(fsFit, 250));
document.fonts?.ready?.then(() => fsFit());
async function fsEnter() {
  S.fs = true;
  if (S.whistle) {
    try {
      const c = audio();
      if (c && c.state !== "running") c.resume().then(() => render()).catch(() => {
      });
    } catch {
    }
  }
  render();
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: "hide" });
  } catch {
  }
  try {
    await screen.orientation?.lock?.("landscape");
  } catch {
  }
}
async function fsExit() {
  S.fs = false;
  try {
    screen.orientation?.unlock?.();
  } catch {
  }
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch {
  }
  render();
}
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && S.fs) {
    S.fs = false;
    try {
      screen.orientation?.unlock?.();
    } catch {
    }
    render();
  }
});
function fsWhOn() {
  if (!S.whistle) return false;
  if (CAP()?.LocalNotifications) return true;
  return !!(AC && AC.state === "running");
}
function fsWhBtn() {
  const on = fsWhOn();
  return `<button class="fs-flip fs-wh ${on ? "on" : "off"}" data-act="fswh" aria-pressed="${on}" title="이 기기에서 휘슬 소리">${on ? '🔊<span class="fs-lt"> 휘슬 켜짐</span>' : '🔇<span class="fs-lt"> 휘슬 꺼짐 ·</span> 켜기'}</button>`;
}
function fsBoard({ H, A, hs, as, clockAttr, phaseAttr, time, label, phase, ctl, goals, goal, ungoal, ctlBtns, title, glist }) {
  const side = (T, sc, k) => {
    const left = k === "h" !== !!S.fsFlip;
    const scH = `<em class="fs-sc"><i class="led">${sc}</i></em>`, nmH = `<b class="fs-nm">${esc(T.name)}</b>`;
    return `<div class="fs-team fs-${k} fsv2 ${left ? "l" : "r"}${goals ? " tap" : ""}" style="--tc:${T.color};--ti:${inkOn(T.color)}" ${goals ? `${goal(k)} role="button" aria-label="${esc(T.name)} 골 기록"` : ""}><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true">${left ? scH + nmH : nmH + scH}</div>`;
  };
  return `<div class="mmfs" role="dialog" aria-label="전체화면 점수판"><div class="fs-top"><span class="fs-tt">${title}</span><span class="fs-ph" ${phaseAttr}>${label}</span>${fsWhBtn()}<button class="fs-flip ${S.fsFlip ? "on" : ""}" data-act="fsflip" aria-pressed="${!!S.fsFlip}" title="이 기기 화면에서만 두 팀 자리를 바꿈">⇄<span class="fs-lt"> ${S.fsFlip ? "좌우 바뀜" : "좌우 바꾸기"}</span></button><button class="fs-x" data-act="fsoff" aria-label="전체화면 닫기">✕</button></div>
    <div class="fs-main${S.fsFlip ? " flip" : ""}"><div class="fs-cl"><div class="fs-clock mm-clock ${phase}" ${clockAttr} data-t="${time}">${clkHTML(time)}</div></div>${side(H, hs, "h")}<div class="fs-mid">${ctl && ctlBtns ? `<div class="fs-ctl">${ctlBtns}</div>` : ""}</div>${side(A, as, "a")}${glist || ""}</div></div>`;
}
function fsSched(s, ctl) {
  const ms = sessMatches(s.date);
  const curM = ms.find((x) => x.status === "live") || ms.find((x) => x.status === "pending") || ms[ms.length - 1];
  if (!curM) return "";
  const m = ctl && S.mmSel && ms.find((x) => x.id === S.mmSel) || curM;
  const H = team(s, m.home), A = team(s, m.away);
  const [hs, as] = score(m);
  const ci = clockInfo(m);
  const run = !!m.timer?.running;
  const key = (k) => k === "h" ? m.home : m.away;
  const ctlBtns = m.status === "pending" ? `<button class="fs-b go" data-act="mmstart" data-id="${m.id}">▶ 시작</button>` : m.status === "live" ? `${run ? `<button class="fs-b" data-act="mmpause" data-id="${m.id}">일시정지</button>` : `<button class="fs-b go" data-act="mmresume" data-id="${m.id}">▶ 재개</button>`}<button class="fs-b" data-act="mmend" data-id="${m.id}">종료</button>` : "";
  return fsBoard({ H, A, hs, as, clockAttr: `data-bigclock="${m.id}"`, phaseAttr: `data-phase="${m.id}"`, time: ci.time, label: ci.label, phase: ci.phase, ctl, goals: ctl && (m.status === "live" || m.status === "done" && S.mmSel === m.id), goal: (k) => `data-act="mmgpop" data-id="${m.id}" data-k="${key(k)}"`, ungoal: (k) => `data-act="mmungoal" data-id="${m.id}" data-k="${key(k)}"`, ctlBtns, title: `${m.round}라운드 · ${m.n}경기 / 9`, glist: fsGoals(s, m, ctl) });
}
function fsGoals(s, m, ctl) {
  const evs = Object.entries(S.events).filter(([, e]) => e.match === m.id).sort((a, b) => (a[1].sec || 0) - (b[1].sec || 0) || (a[1].at || 0) - (b[1].at || 0));
  const lk = S.fsFlip ? m.away : m.home, rk = S.fsFlip ? m.home : m.away;
  const col = (k) => evs.filter(([, e]) => e.team === k).map(([id, e]) => `<li><b>${e.scorer ? esc(pname(e.scorer)) : "선수 미지정"}</b>${e.og ? "<small>자책</small>" : ""}<em>${e.sec != null ? `${Math.floor(e.sec / 60)}:${p2(e.sec % 60)}` : ""}</em>${ctl ? `<button class="fs-gx" data-act="mmdelg" data-e="${id}" aria-label="이 골 취소">✕</button>` : ""}</li>`).join("");
  return `<div class="fs-gl"><ul class="l">${col(lk)}</ul><ul class="r">${col(rk)}</ul></div>`;
}
async function mmSetTeams(m, nh, na) {
  const s = S.sessions[m.session];
  const ms = sessMatches(s.date);
  const key = (a, b) => [a, b].sort().join("");
  if (nh === na) return;
  const oldK = key(m.home, m.away), newK = key(nh, na);
  const same = (x) => x.home === m.home;
  const upd = {};
  const rounds = m.round === 1 ? [1, 2, 3] : [m.round];
  for (const r of rounds) {
    const g = ms.find((x) => x.round === r && x.slot === m.slot);
    if (!g || g.status !== "pending") continue;
    if (r === m.round) upd[g.id] = { home: nh, away: na };
    else if (key(g.home, g.away) === oldK) upd[g.id] = same(g) ? { home: nh, away: na } : { home: na, away: nh };
    else continue;
    if (oldK !== newK) {
      const o = ms.find((x) => x.round === r && x.id !== g.id && key(x.home, x.away) === newK);
      if (o && o.status === "pending") upd[o.id] = { home: g.home, away: g.away };
    }
  }
  const ok = await w(async () => {
    for (const [id, v] of Object.entries(upd)) await S.store.update(mp(id), v);
    const r1 = ms.filter((x) => x.round === 1).sort((a, b) => a.slot - b.slot).map((x) => upd[x.id] || { home: x.home, away: x.away });
    if (r1.length === 3) await S.store.update(sp(s.date), { "mm.pairs": r1.map((p) => p.home + p.away) });
  });
  if (ok) toast(m.round === 1 && nT(s) === 3 ? "팀을 바꿈. 2·3라운드 같은 순서 경기도 함께 바뀜." : "팀을 바꿈.");
}
function mmPairPick(s, m) {
  const ks = TK(s);
  const combos = [];
  for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) combos.push([ks[i], ks[j]]);
  const cur0 = [m.home, m.away].sort().join("");
  const prev = sessMatches(s.date).filter((x) => x.n < m.n && x.status === "done").sort((x, y) => y.n - x.n)[0];
  const rest = nT(s) === 3 ? ks.find((k) => k !== m.home && k !== m.away) : null;
  return `<div class="mm-pp ${m.status === "live" ? "live" : ""}"><div class="mm-pp-h"><b>⇅ ${m.status === "pending" ? `${m.n}경기 대진 선택` : `${m.n}경기 대진 변경`}</b><small>${m.status === "pending" ? prev ? `${prev.n}경기 끝 · 이번 경기에 뛸 두 팀을 고름` : "이번 경기에 뛸 두 팀을 고름" : "진행 중 · 바꾸면 빠진 팀의 골이 새 팀으로 옮겨짐"}${rest ? ` · 쉬는 팀 ${esc(team(s, rest).name)}` : ""}</small></div>
    <div class="mm-pp-l">${combos.map(([x, y]) => {
    const on = [x, y].sort().join("") === cur0;
    const X = team(s, x), Y = team(s, y);
    return `<button class="mm-pc ${on ? "on" : ""}" data-act="mmsetpair" data-id="${m.id}" data-v="${x}${y}" ${on ? 'aria-pressed="true"' : ""}>${bib(X.color)}<b>${esc(X.name)}</b><i>vs</i><b>${esc(Y.name)}</b>${bib(Y.color)}</button>`;
  }).join("")}</div></div>`;
}
async function mmSetPair(mid, v) {
  const m = M(mid);
  if (!m) return;
  const [x, y] = v.split("");
  if ([m.home, m.away].sort().join("") === [x, y].sort().join("")) return;
  const keepH = [x, y].includes(m.home) ? m.home : null;
  const nh = keepH || x, na = nh === x ? y : x;
  const od = [m.home, m.away], nw = [nh, na];
  const add = nw.find((t2) => !od.includes(t2));
  const map = Object.fromEntries(od.map((t2) => [t2, nw.includes(t2) ? t2 : add]));
  if (m.status !== "pending" && !confirm(`진행 중인 ${m.n}경기 대진을 ${team(cur(), nh).name} vs ${team(cur(), na).name}(으)로 바꿀까요?
빠진 팀의 골 기록은 새로 들어온 팀으로 옮겨짐.`)) return;
  await w(async () => {
    await withTimeout(S.store.update(mp(mid), { home: nh, away: na }), 1e4);
    if (m.status !== "pending") {
      for (const e of evsOf(mid)) if (map[e.team] && map[e.team] !== e.team) await withTimeout(S.store.update("events/" + e.id, { team: map[e.team] }), 1e4);
    }
    for (const [id, v2] of Object.entries(mmCyclePlan(m, nh, na))) await withTimeout(S.store.update(mp(id), v2), 1e4);
  }, `${m.n}경기: ${team(cur(), nh).name} vs ${team(cur(), na).name}`);
}
function mmCyclePlan(m, nh, na) {
  const s = S.sessions[m.session];
  if (!s || nT(s) !== 3 || nC(s) === 2) return {};
  const ms = courtMs(s, mcourt(m)).slice().sort((a, b) => a.n - b.n);
  const P = {};
  ms.forEach((x) => P[x.n] = { id: x.id, home: x.home, away: x.away, st: x.status });
  P[m.n] = { ...P[m.n], home: nh, away: na };
  const up = {};
  const key = (p) => [p.home, p.away].sort().join("");
  const set2 = (n, h, aw) => {
    const g = P[n];
    if (!g || g.st !== "pending" || g.home === h && g.away === aw) return;
    P[n] = { ...g, home: h, away: aw };
    up[g.id] = { home: h, away: aw };
  };
  if (m.n <= 2 && P[1] && P[2] && P[3]) {
    const all = ["AB", "AC", "BC"].filter((k) => TK(s).join("").includes(k[0]) && TK(s).join("").includes(k[1]));
    const used = /* @__PURE__ */ new Set([key(P[1]), key(P[2])]);
    const miss = all.filter((k) => !used.has(k));
    const k3 = miss.length === 1 ? miss[0] : miss.includes(key(P[3])) ? key(P[3]) : miss[0];
    if (k3 && key(P[3]) !== k3) {
      const h = [...k3].find((t2) => t2 === P[2].home || t2 === P[2].away) || k3[0];
      set2(3, h, k3.replace(h, ""));
    }
  }
  for (const x of ms) {
    if (x.n <= 3 && m.n <= 3) continue;
    if (x.n <= m.n && m.n > 3) continue;
    const src = m.n <= 3 ? P[(x.n - 1) % 3 + 1] : (x.n - m.n) % 3 === 0 ? P[m.n] : null;
    if (src) set2(x.n, src.home, src.away);
  }
  return up;
}
function mmMiniTop() {
  return Math.max(0, ...[...document.querySelectorAll(".appbar,.tabs,.mmtab")].map((e) => {
    const r = e.getBoundingClientRect(), p = getComputedStyle(e).position;
    return (p === "fixed" || p === "sticky") && r.top < 150 && r.height < 200 ? r.bottom : 0;
  }));
}
function mmMiniWire() {
  const bd = document.querySelector(".mm-play .mm-board"), mini = document.querySelector(".mm-play .mm-mini");
  if (!bd || !mini) return;
  const top = mmMiniTop(), box = bd.getBoundingClientRect();
  mini.style.top = top + "px";
  mini.style.left = box.left + "px";
  mini.style.width = box.width + "px";
  mini.classList.toggle("show", box.top + box.height * 0.55 < top);
}
addEventListener("scroll", () => {
  if (S.tab === "mm") mmMiniWire();
}, { passive: true });
addEventListener("resize", () => {
  clearTimeout(S.mmMiniT);
  S.mmMiniT = setTimeout(mmMiniWire, 150);
});
function mmDash(s, m, ms, curM, ctl) {
  const evs = Object.entries(S.events).filter(([, e]) => e.match === m.id).sort((a, b) => (b[1].sec || 0) - (a[1].sec || 0) || (b[1].at || 0) - (a[1].at || 0));
  const me = myTeamIn(s);
  const glog = `<section class="md-box md-goal"><div class="md-hd"><b>⚽ ${m.n}경기 골 기록</b><small>${evs.length}골</small></div>${evs.length ? `<ul class="md-gl">${evs.map(([id, e]) => {
    const T = team(s, e.team);
    return `<li><em>${e.sec != null ? `${Math.floor(e.sec / 60)}:${p2(e.sec % 60)}` : "-"}</em>${bib(T.color)}<b>${e.scorer ? esc(pname(e.scorer)) : "선수 미지정"}</b>${e.og ? "<small>자책</small>" : ""}${ctl ? `<button class="mm-x" data-act="mmdelg" data-e="${id}" aria-label="이 골 취소">✕</button>` : ""}</li>`;
  }).join("")}</ul>` : `<p class="ms-empty">${m.status === "pending" ? "경기 시작 전" : "아직 골이 없음"}</p>`}</section>`;
  const games = `<section class="md-box md-games"><div class="md-hd"><b>📋 경기별 기록</b><small>${ms.filter((x) => x.status === "done").length}/${ms.length}</small></div><div class="md-gm">${ms.map((x) => {
    const [a, b] = score(x);
    const X = team(s, x.home), Y = team(s, x.away);
    const can = ctl && (x.status === "done" || x.id === curM.id);
    return `<button class="md-g ${x.id === m.id ? "cur" : ""} st-${x.status}" ${can ? `data-act="mmsel" data-id="${x.status === "done" ? x.id : ""}"` : "disabled"} aria-label="${x.n}경기"><em>${x.n}</em><i class="dt" style="--tc:${X.color}" title="${esc(X.name)}"></i><b>${x.status === "pending" ? "vs" : `${a}<i>:</i>${b}`}</b><i class="dt" style="--tc:${Y.color}" title="${esc(Y.name)}"></i>${x.status === "live" ? '<small class="lv">LIVE</small>' : ""}</button>`;
  }).join("")}</div></section>`;
  const st = `<section class="md-box md-st"><div class="md-hd"><b>🏆 현재 순위</b><small>${ms.some((x) => x.status === "live") ? "LIVE 포함" : "승점"}</small></div><table class="md-tb"><tbody>${standings(s.date, true).map((r) => {
    const T = team(s, r.k);
    return `<tr class="${me === r.k ? "me" : ""}"><td class="mrk">${r.p ? r.rank : "-"}</td><td class="l"><span class="teamcell">${bib(T.color)}${esc(T.name)}</span></td><td class="sm">${r.w}승${r.d}무${r.l}패</td><td class="sm">${r.gf - r.ga > 0 ? "+" : ""}${r.gf - r.ga}</td><td class="pts">${r.pts}</td></tr>`;
  }).join("")}</tbody></table></section>`;
  return `<div class="mm-dash">${glog}${st}${games}</div>`;
}
function mmGoalSheet(sh) {
  const m = M(sh.mid);
  const s = m && S.sessions[m.session];
  if (!m || !s) return "<p>경기를 찾지 못함.</p>";
  const k = sh.k, o = k === m.home ? m.away : m.home;
  const T = team(s, k), O = team(s, o);
  const cnt = (id) => Object.values(S.events).filter((e) => e.match === m.id && e.scorer === id && !e.og).length;
  const btns = (tk, og) => teamPlayers(s, tk).map((id) => `<button class="gp-p ${og ? "og" : ""}" data-act="mmgsel" data-id="${m.id}" data-k="${k}" data-p="${id}" data-og="${og ? 1 : ""}">${id === captainOf(s, tk) ? '<i class="cb">C</i>' : ""}<span>${esc(pname(id))}</span>${!og && cnt(id) ? `<em>${"⚽".repeat(Math.min(cnt(id), 3))}</em>` : ""}</button>`).join("");
  return `<h4 class="gp-h" style="--tc:${T.color};--ti:${inkOn(T.color)}"><span>⚽ ${esc(T.name)} 골!</span><small>누가 넣었나요?</small></h4>
    <div class="gp-sec" style="--tc:${T.color};--ti:${inkOn(T.color)}"><div class="gp-l">${bib(T.color)}<b>${esc(T.name)}</b> 선수 <small>득점</small></div><div class="gp-ps">${btns(k, false)}</div></div>
    <div class="gp-sec og" style="--tc:${O.color};--ti:${inkOn(O.color)}"><div class="gp-l">${bib(O.color)}<b>${esc(O.name)}</b> 선수 <small>누르면 자책골 → ${esc(T.name)} 득점</small></div><div class="gp-ps">${btns(o, true)}</div></div>
    <button class="btn block gp-ng" data-act="mmgsel" data-id="${m.id}" data-k="${k}" data-p="">선수 미지정 골로 기록</button>`;
}
function mmPlayView(s, ctl) {
  const ms = courtMs(s, mmC(s));
  const curM = ms.find((x) => x.status === "live") || ms.find((x) => x.status === "pending") || ms[ms.length - 1];
  const m = ctl && S.mmSel && ms.find((x) => x.id === S.mmSel) || curM;
  const editing = m.status === "done" && m.id !== curM.id || m.status === "done" && S.mmSel === m.id;
  const H = team(s, m.home), A = team(s, m.away);
  const [hs, as] = score(m);
  const ci = clockInfo(m);
  const run = !!m.timer?.running;
  const T = timing(s);
  const allDone = ms.every((x) => x.status === "done");
  const canPair = ctl && !editing && nT(s) > 2 && (m.status === "pending" || m.status === "live");
  const canGoal = ctl && (m.status === "live" || editing);
  const tbtn = (k, sc, side) => {
    const T2 = team(s, k);
    return canGoal ? `<button class="mm-team goal" style="--tc:${T2.color};--ti:${inkOn(T2.color)}" data-act="mmgpop" data-id="${m.id}" data-k="${k}" aria-label="${esc(T2.name)} 골 기록"><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><b>${esc(T2.name)}</b><em><i class="led">${sc}</i></em><small>＋ 골</small></button>` : `<div class="mm-team" style="--tc:${T2.color};--ti:${inkOn(T2.color)}"><img class="tm-emb" src="${EMBLEM_SRC}" alt="" aria-hidden="true"><b>${esc(T2.name)}</b><em><i class="led">${sc}</i></em></div>`;
  };
  const fresh = ms.every((x) => x.status === "pending");
  const setup = ctl && !editing ? fresh ? `<div class="mm-setup"><div><b>⚙️ 오늘 경기 설정</b><small>${NG(s)}경기 · 전반 ${T.h1 / 60}분 · 하프타임 ${T.gk}초 · 후반 ${T.h2 / 60}분</small></div><div class="mm-setup-b"><button class="btn sm primary" data-act="mmsetup" data-v="setup">바꾸기</button></div></div>` : "" : "";
  let h = `<div class="mm-play">${setup}${editing ? `<div class="mm-edit">✏️ <b>${m.n}경기(종료) 점수 수정 중</b><button class="btn sm" data-act="mmsel" data-id="">현재 경기로 ›</button></div>` : ""}<div class="mm-meta"><span>${nT(s) === 2 ? "" : nC(s) === 2 ? mcourt(m) + "구장 · " : m.round + "라운드 · "}${m.n}경기 <small>/ ${NG(s)}</small> <button class="fsbtn" data-act="fson">⛶ 크게 보기</button></span>${ctl ? `<span class="mm-setl"><button class="linkbtn" data-act="mmsetup" data-v="setup">⚙ ${NG(s)}경기 · ${T.h1 / 60}+${T.gk}″+${T.h2 / 60}</button></span>` : `<span class="muted">⏱ ${T.h1 / 60}+${T.gk}″+${T.h2 / 60}</span>`}</div>
    <div class="mm-board ${canGoal ? "gl" : ""}">${canPair ? `<button class="mm-pptag ${m.status}" data-act="mmpp" data-id="${m.id}">⇅ ${m.status === "pending" ? "대진 선택" : "대진 변경"}</button>` : ""}${canGoal ? '<span class="mm-gtip">골이 들어가면 그 팀 점수를 누름</span>' : ""}${tbtn(m.home, hs)}
      <div class="mm-mid"><div class="mm-clock ${ci.phase}" data-bigclock="${m.id}" data-t="${ci.time}">${clkHTML(ci.time)}</div><div class="mm-ph" data-phase="${m.id}">${ci.label}</div>
        <div class="mm-bar">${[0, 1, 2].map((i) => `<i class="${i === 1 ? "gk" : ""}"><b data-seg="${m.id}:${i}"></b></i>`).join("")}</div>${ctl && m.status === "pending" ? `<button class="mm-side" data-act="mmsidesw" data-id="${m.id}" aria-label="양 팀 좌우 위치 바꾸기">⇄ 진영 변경</button>` : ""}</div>
      ${tbtn(m.away, as)}</div>
    <div class="mm-mini"><span class="mmi-t" style="--tc:${H.color};--ti:${inkOn(H.color)}" ${canGoal ? `data-act="mmgpop" data-id="${m.id}" data-k="${m.home}" role="button"` : ""}><b>${esc(H.name)}</b><em>${hs}</em></span><span class="mmi-c"><i class="mm-clock ${ci.phase}" data-bigclock="${m.id}" data-t="${ci.time}">${clkHTML(ci.time)}</i><small data-phase="${m.id}">${ci.label}</small></span><span class="mmi-t r" style="--tc:${A.color};--ti:${inkOn(A.color)}" ${canGoal ? `data-act="mmgpop" data-id="${m.id}" data-k="${m.away}" role="button"` : ""}><em>${as}</em><b>${esc(A.name)}</b></span></div>
    <div class="mm-ctl">${!ctl ? allDone ? `<div class="mm-done">🎉 ${nC(s) === 2 ? mmC(s) + "구장 " + ms.length : "오늘 " + NG(s)}경기가 모두 끝남!</div>` : "" : editing ? "" : m.status === "pending" ? `<button class="btn primary mm-big cta" data-act="mmstart" data-id="${m.id}">▶ 경기 시작</button>` : m.status === "live" ? `${run ? `<button class="btn mm-big" data-act="mmpause" data-id="${m.id}">⏸ 일시정지</button>` : `<button class="btn primary mm-big" data-act="mmresume" data-id="${m.id}">▶ 재개</button>`}<button class="btn ${ci.phase === "full" ? "primary" : ""} mm-big" data-act="mmend" data-id="${m.id}">경기 종료</button>` : allDone ? `<div class="mm-done">🎉 ${nC(s) === 2 ? mmC(s) + "구장 " + ms.length : "오늘 " + NG(s)}경기가 모두 끝남!</div>` : ""}</div>
    ${mmDash(s, m, ms, curM, ctl)}
    ${ctl ? '<button class="btn danger block mm-reset" data-act="mmreset">⟲ 경기 세팅 초기화</button>' : ""}
    ${ibm(`${ctl ? "골이 들어가면 그 팀 점수를 눌러 넣은 선수를 고름(상대 선수를 고르면 자책골). 끝난 경기는 경기별 기록에서 눌러 고칠 수 있음. " : ""}경기모드 화면에 있는 동안은 화면이 꺼지지 않음. ${ctl ? "다른 메뉴로 가도 시간과 휘슬은 계속 이어짐." : "휘슬은 진행자 폰에서 울림."}`)}</div>`;
  return h;
}
async function mmCountSave3() {
  const s = S.sessions[S.mmSid];
  const N = Math.max(3, Math.min(15, S.mmDraft?.n || NG(s)));
  const ms = sessMatches(s.date);
  const by = {};
  ms.forEach((m) => by[m.n] = m);
  const ok = await w(async () => {
    for (let n = 1; n <= N; n++) {
      if (by[n]) continue;
      const src = by[(n - 1) % 3 + 1] || {};
      await S.store.set(mp(`${s.date}_${n}`), { session: s.date, n, round: Math.ceil(n / 3), slot: (n - 1) % 3 + 1, ...src.home ? { home: src.home, away: src.away } : {}, status: "pending", timer: { running: false, acc: 0, startedAt: 0 }, endedAt: 0 });
    }
    for (const m of ms) if (m.n > N && m.status === "pending") await S.store.del(mp(m.id));
    await S.store.update(sp(s.date), { games3: N });
  }, `${N}경기로 정함.`);
  if (ok) {
    S.mmStage = null;
    S.mmDraft = null;
    render();
  }
}
async function mmSavePairs() {
  const s = S.sessions[S.mmSid];
  const pairs = S.mmPairs, sw = S.mmDraft?.swap || {};
  if (!pairs) return;
  const ms = sessMatches(s.date);
  if (ms.some((m) => m.status !== "pending") && !confirm("이미 진행된 경기가 있음. 진행 전인 경기의 대진만 바꿀까요?")) return;
  if (nT(s) !== 3) {
    const D = S.mmDraft || {};
    const list = genGames(s, { n: D.n, r: D.r, swap: sw });
    const N = list.length;
    const ok2 = await w(async () => {
      for (const g of list) {
        const id = `${s.date}_${g.n}`;
        const ex = S.matches[id];
        if (ex && ex.status !== "pending") continue;
        const { id: _i, home: _h, away: _a, ...rest } = ex || {};
        await S.store.set(mp(id), { ...JSON.parse(JSON.stringify(rest)), session: s.date, n: g.n, round: g.round, slot: g.slot, court: g.court || 1, home: g.home, away: g.away, status: "pending", timer: { running: false, acc: 0, startedAt: 0 }, endedAt: 0 });
      }
      for (const m of ms) if (m.n > N && m.status === "pending") await S.store.del(mp(m.id));
      await S.store.update(sp(s.date), { mm: { pairs: ["AB"], swap: Object.fromEntries(Object.entries(sw).filter(([, v]) => v)), timed: !!s.mm?.timed }, ...nT(s) === 2 ? { games2: N } : { rounds4: N / 6 }, stage: "match" });
    }, `${N}경기 대진을 정함.`);
    if (ok2) {
      S.mmStage = null;
      S.mmDraft = null;
      if (!s.mm?.timed) S.mmStage = "time";
      render();
    }
    return;
  }
  const N3 = Math.max(3, Math.min(15, S.mmDraft?.n || NG(s)));
  const ok = await w(async () => {
    for (let n = 1; n <= N3; n++) {
      const r = Math.floor((n - 1) / 3), j = (n - 1) % 3;
      const id = `${s.date}_${n}`;
      const ex = S.matches[id];
      if (ex && ex.status !== "pending") continue;
      const [a, b] = sw[n] ? [pairs[j][1], pairs[j][0]] : pairs[j];
      const { id: _i, home: _h, away: _a, ...rest } = ex || {};
      await S.store.set(mp(id), { ...JSON.parse(JSON.stringify(rest)), session: s.date, n, round: r + 1, slot: j + 1, home: a, away: b, status: "pending", timer: { running: false, acc: 0, startedAt: 0 }, endedAt: 0 });
    }
    for (const m of ms) if (m.n > N3 && m.status === "pending") await S.store.del(mp(m.id));
    await S.store.update(sp(s.date), { mm: { pairs: pairs.map((p) => p.join("")), swap: Object.fromEntries(Object.entries(sw).filter(([, v]) => v)), timed: !!s.mm?.timed }, games3: N3, stage: "match" });
  }, `${N3}경기 대진을 정함.`);
  if (ok) {
    S.mmStage = null;
    S.mmDraft = null;
    if (!s.mm?.timed) S.mmStage = "time";
    render();
  }
}
function beepAt(t2, freq, dur) {
  const ctx = AC;
  const nodes = [];
  const o = ctx.createOscillator();
  o.type = "square";
  o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t2);
  g.gain.linearRampToValueAtTime(0.9, t2 + 0.01);
  g.gain.setValueAtTime(0.9, t2 + dur - 0.03);
  g.gain.linearRampToValueAtTime(0, t2 + dur);
  o.connect(g);
  g.connect(MASTER);
  o.start(t2);
  o.stop(t2 + dur + 0.02);
  nodes.push(o);
  return nodes;
}
function mmCountdown(m) {
  if (S.cdBusy && Date.now() - S.cdBusy < 5e3) return;
  S.cdBusy = Date.now();
  setTimeout(() => {
    S.cdBusy = 0;
  }, 3700);
  keepAwake(true);
  const SW = startWhistleAt(3.05);
  const startAt = SW.at;
  let n = 3;
  const ov = document.createElement("div");
  ov.className = "mm-cd";
  document.body.appendChild(ov);
  const step = () => {
    if (n > 0) {
      ov.innerHTML = `<b>${n}</b>`;
      try {
        navigator.vibrate?.(80);
      } catch {
      }
      n--;
      setTimeout(step, 1e3);
    } else {
      ov.innerHTML = '<b class="go">START</b>';
      setTimeout(() => ov.remove(), 600);
      S.startBlown[m.id] = Date.now();
      if (!SW.ok) whistle([0.9]);
      startClock(m, startAt);
    }
  };
  step();
}
const CAP = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins || null;
async function nativeSetup() {
  const P = CAP();
  if (!P?.LocalNotifications) return;
  try {
    await P.LocalNotifications.requestPermissions();
    await P.LocalNotifications.createChannel({ id: "whistle", name: "경기 휘슬", description: "전반 종료, 후반 시작, 경기 종료 알림", importance: 5, sound: "whistle.wav", vibration: true, visibility: 1 });
  } catch (e) {
    console.warn(e);
  }
}
async function nativeSchedule(m, T, run) {
  const P = CAP();
  if (!P?.LocalNotifications) return false;
  const base = 5e3 + (m.n || 0) * 10;
  const ids = [0, 1, 2, 3, 4].map((i) => ({ id: base + i }));
  try {
    await P.LocalNotifications.cancel({ notifications: ids });
  } catch {
  }
  if (!run || !S.whistle) return true;
  const e = elapsed(m);
  const a = T.h1, b = a + T.gk, c = b + T.h2;
  const now = Date.now();
  const list = [];
  const add = (i, at, title, body) => {
    const dt2 = at - e;
    if (dt2 > 0.5) list.push({ id: base + i, title, body, channelId: "whistle", sound: "whistle.wav", schedule: { at: new Date(now + dt2 * 1e3), allowWhileIdle: true } });
  };
  add(0, a, `⚽ ${m.n}경기 전반 종료`, "GK 교체 시간");
  add(1, b, `⚽ ${m.n}경기 후반 시작`, "후반전이 시작됨");
  add(2, c, `⚽ ${m.n}경기 종료`, "경기가 끝남. 점수를 확인하기");
  try {
    if (list.length) await P.LocalNotifications.schedule({ notifications: list });
  } catch (err) {
    console.warn(err);
    return false;
  }
  return true;
}
let KEEP = null;
function blowN(t2, d) {
  const ctx = AC;
  const nodes = [];
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
  o1.type = "square";
  o2.type = "sawtooth";
  o1.frequency.value = 2900;
  o2.frequency.value = 2980;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 34;
  const fm = ctx.createGain();
  fm.gain.value = 180;
  lfo.connect(fm);
  fm.connect(o1.frequency);
  fm.connect(o2.frequency);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, t2);
  amp.gain.linearRampToValueAtTime(0.95, t2 + 0.02);
  amp.gain.setValueAtTime(0.95, t2 + d - 0.05);
  amp.gain.linearRampToValueAtTime(0, t2 + d);
  o1.connect(amp);
  o2.connect(amp);
  amp.connect(MASTER);
  [o1, o2, lfo].forEach((o) => {
    o.start(t2);
    o.stop(t2 + d + 0.05);
    nodes.push(o);
  });
  return nodes;
}
const WH_DRIFT = 0.12;
function whPlan(T) {
  const a = T.h1, b = a + T.gk, c = b + T.h2;
  const L = [];
  for (const k of [3, 2, 1]) {
    const at = b - k;
    if (at >= a + 0.9) L.push({ k: "bp" + k, at, beep: true });
  }
  L.push({ k: "gk", at: a, pat: [0.3, 0.3] }, { k: "h2", at: b, pat: [0.9] }, { k: "full", at: c, pat: [0.3, 0.3, 1.3] });
  return L;
}
const WH = {};
let WH_LAT = 0;
function whLat(ctx) {
  const l = Math.max(0, Math.min(0.5, Number(ctx?.outputLatency) || Number(ctx?.baseLatency) || 0));
  if (Math.abs(l - WH_LAT) > 0.03) WH_LAT = l;
  return WH_LAT;
}
function whStopIt(it) {
  it.nodes.forEach((n) => {
    try {
      n.stop();
    } catch {
    }
  });
}
function whPlay(ctx, x, t2, nodes) {
  if (x.beep) {
    nodes.push(...beepAt(t2, 1320, 0.18));
    return t2 + 0.2;
  }
  for (const d of x.pat) {
    nodes.push(...blowN(t2, d));
    t2 += d + 0.14;
  }
  return t2;
}
function whOff(key, all) {
  const st = WH[key];
  if (!st) return;
  const now = AC ? AC.currentTime : 0;
  for (const [k, it] of Object.entries(st.items)) if (all || it.t0 > now + 0.03) {
    whStopIt(it);
    delete st.items[k];
  }
  st.on = false;
  st.anchor = null;
}
function whSync(key, ctx, e, plan, sig) {
  const st = WH[key] ?? (WH[key] = { on: false, anchor: null, sig: "", items: {}, last: {} });
  if (!ctx || ctx.state !== "running" || e == null) {
    if (st.on) whOff(key);
    return false;
  }
  const now = ctx.currentTime;
  const want = now - e - whLat(ctx);
  for (const [k, it] of Object.entries(st.items)) if (it.end < now) {
    st.last[k] = it.t0;
    delete st.items[k];
  }
  if (!st.on || st.sig !== sig || st.anchor == null || Math.abs(want - st.anchor) >= WH_DRIFT) st.anchor = want;
  st.on = true;
  st.sig = sig;
  const keep = /* @__PURE__ */ new Set();
  for (const x of plan) {
    keep.add(x.k);
    const t0 = st.anchor + x.at;
    const it = st.items[x.k];
    if (it) {
      if (it.t0 <= now + 0.03 || Math.abs(it.t0 - t0) < WH_DRIFT) continue;
      whStopIt(it);
      delete st.items[x.k];
    }
    if (st.last[x.k] != null && Math.abs(st.last[x.k] - t0) < 2) continue;
    let t2 = t0;
    if (t2 < now + 0.03) {
      if (t2 < now - 0.25) continue;
      t2 = now + 0.03;
    }
    const nodes = [];
    const end = whPlay(ctx, x, t2, nodes);
    st.items[x.k] = { t0: t2, end, nodes };
  }
  for (const [k, it] of Object.entries(st.items)) if (!keep.has(k) && it.t0 > now + 0.03) {
    whStopIt(it);
    delete st.items[k];
  }
  return true;
}
function scheduleWhistles() {
  const sid = S.mmSid || S.sid;
  if (!sid || !S.sessions[sid]) {
    for (const k of Object.keys(WH)) whOff(k, true);
    if (KEEP) {
      try {
        KEEP.stop();
      } catch {
      }
      KEEP = null;
    }
    return;
  }
  let anyRun = false;
  {
    const ids = new Set(sessMatches(sid).map((m) => m.id));
    for (const k of Object.keys(WH)) if (!ids.has(k) || !S.matches[k]) whOff(k, true);
  }
  const canBlow = mmIsCtl() || S.admin && !!S.openMatch;
  const T = timing(S.sessions[sid]);
  const tsig = T.h1 + "/" + T.gk + "/" + T.h2;
  const s0w = S.sessions[sid];
  for (const m of sessMatches(sid)) {
    const run = (S.admin && !!S.openMatch || (nC(s0w) === 2 ? mmCtl(s0w, mcourt(m)).mine : canBlow) || S.fs && S.tab === "mm" && (nC(s0w) !== 2 || mcourt(m) === mmC(s0w))) && m.status === "live" && m.timer?.running;
    if (run) anyRun = true;
    if (CAP()?.LocalNotifications) {
      const sig = run ? m.timer.startedAt + ":" + (m.timer.acc || 0) + ":" + (S.whistle ? 1 : 0) + ":" + (S.skew || 0) + ":" + tsig : "";
      if ((S.schedSig[m.id] || "") !== sig) {
        S.schedSig[m.id] = sig;
        nativeSchedule(m, T, run);
      }
      continue;
    }
    const ctx2 = run && S.whistle ? audio() : null;
    if (ctx2 && ctx2.state !== "running") {
      try {
        ctx2.resume();
      } catch {
      }
    }
    S.schedSig[m.id] = whSync(m.id, ctx2, run && S.whistle ? elapsed(m) : null, whPlan(T), tsig) ? tsig : "";
  }
  const ctx = AC;
  if (anyRun && ctx && !KEEP) {
    try {
      KEEP = ctx.createOscillator();
      const g = ctx.createGain();
      g.gain.value = 8e-4;
      KEEP.frequency.value = 40;
      KEEP.connect(g);
      g.connect(ctx.destination);
      KEEP.start();
    } catch {
      KEEP = null;
    }
  }
  if (!anyRun && KEEP) {
    try {
      KEEP.stop();
    } catch {
    }
    KEEP = null;
  }
}
function startWhistleAt(lead) {
  const ctx = audio();
  if (ctx && ctx.state === "suspended") {
    try {
      ctx.resume();
    } catch {
    }
  }
  const L = ctx ? whLat(ctx) : 0;
  if (ctx && S.whistle) {
    const t0 = ctx.currentTime + lead;
    if (lead >= 3) {
      beepAt(t0 - 3, 1320, 0.18);
      beepAt(t0 - 2, 1320, 0.18);
      beepAt(t0 - 1, 1320, 0.18);
    }
    blowN(t0, 0.9);
  }
  return { at: nowS() + (lead + L) * 1e3, local: Date.now() + (lead + L) * 1e3, ok: !!(ctx && S.whistle) };
}
function dupGroups() {
  const g = {};
  for (const [id, p] of Object.entries(S.players)) {
    const k = normName(p.name);
    if (k) (g[k] ?? (g[k] = [])).push(id);
  }
  return Object.values(g).filter((a) => a.length > 1);
}
function refCount(id) {
  let n = 0;
  for (const s of Object.values(S.sessions)) {
    if (JSON.stringify(s).includes('"' + id + '"')) n++;
  }
  for (const e of Object.values(S.events)) if (e.scorer === id || e.assist === id) n++;
  return n;
}
function pickCanon(ids) {
  const rank = (id) => [S.authMap?.[id] ? 1 : 0, S.contacts?.[id]?.phone ? 1 : 0, refCount(id), -(S.players[id]?.createdAt || 9e15)];
  return [...ids].sort((a, b) => {
    const A = rank(a), B = rank(b);
    for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return B[i] - A[i];
    return 0;
  })[0];
}
function remapSession(s, map) {
  const R2 = (id) => map[id] || id;
  const arr = (a) => Array.isArray(a) ? [...new Set(a.map(R2))] : a;
  const keys = (o) => {
    if (!o || typeof o !== "object") return o;
    const r = {};
    for (const [k, v] of Object.entries(o)) {
      const nk = R2(k);
      if (!(nk in r) || v && (!r[nk] || typeof v === "number" && v < r[nk])) r[nk] = v;
    }
    return r;
  };
  const out = {};
  const put = (f, v) => {
    if (JSON.stringify(v) !== JSON.stringify(s[f])) out[f] = v;
  };
  for (const f of ["applicants", "waitlist", "p0", "ops", "viewers", "parkWin"]) if (s[f]) put(f, arr(s[f]));
  if (s.captains) put("captains", Object.fromEntries(Object.entries(s.captains).map(([k, v]) => [k, v ? R2(v) : v])));
  if (s.mom) put("mom", Object.fromEntries(Object.entries(s.mom).map(([k, v]) => [k, v ? R2(v) : v])));
  if (s.teams) put("teams", Object.fromEntries(Object.entries(s.teams).map(([k, t2]) => [k, { ...t2, players: arr(t2?.players || []) }])));
  if (Array.isArray(s.picks)) put("picks", s.picks.map((x) => ({ ...x, p: R2(x.p) })));
  if (s.pending?.p) put("pending", { ...s.pending, p: R2(s.pending.p) });
  if (Array.isArray(s.apps)) {
    const seen2 = /* @__PURE__ */ new Set();
    put("apps", s.apps.filter((a) => a).map((a) => a.pid ? { ...a, pid: R2(a.pid) } : a).sort((a, b) => (a.at || 0) - (b.at || 0)).filter((a) => {
      if (!a.pid) return true;
      if (seen2.has(a.pid)) return false;
      seen2.add(a.pid);
      return true;
    }));
  }
  for (const f of ["park", "late", "cancels"]) if (s[f]) put(f, keys(s[f]));
  if (s.duty) put("duty", Object.fromEntries(Object.entries(s.duty).map(([k, v]) => [k, arr(v || [])])));
  if (s.dutyReq) put("dutyReq", Object.fromEntries(Object.entries(s.dutyReq).map(([k, v]) => [k, keys(v)])));
  if (s.mmCtl?.pid && map[s.mmCtl.pid]) put("mmCtl", { ...s.mmCtl, pid: R2(s.mmCtl.pid) });
  return out;
}
async function applyMerge(map) {
  for (const [sid, ss] of Object.entries(S.sessions)) {
    const up = remapSession(ss, map);
    if (Object.keys(up).length) await S.store.update(sp(sid), up);
    const q = S.q?.[sid];
    if (q) for (const [qid, d] of Object.entries(q)) {
      const np = d.pid && map[d.pid];
      if (!np) continue;
      if (q[np] || Object.values(q).some((x) => x.pid === np)) {
        await S.store.del(sp(sid) + "/q/" + qid);
      } else if (qid === d.pid) {
        await S.store.set(sp(sid) + "/q/" + np, { ...d, pid: np });
        await S.store.del(sp(sid) + "/q/" + qid);
      } else await S.store.update(sp(sid) + "/q/" + qid, { pid: np });
    }
  }
  for (const d of Object.keys(map)) {
    const evs = /* @__PURE__ */ new Map();
    Object.entries(S.events).forEach(([id, e]) => {
      if (e.scorer === d || e.assist === d) evs.set(id, e);
    });
    for (const f of ["scorer", "assist"]) {
      try {
        (await S.store.query("events", [[f, "==", d]])).forEach((e) => evs.set(e.id, e));
      } catch {
      }
    }
    for (const [id, e] of evs) {
      const up = {};
      if (e.scorer === d) up.scorer = map[d];
      if (e.assist === d) up.assist = map[d];
      if (Object.keys(up).length) await S.store.update("events/" + id, up);
    }
    const c = map[d];
    const P = S.players[c] || {}, D = S.players[d] || {};
    const order = ["staff", "special", "active", "guest", "dormant", "left", "expelled"];
    const st = [mstatus(P), mstatus(D)].sort((a, b) => order.indexOf(a) - order.indexOf(b))[0];
    await S.store.update("players/" + c, { status: st, staff: st === "staff", guest: st === "guest", createdAt: Math.min(P.createdAt || 9e15, D.createdAt || 9e15) });
    const cc = S.contacts?.[c] || {}, dc = S.contacts?.[d];
    if (dc) {
      const m = { ...dc, ...Object.fromEntries(Object.entries(cc).filter(([, v]) => v)) };
      await S.store.set("contacts/" + c, m);
      await S.store.del("contacts/" + d);
    }
    for (const col of ["auth", "notifPrefs"]) {
      try {
        const dv = await S.store.get(col + "/" + d);
        if (dv) {
          const cv = await S.store.get(col + "/" + c);
          if (!cv) await S.store.set(col + "/" + c, dv);
          await S.store.del(col + "/" + d);
        }
      } catch {
      }
    }
    try {
      for (const t2 of await S.store.query("pushTokens", [["pid", "==", d]])) await S.store.update("pushTokens/" + t2.id, { pid: c });
    } catch {
    }
    await S.store.del("players/" + d);
  }
}
async function mergeDups() {
  const groups = dupGroups();
  if (!groups.length) {
    toast("같은 이름의 회원이 없음.");
    return;
  }
  const plan = groups.map((ids) => {
    const c = pickCanon(ids);
    return { canon: c, dups: ids.filter((x) => x !== c) };
  });
  const map = {};
  plan.forEach((g) => g.dups.forEach((d) => map[d] = g.canon));
  if (!confirm(`같은 이름 회원 ${plan.length}명을 한 사람으로 합칠까요?
${plan.map((g) => `· ${S.players[g.canon].name} (${g.dups.length + 1}개 → 1개)`).join("\n")}

신청·팀·경기 기록·골/도움·연락처가 모두 합쳐지고, 되돌릴 수 없음.`)) return;
  S.merging = true;
  toast("합치는 중… 잠시만 기다리기.");
  const ok = await w(() => applyMerge(map));
  S.merging = false;
  if (ok) toast(`${plan.length}명의 중복 회원을 합침.`);
  render();
}
const MSTAT = { staff: "운영진", special: "특별회원", active: "정회원", dormant: "장불회원", guest: "게스트", left: "탈퇴", expelled: "제명" };
const GONE = /* @__PURE__ */ new Set(["left", "expelled"]);
const OUTST = /* @__PURE__ */ new Set(["dormant", "left", "expelled"]);
const isGone = (p) => GONE.has(mstatus(p));
const isOut = (p) => OUTST.has(mstatus(p));
const MISS_N = 10;
function missStreaks() {
  const { ids, E } = attEntries("all");
  const o = {};
  Object.entries(S.players).forEach(([id, p]) => {
    if (mstatus(p) !== "active") return;
    const first = ids.find((d) => (E[d] || []).includes(id)) || "";
    const cr = p.createdAt ? tsDay(p.createdAt) : "";
    const c0 = first && cr ? first < cr ? first : cr : first || cr;
    let n = 0;
    for (let i = ids.length - 1; i >= 0; i--) {
      if (c0 && ids[i] < c0) break;
      if ((E[ids[i]] || []).includes(id)) break;
      n++;
    }
    o[id] = n;
  });
  return o;
}
function mstatus(p) {
  const st = p?.status || (p?.guest ? "guest" : "active");
  return st === "active" && p?.staff ? "staff" : st;
}
function stopAdminWatch() {
  for (const k of ["unsubAuth", "unsubContacts", "unRules"]) {
    try {
      S[k]?.();
    } catch {
    }
    S[k] = null;
  }
}
function watchContacts() {
  if (!S.admin || S.unsubContacts || !S.store) return;
  S.unsubAuth = S.store.watchCol("auth", (docs) => {
    const o = {};
    docs.forEach((d) => o[d.id] = true);
    S.authMap = o;
    render();
  });
  S.unsubContacts = S.store.watchCol("contacts", (docs) => {
    const o = {};
    docs.forEach((d) => {
      const { id, ...r } = d;
      o[id] = r;
    });
    S.contacts = o;
    render();
  });
}
function memberRows() {
  const st = {};
  for (const r of playerStats()) st[r.id] = r;
  const last = {};
  for (const [sid, s] of Object.entries(S.sessions)) {
    if (!sessMatches(sid).some((m) => m.status === "done")) continue;
    for (const k of KEYS) for (const id of teamPlayers(s, k)) if (!last[id] || last[id] < sid) last[id] = sid;
  }
  const AT = {};
  attRows("all").rows.forEach((r) => AT[r.id] = r);
  const CM = capMap();
  return Object.entries(S.players).map(([id, p]) => ({ att: AT[id]?.n || 0, attr: Math.round((AT[id]?.rate || 0) * 100), attLast: AT[id]?.last || "", caps: CM[id]?.length || 0, capLast: CM[id]?.[0].sid || "", id, name: p.name, status: mstatus(p), phone: S.contacts?.[id]?.phone || "", memo: S.contacts?.[id]?.memo || "", days: st[id]?.days || 0, g: st[id]?.g || 0, a: st[id]?.a || 0, last: last[id] || "", created: p.createdAt || 0 }));
}
const MCOLS = [
  ["name", "이름", (r) => r.name, "t"],
  ["status", "회원 유형", (r) => MSTAT[r.status] || r.status, "t"],
  ["login", "로그인", (r) => S.authMap?.[r.id] ? "등록됨" : "미등록", "t"],
  ["birth", "생년월일", (r) => S.contacts?.[r.id]?.birth || "", "t"],
  ["phone", "연락처", (r) => r.phone || "", "t"],
  ["memo", "메모", (r) => r.memo || "", "t"],
  ["days", "참가", (r) => r.days || 0, "n"],
  ["last", "최근 참가", (r) => r.last || "", "t"],
  ["att", "출석", (r) => r.att || 0, "n"],
  ["attr", "출석률", (r) => r.attr || 0, "n"],
  ["attLast", "최근 출석", (r) => r.attLast || "", "t"],
  ["capLast", "최근 주장", (r) => r.capLast || "", "t"]
];
const mcol = (k) => MCOLS.find((c) => c[0] === k);
function mApplyCols(rows) {
  const F = S.colF || {};
  for (const [k, vals] of Object.entries(F)) {
    if (!vals) continue;
    const c2 = mcol(k);
    const set2 = new Set(vals);
    rows = rows.filter((r) => set2.has(String(c2[2](r))));
  }
  const so = S.colSort || { k: "name", d: 1 };
  const c = mcol(so.k) || MCOLS[0];
  const g = c[2];
  return rows.sort((a, b) => {
    const x = g(a), y = g(b);
    if (c[3] === "n") return (x - y) * so.d;
    if (x === "" && y !== "") return 1;
    if (y === "" && x !== "") return -1;
    return String(x).localeCompare(String(y), "ko", { numeric: true }) * so.d;
  });
}
function mTh(k, cls) {
  const c = mcol(k);
  const so = S.colSort || { k: "name", d: 1 };
  const on = !!S.colF?.[k];
  const sorted = so.k === k;
  return `<th class="${cls || ""}"><button class="thf ${on ? "on" : ""} ${sorted ? "sorted" : ""}" data-act="colf" data-k="${k}" aria-label="${c[1]} 정렬·필터">${c[1]}<i>${sorted ? so.d > 0 ? "▲" : "▼" : ""}${on ? "●" : "▾"}</i></button></th>`;
}
function colFilterSheet(k) {
  const c = mcol(k);
  const all = memberRows();
  const cnt = {};
  all.forEach((r) => {
    const v = String(c[2](r));
    cnt[v] = (cnt[v] || 0) + 1;
  });
  let vals = Object.keys(cnt).sort((a, b) => c[3] === "n" ? b - a : a === "" ? 1 : b === "" ? -1 : a.localeCompare(b, "ko", { numeric: true }));
  const tmp = S.colTmp;
  const q = (S.colQ || "").trim();
  const shown = q ? vals.filter((v) => v.includes(q)) : vals;
  return `<h4>${c[1]}</h4><div class="cf-sort"><button class="btn sm" data-act="colsort" data-k="${k}" data-d="1">${c[3] === "n" ? "작은 수부터 ▲" : "오름차순 ▲ (ㄱ→ㅎ)"}</button><button class="btn sm" data-act="colsort" data-k="${k}" data-d="-1">${c[3] === "n" ? "큰 수부터 ▼" : "내림차순 ▼ (ㅎ→ㄱ)"}</button></div>
    <input class="inp" type="search" placeholder="값 검색" value="${esc(S.colQ || "")}" data-in="colq" style="margin:10px 0 6px">
    <div class="cf-all"><button class="linkbtn" data-act="colall">모두 선택</button><button class="linkbtn" data-act="colnone">모두 해제</button><span class="muted">${tmp.length}/${vals.length}개 선택</span></div>
    <div class="cf-list">${shown.map((v) => `<label class="cf-item"><input type="checkbox" data-in="colfv" value="${esc(v)}" ${tmp.includes(v) ? "checked" : ""}><span>${v === "" ? '<i class="muted">(비어 있음)</i>' : esc(v)}</span><small>${cnt[v]}</small></label>`).join("") || '<p class="muted">맞는 값이 없음.</p>'}</div>
    <div class="row" style="margin-top:12px"><button class="btn" data-act="colclear" data-k="${k}">필터 해제</button><button class="btn primary" data-act="colapply" data-k="${k}" ${tmp.length ? "" : "disabled"}>적용</button></div>`;
}
function mDetailSheet(id) {
  const p = S.players[id];
  if (!p) return '<p class="empty">회원 정보가 없음.</p>';
  const r = memberRows().find((x) => x.id === id) || {};
  const c = S.contacts?.[id] || {};
  const st = mstatus(p);
  const ms = missStreaks()[id] || 0;
  const fd = (l, v) => `<div class="md-f"><span>${l}</span><div>${v}</div></div>`;
  return `<h4>${esc(p.name)}${ms >= MISS_N ? ` <small class="ml-warn">⚠️ ${ms}회 연속 불참</small>` : ""}</h4><div class="mdet">
    ${fd("이름", `<input class="inp" type="text" value="${esc(p.name)}" data-in="mcell" data-id="${id}" data-f="name">`)}
    ${fd("회원 유형", `<select class="inp st-${st}" data-in="mcell" data-id="${id}" data-f="status">${Object.entries(MSTAT).map(([k, n]) => `<option value="${k}" ${st === k ? "selected" : ""}>${n}</option>`).join("")}</select>`)}
    ${fd("로그인", S.authMap?.[id] ? `<span class="muted">등록됨</span> <button class="btn sm" data-act="pinreset" data-id="${id}">초기화</button>` : '<span class="muted">미등록</span>')}
    ${fd("생년월일", `<input class="inp" type="text" inputmode="numeric" maxlength="8" value="${esc(c.birth || "")}" placeholder="예: 900101" data-in="mcell" data-id="${id}" data-f="birth">`)}
    ${fd("연락처", `<div class="md-tel"><input class="inp" type="tel" value="${esc(c.phone || "")}" placeholder="010-0000-0000" data-in="mcell" data-id="${id}" data-f="phone">${c.phone ? `<a class="btn sm" href="tel:${esc(c.phone.replace(/[^0-9+]/g, ""))}">📞 전화</a>` : ""}</div>`)}
    ${fd("메모", `<input class="inp" type="text" value="${esc(c.memo || "")}" placeholder="메모" data-in="mcell" data-id="${id}" data-f="memo">`)}
    ${fd("출석", `<button class="btn sm" data-act="attp" data-id="${id}">${r.att || 0}회 · 출석률 ${r.attr || 0}% ›</button>`)}
    ${fd("최근 출석", r.attLast ? r.attLast.replace(/-/g, ".") : "-")}
    ${fd("주장", `<button class="btn sm" data-act="caph" data-id="${id}">${r.caps ? `${r.caps}회 · 최근 ${r.capLast.replace(/-/g, ".")}` : "이력 없음"} ›</button>`)}
  </div><div class="row" style="margin-top:14px"><button class="btn danger" data-act="mdel" data-id="${id}">회원 삭제</button></div>`;
}
function viewMembers() {
  const mv = ["att", "out"].includes(S.memv) ? S.memv : "list";
  const nOut = Object.values(S.players).filter(isGone).length;
  const tg = subnav([["list", "회원 관리"], ["att", "출석 관리"], ["out", `탈퇴·제명${nOut ? " " + nOut : ""}`]], mv, "memv");
  if (mv === "att") return tg + viewAttendance();
  if (mv === "out") return tg + viewOut();
  return tg + viewMembers0();
}
function viewOut() {
  const ids = Object.keys(S.players).filter((id) => isGone(S.players[id])).sort((a, b) => (S.players[b].outAt || "").localeCompare(S.players[a].outAt || "") || pname(a).localeCompare(pname(b), "ko"));
  const cand = byName(Object.keys(S.players).filter((id) => !isGone(S.players[id])));
  const AT = {};
  attRows("all").rows.forEach((r) => AT[r.id] = r);
  const kd = S.outKind || "left";
  return `<section class="panel pad out-add"><h3 class="stl-h">탈퇴 · 제명 등록${ib(`등록하면 로그인할 수 없고, 신청·명단에서 빠짐. 회원 정보와 지난 경기 기록은 그대로 남음.`)}</h3>
    <div class="out-f"><input id="out-name" class="inp" list="out-list" placeholder="회원 이름"><datalist id="out-list">${cand.map((id) => `<option value="${esc(pname(id))}">`).join("")}</datalist>
    <span class="stl-seg" role="group">${["left", "expelled"].map((k) => `<button class="${kd === k ? "on" : ""}" data-act="outkind" data-v="${k}" aria-pressed="${kd === k}">${MSTAT[k]}</button>`).join("")}</span>
    <input id="out-date" class="inp" type="date" value="${today()}" aria-label="처리일"><input id="out-why" class="inp" placeholder="사유 (운영진만 보임)"><button class="btn sm primary" data-act="outadd">등록</button></div></section>
  ${ids.length ? `<div class="panel sheetwrap" style="margin-top:12px"><table class="grid out-tbl"><thead><tr><th>이름</th><th>구분</th><th>처리일</th><th>사유</th><th>연락처</th><th>출석</th><th>최근 출석</th><th>관리</th></tr></thead><tbody>
    ${ids.map((id) => {
    const p = S.players[id], c = S.contacts?.[id] || {}, st = mstatus(p);
    return `<tr class="out-${st}"><td><b>${esc(p.name)}</b></td><td><span class="out-tag ${st}">${MSTAT[st]}</span></td><td><input class="cell" type="date" value="${esc(p.outAt || "")}" data-in="outcell" data-id="${id}" data-f="outAt" style="width:140px"></td><td><input class="cell w-memo" type="text" value="${esc(c.outReason || "")}" placeholder="사유" data-in="outcell" data-id="${id}" data-f="outReason"></td><td>${esc(c.phone || "")}</td><td class="num">${AT[id]?.n || 0}회</td><td class="num">${AT[id]?.last ? AT[id].last.slice(2).replace(/-/g, ".") : "-"}</td><td class="acts"><button class="btn sm" data-act="outundo" data-id="${id}">정회원으로 되돌리기</button></td></tr>`;
  }).join("")}</tbody></table></div>` : '<div class="panel" style="margin-top:12px"><p class="empty">탈퇴·제명 처리된 회원이 없음.</p></div>'}
  ${ibm(`탈퇴·제명 회원은 회원 관리의 '전체' 목록에서 빠지고, 위 표에서만 관리함. 되돌리면 다시 로그인할 수 있음.`)}`;
}
function viewMembers0() {
  const q = (S.mq || "").trim();
  const f = S.mstat || "all";
  const allRows = memberRows();
  let rows = allRows.filter((r) => !GONE.has(r.status));
  const cnt = (k) => allRows.filter((r) => r.status === k).length;
  const MS = missStreaks();
  const nMiss = Object.values(MS).filter((n) => n >= MISS_N).length;
  if (f === "miss") rows = rows.filter((r) => (MS[r.id] || 0) >= MISS_N);
  else if (f !== "all") rows = allRows.filter((r) => r.status === f);
  if (q) rows = rows.filter((r) => r.name.includes(q) || r.phone.replace(/-/g, "").includes(q.replace(/-/g, "")) || r.memo.includes(q));
  rows = mApplyCols(rows);
  const fk = Object.keys(S.colF || {}).filter((k) => S.colF[k]);
  let h = `<div class="mg-top subact"><h2 style="margin:0">회원 ${allRows.filter((r) => !GONE.has(r.status)).length}명</h2><div class="row" style="flex-wrap:nowrap"><button class="btn sm" data-act="mbulk">명단 붙여넣기</button><button class="btn sm" data-act="mcsv">CSV 저장</button><button class="btn primary sm" data-act="madd">＋ 회원 추가</button></div></div>
  <div class="mtools"><input class="inp" type="search" id="mq" placeholder="이름, 연락처, 메모 검색" value="${esc(q)}" data-in="mq">
  <div class="seg">${[["all", `전체 ${allRows.filter((r) => !GONE.has(r.status)).length}`], ...Object.entries(MSTAT).filter(([k]) => !GONE.has(k)).map(([k, n]) => [k, `${n} ${cnt(k)}`]), ...nMiss ? [["miss", `⚠️ ${MISS_N}회 연속 불참 ${nMiss}`]] : []].map(([k, n]) => `<button role="tab" data-act="mstat" data-k="${k}" aria-selected="${f === k}">${n}</button>`).join("")}</div>
</div>${fk.length || S.colSort ? `<div class="cf-bar">${fk.map((k) => `<button class="chip sel" data-act="colclear" data-k="${k}">${mcol(k)[1]}: ${S.colF[k].length > 2 ? S.colF[k].slice(0, 2).map((v) => esc(v || "(빈칸)")).join(", ") + ` 외 ${S.colF[k].length - 2}` : S.colF[k].map((v) => esc(v || "(빈칸)")).join(", ")} ✕</button>`).join("")}${S.colSort ? `<span class="chip">정렬: ${mcol(S.colSort.k)[1]} ${S.colSort.d > 0 ? "▲" : "▼"}</span>` : ""}<button class="linkbtn" data-act="colreset">모두 초기화</button><span class="muted">${rows.length}명 표시</span></div>` : ""}`;
  {
    const dg = dupGroups();
    if (dg.length) h += `<div class="panel pad dupbar"><div><b>⚠️ 같은 이름 회원 ${dg.length}명</b><p class="note" style="margin:4px 0 0">${dg.map((ids) => esc(S.players[ids[0]].name) + ` ×${ids.length}`).join(", ")}${ibm(`한 사람으로 합치면 신청·팀·경기 기록·골/도움·연락처가 모두 합쳐짐.`)}</p></div><button class="btn primary" data-act="mergedups" ${S.merging ? "disabled" : ""}>${S.merging ? "합치는 중…" : "한 사람으로 합치기"}</button></div>`;
  }
  const nsel = Object.values(S.msel || {}).filter(Boolean).length;
  if (nsel) h += `<div class="bulkbar"><b>${nsel}명 선택</b><button class="btn sm" data-act="mselclear">선택 해제</button><button class="btn sm danger" data-act="mbulkdel">선택 삭제</button></div>`;
  if (!rows.length) return h + `<div class="panel"><p class="empty">${q || fk.length ? "조건에 맞는 회원이 없음." : "회원이 없음. 회원 추가나 명단 붙여넣기로 등록하기."}</p></div>`;
  h += `<div class="panel sheetwrap memwrap"><table class="grid"><thead><tr><th class="ck"><input type="checkbox" class="staffck" data-in="mselall" aria-label="모두 선택" ${rows.length && rows.every((r) => S.msel?.[r.id]) ? "checked" : ""}></th>${mTh("name", "stick")}${mTh("status")}${mTh("login")}${mTh("birth")}${mTh("phone")}${mTh("memo")}${mTh("att")}${mTh("attr")}${mTh("attLast")}${mTh("capLast")}<th>관리</th></tr></thead><tbody>
  ${rows.map((r) => `<tr class="${S.msel?.[r.id] ? "msel" : ""} ${(MS[r.id] || 0) >= MISS_N ? "miss10" : ""}" ${(MS[r.id] || 0) >= MISS_N ? `title="${MS[r.id]}회 연속 불참"` : ""}><td class="ck"><input type="checkbox" class="staffck" data-in="msel" data-id="${r.id}" ${S.msel?.[r.id] ? "checked" : ""} aria-label="${esc(r.name)} 선택"></td><td class="stick"><div class="nmcell ${(MS[r.id] || 0) >= MISS_N ? "miss" : ""}"><input class="cell w-name" type="text" value="${esc(r.name)}" data-in="mcell" data-id="${r.id}" data-f="name" ${(MS[r.id] || 0) >= MISS_N ? `style="width:calc(${[...r.name].reduce((a, ch) => a + (/[가-힣]/.test(ch) ? 1.05 : 0.62), 0).toFixed(2)}em + 14px)"` : ""}>${(MS[r.id] || 0) >= MISS_N ? `<button type="button" class="misswarn" data-tip="${MS[r.id]}회 연속 불참" aria-label="${MS[r.id]}회 연속 불참" title="${MS[r.id]}회 연속 불참">⚠️</button>` : ""}</div></td>
    <td><select class="cell w-st st-${r.status}" data-in="mcell" data-id="${r.id}" data-f="status">${Object.entries(MSTAT).map(([k, n]) => `<option value="${k}" ${r.status === k ? "selected" : ""}>${n}</option>`).join("")}</select></td>
    <td>${S.authMap?.[r.id] ? `<span class="muted" style="font-size:12px">등록됨</span> <button class="btn sm" data-act="pinreset" data-id="${r.id}">초기화</button>` : '<span class="muted" style="font-size:12px">미등록</span>'}</td>
    <td><input class="cell w-num" type="text" inputmode="numeric" maxlength="8" value="${esc(S.contacts?.[r.id]?.birth || "")}" placeholder="-" data-in="mcell" data-id="${r.id}" data-f="birth" style="width:84px"></td>
    <td><div class="telcell"><input class="cell w-tel" type="tel" value="${esc(r.phone)}" placeholder="010-0000-0000" data-in="mcell" data-id="${r.id}" data-f="phone">${r.phone ? `<a class="tel" href="tel:${esc(r.phone.replace(/[^0-9+]/g, ""))}" aria-label="${esc(r.name)}에게 전화">📞</a>` : ""}</div></td>
    <td><input class="cell w-memo" type="text" value="${esc(r.memo)}" title="${esc(r.memo)}" placeholder="메모" data-in="mcell" data-id="${r.id}" data-f="memo"></td>
    <td class="num"><button class="attcell" data-act="attp" data-id="${r.id}"><b>${r.att}</b>회</button></td><td class="num"><div class="att-rate sm"><div class="att-bar"><i style="width:${r.attr}%"></i></div><span>${r.attr}%</span></div></td><td class="num">${r.attLast ? r.attLast.slice(5).replace("-", ".") : "-"}</td><td class="num"><button class="attcell" data-act="caph" data-id="${r.id}" title="주장 이력 보기">${r.caps ? `<b>${rxMd(r.capLast)}</b> · ${r.caps}회` : '<span class="muted">없음</span>'}</button></td>
    <td class="acts"><button class="btn sm danger" data-act="mdel" data-id="${r.id}">삭제</button></td></tr>`).join("")}</tbody></table></div>
  <div class="mlist">${rows.map((r) => {
    const ms = (MS[r.id] || 0) >= MISS_N;
    return `<div class="ml-row ${ms ? "miss10" : ""}"><b class="ml-nm">${esc(r.name)}${ms ? `<i class="ml-warn" title="${MS[r.id]}회 연속 불참">⚠️</i>` : ""}</b><span class="ml-st st-${r.status}">${MSTAT[r.status] || r.status}</span><button class="btn sm" data-act="mdetail" data-id="${r.id}">상세보기</button></div>`;
  }).join("")}</div>
  ${ibm(`칸을 눌러 바로 고치면 저장됨. 회원 유형: 운영진(운영모드) · 특별회원(일반 모드) · 정회원 · 장불회원(쉬는 회원, 신청·명단에서 빠짐) · 게스트. 장불회원으로 바꿔도 지난 기록은 그대로 남음. 탈퇴·제명은 위 '탈퇴·제명' 메뉴에서 관리함. 정회원이 ${MISS_N}회 연속 불참하면 줄이 주황색이 되고 이름 옆에 ⚠️가 뜸. ⚠️를 누르거나 마우스를 올리면 몇 회 연속 불참인지 보임. 연락처와 메모는 운영모드에서만 보임.`)}`;
  return h;
}
function parseMemberLines(txt) {
  const out = [];
  for (const line of txt.split(/\r?\n/)) {
    const l = line.trim();
    if (!l) continue;
    const ph = (l.match(/01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}/) || [])[0] || "";
    const guest = /\(\s*게\s*\)/.test(l);
    const name = l.replace(ph, "").replace(/\(\s*게\s*\)/g, "").replace(/^\s*\d+[.)]\s*/, "").replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/)[0] || "";
    const rest = l.replace(ph, "");
    const mm = rest.match(/^\s*(?:\d+[.)]\s*)?([\p{L}]+?)\s*(\d{2}(?:\d{2}){0,2})?\s*(?:\(\s*게\s*\))?\s*$/u);
    const birth = mm && mm[2] ? mm[2] : "";
    const nm = mm ? mm[1] : name;
    if (nm) out.push({ name: nm.slice(0, 20), phone: ph.replace(/[\s.]/g, "-").replace(/^(\d{3})(\d{3,4})(\d{4})$/, "$1-$2-$3"), guest, birth });
  }
  return out;
}
async function saveMember(m) {
  let id = findPlayer(m.name);
  if (!id) id = await S.store.add("players", { name: m.name, guest: !!m.guest, status: m.guest ? "guest" : "active", createdAt: Date.now() });
  if (m.phone || m.memo || m.birth) await S.store.set("contacts/" + id, { ...S.contacts?.[id] || {}, ...m.phone ? { phone: m.phone } : {}, ...m.memo ? { memo: m.memo } : {}, ...m.birth ? { birth: m.birth } : {} });
  return id;
}
async function exportMembersCSV() {
  const rows = memberRows().sort((a2, b) => a2.name.localeCompare(b.name, "ko"));
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "\uFEFF" + [["이름", "회원 유형", "연락처", "메모", "출석", "출석률(%)", "최근 출석", "골"], ...rows.map((r) => [r.name, MSTAT[r.status], r.phone, r.memo, r.att, r.attr, r.attLast, r.g])].map((r) => r.map(q).join(",")).join("\n");
  const name = `WD_FUTSAL_회원명단_${today().replace(/-/g, "")}.csv`;
  const blob = new Blob([csv], { type: "text/csv" });
  if (S.store?.dl) {
    try {
      await S.store.dl.save({ filename: name, data: blob });
      toast("회원 명단을 저장함.");
    } catch (e) {
      if (e?.code !== "declined") toast("이 화면에서는 저장할 수 없음.");
    }
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1e3);
  toast("회원 명단을 저장함.");
}
async function sendChat() {
  if (isMaster()) {
    const i = document.getElementById("chatin");
    if (i) i.value = "";
    return;
  }
  if (!S.admin && !myTeam(cur()) && quietView()) return;
  const inp = document.getElementById("chatin");
  if (!inp) return;
  const text = inp.value.trim();
  if (!text) return;
  const mk = myTeam(cur());
  let name = mk ? pname(cur().captains[mk]) : S.admin ? S.me || "운영진" : S.me;
  if (!name) {
    const n = prompt("채팅에 표시할 이름을 입력하기");
    if (!n || !n.trim()) return;
    S.me = n.trim().slice(0, 12);
    save("me", S.me);
    name = S.me;
  }
  inp.value = "";
  inp.focus();
  const slow = setTimeout(() => {
    toast("인터넷 연결이 느림. 메시지는 연결되면 자동으로 전송됨.");
    S.store.reconnect?.();
  }, 6e3);
  const sent = await w(() => S.store.add(sp(S.sid) + "/chat", { name, uid: myUid(), team: mk || null, admin: !mk && S.admin, text: text.slice(0, 300), at: Math.round(nowS()) }));
  clearTimeout(slow);
  if (!sent) {
    const i2 = document.getElementById("chatin");
    if (i2 && !i2.value) i2.value = text;
  }
}
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest?.('[data-act="apply"]')) S.applyTap = { srv: nowS(), local: Date.now() };
}, { capture: true, passive: true });
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "ap-pin") {
    e.preventDefault();
    document.querySelector("[data-act=adminpinok]")?.click();
    return;
  }
  if (e.key === "Enter" && e.target.dataset?.act === "gohome") {
    e.target.click();
    return;
  }
  if (e.key === "Enter" && (e.target.id === "lg-pin" || e.target.id === "lg-name")) {
    e.preventDefault();
    document.querySelector("[data-act=login]")?.click();
    return;
  }
  if (e.target.id !== "chatin" || e.key !== "Enter" || e.shiftKey) return;
  e.preventDefault();
  if (e.isComposing) {
    S.sendAfterCompose = true;
    setTimeout(() => {
      if (!S.sendAfterCompose) return;
      document.getElementById("chatin")?.blur();
      setTimeout(() => {
        if (S.sendAfterCompose) {
          S.sendAfterCompose = false;
          S.composing = false;
          sendChat();
        }
      }, 60);
    }, 250);
    return;
  }
  sendChat();
}, true);
document.addEventListener("scroll", (e) => {
  const t2 = e.target;
  if (t2 && t2.classList && t2.classList.contains("msgs") && !S.autoScrolling) S.chatUp = t2.scrollHeight - t2.scrollTop - t2.clientHeight > 40;
}, true);
document.addEventListener("input", (e) => {
  if (e.target.dataset?.in === "pnq") {
    S.pnQ = e.target.value;
    const tmp = document.createElement("div");
    tmp.innerHTML = pushComposer();
    for (const sel of [".pnchips", ".chotabs", ".chotools"]) {
      const nl = tmp.querySelector(sel), ol = document.querySelector(sel);
      if (nl && ol) ol.replaceWith(nl);
      else if (ol && !nl) ol.remove();
      else if (nl && !ol) document.querySelector(".pnchips")?.after(nl);
    }
    return;
  }
  if (e.target.dataset?.in === "colq" && S.sheet?.type === "colf") {
    S.colQ = e.target.value;
    const tmp = document.createElement("div");
    tmp.innerHTML = colFilterSheet(S.sheet.k);
    const nl = tmp.querySelector(".cf-list"), ol = document.querySelector(".cf-list");
    if (nl && ol) ol.replaceWith(nl);
    return;
  }
  if (/-name$/.test(e.target.id || "")) document.querySelectorAll(".lgerr").forEach((x) => x.hidden = true);
  if (e.target.classList?.contains("pin")) {
    const v = e.target.value.replace(/\D/g, "");
    if (v !== e.target.value) e.target.value = v;
  }
}, true);
document.addEventListener("compositionstart", (e) => {
  if (e.target.id === "chatin") S.composing = true;
});
document.addEventListener("compositionend", (e) => {
  if (e.target.id !== "chatin") return;
  S.composing = false;
  if (S.sendAfterCompose) {
    S.sendAfterCompose = false;
    setTimeout(sendChat, 0);
  } else if (S.pending) setTimeout(() => {
    if (!S.composing) render();
  }, 0);
});
const clkHTML = (t2, p) => {
  const P = [...String(p || "")], T = [...String(t2)];
  return T.map((ch, i) => `<span class="${/\d/.test(ch) ? "ck-d" + (p && P.length === T.length && P[i] !== ch ? " fl" : "") : ch === ":" ? "ck-c" : "ck-x"}">${ch}</span>`).join("");
};
function tick() {
  const cache = {};
  const ci = (id) => cache[id] || (cache[id] = S.matches[id] ? clockInfo(M(id)) : null);
  document.querySelectorAll("[data-clock],[data-bigclock]").forEach((el) => {
    const id = el.dataset.clock || el.dataset.bigclock;
    const c = ci(id);
    if (!c) return;
    if (el.dataset.bigclock) {
      if (el.dataset.t !== c.time) {
        el.innerHTML = clkHTML(c.time, el.dataset.t);
        el.dataset.t = c.time;
      }
    } else if (el.textContent !== c.time) el.textContent = c.time;
    if (el.dataset.bigclock) {
      el.classList.toggle("over", !!c.over);
      el.classList.toggle("gk", c.phase === "gk" || c.phase === "rest");
    }
  });
  {
    const dd0 = new Date(nowS()).toDateString();
    if (S.cdDay && S.cdDay !== dd0 && document.querySelector(".apday")) {
      S.cdDay = dd0;
      render();
    }
    S.cdDay = dd0;
  }
  {
    let due = false;
    document.querySelectorAll("[data-cd]").forEach((el) => {
      const left = +el.dataset.cd - nowS();
      const v = cdTxt(left);
      if (el.textContent !== v) el.textContent = v;
      if (left <= 0 && el.closest(".apbig.soon, .apfloat.soon")) due = true;
    });
    if (due && Date.now() - (S.cdFlip || 0) > 400) {
      S.cdFlip = Date.now();
      render();
    }
  }
  document.querySelectorAll("[data-phase]").forEach((el) => {
    const c = ci(el.dataset.phase);
    if (c && el.textContent !== c.label) el.textContent = c.label;
  });
  document.querySelectorAll("[data-seg]").forEach((el) => {
    const [id, i] = el.dataset.seg.split(":");
    const c = ci(id);
    if (!c) return;
    const r = [[0, c.a], [c.a, c.b], [c.b, c.c]][+i];
    el.style.width = Math.max(0, Math.min(1, (Math.min(c.e, c.c) - r[0]) / (r[1] - r[0] || 1))) * 100 + "%";
  });
  const eb = document.querySelector('[data-act="end"]');
  if (eb && S.openMatch) {
    const c = ci(S.openMatch);
    if (c) eb.classList.toggle("primary", c.phase === "full");
  }
  if (Date.now() - (S.wpAt || 0) >= 240) {
    S.wpAt = Date.now();
    watchPhases();
  }
}
setInterval(tick, 100);
let saveT = {};
document.addEventListener("focusout", () => setTimeout(() => {
  if (S.pending && !isTyping()) render();
}, 0));
document.addEventListener("input", (e) => {
  const el = e.target;
  const k = el.dataset.in;
  if (!k) return;
  if ((k === "stlfee" || k === "stldb") && S.sessions[S.sid]?.closed) {
    toast("정산이 끝나 기록이 잠긴 경기.");
    return;
  }
  if (k === "stlpayamt" && S.admin) {
    const sid = S.sid, pid = el.dataset.id;
    const v = Math.max(0, parseInt(el.value.replace(/[^\d]/g, ""), 10) || 0);
    S.stlPT ?? (S.stlPT = {});
    clearTimeout(S.stlPT[pid]);
    S.stlPT[pid] = setTimeout(() => w(() => S.store.update(sp(sid), { [`settle.payout.${pid}.amt`]: v })), 800);
    return;
  }
  if (k === "stlpayat" && S.admin) {
    const sid = S.sid, pid = el.dataset.id;
    w(() => S.store.update(sp(sid), { [`settle.payout.${pid}.paidAt`]: el.value || null }), el.value ? "입금 일시를 기록함." : "");
    return;
  }
  if (k === "stlfee" && S.admin) {
    const sid = S.sid;
    const f = ["fee2", "reward"].includes(el.dataset.f) ? el.dataset.f : "fee";
    const raw = el.value.replace(/[^\d]/g, "");
    const v = f === "reward" && raw === "" ? null : Math.max(0, parseInt(raw, 10) || 0);
    S.sessions[sid].settle = { ...S.sessions[sid].settle || {}, [f]: v };
    stlRefresh(S.sessions[sid]);
    S.stlTs ?? (S.stlTs = {});
    clearTimeout(S.stlTs[f]);
    S.stlTs[f] = setTimeout(() => stlPut(sid, { [f]: v }), 700);
    return;
  }
  if (k === "stldb" && S.admin) {
    const sid = S.sid, pid = el.dataset.id;
    const raw = el.value.replace(/[^\d]/g, "");
    const ss = S.sessions[sid];
    const old = ss.drinkBuy?.[pid] || {};
    const nv = raw === "" ? { ...old, amt: null, at: null, by: null } : { ...old, amt: Math.max(0, parseInt(raw, 10) || 0), at: Date.now(), by: myPid() || "admin" };
    ss.drinkBuy = { ...ss.drinkBuy || {}, [pid]: nv };
    stlRefresh(ss);
    clearTimeout((S.dbT ?? (S.dbT = {}))[pid]);
    S.dbT[pid] = setTimeout(() => w(() => S.store.update(sp(sid), { [`drinkBuy.${pid}`]: nv })), 800);
    return;
  }
  if (k === "stlcfgt" && S.admin) {
    const f = el.dataset.k;
    S.meta = S.meta || {};
    S.meta.settle = { ...stlCfg(), [f]: el.value.trim().slice(0, 40) };
    clearTimeout(S.cfgT);
    S.cfgT = setTimeout(() => w(() => S.store.set("meta/settle", S.meta.settle), "정산 규칙을 저장함."), 900);
    return;
  }
  if (k === "stlcfg" && S.admin) {
    const f = el.dataset.k;
    const v = Math.max(0, parseInt(el.value.replace(/[^\d]/g, ""), 10) || 0);
    S.meta = S.meta || {};
    S.meta.settle = { ...stlCfg(), [f]: v };
    clearTimeout(S.cfgT);
    S.cfgT = setTimeout(() => w(() => S.store.set("meta/settle", S.meta.settle), "정산 규칙을 저장함."), 800);
    return;
  }
  if (k === "dbimg") {
    const fs = [...el.files || []].slice(0, 10);
    el.value = "";
    if (!fs.length) return;
    const keepDraft = () => ({ ...S.dbDraft || {}, amt: document.getElementById("db-amt")?.value, memo: document.getElementById("db-memo")?.value });
    toast(`사진 ${fs.length}장을 줄이는 중…`);
    Promise.all(fs.map((f) => receiptImg(f).catch(() => null))).then((list) => {
      const ok2 = list.filter(Boolean);
      const D = keepDraft();
      D.imgs = [...D.imgs || [], ...ok2].slice(0, 10);
      S.dbDraft = D;
      if (ok2.length < fs.length) toast(`${fs.length - ok2.length}장은 불러오지 못함.`);
      document.activeElement?.blur?.();
      render();
    });
    return;
  }
  if (k === "dbkeep") {
    S.dbDraft = { ...S.dbDraft || {}, amt: document.getElementById("db-amt")?.value, memo: document.getElementById("db-memo")?.value, keep: !!el.checked };
    return;
  }
  if (k === "feef") {
    const f = el.dataset.f;
    S.feeDraft = { ...S.feeDraft || {}, [f]: el.type === "checkbox" ? el.checked : el.value };
    return;
  }
  if (k === "calf" && S.cal) {
    S.cal.f[el.dataset.f] = el.type === "checkbox" ? el.checked : el.value;
    if (el.dataset.f === "no") S.cal.f.noAuto = false;
    return;
  }
  if (k === "calfvenue" && S.cal) {
    if (el.value === "__custom") {
      S.cal.f.venueCustom = true;
      S.cal.f.venue = "";
      render();
      setTimeout(() => document.getElementById("calf-venue")?.focus(), 50);
    } else {
      S.cal.f.venueCustom = false;
      S.cal.f.venue = el.value;
    }
    return;
  }
  if (k === "impf" && S.imp) {
    S.imp[el.dataset.f] = el.value;
    return;
  }
  if (k === "schedf" && S.admin) {
    const f = el.dataset.f;
    S.meta = S.meta || {};
    S.meta.sched = { ...schedCfg(), [f]: el.value };
    clearTimeout(S.schedT);
    S.schedT = setTimeout(async () => {
      await w(() => S.store.set("meta/sched", S.meta.sched));
      S.schedImg = {};
      const ym0 = S.schedYm || defaultMonth();
      clearThumbs("sched", ym0);
      document.querySelectorAll('.pth[data-k="sched"] img').forEach((x) => x.remove());
      refreshSchedule();
      fillThumbs("sched", ym0);
    }, 700);
    return;
  }
  if (k === "mq") {
    S.mq = el.value;
    clearTimeout(S.mqT);
    S.mqT = setTimeout(() => {
      const pos = el.selectionStart;
      S.pending = false;
      const a = document.activeElement;
      a && a.blur();
      render();
      const n = document.getElementById("mq");
      if (n) {
        n.focus();
        try {
          n.setSelectionRange(pos, pos);
        } catch {
        }
      }
    }, 250);
    return;
  }
  if (k === "sfield" && S.admin) {
    const f = el.dataset.f;
    clearTimeout(saveT[f]);
    saveT[f] = setTimeout(async () => {
      await w(() => S.store.update(sp(S.sid), { [f]: el.value }));
      if (f === "evpw" || f === "notice") {
        clearThumbs("team", S.sid);
        document.querySelectorAll('.pth[data-k="team"] img').forEach((x) => x.remove());
        refreshPoster();
        fillThumbs("team", S.sid);
      }
    }, 600);
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset?.in === "season") {
    const k = el.dataset.k;
    if (["attPer", "winPer", "goalPer"].includes(k)) {
      S[k] = el.value;
      S.attOpen = S.winOpen = S.goalOpen = null;
      render();
    }
    return;
  }
  if (el.id === "att-file" && el.files?.[0]) {
    const f = el.files[0];
    f.arrayBuffer().then(readXlsx).then((sh) => {
      S.attImp = { fname: f.name, res: attFromSheets(sh) };
      render();
    }).catch((err) => toast("엑셀을 읽지 못함: " + (err.message || err)));
    return;
  }
  if (el.dataset?.in === "pairsel") {
    const m = M(el.dataset.id);
    if (!m) return;
    const D = S.pairDraft ?? (S.pairDraft = {});
    const cur0 = D[m.id] || [m.home, m.away];
    const nx = [...cur0];
    const i = el.dataset.side === "h" ? 0 : 1;
    nx[i] = el.value;
    if (nx[0] === nx[1]) nx[1 - i] = cur0[i];
    D[m.id] = nx;
    render();
    return;
  }
  if (el.dataset.in === "ctset" || el.dataset.in === "ctvenue") {
    if (!S.admin) return;
    const ss = S.sessions[S.sid];
    if (!ss) return;
    const c = +el.dataset.c === 2 ? 2 : 1;
    if (el.dataset.in === "ctvenue") {
      w(() => S.store.update(sp(S.sid), { [c === 2 ? "venue2" : "venue"]: el.value.trim() }), `${c}구장 이름을 저장함.`);
      return;
    }
    const f = el.dataset.f === "p0" ? "p0" : "ops";
    const arr = [...ss[f] || []];
    while (arr.length < 2) arr.push("");
    arr[c - 1] = el.value;
    if (el.value && arr[2 - c] === el.value) arr[2 - c] = "";
    w(() => S.store.update(sp(S.sid), { [f]: arr.slice(0, 2) }), el.value ? `${c}구장 ${f === "ops" ? "경기 운영자" : "구장 예약자"}: ${pname(el.value)}` : "지정을 비움.");
    return;
  }
  if (el.dataset.in === "themesel") {
    const t2 = THEME_KEYS.includes(el.value) ? el.value : "np";
    S.theme = t2;
    saveUI("theme", t2);
    try {
      localStorage.setItem("wf:themeV", "2");
      localStorage.setItem("wf:themeL", "1");
    } catch {
    }
    applyTheme();
    render();
    return;
  }
  if (el.dataset.in === "schedym") {
    S.schedYm = el.value;
    render();
    return;
  }
  if (el.dataset.in === "nsid") {
    S.nsid = el.value;
    render();
    return;
  }
  if (el.dataset.in === "colfv") {
    const v = el.value;
    S.colTmp = el.checked ? [.../* @__PURE__ */ new Set([...S.colTmp, v])] : S.colTmp.filter((x) => x !== v);
    const ap = document.querySelector("[data-act=colapply]");
    if (ap) ap.disabled = !S.colTmp.length;
    const sp_ = document.querySelector(".cf-all .muted");
    if (sp_) sp_.textContent = sp_.textContent.replace(/^\d+/, S.colTmp.length);
    return;
  }
  if (el.dataset.in === "bootbg") {
    const files = [...el.files || []];
    if (!files.length) return;
    const used = new Set(bootBgs().map((x) => x.id));
    const free = [0, 1, 2, 3, 4].map((i) => "bootbg_" + i).filter((k) => !used.has(k));
    if (used.has("bootbg")) free.pop();
    if (!free.length) {
      toast("배경은 5장까지. 하나를 지우고 올리기.");
      el.value = "";
      return;
    }
    const pick = files.slice(0, free.length);
    if (files.length > pick.length) toast(`빈 자리가 ${free.length}칸이라 ${pick.length}장만 올림.`);
    else toast("사진을 줄이는 중…");
    (async () => {
      let ok = 0;
      for (let i = 0; i < pick.length; i++) {
        try {
          const f = pick[i];
          const url = await new Promise((res, rej) => {
            const fr = new FileReader();
            fr.onload = () => res(fr.result);
            fr.onerror = rej;
            fr.readAsDataURL(f);
          });
          const im = await new Promise((res, rej) => {
            const g = new Image();
            g.onload = () => res(g);
            g.onerror = rej;
            g.src = url;
          });
          const { cv } = composeBootBg(im);
          let q = 0.72, out = cv.toDataURL("image/jpeg", q);
          while (out.length > 32e4 && q > 0.3) {
            q -= 0.08;
            out = cv.toDataURL("image/jpeg", q);
          }
          if (await w(() => S.store.set("meta/" + free[i], { img: out, at: Date.now() }))) ok++;
        } catch (e2) {
          console.error(e2);
        }
      }
      toast(ok ? `배경 사진 ${ok}장을 저장함.` : "사진을 불러오지 못함. 다른 사진으로 하기.");
    })();
    el.value = "";
    return;
  }
  if (el.dataset.in === "kkimg") {
    const files = [...el.files || []];
    el.value = "";
    if (!files.length) return;
    S.ocrBusy = true;
    S.ocrMsg = "글자 인식 준비 중…";
    render();
    (async () => {
      try {
        const L = await ocrKakao(files, (i, p) => {
          const t2 = `${files.length}장 중 ${i + 1}장째 읽는 중… ${Math.round((p || 0) * 100)}%`;
          S.ocrMsg = t2;
          const b0 = document.querySelector(".ocrbox b");
          if (b0) b0.textContent = t2;
        });
        S.ocrBusy = false;
        if (!L.length) {
          toast("이미지에서 이름을 찾지 못함. 참여자 목록이 잘 보이게 캡처하기.");
          render();
          return;
        }
        S.kk = L;
        S.kkFromImg = true;
        render();
      } catch (e2) {
        console.error(e2);
        S.ocrBusy = false;
        toast('글자를 읽지 못함. 인터넷 연결을 확인하거나, "글자로 붙여넣기"를 쓰기.');
        render();
      }
    })();
    return;
  }
  if (el.dataset.in === "npref") {
    const pid = myPid();
    if (!pid) return;
    S.np = { ...S.np || { on: true }, [el.dataset.k]: el.checked };
    S.store.set("notifPrefs/" + pid, { ...S.np, at: Date.now() }).catch((e2) => toast(errMsg(e2)));
    return;
  }
  if (el.dataset.in === "ruleon") {
    if (!S.admin) return;
    S.store.update("pushRules/" + el.dataset.id, { on: el.checked }).catch((e2) => toast(errMsg(e2)));
    return;
  }
  if (el.dataset.in === "pnsid") {
    S.pnSid = el.value;
    S.pnTitle = document.getElementById("pn-title")?.value || "";
    S.pnBody = document.getElementById("pn-body")?.value || "";
    render();
    return;
  }
  if (el.dataset.in === "kkpick") {
    if (S.kk) S.kk[+el.dataset.i].use = el.value;
    return;
  }
  if (el.dataset.in === "mancol") {
    S.manF.cols[+el.dataset.i] = el.value;
    return;
  }
  if (el.dataset.in === "mmpick") {
    S.mmPick = el.value;
    S.mmStage = null;
    S.mmDraft = null;
    render();
    return;
  }
  if (el.dataset.in === "venuesel") {
    const sid = el.dataset.sid;
    if (el.value === "__custom") {
      (S.venueCustom ?? (S.venueCustom = {}))[sid] = true;
      render();
      setTimeout(() => document.querySelector(`[data-in=cell][data-sid="${sid}"][data-f=venue]`)?.focus(), 50);
    } else if (el.value) {
      (S.venueCustom ?? (S.venueCustom = {}))[sid] = false;
      S.store.update(sp(sid), { venue: el.value }).catch((e2) => toast(errMsg(e2)));
    }
    return;
  }
  if (el.dataset.in === "ctxpick") {
    S.sid = el.value;
    S.planSel = el.value;
    S.planM = el.value.slice(0, 7);
    S.nsid = el.value;
    S.step = null;
    S.sel = null;
    S.openMatch = null;
    render();
    return;
  }
  if (el.dataset.in === "latetoggle" && S.admin) {
    el.checked = false;
    cancelApp(S.sid, el.dataset.id, null, true);
    return;
  }
  if (el.dataset.in === "lateuntoggle" && S.admin) {
    if (!confirm(`${pname(el.dataset.id)} 님의 마감 후 취소 표시를 지울까요? (다음 경기 3순위가 해제됨. 참가 명단에는 다시 들어가지 않음)`)) {
      el.checked = true;
      return;
    }
    w(() => S.store.update(sp(S.sid), { [`late.${el.dataset.id}`]: null }), "해제함.");
    return;
  }
  if (el.dataset.in === "substin") {
    S.subst = { ...S.subst || {}, in: el.value };
    return;
  }
  if (el.dataset.in === "substguest") {
    S.subst = { ...S.subst || {}, guest: el.value };
    return;
  }
  if (el.dataset.in === "pfontsel" && S.admin) {
    setPosterFont(el.dataset.k || "team", el.value);
    return;
  }
  if (el.dataset.in === "msel") {
    (S.msel ?? (S.msel = {}))[el.dataset.id] = el.checked;
    render();
    return;
  }
  if (el.dataset.in === "mselall") {
    S.msel = {};
    if (el.checked) document.querySelectorAll("[data-in=msel]").forEach((x) => S.msel[x.dataset.id] = true);
    render();
    return;
  }
  if (el.dataset.in === "outcell" && S.admin) {
    const id = el.dataset.id, f = el.dataset.f, v = el.value.trim();
    if (f === "outAt") w(() => S.store.update("players/" + id, { outAt: v }), "저장함.");
    else {
      const c = S.contacts?.[id] || {};
      if ((c.outReason || "") !== v) w(() => S.store.set("contacts/" + id, { ...c, outReason: v.slice(0, 80) }), "저장함.");
    }
    return;
  }
  if (el.dataset.in === "mcell" && S.admin) {
    const id = el.dataset.id, f = el.dataset.f, v = el.value.trim();
    if (f === "name") {
      if (!v) {
        render();
        return;
      }
      if (v !== S.players[id]?.name) {
        if (findPlayer(v)) {
          toast("같은 이름의 회원이 이미 있음.");
          render();
          return;
        }
        w(() => S.store.update("players/" + id, { name: v.slice(0, 20) }), "저장함.");
      }
      return;
    }
    if (f === "status") {
      const out = GONE.has(v);
      w(() => S.store.update("players/" + id, { status: v, guest: v === "guest", staff: v === "staff", outAt: out ? GONE.has(mstatus(S.players[id])) && S.players[id].outAt || today() : null }), `${S.players[id]?.name || ""} 님을 ${MSTAT[v] || v}(으)로 바꿈.${out ? " 로그인이 막히고 회원 정보는 남음." : ""}`);
      return;
    }
    const c = S.contacts?.[id] || {};
    if ((c[f] || "") !== v) w(() => S.store.set("contacts/" + id, { ...c, [f]: v }), "저장함.");
    return;
  }
  if (el.dataset.in === "cell" && S.admin) {
    const f = el.dataset.f, sid = el.dataset.sid;
    const v = f === "capacity" || f === "no" ? +el.value || 0 : el.value;
    if (S.sessions[sid]?.[f] !== v) w(() => S.store.update(sp(sid), { [f]: v }), "저장함.");
    return;
  }
  if (el.dataset.in === "sidpick") {
    S.sid = el.value;
    S.openMatch = null;
    render();
    return;
  }
  if (el.dataset.in === "sfield" && el.type === "time" && S.admin) w(() => S.store.update(sp(S.sid), { time: el.value }));
});
document.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches?.('div[role="button"][data-act],span[role="button"][data-act]')) {
    e.preventDefault();
    e.target.click();
    return;
  }
  if (e.key === "Enter" && e.target.id === "di-in") {
    e.preventDefault();
    document.querySelector('[data-act="drinkitemadd"]')?.click();
    return;
  }
  if (e.key === "Enter" && e.target.id === "addone") {
    e.preventDefault();
    document.querySelector('[data-act="addone"]').click();
  }
  if (e.key === "Escape") {
    if (S.sheet) {
      S.sheet = null;
      render();
    } else if (S.openMatch) {
      S.openMatch = null;
      render();
    }
  }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.dataset.form === "chat") await sendChat();
});
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  if (el.classList.contains("scrim") && e.target.closest("[data-stop]")) return;
  if (el.disabled) return;
  const act = el.dataset.act, id = el.dataset.id;
  if (isMaster() && ["dutyreq", "parkapply", "parkcancel", "mmrecask"].includes(act)) {
    toast("마스터 계정은 신청 기록을 남기지 않음.");
    return;
  }
  if (LOCK_ACTS.has(act)) {
    const lsid = act === "dbsave" ? id : S.sid;
    if (S.sessions[lsid]?.closed) {
      toast("정산이 끝나 기록이 잠긴 경기. 고치려면 운영비 정산에서 잠금을 풀기.");
      return;
    }
  }
  const s = cur();
  const m = S.openMatch ? M(S.openMatch) : null;
  if (act && act.startsWith("mm") && !["mmtoggle", "mmtake", "mmgrab", "mmsetpair", "mmrelease", "mmmode", "mmrecask", "mmrecok", "mmrecno", "mmreclaim", "mmpick"].includes(act) && S.tab === "mm" && !mmIsCtl()) {
    toast("보기 전용. 진행자만 조작할 수 있음.");
    return;
  }
  switch (act) {
    case "gorank":
      S.tab = "results";
      S.resv = "win";
      S.detail = null;
      render();
      window.scrollTo(0, 0);
      break;
    case "tab":
      S.dIn = null;
      if (S.fs) fsExit();
      S.tab = el.dataset.v;
      if (S.admin && S.tab === "run") {
        const r = runSid();
        if (r) {
          S.sid = r;
          S.step = null;
          watchChat();
        }
      }
      S.openMatch = null;
      S.sheet = null;
      S.sel = null;
      S.sub = null;
      S.detail = null;
      render();
      window.scrollTo(0, 0);
      break;
    case "home":
      S.sid = null;
      S.step = null;
      watchChat();
      render();
      break;
    case "gostage":
      if (!needAdmin() && el.dataset.v !== "trade") break;
      if (el.dataset.v === "captain" && !await freezeApps(s)) break;
      await setStage(el.dataset.v);
      break;
    case "substopen":
      if (!needAdmin()) break;
      S.subst = { mode: "member" };
      S.sheet = { type: "subst" };
      render();
      break;
    case "substout":
      S.subst = { ...S.subst || {}, out: id };
      render();
      break;
    case "substmode":
      S.subst = { ...S.subst || {}, mode: el.dataset.v };
      render();
      break;
    case "substdo":
      if (!needAdmin()) break;
      await substDo();
      break;
    case "rcptsetup":
      if (!needAdmin()) break;
      S.rcptTok = rcptCfg().token || null;
      S.sheet = { type: "rcptsetup" };
      render();
      break;
    case "rcptcopy": {
      const code = el.dataset.f === "m" ? RCPT_MANIFEST : rcptScript(S.rcptTok);
      try {
        await navigator.clipboard.writeText(code);
        toast("코드를 복사함. Apps Script 편집기에 붙여 넣기.");
      } catch {
        prompt("아래 코드를 복사하기", code);
      }
      break;
    }
    case "rcptsave": {
      if (!needAdmin()) break;
      const u = (document.getElementById("rc-url")?.value || "").trim();
      if (!/^https:\/\/script\.google\.com\/.+\/exec(\?.*)?$/.test(u)) {
        toast("웹 앱 주소는 https://script.google.com/…/exec 형식이어야 함.");
        break;
      }
      const cfg = { exec: u, token: S.rcptTok, at: Date.now() };
      try {
        const r = await fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "ping", token: cfg.token }) });
        const j = await r.json();
        if (!j.ok) throw new Error(j.error || "응답 오류");
      } catch (e2) {
        toast("연결을 확인하지 못함: " + e2.message + " (코드·배포 설정을 확인하기)");
        break;
      }
      if (await w(() => S.store.set("meta/receipt", cfg), "드라이브 연결 완료! 이제 영수증은 구글 드라이브에 저장됨.")) {
        S.meta = { ...S.meta || {}, receipt: cfg };
        S.sheet = null;
        render();
      }
      break;
    }
    case "ytopen":
      e.preventDefault();
      ytOpen(el.getAttribute("href"));
      break;
    case "ytsync":
      if (!needAdmin()) break;
      S.ytErr = null;
      await ytSync(true);
      break;
    case "ytset": {
      if (!needAdmin()) break;
      const f = el.dataset.f;
      const cur0 = f === "ch" ? ytCh() : ytKw();
      const v = prompt(f === "ch" ? "유튜브 채널 핸들(@이름) 또는 채널 ID (UC…)" : "재생목록 제목에 들어간 키워드 (대소문자 무관, 비우면 전체)", cur0);
      if (v == null) break;
      const nx = { ...ytCfg(), [f]: v.trim(), at: 0 };
      if (f === "ch" && !nx.ch) break;
      if (await w(() => S.store.set("meta/yt", nx), "저장함. 지금 찾기를 누르기.")) {
        S.meta = { ...S.meta || {}, yt: nx };
        render();
      }
      break;
    }
    case "rcptping":
      try {
        const r = await fetch(rcptCfg().exec, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "ping", token: rcptCfg().token }) });
        const j = await r.json();
        toast(j.ok ? "✅ 드라이브와 잘 연결돼 있음." : "연결 오류: " + j.error);
      } catch (e2) {
        toast("연결 오류: " + e2.message);
      }
      break;
    case "rcptmigrate": {
      if (!needAdmin() || !rcptOn()) break;
      let docs = [];
      try {
        docs = await S.store.query("receipts", []) || [];
      } catch (e2) {
        toast("예전 영수증을 읽지 못함.");
        break;
      }
      S.rcptLeft = docs.length;
      if (!docs.length) {
        render();
        break;
      }
      if (S.rcptLeft != null && el.textContent.includes("확인")) {
        render();
        break;
      }
      if (!confirm(`Firebase에 있는 영수증 ${docs.length}장을 구글 드라이브로 옮기고 Firebase에서는 지울까요?`)) {
        render();
        break;
      }
      let n = 0;
      for (const d of docs) {
        S.rcptBusy = `옮기는 중 ${n}/${docs.length}`;
        render();
        try {
          const sid = d.session, pid = d.pid;
          const L = d.imgs || (d.img ? [d.img] : []);
          if (!sid || !pid || !L.length) continue;
          const ids = [];
          for (let i = 0; i < L.length; i++) ids.push((await rcptUpload(sid, pid, L[i], L.length > 1 ? i + 1 : 0)).id);
          const cur2 = S.sessions[sid]?.drinkBuy?.[pid] || {};
          const all = [...rcptIds(cur2), ...ids];
          await S.store.update(sp(sid), { [`drinkBuy.${pid}.drives`]: all, [`drinkBuy.${pid}.drive`]: null, [`drinkBuy.${pid}.n`]: all.length, [`drinkBuy.${pid}.img`]: true });
          await S.store.del(`receipts/${d.id}`);
          n++;
        } catch (e2) {
          console.warn("rcpt move", e2);
        }
      }
      S.rcptBusy = null;
      S.rcptLeft = docs.length - n;
      toast(`영수증 ${n}장을 드라이브로 옮김.`);
      render();
      break;
    }
    case "addone": {
      const inp = document.getElementById("addone");
      const v = inp.value.trim();
      if (!v) break;
      inp.value = "";
      inp.blur();
      document.activeElement?.blur?.();
      await addApplicants(v.split(/[,，\n]+/).map((x) => x.trim()).filter(Boolean));
      break;
    }
    case "capslot":
      S.sheet = { type: "capslot", k: el.dataset.k };
      render();
      break;
    case "pickcap": {
      const k = S.sheet.k;
      S.sheet = null;
      render();
      await w(() => S.store.update(sp(S.sid), { [`captains.${k}`]: id || null, [`captainTokens.${k}`]: id ? rand() : null }));
      break;
    }
    case "pick": {
      const s0 = cur();
      if (s0?.pending?.p === id) {
        await w(() => S.store.update(sp(S.sid), { pending: null }));
        break;
      }
      await setPending(id);
      break;
    }
    case "unpick": {
      const s0 = cur();
      const k = myTeam(s0);
      const sid0 = S.sid;
      if (s0.pending?.p === id && (S.admin || s0.pending.t === k)) {
        await w(() => S.store.update(sp(sid0), { pending: null }), "선택을 취소함.");
        break;
      }
      const last = (s0.picks || []).slice(-1)[0];
      if (!last || last.p !== id) {
        toast("이미 다음 순번이 진행돼서 취소할 수 없음. 운영진에게 요청하기.");
        break;
      }
      if (!S.admin) {
        toast("확정된 지명 되돌리기는 운영진만 할 수 있음.");
        break;
      }
      if (!confirm(`${pname(id)} 지명을 되돌릴까요? ${team(s0, last.t).name} 차례로 돌아감.`)) break;
      await undoPick();
      break;
    }
    case "undo":
      S.sheet = null;
      if (!needAdmin()) break;
      if (confirm("마지막 지명을 되돌릴까요?")) await undoPick();
      else render();
      break;
    case "noop":
      break;
    case "fson":
      await fsEnter();
      break;
    case "fsoff":
      await fsExit();
      break;
    case "fswh": {
      if (fsWhOn()) {
        S.whistle = false;
        saveUI("whistle", false);
        toast("이 기기 휘슬을 끔.");
        S.schedSig = {};
        scheduleWhistles();
        render();
        break;
      }
      S.whistle = true;
      saveUI("whistle", true);
      const ctx = audio();
      try {
        if (ctx && ctx.state !== "running") await ctx.resume();
      } catch {
      }
      whistle([0.25]);
      S.schedSig = {};
      scheduleWhistles();
      toast(fsWhOn() ? "🔊 이 기기에서 휘슬이 울림." : "소리를 켜지 못함. 무음 모드·볼륨을 확인하고 한 번 더 누르기.");
      render();
      break;
    }
    case "fsflip":
      S.fsFlip = !S.fsFlip;
      saveUI("fsflip", S.fsFlip);
      render();
      break;
    case "pushon": {
      await pushEnable();
      const pid = myPid();
      if (pid && typeof Notification !== "undefined" && Notification.permission === "granted") {
        const all = Object.fromEntries(NOTI_TYPES.map(([k]) => [k, true]));
        S.np = { ...S.np || {}, ...all, on: true };
        S.store.set("notifPrefs/" + pid, { ...S.np, at: Date.now() }).catch(() => {
        });
        render();
      }
      break;
    }
    case "notiblock":
      S.sheet = { type: "notiblock" };
      render();
      break;
    case "notirecheck":
      if (notiBlocked()) {
        toast("아직 차단돼 있음. 허용한 뒤 앱을 완전히 닫았다가 다시 열기.");
        break;
      }
      S.sheet = null;
      await pushEnable();
      break;
    case "inbox":
      S.sheet = { type: "inbox" };
      render();
      markInboxRead();
      break;
    case "ibdel": {
      const pid = myPid();
      if (!pid) break;
      S.inbox = (S.inbox || []).filter((x) => x.id !== id);
      render();
      try {
        await S.store.del(`inbox/${pid}/items/${id}`);
      } catch (e2) {
        toast(errMsg(e2));
      }
      break;
    }
    case "ibclear": {
      const pid = myPid();
      if (!pid || !confirm("받은 알림을 모두 지울까요?")) break;
      const ids = (S.inbox || []).map((x) => x.id);
      S.inbox = [];
      render();
      for (const x of ids) {
        try {
          await S.store.del(`inbox/${pid}/items/${x}`);
        } catch {
        }
      }
      toast("모두 지움.");
      break;
    }
    case "rulenew":
      if (!needAdmin()) break;
      S.ruleId = null;
      S.ruleF = { kind: "event", event: "applyClose", offsetMin: -180, target: "unapplied", title: "⏰ {날짜} 경기 신청 마감 3시간 전", body: "{시간} {구장} · 아직 신청하지 않음." };
      S.sheet = { type: "rule" };
      render();
      break;
    case "ruleedit":
      if (!needAdmin()) break;
      S.ruleId = id;
      S.ruleF = { ...S.rules?.[id] || {} };
      S.sheet = { type: "rule" };
      render();
      break;
    case "rulekind":
      S.ruleF = { ...readRuleForm(), kind: el.dataset.k };
      render();
      break;
    case "rulesave": {
      if (!needAdmin()) break;
      const R2 = readRuleForm();
      if (!R2.title) {
        toast("제목을 입력하기.");
        break;
      }
      if (R2.kind === "trigger") {
        if (await w(() => S.store.update("pushRules/" + S.ruleId, { title: R2.title, body: R2.body || "", updatedAt: Date.now() }), "기본 알림을 고침.")) {
          S.sheet = null;
          S.ruleF = null;
          S.ruleId = null;
          render();
        }
        break;
      }
      if (R2.kind === "date" && !R2.at) {
        toast("보낼 날짜·시간을 고르기.");
        break;
      }
      const doc = { title: R2.title, body: R2.body || "", target: R2.target || "all", kind: R2.kind || "event", on: R2.on !== false, ...R2.kind === "date" ? { at: R2.at, event: null, offsetMin: null } : { event: R2.event, offsetMin: R2.offsetMin, at: null }, updatedAt: Date.now() };
      const ok = S.ruleId ? await w(() => S.store.update("pushRules/" + S.ruleId, R2.kind === "date" && R2.at !== S.rules?.[S.ruleId]?.at ? { ...doc, sentAt: null } : doc), "자동 알림을 고침.") : await w(() => S.store.add("pushRules", { ...doc, createdAt: Date.now() }), "자동 알림을 만듦.");
      if (ok) {
        S.sheet = null;
        S.ruleF = null;
        S.ruleId = null;
        render();
      }
      break;
    }
    case "ruledel": {
      if (!needAdmin()) break;
      const R0 = S.rules?.[id];
      if (!confirm(R0?.sys ? "이 기본 알림을 지울까요? (나중에 되살릴 수 있음)" : "이 자동 알림을 지울까요?")) break;
      await w(() => R0?.sys ? S.store.update("pushRules/" + id, { deleted: true, on: false }) : S.store.del("pushRules/" + id), "지움.");
      break;
    }
    case "sysrestore":
      if (!needAdmin()) break;
      for (const [rid, R0] of Object.entries(S.rules || {})) if (R0.sys && R0.deleted) await w(() => S.store.update("pushRules/" + rid, { deleted: false, on: true }));
      toast("기본 알림을 되살림.");
      break;
    case "rulereset": {
      const def = SYS_RULES[S.ruleId];
      if (!def) break;
      S.ruleF = { ...S.ruleF, title: def.title, body: def.body, ...def.kind === "event" ? { event: def.event, offsetMin: def.offsetMin, target: def.target } : {} };
      render();
      break;
    }
    case "rxg":
      S.rxG = +el.dataset.v;
      render();
      break;
    case "pushoff":
      await pushDisable();
      break;
    case "pngrp": {
      if (!needAdmin()) break;
      const k = el.dataset.k;
      S.pnTitle = document.getElementById("pn-title")?.value || S.pnTitle;
      S.pnBody = document.getElementById("pn-body")?.value || S.pnBody;
      if (k === "none") S.pnSel = [];
      else if (k === "all") S.pnSel = Object.keys(S.players).filter((id2) => !isOut(S.players[id2]));
      else S.pnSel = [...pushGroups(S.sessions[S.pnSid])[k] || []];
      render();
      break;
    }
    case "pntab":
      S.pnTitle = document.getElementById("pn-title")?.value || S.pnTitle;
      S.pnBody = document.getElementById("pn-body")?.value || S.pnBody;
      S.pnTab = el.dataset.k;
      S.pnQ = "";
      render();
      break;
    case "pnchoall":
    case "pnchonone": {
      S.pnTitle = document.getElementById("pn-title")?.value || S.pnTitle;
      S.pnBody = document.getElementById("pn-body")?.value || S.pnBody;
      const ids = Object.keys(S.players).filter((x) => !isOut(S.players[x]) && choOf(pname(x)) === S.pnTab);
      const set2 = new Set(S.pnSel || []);
      ids.forEach((x) => act === "pnchoall" ? set2.add(x) : set2.delete(x));
      S.pnSel = [...set2];
      render();
      break;
    }
    case "pntog": {
      S.pnTitle = document.getElementById("pn-title")?.value || S.pnTitle;
      S.pnBody = document.getElementById("pn-body")?.value || S.pnBody;
      const set2 = new Set(S.pnSel || []);
      set2.has(id) ? set2.delete(id) : set2.add(id);
      S.pnSel = [...set2];
      render();
      break;
    }
    case "pushsend": {
      if (!needAdmin()) break;
      const t2 = document.getElementById("pn-title")?.value.trim(), b0 = document.getElementById("pn-body")?.value.trim();
      const pids = [...new Set(S.pnSel || [])];
      if (!pids.length) {
        toast("받는 사람을 고르기.");
        break;
      }
      if (!t2 || !b0) {
        toast("제목과 내용을 입력하기.");
        break;
      }
      if (!confirm(`${pids.length}명에게 알림을 보낼까요?`)) break;
      await queuePush({ type: "notice", title: t2, body: b0, target: "pids", pids, sid: S.pnSid || null });
      S.pnTitle = "";
      S.pnBody = "";
      S.pnSel = [];
      document.activeElement?.blur?.();
      toast(`${pids.length}명에게 알림을 보냄. 잠시 뒤 도착함.`);
      render();
      break;
    }
    case "stalefix": {
      if (!needAdmin()) break;
      const ps = staleExtraPids(cur());
      if (!ps.length) break;
      if (!confirm(`${ps.map(pname).join(", ")} 님의 주차·공당·물당 신청과 지정을 지울까요?`)) break;
      for (const p0 of ps) await clearExtras(S.sid, p0);
      toast("정리함.");
      render();
      break;
    }
    case "kakaopaste":
      if (!needAdmin()) break;
      S.kk = null;
      S.kkFromImg = false;
      S.ocrBusy = false;
      S.sheet = { type: "kakao" };
      render();
      break;
    case "kakaoparse": {
      const t2 = document.getElementById("kk-text")?.value || "";
      const L = parseKakao(t2);
      if (!L.length) {
        toast("이름을 찾지 못함. 다시 붙여넣기.");
        break;
      }
      S.kk = L;
      S.kkFromImg = false;
      document.activeElement?.blur?.();
      render();
      break;
    }
    case "kakaoback":
      S.kk = null;
      S.kkFromImg = false;
      render();
      break;
    case "kakaorev":
      if (S.kk) {
        S.kk.reverse();
        render();
      }
      break;
    case "kakaoapply": {
      if (!needAdmin() || !S.kk) break;
      if (await applyKakao(S.sid, S.kk)) {
        S.sheet = null;
        S.kk = null;
        render();
      }
      break;
    }
    case "orderreset":
      if (!needAdmin() || !confirm("직접 바꾼 순서를 지우고, 실제로 신청이 들어온 순서(서버 도착 시각)로 되돌릴까요?")) break;
      await w(() => S.store.update(sp(S.sid), { appOrder: null }), "실제 신청 순서로 되돌림.");
      break;
    case "appmove": {
      if (!needAdmin()) break;
      const rows = dispRows(S.sessions[S.sid]);
      const i = rows.findIndex((r) => r.k === el.dataset.k);
      await moveApp(S.sid, el.dataset.k, i + +el.dataset.d);
      break;
    }
    case "appmoveto": {
      if (!needAdmin()) break;
      const rows = dispRows(S.sessions[S.sid]);
      const n = rows.length;
      const v = prompt(`표에서 몇 번째 자리로 옮길까요? (1 ~ ${n}, 자동 신청 줄은 빼고 셈)`);
      const t2 = parseInt(v, 10);
      if (!t2) break;
      await moveApp(S.sid, el.dataset.k, t2 - 1);
      break;
    }
    case "attpub": {
      if (!needAdmin()) break;
      const v = !attPublic();
      S.meta = { ...S.meta || {}, flags: { ...S.meta?.flags || {}, attPublic: v } };
      render();
      if (await w(() => S.store.set("meta/flags", { ...S.meta?.flags || {}, attPublic: v }), v ? "회원에게 출석 현황을 공개함." : "출석 현황을 비공개로 바꿈. 회원은 자기 기록만 봄.")) render();
      break;
    }
    case "betatoggle": {
      if (!needAdmin()) break;
      const on = betaOn();
      if (on && !confirm("정식 서비스를 오픈할까요?\n신청 순번 변경 기능이 잠기고, 순번은 서버 도착 시각으로만 정해짐.")) break;
      if (!on && !confirm("다시 베타테스트 모드로 바꿀까요? 신청 순번을 바꿀 수 있게 됨.")) break;
      await w(() => S.store.set("meta/flags", { ...S.meta?.flags || {}, beta: !on, at: Date.now() }), on ? "정식 서비스로 전환함. 순번 변경이 잠김." : "베타테스트 모드로 바꿈.");
      break;
    }
    case "bootbgdel":
      if (!needAdmin() || !confirm("이 배경 사진을 지울까요?")) break;
      await w(() => S.store.set("meta/" + el.dataset.k, { img: "", at: Date.now() }), "배경 사진을 지움.");
      break;
    case "colf": {
      const k = el.dataset.k;
      const c = mcol(k);
      const all = [...new Set(memberRows().map((r) => String(c[2](r))))];
      S.colTmp = S.colF?.[k] ? [...S.colF[k]] : all;
      S.colQ = "";
      S.sheet = { type: "colf", k };
      render();
      break;
    }
    case "colsort":
      S.colSort = { k: el.dataset.k, d: +el.dataset.d };
      S.sheet = null;
      render();
      break;
    case "colall": {
      const c = mcol(S.sheet.k);
      const all = [...new Set(memberRows().map((r) => String(c[2](r))))];
      const q = (S.colQ || "").trim();
      S.colTmp = q ? [.../* @__PURE__ */ new Set([...S.colTmp, ...all.filter((v) => v.includes(q))])] : all;
      render();
      break;
    }
    case "colnone": {
      const q = (S.colQ || "").trim();
      S.colTmp = q ? S.colTmp.filter((v) => !v.includes(q)) : [];
      render();
      break;
    }
    case "colapply": {
      const k = el.dataset.k;
      const c = mcol(k);
      const all = new Set(memberRows().map((r) => String(c[2](r))));
      S.colF = { ...S.colF || {} };
      S.colF[k] = S.colTmp.length >= all.size ? null : [...S.colTmp];
      S.sheet = null;
      render();
      break;
    }
    case "colclear": {
      S.colF = { ...S.colF || {} };
      S.colF[el.dataset.k] = null;
      if (S.sheet?.type === "colf") S.sheet = null;
      render();
      break;
    }
    case "colreset":
      S.colF = {};
      S.colSort = null;
      render();
      break;
    case "changelog":
      if (!S.admin) break;
      S.sheet = { type: "changelog" };
      render();
      break;
    case "adminpinchange": {
      if (!needAdmin()) break;
      const cur2 = document.getElementById("apc-cur")?.value || "", n1 = document.getElementById("apc-new")?.value || "", n2 = document.getElementById("apc-new2")?.value || "";
      if (!await adminPinOk(cur2)) {
        toast("현재 운영모드 비밀번호가 다름.");
        break;
      }
      if (!/^\d{4,8}$/.test(n1)) {
        toast("새 비밀번호는 숫자 4~8자리로 정하기.");
        break;
      }
      if (n1 !== n2) {
        toast("새 비밀번호 두 번이 서로 다름.");
        break;
      }
      const nh = await sha("wd-admin:" + n1);
      if (await w(() => S.store.set("meta/admin", { h: nh, at: Date.now() }), "운영모드 비밀번호를 바꿈. 다른 운영진에게도 알리기.")) ["apc-cur", "apc-new", "apc-new2"].forEach((i) => {
        const x = document.getElementById(i);
        if (x) x.value = "";
      });
      break;
    }
    case "mesave": {
      if (!myPid()) break;
      const eP = document.getElementById("me-phone"), eB = document.getElementById("me-birth");
      const ph = fmtTel(eP?.value), b = (eB?.value || "").trim().replace(/[^0-9]/g, "");
      if ((document.getElementById("me-phone")?.value || "").trim() && !/^01\d-\d{3,4}-\d{4}$/.test(ph)) {
        toast("연락처는 010-0000-0000 형식으로 적기.");
        break;
      }
      if (b && !/^(\d{6}|\d{8})$/.test(b)) {
        toast("생년월일은 숫자 6자리(예: 900101)로 적기.");
        break;
      }
      const patch = { ...eP ? { phone: ph } : {}, ...eB ? { birth: b } : {} };
      if (await w(() => saveMyContact(patch), eP && !eB ? "연락처를 저장함." : !eP && eB ? "생년월일을 저장함." : "저장함.")) {
        if (S.sheet?.type === "myfield") S.sheet = null;
        render();
      }
      break;
    }
    case "carsave": {
      const v = (document.getElementById("me-car")?.value || "").replace(/\s+/g, "").slice(0, 12);
      save("car", v);
      if (myPid()) {
        try {
          await saveMyContact({ car: v });
        } catch {
        }
      }
      toast(v ? "차량번호를 저장함." : "차량번호를 지움.");
      if (S.sheet?.type === "myfield") S.sheet = null;
      render();
      break;
    }
    case "appreload":
      toast("최신 버전을 불러오는 중…");
      setTimeout(() => location.reload(), 300);
      break;
    case "dutyreq": {
      const me = myPid();
      if (!me) {
        toast("로그인 후 신청할 수 있음.");
        break;
      }
      const ss = S.sessions[id];
      const k = el.dataset.k;
      const on = !!ss?.dutyReq?.[k]?.[me];
      await w(() => S.store.update(sp(id), { [`dutyReq.${k}.${me}`]: on ? null : Date.now() }), on ? `${k === "ball" ? "공당" : "물당"} 신청을 취소함.` : `${k === "ball" ? "공당" : "물당"}을 신청함. 운영진이 확정함.`);
      break;
    }
    case "dutyfill": {
      if (!needAdmin()) break;
      const ss = S.sessions[id];
      const k = el.dataset.kind;
      const ps = participants(ss);
      const vol = ps.filter((p) => ss.dutyReq?.[k]?.[p]);
      await w(() => S.store.update(sp(id), { [`duty.${k}`]: vol }), "신청자로 지정함.");
      break;
    }
    case "nteams": {
      if (!needAdmin()) break;
      const s0 = cur();
      const v = [2, 3, 4].includes(+el.dataset.v) ? +el.dataset.v : 3;
      if ((s0.draftStatus || "ready") !== "ready") {
        toast("드래프트가 시작된 뒤에는 팀 수를 바꿀 수 없음. 이전 단계로 되돌린 뒤 바꾸기.");
        break;
      }
      if (sessMatches(s0.date).length) {
        toast("경기 대진이 이미 있음. 경기진행에서 대진을 먼저 삭제하기.");
        break;
      }
      const up = { nTeams: v, order: [...KEYS.slice(0, v)] };
      if (v !== 4) {
        up.ops = (s0.ops || []).filter(Boolean);
        up.p0 = (s0.p0 || []).filter(Boolean);
      }
      KEYS.slice(v).forEach((k) => {
        up["captains." + k] = null;
        up["captainTokens." + k] = null;
      });
      S.mmDraft = null;
      S.mmPairs = null;
      await w(() => S.store.update(sp(s0.date), up), `${v}팀${v === 2 ? " 맞대결" : " 풀리그"}로 바꿈.`);
      break;
    }
    case "mmrecask":
      await mmAskRec(S.mmSid);
      break;
    case "mmrecok":
      await mmAnswerRec(id || S.mmSid, true, +el.dataset.c || 0);
      break;
    case "mmrecno":
      await mmAnswerRec(id || S.mmSid, false, +el.dataset.c || 0);
      break;
    case "mmcourt":
      S.mmCourt = +el.dataset.v === 2 ? 2 : 1;
      S.mmSel = null;
      render();
      break;
    case "mmreclaim": {
      const s2 = S.sessions[S.mmSid];
      if (!mmIsOps(s2) || !confirm("경기 운영자로서 기록 권한을 다시 가져올까요?")) break;
      const c = mmC(s2);
      await w(() => S.store.update(sp(S.mmSid), { [CK("mmAuth", c)]: myPid(), [CK("mmReq", c)]: null, [CK("mmCtl", c)]: null }), "기록 권한을 다시 가져옴.");
      if (S.mmRel) S.mmRel[S.mmSid + mmC(s2)] = null;
      break;
    }
    case "mmgrab":
      await mmGrab(S.mmSid);
      break;
    case "mmtake": {
      const s2 = S.sessions[S.mmSid];
      const c = mmCtl(s2);
      if (!c.free && !c.stale && !c.mine) break;
      if (!c.free && !confirm(`${c.name} 님 대신 경기 진행을 맡을까요?`)) break;
      if (await mmTake(S.mmSid, !c.free)) toast("이제 내가 경기를 진행함.");
      else toast("다른 사람이 먼저 진행을 맡음.");
      break;
    }
    case "mmrelease": {
      const s2 = S.sessions[S.mmSid];
      if (s2 && liveAny() && !confirm("경기가 진행 중. 진행을 넘기면 휘슬은 새 진행자 폰에서 울림. 넘길까요?")) break;
      await mmRelease(S.mmSid);
      {
        const s1 = S.sessions[S.mmSid];
        (S.mmRel ?? (S.mmRel = {}))[S.mmSid + mmC(s1)] = s1[CK("mmAuth", mmC(s1))] || "ops";
      }
      break;
    }
    case "vtstart":
      if (!needAdmin()) break;
      vtStart(el.dataset.k);
      break;
    case "vtend":
      vtEnd();
      break;
    case "clrpractice":
      if (!needAdmin()) break;
      await clearPractice();
      break;
    case "mmtoggle":
      audio();
      S.tab = S.tab === "mm" ? "mhome" : "mm";
      keepAwake(S.tab === "mm");
      S.sub = null;
      render();
      window.scrollTo(0, 0);
      break;
    case "mmpp":
      if (!mmIsCtl() && !S.admin) break;
      S.sheet = { type: "mmpair", mid: id };
      render();
      break;
    case "mmsetpair":
      if (!mmIsCtl() && !S.admin) break;
      if (S.sheet?.type === "mmpair") S.sheet = null;
      await mmSetPair(id, el.dataset.v);
      render();
      break;
    case "mmpk": {
      const d = S.mmDraft;
      const key = el.dataset.w === "1" ? "p1" : "p2";
      const arr = d[key];
      const k = el.dataset.k;
      if (arr.includes(k)) d[key] = arr.filter((x) => x !== k);
      else if (arr.length < 2) arr.push(k);
      else d[key] = [arr[1], k];
      if (key === "p1") d.p2 = [];
      render();
      break;
    }
    case "mmgn": {
      const d = S.mmDraft;
      if (!d) break;
      if (nT(S.sessions[S.mmSid]) === 4) d.r = Math.max(1, Math.min(3, (d.r || 1) + +el.dataset.d));
      else {
        const t3 = nT(S.sessions[S.mmSid]) === 3;
        d.n = Math.max(t3 ? 3 : 1, Math.min(15, (d.n || (t3 ? 9 : 6)) + +el.dataset.d));
      }
      render();
      break;
    }
    case "mmsw": {
      const n = +el.dataset.n;
      const d = S.mmDraft;
      d.swap[n] = !d.swap[n];
      render();
      break;
    }
    case "mmpairsave":
      await mmSavePairs();
      break;
    case "mmcntsave":
      await mmCountSave3();
      break;
    case "mmsetadj": {
      const f = S.mmSet;
      if (!f) break;
      const k = el.dataset.k;
      f[k] = Math.max(+el.dataset.min, Math.min(+el.dataset.max, Math.round((f[k] + +el.dataset.d) * 10) / 10));
      render();
      break;
    }
    case "mmsetdef": {
      const s2 = S.sessions[S.mmSid];
      const ms = sessMatches(s2.date);
      const played = ms.filter((m2) => m2.status !== "pending").length;
      S.mmSet = { n: nT(s2) === 4 ? 1 : Math.max(played, nT(s2) === 3 ? 9 : 6), h1: DEF_TIMING.h1 / 60, h2: DEF_TIMING.h2 / 60, gk: DEF_TIMING.gk };
      render();
      break;
    }
    case "mmsetsave":
      await mmSetupSave();
      break;
    case "admsetup":
      if (!needAdmin()) break;
      S.mmSet = null;
      S.mmSid = S.sid;
      S.sheet = { type: "mmsetup", sid: S.sid };
      render();
      break;
    case "mmsetup":
      S.mmDraft = null;
      S.mmT = null;
      S.mmSet = null;
      S.mmStage = el.dataset.v || "setup";
      render();
      window.scrollTo(0, 0);
      break;
    case "mmstage":
      S.mmStage = el.dataset.v;
      if (el.dataset.v === "pair") S.mmDraft = null;
      if (el.dataset.v === "time") S.mmT = null;
      render();
      break;
    case "mmtadj": {
      const f = S.mmT;
      const k = el.dataset.k;
      const v = Math.round((+f[k] + +el.dataset.d) * 10) / 10;
      f[k] = Math.max(k === "gk" ? 0 : 0.5, Math.min(k === "gk" ? 120 : 30, v));
      render();
      break;
    }
    case "mmtimesave": {
      const f = S.mmT;
      const s2 = S.sessions[S.mmSid];
      if (await w(() => S.store.update(sp(s2.date), { timingV: 2, timing: { ...timing(s2), h1: Math.round(f.h1 * 60), gk: +f.gk, h2: Math.round(f.h2 * 60) }, "mm.timed": true }), "경기 시간을 저장함.")) {
        S.mmStage = null;
        S.mmT = null;
        render();
      }
      break;
    }
    case "mmstart": {
      const m2 = M(id);
      if (!m2) break;
      if (sessMatches(m2.session).some((x) => x.status === "live" && x.id !== id && mcourt(x) === mcourt(m2))) {
        toast("진행 중인 다른 경기를 먼저 끝내기.");
        break;
      }
      mmCountdown(m2);
      break;
    }
    case "mmpause": {
      const m2 = M(id);
      await w(() => S.store.update(mp(id), { timer: { running: false, acc: elapsed(m2), startedAt: 0 } }));
      break;
    }
    case "mmresume": {
      const m2 = M(id);
      audio();
      await w(() => S.store.update(mp(id), { timer: { running: true, acc: m2.timer?.acc || 0, startedAt: nowS() } }));
      break;
    }
    case "mmend": {
      const m2 = M(id);
      if (clockInfo(m2).phase !== "full" && !confirm("아직 시간이 남음. 경기를 종료할까요?")) break;
      const e2 = elapsed(m2);
      await w(() => S.store.update(mp(id), { status: "done", timer: { running: false, acc: e2, startedAt: 0 }, endedAt: nowS() }), `${m2.n}경기를 종료함.`);
      break;
    }
    case "mmpg": {
      const m2 = M(id);
      if (!m2) break;
      const k = el.dataset.k, p = el.dataset.p;
      const og = (S.mmOg || {})[m2.id] === k;
      if (og) {
        (S.mmOg ?? (S.mmOg = {}))[m2.id] = null;
        await addGoal(m2, k === m2.home ? m2.away : m2.home, p, null, true);
      } else {
        await addGoal(m2, k, p, null, false);
      }
      try {
        navigator.vibrate?.(60);
      } catch {
      }
      render();
      break;
    }
    case "mmast": {
      const A = S.mmAst;
      S.mmAst = null;
      if (A && el.dataset.p && S.events[A.eid]) await w(() => S.store.update("events/" + A.eid, { assist: el.dataset.p }), `도움 ${pname(el.dataset.p)}`);
      render();
      break;
    }
    case "gedit":
      if (!needAdmin()) break;
      S.gDraft = {};
      S.sheet = { type: "gedit", pid: id };
      render();
      break;
    case "gesave": {
      if (!needAdmin()) break;
      const p = S.players[id];
      if (!p) break;
      const name = (document.getElementById("ge-name")?.value || "").replace(/\(\s*게(스트)?\s*\)/g, "").trim().slice(0, 20);
      if (!name) {
        toast("이름을 넣기.");
        break;
      }
      const dup = Object.entries(S.players).find(([x, q]) => x !== id && normName(q.name) === normName(name) && !isGone(q));
      if (dup && !confirm(`이미 “${dup[1].name}” 회원이 있음. 같은 사람이면 아래 “회원과 합치기”를 쓰는 게 좋음.
그래도 이 이름으로 바꿀까요?`)) break;
      const phone = (document.getElementById("ge-phone")?.value || "").trim(), memo = (document.getElementById("ge-memo")?.value || "").trim();
      const toMem = !!document.getElementById("ge-member")?.checked;
      const ok = await w(async () => {
        await S.store.update("players/" + id, { name, ...toMem ? { guest: false, status: "active" } : {} });
        const c = S.contacts?.[id] || {};
        if (phone !== (c.phone || "") || memo !== (c.memo || "")) await S.store.set("contacts/" + id, { ...c, phone, memo });
      }, toMem ? `${name} 님을 정회원으로 바꿈.` : "게스트 정보를 저장함.");
      if (ok) {
        S.sheet = null;
        S.gDraft = null;
        render();
      }
      break;
    }
    case "gemerge": {
      if (!needAdmin()) break;
      const nm = (document.getElementById("ge-to")?.value || "").trim();
      const to = nm && findPlayer(nm);
      if (!to || to === id || mstatus(S.players[to]) === "guest") {
        toast("합칠 회원 이름을 목록에서 고르기.");
        break;
      }
      if (!confirm(`게스트 “${pname(id)}”를 회원 “${S.players[to].name}”(으)로 합칠까요?
신청·팀·경기 기록·골이 모두 회원 쪽으로 옮겨지고 게스트는 지워짐. 되돌릴 수 없음.`)) break;
      if (await w(() => applyMerge({ [id]: to }), `${S.players[to].name} 회원으로 합침.`)) {
        S.sheet = null;
        render();
      }
      break;
    }
    case "mmgpop": {
      if (!mmIsCtl() && !S.admin) break;
      S.sheet = { type: "mmgoal", mid: id, k: el.dataset.k };
      render();
      break;
    }
    case "mmgsel": {
      if (!mmIsCtl() && !S.admin) break;
      const m2 = M(id);
      if (!m2) break;
      const k = el.dataset.k, p = el.dataset.p || null, og = !!el.dataset.og;
      S.sheet = null;
      render();
      await addGoal(m2, k, p, null, og);
      try {
        navigator.vibrate?.(60);
      } catch {
      }
      toast(`⚽ ${p ? pname(p) : "선수 미지정"}${og ? " (자책골)" : ""} → ${team(S.sessions[m2.session], k).name} 득점`);
      render();
      break;
    }
    case "mmog": {
      const k = el.dataset.k;
      S.mmOg ?? (S.mmOg = {});
      S.mmOg[id] = S.mmOg[id] === k ? null : k;
      render();
      break;
    }
    case "mmdelg": {
      const eid = el.dataset.e;
      const e2 = S.events[eid];
      if (!e2) break;
      if (!confirm(`${e2.scorer ? pname(e2.scorer) : "선수 미지정"}${e2.og ? "(자책)" : ""} 골을 취소할까요?`)) break;
      await w(() => S.store.del("events/" + eid), "골을 취소함.");
      break;
    }
    case "mmteam": {
      const m2 = M(id);
      if (!m2 || m2.status !== "pending") break;
      const k = el.dataset.k;
      const pos = el.dataset.side;
      let nh = m2.home, na = m2.away;
      if (pos === "h") {
        if (k === m2.home) break;
        if (k === m2.away) {
          nh = m2.away;
          na = m2.home;
        } else nh = k;
      } else {
        if (k === m2.away) break;
        if (k === m2.home) {
          nh = m2.away;
          na = m2.home;
        } else na = k;
      }
      await mmSetTeams(m2, nh, na);
      break;
    }
    case "mmreset": {
      const s2 = S.sessions[S.mmSid];
      if (!s2 || !mmCtl(s2).mine) break;
      const ms = sessMatches(s2.date);
      const ids = new Set(ms.map((x) => x.id));
      const evs = Object.keys(S.events).filter((k) => ids.has(S.events[k].match));
      const played = ms.filter((x) => x.status !== "pending").length;
      if (!confirm(`경기 세팅을 처음으로 되돌릴까요?
대진과 경기 시간 설정이 지워지고 처음부터 다시 정함.${played || evs.length ? `

⚠️ 진행한 경기 ${played}개와 기록된 골 ${evs.length}개도 모두 지워짐.` : ""}`)) break;
      if ((played || evs.length) && !confirm("정말 지울까요? 지운 기록은 되돌릴 수 없음.")) break;
      const ok = await w(async () => {
        for (const k of evs) await S.store.del("events/" + k);
        for (const x of ms) await S.store.del(mp(x.id));
        await S.store.update(sp(s2.date), { mm: null });
      }, "경기 세팅을 초기화함. 대진부터 다시 정하기.");
      if (ok) {
        S.mmStage = null;
        S.mmDraft = null;
        S.mmPairs = null;
        S.mmT = null;
        S.mmSel = null;
        S.mmOg = {};
        render();
        window.scrollTo(0, 0);
      }
      break;
    }
    case "mmsidesw": {
      const m2 = M(id);
      if (!m2 || m2.status !== "pending") break;
      await w(() => S.store.update(mp(id), { home: m2.away, away: m2.home }), "진영을 바꿈.");
      break;
    }
    case "mmsel":
      S.mmSel = id || null;
      render();
      break;
    case "mmungoal": {
      const s2 = S.sessions[S.mmSid];
      const m2 = el.dataset.id && M(el.dataset.id) || sessMatches(s2.date).find((x) => x.status === "live");
      if (!m2) break;
      const k = el.dataset.k;
      const evs = Object.entries(S.events).filter(([, e2]) => e2.match === m2.id && e2.team === k).sort((a, b) => b[1].at - a[1].at);
      if (!evs.length) break;
      if (!confirm(`${team(s2, k).name}의 마지막 골을 취소할까요?`)) break;
      await w(() => S.store.del("events/" + evs[0][0]), "골을 취소함.");
      break;
    }
    case "mmgoal": {
      const s2 = S.sessions[S.mmSid];
      const m2 = el.dataset.id && M(el.dataset.id) || sessMatches(s2.date).find((x) => x.status === "live");
      if (!m2) break;
      await addGoal(m2, el.dataset.k, null, null, false);
      try {
        navigator.vibrate?.(60);
      } catch {
      }
      break;
    }
    case "mselclear":
      S.msel = {};
      render();
      break;
    case "mbulkdel": {
      if (!needAdmin()) break;
      const ids = Object.keys(S.msel || {}).filter((k) => S.msel[k]);
      if (!ids.length) break;
      if (!confirm(`선택한 ${ids.length}명을 회원 명단에서 삭제할까요?
${ids.slice(0, 8).map(pname).join(", ")}${ids.length > 8 ? " …" : ""}
지난 경기 기록의 이름은 "?"로 보일 수 있음. 되돌릴 수 없음.`)) break;
      if (await w(async () => {
        for (const id2 of ids) {
          await S.store.del("players/" + id2);
          try {
            await S.store.del("contacts/" + id2);
          } catch {
          }
          try {
            await S.store.del("auth/" + id2);
          } catch {
          }
        }
      }, `${ids.length}명을 삭제함.`)) {
        S.msel = {};
        render();
      }
      break;
    }
    case "ctxgo":
      if (!id) break;
      S.sid = id;
      S.planSel = id;
      S.planM = id.slice(0, 7);
      S.step = null;
      S.sel = null;
      S.openMatch = null;
      render();
      break;
    case "stlrole": {
      if (!needAdmin()) break;
      const ss = S.sessions[S.sid];
      const pid = id, k = el.dataset.k;
      if (k === "res") {
        const cur1 = ss.p0 || [];
        const on = cur1.includes(pid);
        await w(() => S.store.update(sp(S.sid), { p0: on ? cur1.filter((x) => x !== pid) : [...cur1, pid] }), on ? `${pname(pid)} 님을 예약자에서 뺌.` : `${pname(pid)} 님을 예약자로 저장함.`);
        break;
      }
      if (k === "ball" || k === "drink") break;
      if (k === "staff" && (ss.ops || []).includes(pid)) break;
      const r = stlRoles(ss, pid);
      const o = { ...stlGet(S.sid).ov[pid] || {} };
      o[k] = !r[k];
      if (k === "absent" && o.absent) o.late = false;
      if (k === "late" && o.late) o.absent = false;
      await w(() => S.store.update(sp(S.sid), { [`settle.ov.${pid}`]: o }));
      break;
    }
    case "stlpay": {
      if (!needAdmin()) break;
      const s1 = S.sessions[S.sid];
      const x = stlPayList(s1).find((y) => y.pid === id);
      if (!x) break;
      if (x.done) {
        if (!confirm(`${pname(id)} 님 구장비 송금 기록을 취소할까요?`)) break;
        await w(() => S.store.update(sp(S.sid), { [`settle.payout.${id}`]: { done: false, amt: x.amt, at: null, by: null, paidAt: null } }), "송금 기록을 취소함.");
        break;
      }
      if (!x.amt && !confirm("송금액이 0원. 그래도 완료로 체크할까요?")) break;
      await w(() => S.store.update(sp(S.sid), { [`settle.payout.${id}`]: { done: true, amt: x.amt, at: Date.now(), by: S.me || "운영진", paidAt: x.paidAt || null } }), `${pname(id)} 님 구장비${x.rw ? " + 사례금" : ""} ${wn(x.amt + x.rw)}원 송금 완료로 기록함.`);
      break;
    }
    case "stlrm": {
      if (!needAdmin()) break;
      const st = stlGet(S.sid);
      await stlPut(S.sid, { add: st.add.filter((p) => p !== id), rm: [.../* @__PURE__ */ new Set([...st.rm, id])] });
      break;
    }
    case "stladd": {
      if (!needAdmin()) break;
      const v = document.getElementById("stl-add")?.value || "";
      const pid = findPlayer(v);
      if (!pid) {
        toast("회원 목록에서 이름을 찾지 못함.");
        break;
      }
      const st = stlGet(S.sid);
      await stlPut(S.sid, { rm: st.rm.filter((p) => p !== pid), add: [.../* @__PURE__ */ new Set([...st.add, pid])] });
      break;
    }
    case "stlcopy": {
      const ss = S.sessions[S.sid];
      const t2 = stlKakao(ss, stlCalc(ss));
      try {
        await navigator.clipboard.writeText(t2);
        toast("정산 안내문을 복사함.");
      } catch {
        prompt("아래 내용을 복사하기", t2);
      }
      break;
    }
    case "stlimg": {
      const ss = S.sessions[S.sid];
      toast("이미지를 만드는 중…");
      try {
        const c = await drawSettle(ss);
        const b = await new Promise((r) => c.toBlob(r, "image/png"));
        await shareBlob(b, `WDFS_운영비정산_${ss.date}.png`, el.dataset.v === "dl");
      } catch (e2) {
        console.error(e2);
        toast("이미지를 만들지 못함.");
      }
      break;
    }
    case "stldb0": {
      if (!needAdmin()) break;
      const ss = S.sessions[S.sid];
      if (ss.closed) {
        toast("정산이 끝나 기록이 잠긴 경기.");
        break;
      }
      const old = ss.drinkBuy?.[id] || {};
      await w(() => S.store.update(sp(S.sid), { [`drinkBuy.${id}`]: { ...old, amt: 0, at: Date.now(), by: myPid() || "admin" } }), `${pname(id)} 님 물 구입비를 0원(산 것 없음)으로 기록함.`);
      break;
    }
    case "stltbl":
      S.sheet = { type: "stltbl", sid: S.sid };
      render();
      break;
    case "stlstep": {
      const v = Math.max(0, Math.min(1, +el.dataset.v || 0));
      S.stlStep = { ...S.stlStep || {}, [S.sid]: v };
      S.stlConfirm = null;
      render();
      window.scrollTo(0, 0);
      break;
    }
    case "stlrecv": {
      if (!needAdmin()) break;
      const ss = S.sessions[S.sid];
      const on = !!ss?.settle?.recv?.[id];
      await w(() => S.store.update(sp(S.sid), { [`settle.recv.${id}`]: on ? null : { at: Date.now(), by: S.me || "운영진" } }));
      break;
    }
    case "stlclose": {
      if (!needAdmin()) break;
      const ss = S.sessions[S.sid];
      if (ss.closed) break;
      if (!el.dataset.v) {
        S.stlConfirm = S.sid;
        render();
        break;
      }
      if (el.dataset.v === "0") {
        S.stlConfirm = null;
        render();
        break;
      }
      const C = stlCalc(ss);
      const snap = { v: 3, rwd: C.Rtot, at: Date.now(), by: S.me || "운영진", fee: C.F, reward: C.Rper, drink: C.D, penalty: C.penTot, collected: C.collected, diff: C.diff, rows: C.rows.map((x) => ({ pid: x.pid, owe: x.owe, get: x.get, pen: x.pen, buy: x.buy || 0 })) };
      if (await w(() => S.store.update(sp(S.sid), { closed: { at: snap.at, by: snap.by }, "settle.result": snap }), "정산을 완료함. 이제 공지하고 입금을 확인함.")) {
        S.stlConfirm = null;
        S.stlStep = { ...S.stlStep || {}, [S.sid]: 1 };
        render();
        window.scrollTo(0, 0);
      }
      break;
    }
    case "stlunlock": {
      if (!needAdmin()) break;
      if (S.stlConfirm !== "un" + S.sid) {
        S.stlConfirm = "un" + S.sid;
        toast("한 번 더 누르면 잠금이 풀림.");
        setTimeout(() => {
          if (S.stlConfirm === "un" + S.sid) S.stlConfirm = null;
        }, 4e3);
        break;
      }
      S.stlConfirm = null;
      await w(() => S.store.update(sp(S.sid), { closed: null }), "잠금을 풂. 다시 고칠 수 있음.");
      break;
    }
    case "feemonth":
      S.feeMonth = el.dataset.v;
      render();
      break;
    case "lgkind":
      S.lgKind = el.dataset.v;
      {
        const ss = S.sessions[S.sid];
        const bk = document.getElementById("stl-bank");
        if (ss && bk) bk.innerHTML = stlLedger(ss, stlCalc(ss));
        else render();
      }
      break;
    case "lgadd": {
      if (!needAdmin()) break;
      const memo = (document.getElementById("lg-memo")?.value || "").trim().slice(0, 40);
      const amt = parseInt((document.getElementById("lg-amt")?.value || "").replace(/[^\d]/g, ""), 10) || 0;
      if (!amt) {
        toast("금액을 넣기.");
        break;
      }
      const k = S.lgKind || "out";
      const ss = S.sessions[id];
      const ex = [...Array.isArray(ss?.settle?.extra) ? ss.settle.extra : [], { id: "x" + Date.now(), k, memo: memo || (k === "in" ? "기타 매입" : "기타 지출"), amt, at: Date.now(), by: S.me || "운영진" }];
      await w(() => S.store.update(sp(id), { "settle.extra": ex }), k === "in" ? "매입을 넣음." : "지출을 넣음.");
      break;
    }
    case "lgdel": {
      if (!needAdmin() || !confirm("이 내역을 지울까요?")) break;
      const ss = S.sessions[S.sid];
      const ex = (ss?.settle?.extra || []).filter((x) => x.id !== id);
      await w(() => S.store.update(sp(S.sid), { "settle.extra": ex }), "지움.");
      break;
    }
    case "gofee":
      S.tab = "notice";
      S.noticeTab = "fee";
      render();
      window.scrollTo(0, 0);
      break;
    case "gosettle":
      S.tab = "run";
      S.sid = id;
      S.step = "settle";
      render();
      window.scrollTo(0, 0);
      break;
    case "stlpen": {
      if (!needAdmin()) break;
      S.meta = S.meta || {};
      S.meta.settle = { ...stlCfg(), penUse: el.dataset.v === "1" };
      await w(() => S.store.set("meta/settle", S.meta.settle), "정산 규칙을 저장함.");
      break;
    }
    case "dbopen":
      S.dbDraft = null;
      S.sheet = { type: "drinkbuy", sid: id };
      render();
      break;
    case "dbimgdel": {
      const D = S.dbDraft || {};
      D.amt = document.getElementById("db-amt")?.value;
      D.memo = document.getElementById("db-memo")?.value;
      D.imgs = (D.imgs || []).filter((_, i) => i !== +el.dataset.i);
      S.dbDraft = D;
      document.activeElement?.blur?.();
      render();
      break;
    }
    case "db0": {
      const i0 = document.getElementById("db-amt");
      if (i0) {
        i0.value = "0";
        S.dbDraft = { ...S.dbDraft || {}, amt: "0" };
      }
      const m0 = document.getElementById("db-memo");
      if (m0 && !m0.value.trim()) m0.value = "가지고 있던 물을 가져옴";
      toast("0원으로 넣음. 아래 “등록하기”를 누르기.");
      break;
    }
    case "dbsave": {
      const me = myPid();
      if (!me) {
        toast("로그인 후 등록할 수 있음.");
        break;
      }
      const rawA = String(document.getElementById("db-amt")?.value || "").replace(/[^\d]/g, "");
      if (rawA === "") {
        toast("구입 금액을 넣기. 산 게 없으면 0을 넣거나 “산 게 없음”를 누름.");
        break;
      }
      const amt = Math.max(0, parseInt(rawA, 10) || 0);
      const memo = (document.getElementById("db-memo")?.value || "").trim().slice(0, 200);
      const ss = S.sessions[id];
      const old = ss?.drinkBuy?.[me] || {};
      const imgs = S.dbDraft?.imgs || [];
      const keep = S.dbDraft?.keep !== false || !imgs.length;
      const ok = await w(async () => {
        let drives = keep ? rcptIds(old) : [];
        let n = keep ? rcptCount(old) : 0;
        if (imgs.length) {
          if (rcptOn()) {
            for (let i = 0; i < imgs.length; i++) {
              toast(`영수증을 드라이브에 올리는 중… ${i + 1}/${imgs.length}`);
              drives.push((await rcptUpload(id, me, imgs[i], drives.length + 1)).id);
            }
            n = drives.length;
          } else {
            const prev = keep ? await S.store.get(`receipts/${id}_${me}`).catch(() => null) : null;
            const all = [...prev?.imgs || (prev?.img ? [prev.img] : []), ...imgs].slice(-3);
            await S.store.set(`receipts/${id}_${me}`, { session: id, pid: me, imgs: all, img: all[0], at: Date.now() });
            n = all.length;
          }
        }
        await S.store.update(sp(id), { [`drinkBuy.${me}`]: { amt, memo: memo || null, at: Date.now(), by: me, img: n > 0, n, drives: drives.length ? drives : null, drive: null } });
      }, amt ? "구입 금액을 등록함. 정산 때 낼 금액에서 뺌." : "0원(산 것 없음)으로 등록함.");
      if (ok) {
        S.dbDraft = null;
        S.sheet = null;
        render();
      }
      break;
    }
    case "rcptview": {
      const pid = el.dataset.p;
      const v = S.sessions[id]?.drinkBuy?.[pid] || {};
      const ids = rcptIds(v);
      if (ids.length) {
        S.sheet = { type: "rcpt", sid: id, pid, imgs: ids.map(rcptThumb), drives: ids };
        render();
        break;
      }
      S.sheet = { type: "rcpt", sid: id, pid, imgs: null };
      render();
      try {
        const d = await S.store.get(`receipts/${id}_${pid}`);
        if (S.sheet?.type === "rcpt") {
          S.sheet.imgs = d?.imgs || (d?.img ? [d.img] : []);
          render();
        }
      } catch {
        toast("영수증을 불러오지 못함.");
      }
      break;
    }
    case "flowgo":
      S.dIn = null;
      S.tab = "run";
      S.step = el.dataset.v;
      S.sel = null;
      render();
      window.scrollTo(0, 0);
      break;
    case "vwtog":
      S.vwOpen = !S.vwOpen;
      setTimeout(render, 0);
      break;
    case "flowsheet":
      S.sheet = { type: "flow" };
      render();
      break;
    case "atttog":
      S.attOpen = !S.attOpen;
      break;
    case "teamnoti": {
      if (!needAdmin()) break;
      const ss = S.sessions[S.sid];
      const pids = ss.applicants || [];
      if (!pids.length) break;
      if (ss.teamNoticeAt && !confirm("이미 팀 발표 알림을 보냄. 다시 보낼까요?")) break;
      const body = `${fmtDate(ss.date)} ${ss.time || ""} 경기 팀이 나옴. ${teamData(ss).map((T) => T.name).join(" · ")} — 앱에서 우리 팀을 확인하기.`;
      await queuePush({ type: "notice", title: "팀 발표", body, target: "pids", pids, sid: ss.date });
      await w(() => S.store.update(sp(S.sid), { teamNoticeAt: Date.now() }), `${pids.length}명에게 팀 발표 알림을 보냄.`);
      break;
    }
    case "goposter":
      S.sid = id;
      S.tab = "notice";
      S.noticeTab = "team";
      render();
      window.scrollTo(0, 0);
      break;
    case "gocap":
      S.sheet = null;
      S.sid = id;
      S.tab = "draft";
      render();
      window.scrollTo(0, 0);
      break;
    case "mview":
      S.mview = el.dataset.k;
      render();
      break;
    case "planday":
      S.planSel = id;
      if (S.sessions[id]) S.sid = id;
      render();
      break;
    case "planm": {
      const [yy, mm] = S.planM.split("-").map(Number);
      const d = new Date(yy, mm - 1 + +el.dataset.d, 1);
      S.planM = `${d.getFullYear()}-${p2(d.getMonth() + 1)}`;
      S.schedYm = S.planM;
      render();
      break;
    }
    case "caladdon": {
      if (!needAdmin()) break;
      const d = /* @__PURE__ */ new Date(id + "T00:00");
      S.cal = { mode: "add", y: d.getFullYear(), m: d.getMonth(), sel: [id], f: { time: DEFAULTS.time, venue: DEFAULTS.venue, capacity: DEFAULTS.capacity || 18, openD: DEFAULTS.openDays, openT: DEFAULTS.openTime, closeD: DEFAULTS.closeDays, closeT: DEFAULTS.closeTime, no: nextNoFor(id) } };
      S.sheet = { type: "cal" };
      render();
      break;
    }
    case "fillnos":
      if (!needAdmin()) break;
      await fillNos();
      break;
    case "login": {
      S.tab = S.tab && !ADMIN_TABS.includes(S.tab) ? S.tab : "mhome";
      const pid = await loginFlow(document.getElementById("lg-name")?.value, document.getElementById("lg-pin")?.value, document.getElementById("lg-auto")?.checked);
      if (pid) {
        document.activeElement?.blur();
        toast(`${pname(pid)} 님, 반가움!`);
        render();
        window.scrollTo(0, 0);
      }
      break;
    }
    case "appinstall": {
      if (S.bip) {
        const ev = S.bip;
        S.bip = null;
        try {
          ev.prompt();
          const r = await ev.userChoice;
          if (r?.outcome === "accepted") {
            S.installed = true;
            toast("설치함. 홈 화면의 WDFS 아이콘으로 열기.");
          }
        } catch {
        }
        render();
        break;
      }
      const os = devOS();
      location.href = WF_BASE + "install.html" + (os ? "#" + os : "");
      break;
    }
    case "logout":
      if (confirm("로그아웃할까요?")) logout();
      break;
    case "pinchange": {
      const pid = myPid();
      if (!pid) break;
      const p1 = prompt("새 비밀번호 (숫자 4자리)");
      if (p1 === null) break;
      if (!/^\d{4}$/.test(p1)) {
        toast("숫자 4자리로 입력하기.");
        break;
      }
      const p2x = prompt("새 비밀번호를 한 번 더 입력하기");
      if (p2x !== p1) {
        toast("두 번 입력한 번호가 다름.");
        break;
      }
      const h = await pinHash(pid, p1);
      if (await w(() => S.store.set("auth/" + pid, { h, at: Date.now() }), "비밀번호를 바꿈.")) {
        S.auth = { pid, h };
        saveAuth(S.auth, !!load("auth", null));
        render();
      }
      break;
    }
    case "pinreset": {
      if (!needAdmin() || !confirm(`${pname(id)} 님의 비밀번호를 초기화할까요? 다음 로그인 때 새 번호를 등록하게 됨.`)) break;
      await w(() => S.store.del("auth/" + id), "비밀번호를 초기화함.");
      break;
    }
    case "schday": {
      const mk = !S.sessions[id] && applyMarks()[id];
      S.schSel = mk ? mk[0].sid : id;
      if (mk) S.schM = mk[0].sid.slice(0, 7);
      render();
      if (mk) toast(`${fmtDate(mk[0].sid)} 경기 신청 ${mk[0].k === "open" ? "개시" : "마감"}일.`);
      break;
    }
    case "schm": {
      const [yy, mm] = (S.schM || S.schSel.slice(0, 7)).split("-").map(Number);
      const d = new Date(yy, mm - 1 + +el.dataset.d, 1);
      S.schM = `${d.getFullYear()}-${p2(d.getMonth() + 1)}`;
      render();
      break;
    }
    case "rdgo":
      if (!id) break;
      goResult(id);
      break;
    case "denter":
      S.dIn = S.sid;
      render();
      window.scrollTo(0, 0);
      break;
    case "dexit":
      S.dIn = null;
      render();
      window.scrollTo(0, 0);
      break;
    case "gohome":
      S.tab = S.admin ? "todo" : "mhome";
      S.mhv = "home";
      S.sub = null;
      S.detail = null;
      S.openMatch = null;
      S.sheet = null;
      S.step = null;
      render();
      window.scrollTo(0, 0);
      break;
    case "ntab":
      S.noticeTab = el.dataset.k;
      render();
      window.scrollTo(0, 0);
      break;
    case "parkadd": {
      if (!needAdmin()) break;
      const sid = id;
      const nm = document.getElementById("pk-nm").value.trim(), car = document.getElementById("pk-cr").value.replace(/\s+/g, "");
      if (!nm || !car) {
        toast("이름과 차량번호를 입력하기.");
        break;
      }
      const pid = await ensurePlayer(nm);
      if (!pid) break;
      await w(() => S.store.update(sp(sid), { [`park.${pid}`]: { car: car.slice(0, 12), at: Date.now(), manual: true } }), "주차 신청을 추가함.");
      break;
    }
    case "parkdel": {
      if (!needAdmin()) break;
      const sid = S.sheet?.sid;
      if (!confirm(`${pname(id)} 님의 주차 신청을 지울까요?`)) break;
      const ss = S.sessions[sid];
      await w(() => S.store.update(sp(sid), { [`park.${id}`]: null, parkWin: (ss.parkWin || []).filter((x) => x !== id) }));
      break;
    }
    case "parkwin": {
      if (!needAdmin()) break;
      const sid = S.sheet?.sid;
      const ss = S.sessions[sid];
      const wn2 = new Set(ss.parkWin || []);
      wn2.has(id) ? wn2.delete(id) : wn2.add(id);
      await w(() => S.store.update(sp(sid), { parkWin: [...wn2], parkDrawAt: ss.parkDrawAt || Date.now() }));
      break;
    }
    case "impopen":
      if (!needAdmin()) break;
      S.sheet = { type: "import" };
      render();
      break;
    case "impgo": {
      if (!needAdmin()) break;
      el.disabled = true;
      const ok = await importRecord(S.imp);
      el.disabled = false;
      if (ok) {
        S.sheet = null;
        S.imp = null;
        render();
      }
      break;
    }
    case "latecancel":
      if (!needAdmin()) break;
      await cancelApp(S.sid, id, null, true);
      break;
    case "schedshare":
    case "scheddl": {
      const ym = S.schedYm || defaultMonth();
      const c = await drawSched(ym);
      const b = await new Promise((r) => c.toBlob(r, "image/png"));
      await shareBlob(b, `WF_일정_${ym.slice(0, 4)}년${+ym.slice(5)}월.png`, act === "scheddl");
      break;
    }
    case "drinkitemadd": {
      if (!needAdmin()) break;
      const ss = S.sessions[id];
      const inp = document.getElementById("di-in");
      const v = (inp?.value || "").trim().slice(0, 20);
      if (!v) {
        toast("예: 물 3개, 음료 2개");
        inp?.focus();
        break;
      }
      const items = [...drinkItems(ss), v];
      const nx = { ...ss, drinkItems: items };
      if (inp) inp.value = "";
      document.activeElement?.blur();
      await w(() => S.store.update(sp(id), { drinkItems: items, ...(ss.duty?.drink || []).length ? { drinkTask: drinkAssign(nx, ss.duty.drink, true) } : {} }));
      render();
      setTimeout(() => document.getElementById("di-in")?.focus(), 60);
      break;
    }
    case "drinkitemdel": {
      if (!needAdmin()) break;
      const ss = S.sessions[id];
      const items = drinkItems(ss).filter((_, i) => i !== +el.dataset.i);
      const nx = { ...ss, drinkItems: items, drinkTask: {} };
      await w(() => S.store.update(sp(id), { drinkItems: items, drinkTask: (ss.duty?.drink || []).length ? drinkAssign(nx, ss.duty.drink) : {} }));
      break;
    }
    case "drinkshuffle": {
      if (!needAdmin()) break;
      const ss = S.sessions[id];
      const ppl = ss.duty?.drink || [];
      if (!ppl.length || !drinkItems(ss).length) break;
      const tk = drinkAssign(ss, ppl);
      if (await w(() => S.store.update(sp(id), { drinkTask: tk }), "물품을 다시 배정함: " + ppl.map((p) => `${pname(p)} ${tk[p] || "-"}`).join(", "))) dutyLog(id, "drink", "shuffle", ppl, ppl, { task: tk });
      break;
    }
    case "dutyedit":
      if (!needAdmin()) break;
      S.sheet = { type: "duty", sid: id };
      render();
      break;
    case "dutytog": {
      if (!needAdmin()) break;
      const sid = el.dataset.sid || S.sheet?.sid;
      const ss = S.sessions[sid];
      const kind = el.dataset.kind;
      const b0 = (ss.duty?.[kind] || []).slice();
      const cur1 = new Set(b0);
      const had = cur1.has(id);
      had ? cur1.delete(id) : cur1.add(id);
      const tk1 = kind === "drink" && drinkItems(ss).length ? drinkAssign(ss, [...cur1], true) : null;
      if (await w(() => S.store.update(sp(sid), { [`duty.${kind}`]: [...cur1], ...tk1 ? { drinkTask: tk1 } : {} }))) dutyLog(sid, kind, had ? "del" : "add", b0, [...cur1], { who: id, ...tk1 ? { task: tk1 } : {} });
      break;
    }
    case "parkedit":
      if (!needAdmin()) break;
      S.sheet = { type: "park", sid: id };
      render();
      break;
    case "parkdraw":
      if (!needAdmin()) break;
      await drawParking(id);
      break;
    case "parkview":
      S.sheet = { type: "parkladder", sid: id };
      render();
      break;
    case "parkimg": {
      const ss = S.sessions[id];
      if (!ss?.parkLadder) break;
      toast("이미지를 만드는 중…");
      try {
        const c = await drawParkImg(id);
        const b = await new Promise((r) => c.toBlob(r, "image/png"));
        await shareBlob(b, `WDFS_주차추첨_${id}.png`, el.dataset.v === "dl");
      } catch (e2) {
        console.error(e2);
        toast("이미지를 만들지 못함.");
      }
      break;
    }
    case "parkapply":
      S.sheet = { type: "parkapply", sid: id };
      render();
      break;
    case "parksave": {
      const sid = S.sheet.sid;
      const me = myPid();
      if (!me) {
        toast("먼저 이름을 입력하기.");
        break;
      }
      if (await saveParking(sid, me, document.getElementById("pk-car2").value)) {
        S.sheet = null;
        render();
      }
      break;
    }
    case "parkcancel": {
      const me = myPid();
      if (!me || !confirm("주차 신청을 취소할까요?")) break;
      await w(() => S.store.update(sp(id), { [`park.${me}`]: null }), "주차 신청을 취소함.");
      break;
    }
    case "feeedit":
      if (!needAdmin()) break;
      S.feeDraft = {};
      S.sheet = { type: "feeedit", sid: id };
      render();
      break;
    case "feesave": {
      if (!needAdmin()) break;
      const s1 = S.sessions[id];
      if (!s1) break;
      const d = S.feeDraft || {};
      const st = stlGet(id);
      const L = stlPayList(s1);
      const up = {};
      if (!s1.closed) {
        if (d.fee !== void 0) up["settle.fee"] = numOf(d.fee) || 0;
        if (d.fee2 !== void 0) up["settle.fee2"] = numOf(d.fee2) || 0;
        if (d.reward !== void 0) up["settle.reward"] = numOf(d.reward);
      }
      const amtOf = (i) => i === 0 ? up["settle.fee"] ?? st.fee : up["settle.fee2"] ?? st.fee2;
      L.slice(0, 2).forEach((x, i) => {
        const k = "paid" + (i ? 2 : "");
        const now = d[k] ?? x.done;
        const amtNew = i === 0 ? up["settle.fee"] : up["settle.fee2"];
        if (now && !x.done) up[`settle.payout.${x.pid}`] = { done: true, amt: amtOf(i), at: Date.now(), by: S.me || "운영진", paidAt: null };
        else if (!now && x.done) up[`settle.payout.${x.pid}`] = { done: false, amt: amtOf(i), at: null, by: null, paidAt: null };
        else if (!now && amtNew != null) up[`settle.payout.${x.pid}.amt`] = amtNew;
      });
      if (!Object.keys(up).length) {
        S.sheet = null;
        S.feeDraft = null;
        render();
        break;
      }
      if (await w(() => S.store.update(sp(id), up), "구장 예약비 · 사례금을 저장함.")) {
        S.sheet = null;
        S.feeDraft = null;
        render();
      }
      break;
    }
    case "xdel":
      if (!needAdmin() || hiddenRO()) break;
      await xDel(el.dataset.sid, el.dataset.f, id);
      break;
    case "opsclear": {
      if (!needAdmin()) break;
      const ss = S.sessions[id];
      if (!ss || !confirm(`${idsToNames(ss.ops)} 님의 경기 운영자 지정을 취소할까요?`)) break;
      const inp = document.getElementById("se-ops");
      if (inp) inp.value = "";
      if (await w(() => S.store.update(sp(id), { ops: [] }), "경기 운영자 지정을 취소함.")) {
        S.sessions[id] = { ...S.sessions[id], ops: [] };
        render();
      }
      break;
    }
    case "staffedit":
      if (!needAdmin()) break;
      S.sheet = { type: "staffedit", sid: id, only: el.dataset.v || null };
      render();
      break;
    case "opspick": {
      const inp = document.getElementById("se-ops");
      if (!inp) break;
      const nm = pname(id);
      const L = inp.value.split(/[,，、\n]+/).map((x) => x.trim()).filter(Boolean);
      const i = L.indexOf(nm);
      i >= 0 ? L.splice(i, 1) : L.push(nm);
      inp.value = L.join(", ");
      el.classList.toggle("on", i < 0);
      el.setAttribute("aria-pressed", String(i < 0));
      break;
    }
    case "rankmode": {
      if (!needAdmin()) break;
      const v = el.dataset.v === "rate" ? "rate" : "pts";
      if (v === rankMode()) break;
      const fl = { ...S.meta?.flags || {}, rankMode: v };
      S.meta = { ...S.meta || {}, flags: fl };
      S.winOpen = null;
      render();
      await w(() => S.store.set("meta/flags", fl), v === "rate" ? "개인 순위를 승률 방식으로 바꿈." : "개인 순위를 승점 방식으로 바꿈.");
      break;
    }
    case "goalper":
      S.goalPer = el.dataset.k;
      S.goalOpen = null;
      render();
      break;
    case "goalopen":
      S.goalOpen = S.goalOpen === id ? null : id;
      render();
      break;
    case "winby":
      S.winBy = el.dataset.k === "avg" ? "avg" : "pts";
      S.winOpen = null;
      render();
      break;
    case "winper":
      S.winPer = el.dataset.k;
      S.winOpen = null;
      render();
      break;
    case "winopen":
      S.winOpen = S.winOpen === id ? null : id;
      render();
      break;
    case "staffsave": {
      const sid = S.sheet.sid;
      const res = await namesToIds(document.getElementById("se-res").value), opsLk = opsLocked(S.sessions[sid]), ops = opsLk ? null : await namesToIds(document.getElementById("se-ops").value);
      if (await w(() => S.store.update(sp(sid), opsLk ? { p0: res } : { p0: res, ops }), "저장함.")) {
        S.sheet = null;
        render();
      }
      break;
    }
    case "appname": {
      const ss = S.sessions[id];
      const a = ss && myApp(ss);
      if (a) {
        S.sheet = { type: "appname", sid: id, key: a.k };
        render();
      }
      break;
    }
    case "appnamego": {
      const sh = S.sheet;
      let v = myPid() ? pname(myPid()) : document.getElementById("an-name")?.value || "";
      if (!v.trim()) {
        toast("이름을 입력하기.");
        break;
      }
      if (!myPid()) {
        const pid0 = await loginFlow(v, document.getElementById("an-pin")?.value, document.getElementById("an-auto")?.checked);
        if (!pid0) break;
        v = pname(pid0);
      }
      const pkOn = document.getElementById("pk-on")?.checked, pkCar = document.getElementById("pk-car")?.value;
      if (pkOn && !(pkCar || "").trim()) {
        toast("주차 신청을 하려면 차량번호를 입력하기.");
        break;
      }
      if (await setAppName(sh.sid, sh.key, v)) {
        if (pkOn) {
          const pid = findPlayer(v.replace(/\(\s*게\s*\)/g, "").trim());
          if (pid) await saveParking(sh.sid, pid, pkCar);
        }
        S.sheet = null;
        render();
      }
      break;
    }
    case "appnameadmin": {
      if (!needAdmin()) break;
      const v = prompt("이 신청자의 이름을 입력하기");
      if (v && v.trim()) await setAppName(S.sid, id, v);
      break;
    }
    case "apprm": {
      if (!needAdmin()) break;
      await cancelApp(S.sid, el.dataset.pid || null, id, true, true);
      break;
    }
    case "tierwhy": {
      const ss = S.sessions[S.sid] || cur();
      const sid = ss?.date;
      let k = el.dataset.k;
      if (!k) {
        const m2 = myApp(ss);
        k = m2?.k || (myPid() ? "auto-" + myPid() : null);
      }
      if (!sid || !k) break;
      S.sheet = { type: "tierwhy", sid, k };
      render();
      break;
    }
    case "tierset": {
      if (!needAdmin()) break;
      S.sheet = { type: "tier", sid: S.sid, k: el.dataset.k };
      render();
      break;
    }
    case "tierpick": {
      if (!needAdmin()) break;
      const sh = S.sheet;
      if (!sh || sh.type !== "tier") break;
      const v = el.dataset.v;
      const ss = S.sessions[sh.sid];
      if (!ss || ss.stage !== "apply") {
        toast("신청 단계에서만 순위를 바꿀 수 있음.");
        break;
      }
      const r = classify(ss).rows.find((x) => x.k === sh.k);
      const nm = r?.pid ? pname(r.pid) : "이 신청자";
      const val = v === "auto" ? null : +v;
      if (await w(() => S.store.update(sp(sh.sid), { [`tierOv.${sh.k}`]: val }))) {
        S.sheet = null;
        toast(val == null ? `${nm} 님 순위를 자동 계산으로 되돌림.` : `${nm} 님을 ${TIER[val]}로 바꿈.`);
        render();
      }
      break;
    }
    case "p0toggle": {
      if (!needAdmin()) break;
      const p0 = new Set(s.p0 || []);
      p0.has(id) ? p0.delete(id) : p0.add(id);
      await w(() => S.store.update(sp(S.sid), { p0: [...p0] }));
      break;
    }
    case "colorpick": {
      const k = el.dataset.k;
      if (!(S.admin || myTeam(s) === k)) break;
      S.sheet = { type: "colorpick", k };
      render();
      break;
    }
    case "colorset": {
      const k = S.sheet?.k, c = el.dataset.c;
      if (!k || !(S.admin || myTeam(s) === k)) break;
      const old = team(s, k).name;
      S.sheet = null;
      render();
      const ok = await w(() => S.store.txn(sp(S.sid), (d) => {
        if (!d) return null;
        if (KEYS.some((o) => o !== k && d.teams?.[o]?.colorName === c)) return null;
        d.teams[k] = { ...d.teams[k] || {}, colorName: c };
        return d;
      }));
      if (!ok) {
        toast("다른 팀이 쓰는 색.");
        break;
      }
      if (old !== c) {
        sysChat(`${old} 팀이 ${c}(으)로 색을 바꿈.`);
        delete S.poster[S.sid];
      }
      break;
    }
    case "recolor": {
      const k = el.dataset.k;
      if (!(S.admin || myTeam(s) === k)) break;
      const old = team(s, k).name;
      const ok = await w(() => S.store.txn(sp(S.sid), (d) => {
        if (!d || d.ladder || d.cardgame || (d.draftStatus || "ready") !== "ready") return null;
        d.teams[k] = { ...d.teams[k] || {}, colorName: null };
        return d;
      }));
      if (!ok) {
        toast("순번 정하기가 시작돼서 색을 바꿀 수 없음.");
        break;
      }
      sysChat(`${pname(s.captains?.[k])} 주장이 ${old} 색을 내려놓음. 다시 고르기.`);
      break;
    }
    case "cardstart":
      if (!needAdmin()) break;
      await startCards();
      break;
    case "drawcard":
      await drawCard(+el.dataset.i);
      break;
    case "reorder":
      S.sheet = null;
      if (!needAdmin() || !confirm("순번을 다시 정할까요?")) break;
      await resetOrder();
      break;
    case "coloropen":
      if (!needAdmin()) break;
      if (joinedCount(s) < TK(s).length && !confirm("아직 모든 주장이 입장하지 않음. 그래도 색 선택을 시작할까요?")) break;
      if (await w(() => S.store.update(sp(S.sid), { "room.colorOpen": true }))) sysChat("색 선택 시작. 주장은 팀 색 고르기!");
      break;
    case "roommenu":
      S.sheet = { type: "roommenu" };
      render();
      break;
    case "stageback":
      if (!needAdmin()) break;
      await stageBack(el.dataset.v);
      break;
    case "caladd2":
      S.sheet = { type: "calpick", id };
      render();
      break;
    case "calics":
      S.sheet = null;
      render();
      await calDownload(id);
      break;
    case "calgoo":
      S.sheet = null;
      render();
      window.open(calGoogle(id), "_blank", "noopener");
      break;
    case "rejguest": {
      const L = S.rejNames || [];
      S.rejNames = null;
      if (L.length) await addApplicants(L.map((n) => n + "(게)"));
      else render();
      break;
    }
    case "rejclose":
      S.rejNames = null;
      render();
      break;
    case "pdesign": {
      if (!needAdmin()) break;
      const kind = el.dataset.k, d = candList(kind)[+el.dataset.i];
      if (!d) break;
      document.querySelectorAll(`.pth[data-k="${kind}"]`).forEach((b) => b.classList.toggle("on", b === el));
      toast("시안을 적용하는 중…");
      await applyDesign(kind, { ...d });
      toast(`${dName(kind, d)} 시안으로 바꿈.`);
      render();
      break;
    }
    case "pnew": {
      const kind = el.dataset.k;
      S.cand ?? (S.cand = {});
      (S.candNew ?? (S.candNew = {}))[kind] = 1;
      const cd = kind === "team" ? teamDesign(cur()) : schedDesign();
      S.cand[kind] = [{ ...cd }, ...newDesigns(kind, 5)];
      render();
      break;
    }
    case "preset": {
      const kind = el.dataset.k;
      S.cand[kind] = DESIGN_PRESETS[kind].map((x) => ({ ...x }));
      S.candNew[kind] = 0;
      render();
      break;
    }
    case "pfont": {
      if (!needAdmin()) break;
      await setPosterFont(el.dataset.k || "team", el.dataset.v);
      break;
    }
    case "apord":
      S.apord = el.dataset.v === "time" ? "time" : "rank";
      render();
      break;
    case "resv":
      S.resv = el.dataset.k;
      render();
      break;
    case "mhv":
      S.mhv = el.dataset.k;
      render();
      window.scrollTo(0, 0);
      break;
    case "setv":
      S.setv = el.dataset.k;
      render();
      window.scrollTo(0, 0);
      break;
    case "memv":
      S.memv = el.dataset.k;
      render();
      window.scrollTo(0, 0);
      break;
    case "outkind":
      S.outKind = el.dataset.v;
      render();
      break;
    case "outadd": {
      if (!needAdmin()) break;
      const nm = (document.getElementById("out-name")?.value || "").trim();
      const pid = nm && findPlayer(nm);
      if (!pid) {
        toast("회원 이름을 확인하기.");
        break;
      }
      const kd = S.outKind || "left";
      const dt2 = document.getElementById("out-date")?.value || today();
      const why = (document.getElementById("out-why")?.value || "").trim().slice(0, 80);
      if (!confirm(`${pname(pid)} 님을 ${MSTAT[kd]} 처리할까요?
로그인할 수 없고 신청·명단에서 빠짐. 회원 정보와 지난 기록은 남음.`)) break;
      if (await w(() => S.store.update("players/" + pid, { status: kd, guest: false, staff: false, outAt: dt2 }), `${pname(pid)} 님을 ${MSTAT[kd]} 처리함.`)) {
        if (why) {
          const c = S.contacts?.[pid] || {};
          S.store.set("contacts/" + pid, { ...c, outReason: why }).catch(() => {
          });
        }
        render();
      }
      break;
    }
    case "outundo": {
      if (!needAdmin() || !confirm(`${pname(id)} 님을 정회원으로 되돌릴까요? 다시 로그인할 수 있음.`)) break;
      await w(() => S.store.update("players/" + id, { status: "active", outAt: null }), "정회원으로 되돌림.");
      break;
    }
    case "attper":
      S.attPer = el.dataset.k;
      S.attOpen = null;
      render();
      break;
    case "attopen":
      S.attOpen = S.attOpen === id ? null : id;
      render();
      break;
    case "dutyn": {
      if (!needAdmin()) break;
      const ss = S.sessions[id];
      const k = el.dataset.kind;
      const f = k === "drink" ? "drinkN" : "ballN";
      const v = Math.min(Math.max(1, participants(ss).length), Math.max(1, dutyN(ss, k) + +el.dataset.d));
      await w(() => S.store.update(sp(id), { [f]: v }));
      break;
    }
    case "parkn": {
      if (!needAdmin()) break;
      const ss = S.sessions[id];
      const v = Math.max(0, Math.min(10, parkN(ss) + +el.dataset.d));
      await w(() => S.store.update(sp(id), { parkN: v }), v ? `주차 자리 ${v}대` : "이번 경기는 주차 없음으로 바꿈.");
      break;
    }
    case "dutydraw": {
      if (!needAdmin()) break;
      const k = el.dataset.kind;
      const sid0 = id;
      dutySpin(sid0, k, (pick) => {
        const ss = S.sessions[sid0];
        const b0 = (ss.duty?.[k] || []).slice();
        const tk = k === "drink" ? drinkAssign(ss, pick) : null;
        return w(() => S.store.update(sp(sid0), { [`duty.${k}`]: pick, ...tk ? { drinkTask: tk } : {} }), `${k === "drink" ? "물당" : "공당"}: ${pick.map((p) => pname(p) + (tk?.[p] ? `(${tk[p]})` : "")).join(", ")}`).then((ok) => {
          if (ok) dutyLog(sid0, k, b0.length ? "redraw" : "draw", b0, pick, tk ? { task: tk } : null);
          return ok;
        });
      });
      break;
    }
    case "dutyboth": {
      if (!needAdmin()) break;
      const sid0 = id;
      dutySpin(sid0, "ball", async (b) => {
        const bb = (S.sessions[sid0].duty?.ball || []).slice();
        if (await w(() => S.store.update(sp(sid0), { "duty.ball": b }))) dutyLog(sid0, "ball", bb.length ? "redraw" : "draw", bb, b);
        const ss = S.sessions[sid0];
        ss.duty = { ...ss.duty || {}, ball: b };
        dutySpin(sid0, "drink", (dk) => {
          const db0 = (S.sessions[sid0].duty?.drink || []).slice();
          const tk = drinkAssign(S.sessions[sid0], dk);
          return w(() => S.store.update(sp(sid0), { "duty.drink": dk, drinkTask: tk }), `공당: ${b.map(pname).join(", ")} · 물당: ${dk.map(pname).join(", ")}`).then((ok) => {
            if (ok) dutyLog(sid0, "drink", db0.length ? "redraw" : "draw", db0, dk, { task: tk });
            return ok;
          });
        });
      });
      break;
    }
    case "presopen":
      S.presOpen = !S.presOpen;
      drawPres();
      break;
    case "caph":
      S.sheet = { type: "caph", id };
      render();
      break;
    case "attp":
      S.sheet = { type: "attp", id };
      render();
      break;
    case "myfield":
      S.sheet = { type: "myfield", k: el.dataset.k };
      render();
      break;
    case "mypref":
      S.sheet = { type: "mypref", k: el.dataset.k };
      render();
      break;
    case "mdetail":
      S.sheet = { type: "mdetail", id };
      render();
      break;
    case "attimp":
      if (!needAdmin()) break;
      S.attImp = {};
      S.sheet = { type: "attimp" };
      render();
      break;
    case "attparse": {
      const text = document.getElementById("att-txt")?.value || "", total = document.getElementById("att-tot")?.value || "";
      S.attImp = { text, total, res: attParse(text, total) };
      render();
      break;
    }
    case "attsave": {
      if (!needAdmin()) break;
      const r = S.attImp?.res;
      if (!r) break;
      const up = attUp();
      const nx = { dates: { ...up.dates || {} }, base: { ...up.base || {} }, baseTotal: +up.baseTotal || 0, at: Date.now() };
      nx.named = { ...up.named || {} };
      if (r.kind === "summary") {
        nx.base = r.base;
        nx.baseTotal = r.baseTotal;
      } else {
        const ds = /* @__PURE__ */ new Set([...Object.keys(r.dates), ...Object.keys(r.named || {})]);
        ds.forEach((d) => {
          nx.dates[d] = r.dates[d] || [];
          if ((r.named || {})[d]?.length) nx.named[d] = r.named[d];
          else delete nx.named[d];
        });
      }
      const ok = await w(() => S.store.set("meta/att", nx), "출석 기록을 저장함.");
      if (ok) {
        S.meta = S.meta || {};
        S.meta.att = nx;
        S.attImp = {};
        S.sheet = null;
        render();
      }
      break;
    }
    case "attclear": {
      if (!needAdmin()) break;
      if (!confirm("올린 출석 기록을 모두 지울까요? 앱에서 진행한 경기 기록은 그대로 남음.")) break;
      const ok = await w(() => S.store.set("meta/att", { dates: {}, named: {}, base: {}, baseTotal: 0, at: Date.now() }), "올린 기록을 지움.");
      if (ok) {
        S.meta.att = { dates: {}, named: {}, base: {}, baseTotal: 0 };
        render();
      }
      break;
    }
    case "sheetping":
      try {
        const d = await sheetGet({ action: "ping" });
        S.sheetPing = true;
        S.sheetName = d?.name || "";
        if (d?.url && !sheetCfg().view && S.admin) {
          await S.store.set("meta/sheet", { ...sheetCfg(), view: d.url, at: Date.now() }).catch(() => {
          });
        }
      } catch {
        S.sheetPing = false;
      }
      render();
      break;
    case "sheeturl": {
      if (!needAdmin()) break;
      const f = el.dataset.f;
      const cur2 = f === "exec" ? sheetUrl() : sheetView();
      const v = prompt(f === "exec" ? "기록 시트 웹 앱 주소 (Apps Script 배포 → 웹 앱 URL, …/exec 로 끝나요)\n비우면 기본 주소로 돌아감." : "기록 시트 원본 주소 (구글 시트를 열었을 때 주소창의 주소)\n비우면 링크가 사라짐.", cur2);
      if (v == null) break;
      const t2 = v.trim();
      if (t2 && f === "exec" && !/^https:\/\/script\.google\.com\/.+\/exec(\?.*)?$/.test(t2)) {
        toast("웹 앱 주소는 https://script.google.com/…/exec 형식이어야 함.");
        break;
      }
      if (t2 && f === "view" && !/^https:\/\/docs\.google\.com\/spreadsheets\//.test(t2)) {
        toast("구글 시트 주소(https://docs.google.com/spreadsheets/…)를 넣기.");
        break;
      }
      const nx = { ...sheetCfg(), [f]: t2, at: Date.now() };
      if (await w(() => S.store.set("meta/sheet", nx), t2 ? "시트 주소를 바꿈. 모든 운영진 기기에 적용됨." : "기본값으로 돌림.")) {
        S.meta = S.meta || {};
        S.meta.sheet = nx;
        S.sheetPing = null;
        S.sheetRecP = null;
        save("sheetRec", null);
        if (f === "exec") save("sheetHash", {});
        render();
      }
      break;
    }
    case "sheetkey": {
      if (!needAdmin()) break;
      const v = prompt("기록 시트의 연동 키를 입력하기 (시트 메뉴 WD 기록 → 연동 키 보기)", sheetKey());
      if (v == null) break;
      save("sheetKey", v.trim());
      save("sheetHash", {});
      toast(v.trim() ? "연동 키를 저장함." : "연동 키를 지움.");
      render();
      sheetAutoSync();
      break;
    }
    case "sheetsum":
      try {
        await sheetPost({ action: "rebuildSummary" });
        toast("시트의 선수기록을 다시 계산함.");
      } catch (e2) {
        toast("실패: " + e2.message);
      }
      break;
    case "sheetmigrate": {
      if (!needAdmin()) break;
      if (!confirm("지금까지의 경기 기록과 출석부를 기록 시트로 옮길까요?\n이미 있는 날짜는 새 내용으로 바뀜.")) break;
      try {
        const t2 = today();
        const ids = Object.keys(S.sessions).filter((id2) => id2 <= t2 && (S.sessions[id2].stage === "match" || S.sessions[id2].draftStatus === "done" || S.sessions[id2].imported)).sort();
        let n = 0;
        for (const sid of ids) {
          S.sheetMig = `경기 기록 옮기는 중… ${++n}/${ids.length} (${fmtDate(sid)})`;
          render();
          await sheetSyncDate(sid);
        }
        const up = attUp();
        const rows = [];
        const seen2 = new Set(ids);
        const addRows = (d, list, toName) => {
          if (seen2.has(d)) return;
          (list || []).forEach((x) => rows.push({ date: d, name: toName(x), pid: S.players[x] ? x : attFind(toName(x)) || "", type: "참석", source: "import" }));
        };
        Object.entries(up.named || {}).forEach(([d, ns]) => addRows(d, ns, (x) => x));
        Object.entries(up.dates || {}).forEach(([d, ps]) => addRows(d, ps, (x) => pname(x) || x));
        const uniq = {};
        rows.forEach((r) => uniq[r.date + "|" + r.name] = r);
        const all = Object.values(uniq);
        S.sheetMig = `지난 출석부 ${all.length}건 옮기는 중…`;
        render();
        for (let i = 0; i < all.length; i += 400) await sheetPost({ action: "importAttendance", rows: all.slice(i, i + 400), replace: i === 0 ? true : false });
        await sheetPost({ action: "saveMembers", members: Object.entries(S.players).map(([pid, p]) => ({ pid, name: p.name, status: MSTAT[mstatus(p)] || "" })) });
        await sheetPost({ action: "rebuildSummary" });
        S.sheetMig = `✅ 옮기기 완료 · 경기 ${ids.length}회 · 지난 출석 ${all.length}건 · 회원 ${Object.keys(S.players).length}명`;
        loadSheetRec(true);
      } catch (e2) {
        S.sheetMig = "⚠️ 옮기다가 멈춤: " + e2.message;
      }
      render();
      break;
    }
    case "myrec":
      S.sheet = { type: "myrec" };
      render();
      break;
    case "hidlog": {
      if (!isMaster()) break;
      S.sheet = { type: "hidlog", list: null };
      render();
      try {
        const L = await S.store.query("accessLog", []);
        if (S.sheet?.type === "hidlog") {
          S.sheet.list = L.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 200);
          render();
        }
      } catch {
        toast("기록을 불러오지 못함.");
      }
      break;
    }
    case "hcopen":
      S.sheet = { type: "hcard", sid: id || S.sid, n: el.dataset.v };
      render();
      break;
    case "rxall":
      S.sheet = { type: "rxall", v: el.dataset.v };
      render();
      break;
    case "rxpop":
      S.sheet = { type: "rxpop", sid: id, v: el.dataset.v };
      render();
      break;
    case "rosters":
      S.sheet = { type: "rosters", sid: id || S.sid };
      render();
      break;
    case "finishdraft":
      await finishDraft();
      break;
    case "redodraft":
      if (!needAdmin()) break;
      await redoDraft();
      break;
    case "draftrestore":
      if (!needAdmin() || hiddenRO()) break;
      await draftRestore();
      break;
    case "mergedups":
      if (!needAdmin()) break;
      await mergeDups();
      break;
    case "aview":
      S.aview = el.dataset.v === "time" ? "time" : "rank";
      render();
      break;
    case "pairedit": {
      if (!needAdmin()) break;
      S.pairDraft = {};
      S.sheet = { type: "pairs" };
      render();
      break;
    }
    case "pairswap": {
      const m2 = M(id);
      if (!m2) break;
      const D = S.pairDraft ?? (S.pairDraft = {});
      const [hh, aa] = D[id] || [m2.home, m2.away];
      D[id] = [aa, hh];
      render();
      break;
    }
    case "pairsave": {
      if (!needAdmin()) break;
      await pairSave();
      break;
    }
    case "ordedit": {
      if (!needAdmin()) break;
      const s0 = cur();
      S.ordDraft = [...s0.order || TK(s0)];
      S.sheet = { type: "order" };
      render();
      break;
    }
    case "ordmv": {
      const i = +el.dataset.i, j = i + +el.dataset.d;
      const o = S.ordDraft;
      if (!o || j < 0 || j >= o.length) break;
      [o[i], o[j]] = [o[j], o[i]];
      render();
      break;
    }
    case "ordsave": {
      if (!needAdmin()) break;
      const s0 = cur();
      const o = S.ordDraft;
      if (!o || o.length !== 3 || new Set(o).size !== 3) break;
      if (JSON.stringify(o) === JSON.stringify(s0.order || TK(s0))) {
        S.sheet = null;
        S.ordDraft = null;
        render();
        break;
      }
      const ok = await w(() => S.store.txn(sp(S.sid), (d) => {
        if (!d || d.draftStatus !== "live" || (d.picks || []).length || d.pending) return null;
        d.order = [...o];
        return d;
      }));
      if (ok) {
        S.sheet = null;
        S.ordDraft = null;
        sysChat(`운영진이 순번을 바꿈: ${o.map((t2, n) => `${n + 1}번 ${team(s0, t2).name}(${pname(s0.captains?.[t2])})`).join(", ")}. 1순위부터 팀원을 고름!`);
        toast("순번을 바꿈.");
        render();
      } else toast("이미 지명이 시작돼서 바꿀 수 없음.");
      break;
    }
    case "chatlog":
      (S.chatSeen ?? (S.chatSeen = {}))[S.sid] = S.chat.length;
      S.sheet = { type: "chatlog" };
      render();
      setTimeout(() => {
        const m2 = document.querySelector(".logsheet .msgs");
        if (m2) m2.scrollTop = m2.scrollHeight;
      }, 0);
      break;
    case "adminteam":
      S.adminTeam = el.dataset.k;
      render();
      break;
    case "openroom":
      if (!needAdmin()) break;
      if (!await freezeApps(s)) break;
      await openRoom();
      break;
    case "joinroom":
      await joinRoom(el.dataset.k);
      break;
    case "leaveroom":
      if (confirm("드래프트 채팅방에서 나갈까요?")) await leaveRoom();
      break;
    case "ladder":
      if (!needAdmin()) break;
      await runLadder();
      break;
    case "nextturn": {
      const s0 = cur();
      const k = pickTeamAt(s0, (s0.picks || []).length);
      if (!(S.admin || myTeam(s0) === k && s0.room?.[k]?.in)) {
        toast("내 차례에만 선택 완료를 누를 수 있음.");
        break;
      }
      await nextTurn();
      break;
    }
    case "resetroom":
      S.sheet = null;
      if (!needAdmin() || !confirm("드래프트를 처음(주장 입장)부터 다시 할까요? 지명 내역이 모두 지워짐.")) break;
      await openRoom();
      break;
    case "closenow":
      if (!needAdmin() || !confirm("지금 바로 신청을 마감할까요?")) break;
      await w(() => S.store.update(sp(S.sid), { applyClose: nowLocal() }), "신청을 마감함.");
      break;
    case "apply":
      await doApply(id, false);
      break;
    case "applycancel":
      await doApply(id, true);
      break;
    case "addsample":
      if (!needAdmin()) break;
      await addSampleManual();
      break;
    case "clearsample":
      if (!needAdmin()) break;
      await clearSample();
      break;
    case "mstat":
      S.mstat = el.dataset.k;
      render();
      break;
    case "madd":
      S.sheet = { type: "madd" };
      render();
      break;
    case "mbulk":
      S.sheet = { type: "mbulk" };
      render();
      break;
    case "mcsv":
      await exportMembersCSV();
      break;
    case "mdel": {
      const p = S.players[id];
      if (!p || !confirm(`${p.name} 회원을 삭제할까요? 지난 경기 기록에는 "(삭제됨)"으로 남음. 활동을 멈춘 회원은 삭제 대신 장불회원으로 바꾸는 걸 추천함.`)) break;
      await w(async () => {
        await S.store.del("players/" + id);
        await S.store.del("contacts/" + id);
        try {
          await S.store.del("auth/" + id);
        } catch {
        }
      }, "삭제함.");
      if (S.sheet?.type === "mdetail") {
        S.sheet = null;
        render();
      }
      break;
    }
    case "maddgo": {
      const n = document.getElementById("ma-name").value.trim();
      if (!n) {
        toast("이름을 입력하기.");
        break;
      }
      if (findPlayer(n)) {
        toast("같은 이름의 회원이 이미 있음.");
        break;
      }
      const ph = document.getElementById("ma-phone").value.trim(), memo = document.getElementById("ma-memo").value.trim(), st = document.getElementById("ma-st").value;
      if (await w(async () => {
        const nid = await S.store.add("players", { name: n.slice(0, 20), guest: st === "guest", staff: st === "staff", status: st, createdAt: Date.now() });
        if (ph || memo) await S.store.set("contacts/" + nid, { phone: ph, memo });
      }, `${n} 회원을 추가함.`)) {
        S.sheet = null;
        render();
      }
      break;
    }
    case "mbulkgo": {
      const list = parseMemberLines(document.getElementById("mb-txt").value);
      if (!list.length) {
        toast("이름을 찾지 못함.");
        break;
      }
      let n = 0;
      if (await w(async () => {
        for (const m2 of list) {
          await saveMember(m2);
          n++;
        }
      })) {
        S.sheet = null;
        toast(`${n}명을 등록함.`);
        render();
      }
      break;
    }
    case "mfilter":
      S.mfilter = el.dataset.k;
      render();
      break;
    case "gorun":
      S.sid = id;
      S.tab = "run";
      S.step = el.dataset.step || null;
      S.sel = null;
      render();
      window.scrollTo(0, 0);
      break;
    case "gonotice":
      S.sid = id;
      S.tab = "notice";
      if (S.sessions[id]?.draftStatus === "done") S.noticeTab = "team";
      else {
        S.noticeTab = "month";
        S.schedYm = id.slice(0, 7);
      }
      render();
      window.scrollTo(0, 0);
      break;
    case "delrow":
      S.sid = id;
      await deleteSessionBy(id);
      break;
    case "caladd": {
      const d = /* @__PURE__ */ new Date();
      S.cal = { mode: "add", y: d.getFullYear(), m: d.getMonth(), sel: [], f: { time: DEFAULTS.time, venue: DEFAULTS.venue, capacity: DEFAULTS.capacity || 18, openD: DEFAULTS.openDays, openT: DEFAULTS.openTime, closeD: DEFAULTS.closeDays, closeT: DEFAULTS.closeTime } };
      S.sheet = { type: "cal" };
      render();
      break;
    }
    case "calmove": {
      const [y, m2] = id.split("-");
      S.cal = { mode: "move", from: id, y: +y, m: +m2 - 1, sel: [] };
      S.sheet = { type: "cal" };
      render();
      break;
    }
    case "calnav": {
      const c = S.cal;
      c.m += +el.dataset.d;
      if (c.m < 0) {
        c.m = 11;
        c.y--;
      }
      if (c.m > 11) {
        c.m = 0;
        c.y++;
      }
      render();
      break;
    }
    case "calday": {
      const c = S.cal;
      if (c.mode === "move") c.sel = [id];
      else c.sel = c.sel.includes(id) ? c.sel.filter((x) => x !== id) : [...c.sel, id];
      if (c.mode !== "move" && c.f && c.f.noAuto !== false) {
        const f0 = c.sel.slice().sort()[0];
        c.f.no = f0 ? nextNoFor(f0) : "";
      }
      render();
      break;
    }
    case "dutylogopen": {
      if (!isSuper()) break;
      const sid = id;
      S.sheet = { type: "dutylog", sid, list: null };
      render();
      try {
        const L = await S.store.query("dutyLog", [["sid", "==", sid]]);
        if (S.sheet?.type === "dutylog" && S.sheet.sid === sid) {
          S.sheet.list = L.sort((a, b) => b.at - a.at);
          render();
        }
      } catch (e2) {
        if (S.sheet?.type === "dutylog") {
          S.sheet.list = [];
          render();
        }
        toast(errMsg(e2));
      }
      break;
    }
    case "autoroles": {
      if (!needAdmin()) break;
      const ss = S.sessions[id];
      if (!ss) break;
      const up = autoRoles(ss);
      const n = Object.keys(up).length;
      if (!n) {
        toast("채울 빈자리 없음");
        break;
      }
      if (await w(() => S.store.update(sp(id), up), "추천으로 채움 · 바꿀 사람만 수정")) ["ball", "drink"].forEach((k) => {
        if (up["duty." + k]) dutyLog(id, k, "auto", ss.duty?.[k] || [], up["duty." + k], k === "drink" && up.drinkTask ? { task: up.drinkTask } : null);
      });
      break;
    }
    case "calrep": {
      const c = S.cal;
      if (!c || !c.sel.length) break;
      const f0 = c.sel.slice().sort()[0];
      const n = Math.max(1, Math.min(12, +el.dataset.v || 4));
      const L = [];
      for (let i = 0; i < n; i++) {
        const d = /* @__PURE__ */ new Date(f0 + "T00:00");
        d.setDate(d.getDate() + 7 * i);
        const id2 = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
        if (!S.sessions[id2]) L.push(id2);
      }
      c.sel = L;
      if (c.f && c.f.noAuto !== false) c.f.no = L[0] ? nextNoFor(L[0]) : "";
      render();
      break;
    }
    case "caladdgo":
      await addSessions();
      break;
    case "calmovego":
      await moveSession();
      break;
    case "copyrecruit": {
      const t2 = recruitText(S.tab === "notice" && S.noticeTab === "recruit" && S.sessions[S.nsid] ? S.sessions[S.nsid] : s);
      try {
        await navigator.clipboard.writeText(t2);
        toast("모집 공지를 복사함.");
      } catch {
        prompt("아래 내용을 복사하기", t2.replace(/\n/g, " / "));
      }
      break;
    }
    case "pickcolor": {
      const c = el.dataset.c;
      const k = S.admin ? S.adminTeam || el.dataset.k : myTeam(s);
      if (!k) {
        toast(S.admin ? "먼저 어느 팀의 색인지 고르기." : "주장만 고를 수 있음.");
        break;
      }
      if (!S.admin && s.room?.open && !s.room?.[k]?.in) {
        toast("먼저 입장하기.");
        break;
      }
      if (!S.admin && s.room?.open && !s.room?.colorOpen && (s.draftStatus || "ready") === "ready") {
        toast("운영진이 색 선택을 시작하면 고를 수 있음.");
        break;
      }
      let all = false;
      const ok = await w(() => S.store.txn(sp(S.sid), (d) => {
        if (!d) return null;
        if (KEYS.some((o) => o !== k && d.teams?.[o]?.colorName === c)) return null;
        d.teams = d.teams || {};
        d.teams[k] = { ...d.teams[k] || {}, colorName: c };
        all = TK(d).every((o) => d.teams?.[o]?.colorName);
        return d;
      }));
      if (!ok) {
        toast("다른 팀이 먼저 고른 색.");
        break;
      }
      S.adminTeam = null;
      sysChat(`${k}팀(${pname(s.captains?.[k])} 주장)은 이제 ${c}!`);
      if (all && s.room?.open && !s.ladder) sysChat("팀 색이 모두 정해짐. 사다리로 순번을 정함!");
      break;
    }
    case "sub":
      S.sub = el.dataset.v || null;
      S.detail = el.dataset.v === "" && S.tab === "results" ? null : S.detail;
      render();
      window.scrollTo(0, 0);
      break;
    case "applist":
      if (el.dataset.id && S.sessions[el.dataset.id]) S.sid = el.dataset.id;
      S.tab = "mhome";
      S.sub = "applist";
      render();
      window.scrollTo(0, 0);
      break;
    case "result":
      S.tab = "results";
      S.detail = id;
      S.sub = null;
      render();
      window.scrollTo(0, 0);
      break;
    case "rank":
      S.rankKey = el.dataset.k;
      render();
      break;
    case "selswap":
      if (!needAdmin()) break;
      if (!S.sel) {
        S.sel = id;
        render();
        break;
      }
      if (S.sel === id) {
        S.sel = null;
        render();
        break;
      }
      {
        const a = S.sel;
        S.sel = null;
        if (KEYS.find((k) => teamPlayers(s, k).includes(a)) === KEYS.find((k) => teamPlayers(s, k).includes(id))) {
          S.sel = id;
          render();
          break;
        }
        render();
        await swapPlayers(a, id);
      }
      break;
    case "share":
      sharePoster(false);
      break;
    case "download":
      sharePoster(true);
      break;
    case "copytext":
      try {
        await navigator.clipboard.writeText(noticeText(s));
        toast("공지 텍스트를 복사함.");
      } catch {
        prompt("아래 내용을 복사하기", noticeText(s));
      }
      break;
    case "mkmatches":
      if (!needAdmin()) break;
      await createMatches();
      break;
    case "open":
      S.openMatch = id;
      S.sheet = null;
      render();
      document.querySelector(".overlay")?.scrollTo(0, 0);
      break;
    case "close":
      S.openMatch = null;
      keepAwake(false);
      render();
      break;
    case "start": {
      const SW = startWhistleAt(0.06);
      S.startBlown[m.id] = Date.now();
      if (!SW.ok) whistle([0.9]);
      await startClock(m, SW.at);
      break;
    }
    case "pause":
      await pauseClock(m);
      break;
    case "reset":
      await resetClock(m);
      break;
    case "end":
      if (confirm("경기를 종료하고 순위에 반영할까요?")) await endMatch(M(m.id));
      break;
    case "reopen":
      await w(() => S.store.update(mp(m.id), { status: "live" }));
      break;
    case "goal": {
      if (!m) break;
      try {
        navigator.vibrate?.(60);
      } catch {
      }
      S.sheet = { type: "goal", match: m.id, team: el.dataset.team, step: "scorer", at: { sec: Math.floor(elapsed(m)), half: clockInfo(m).phase } };
      render();
      break;
    }
    case "pickscorer": {
      const sh = S.sheet;
      S.sheet = null;
      render();
      await addGoal(M(sh.match), sh.team, id || null, null, false, sh.at);
      break;
    }
    case "pickog": {
      const sh = S.sheet;
      S.sheet = null;
      render();
      await addGoal(M(sh.match), sh.team, null, null, true, sh.at);
      break;
    }
    case "pickassist": {
      const sh = S.sheet;
      S.sheet = null;
      render();
      await addGoal(M(sh.match), sh.team, sh.scorer, id || null, false);
      break;
    }
    case "delev":
      if (confirm("이 골 기록을 지울까요?")) await w(() => S.store.del("events/" + id));
      break;
    case "tstep": {
      const k = el.dataset.key, d = +el.dataset.d;
      const T = { ...timing(s) };
      if (k === "gk") T.gk = Math.min(30, Math.max(0, T.gk + d));
      else T[k] = Math.min(45 * 60, Math.max(k === "rest" ? 0 : 60, T[k] + d * 60));
      delete T.rest;
      await w(() => S.store.update(sp(S.sid), { timing: T, timingV: 2 }));
      break;
    }
    case "delmatches": {
      if (!needAdmin()) break;
      const ms = sessMatches(S.sid);
      if (!ms.length) break;
      const evs = Object.entries(S.events).filter(([, e2]) => e2.session === S.sid);
      const played = ms.filter((m2) => m2.status !== "pending").length;
      if (!confirm(`${fmtDate(S.sid)} 경기 대진 ${ms.length}경기를 삭제할까요?${evs.length || played ? `
진행된 경기 ${played}개와 골 기록 ${evs.length}건도 함께 지워짐.` : ""}
신청자와 팀 구성은 그대로 남음.`)) break;
      if (played && prompt('기록이 있는 경기가 있음. 정말 지우려면 "삭제"라고 입력하기.') !== "삭제") {
        toast("삭제를 취소함.");
        break;
      }
      const ok = await w(async () => {
        for (const [eid] of evs) await S.store.del("events/" + eid);
        for (const m2 of ms) await S.store.del(mp(m2.id));
        await S.store.update(sp(S.sid), { stage: "notice" });
      }, "경기 대진을 삭제함.");
      if (ok) {
        S.openMatch = null;
        S.tab = "run";
        S.step = "notice";
        render();
        window.scrollTo(0, 0);
      }
      break;
    }
    case "opmode":
      if (!S.admin && !canOp()) {
        toast("운영모드는 운영진만 쓸 수 있음.");
        break;
      }
      if (S.admin) {
        if (!confirm("운영모드를 끌까요?")) break;
        S.adminOn = false;
        stopAdminWatch();
        save("admin", false);
        S.tab = "mhome";
        S.sid = null;
        S.step = null;
        S.openMatch = null;
        render();
        window.scrollTo(0, 0);
        break;
      }
      if (isSuper()) {
        S.sheet = null;
        S.adminOn = true;
        save("admin", true);
        S.tab = "todo";
        S.sid = null;
        S.step = null;
        S.openMatch = null;
        toast("운영모드로 전환함.");
        render();
        window.scrollTo(0, 0);
        break;
      }
      if (isHidden()) {
        S.sheet = null;
        S.adminOn = true;
        save("admin", true);
        S.tab = "todo";
        S.sid = null;
        S.step = null;
        S.openMatch = null;
        S.store?.add("accessLog", { pid: myPid(), name: pname(myPid()), at: Date.now(), dev: /Mobi/i.test(navigator.userAgent) ? "📱" : "💻", kind: "hidden-op" }).catch(() => {
        });
        toast("숨김 모드: 보기만 할 수 있음.");
        render();
        window.scrollTo(0, 0);
        break;
      }
      {
        S.sheet = { type: "adminpin" };
        render();
        setTimeout(() => document.getElementById("ap-pin")?.focus(), 60);
      }
      break;
    case "adminpinok":
      {
        const pin = (document.getElementById("ap-pin")?.value || "").trim();
        if (!await adminPinOk(pin)) {
          toast("비밀번호가 다름.");
          const x = document.getElementById("ap-pin");
          if (x) {
            x.value = "";
            x.focus();
          }
          break;
        }
        document.activeElement?.blur();
        S.sheet = null;
        S.adminOn = true;
        save("admin", true);
        S.tab = "todo";
        S.sid = null;
        S.step = null;
        S.openMatch = null;
        toast("운영모드로 전환함.");
        render();
        window.scrollTo(0, 0);
      }
      break;
    case "theme": {
      const t2 = THEME_KEYS.includes(id) ? id : "np";
      S.theme = t2;
      saveUI("theme", t2);
      try {
        localStorage.setItem("wf:themeV", "2");
        localStorage.setItem("wf:themeL", "1");
      } catch {
      }
      applyTheme();
      render();
      break;
    }
    case "whistle": {
      S.whistle = !S.whistle;
      saveUI("whistle", S.whistle);
      if (S.whistle) {
        audio();
        whistle([0.35]);
      }
      render();
      break;
    }
    case "closesheet":
      document.activeElement?.blur?.();
      S.sheet = null;
      render();
      break;
  }
});
const XMAS_END = Date.parse("2026-12-26T00:00:00+09:00");
const THEMES_ALL = [["np", "나이트 피치"], ["nw", "화이트"], ["tt", "텔레텍스트"], ["rz", "리소매거진"], ["tk", "테라스니트"], ["cc", "클레이코트"], ["aw", "애시드라인"], ["bb", "버블트랙"], ["tm", "레이더허브"], ["cr", "크롬플래시"], ["nx", "크리스마스"]];
const SKIN_LIGHT = ["rz", "cc", "bb"], SKIN_DARK = ["tt", "tk", "aw", "tm", "cr"], SKINS = [...SKIN_LIGHT, ...SKIN_DARK];
const THEME_META = { nw: "#EEF1F5", nx: "#060A18", tt: "#080A0C", rz: "#F7EFE2", tk: "#0B291E", cc: "#E8C5B0", aw: "#070805", bb: "#D6E8FF", tm: "#0C1013", cr: "#111317" };
const THEMES = Date.now() < XMAS_END ? THEMES_ALL : THEMES_ALL.filter((x) => x[0] !== "nx");
const THEME_KEYS = THEMES.map((x) => x[0]);
const THEME_LOCK = window.WF_THEME_LOCK || null;
function themePicked() {
  try {
    return localStorage.getItem("wf:themeL") === "1";
  } catch {
    return false;
  }
}
function themeLocked() {
  return !!THEME_LOCK && Date.now() < Date.parse(THEME_LOCK.until) && !themePicked();
}
function curTheme() {
  if (themeLocked()) return THEME_LOCK.theme;
  const d = THEME_LOCK && THEME_KEYS.includes(THEME_LOCK.theme) ? THEME_LOCK.theme : "np";
  const t2 = load("theme", d);
  return THEME_KEYS.includes(t2) ? t2 : d;
}
function applyTheme() {
  const t2 = curTheme();
  const h = document.documentElement;
  h.classList.add("th-xmas", "th-np");
  h.classList.toggle("th-nw", t2 === "nw" || SKIN_LIGHT.includes(t2));
  h.classList.toggle("th-nx", t2 === "nx");
  h.classList.toggle("th-sk", SKINS.includes(t2));
  for (const k of SKINS) h.classList.toggle("th-" + k, t2 === k);
  h.classList.remove("xmas", "th-e", "th-nc", "th-nh", "th-nb");
  if (t2 === "nx" && !document.getElementById("nxsnow")) {
    const d = document.createElement("div");
    d.id = "nxsnow";
    d.setAttribute("aria-hidden", "true");
    document.body.prepend(d);
  }
  const m = document.querySelector("meta[name=theme-color]");
  if (m) m.content = THEME_META[t2] || "#0A0F1C";
}
function themeRow() {
  const t2 = curTheme();
  const G = [["기본", ["np", "nw"]], ["밝은 테마", SKIN_LIGHT], ["어두운 테마", SKIN_DARK], ["시즌", ["nx"]]];
  const opt = (k) => {
    const x = THEMES.find((y) => y[0] === k);
    return x ? `<option value="${k}" ${t2 === k ? "selected" : ""}>${x[1]}</option>` : "";
  };
  return `<div class="e-pref e-pref-theme"><label class="sr" for="themesel">테마</label><select id="themesel" class="inp themesel" data-in="themesel">${G.map(([g, ks]) => {
    const o = ks.map(opt).join("");
    return o ? `<optgroup label="${g}">${o}</optgroup>` : "";
  }).join("")}</select></div>`;
}
function watchChat() {
  if (S.chatSid === S.sid) return;
  S.unsubChat && S.unsubChat();
  S.chat = [];
  S.chatSid = S.sid;
  if (!S.sid || !S.store) return;
  S.unsubChat = S.store.watchCol(sp(S.sid) + "/chat", (docs) => {
    S.chat = docs;
    render();
  }, { order: "at", limit: 150 });
}
const ADMIN_TABS = ["manage", "run", "notice", "members", "settings"], MEMBER_TABS = ["draft", "mhome", "sched", "results", "mm", "settings"];
function saveNav() {
  if (S.ready < 3) return;
  const n = { tab: S.tab, sid: S.sid, step: S.step, sub: S.sub, detail: S.detail, admin: S.admin };
  const k = JSON.stringify(n);
  if (k === S.lastNav) return;
  S.lastNav = k;
  try {
    sessionStorage.setItem("wf:nav", k);
  } catch {
  }
  save("nav", { ...n, at: Date.now() });
}
function restoreNav() {
  if (window.WF_FRESH) {
    if (S.adminOn) {
      S.adminOn = false;
      save("admin", false);
    }
    S.tab = "mhome";
    S.sub = null;
    S.detail = null;
    S.step = null;
    S.sid = null;
    return;
  }
  let n = null;
  try {
    n = JSON.parse(sessionStorage.getItem("wf:nav") || "null");
  } catch {
  }
  if (!n) {
    const l = load("nav", null);
    if (l && Date.now() - (l.at || 0) < 6 * 36e5) n = l;
  }
  if (!n || !!n.admin !== !!S.admin) return;
  if (!(S.admin ? ADMIN_TABS : MEMBER_TABS).includes(n.tab)) return;
  S.tab = n.tab;
  S.sid = n.sid || null;
  S.step = n.step || null;
  S.sub = n.sub || null;
  S.detail = n.detail || null;
}
function resumeCaptain() {
  if (S.admin) return;
  for (const [sid, l] of Object.entries(S.capLinks || {})) {
    const s = S.sessions[sid];
    if (!s || s.draftStatus === "done" && s.stage !== "trade") continue;
    if (s.captainTokens?.[l.k] === l.t && (s.room?.open || s.draftStatus === "live" || s.draftStatus === "done") && sid >= today()) {
      if (S.tab !== "settings") {
        S.sid = sid;
        S.tab = "draft";
      }
      return;
    }
  }
}
(() => {
  const vv = window.visualViewport;
  if (!vv) return;
  const fix = () => {
    const kb = Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty("--kb", kb + "px");
    document.body.classList.toggle("kb-on", kb > 80);
  };
  vv.addEventListener("resize", fix);
  vv.addEventListener("scroll", fix);
  document.addEventListener("focusin", (e) => {
    if (e.target?.id === "chatin") setTimeout(() => {
      if (document.body.classList.contains("dm-on")) window.scrollTo(0, 0);
      fix();
    }, 60);
  });
  document.addEventListener("focusout", (e) => {
    if (e.target?.id === "chatin") setTimeout(fix, 120);
  });
})();
let lastDesk = null;
window.addEventListener("resize", () => {
  placeBall();
  const d = isDesk();
  if (d !== lastDesk) {
    lastDesk = d;
    render();
  } else if (document.querySelector(".dmroot")) {
    fitPool();
    placeBubbles();
    placeBall();
    const ab = document.querySelector(".appbar");
    if (ab) document.documentElement.style.setProperty("--abh", ab.offsetHeight + "px");
  }
});
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => {
  if (!isDesk()) e.preventDefault();
}, { passive: false });
function goResult(id, dir) {
  const ids = pastSids();
  const o = ids.indexOf(S.detail), n = ids.indexOf(id);
  S.rdAnim = dir || (n < o ? "fromR" : "fromL");
  S.detail = id;
  render();
  window.scrollTo(0, 0);
  setTimeout(() => {
    S.rdAnim = "";
  }, 350);
}
let ptr = null;
const PTR_GO = 72;
function ptrEl() {
  let e = document.getElementById("ptr");
  if (!e) {
    e = document.createElement("div");
    e.id = "ptr";
    e.innerHTML = "<i>↓</i><span>당겨서 새로고침</span>";
    document.body.appendChild(e);
  }
  return e;
}
function scrolledParent(t2) {
  for (let el = t2; el && el !== document.body; el = el.parentElement) {
    if (el.scrollTop > 0 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return true;
  }
  return false;
}
document.addEventListener("touchstart", (e) => {
  ptr = null;
  if (e.touches.length !== 1 || S.sheet || S.fs || window.scrollY > 0) return;
  if (S.tab === "mm" && (S.mmSid && sessMatches(S.mmSid).some((m) => m.status === "live"))) return;
  const t2 = e.target;
  if (t2.closest(".scrim,input,textarea,select,.mm-cd") || scrolledParent(t2)) return;
  ptr = { y: e.touches[0].clientY, x: e.touches[0].clientX, d: 0 };
}, { passive: true });
document.addEventListener("touchmove", (e) => {
  if (!ptr) return;
  const dy = e.touches[0].clientY - ptr.y, dx = e.touches[0].clientX - ptr.x;
  if (ptr.d === 0 && (Math.abs(dx) > Math.abs(dy) || dy < 0)) {
    ptr = null;
    return;
  }
  if (window.scrollY > 0) {
    ptr = null;
    return;
  }
  ptr.d = Math.max(0, dy);
  const el = ptrEl();
  const pull = Math.min(110, ptr.d * 0.55);
  el.style.transform = `translate(-50%, ${pull}px)`;
  el.style.opacity = Math.min(1, ptr.d / 40);
  el.classList.toggle("ready", ptr.d * 0.55 >= PTR_GO);
  el.querySelector("span").textContent = ptr.d * 0.55 >= PTR_GO ? "놓으면 새로고침" : "당겨서 새로고침";
}, { passive: true });
document.addEventListener("touchend", () => {
  if (!ptr) return;
  const go = ptr.d * 0.55 >= PTR_GO;
  ptr = null;
  const el = document.getElementById("ptr");
  if (!el) return;
  if (go) {
    el.classList.add("loading");
    el.querySelector("span").textContent = "새로고침 중…";
    el.style.transform = "translate(-50%, 70px)";
    setTimeout(() => location.reload(), 250);
  } else {
    el.style.transform = "translate(-50%, 0)";
    el.style.opacity = 0;
    el.classList.remove("ready");
  }
}, { passive: true });
let swX = null, swY = null, swT = 0, swMode = null;
const NOSWIPE = ".sheetwrap,.tblwrap,.pool,.namegrid,.mm-list,.cd-log,.msgs,.scrim,input,textarea,select,.cswatch,.ocards,.board-table,.aflow,.rflow,.planwrap .scgrid";
document.addEventListener("touchstart", (e) => {
  swX = null;
  if (e.touches.length !== 1) return;
  const t2 = e.target;
  if (t2.closest(".rdswipe")) swMode = "result";
  else if (!S.sheet && S.tab !== "mm" && !t2.closest(NOSWIPE) && !t2.closest(".tabs")) swMode = "tab";
  else return;
  swX = e.touches[0].clientX;
  swY = e.touches[0].clientY;
  swT = Date.now();
}, { passive: true });
document.addEventListener("touchend", (e) => {
  if (swX == null) return;
  const dx = e.changedTouches[0].clientX - swX, dy = e.changedTouches[0].clientY - swY, dt2 = Date.now() - swT;
  swX = null;
  if (swMode === "result") {
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const ids = pastSids();
    const i = ids.indexOf(S.detail);
    if (dx < 0 && ids[i - 1]) goResult(ids[i - 1], "fromR");
    else if (dx > 0 && ids[i + 1]) goResult(ids[i + 1], "fromL");
    else if (dt2 < 700 && Math.abs(dx) >= 70) swipeTab(dx < 0 ? 1 : -1);
    return;
  }
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8 || dt2 > 700) return;
  swipeTab(dx < 0 ? 1 : -1);
}, { passive: true });
function swipeTab(dir) {
  if (isDesk() || !S.admin && !S.auth) return;
  const order = [...document.querySelectorAll(".tabs [data-act=tab]")].map((b) => b.dataset.v);
  if (order.length < 2) return;
  const i = order.indexOf(S.tab);
  const j = i < 0 ? 0 : i + dir;
  if (j < 0 || j >= order.length) return;
  S.tab = order[j];
  S.sub = null;
  S.detail = S.tab === "results" ? S.detail : null;
  S.step = S.admin && S.tab === "run" ? S.step : S.step;
  S.swAnim = dir > 0 ? "fromR" : "fromL";
  render();
  window.scrollTo(0, 0);
  setTimeout(() => {
    S.swAnim = "";
  }, 350);
}
(async function boot() {
  setTimeout(nativeSetup, 1500);
  S.auth = loadAuth();
  restoreNav();
  const q = new URLSearchParams(location.search);
  if (q.get("d") && q.get("c") && q.get("t")) {
    S.capLinks[q.get("d")] = { k: q.get("c"), t: q.get("t") };
    save("caplinks", S.capLinks);
    S.sid = q.get("d");
    S.tab = "draft";
    S.adminOn = S.adminOn && false;
    S.pendingLink = q.get("d");
    history.replaceState(null, "", location.pathname);
  }
  render();
  let why = "";
  try {
    S.store = window.claude && await artifactStore() || (CFG.firebase?.apiKey ? await firebaseStore(CFG.firebase) : null);
    if (!S.store) why = "config.js에 Firebase 설정값(apiKey 등)이 비어 있음.";
  } catch (e) {
    console.error(e);
    const c = e?.code || "";
    why = c === "auth/operation-not-allowed" || c === "auth/admin-restricted-operation" ? "Firebase Authentication에서 익명 로그인이 꺼져 있음." : c === "auth/invalid-api-key" || c === "auth/api-key-not-valid.-please-pass-a-valid-api-key." ? "config.js의 apiKey 값이 올바르지 않음." : c === "auth/unauthorized-domain" ? `Firebase 승인된 도메인에 ${location.hostname}을 추가하기.` : `오류 코드: ${c || e?.message || "알 수 없음"}`;
  }
  if (!S.store) {
    hideBoot();
    S.err = "데이터 서버에 연결하지 못함. " + why;
    S.ready = 3;
    render();
    return;
  }
  const onErr = (e) => {
    const c = e?.code || "";
    hideBoot();
    S.err = "데이터를 불러오지 못함. " + (c === "permission-denied" ? "Firestore 규칙이 게시되지 않았거나 익명 로그인이 꺼져 있음." : c === "not-found" || /does not exist/i.test(e?.message || "") ? "Firestore Database가 아직 만들어지지 않음." : `오류 코드: ${c || e?.message || "알 수 없음"}`);
    S.ready = 3;
    render();
  };
  let posterT;
  const sub = (p, key) => {
    let first = true;
    S.store.watchCol(p, (docs) => {
      const o = {};
      docs.forEach((d) => {
        const { id, ...rest } = d;
        o[id] = rest;
      });
      if (key === "players" && isTest()) o[TEST_PID] = TEST_P;
      if (key === "players" && isMaster()) o[MASTER_PID] = MASTER_P;
      if (key === "sessions" && S.vt) o[S.vt.sid] = S.vt.doc;
      S[key] = o;
      if (first) {
        first = false;
        S.ready++;
        if (S.ready === 3) {
          setTimeout(maybeSeed, 300);
          verifyAuth();
          syncClock();
          setInterval(syncClock, 5 * 60 * 1e3);
        }
      }
      if (key === "sessions" && !S.resumed) {
        S.resumed = true;
        if (!S.pendingLink) {
          if (S.sid && !S.sessions[S.sid]) S.sid = null;
          if (S.tab !== "draft" || !myTeam(S.sessions[S.sid])) resumeCaptain();
        }
      }
      if (key === "sessions" && S.pendingLink) {
        const sid = S.pendingLink;
        S.pendingLink = null;
        S.sid = S.sessions[sid] ? sid : null;
        if (!S.sessions[sid] || !myTeam(S.sessions[sid])) {
          toast("만료되었거나 잘못된 주장 링크. 운영진에게 새 링크를 받기.");
          S.tab = "mhome";
        } else toast(`${team(S.sessions[sid], myTeam(S.sessions[sid])).name} 주장으로 드래프트에 참여함.`);
      }
      if (key === "sessions" && S.tab === "notice" && S.admin) S.schedImg = {};
      if (key === "sessions" && S.sid && (S.tab === "notice" || S.sub === "poster")) {
        clearTimeout(posterT);
        posterT = setTimeout(refreshPoster, 300);
      }
      renderSoon();
    }, null, onErr);
  };
  guardTest();
  vtWrap();
  sub("players", "players");
  sub("sessions", "sessions");
  const CUT = (() => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() - 90);
    return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  })();
  S.cut = CUT;
  {
    let first = true;
    S.store.watchCol("matches", (docs) => {
      const o = { ...S.oldMatches || {} };
      docs.forEach((d) => {
        const { id, ...rest } = d;
        o[id] = rest;
      });
      if (S.vt) Object.assign(o, S.vt.m);
      S.matches = o;
      if (first) {
        first = false;
        S.ready++;
        if (S.ready === 3) {
          setTimeout(maybeSeed, 300);
          verifyAuth();
          syncClock();
          setInterval(syncClock, 5 * 60 * 1e3);
        }
      }
      renderSoon();
    }, { where: [["session", ">=", CUT]] }, onErr);
  }
  S.store.watchCol("meta", (docs) => {
    const o = {};
    docs.forEach((d) => {
      const { id, ...r } = d;
      o[id] = r;
    });
    S.meta = o;
    try {
      const L = Object.keys(o).filter((k) => /^bootbg(_\d+)?$/.test(k)).sort().map((k) => o[k]?.img).filter(Boolean).slice(0, 5);
      const js = JSON.stringify(L);
      if (L.length) {
        if (localStorage.getItem("wf:bootbgs") !== js) localStorage.setItem("wf:bootbgs", js);
      } else localStorage.removeItem("wf:bootbgs");
      localStorage.removeItem("wf:bootbg");
    } catch {
    }
    if (S.tab === "notice" && S.admin) {
      S.schedImg = {};
      refreshSchedule();
    }
  }, null, () => {
  });
  S.store.watchCol("events", (docs) => {
    const o = { ...S.oldEvents || {} };
    docs.forEach((d) => {
      const { id, ...rest } = d;
      o[id] = rest;
    });
    if (S.vt) Object.assign(o, S.vt.e);
    S.events = o;
    renderSoon();
  }, { where: [["session", ">=", S.cut]] }, onErr);
  if (!IS_ARTIFACT && "serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register(WF_BASE + "sw.js", { updateViaCache: "none", scope: WF_BASE }).then((r) => r.update()).catch(() => {
  });
})();
document.addEventListener("touchmove", (e) => {
  if (e.touches.length > 1 || e.scale && e.scale !== 1) e.preventDefault();
}, { passive: false });
["gesturestart", "gesturechange", "gestureend"].forEach((t2) => document.addEventListener(t2, (e) => e.preventDefault(), { passive: false }));
window.addEventListener("wheel", (e) => {
  if (e.ctrlKey) e.preventDefault();
}, { passive: false });
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && ["+", "-", "=", "0", "_"].includes(e.key)) e.preventDefault();
});
