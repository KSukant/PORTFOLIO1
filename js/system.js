/* High-level design: boxes, links, and messages that travel between them. */
(() => {
  const { el, clamp, both, calm } = K;
  window.System = function (root, D) {
    const nodes = {}, N = Object.fromEntries(D.lanes.flatMap((l) => l.nodes.map((n) => [n.id, n])));
    const svg = el('svg', { class: 'sys-lines', 'aria-hidden': 'true' }), chips = el('div', { class: 'sys-chips', 'aria-hidden': 'true' });
    const lanes = D.lanes.map((l) => el('div', { class: 'lane', style: `--n:${l.nodes.length}` }, el('h5', { text: l.name }), el('div', { class: 'lane-row' }, l.nodes.map((n) => (nodes[n.id] = el('button', { type: 'button', class: 'nd' + (n.plan ? ' plan' : ''), 'aria-pressed': 'false', onclick: () => inspect(n.id) }, el('b', { text: n.name }), el('span', { text: n.role })))))));
    const map = el('div', { class: 'sys-map' }, svg, lanes, chips);
    const acts = D.flows.map((f, i) => el('button', { type: 'button', class: 'act', 'aria-pressed': 'false', onclick: () => { play(i); bring(); } }, f.name)), bring = () => { if (matchMedia('(max-width:1019px)').matches) { const y = map.getBoundingClientRect().top - 126; K.by(map, { top: y, behavior: calm.matches ? 'auto' : 'smooth' }); } };
    const log = el('div', { class: 'sys-log', 'aria-live': 'polite' }), now = el('p', { class: 'sys-now', 'aria-hidden': 'true' });
    root.append(el('div', { class: 'sys-side' }, el('p', { class: 'sys-hint', text: 'Choose what happens and follow the message. Or press a box to see what it does.' }), el('div', { class: 'does', role: 'group', 'aria-label': 'What happens' }, acts), log), map, now);
    /* On a phone the list stands above the picture, so the current step is repeated below it. */
    const tell = (a, b) => now.replaceChildren(el('b', { text: a }), ' ', b || '');

    /* links */
    const links = new Map(), key = (a, b) => [a, b].sort().join('~'); D.flows.forEach((f) => f.steps.forEach((s) => [].concat(s.to).forEach((t) => { if (t !== s.from) links.set(key(s.from, t), [s.from, t]); }))); (D.links || []).forEach(([a, b]) => links.set(key(a, b), [a, b]));
    const paths = new Map(); let box = null;
    const rect = (id) => { const r = nodes[id].getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }; };
    function shape(a, b) {
      const A = rect(a), B = rect(b), ax = A.x + A.w / 2, bx = B.x + B.w / 2, r = 9;
      if (Math.abs(A.y - B.y) < A.h * .6) { const l = A.x < B.x, x1 = l ? A.x + A.w : A.x, x2 = l ? B.x : B.x + B.w, gap = Math.abs(x2 - x1); if (gap < 40) return `M${x1} ${A.y + A.h / 2}L${x2} ${B.y + B.h / 2}`; const y = A.y + A.h + 13; return `M${ax} ${A.y + A.h}V${y - r}Q${ax} ${y} ${ax + (l ? r : -r)} ${y}H${bx - (l ? r : -r)}Q${bx} ${y} ${bx} ${y - r}V${B.y + B.h}`; }
      const down = A.y < B.y, y1 = down ? A.y + A.h : A.y, y2 = down ? B.y : B.y + B.h, near = down ? y2 - 49 : y2 + 21, s = down ? 1 : -1, d = bx - ax;
      if (Math.abs(d) < 6) return `M${ax} ${y1}L${bx} ${y2}`; const k = Math.min(r, Math.abs(d) / 2), q = Math.sign(d) * k;
      return `M${ax} ${y1}V${near - s * k}Q${ax} ${near} ${ax + q} ${near}H${bx - q}Q${bx} ${near} ${bx} ${near + s * k}V${y2}`;
    }
    function draw() { box = map.getBoundingClientRect(); if (!box.width) return; svg.replaceChildren(); paths.clear(); for (const [k, [a, b]] of links) { const p = el('path', { d: shape(a, b), 'data-k': k }); svg.append(p); paths.set(k, { p, a }); } paint(); }

    /* what is lit */
    let state = { mode: 'rest' }, job = 0, stopTween = () => {}, timer = 0;
    function paint() {
      const on = new Set(), near = new Set(), hot = new Set(), off = new Set(); let me = null;
      if (state.mode === 'flow') { const f = D.flows[state.i]; f.steps.slice(0, state.k + 1).forEach((s, n) => { on.add(s.from); if (n < state.k || state.done) [].concat(s.to).forEach((t) => on.add(t)); [].concat(s.to).forEach((t) => { if (n < state.k || state.done) hot.add(key(s.from, t)); }); (s.off || []).forEach((x) => off.add(x)); (s.on || []).forEach((x) => off.delete(x)); }); const s = f.steps[state.k]; me = state.done ? [].concat(s.to) : [s.from]; }
      if (state.mode === 'node') { me = [state.id]; for (const [k, [a, b]] of links) if (a === state.id || b === state.id) { hot.add(k); near.add(a === state.id ? b : a); } }
      for (const id in nodes) { const c = nodes[id].classList; c.toggle('on', on.has(id)); c.toggle('near', near.has(id)); c.toggle('cur', !!me && me.includes(id)); c.toggle('off', off.has(id)); nodes[id].setAttribute('aria-pressed', String(state.mode === 'node' && state.id === id)); }
      for (const [k, { p }] of paths) p.classList.toggle('hot', hot.has(k)); root.dataset.mode = state.mode;
    }
    function inspect(id) {
      if (state.mode === 'node' && state.id === id) return rest(); halt(); const n = N[id], to = [...links.values()].filter(([a, b]) => a === id || b === id).map(([a, b]) => N[a === id ? b : a].name);
      state = { mode: 'node', id }; acts.forEach((b) => b.setAttribute('aria-pressed', 'false')); paint(); tell(`${n.name}.`, n.does);
      log.replaceChildren(el('h5', { text: n.name }), el('p', { text: n.does }), el('dl', {}, el('div', {}, el('dt', { text: 'Talks to' }), el('dd', { text: to.join(', ') })), n.at ? el('div', {}, el('dt', { text: 'In the code' }), el('dd', {}, el('code', { text: n.at }))) : null));
    }
    function rest() { halt(); state = { mode: 'rest' }; paint(); log.replaceChildren(); now.replaceChildren(); }
    function halt() { job++; stopTween(); clearTimeout(timer); chips.replaceChildren(); }
    function play(i, from = 0) {
      halt(); const f = D.flows[i], me = job; acts.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      const items = f.steps.map((s, k) => el('li', {}, el('button', { type: 'button', onclick: () => { play(i, k); } }, el('b', { text: s.title }), el('span', { text: s.text }))));
      log.replaceChildren(el('ol', { class: 'hops' }, items)); if (f.end) log.append(el('p', { class: 'hop-end', text: f.end }));
      const show = (k, done) => { state = { mode: 'flow', i, k, done }; tell(`${k + 1} of ${f.steps.length}. ${f.steps[k].title}.`, done && k === f.steps.length - 1 && f.end ? f.end : f.steps[k].text); items.forEach((li, n) => { li.className = n < k ? 'was' : n === k ? 'now' : ''; }); log.classList.toggle('ended', done && k === f.steps.length - 1); paint(); };
      const hop = (k) => {
        if (me !== job) return; show(k, false); const s = f.steps[k], tos = [].concat(s.to).filter((t) => t !== s.from);
        const land = () => { if (me !== job) return; show(k, true); tos.forEach((t) => { nodes[t].classList.remove('hit'); void nodes[t].offsetWidth; nodes[t].classList.add('hit'); }); if (k + 1 < f.steps.length) timer = setTimeout(() => { chips.replaceChildren(); hop(k + 1); }, 1050 + s.text.length * 11); else timer = setTimeout(() => chips.replaceChildren(), 900); };
        if (calm.matches) { state = { mode: 'flow', i, k: f.steps.length - 1, done: true }; show(f.steps.length - 1, true); return; }
        if (!tos.length) { timer = setTimeout(land, 500); return; }
        const run = tos.map((t) => { const L = paths.get(key(s.from, t)); L.p.classList.add('hot'); const n = L.p.getTotalLength(), c = el('div', { class: 'chip', text: s.chip }); chips.append(c); return { L, n, c, rev: L.a !== s.from }; }), far = Math.max(...run.map((r) => r.n)), W = map.clientWidth;
        run.forEach((r) => { r.w = r.c.offsetWidth / 2; });
        stopTween = K.tween(clamp(far * 2.1, 460, 1000), (t) => { const e = both(t); run.forEach(({ L, n, c, rev, w }) => { const go = Math.max(n * .5, n - 17) * e, p = L.p.getPointAtLength(rev ? n - go : go); c.style.transform = `translate(${clamp(p.x, w + 2, W - w - 2).toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; }); }, land);
      };
      hop(from);
    }
    new ResizeObserver(draw).observe(map); document.fonts && document.fonts.ready.then(draw); draw();
    K.seen(map, () => { if (state.mode === 'rest' && !calm.matches) play(0); }, .3);
    root.sys = { play, inspect, rest };
  };
})();
