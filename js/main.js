{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* System design entries, rendered from js/systems.js */
  const list = $('#system-list');
  const systems = window.SYSTEMS || [];
  list.innerHTML = systems.map((s, i) => `
    <article class="sys reveal" aria-labelledby="sys-${esc(s.id)}">
      <div class="sys-head">
        <div>
          <h3 id="sys-${esc(s.id)}">${esc(s.title)}</h3>
          <p>${esc(s.tagline)}</p>
        </div>
        <a class="repo" href="${esc(s.repo)}" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>
          View on GitHub
        </a>
      </div>
      <div class="usecase">
        <p class="feature-label">Business use case</p>
        <p>${esc(s.useCase)}</p>
      </div>
      <button class="diagram" type="button" data-open="${i}" aria-label="Open the ${esc(s.title)} architecture diagram to zoom and pan">
        <img src="${esc(s.image.inline)}" alt="${esc(s.alt)}" width="${s.image.width}" height="${s.image.height}" loading="lazy" decoding="async">
        <span class="diagram-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>Open and zoom</span>
      </button>
      <button class="more-btn" type="button" aria-expanded="false" aria-controls="det-${esc(s.id)}">
        <span>See the architecture breakdown</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <div class="details" id="det-${esc(s.id)}" inert>
      <div class="details-inner">
      <div class="sys-grid">
        <div class="parts">
          <h4>Architecture breakdown</h4>
          ${s.parts.map(([k, v]) => `<div class="part"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}
        </div>
        <div class="impact">
          <h4>Measured impact</h4>
          ${s.impact.map(([n, l]) => `<div><strong>${esc(n)}</strong><span>${esc(l)}</span></div>`).join('')}
        </div>
      </div>
      </div>
      </div>
    </article>`).join('');

  /* Mobile menu */
  const menuBtn = $('.menu-btn');
  const menu = $('#menu');
  const setMenu = (open) => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? 'Close' : 'Menu'; };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  document.addEventListener('click', (e) => { if (menu.classList.contains('open') && !e.target.closest('.nav')) setMenu(false); });

  /* Current section in the nav */
  const links = $$('#menu a');
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => { if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id], footer[id]').forEach((s) => sectionObs.observe(s));

  /* Count up */
  const countUp = (el) => {
    const end = +el.dataset.count;
    if (reduce.matches || !end) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1200;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };

  /* Terminal typing */
  const typeTerm = (term) => {
    const lines = $$('.term-lines p', term);
    if (reduce.matches) return;
    lines.forEach((l) => { l.style.visibility = 'hidden'; });
    lines.forEach((l, i) => setTimeout(() => { l.style.visibility = 'visible'; }, 350 + i * 420));
  };

  /* Reveal on scroll */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(countUp);
      if (en.target.classList.contains('term')) typeTerm(en.target);
      revealObs.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => revealObs.observe(el));
  $$('.hero [data-count]').forEach(countUp);

  /* Portrait tilt and the 3D layers follow the pointer */
  const follow = (el, target, xVar, yVar, max) => {
    el.addEventListener('pointermove', (e) => {
      if (reduce.matches || !finePointer.matches) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      target.style.setProperty(xVar, (-py * max).toFixed(2) + 'deg');
      target.style.setProperty(yVar, (px * max * 1.2).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', () => { target.style.setProperty(xVar, '0deg'); target.style.setProperty(yVar, '0deg'); });
  };
  const stage = $('[data-tilt]');
  if (stage) follow(stage, $('.portrait-rig', stage), '--rx', '--ry', 10);
  const layers = $('[data-layers]');
  if (layers) follow(layers, $('.layers-tilt', layers), '--lx', '--ly', 16);

  /* Copy email */
  $$('[data-copy]').forEach((btn) => {
    const label = $('span', btn);
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        label.textContent = 'Copied';
      } catch (e) {
        label.textContent = btn.dataset.copy;
      }
      setTimeout(() => { label.textContent = 'Copy email'; }, 2200);
    });
  });

  /* Local time in India */
  const clock = $('[data-clock]');
  const tick = () => {
    try { clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) + ' in India'; } catch (e) {}
  };
  tick(); setInterval(tick, 30000);

  /* Diagram viewer: whole diagram first, then zoom, pan, pinch, wheel and keys */
  const viewer = $('#viewer');
  const vStage = $('.viewer-stage', viewer);
  const vImg = $('.viewer-img', viewer);
  const vTitle = $('#viewer-title');
  const vPct = $('.zoom-pct', viewer);
  const MAX = 8;
  let s = 1, x = 0, y = 0, lastFocus = null, lastTap = 0;
  const pts = new Map();

  const apply = (ease) => {
    vImg.classList.toggle('ease', !!ease && !reduce.matches);
    vImg.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    vPct.textContent = Math.round(s * 100) + '%';
    vStage.classList.toggle('zoomed', s > 1);
  };
  const clamp = () => {
    s = Math.min(MAX, Math.max(1, s));
    if (s === 1) { x = 0; y = 0; return; }
    const mx = (s - 1) * vStage.clientWidth / 2, my = (s - 1) * vStage.clientHeight / 2;
    x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y));
  };
  const zoomAt = (next, cx, cy, ease) => {
    const r = vStage.getBoundingClientRect();
    const px = cx == null ? 0 : cx - (r.left + r.width / 2);
    const py = cy == null ? 0 : cy - (r.top + r.height / 2);
    const k = Math.min(MAX, Math.max(1, next)) / s;
    x = px - (px - x) * k; y = py - (py - y) * k; s *= k;
    clamp(); apply(ease);
  };
  const fit = () => { s = 1; x = 0; y = 0; apply(true); };

  const open = (i) => {
    const sys = systems[i];
    if (!sys) return;
    lastFocus = document.activeElement;
    vTitle.textContent = sys.title;
    vImg.alt = sys.alt;
    vImg.src = sys.image.inline;
    const hi = new Image();
    hi.onload = () => { if (vTitle.textContent === sys.title) vImg.src = sys.image.full; };
    hi.src = sys.image.full;
    viewer.hidden = false;
    document.body.style.overflow = 'hidden';
    s = 1; x = 0; y = 0; apply(false);
    vStage.focus({ preventScroll: true });
  };
  const close = () => {
    viewer.hidden = true;
    document.body.style.overflow = '';
    pts.clear();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };

  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) { open(+b.dataset.open); return; }
    const m = e.target.closest('.more-btn');
    if (!m) return;
    const panel = document.getElementById(m.getAttribute('aria-controls'));
    const isOpen = m.getAttribute('aria-expanded') === 'true';
    m.setAttribute('aria-expanded', String(!isOpen));
    $('span', m).textContent = isOpen ? 'See the architecture breakdown' : 'Show less';
    panel.classList.toggle('open', !isOpen);
    panel.inert = isOpen;
    if (isOpen) m.closest('.sys').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'nearest' });
  });
  viewer.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'in') zoomAt(s * 1.5, null, null, true);
    else if (a === 'out') zoomAt(s / 1.5, null, null, true);
    else if (a === 'fit') fit();
    else if (a === 'close') close();
  });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === '+' || e.key === '=') zoomAt(s * 1.5, null, null, true);
    else if (e.key === '-' || e.key === '_') zoomAt(s / 1.5, null, null, true);
    else if (e.key === '0') fit();
    else if (e.key.startsWith('Arrow') && s > 1 && e.target === vStage) {
      e.preventDefault();
      const d = 60;
      if (e.key === 'ArrowLeft') x += d; if (e.key === 'ArrowRight') x -= d;
      if (e.key === 'ArrowUp') y += d; if (e.key === 'ArrowDown') y -= d;
      clamp(); apply(true);
    } else if (e.key === 'Tab') {
      const f = $$('button, [tabindex="0"]', viewer);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  vStage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    zoomAt(s * Math.exp(-delta * 0.0015), e.clientX, e.clientY, false);
  }, { passive: false });
  vStage.addEventListener('dblclick', (e) => zoomAt(s >= MAX ? 1 : s * 2, e.clientX, e.clientY, true));
  vStage.addEventListener('pointerdown', (e) => {
    vStage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    vStage.classList.add('dragging');
    if (e.pointerType === 'touch' && pts.size === 1) {
      const now = Date.now();
      if (now - lastTap < 300) zoomAt(s > 1 ? 1 : 2.5, e.clientX, e.clientY, true);
      lastTap = now;
    }
  });
  vStage.addEventListener('pointermove', (e) => {
    const prev = pts.get(e.pointerId);
    if (!prev) return;
    if (pts.size === 1) {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (s > 1) { x += e.clientX - prev.x; y += e.clientY - prev.y; clamp(); apply(false); }
      return;
    }
    const other = [...pts.entries()].find(([id]) => id !== e.pointerId)[1];
    const d0 = Math.hypot(prev.x - other.x, prev.y - other.y);
    const d1 = Math.hypot(e.clientX - other.x, e.clientY - other.y);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (d0 > 0) zoomAt(s * (d1 / d0), (e.clientX + other.x) / 2, (e.clientY + other.y) / 2, false);
  });
  const up = (e) => { pts.delete(e.pointerId); if (!pts.size) vStage.classList.remove('dragging'); };
  vStage.addEventListener('pointerup', up);
  vStage.addEventListener('pointercancel', up);
  window.addEventListener('resize', () => { if (!viewer.hidden) { clamp(); apply(false); } });
}
