/* Shared helpers, the words on the table, and the copy button. */
window.K = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const both = (t) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const out = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const mix = (a, b, t) => a + (b - a) * t;
  const el = (tag, attr = {}, ...kids) => {
    const svg = /^(svg|path|circle|rect|line|g|text|polygon|defs|clipPath|ellipse|polyline)$/.test(tag);
    const n = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attr)) { if (v === false || v == null) continue; if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat()) if (c != null) n.append(c);
    return n;
  };
  /* Once, when the element is well in view. */
  const seen = (node, cb, share = .35) => {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); cb(); } }, { threshold: share });
    io.observe(node);
  };
  /* An observer whose margin also works when the page sits inside a frame. */
  const watch = (node, cb, rootMargin) => {
    let io; const f = (es) => cb(es[es.length - 1].isIntersecting, io);
    try { io = new IntersectionObserver(f, { root: document, rootMargin }); } catch (e) { io = new IntersectionObserver(f, { rootMargin }); }
    io.observe(node);
  };
  /* Every frame, but only while the element is on screen and motion is welcome. Stops when step returns false. */
  const during = (node, step) => {
    let on = false, id = 0;
    const loop = (now) => { if (!on || calm.matches || step(now) === false) { id = 0; return; } id = requestAnimationFrame(loop); };
    const wake = () => { if (on && !id && !calm.matches) id = requestAnimationFrame(loop); };
    new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; wake(); }).observe(node);
    calm.addEventListener('change', wake);
    return wake;
  };
  const tween = (ms, step, done) => {
    if (calm.matches) { step(1); done && done(); return () => {}; }
    let t0 = 0, id = 0;
    const f = (now) => { t0 = t0 || now; const t = clamp((now - t0) / ms); step(t); if (t < 1) id = requestAnimationFrame(f); else done && done(); };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  };
  /* A canvas that keeps its pixels sharp. draw(ctx, w, h) */
  const sharp = (cv, draw) => {
    const ctx = cv.getContext('2d'); let w = 0, h = 0;
    const fit = () => {
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      const d = Math.min(window.devicePixelRatio || 1, 2); w = r.width; h = r.height;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); paint();
    };
    const paint = () => { if (w) { ctx.clearRect(0, 0, w, h); draw(ctx, w, h); } };
    new ResizeObserver(fit).observe(cv);
    return paint;
  };
  return { calm, clamp, both, out, mix, el, seen, watch, during, tween, sharp };
})();

(() => {
  /* Words painted on the table: the box takes the room that the slanted word really needs. */
  const C = .7071, S = .41084, all = [...document.querySelectorAll('.ground')];
  const lay = () => all.forEach((h) => { const s = h.firstElementChild, w = s.offsetWidth, t = s.offsetHeight; h.style.setProperty('--gw', Math.ceil((w + t) * C) + 'px'); h.style.setProperty('--gh', Math.ceil((w + t) * S) + 'px'); h.style.setProperty('--gt', Math.ceil(w * S) + 'px'); });
  all.forEach((h) => h.classList.add('laid')); lay(); addEventListener('resize', lay); document.fonts && document.fonts.ready.then(lay);

  /* greetings on the first section */
  document.querySelectorAll('.hi button').forEach((b) => { const name = b.textContent; let id = 0; b.addEventListener('click', () => { clearTimeout(id); b.textContent = b.dataset.hi; b.classList.add('said'); id = setTimeout(() => { b.textContent = name; b.classList.remove('said'); }, 1900); }); });

  const copy = document.querySelector('.copy');
  if (copy) copy.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText('ksukant6555@gmail.com'); } catch (e) { ok = false; }
    if (!ok) { const r = document.createRange(); r.selectNodeContents(document.querySelector('.mail a')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    copy.textContent = ok ? 'Copied' : 'Selected, now copy it';
    setTimeout(() => (copy.textContent = 'Copy the address'), 2600);
  });
})();
