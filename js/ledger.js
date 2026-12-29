/* AyurTrace: change a record and see what the database trigger writes. */
(() => {
  const root = document.querySelector('.ledger'); if (!root) return;
  const { el, calm } = K, rec = root.querySelector('.record'), host = root.querySelector('.paperlog');
  let kg = 42.5, saved = 42.5, gone = false;
  const clock = () => new Date().toLocaleTimeString('en-GB'), f = (v) => v.toFixed(1) + ' kg';
  const val = el('output', { text: f(kg) }), msg = el('p', { class: 'dmsg', 'aria-live': 'polite', text: 'Nothing has been changed yet.' }), body = el('tbody');
  const step = (d) => { kg = Math.min(99, Math.max(.5, Math.round((kg + d) * 2) / 2)); val.textContent = f(kg); val.classList.toggle('diff', kg !== saved); save.disabled = gone || kg === saved; };
  const row = (ev, v, old) => { body.querySelectorAll('.fresh').forEach((n) => n.classList.remove('fresh')); const r = el('tr', { class: 'fresh' + (calm.matches ? '' : ' new') }, el('td', { text: ev }), el('td', { text: v }), el('td', { text: old || clock() })); body.append(r); const all = [...body.children]; if (all.length > 7) all[1].remove(); };
  const save = el('button', { type: 'button', class: 'btn solid', text: 'Save the change', disabled: true, onclick: () => { row('changed', f(kg)); msg.textContent = `Saved. The log now holds both weights, ${f(saved)} and ${f(kg)}.`; saved = kg; step(0); } });
  const del = el('button', { type: 'button', class: 'btn line', text: 'Delete the batch', onclick: () => { gone = !gone; row(gone ? 'deleted' : 'added', f(saved)); card.classList.toggle('gone', gone); del.textContent = gone ? 'Enter it again' : 'Delete the batch'; [less, more].forEach((b) => (b.disabled = gone)); msg.textContent = gone ? 'The batch is gone from the list. Its history is not.' : 'A new entry, under the old ones.'; step(0); } });
  const less = el('button', { type: 'button', 'aria-label': 'Half a kilo less', text: '−', onclick: () => step(-.5) }), more = el('button', { type: 'button', 'aria-label': 'Half a kilo more', text: '+', onclick: () => step(.5) });
  const card = el('div', { class: 'rcard' }, el('dl', {}, el('div', {}, el('dt', { text: 'Herb' }), el('dd', { text: 'Tulsi' })), el('div', {}, el('dt', { text: 'Weight' }), el('dd', { class: 'wt' }, less, val, more))), el('div', { class: 'pair' }, save, del));
  rec.append(card, msg);
  host.append(el('p', { class: 'tag', text: 'Log, written by the database' }), el('table', {}, el('thead', {}, el('tr', {}, ['Event', 'Weight', 'Time'].map((t) => el('th', { scope: 'col', text: t })))), body), el('p', { class: 'fine', text: 'This works like the trigger in the project’s database: every insert, change and deletion adds a row. The times are from your own clock.' }));
  row('added', f(42.5), 'at harvest'); body.firstChild.className = '';
})();
