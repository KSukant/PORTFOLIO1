/* The gate around the invitation. Every moment a guest reaches opens more flowers and lights one more lamp. */
(() => {
  const bay = document.querySelector('.bay.move'), gate = bay && bay.querySelector('.gate'); if (!gate) return;
  const { el, calm } = K, room = bay.closest('.c-fest'), fest = room.querySelector('.fest');
  const put = (n, x, y, w, h, k = 1) => `left:calc(50% + var(--fu)*${(x - w * k / 2).toFixed(3)});bottom:calc(var(--fu)*${y.toFixed(3)});width:calc(var(--fu)*${(w * k).toFixed(3)});height:calc(var(--fu)*${(h * k).toFixed(3)})`;
  const pic = (n, x, y, w, h, k = 1, cls = '') => el('i', { class: cls, style: `background-image:url(img/p-${n}.webp);${put(n, x, y, w, h, k)}` });
  const layer = (d, front, ...kids) => { const n = el('div', { class: 'ly' + (front ? ' front' : ''), style: `--d:${d}`, 'aria-hidden': 'true' }, kids); gate.append(n); return n; };
  layer(-.7, 0, pic('bushL', -1.45, -.1, 3.4, 2.5, 1.02), pic('bushR', 1.95, -.1, 3.4, 2.5, 1.12));
  layer(0, 0, pic('arch', 0, 0, 5.6, 7.7));
  /* where the flowers sit: x, y, size, kind; one group for each moment */
  const F = [[[-2.05, 1.0, .74, 1], [2.02, .86, .8, 2], [-1.86, 1.72, .5, 3], [1.88, 1.6, .54, 4]], [[-1.95, 2.55, .82, 2], [2.0, 2.45, .7, 1], [-2.12, 3.24, .54, 4], [1.84, 3.2, .6, 3]], [[-2.0, 4.05, .74, 1], [1.98, 4.1, .84, 2], [-1.86, 4.82, .58, 3], [2.06, 4.88, .58, 4]], [[-1.86, 5.66, .88, 2], [1.86, 5.7, .76, 1], [-1.46, 6.3, .58, 4], [1.42, 6.34, .62, 3]], [[-.94, 6.78, .8, 1], [.94, 6.78, .8, 1], [-.42, 7.0, .56, 3], [.42, 7.0, .56, 3], [0, 6.94, 1.02, 2]]];
  const flo = [], leaves = []; F.forEach((g, i) => g.forEach(([x, y, k, t], j) => { if (k > .7) leaves.push(Object.assign(pic('leaf', x, y - .75 * k * 1.12, 1.5, 1.5, k * 1.12, 'bz flf'), { g: i, j })); const f = pic('lo' + t, x, y - .65 * k, 1.3, 1.3, k, 'bz fo'); f.g = i; f.j = j; flo.push(f); })); layer(.5, 0, ...leaves, ...flo);
  const stalks = [[-2.95, .74, 1], [-2.62, 1.0, 2], [2.72, 1.05, 1], [3.2, .76, 3]].map(([x, k, t], j) => { const s = pic('stalk', x, -.12, 1.0, 1.9, k, 'fstk'), f = pic('lo' + t, x, -.12 + 1.8 * k - .65 * .8 * k, 1.3, 1.3, .8 * k, 'bz fo'); f.g = j < 2 ? 1 : 2; f.j = j + 4; flo.push(f); return [s, f]; }).flat(); layer(1, 0, ...stalks);
  const lamps = [-1.9, -.95, 0, .95, 1.9].map((x, i) => { const fl = pic('flame', x, -.24, .44, .66, 1, 'flame'), g = el('i', { class: 'shine', style: put('', x, -.62, 1.7, 1.7) }); fl.g = g.g = i; return [g, pic('diya', x, -.74, 1.1, .62), fl]; }); layer(1.6, 1, ...lamps.flat()); const lit = lamps.flatMap(([g, , f]) => [g, f]);
  let at = -1, live = calm.matches; const show = () => { [...flo, ...leaves].forEach((n) => { n.style.setProperty('--w', `${(n.g === at ? n.j : 0) * 90}ms`); n.classList.toggle('open', live && n.g <= at); }); lit.forEach((n) => n.classList.toggle('open', live && n.g <= at)); };
  bay.addEventListener('moment', (e) => { at = e.detail; show(); }); at = Math.max(0, [...bay.querySelectorAll('.why5 button')].findIndex((b) => b.getAttribute('aria-pressed') === 'true')); show();
  if (!live) K.seen(gate, () => { live = true; show(); }, .25);
  /* a flower that is touched turns once; two long garlands swing when the hand passes */
  const once = (n, frames, ms) => { if (calm.matches || n.busy) return; n.busy = 1; const a = n.animate(frames, { duration: ms, easing: 'cubic-bezier(.3,.1,.3,1)', composite: 'add' }); a.finished.then(() => { n.busy = 0; }, () => { n.busy = 0; }); };
  flo.forEach((f) => { f.addEventListener('pointerenter', () => once(f, [{ transform: 'rotate(0)' }, { transform: 'rotate(60deg)' }], 700)); });
  [['A', -3.15, 2.62], ['B', -3.8, 1.94], ['A', 3.2, 2.62], ['B', 3.85, 1.94]].forEach(([k, x, h]) => { const n = el('i', { class: 'strand', style: `background-image:url(img/p-gar${k}.webp);left:calc(var(--gx) + var(--fu)*${x - .31});width:calc(var(--fu)*.62);height:calc(var(--fu)*${h})` }); fest.append(n); n.addEventListener('pointerenter', (e) => { const s = e.movementX < 0 ? 1 : -1; once(n, [0, 13, -10, 7, -4, 2, 0].map((d) => ({ transform: `rotate(${d * s}deg)` })), 2600); }); });
  const place = () => { const a = gate.getBoundingClientRect(), b = room.getBoundingClientRect(); room.style.setProperty('--gx', `${(a.left + a.width / 2 - b.left).toFixed(1)}px`); room.style.setProperty('--gy', `${(a.top + a.height * .52 - b.top).toFixed(1)}px`); }; place(); new ResizeObserver(place).observe(room);
  if (calm.matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let to = [0, 0], now = [0, 0], raf = 0; const step = () => { now = now.map((v, i) => v + (to[i] - v) * .12); gate.style.setProperty('--mx', now[0].toFixed(2)); gate.style.setProperty('--my', now[1].toFixed(2)); raf = Math.abs(to[0] - now[0]) + Math.abs(to[1] - now[1]) > .02 ? requestAnimationFrame(step) : 0; }, wake = () => { raf = raf || requestAnimationFrame(step); };
  room.addEventListener('pointermove', (e) => { to = [-(e.clientX / innerWidth - .5) * 16, -(e.clientY / innerHeight - .5) * 8]; wake(); }); room.addEventListener('pointerleave', () => { to = [0, 0]; wake(); });
})();
