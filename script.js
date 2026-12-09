/* =========================================================
   Skander Mokeddem — Portfolio · interactions
   ========================================================= */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- nav, progression, menu mobile ---------- */
  const nav = $('#nav'), bar = $('#progress');
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    if (bar) bar.style.width = (p * 100) + '%';
    if (nav) nav.classList.toggle('scrolled', h.scrollTop > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#burger');
  if (burger) {
    burger.addEventListener('click', () => nav.classList.toggle('open'));
    $$('#menu a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  }

  // lien actif
  const links = $$('#menu a[href^="#"]');
  if (links.length) {
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(l => { const t = $(l.getAttribute('href')); if (t) spy.observe(t); });
  }

  /* ---------- apparitions au scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  $$('.reveal, .skill-col, .card, .alt').forEach(el => io.observe(el));

  function countUp(el) {
    const end = +el.dataset.count, t0 = performance.now(), d = 1400;
    const step = t => {
      const k = Math.min(1, (t - t0) / d);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    reduce ? (el.textContent = end) : requestAnimationFrame(step);
  }

  /* ---------- texte tapé ---------- */
  const typed = $('#typed');
  if (typed) {
    const words = ['IA embarquée', 'systèmes embarqués', 'robotique', 'edge AI', 'aéronautique'];
    if (reduce) typed.textContent = words[0];
    else {
      let w = 0, i = 0, del = false;
      const tick = () => {
        const word = words[w];
        typed.textContent = word.slice(0, i);
        if (!del && i === word.length) { del = true; return setTimeout(tick, 1600); }
        if (del && i === 0) { del = false; w = (w + 1) % words.length; }
        i += del ? -1 : 1;
        setTimeout(tick, del ? 40 : 85);
      };
      setTimeout(tick, 900);
    }
  }

  /* ---------- halo qui suit le curseur + reflet des cartes ---------- */
  const halo = $('#halo');
  window.addEventListener('pointermove', e => {
    if (halo) { halo.style.left = e.clientX + 'px'; halo.style.top = e.clientY + 'px'; }
  }, { passive: true });
  $$('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (!reduce) c.style.transform = `perspective(900px) rotateX(${(y / r.height - .5) * -5}deg) rotateY(${(x / r.width - .5) * 5}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  /* ---------- copier l'e-mail ---------- */
  const copy = $('#copy'), toast = $('#toast');
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('mokeddem541@gmail.com'); } catch (_) {}
    toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 1800);
  });

  /* ---------- timeline qui se remplit ---------- */
  const tl = $('#timeline'), fill = $('#tlfill');
  if (tl && fill) {
    const upd = () => {
      const r = tl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
      fill.style.height = (p * 100) + '%';
    };
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- galerie rando : défilement horizontal lié au scroll ---------- */
  const track = $('#hiketrack');
  if (track && !reduce) {
    const sec = $('#hike');
    const upd = () => {
      const r = sec.getBoundingClientRect();
      const p = (innerHeight - r.top) / (innerHeight + r.height);
      const max = Math.max(0, track.scrollWidth - innerWidth + 48);
      track.style.transform = `translateX(${-Math.min(1, Math.max(0, p * 1.4 - .25)) * max}px)`;
    };
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  } else if (track) { track.style.width = 'auto'; track.style.flexWrap = 'wrap'; }

  /* ---------- hero : courbes de niveau animées ---------- */
  const topo = $('#topo');
  if (topo) {
    const ctx = topo.getContext('2d');
    let W, H, t = 0, mx = .5, my = .5;
    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = topo.clientWidth; H = topo.clientHeight;
      topo.width = W * dpr; topo.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(); window.addEventListener('resize', resize);
    topo.parentElement.addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; });
    // relief : somme de sinusoïdes (léger, sans dépendance)
    const hgt = (x, y, t) =>
      Math.sin(x * 2.1 + t * .6) * Math.cos(y * 1.7 - t * .4) +
      .6 * Math.sin(x * 3.7 - y * 2.3 + t * .3) +
      .4 * Math.cos(x * 5.3 + y * 4.1 - t * .5) +
      1.2 * Math.exp(-((x - mx * 6) ** 2 + (y - my * 4) ** 2) / 1.8);
    const levels = 11;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const cs = W < 700 ? 22 : 16, cols = Math.ceil(W / cs) + 1, rows = Math.ceil(H / cs) + 1;
      const v = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
        v[j * cols + i] = hgt(i * cs / W * 6, j * cs / H * 4, t);
      for (let L = 0; L < levels; L++) {
        const th = -2 + L * (4.4 / levels);
        const hot = L === levels - 3;
        ctx.strokeStyle = hot ? 'rgba(255,181,71,.55)' : `rgba(150,180,255,${.06 + L * .012})`;
        ctx.lineWidth = hot ? 1.4 : 1;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
          const a = v[j * cols + i], b = v[j * cols + i + 1], c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
          const x = i * cs, y = j * cs;
          const pts = [];
          const lerp = (p, q) => (th - p) / (q - p);
          if ((a < th) !== (b < th)) pts.push([x + cs * lerp(a, b), y]);
          if ((b < th) !== (c < th)) pts.push([x + cs, y + cs * lerp(b, c)]);
          if ((d < th) !== (c < th)) pts.push([x + cs * lerp(d, c), y + cs]);
          if ((a < th) !== (d < th)) pts.push([x, y + cs * lerp(a, d)]);
          if (pts.length >= 2) { ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); }
          if (pts.length === 4) { ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); }
        }
        ctx.stroke();
      }
    };
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(topo);
    const loop = () => { if (visible) { t += .006; draw(); } requestAnimationFrame(loop); };
    reduce ? draw() : loop();
  }

  /* ---------- simulateur d'odométrie ---------- */
  const sim = $('#sim');
  if (sim) {
    const ctx = sim.getContext('2d');
    let W, H, S; // S = pixels par mètre
    const st = { x: 0, y: 0, th: 0, d: 0, v: 0, w: 0, trail: [] };
    const keys = { up: 0, down: 0, left: 0, right: 0 };
    let script = null;
    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = sim.clientWidth; H = sim.clientHeight;
      sim.width = W * dpr; sim.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = Math.min(W, H) / 3;
    };
    resize(); window.addEventListener('resize', resize);
    const reset = () => { Object.assign(st, { x: 0, y: 0, th: 0, d: 0, v: 0, w: 0, trail: [] }); script = null; };

    // trajectoires scriptées : suite de [vitesse m/s, vitesse angulaire rad/s, durée s]
    const square = [];
    for (let k = 0; k < 4; k++) square.push([.5, 0, 2], [0, Math.PI / 2, 1]);
    const slalom = [];
    for (let k = 0; k < 6; k++) slalom.push([.45, (k % 2 ? -1 : 1) * 1.6, 1.4]);
    const run = seq => { reset(); script = { seq, i: 0, t: 0 }; };
    $('#sq').onclick = () => run(square);
    $('#sl').onclick = () => run(slalom);
    $('#rs').onclick = reset;

    const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    let simVisible = false;
    new IntersectionObserver(([e]) => { simVisible = e.isIntersecting; }).observe(sim);
    addEventListener('keydown', e => { if (simVisible && map[e.key]) { keys[map[e.key]] = 1; script = null; e.preventDefault(); } });
    addEventListener('keyup', e => { if (map[e.key]) keys[map[e.key]] = 0; });
    $$('.pad button').forEach(b => {
      const k = b.dataset.k;
      const on = e => { e.preventDefault(); keys[k] = 1; b.classList.add('on'); script = null; };
      const off = () => { keys[k] = 0; b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off);
    });

    const rx = $('#rx'), ry = $('#ry'), rt = $('#rt'), rd = $('#rd');
    let last = performance.now();
    const frame = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      let v = 0, w = 0;
      if (script) {
        const [sv, sw, dur] = script.seq[script.i];
        v = sv; w = sw; script.t += dt;
        if (script.t >= dur) { script.t = 0; script.i++; if (script.i >= script.seq.length) script = null; }
      } else {
        v = (keys.up - keys.down) * .6; w = (keys.left - keys.right) * 2.2;
      }
      st.v += (v - st.v) * .2; st.w += (w - st.w) * .2;
      st.th += st.w * dt;
      const dx = Math.cos(st.th) * st.v * dt, dy = Math.sin(st.th) * st.v * dt;
      st.x += dx; st.y += dy; st.d += Math.hypot(dx, dy);
      if (Math.hypot(dx, dy) > 0.0005) { st.trail.push([st.x, st.y]); if (st.trail.length > 1500) st.trail.shift(); }
      // garde le rover dans le cadre
      const lim = Math.max(W, H) / S / 2 - .1;
      if (Math.abs(st.x) > lim || Math.abs(st.y) > lim) { st.x = Math.max(-lim, Math.min(lim, st.x)); st.y = Math.max(-lim, Math.min(lim, st.y)); }

      // dessin
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;
      ctx.strokeStyle = 'rgba(150,180,255,.07)'; ctx.lineWidth = 1;
      for (let g = -6; g <= 6; g++) {
        ctx.beginPath(); ctx.moveTo(cx + g * S * .5, 0); ctx.lineTo(cx + g * S * .5, H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, cy + g * S * .5); ctx.lineTo(W, cy + g * S * .5); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(94,224,255,.5)'; ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText('0,0', cx + 6, cy - 6);
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
      if (st.trail.length > 1) {
        ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 2; ctx.shadowColor = '#ffb547'; ctx.shadowBlur = 8;
        ctx.beginPath();
        st.trail.forEach(([x, y], i) => { const px = cx + x * S, py = cy - y * S; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
        ctx.stroke(); ctx.shadowBlur = 0;
      }
      // rover
      ctx.save(); ctx.translate(cx + st.x * S, cy - st.y * S); ctx.rotate(-st.th);
      ctx.fillStyle = '#e8edf7'; ctx.fillRect(-14, -10, 28, 20);
      ctx.fillStyle = '#ffb547'; ctx.fillRect(-16, -13, 8, 4); ctx.fillRect(8, -13, 8, 4); ctx.fillRect(-16, 9, 8, 4); ctx.fillRect(8, 9, 8, 4);
      ctx.fillStyle = '#070b14'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(4, -5); ctx.lineTo(4, 5); ctx.fill();
      ctx.restore();

      rx.textContent = (st.x >= 0 ? '+' : '') + st.x.toFixed(2) + ' m';
      ry.textContent = (st.y >= 0 ? '+' : '') + st.y.toFixed(2) + ' m';
      rt.textContent = (((st.th * 180 / Math.PI) % 360 + 360) % 360).toFixed(0) + '°';
      rd.textContent = st.d.toFixed(2) + ' m';
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
})();
