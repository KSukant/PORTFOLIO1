/* Internship, part one: the months, and four real problems from HyperMart that a visitor can play with. */
(() => {
  const { el, seen, tween, both, mix, clamp, calm } = K;

  /* The months: a pop-up book. The list under it says the same in words, and works without the book. */
  const months = document.querySelector('.months'), nav = document.querySelector('.bk-nav');
  if (months) {
    const LEN = [30, 31, 30, 31], items = [...months.children], tabs = [...nav.querySelectorAll('[data-m]')], arrows = [...nav.querySelectorAll('.turn')], hold = nav.querySelector('.hold'); let w = null, tour = 'new', at = 0;
    items.forEach((li, k) => { const on = new Set(li.dataset.days.split(' ').map(Number)), row = el('i', { class: 'days', 'aria-hidden': 'true' }); for (let d = 1; d <= LEN[k]; d++) row.append(el('b', { class: on.has(d) ? 'on' : '' })); li.append(el('div', { class: 'daybox' }, row, el('span', { text: `${on.size} days with work saved in Git: ${[...on].join(', ')}` }))); });
    const mark = (k) => { at = k; items.forEach((li, i) => li.classList.toggle('on', i === Math.max(0, k - 1))); tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === k))); arrows[0].disabled = k < 1; arrows[1].disabled = k > 3; };
    const say = () => { hold.hidden = !(tour === 'on' || tour === 'wait'); hold.textContent = tour === 'wait' ? 'Go on' : 'Pause'; };
    const own = () => { if (tour !== 'new') { tour = 'off'; say(); } else tour = 'off'; };
    const take = (k) => { own(); if (w) { w.go(k); const h = w.host.getBoundingClientRect(); if (h.top < -h.height * .45) w.host.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); } else mark(k); };
    tabs.forEach((b) => b.addEventListener('click', () => take(+b.dataset.m))); arrows.forEach((b) => b.addEventListener('click', () => take(clamp(at + +b.dataset.by, 0, 4)))); hold.addEventListener('click', () => { tour = tour === 'wait' ? 'on' : 'wait'; say(); if (tour === 'on') next(); });
    nav.addEventListener('keydown', (e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); take(clamp(at + by, 0, 4)); } });
    /* the first time it comes into view, the book turns through the months by itself */
    let id = 0; const next = async () => { const me = ++id; while (tour === 'on' && me === id && at < 4) { await w.go(at + 1); await w.wait([0, 3600, 4200, 4200, 0][at]); } if (tour === 'on' && me === id) { tour = 'done'; say(); } };
    window.BOOK = () => ({ shown: mark, touched: own }); window.BOOKUP = (x) => { w = x; if (calm.matches) { mark(1); return; } mark(0); w.first = () => { if (tour === 'new') { tour = 'on'; say(); next(); } }; };
    mark(1);
  }

  /* Four problems ---------------------------------------------------------- */
  const bay = document.querySelector('.bay.build'); if (!bay) return;
  const probs = bay.querySelector('.probs'), chain = bay.querySelector('.chain'), ptext = bay.querySelector('.ptext'), toy = bay.querySelector('.toy'), real = bay.querySelector('.real'), proofs = bay.querySelector('.proofs'), file = bay.querySelector('.file');
  const img = (n) => `img/hyper/${n}.webp`;
  const INK = '#151b2e';
  let clean = () => {};
  const out = () => el('p', { class: 'out', 'aria-live': 'polite' });
  const roll = (node, to, pre = '₹') => { const from = +(node.dataset.v || to); node.dataset.v = to; tween(360, (t) => { node.textContent = pre + Math.round(mix(from, to, both(t))); }); };
  const swap = (n, alt, w, h) => { if (real.dataset.n === n) return; real.dataset.n = n; real.width = w; real.height = h; real.src = img(n); real.alt = alt; real.classList.remove('in'); void real.offsetWidth; real.classList.add('in'); };
  const tick = () => { [...proofs.children].forEach((li, k) => { li.style.transitionDelay = `${k * 160}ms`; li.classList.add('ok'); }); };

  /* a tomato, better or worse */
  const tomato = (g) => el('svg', { viewBox: '0 0 80 80', 'aria-hidden': 'true' },
    el('path', { d: g === 'A' ? 'M40 20C62 14 73 30 71 46C69 63 55 71 40 71C25 71 11 63 9 46C7 30 18 14 40 20Z' : g === 'B' ? 'M40 22C60 13 75 28 72 47C69 65 54 70 41 71C24 72 9 61 9 45C9 29 21 16 40 22Z' : 'M39 24C58 10 77 27 73 48C69 68 52 68 41 71C22 74 6 60 9 44C12 27 24 17 39 24Z', fill: '#e94b35' }),
    el('path', { d: 'M40 24C36 16 26 16 22 20C29 21 33 24 34 29C37 25 38 25 40 31C42 25 43 25 46 29C47 24 51 21 58 20C54 16 44 16 40 24ZM40 24C40 17 42 13 45 10', fill: '#5d6138', stroke: '#5d6138', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    el('path', { d: 'M20 38C20 32 24 28 28 27', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': .85 }),
    g !== 'A' ? el('path', { d: g === 'B' ? 'M52 52l8 -3M50 58l5 -1' : 'M50 50l11 -4M48 57l10 -2M28 55c4 -3 9 -1 8 3s-9 3 -8 -3M60 36l5 5', fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': .78 }) : null);

  const four = [
    {
      name: 'Good and bad, same price', text: 'Fresh food is not all equally good, but a shop asks one price for it. The buyer finds out at the door.', file: 'test_pricing_parity.py',
      proof: ['126 prices: the shop and the server agree on every one', '22 full carts: not one paisa of difference'],
      toy() {
        const say = out(), price = el('b', { class: 'num' }), g = { A: [32, 'Best looking. The full price.'], B: [29, 'Small marks, same taste. 10% less.'], C: [24, 'Marked, but fine for cooking. 25% less.'] };
        const bs = Object.keys(g).map((k) => el('button', { type: 'button', class: 'tom', 'aria-pressed': 'false', onclick: () => go(k, true) }, tomato(k), el('span', { text: 'Grade ' + k })));
        const go = (k, by) => { bs.forEach((b, i) => b.setAttribute('aria-pressed', String('ABC'[i] === k))); roll(price, g[k][0]); say.textContent = g[k][1]; swap('grade-' + k.toLowerCase(), `Fresh Tomatoes in HyperMart with grade ${k} chosen, ${g[k][0]} rupees a kilo`, 724, 928); if (by) tick(); };
        toy.append(el('div', { class: 'toms', role: 'group', 'aria-label': 'Quality of the tomato' }, bs), el('p', { class: 'cost' }, price, ' a kilo'), say); go('A');
      },
    },
    {
      name: 'An item is missing', text: 'The shelf turns out to be empty while the order is being packed. Somebody has to decide, and the buyer is not there.', file: 'test_operations_warehouse_qc.py',
      proof: ['Call me: the order waits and support gets a case', 'Similar item: never costs more than the one ordered', 'Leave it out: the money goes back'],
      toy() {
        const say = out(), slots = el('div', { class: 'slots', 'aria-hidden': 'true' }), w = [['best', 'Similar item', 'A similar item goes in. It may not cost more than the one that was ordered.'], ['call', 'Call me', 'The order waits, and support gets a case to call the buyer.'], ['none', 'Leave it out', 'The item is left out, and ₹32 goes back to the buyer.']];
        let now = 0, gone = false;
        const box = (k) => el('i', { class: 'slot' }, k ? tomato(k) : null), draw = () => { slots.replaceChildren(box('A'), gone ? (now === 0 ? box('B') : box()) : box('A'), box('A')); slots.children[1].className = 'slot ' + (gone ? ['like', 'ring', 'void'][now] : ''); if (gone && now === 1) slots.children[1].append(el('svg', { viewBox: '0 0 40 40' }, el('path', { d: 'M12 8l5 8-4 4c2 5 5 8 10 10l4-4 7 5c-1 5-5 7-9 6C15 34 6 24 5 14c0-4 3-7 7-6Z', fill: INK }))); };
        const bs = w.map(([, n], i) => el('button', { type: 'button', 'aria-pressed': String(i === 0), onclick: () => { now = i; bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); swap('sub-' + w[i][0], `Substitution preference in HyperMart, ${n} chosen`, 692, 234); if (gone) { draw(); say.textContent = w[i][2]; } } }, n));
        const act = el('button', { type: 'button', class: 'btn solid', text: 'Empty the shelf', onclick: () => { gone = !gone; act.textContent = gone ? 'Fill it again' : 'Empty the shelf'; draw(); say.textContent = gone ? w[now][2] : 'The buyer chose this before paying.'; if (gone) tick(); } });
        toy.append(el('div', { class: 'three', role: 'group', 'aria-label': 'If an item is missing' }, bs), slots, act, say); draw(); say.textContent = 'The buyer chooses this before paying.'; swap('sub-best', 'Substitution preference in HyperMart, Best Match chosen', 692, 234);
      },
    },
    {
      name: 'The bag is too light', text: 'Vegetables are sold by weight, and a packed bag never weighs exactly what was ordered. Who carries the difference?', file: 'test_operations_warehouse_qc.py',
      proof: ['30% too light: refused', '5% too light: accepted, and the real weight is saved'],
      toy() {
        const say = out(), kg = el('b', { class: 'num' }), dial = el('svg', { class: 'scale', viewBox: '0 0 240 128', 'aria-hidden': 'true' }), arm = el('path', { d: 'M120 112V26', stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' });
        const P = (v, r) => { const a = (v - 6) / 1.2 * 1.15; return [120 + Math.sin(a) * r, 112 - Math.cos(a) * r]; }, arc = (a, b, r) => { const p = P(a, r), q = P(b, r); return `M${p}A${r} ${r} 0 0 1 ${q}`; };
        dial.append(el('path', { d: arc(4.8, 7.2, 92), fill: 'none', stroke: '#b9c0cf', 'stroke-width': 12 }), el('path', { d: arc(5.4, 6.6, 92), fill: 'none', stroke: '#3156d8', 'stroke-width': 12 }));
        for (let v = 4.8; v < 7.21; v += .2) { const a = P(v, 78), b = P(v, Math.abs(v - Math.round(v)) < .01 ? 66 : 72); dial.append(el('path', { d: `M${a}L${b}`, stroke: INK, 'stroke-width': 2 })); }
        for (const v of [5, 6, 7]) { const p = P(v, 52); dial.append(el('text', { x: p[0], y: p[1] + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: INK, text: v })); }
        dial.append(arm, el('circle', { cx: 120, cy: 112, r: 9, fill: INK }));
        const range = el('input', { type: 'range', min: 4800, max: 7200, step: 50, value: 5700, 'aria-label': 'Weight on the scale in grams', oninput: () => go(true) });
        const go = (by) => {
          const g = +range.value, a = (g / 1000 - 6) / 1.2 * 1.15; arm.setAttribute('transform', `rotate(${a * 180 / Math.PI} 120 112)`); kg.textContent = (g / 1000).toFixed(2) + ' kg';
          const bad = Math.abs(g - 6000) * 10 > 6000, back = 192 - Math.round(192 * g / 6000); say.classList.toggle('no', bad);
          say.textContent = bad ? 'More than 10% off. The picker has to pick again.' : g < 6000 ? (back > 0 ? `Close enough. The buyer gets ₹${back} back.` : 'Close enough. Nothing to pay back.') : g > 6000 ? 'Close enough. The buyer does not pay for the extra.' : 'Exactly right. ₹192.';
          range.setAttribute('aria-valuetext', `${kg.textContent}. ${say.textContent}`); if (by) tick();
        };
        toy.append(dial, el('p', { class: 'cost tall' }, kg, 'on the scale. Ordered: 6 kg for ₹192'), range, say); go(); swap('weigh', 'The picker’s screen in HyperMart: 6000 g ordered, 5700 g saved', 1000, 552);
      },
    },
    {
      name: 'The payment never arrives', text: 'Someone reserves the last item, the bank says no, and nobody comes back. Without a rule, the item is stuck for ever.', file: 'test_reservation_expiry_job.py',
      proof: ['An unpaid order is cancelled and its stock is free again', 'Running the worker twice changes nothing'],
      toy() {
        const say = out(), min = el('b', { class: 'num', text: '15 min' }), ring = el('path', { d: 'M60 10A50 50 0 1 1 59.9 10', fill: 'none', stroke: '#3156d8', 'stroke-width': 12, pathLength: 100, 'stroke-dasharray': '100 100' });
        const clock = el('svg', { class: 'clock', viewBox: '0 0 120 120', 'aria-hidden': 'true' }, el('circle', { cx: 60, cy: 60, r: 50, fill: 'none', stroke: '#b9c0cf', 'stroke-width': 12 }), ring), hold = el('g', {}, el('rect', { x: 42, y: 52, width: 36, height: 28, rx: 5, fill: INK }), el('path', { d: 'M49 52V44A11 11 0 0 1 71 44V52', fill: 'none', stroke: INK, 'stroke-width': 6 })); clock.append(hold);
        let stop = () => {}, done = true;
        const pay = el('button', { type: 'button', class: 'btn solid', text: 'Pay in time', onclick: () => { if (done) reset(); stop(); done = true; say.textContent = 'Paid. The item is sold and leaves the shelf.'; hold.setAttribute('opacity', 1); tick(); } });
        const wait = el('button', { type: 'button', class: 'btn line', text: 'Do nothing', onclick: () => { reset(); done = false; say.textContent = 'The item is reserved. Fifteen minutes are running, quickly.'; stop = tween(calm.matches ? 0 : 3000, (t) => { ring.setAttribute('stroke-dasharray', `${100 * (1 - t)} 100`); min.textContent = `${Math.ceil(15 * (1 - t))} min`; }, () => { done = true; say.textContent = 'Time is up. The reservation ends, and somebody else can buy the item.'; hold.setAttribute('opacity', .18); tick(); }); } });
        const reset = () => { stop(); ring.setAttribute('stroke-dasharray', '100 100'); min.textContent = '15 min'; hold.setAttribute('opacity', 1); };
        clean = () => stop();
        toy.append(clock, el('p', { class: 'cost' }, min, ' to pay'), el('div', { class: 'pair' }, wait, pay), say); say.textContent = 'One item left, and it is reserved for you.'; swap('declined', 'Payment error in HyperMart: declined, the bank rejected the transaction', 724, 318);
      },
    },
  ];
  bay.querySelector('.shot').addEventListener('click', () => window.openOne && openOne(real.src, real.alt));
  const tabs = four.map((f, i) => el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(i, true) }, f.name)); probs.append(...tabs);
  function pick(i, by) {
    clean(); clean = () => {}; const f = four[i];
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); ptext.textContent = f.text; file.textContent = f.file;
    proofs.replaceChildren(...f.proof.map((t) => el('li', {}, el('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, el('path', { d: 'M4 12.5L9.5 18L20 6.5', pathLength: 1 })), t)));
    toy.replaceChildren(); f.toy();
    chain.classList.remove('go'); if (by) { void chain.offsetWidth; chain.classList.add('go'); }
  }
  pick(0); if (!calm.matches) { chain.classList.add('wait'); seen(chain, () => { chain.classList.remove('wait'); chain.classList.add('go'); }, .3); }
  K.watch(bay, (on, io) => { if (on) { io && io.disconnect(); ['grade-b', 'grade-c', 'sub-best', 'sub-call', 'sub-none', 'weigh', 'declined'].forEach((n) => { new Image().src = img(n); }); } }, '400px 0px');
})();
