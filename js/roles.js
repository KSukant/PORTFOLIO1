/* Roles. Two badges hang on the rail. They swing when they are pushed or pulled, and turn round when they are pressed. */
(() => {
  const box = document.querySelector('.badges'); if (!box) return; const { el, calm, clamp, watch } = K, room = box.closest('.room');
  const DATA = [
    { k: 0, big: 'Social Media Member', org: 'Google Developer Group on Campus', year: 'Third year, now', c: ['#cf3a26', '#ab2c1b', '#fff'], back: ['PromptWars: winner poster and caption', 'Google Cloud “Learn with Communities”: poster for the session'] },
    { k: 1, big: 'IV Coordinator', org: 'Industrial visit', year: 'Second year', c: ['#f2c14e', '#d9a52e', '#171615'], back: ['Coordinated the industrial visit in the second year'] },
  ];
  /* a megaphone and a coach, drawn with a few flat shapes */
  const art = (k) => { const g = el('svg', { class: 'art', viewBox: '0 0 118 76', 'aria-hidden': 'true' }), P = (d, f, more = {}) => g.append(el('path', { d, fill: f, ...more })), C = 'currentColor', I = '#171615';
    if (k === 0) { P('M14 30h22v24H14a10 10 0 0 1-10-10v-4a10 10 0 0 1 10-10z', I); P('M36 30L82 8v68L36 54z', C); P('M82 8a7 34 0 0 1 0 68z', I); P('M20 56h14l6 18H27z', C); P('M97 24l13-8M101 42h15M97 60l13 8', 'none', { stroke: I, 'stroke-width': 5.5, 'stroke-linecap': 'round' }); }
    else { P('M8 14h92a12 12 0 0 1 12 12v32H4V18a4 4 0 0 1 4-4z', C); P('M12 22h20v16H12zM37 22h20v16H37zM62 22h20v16H62zM87 22h13a5 5 0 0 1 5 5v11H87z', I); P('M4 46h108v5H4z', '#fffdf8'); P('M28 60a11 11 0 1 1 .1 0zM88 60a11 11 0 1 1 .1 0z', I, { transform: 'translate(0 11)' }); P('M28 60a4.5 4.5 0 1 1 .1 0zM88 60a4.5 4.5 0 1 1 .1 0z', '#fffdf8', { transform: 'translate(0 4.6)' }); } return g; };
  const B = DATA.map((d) => {
    const front = el('div', { class: 'side f' }, el('b', { class: 'big', text: d.big }), el('span', { class: 'og', text: d.org }), art(d.k), el('span', { class: 'who' }, el('span', { text: 'Sukant K' }), el('span', { text: d.year.split(' ')[0] === 'Third' ? '3rd year' : '2nd year' })));
    const back = el('div', { class: 'side b' }, d.back.map((t) => el('p', { text: t })), el('span', { class: 'who' }, el('span', { text: 'Sukant K' })));
    const card = el('div', { class: 'card' }, front, back), hang = el('div', { class: 'hang' }, el('i', { class: 'clip' }), card), n = el('div', { class: 'bdg' }, el('i', { class: 'strap' }), hang); n.style.setProperty('--sc', d.c[0]); n.style.setProperty('--sc2', d.c[1]); n.style.setProperty('--ct', d.c[2]); box.append(n);
    return { d, n, hang, card, a: 0, av: 0, b: 0, bv: 0, f: 0, fv: 0, ft: 0, grab: null };
  });
  let s = 1, on = false, raf = 0, last = 0, first = true;
  const lay = () => { const W = room.clientWidth, thin = W < 900; s = thin ? .7 : W < 1180 ? .86 : 1; room.style.setProperty('--bs', s); const mid = W / 2, k = thin ? 100 / 251.6 : 182 / 251.6, step = 473.6 * k, off = thin ? -Math.round(step / 2) : Math.round(Math.min(W * .1, W / 2 - step - 150 * s - 14)); room.querySelector('.peg').style.setProperty('--rx', `${off}px`); const top = (thin ? 100 : 182) * .495; const o = box.offsetParent.getBoundingClientRect().left - room.getBoundingClientRect().left; B.forEach((b, i) => { b.n.style.left = `${mid - o + off + i * step}px`; b.n.style.top = `${top}px`; }); };
  const put = () => B.forEach((b) => { b.n.style.transform = `rotate(${b.a.toFixed(4)}rad)`; b.hang.style.transform = `rotate(${b.b.toFixed(4)}rad)`; b.card.style.transform = `perspective(1100px) rotateY(${b.f.toFixed(4)}rad)`; });
  const step = (dt) => {
    let busy = false; const n = Math.max(1, Math.ceil(dt / 8)), h = dt / 1000 / n;
    for (let i = 0; i < n; i++) for (const b of B) {
      if (b.grab !== null) { b.av += ((b.grab - b.a) * 190 - b.av * 21) * h; } else b.av += (-Math.sin(b.a) * 26 - b.av * .85) * h;
      const acc = b.av; b.a += b.av * h; b.bv += (-Math.sin(b.a + b.b) * 44 - b.bv * 2.3 - acc * 1.6) * h; b.b += b.bv * h; b.fv += ((b.ft - b.f) * 70 - b.fv * 9.5) * h; b.f += b.fv * h;
    }
    for (const b of B) { if (Math.abs(b.a) + Math.abs(b.av) + Math.abs(b.b) + Math.abs(b.bv) + Math.abs(b.ft - b.f) + Math.abs(b.fv) > .004 || b.grab !== null) busy = true; else { b.a = b.av = b.b = b.bv = b.fv = 0; b.f = b.ft; } } put(); return busy;
  };
  const frame = (t) => { raf = 0; const dt = last ? Math.min(t - last, 60) : 16; last = t; if (step(dt) && on) raf = requestAnimationFrame(frame); else last = 0; }, wake = () => { if (on && !raf && !calm.matches && !box.manual) raf = requestAnimationFrame(frame); };
  const flip = (b) => { b.ft += Math.PI; if (calm.matches) { b.f = b.ft; put(); } wake(); }, push = (b, v) => { if (!calm.matches) b.av += v; wake(); };
  B.forEach((b, i) => {
    let from = null, moved = 0; const li = document.querySelector(`.yrs [data-k="${b.d.k}"]`);
    b.card.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY, b.a]; moved = 0; try { b.card.setPointerCapture(e.pointerId); } catch (x) {} });
    b.card.addEventListener('pointermove', (e) => { if (!from) { return; } const dx = e.clientX - from[0]; moved = Math.max(moved, Math.abs(dx) + Math.abs(e.clientY - from[1])); if (moved > 6 && !calm.matches) { b.grab = clamp(from[2] - dx / (330 * s), -1.05, 1.05); wake(); } });
    const up = () => { if (from && moved <= 8) flip(b); from = null; b.grab = null; wake(); }; b.card.addEventListener('pointerup', up); b.card.addEventListener('pointercancel', () => { from = null; b.grab = null; wake(); });
    b.card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !e.buttons) { const r = b.card.getBoundingClientRect(); push(b, e.clientX < r.left + r.width / 2 ? -.55 : .55); } });
    if (li) li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') push(b, i ? .6 : -.6); });
  });
  lay(); put(); new ResizeObserver(lay).observe(room); box.B = B; box.step = step; box.flip = flip;
  watch(room, (v) => { on = v; if (v) { if (first) { first = false; if (!calm.matches) { B[0].a = -.5; B[1].a = .42; B[0].b = .2; B[1].b = -.2; put(); } } wake(); } }, '-22% 0px');
})();
