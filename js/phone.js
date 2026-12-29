/* Internship, part three: an invitation on a phone. Five moments, and in each one the movement explains something. All details are invented. */
(() => {
  const bay = document.querySelector('.bay.move'); if (!bay) return;
  const { el, tween, both, out, clamp, mix, calm } = K;
  const face = bay.querySelector('.face'), list = bay.querySelector('ol'), INK = '#151b2e';
  const parts = [
    ['The seal', 'There is one clear thing to press, so nobody has to look for a button.'],
    ['The letter', 'It unrolls at the speed of your finger, so you read and open it in one go.'],
    ['The countdown', 'Only the numbers that change move. The rest stays calm.'],
    ['The photos', 'A picture grows out of its own place, so you always know the way back.'],
    ['The way there', 'The line is drawn in travel order. The guest sees what comes next.'],
  ];
  const scr = parts.map(([n], i) => el('section', { class: 'sc s' + i, 'aria-label': n })); face.append(...scr);
  const btns = parts.map(([n, t], i) => el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => go(i) }, el('b', { text: n }), el('span', { text: t }))); list.append(...btns.map((b) => el('li', {}, b)));
  let now = -1, clean = () => {};
  function go(i) {
    if (i === now) return; const was = now; now = i; clean(); clean = () => {};
    btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    scr.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('past', k < i); s.inert = k !== i; });
    clean = make[i](scr[i], was) || (() => {}); bay.dispatchEvent(new CustomEvent('moment', { detail: i }));
  }
  const next = (t, i) => el('button', { type: 'button', class: 'nx', text: t, onclick: () => go(i) });

  /* 1. the seal */
  function seal(s) {
    const flap = el('div', { class: 'flap' }), wax = el('button', { type: 'button', class: 'wax', 'aria-label': 'Break the seal' }, el('svg', { viewBox: '0 0 84 84', 'aria-hidden': 'true' }, ['l', 'r'].map((h) => el('g', { class: h }, el('path', { d: h === 'l' ? 'M44 6C24 2 6 18 7 40C5 62 22 80 41 78L36 60L46 46L36 30Z' : 'M44 6C66 5 79 22 77 42C78 64 62 79 41 78L36 60L46 46L36 30Z' }), el('path', { class: 'mk', d: h === 'l' ? 'M42 37C37 25 21 27 22 41C23 51 34 56 41 63' : 'M42 37C47 25 63 27 62 41C61 51 50 56 41 63' })))));
    const card = el('div', { class: 'card2' }, el('span', { text: 'You are invited' })), env = el('div', { class: 'env' }, el('div', { class: 'back' }), card, el('div', { class: 'pocket' }), flap, wax), tip = el('p', { class: 'tip', text: 'Press the seal' });
    s.replaceChildren(env, tip); let t = [];
    wax.addEventListener('click', () => { env.classList.add('cut'); tip.textContent = ''; const w = calm.matches ? [0, 0, 0] : [260, 780, 1500]; t = [setTimeout(() => env.classList.add('open'), w[0]), setTimeout(() => env.classList.add('up'), w[1]), setTimeout(() => go(1), w[2])]; });
    return () => t.forEach(clearTimeout);
  }
  /* 2. the letter: pull the roller down */
  function letter(s) {
    const body = el('div', { class: 'sheet' }, el('h5', { text: 'You are invited' }), el('p', { text: 'Two friends of ours are getting married, and we would like you to be there.' }), el('p', { text: 'Come hungry. There will be music, two grandmothers in charge of the kitchen, and far too much rice.' }), el('p', { class: 'sg', text: 'The families' }), next('How many days left?', 2));
    const bar = el('div', { class: 'roller', role: 'slider', tabindex: 0, 'aria-label': 'Unroll the letter', 'aria-valuemin': 0, 'aria-valuemax': 100 }); s.replaceChildren(body, bar);
    let v = .16, stop = () => {}, y0 = null, v0 = 0;
    const set = (n) => { v = clamp(n, .16, 1); const h = face.clientHeight, y = 34 + (h - 92) * v; body.style.clipPath = `inset(0 0 ${Math.max(0, body.offsetHeight - y).toFixed(1)}px 0)`; bar.style.transform = `translateY(${y.toFixed(1)}px)`; bar.style.setProperty('--r', (v * 14).toFixed(2)); bar.setAttribute('aria-valuenow', Math.round((v - .16) / .84 * 100)); };
    const run = (to, ms) => { stop(); const a = v; stop = tween(ms, (t) => set(mix(a, to, both(t)))); };
    bar.addEventListener('pointerdown', (e) => { stop(); y0 = e.clientY; v0 = v; bar.setPointerCapture(e.pointerId); });
    bar.addEventListener('pointermove', (e) => { if (y0 !== null) set(v0 + (e.clientY - y0) / (face.clientHeight - 92)); });
    const end = () => { if (y0 === null) return; y0 = null; if (v > .62) run(1, 260); }; bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
    bar.addEventListener('keydown', (e) => { const d = { ArrowDown: .12, ArrowRight: .12, ArrowUp: -.12, ArrowLeft: -.12, End: 1, Home: -1 }[e.key]; if (d) { set(v + d); e.preventDefault(); } });
    set(.16); const t = setTimeout(() => run(1, 1300), calm.matches ? 0 : 650); return () => { clearTimeout(t); stop(); };
  }
  /* 3. split flaps */
  function count(s) {
    const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7) + 21); d.setHours(9, 0, 0, 0); const units = [['days', 864e5, 999], ['hours', 36e5, 24], ['minutes', 6e4, 60], ['seconds', 1e3, 60]];
    const cell = () => { const n = el('span', { class: 'fl' }, el('i', { class: 't' }, el('u')), el('i', { class: 'b' }, el('u')), el('i', { class: 'ft' }, el('u')), el('i', { class: 'fb' }, el('u'))); n.v = null; n.set = (v) => { if (n.v === v) return; const o = n.v; n.v = v; const [t, b, ft, fb] = [...n.querySelectorAll('u')]; if (o === null || calm.matches) { [t, b, ft, fb].forEach((x) => (x.textContent = v)); return; } t.textContent = v; ft.textContent = o; fb.textContent = v; b.textContent = o; n.classList.remove('flip'); void n.offsetWidth; n.classList.add('flip'); setTimeout(() => { b.textContent = n.v; }, 420); }; return n; };
    const rows = units.map(([u]) => { const a = cell(), b = cell(); return [el('div', { class: 'unit' }, el('span', { class: 'two', 'aria-hidden': 'true' }, a, b), el('em', { text: u })), a, b]; });
    const f = () => { const left = Math.max(0, d - Date.now()); rows.forEach(([, a, b], k) => { const v = String(Math.floor(left / units[k][1]) % units[k][2]).padStart(2, '0'); a.set(v[0]); b.set(v[1]); }); };
    s.replaceChildren(el('h5', { text: 'A made-up Saturday, 9 am' }), el('div', { class: 'units', role: 'img', 'aria-label': `${Math.floor((d - Date.now()) / 864e5)} days left` }, rows.map((r) => r[0])), next('Look at the photos', 3)); f();
    let on = true; const io = new IntersectionObserver((e) => { on = e[0].isIntersecting; }); io.observe(s); const id = calm.matches ? 0 : setInterval(() => on && f(), 1000); return () => { clearInterval(id); io.disconnect(); };
  }
  /* 4. drawn pictures that open from where they are */
  const pics = [
    ['The sea in the evening', '#e94b35', [['circle', { cx: 100, cy: 92, r: 34, fill: '#f7f2e8' }], ['path', { d: 'M0 110H200V200H0Z', fill: '#bd2f1b' }], ['path', { d: 'M30 128H170M52 146H148M74 164H126', stroke: '#f7f2e8', 'stroke-width': 5, 'stroke-linecap': 'round' }]]],
    ['A houseboat', '#3156d8', [['path', { d: 'M0 138H200V200H0Z', fill: '#2444b4' }], ['path', { d: 'M24 132C44 158 156 158 178 128L160 138H42Z', fill: '#151b2e' }], ['path', { d: 'M56 134V104C70 78 130 78 144 104V134Z', fill: '#f7f2e8' }], ['path', { d: 'M74 134V108M92 134V100M110 134V100M128 134V108', stroke: '#151b2e', 'stroke-width': 4 }]]],
    ['Hills in the rain', '#8a8d61', [['path', { d: 'M0 150L56 82L104 138L146 70L200 140V200H0Z', fill: '#5d6138' }], ['path', { d: 'M36 26L26 48M76 18L66 40M116 26L106 48M156 16L146 38M96 58L88 76M176 52L168 70', stroke: '#f7f2e8', 'stroke-width': 5, 'stroke-linecap': 'round' }]]],
    ['The lamp at the door', '#151b2e', [['path', { d: 'M100 176H100M64 176H136L122 162H110V128H140C140 146 60 146 60 128H90V162H78Z', fill: '#f7f2e8' }], ['path', { d: 'M100 118C84 104 96 88 100 72C104 88 116 104 100 118Z', fill: '#e94b35' }]]],
  ];
  function photos(s) {
    const grid = el('div', { class: 'tiles' }), big = el('button', { type: 'button', class: 'bigpic', hidden: true }), cap = el('p', { class: 'capt', text: 'Press a picture.' }); let from = null, stop = () => {};
    const art = (p) => el('svg', { viewBox: '0 0 200 200', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, el('rect', { width: 200, height: 200, fill: p[1] }), p[2].map(([t, a]) => el(t, { fill: 'none', ...a })));
    const box = (n) => { const o = s.getBoundingClientRect(), r = n.getBoundingClientRect(), z = o.width / (s.offsetWidth || 1); return [(r.left - o.left) / z, (r.top - o.top) / z, r.width / z, r.height / z]; };
    const put = (a, b, t) => { const [x, y, w, h] = a.map((v, k) => mix(v, b[k], t)); Object.assign(big.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', borderRadius: mix(8, 0, t) + 'px' }); };
    const full = () => [0, 0, s.offsetWidth, s.offsetHeight - 124];
    const tiles = pics.map((p) => el('button', { type: 'button', 'aria-label': 'Open: ' + p[0], onclick: (e) => { from = e.currentTarget; big.replaceChildren(art(p)); big.setAttribute('aria-label', 'Close: ' + p[0]); big.hidden = false; from.style.opacity = 0; const a = box(from); stop(); stop = tween(380, (t) => put(a, full(), both(t))); cap.textContent = p[0]; big.focus({ preventScroll: true }); } }, art(p)));
    big.addEventListener('click', () => { if (!from) return; const f = from, b = box(f); from = null; stop(); const a = full(); stop = tween(320, (t) => put(a, b, both(t)), () => { big.hidden = true; f.style.opacity = ''; }); cap.textContent = 'Press a picture.'; f.focus({ preventScroll: true }); });
    grid.append(...tiles); s.replaceChildren(el('h5', { text: 'Photos' }), grid, big, el('div', { class: 'low' }, cap, next('How do I get there?', 4))); return () => stop();
  }
  /* 5. the way there */
  function way(s) {
    const stops = [['Airport', 'Taxi, 40 minutes'], ['Railway station', 'Bus 12, 15 minutes'], ['Hotel', 'Walk, 5 minutes'], ['The hall', 'Be there at 9 am']], Y = [22, 118, 214, 310];
    const d = 'M24 22C24 62 66 56 62 92C58 128 14 112 20 156C24 190 60 184 56 218C52 252 16 250 24 310', path = el('path', { d, fill: 'none', stroke: '#3156d8', 'stroke-width': 5, 'stroke-linecap': 'round' }), base = el('path', { d, fill: 'none', stroke: '#c9cfdc', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 10' }), dot = el('circle', { r: 10, fill: '#e94b35', stroke: '#fff', 'stroke-width': 4 });
    const svg = el('svg', { viewBox: '0 0 90 332', 'aria-hidden': 'true' }, base, path, dot), bs = stops.map(([n, t], i) => el('button', { type: 'button', 'aria-pressed': 'false', style: `top:${Y[i] / 332 * 100}%`, onclick: () => to(i, 620) }, el('b', { text: n }), el('span', { text: t })));
    s.replaceChildren(el('h5', { text: 'The way there' }), el('div', { class: 'route' }, svg, bs), next('Seal it again', 0));
    const L = path.getTotalLength(), at = Y.map((y) => { let b = 0, e = 1e9; for (let k = 0; k <= 200; k++) { const p = path.getPointAtLength(L * k / 200), q = Math.abs(p.y - y); if (q < e) { e = q; b = k / 200; } } return b; }); path.style.strokeDasharray = L; let v = 0, stop = () => {};
    const set = (t) => { v = t; path.style.strokeDashoffset = L * (1 - t); const p = path.getPointAtLength(L * t); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); bs.forEach((b, i) => { b.classList.toggle('in', at[i] <= t + .004); }); };
    const to = (i, ms) => { stop(); const a = v; bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); stop = tween(ms, (t) => set(mix(a, at[i], both(t)))); };
    set(0); to(3, 1900); return () => stop();
  }
  const make = [seal, letter, count, photos, way];
  go(0);
})();
