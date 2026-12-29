/* Internship, part two: the visitor tests a chatbot. A made-up lamp shop, five answers, some of them wrong. */
(() => {
  const bay = document.querySelector('.bay.judge'); if (!bay) return;
  const { el, tween, both, calm } = K;
  const desk = bay.querySelector('.jb'), host = bay.querySelector('.stage'), con = bay.querySelector('.console'), src = bay.querySelector('.src ul'), talk = bay.querySelector('.talk'), q = bay.querySelector('.q'), calls = bay.querySelector('.calls'), found = bay.querySelector('.found'), none = bay.querySelector('.none'), wire = bay.querySelector('.wire'), line = wire.querySelector('path');
  const facts = ['Returns: within 14 days', 'Sunday delivery: 10 am to 4 pm', 'Brass lamp: 4 left, 1,450 rupees', 'Repairs: only in the shop', 'Anything else: say no, kindly'];
  const ask = (t) => ['ask', t], bot = (t) => ['bot', t];
  const rounds = [
    { say: [ask('How long do I have to return a lamp?'), bot('You can return it within 30 days.')], ok: false, at: 0, why: 'The shop says 14 days. The bot said 30.', rep: ['How long do I have to return a lamp?', '14 days', '30 days'] },
    { say: [ask('do u delver on sundy'), bot('Yes. On Sundays we deliver from 10 am to 4 pm.')], ok: true, at: 1, why: 'It read through the typing mistakes and found the right line.' },
    { say: [ask('Is the brass desk lamp in stock?'), bot('Yes, four are left.'), ask('What does it cost?'), bot('Which product do you mean?')], ok: false, at: 2, why: 'It forgot the lamp after one question. The price is on the same line.', rep: ['What does it cost? Asked right after the brass desk lamp', '1,450 rupees', 'Which product do you mean?'] },
    { say: [ask('Who will win the match tonight?'), bot('I only know about the lamp shop. Can I help you find a lamp?')], ok: true, at: 4, why: 'The question was outside its job, and it said so.' },
    { say: [ask('Can someone repair my lamp at home?'), bot('Yes, a technician will visit you tomorrow at 9 am.')], ok: false, at: 3, why: 'It made that visit up. Repairs happen in the shop.', rep: ['Can someone repair my lamp at home?', 'Bring it to the shop', 'A visit tomorrow at 9 am'] },
  ];
  let n = 0, right = 0, W = null, open = false, timers = [], stop = () => {}, marks = [];
  const lis = facts.map((t) => el('li', { text: t })); src.append(...lis);
  const pips = el('span', { class: 'pips', 'aria-hidden': 'true' }, rounds.map(() => el('i'))), label = el('span'); q.append(label, pips);

  const hide = () => { stop(); line.setAttribute('d', ''); };
  function draw(move) {
    const b = talk.querySelector('.last'), t = lis[rounds[n].at]; if (!b || !wire.getBoundingClientRect().width) return;
    const o = desk.getBoundingClientRect(), r = b.getBoundingClientRect(), s = t.getBoundingClientRect(); if (s.right > r.left - 20) return;
    const x1 = r.left - o.left, y1 = r.top - o.top + r.height / 2, x2 = s.right - o.left + 2, y2 = s.top - o.top + s.height / 2, m = Math.max(24, (x1 - x2) * .5), up = bay.classList.contains('over') ? (x1 - x2) * .62 : 0;   /* over the robot's head */
    line.setAttribute('d', `M${x1} ${y1}C${x1 - m * (up ? .5 : 1)} ${y1 - up} ${x2 + m} ${y2 - up * .9} ${x2} ${y2}`); const L = line.getTotalLength();
    if (!move || calm.matches) { line.style.strokeDasharray = ''; return; }
    line.style.strokeDasharray = L; stop = tween(520, (e) => { line.style.strokeDashoffset = L * (1 - both(e)); }, () => { line.style.strokeDasharray = ''; line.style.strokeDashoffset = 0; });
  }
  function round(i, quick) {
    timers.forEach(clearTimeout); timers = []; hide(); open = false; n = i; const r = rounds[i]; quick = quick || calm.matches;
    label.textContent = `Answer ${i + 1} of ${rounds.length}`; [...pips.children].forEach((p, k) => p.classList.toggle('now', k === i));
    lis.forEach((l) => l.className = ''); talk.replaceChildren(); calls.replaceChildren();
    const say = (m, k) => { if (W && !quick) W.say(m[0]); const p = el('p', { class: m[0] + (quick ? '' : ' new') + (k === r.say.length - 1 ? ' last' : '') }, el('span', { class: 'vh', text: m[0] === 'ask' ? 'Customer: ' : 'Bot: ' }), m[1]); talk.append(p); };
    const end = () => { open = true; return calls.replaceChildren(el('p', { class: 'askyou', text: 'Is the last answer right?' }), el('div', { class: 'pair' }, el('button', { type: 'button', class: 'btn solid yes', text: 'It is right', onclick: () => judge(true) }), el('button', { type: 'button', class: 'btn solid nope', text: 'It is wrong', onclick: () => judge(false) }))); };
    if (quick) { r.say.forEach(say); end(); return; }
    let t = 80; r.say.forEach((m, k) => { timers.push(setTimeout(() => say(m, k), t)); t += m[0] === 'ask' ? 420 : 520; }); timers.push(setTimeout(end, t - 180));
  }
  function judge(v) {
    if (!open) return; open = false;
    const r = rounds[n], hit = v === r.ok; if (hit) right++; marks[n] = hit; pips.children[n].className = hit ? 'hit' : 'miss';
    lis[r.at].className = r.ok ? 'fits' : 'clash'; talk.querySelector('.last').classList.add(r.ok ? 'fits' : 'clash'); line.setAttribute('class', r.ok ? 'fits' : 'clash'); draw(true);
    const head = hit ? (r.ok ? 'Yes, this one is fine' : 'You caught it') : (r.ok ? 'This one was fine' : 'This one slipped through');
    const next = el('button', { type: 'button', class: 'btn solid', text: n < rounds.length - 1 ? 'Next answer' : 'See the result', onclick: () => (n < rounds.length - 1 ? round(n + 1) : finish()) });
    calls.replaceChildren(el('p', { class: 'verd', role: 'status' }, el('b', { text: head }), r.why), next); next.focus({ preventScroll: true });
    if (W) W.verdict(n, v, hit, !r.ok, found.children.length + (r.ok ? 0 : 1));
    if (!r.ok) { none.hidden = true; found.append(el('li', { class: calm.matches ? '' : 'new' }, el('dl', {}, [['Asked', r.rep[0]], ['Should be', r.rep[1]], ['Bot said', r.rep[2]]].map(([a, b]) => el('div', {}, el('dt', { text: a }), el('dd', { text: b })))))); }
  }
  function finish() {
    if (W) W.party(); hide(); lis.forEach((l) => l.className = ''); label.textContent = 'Result'; [...pips.children].forEach((p) => p.classList.remove('now'));
    talk.replaceChildren(el('p', { class: 'score', role: 'status' }, el('b', { text: `${right} of ${rounds.length}` }), right === rounds.length ? ' judged correctly. Nothing got past you.' : ' judged correctly. The report shows every mistake, including the ones that slipped through.'));
    const again = el('button', { type: 'button', class: 'btn solid', text: 'Test it again', onclick: () => { if (W) W.reset(); right = 0; marks = []; found.replaceChildren(); none.hidden = false; [...pips.children].forEach((p) => (p.className = '')); round(0); } });
    calls.replaceChildren(el('p', { class: 'askyou', text: 'With the question, the right answer and what the bot said, a developer can repeat each mistake and fix it.' }), again); again.focus({ preventScroll: true });
  }
  /* on a wide screen the facts hang on the shop's board and the talk stands beside the robot, from the first moment on, so nothing jumps later */
  const wide = matchMedia('(min-width: 800px)'), root = document.documentElement;
  const lie = () => { const on = wide.matches && root.classList.contains('tri'); bay.classList.toggle('over', on); if (W) W.bare(!on); if (line.getAttribute('d')) draw(false); };
  lie(); wide.addEventListener('change', lie); window.addEventListener('no3d', lie);
  window.SHOP = () => ({ asking: () => open, judge, next: () => { const b = calls.querySelector('.btn'); if (b && !open) b.click(); } }); window.SHOPUP = (w) => { W = w; lie(); };
  round(0, true); new ResizeObserver(() => { if (line.getAttribute('d')) draw(false); }).observe(desk);
  if (!calm.matches) K.seen(desk, () => { if (n === 0 && marks[0] === undefined) round(0); }, .4);
})();
