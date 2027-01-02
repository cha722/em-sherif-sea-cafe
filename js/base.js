/* Shared motion: smooth scrolling, reveals, handwritten logo, gallery, locations. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = !document.documentElement.classList.contains('js');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const follow = (a, b, dt, tau = 80) => Math.abs(b - a) < .00005 ? b : a + (b - a) * (1 - Math.exp(-dt / tau));
  const M = window.M = { $, all, calm, clamp, mix, ease, follow, phone: matchMedia('(max-width: 860px)').matches, mouse: { x: 0, y: 0 } };

  const burger = $('#burger'), nav = $('.top nav');
  const menu = on => { burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'Close navigation' : 'Open navigation'); nav.classList.toggle('show', on); document.body.style.overflow = on ? 'hidden' : ''; };
  burger.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  // Locations
  const cities = all('.cities a');
  const pick = M.pick = a => { cities.forEach(c => c === a ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current')); all('.place').forEach(p => p.classList.toggle('on', `#${p.id}` === a.getAttribute('href'))); };
  cities.forEach(a => a.addEventListener('click', e => { if (calm) return; e.preventDefault(); pick(a); a.parentElement.scrollTo({ left: a.offsetLeft - a.parentElement.offsetLeft - 20, behavior: 'smooth' }); }));
  if (cities[0]) pick(cities[0]);

  const reel = $('.reel'), go = d => reel.scrollBy({ left: d * innerWidth * .6, behavior: calm ? 'auto' : 'smooth' });
  $('#prev')?.addEventListener('click', () => go(-1)); $('#next')?.addEventListener('click', () => go(1));
  const top = $('.top'), open = $('.open');
  // Fonts change the height of a page, so settle on the linked section once they are in
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (target) { let moved = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { moved = true; }, { once: true, passive: true })); addEventListener('load', () => document.fonts.ready.then(() => [60, 500, 1200].forEach(ms => setTimeout(() => { if (!moved) target.scrollIntoView({ behavior: 'instant' }); }, ms)))); }
  if (calm) { top.classList.add('solid'); return; }

  if (window.Lenis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const lenis = window.lenis = new Lenis({ lerp: .1, autoRaf: true });
    const spot = el => el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    document.addEventListener('click', e => {
      const h = e.target.closest('a[href^="#"]')?.getAttribute('href'), el = h?.length > 1 && document.getElementById(h.slice(1));
      if (!el || e.defaultPrevented) return;
      e.preventDefault();
      const land = n => lenis.scrollTo(spot(el), { onComplete: () => { if (n && Math.abs(spot(el) - scrollY) > 4) land(n - 1); } }); land(2);
    });
  }

  // The pen travels along the calligraphy
  const PEN = window.PEN;
  const write = el => {
    el.classList.add('go');
    const svg = $('svg', el), w = svg.clientWidth, d = Math.min(devicePixelRatio || 1, 2), k = w / 1518, pad = 12;
    const color = getComputedStyle(el).color, sheet = () => { const c = document.createElement('canvas'); c.width = Math.ceil((w + pad * 2) * d); c.height = Math.ceil((404 * k + pad * 2) * d); const g = c.getContext('2d'); g.setTransform(k * d, 0, 0, k * d, pad * d, pad * d); return [c, g]; };
    const [word, a] = sheet(), [ink, b] = sheet(), [show, g] = sheet();
    a.fillStyle = color; all('.ar path', svg).forEach(p => a.fill(new Path2D(p.getAttribute('d')), 'evenodd'));
    show.style.cssText = `left:${-pad}px;top:${-pad}px;width:${w + pad * 2}px;height:${404 * k + pad * 2}px`; el.append(show);
    const born = performance.now(); let n = 0;
    const step = now => {
      const t = (now - born) / 2700, at = 1000 * (1 - (1 - clamp(t)) ** 1.35);
      b.beginPath(); for (; n < PEN.length && PEN[n] <= at; n += 4) { b.moveTo(PEN[n + 1] + PEN[n + 3], PEN[n + 2]); b.arc(PEN[n + 1], PEN[n + 2], PEN[n + 3], 0, 6.3); } b.fill();
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(word, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(ink, 0, 0); g.restore();
      g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#b39152';
      for (let i = n - 4; i >= 0 && at - PEN[i] < 70; i -= 4) { g.globalAlpha = (1 - (at - PEN[i]) / 70) * .5; g.beginPath(); g.arc(PEN[i + 1], PEN[i + 2], PEN[i + 3], 0, 6.3); g.fill(); } g.restore();
      if (t < 1.08) requestAnimationFrame(step); else { el.classList.add('done'); show.remove(); }
    };
    requestAnimationFrame(step);
  };

  const see = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; see.unobserve(e.target); e.target.classList.add('in'); if (e.target.matches('.pen')) write(e.target); }), { rootMargin: '0px 0px -2% 0px' });
  document.fonts.ready.then(() => all('h2, .rv, .shot, .pen, [data-see]').forEach(el => see.observe(el)));

  const words = all('.read').map(p => { const w = p.textContent.split(' '); p.innerHTML = ''; p.append(...w.flatMap(x => { const s = document.createElement('span'); s.textContent = x; return [s, ' ']; })); return { p, s: all('span', p), n: -1 }; });
  const shots = all('.shot').map(el => ({ el, img: $('img', el), at: .5 })), frames = reel ? all('figure', reel).map(el => ({ el, img: $('img', el) })) : [];
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { M.mouse.x = e.clientX / innerWidth - .5; M.mouse.y = e.clientY / innerHeight - .5; } }, { passive: true });
  let tug = null, fling = 0;
  reel?.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; tug = { x: e.clientX, t: performance.now() }; fling = 0; reel.classList.add('drag'); reel.setPointerCapture(e.pointerId); e.preventDefault(); });
  reel?.addEventListener('pointermove', e => { if (!tug) return; const t = performance.now(), d = e.clientX - tug.x; reel.scrollLeft -= d; fling = mix(fling, -d / Math.max(1, t - tug.t), .4); tug = { x: e.clientX, t }; });
  ['pointerup', 'pointercancel'].forEach(n => reel?.addEventListener(n, () => { tug = null; }));

  // Measure once per layout, never inside the loop
  const box = new Map(), tracked = new Set([...words.map(w => w.p), ...shots.map(s => s.el), reel, open].filter(Boolean)), frame = [];
  const measure = () => { M.w = document.documentElement.clientWidth; M.h = innerHeight; tracked.forEach(el => { const r = el.getBoundingClientRect(); box.set(el, { top: r.top + scrollY, h: r.height }); }); frames.forEach(f => { f.mid = f.el.offsetLeft + f.el.offsetWidth / 2; }); M.resize?.forEach(f => f()); };
  M.resize = []; M.each = f => frame.push(f); M.track = el => { tracked.add(el); const r = el.getBoundingClientRect(); box.set(el, { top: r.top + scrollY, h: r.height }); };
  M.near = (el, pad = 0) => { const b = box.get(el); return b && b.top - pad < M.y + M.h && b.top + b.h + pad > M.y; };
  M.through = el => { const b = box.get(el); return clamp((M.y - b.top) / Math.max(1, b.h - M.h)); };  // progress of a pinned block
  M.pass = el => { const b = box.get(el); return clamp((M.y + M.h - b.top) / (M.h + b.h)); };
  M.y = scrollY; M.p = 0; measure();
  let due; const later = () => { clearTimeout(due); due = setTimeout(measure, 120); };
  new ResizeObserver(later).observe(document.body); addEventListener('resize', later); document.fonts.ready.then(measure);
  let then = performance.now(), last = 0, left = 0;
  const loop = now => {
    const dt = clamp(now - then, 0, 48); then = now; M.y = scrollY; const y = M.y;
    if (open) { M.p = follow(M.p, M.through(open), dt, window.lenis ? 45 : 85); if (M.near(open)) open.classList.toggle('inside', M.p > .74); }
    const deep = open ? box.get(open).top + box.get(open).h * .22 : 40;
    top.classList.toggle('solid', y > deep); if (Math.abs(y - last) > 6) { top.classList.toggle('away', y > last && y > deep); last = y; }
    for (const s of shots) if (M.near(s.el, 60)) { s.at = follow(s.at, M.pass(s.el), dt, 110); s.img.style.transform = `translate3d(0, ${(-12.2 * s.at).toFixed(3)}%, 0)`; }
    for (const o of words) if (M.near(o.p)) { const b = box.get(o.p), n = Math.ceil(clamp((y + M.h * .92 - b.top) / (M.h * .42)) * o.s.length); if (n !== o.n) { o.n = n; o.s.forEach((s, i) => s.classList.toggle('lit', i < n)); } }
    if (reel && M.near(reel)) {
      if (!tug && reel.classList.contains('drag')) { reel.scrollLeft += fling * dt; fling *= Math.exp(-dt / 320); if (Math.abs(fling) < .04) reel.classList.remove('drag'); }
      left = follow(left, reel.scrollLeft, dt, 60);
      for (const f of frames) { const o = (f.mid - left) / M.w - .5; if (Math.abs(o) < 1.1) f.img.style.transform = `translate3d(${(o * -7).toFixed(3)}%, 0, 0) scale(1.15)`; }
    }
    for (const f of frame) f(now, dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
