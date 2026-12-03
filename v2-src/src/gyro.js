// 배경 패럴랙스: 휴대폰 기울기(자이로) 또는 마우스 위치 → html의 --tx/--ty (-1~1)
const R = document.documentElement;
const t = { x: 0, y: 0 }; let raf = 0, gyro = false;
const push = () => { raf = 0; R.style.setProperty('--tx', t.x.toFixed(3)); R.style.setProperty('--ty', t.y.toFixed(3)) };
const set = (x, y) => { t.x = Math.max(-1, Math.min(1, x)); t.y = Math.max(-1, Math.min(1, y)); if (!raf) raf = requestAnimationFrame(push) };
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; gyro = true; set(e.gamma / 30, (e.beta - 45) / 30) }, { passive: true });
  addEventListener('pointermove', e => { if (gyro || e.pointerType !== 'mouse') return; set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1) }, { passive: true });
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === 'function') addEventListener('pointerdown', () => D.requestPermission().catch(() => {}), { once: true });
}
