/* Low-level design: the real tables, and what one action writes into them. */
(() => {
  const { el, calm } = K;
  window.Records = function (root, D) {
    const T = {}; let job = 0, timer = 0;
    const cards = D.tables.map((t) => {
      const cells = {}, n = el('span', { class: 'rc-n' }), body = el('dl', {}, t.cols.map(([k, v, kind]) => el('div', { class: kind || '', 'data-c': k }, el('dt', { text: k }), (cells[k] = el('dd', { text: v })))));
      const node = el('section', { class: 'rc', 'data-t': t.id }, el('h5', {}, el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => look(t.id) }, el('b', { text: t.id }), n)), body, el('i', { class: 'lock', 'aria-hidden': 'true' })); T[t.id] = { t, node, cells, n }; return node;
    });
    const acts = D.acts.map((a, i) => el('button', { type: 'button', class: 'act', 'aria-pressed': 'false', onclick: () => { play(i); bring(); } }, a.name)), log = el('div', { class: 'sys-log', 'aria-live': 'polite' }), now = el('p', { class: 'sys-now', 'aria-hidden': 'true' }), svg = el('svg', { class: 'rc-lines', 'aria-hidden': 'true' }), grid = el('div', { class: 'rc-grid' }, svg, cards);
    root.append(el('div', { class: 'sys-side' }, el('p', { class: 'sys-hint', text: D.hint }), el('div', { class: 'does', role: 'group', 'aria-label': 'What happens' }, acts), log), grid, now); const tell = (a, b) => now.replaceChildren(el('b', { text: a }), ' ', b || ''), bring = () => { if (matchMedia('(max-width:1019px)').matches) K.by(map, { top: grid.getBoundingClientRect().top - 126, behavior: calm.matches ? 'auto' : 'smooth' }); };
    const rows = {}; const put = (id) => { T[id].n.textContent = `${rows[id]} ${rows[id] === 1 ? 'row' : 'rows'}`; };
    function reset() { for (const id in T) { const { t, node, cells } = T[id]; rows[id] = t.n; put(id); node.className = 'rc'; t.cols.forEach(([k, v]) => { cells[k].textContent = v; cells[k].parentNode.classList.remove('chg', 'link'); }); T[id].node.querySelector('button').setAttribute('aria-pressed', 'false'); } svg.replaceChildren(); root.dataset.mode = 'rest'; }
    function halt() { job++; clearTimeout(timer); }
    const flash = (c) => { const r = c.parentNode; r.classList.remove('chg'); void r.offsetWidth; r.classList.add('chg'); };
    function apply(s, quiet) {
      if (!quiet) { grid.querySelectorAll('.hit').forEach((x) => x.classList.remove('hit')); }
      for (const [k, v] of Object.entries(s.set || {})) { const [t, c] = k.split('.'), d = T[t].cells[c]; d.textContent = v; quiet ? d.parentNode.classList.add('chg') : flash(d); T[t].node.classList.add('on'); if (!quiet) T[t].node.classList.add('hit'); }
      for (const [t, o] of Object.entries(s.add || {})) { rows[t]++; put(t); for (const c in o) { T[t].cells[c].textContent = o[c]; T[t].cells[c].parentNode.classList.add('chg'); } T[t].node.classList.add('on'); if (!quiet) { T[t].node.classList.remove('grow'); void T[t].node.offsetWidth; T[t].node.classList.add('hit', 'grow'); } }
      if (s.lock) T[s.lock].node.classList.add('on', 'locked'); if (s.free) T[s.free].node.classList.remove('locked');
      (s.read || []).forEach((t) => { T[t].node.classList.add('on'); if (!quiet) T[t].node.classList.add('hit'); });
    }
    function play(i, upto) {
      halt(); reset(); const a = D.acts[i], me = job; root.dataset.mode = 'flow'; acts.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      const items = a.steps.map((s, k) => el('li', { class: s.no ? 'bad' : '' }, el('button', { type: 'button', onclick: () => play(i, k) }, s.who ? el('em', { text: s.who }) : null, el('b', { text: s.title }), s.text ? el('span', { text: s.text }) : null)));
      log.replaceChildren(el('ol', { class: 'hops' }, items)); if (a.end) log.append(el('p', { class: 'hop-end', text: a.end }));
      const mark = (k) => { const s = a.steps[k]; tell(`${k + 1} of ${a.steps.length}. ${s.who ? s.who + ': ' : ''}${s.title}.`, k === a.steps.length - 1 && a.end ? a.end : s.text); items.forEach((li, n) => { li.classList.toggle('was', n < k); li.classList.toggle('now', n === k); }); log.classList.toggle('ended', k === items.length - 1); };
      if (calm.matches && upto === undefined) upto = a.steps.length - 1;
      if (upto !== undefined) { a.steps.slice(0, upto).forEach((s) => apply(s, true)); apply(a.steps[upto]); mark(upto); return; }
      const go = (k) => { if (me !== job) return; apply(a.steps[k]); mark(k); if (k + 1 < a.steps.length) timer = setTimeout(() => go(k + 1), 1000 + (a.steps[k].text || '').length * 13); };
      go(0);
    }
    /* one table: why it exists, and what it is tied to */
    function look(id) {
      const was = root.dataset.mode === 'node' && T[id].node.classList.contains('cur'); halt(); reset(); acts.forEach((b) => b.setAttribute('aria-pressed', 'false')); if (was) { log.replaceChildren(); now.replaceChildren(); return; }
      root.dataset.mode = 'node'; const { t, node } = T[id]; node.classList.add('cur'); node.querySelector('button').setAttribute('aria-pressed', 'true'); const ties = D.links.filter(([a, , b]) => a === id || b === id), o = grid.getBoundingClientRect();
      svg.replaceChildren(); ties.forEach(([a, c, b, d]) => {
        T[a].node.classList.add(a === id ? 'cur' : 'near'); T[b].node.classList.add(b === id ? 'cur' : 'near'); const ca = T[a].cells[c] && T[a].cells[c].parentNode, cb = T[b].cells[d] && T[b].cells[d].parentNode; [ca, cb].forEach((x) => x && x.classList.add('link')); if (!ca || !cb || a === b) return;
        const A = ca.getBoundingClientRect(), B = cb.getBoundingClientRect(), right = B.left > A.right - 4, left = B.right < A.left + 4, y1 = A.top - o.top + A.height / 2, y2 = B.top - o.top + B.height / 2, x1 = (right ? A.right : A.left) - o.left, x2 = (left ? B.right : B.left) - o.left, m = right || left ? (x1 + x2) / 2 : Math.min(x1, x2) - 10, far = Math.abs(x2 - x1) > 60, mm = right && far ? x2 - 9 : left && far ? x2 + 9 : m;
        svg.append(el('path', { d: `M${x1} ${y1}H${mm}V${y2}H${x2}` }), el('circle', { cx: x2, cy: y2, r: 4 }));
      });
      tell(`${id}.`, t.why); const names = [...new Set(ties.map(([a, , b]) => (a === id ? b : a)))];
      log.replaceChildren(el('h5', { text: id }), el('p', { text: t.why }), el('dl', {}, names.length ? el('div', {}, el('dt', { text: 'Tied to' }), el('dd', { text: names.join(', ') })) : null, t.rule ? el('div', {}, el('dt', { text: 'Rule' }), el('dd', { text: t.rule })) : null));
    }
    reset(); new ResizeObserver(() => { if (root.dataset.mode === 'node') svg.replaceChildren(); }).observe(grid);
    K.seen(grid, () => { if (root.dataset.mode === 'rest' && !calm.matches) play(0); }, .3);
    root.rec = { play, look, reset };
  };
})();
