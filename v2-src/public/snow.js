/* v2 크리스마스 눈: 원근감 + 흔들림 · 바람. html.xmas일 때만.
   가까운 눈(z>0.5)은 유리판 앞(#xsnow, 선명), 먼 눈은 유리판 뒤(#xsnow-b, 부드럽게 번져 유리 너머로 흐리게) */
(function () {
  var cf, cb, xf, xb, W = 0, H = 0, DPR = 1, F = [], raf = 0, last = 0, wind = 0, windT = 0, t0 = 0, NEAR = 0.5;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a, b) { return a + Math.random() * (b - a) }
  function make(top) {
    var z = Math.pow(Math.random(), 1.8); // 0=멀리 1=가까이 — 먼 눈이 훨씬 많게
    return { x: rnd(-20, W + 20), y: top ? rnd(-H * 0.2, -10) : rnd(-10, H), z: z,
      r: 0.6 + z * z * 3.6, vy: 14 + z * 62 + rnd(-4, 6), a: 0.35 + z * 0.55,
      ph: rnd(0, 6.28), sw: rnd(0.4, 1.4) * (0.6 + z), fq: rnd(0.4, 1.3) };
  }
  function fit(cv, cx) { cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0) }
  function size() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; fit(cf, xf); fit(cb, xb);
    var n = Math.round(Math.min(260, Math.max(100, W * H / 3200))); while (F.length < n) F.push(make(false)); F.length = n }
  function dot(f, still) {
    if (f.z > NEAR) { xf.fillStyle = 'rgba(255,255,255,' + Math.min(1, f.a + 0.15) + ')'; xf.beginPath(); xf.arc(f.x, f.y, f.r, 0, 6.283); xf.fill(); return }
    if (still) { xb.fillStyle = 'rgba(255,255,255,' + f.a * 0.8 + ')'; xb.beginPath(); xb.arc(f.x, f.y, f.r, 0, 6.283); xb.fill(); return }
    var R = f.r * 1.7 + 0.6, g = xb.createRadialGradient(f.x, f.y, 0, f.x, f.y, R);
    g.addColorStop(0, 'rgba(255,255,255,' + Math.min(1, f.a * 1.25) + ')'); g.addColorStop(0.55, 'rgba(255,255,255,' + f.a * 0.7 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    xb.fillStyle = g; xb.beginPath(); xb.arc(f.x, f.y, R, 0, 6.283); xb.fill()
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; var s = (t - t0) / 1000;
    if (t > windT) { wind = rnd(-18, 18); windT = t + rnd(4000, 9000) }
    xf.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H);
    for (var i = 0; i < F.length; i++) { var f = F[i];
      f.y += f.vy * dt; f.x += (Math.sin(s * f.fq + f.ph) * 22 * f.sw + wind * (0.3 + f.z)) * dt;
      if (f.y > H + 10 || f.x < -30 || f.x > W + 30) { F[i] = make(true); continue }
      dot(f) }
  }
  function on() { return document.documentElement.classList.contains('xmas') }
  function mk(id) { var c = document.createElement('canvas'); c.id = id; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c }
  function start() { if (!cf) { cb = mk('xsnow-b'); cf = mk('xsnow'); xb = cb.getContext('2d'); xf = cf.getContext('2d'); size(); addEventListener('resize', size) }
    if (RM) { xf.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H); F.forEach(function (f) { dot(f, true) }); return }
    if (!raf && !document.hidden) { last = 0; t0 = performance.now(); raf = requestAnimationFrame(frame) } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0 }
  function sync() { if (on()) start(); else { stop(); if (xf) { xf.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H) } } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else sync() });
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  if (document.body) sync(); else document.addEventListener('DOMContentLoaded', sync);
})();
