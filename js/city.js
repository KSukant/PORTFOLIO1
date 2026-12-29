/* EROS playground. The two functions match() and nearestFirst() are the ones from the project, without the type notes. */
(() => {
  const root = document.querySelector('.city'); if (!root) return;
  const { el, tween, both, mix, clamp, calm } = K;

  /* from EROS, frontend/src/mock/engine/match.ts ------------------------------------------- */
  const CRITICAL_WEIGHT = 3, UNSERVED = 1000, BLOCKED = 1000000, pairKey = (c, a) => `${c}|${a}`;
  function assign(cost) {
    const rows = cost.length, cols = cost[0].length, u = Array(rows + 1).fill(0), v = Array(cols + 1).fill(0), owner = Array(cols + 1).fill(0), came = Array(cols + 1).fill(0);
    for (let row = 1; row <= rows; row++) {
      owner[0] = row; let col = 0; const least = Array(cols + 1).fill(Infinity), used = Array(cols + 1).fill(false);
      do {
        used[col] = true; const at = owner[col]; let step = Infinity, next = 0;
        for (let j = 1; j <= cols; j++) { if (used[j]) continue; const slack = cost[at - 1][j - 1] - u[at] - v[j]; if (slack < least[j]) { least[j] = slack; came[j] = col; } if (least[j] < step) { step = least[j]; next = j; } }
        for (let j = 0; j <= cols; j++) { if (used[j]) { u[owner[j]] += step; v[j] -= step; } else least[j] -= step; }
        col = next;
      } while (owner[col] !== 0);
      do { owner[col] = owner[came[col]]; col = came[col]; } while (col);
    }
    const result = Array(rows).fill(-1); for (let j = 1; j <= cols; j++) if (owner[j]) result[owner[j] - 1] = j - 1; return result;
  }
  function match(cases, ambulances, minutes) {
    if (!cases.length) return {};
    const cost = cases.map((c, i) => { const weight = c.critical ? CRITICAL_WEIGHT : 1; return [...ambulances.map((a) => { const time = minutes[pairKey(c.id, a)]; return time === undefined ? BLOCKED : weight * time; }), ...cases.map((_, j) => (i === j ? weight * (UNSERVED + c.waited) : BLOCKED))]; });
    return Object.fromEntries(assign(cost).map((col, i) => [cases[i].id, ambulances[col] ?? null]));
  }
  function nearestFirst(cases, ambulances, minutes) {
    const taken = new Set();
    return Object.fromEntries(cases.map((c) => { const time = (a) => minutes[pairKey(c.id, a)] ?? Infinity, best = ambulances.filter((a) => !taken.has(a) && time(a) < Infinity).sort((a, b) => time(a) - time(b))[0]; if (best) taken.add(best); return [c.id, best ?? null]; }));
  }
  /* ---------------------------------------------------------------------------------------- */

  const host = root.querySelector('.pb-map'), bars = root.querySelector('.bars'), segs = [...root.querySelectorAll('.seg button')], send = root.querySelector('.send'), other = root.querySelector('.other');
  const U = 88, PAD = 48; let C, R, RIV, BR, way = 'near', amb = [], who = [], svg, layer = {}, stop = () => {}, busy = false, seed = 5;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const X = (x) => PAD + x * U, Y = (y) => PAD + y * U, open = (x, y, nx, ny) => nx >= 0 && ny >= 0 && nx < C && ny < R && !(x === nx && Math.min(y, ny) === RIV && Math.max(y, ny) === RIV + 1 && !BR.includes(x));
  const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function reach(a) { const d = new Map([[a.x + a.y * C, 0]]), q = [[a.x, a.y]]; for (const [x, y] of q) for (const [i, j] of DIR) { const n = x + i + (y + j) * C; if (open(x, y, x + i, y + j) && !d.has(n)) { d.set(n, d.get(x + y * C) + 1); q.push([x + i, y + j]); } } return d; }
  /* From the person back to the ambulance, with as few turns as possible. */
  function road(a, p) { const d = a.map, pts = [[p.x, p.y]]; let x = p.x, y = p.y, last = null; while (d.get(x + y * C)) { const ok = DIR.filter(([i, j]) => open(x, y, x + i, y + j) && d.get(x + i + (y + j) * C) === d.get(x + y * C) - 1), g = ok.find((o) => o === last) || ok[0]; last = g; x += g[0]; y += g[1]; pts.push([x, y]); } return pts.reverse(); }
  function solve() {
    amb.forEach((a) => (a.map = reach(a))); const min = {}; who.forEach((p) => amb.forEach((a) => { min[pairKey(p.id, a.id)] = a.map.get(p.x + p.y * C); }));
    const cases = who.map((p) => ({ id: p.id, critical: p.critical, waited: 0 })), ids = amb.map((a) => a.id), look = (r) => { const w = who.map((p) => min[pairKey(p.id, r[p.id])]); return { r, w, sum: w.reduce((a, b) => a + b, 0), top: Math.max(...w) }; };
    return { near: look(nearestFirst(cases, ids, min)), match: look(match(cases, ids, min)) };
  }
  const spot = () => { const all = [...amb, ...who]; let x, y; do { x = Math.floor(rnd() * C); y = Math.floor(rnd() * R); } while (all.some((o) => o.x === x && o.y === y)); return { x, y }; };
  function deal() { let n = 0, s; do { amb = []; who = []; 'ABCD'.split('').forEach((id) => amb.push({ id, ...spot() })); [1, 2, 3, 4].forEach((k) => who.push({ id: 'p' + k, n: k, critical: false, ...spot() })); s = solve(); n++; } while (n < 900 && !(s.near.top - s.match.top >= 5 && s.near.sum - s.match.sum >= 6 && s.match.top <= 7 && Math.min(...s.near.w) > 0)); }

  const line = (pts) => { const r = 16; let d = `M${X(pts[0][0])} ${Y(pts[0][1])}`; for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i], n = pts[i + 1], p = pts[i - 1]; if (n && (n[0] - x !== x - p[0] || n[1] - y !== y - p[1])) d += `L${X(x) - (x - p[0]) * r} ${Y(y) - (y - p[1]) * r}Q${X(x)} ${Y(y)} ${X(x) + (n[0] - x) * r} ${Y(y) + (n[1] - y) * r}`; else d += `L${X(x)} ${Y(y)}`; } return d; };
  function build() {
    const wide = host.clientWidth > 560; C = wide ? 11 : 7; R = wide ? 7 : 9; RIV = wide ? 3 : 4; BR = wide ? [1, 5, 9] : [1, 5]; const W = (C - 1) * U + 2 * PAD, H = (R - 1) * U + 2 * PAD;
    svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'A made-up city with four ambulances and four people. Every person and ambulance can be moved.' });
    const base = el('g', { 'aria-hidden': 'true' }); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    base.append(el('rect', { width: W, height: H, fill: '#fff' }));
    for (let y = -1; y < R; y++) for (let x = -1; x < C; x++) {
      const x0 = X(x) + 11, y0 = Y(y) + 11, w = U - 22; if (y === RIV) continue;
      base.append(el('rect', { x: x0, y: y0, width: w, height: w, rx: 7, fill: r() < .1 ? '#d9dcc3' : '#e9ebef' }));
      if (r() < .8) base.append(el('rect', { x: x0 + 9 + r() * 8, y: y0 + 9 + r() * 8, width: 18 + r() * 16, height: 16 + r() * 22, rx: 3, fill: '#d6dae3' }));
      if (r() < .5) base.append(el('rect', { x: x0 + 40, y: y0 + 36 + r() * 6, width: 14 + r() * 6, height: 14 + r() * 6, rx: 3, fill: '#d6dae3' }));
    }
    base.append(el('rect', { y: Y(RIV) + 18, width: W, height: U - 36, fill: '#c3d0ff' })); for (const b of BR) base.append(el('rect', { x: X(b) - 13, y: Y(RIV) + 12, width: 26, height: U - 24, fill: '#fff', stroke: '#8f9dcf', 'stroke-width': 2 }));
    layer = { way: el('g', { 'aria-hidden': 'true' }), who: el('g'), amb: el('g') }; svg.append(base, layer.way, layer.who, layer.amb); host.replaceChildren(svg);
    seed = wide ? 5 : 9; deal(); pieces(); draw(true);
  }
  /* In the top row the waiting time stands below the person, or the edge would cut it. */
  const put = (o) => { o.g.style.transform = `translate(${X(o.x)}px,${Y(o.y)}px)`; if (o.pill) o.pill.setAttribute('transform', `translate(0 ${o.y ? -44 : 53})`); };
  function pieces() {
    layer.who.replaceChildren(); layer.amb.replaceChildren();
    who.forEach((p) => { p.tag = el('text', { y: 1, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 650, fill: '#fff' }); p.pill = el('g', { transform: 'translate(0 -44)' }, el('rect', { x: -38, y: -21, width: 76, height: 31, rx: 8, class: 'pill' }), p.tag); p.g = el('g', { class: 'man', tabindex: 0, role: 'button' }, el('circle', { r: 34, fill: 'transparent' }), el('circle', { r: 23, class: 'ring' }), el('path', { class: 'body', d: 'M0 -12a6.5 6.5 0 1 1 -.1 0ZM-11 13C-11 -1 11 -1 11 13Z' }), p.pill); layer.who.append(p.g); grab(p); put(p); });
    amb.forEach((a) => { a.g = el('g', { class: 'van', tabindex: 0, role: 'button', 'aria-label': `Ambulance ${a.id}. Arrow keys move it.` }, el('rect', { x: -34, y: -28, width: 68, height: 56, fill: 'transparent' }), el('rect', { x: -27, y: -19, width: 54, height: 38, rx: 8, class: 'box' }), el('path', { d: 'M-12 -8V8M-20 0H-4', stroke: '#e94b35', 'stroke-width': 6 }), el('text', { x: 12, y: 8, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#151b2e', text: a.id })); layer.amb.append(a.g); grab(a); put(a); });
  }
  function move(o, x, y) { x = clamp(x, 0, C - 1); y = clamp(y, 0, R - 1); if ((o.x === x && o.y === y) || [...amb, ...who].some((z) => z !== o && z.x === x && z.y === y)) return; o.x = x; o.y = y; put(o); draw(false); }
  function grab(o) {
    let from = null, moved = false; const g = o.g;
    g.addEventListener('pointerdown', (e) => { if (busy) reset(); from = [e.clientX, e.clientY]; moved = false; g.setPointerCapture(e.pointerId); g.classList.add('held'); e.preventDefault(); g.focus({ preventScroll: true }); });
    g.addEventListener('pointermove', (e) => { if (!from) return; if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 6) moved = true; if (!moved) return; const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); move(o, Math.round((p.x - PAD) / U), Math.round((p.y - PAD) / U)); });
    const end = () => { if (from && !moved && o.n) crit(o); from = null; g.classList.remove('held'); }; g.addEventListener('pointerup', end); g.addEventListener('pointercancel', () => { from = null; g.classList.remove('held'); });
    g.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { if (busy) reset(); move(o, o.x + d[0], o.y + d[1]); e.preventDefault(); e.stopPropagation(); } if ((e.key === 'Enter' || e.key === ' ') && o.n) { crit(o); e.preventDefault(); } });
  }
  const crit = (o) => { if (busy) reset(); o.critical = !o.critical; draw(true); };

  const two = { near: 'Nearest first', match: 'EROS match' }; let say = null, rows = {};
  { say = el('p', { class: 'say' }); for (const k of ['near', 'match']) { const t = el('span', { class: 'bt' }), b = el('span', { class: 'bb' }, el('i'), el('i'), el('i'), el('i')); rows[k] = { t, b, row: el('button', { type: 'button', class: 'brow', onclick: () => pick(k), 'aria-label': two[k] }, el('b', { text: two[k] }), b, t) }; } bars.append(rows.near.row, rows.match.row, say); }
  function draw(anim) {
    const s = solve(), now = s[way], full = Math.max(s.near.sum, s.match.sum, 1); layer.way.replaceChildren();
    who.forEach((p, i) => {
      const a = amb.find((z) => z.id === now.r[p.id]), pts = road(a, p), top = now.w[i] === now.top && now.top > 0; p.pts = pts; p.min = now.w[i]; p.a = a;
      const l = el('path', { d: line(pts), class: 'rt ' + way + (top ? ' top' : '') }); layer.way.append(l); p.l = l;
      if (anim && !calm.matches) { const n = l.getTotalLength(); l.style.strokeDasharray = n; l.style.strokeDashoffset = n; l.getBoundingClientRect(); l.style.transition = 'stroke-dashoffset 520ms cubic-bezier(.65,0,.35,1)'; l.style.strokeDashoffset = 0; }
      p.tag.textContent = `${now.w[i]} min`; p.g.setAttribute('class', 'man' + (top ? ' top' : '') + (p.critical ? ' crit' : '')); p.g.setAttribute('aria-label', `Person ${p.n}${p.critical ? ', critical' : ''}. Ambulance ${a.id} arrives in ${now.w[i]} minutes. Arrow keys move, Enter switches critical.`);
    });
    for (const k of ['near', 'match']) { const { t, b, row } = rows[k]; t.textContent = `${s[k].sum} min together, longest ${s[k].top}`; row.classList.toggle('on', k === way); [...b.children].forEach((n, i) => { n.style.width = `${s[k].w[i] / full * 100}%`; n.classList.toggle('top', s[k].w[i] === s[k].top); }); }
    const d = s.near.sum - s.match.sum, q = s.near.top - s.match.top, c = who.some((p) => p.critical);
    say.textContent = JSON.stringify(s.near.r) === JSON.stringify(s.match.r) ? 'Here both ways send the same ambulances.' : q > 0 ? `With the match, the longest wait drops from ${s.near.top} to ${s.match.top} minutes.` : c ? 'The critical person counts three times, so the others wait a little longer.' : d > 0 ? `The match saves ${d} minutes in total.` : 'The total is the same here, only shared out differently.';
  }
  function pick(k) { if (busy) reset(); way = k; segs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === k))); draw(true); }
  segs.forEach((b) => b.addEventListener('click', () => pick(b.dataset.v)));
  function reset() { stop(); busy = false; send.textContent = 'Send them'; root.classList.remove('run'); amb.forEach((a) => { a.g.classList.remove('go2'); put(a); }); who.forEach((p) => p.g.classList.remove('safe')); draw(false); }
  send.addEventListener('click', () => {
    if (busy) return reset(); busy = true; send.textContent = 'Start again'; root.classList.add('run'); const top = Math.max(...who.map((p) => p.min)); amb.forEach((a) => a.g.classList.add('go2'));
    const L = who.map((p) => p.l.getTotalLength()); who.forEach((p) => { p.l.style.transition = ''; p.l.style.strokeDasharray = ''; p.l.style.strokeDashoffset = 0; });
    stop = tween(top * 250, (t) => { const m = t * top; who.forEach((p, i) => { const k = p.min ? clamp(m / p.min) : 1, q = p.l.getPointAtLength(L[i] * k); p.a.g.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; p.tag.textContent = `${k < 1 ? Math.floor(m) : p.min} min`; if (k >= 1) p.g.classList.add('safe'); }); }, () => { say.textContent = `Everyone has help after ${top} minutes. ${way === 'near' ? 'Now try the EROS match.' : 'Compare it with nearest first.'}`; });
  });
  other.addEventListener('click', () => { if (busy) reset(); deal(); pieces(); draw(true); });
  let size = null; new ResizeObserver(() => { const w = host.clientWidth > 560; if (w !== size && host.clientWidth) { size = w; stop(); busy = false; send.textContent = 'Send them'; build(); } }).observe(host);
})();
