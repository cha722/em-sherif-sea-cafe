/* Rings from the Sea Café emblem become water, a porthole opens into the room, and a shoal swims past. */
(() => {
  document.querySelectorAll('.tilegrid button').forEach(b => b.addEventListener('click', () => b.classList.toggle('flip')));
  const { $, calm, clamp, mix, ease, phone } = M, stage = $('.stage');
  if (calm) return;
  const fit = c => { const d = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2), w = c.clientWidth, h = c.clientHeight; c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g, w, h }; };
  if (stage) {
    const water = $('canvas', stage), pic = $('.pic', stage), pen = $('.pen', stage), hint = $('.hint', stage), drops = []; let v, lx = 0, ly = 0;
    const size = () => { if (!v || v.w !== water.clientWidth || v.h !== water.clientHeight) v = fit(water); }; M.resize.push(size); size();
    stage.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - lx, e.clientY - ly) > 70 && drops.length < 14) { lx = e.clientX; ly = e.clientY; drops.push([lx, ly, performance.now()]); } });
    stage.addEventListener('pointerdown', e => drops.push([e.clientX, e.clientY, performance.now()]));
    const ring = (x, y, r, w, a, now, wob) => { if (r <= 0 || a <= 0) return; const { g } = v; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 72; i++) { const t = i / 72 * 6.2832, q = r + wob * (Math.sin(t * 3 + now / 900) + Math.sin(t * 5 - now / 1300) * .7); const px = x + Math.cos(t) * q, py = y + Math.sin(t) * q; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.stroke(); };
    const born = performance.now();
    M.each(now => {
      if (!M.near($('.open'))) return;
      const { g, w, h } = v, p = M.p, cx = w / 2, cy = h * .48, far = Math.hypot(w, h) / 2 + 60, inner = pen.clientWidth * (phone ? .66 : .72), age = now - born, open = ease(clamp((p - .08) / .56)), R = open * far * 1.12;
      g.clearRect(0, 0, w, h); g.strokeStyle = '#183861';
      if (R < far) {
        // the emblem draws itself, then keeps sending rings outwards
        const n = 9, beat = 1500;
        for (let i = 0; i < n; i++) { const k = ((age / beat + i) % n) / n; if (age < i * 0 + (1 - k) * 0) continue; const r = inner + k * (far - inner), born2 = clamp((age / 1400) - k * 1.4); ring(cx, cy, Math.max(r, R), i % 2 ? 2 : 8 * (1 - k * .5), (1 - k) * .8 * born2 * (k < .05 ? k * 20 : 1), now, 2 + k * 13); }
        for (let i = drops.length - 1; i >= 0; i--) { const [x, y, t] = drops[i], k = (now - t) / 1900; if (k > 1) { drops.splice(i, 1); continue; } g.strokeStyle = '#5f86b8'; ring(x, y, k * 110, 1.6, (1 - k) * .7, now, 1.5); ring(x, y, k * 66, 1, (1 - k) * .6, now, 1); g.strokeStyle = '#183861'; }
      }
      if (R > 0 && R < far * 1.1) { ring(cx, cy, R + 5, 12, 1, now, 0); ring(cx, cy, R + 26, 3, 1, now, 0); ring(cx, cy, R + 46, 7, 1, now, 0); }
      g.globalAlpha = 1;
      pic.style.clipPath = `circle(${R}px at 50% 48%)`; pic.firstElementChild.style.transform = `scale(${1.3 - open * .24}) rotate(${(1 - open) * 5}deg)`;
      pen.style.opacity = 1 - clamp((p - .07) / .1); pen.style.transform = `scale(${1 - clamp(p * 2.4) * .4})`; hint.style.opacity = 1 - clamp(p * 12);
    });
  }
  const sea = $('#shoal'); if (!sea) return;
  M.track(sea.parentElement); let s = fit(sea), mx = -999, my = -999; const N = phone ? 22 : 60;
  const fish = Array.from({ length: N }, (_, i) => ({ x: Math.random() * s.w, y: Math.random() * s.h, a: Math.random() * 6.3, z: .55 + (i * 37 % 10) / 14, s: 1 }));
  M.resize.push(() => { if (sea.clientWidth !== s.w || sea.clientHeight !== s.h) s = fit(sea); });
  sea.parentElement.addEventListener('pointermove', e => { const r = sea.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }); sea.parentElement.addEventListener('pointerleave', () => { mx = my = -999; });
  const body = new Path2D('M26 0C16-9 0-10-14-2L-25-9C-22-3-22 3-25 9L-14 2C0 10 16 9 26 0Z');
  M.each((now, dt) => {
    if (!M.near(sea.parentElement)) return;
    const { g, w, h } = s, f = dt / 16; g.clearRect(0, 0, w, h);
    const gx = w * (.5 + Math.cos(now / 5200) * .42), gy = h * (.3 + Math.sin(now / 3700) * .2);  // the shoal follows a slow figure of eight
    for (const o of fish) {
      let vx = Math.cos(o.a), vy = Math.sin(o.a), dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy) || 1; vx += dx / d * .05 * Math.min(1, d / 160); vy += dy / d * .05 * Math.min(1, d / 160);
      for (const q of fish) { if (q === o) continue; const ex = o.x - q.x, ey = o.y - q.y, k = ex * ex + ey * ey; if (k < 1300) { vx += ex / (k + 60) * 1.5; vy += ey / (k + 60) * 1.5; } else if (k < 9000) { vx += Math.cos(q.a) * .006; vy += Math.sin(q.a) * .006; } }
      const ex = o.x - mx, ey = o.y - my, k = Math.hypot(ex, ey); if (k < 170) { vx += ex / k * .32; vy += ey / k * .32; o.s = 2.9; }
      o.s += (1 - o.s) * .03 * f; o.a = Math.atan2(vy, vx); const sp = 1.9 * o.z * o.s * f; o.x += Math.cos(o.a) * sp; o.y += Math.sin(o.a) * sp;
      g.save(); g.translate(o.x, o.y); g.rotate(o.a + Math.sin(now / 120 * o.s + o.z * 40) * .1); g.scale(o.z, o.z * (Math.cos(o.a) < 0 ? -1 : 1)); g.globalAlpha = (.28 + o.z * .5) * (1 - .72 * ease(clamp((o.y / h - .46) / .12))); g.fillStyle = '#92b5df'; g.fill(body); g.fillStyle = '#183861'; g.beginPath(); g.arc(17, -2, 1.7, 0, 7); g.fill(); g.strokeStyle = '#183861'; g.lineWidth = 1.4; g.beginPath(); g.arc(4, 0, 8, -.8, .8); g.moveTo(-2, -5); g.arc(-4, 0, 7, -.7, .7); g.stroke(); g.restore();
    }
  });
})();
