/* Research: secure aggregation with real arithmetic. Every pair shares a secret; one adds it, the other subtracts it, so the sum stays true. */
(() => {
  const root = document.querySelector('.secret'); if (!root) return;
  const { el, tween, both, mix } = K, host = root.querySelector('.sums'), names = ['Head office', 'Cloud', 'Branch'], pairs = [[0, 1], [0, 2], [1, 2]];
  let v = [4, 7, 2], r = [31, -18, 44], shown = null;
  const mask = () => v.map((x, i) => x + pairs.reduce((s, [a, b], k) => s + (a === i ? r[k] : b === i ? -r[k] : 0), 0));
  const cols = names.map((n, i) => { const mine = el('b'), out = el('b', { class: 'odd' }), s = el('input', { type: 'range', min: 0, max: 9, step: 1, value: v[i], 'aria-label': `What the ${n.toLowerCase()} learned`, oninput: () => { v[i] = +s.value; draw(false); } }); return { mine, out, s, box: el('div', { class: 'org' }, el('h4', { text: n }), el('p', { class: 'own' }, 'Learned ', mine), s, el('p', { class: 'sent' }, el('span', { text: 'Sends' }), out)) }; });
  const total = el('b'), line = el('p', { class: 'tot', 'aria-live': 'polite' }), svg = el('svg', { class: 'pipes', viewBox: '0 0 600 60', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [100, 300, 500].map((x) => el('path', { d: `M${x} 0C${x} 34 300 22 300 60`, 'vector-effect': 'non-scaling-stroke' })));
  host.append(el('div', { class: 'orgs' }, cols.map((c) => c.box)), svg, el('div', { class: 'srv' }, el('span', { text: 'The server adds them' }), total, line));
  const sg = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
  let stop = () => {};
  function draw(slow) {
    const m = mask(), a = shown || m; cols.forEach((c, i) => { c.mine.textContent = v[i]; c.s.setAttribute('aria-valuetext', String(v[i])); }); total.textContent = v[0] + v[1] + v[2]; stop();
    const put = (t) => { shown = m.map((x, i) => Math.round(mix(a[i], x, both(t)))); cols.forEach((c, i) => { c.out.textContent = sg(shown[i]); }); }; if (slow) stop = tween(520, put); else put(1);
    line.textContent = `${m.map(sg).join(' + ').replace(/\+ −/g, '− ')} = ${v[0] + v[1] + v[2]}, and also ${v.join(' + ')} = ${v[0] + v[1] + v[2]}`;
  }
  root.querySelector('.fresh2').addEventListener('click', () => { r = r.map(() => { let n = 0; while (Math.abs(n) < 12) n = Math.round(Math.random() * 110 - 55); return n; }); draw(true); });
  draw(false);
})();
