/* 크리스마스 눈: 원근감(가까운 눈은 크고 빠르고 흐리게, 먼 눈은 작고 느리게) + 무작위 흔들림 · 바람. html.xmas일 때만 돌아가요 */
(function () {
  var cv, cx, W = 0, H = 0, DPR = 1, F = [], raf = 0, last = 0, wind = 0, windT = 0, t0 = 0;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a, b) { return a + Math.random() * (b - a) }
  function make(top) {
    var z = Math.pow(Math.random(), 1.8); // 0=멀리 1=가까이 — 먼 눈이 훨씬 많게
    return { x: rnd(-20, W + 20), y: top ? rnd(-H * 0.2, -10) : rnd(-10, H), z: z,
      r: 0.6 + z * z * 3.6, vy: 14 + z * 62 + rnd(-4, 6), a: 0.35 + z * 0.55,
      ph: rnd(0, 6.28), sw: rnd(0.4, 1.4) * (0.6 + z), fq: rnd(0.4, 1.3), blur: z > 0.82 };
  }
  function size() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var n = Math.round(Math.min(260, Math.max(100, W * H / 3200))); while (F.length < n) F.push(make(false)); F.length = n }
  function frame(t) {
    raf = requestAnimationFrame(frame); var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; var s = (t - t0) / 1000;
    if (t > windT) { wind = rnd(-18, 18); windT = t + rnd(4000, 9000) } // 가끔 바람 방향이 바뀌어요
    cx.clearRect(0, 0, W, H);
    for (var i = 0; i < F.length; i++) { var f = F[i];
      f.y += f.vy * dt; f.x += (Math.sin(s * f.fq + f.ph) * 22 * f.sw + wind * (0.3 + f.z)) * dt;
      if (f.y > H + 10 || f.x < -30 || f.x > W + 30) { F[i] = make(true); continue }
      if (f.blur) { var g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8); g.addColorStop(0, 'rgba(255,255,255,' + f.a * 0.9 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(f.x, f.y, f.r * 1.8, 0, 6.283); cx.fill() }
      else { cx.fillStyle = 'rgba(255,255,255,' + f.a + ')'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill() } }
  }
  function drawStill() { cx.clearRect(0, 0, W, H); F.forEach(function (f) { cx.fillStyle = 'rgba(255,255,255,' + f.a * 0.8 + ')'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill() }) }
  function on() { return document.documentElement.classList.contains('xmas') }
  function start() { if (!cv) { cv = document.createElement('canvas'); cv.id = 'xsnow'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); cx = cv.getContext('2d'); size(); addEventListener('resize', size) }
    if (RM) { drawStill(); return } if (!raf && !document.hidden) { last = 0; t0 = performance.now(); raf = requestAnimationFrame(frame) } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0 }
  function sync() { if (on()) start(); else { stop(); if (cx) cx.clearRect(0, 0, W, H) } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else sync() });
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  if (document.body) sync(); else document.addEventListener('DOMContentLoaded', sync);
})();
