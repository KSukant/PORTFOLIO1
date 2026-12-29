/* HyperMart: the table of allowed moves, taken from src/lib/orderFlow.ts. Four in-between states are left out. */
(() => {
  const root = document.querySelector('.drive'); if (!root) return;
  const { el, calm } = K, host = root.querySelector('.dr-map');
  const S = { // name, who acts, place on a wide screen, place on a phone
    placed: ['Placed', 'The shopper has pressed Buy.', [1, 1], [1, 1]], confirmed: ['Confirmed', 'The payment is in, or the shopper pays at the door.', [2, 1], [2, 1]], released: ['Released', 'The warehouse can see the order now.', [3, 1], [3, 1]], picking: ['Picking', 'A picker collects the goods.', [4, 1], [3, 2]],
    picked: ['Picked', 'Everything is in the basket, and weighed.', [5, 1], [2, 3]], packing: ['Packing', 'A packer scans every item into a box.', [6, 1], [1, 3]], qc_pending: ['Checking', 'A third person checks the box.', [7, 1], [1, 4]], ready_for_dispatch: ['Ready', 'It passed the check and may leave.', [8, 1], [1, 5]],
    cancelled: ['Cancelled', 'The order ends here, and its stock is free again.', [1, 2], [1, 2]], on_hold: ['On hold', 'Operations has to look at something first.', [2, 2], [2, 2]], exception: ['Problem', 'Something is missing or damaged. The warehouse manager decides.', [4, 2], [3, 3]], qc_failed: ['Check failed', 'The box did not pass, with a written reason.', [7, 2], [2, 4]], assigned_to_partner: ['Partner chosen', 'Operations has picked a delivery partner.', [8, 2], [2, 5]],
    handed_over: ['Handed over', 'The delivery partner has the box.', [8, 3], [3, 5]], out_for_delivery: ['On the way', 'The shopper now sees a 4-digit code.', [7, 3], [3, 6]], delivered: ['Delivered', 'The code was right. The order is closed.', [5, 3], [1, 6]],
    delivery_failed: ['Nobody home', 'The door stayed shut.', [7, 4], [3, 7]], reattempt_scheduled: ['Second try', 'Another delivery is planned.', [6, 4], [2, 7]], returned_to_warehouse: ['Sent back', 'The box is in the warehouse again. This is an end.', [5, 4], [1, 7]],
  };
  const T = {
    placed: ['confirmed', 'cancelled'], confirmed: ['released', 'on_hold', 'cancelled'], on_hold: ['released', 'cancelled'], released: ['picking', 'cancelled'], picking: ['picked', 'exception', 'cancelled'], exception: ['picking', 'released', 'cancelled'], picked: ['packing', 'cancelled'], packing: ['qc_pending', 'cancelled'],
    qc_pending: ['ready_for_dispatch', 'qc_failed', 'cancelled'], qc_failed: ['qc_pending', 'picking', 'cancelled'], ready_for_dispatch: ['assigned_to_partner', 'cancelled'], assigned_to_partner: ['handed_over', 'ready_for_dispatch', 'cancelled'], handed_over: ['out_for_delivery', 'cancelled'], out_for_delivery: ['delivered', 'delivery_failed', 'cancelled'],
    delivery_failed: ['reattempt_scheduled', 'returned_to_warehouse', 'cancelled'], reattempt_scheduled: ['out_for_delivery', 'returned_to_warehouse', 'cancelled'], returned_to_warehouse: [], delivered: [], cancelled: [],
  };
  const not = { released: 'Operations releases only a confirmed order.', picking: 'Nobody picks an order that has not been released.', packing: 'Nothing is packed before it is picked.', qc_pending: 'There is no packed box to check yet.', ready_for_dispatch: 'Nothing leaves without passing the check.', out_for_delivery: 'Only a box that was handed over can be on the way.', delivered: 'Only an order that is on the way can be delivered.', confirmed: 'An order is confirmed once, and never twice.', placed: 'An order is placed only once.' };
  let at = 'placed', moves = 0, no = 0;
  const wires = el('svg', { class: 'dw', 'aria-hidden': 'true' }), box = el('i', { class: 'pack', 'aria-hidden': 'true' }), big = el('b'), who = el('p', { class: 'dwho' }), msg = el('p', { class: 'dmsg', 'aria-live': 'polite' }), num = el('p', { class: 'fine' }), again = el('button', { type: 'button', class: 'btn line', text: 'Start again', onclick: () => { at = 'placed'; moves = no = 0; msg.className = 'dmsg'; msg.textContent = 'Where next?'; show(); } });
  const btn = {}; for (const k in S) { const [n, , a, b] = S[k]; btn[k] = el('button', { type: 'button', class: 'st', style: `--c:${a[0]};--r:${a[1]};--mc:${b[0]};--mr:${b[1]}`, text: n, onclick: () => go(k) }); }
  const panel = el('div', { class: 'dpanel' }, el('p', { class: 'tag', text: 'The order is now' }), big, who, msg, el('div', { class: 'drow' }, again, num));
  host.append(wires, panel, ...Object.keys(S).map((k) => btn[k]), box);
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' or ' + a.at(-1));
  function mid(k) { const b = btn[k]; return [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2]; }
  function draw() {
    wires.replaceChildren(); const lines = [];
    for (const a in T) for (const b of T[a]) { if (b === 'cancelled' && a !== at) continue; const hot = a === at; const [x1, y1] = mid(a), [x2, y2] = mid(b), bend = y1 === y2 && Math.abs(x1 - x2) > btn.placed.offsetWidth * 1.9 ? 46 : 0; lines.push([hot, el('path', { d: bend ? `M${x1} ${y1}Q${(x1 + x2) / 2} ${y1 + bend} ${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`, class: hot ? 'hot' : '' })]); }
    lines.sort((a, b) => a[0] - b[0]).forEach(([, p]) => wires.append(p));
    const b = btn[at]; box.style.transform = `translate(${b.offsetLeft + b.offsetWidth - 17}px,${b.offsetTop - 15}px)`;
  }
  function show() {
    const ok = T[at]; for (const k in btn) { btn[k].className = 'st' + (k === at ? ' on' : ok.includes(k) ? ' can' : ''); btn[k].setAttribute('aria-label', S[k][0] + (k === at ? ', the order is here' : ok.includes(k) ? ', allowed next' : '')); }
    big.textContent = S[at][0]; who.textContent = S[at][1]; num.textContent = `${moves} ${moves === 1 ? 'move' : 'moves'}, ${no} refused`; again.disabled = !moves && !no; draw();
  }
  function go(k) {
    if (k === at) return;
    if (T[at].includes(k)) {
      at = k; moves++; msg.className = 'dmsg ok'; msg.textContent = T[k].length ? 'Allowed.' : k === 'delivered' ? (moves === 11 ? 'Delivered in 11 moves. There is no shorter way.' : `Delivered in ${moves} moves. The shortest way is 11.`) : 'This is an end. No state follows it.'; show(); return;
    }
    no++; msg.className = 'dmsg no'; msg.textContent = 'Refused. ' + (T[at].length ? (not[k] && !['confirmed', 'placed'].includes(k) ? not[k] + ' ' : not[k] ? not[k] + ' ' : '') + `From ${S[at][0]} it can go to ${list(T[at].map((n) => S[n][0]))}.` : `${S[at][0]} is an end. Nothing follows it.`);
    num.textContent = `${moves} ${moves === 1 ? 'move' : 'moves'}, ${no} refused`; again.disabled = false;
    if (!calm.matches) { btn[k].classList.remove('nope'); void btn[k].offsetWidth; btn[k].classList.add('nope'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
  }
  msg.textContent = 'Where next?'; show(); new ResizeObserver(draw).observe(host); document.fonts && document.fonts.ready.then(draw);
})();
