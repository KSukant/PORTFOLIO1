/* The project viewers. All of them show real screens; AyurTrace also shows its log. */
(() => {
  const { el, tween, both, mix, clamp, calm } = K;

  /* One larger window, shared. */
  const dlg = document.querySelector('.zoom'), big = dlg.querySelector('img'), cap = dlg.querySelector('figcaption');
  let bound = null;
  const fill = () => { const v = bound.view(); big.src = v.src; big.alt = v.alt; cap.textContent = v.cap; dlg.querySelector('.zp').disabled = bound.v.i === 0; dlg.querySelector('.zn').disabled = bound.v.i === bound.v.steps.length - 1; };
  const openBig = (v, view) => { v.stop(); bound = { v, view }; dlg.classList.remove('single'); fill(); dlg.showModal(); };
  window.openOne = (src, alt) => { bound = null; dlg.classList.add('single'); big.src = src; big.alt = alt; cap.textContent = alt; dlg.showModal(); };
  dlg.querySelector('.zp').onclick = () => { bound.v.step(-1, true); fill(); };
  dlg.querySelector('.zn').onclick = () => { bound.v.step(1, true); fill(); };
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => { if (!bound) return; if (e.key === 'ArrowRight' && !dlg.querySelector('.zn').disabled) dlg.querySelector('.zn').click(); if (e.key === 'ArrowLeft' && !dlg.querySelector('.zp').disabled) dlg.querySelector('.zp').click(); });

  /* A phone-shaped frame that wipes from one screen to the next. */
  function frame(label, w, h, open) {
    const btn = el('button', { type: 'button', class: 'scr', 'aria-label': label, style: `aspect-ratio:${w}/${h}`, onclick: open }, el('span', { class: 'plus', 'aria-hidden': 'true' }));
    let top = null, job = 0;
    btn.swap = async (src, alt, wait = 0, quick = false) => {
      const id = ++job, img = el('img', { src, alt, width: w, height: h, draggable: 'false' });
      await Promise.all([img.decode().catch(() => {}), wait ? new Promise((r) => setTimeout(r, wait)) : 0]);
      if (id !== job) return;
      btn.querySelectorAll('img').forEach((n) => { if (n !== top) n.remove(); });
      btn.append(img);
      if (!quick && !calm.matches) { img.classList.add('in'); img.addEventListener('animationend', () => { img.classList.remove('in'); btn.querySelectorAll('img').forEach((n) => { if (n !== img && n !== top) n.remove(); }); }, { once: true }); } else if (top) top.remove();
      top = img;
    };
    return btn;
  }
  const near = (node, cb) => { let done = false; K.watch(node, (on, io) => { if (on && !done) { done = true; io && io.disconnect(); cb(); } }, '700px 0px'); };

  /* The first time a viewer is properly on screen. Someone who is already pressing buttons does not wait for it. */
  const arrive = (node, cb) => { let done = false; const f = () => { if (!done) { done = true; cb(); } }; if (calm.matches) return near(node, f); K.seen(node, f, .28); node.closest('.viewer').addEventListener('click', f, { once: true, capture: true }); };

  /* EROS ------------------------------------------------------------------ */
  const er = document.getElementById('v-eros');
  if (er) {
    const who = ['patient', 'driver', 'hospital', 'control'], label = { patient: 'Patient', driver: 'Driver', hospital: 'Hospital', control: 'Control room' };
    const steps = [
      { name: 'Call', title: 'Someone calls for help', text: 'One tap on what is happening. No login needed. Everyone else is still waiting for a case.', on: ['patient'], msg: [], alt: ['Six choices for what is happening, on a map', 'You are free, 0 trips today', 'No one is coming right now, 3 ICU beds free', '17 free ambulances, 83 free beds, 0 open cases'] },
      { name: 'Ask both', title: 'Both are asked at the same moment', text: 'The driver and the hospital each have 30 seconds. If one stays silent, the next best is asked.', on: ['driver', 'hospital'], msg: [['patient', 'driver'], ['patient', 'hospital'], ['patient', 'control']], alt: ['Asking the nearest suitable crew', 'New case, heart, 30 seconds to accept', 'New patient, can you take them, 29 seconds left', '1 open case, 16 free ambulances'] },
      { name: 'Driver', title: 'The driver accepts', text: 'The patient sees a name and a time at once. The hospital is still deciding.', on: ['driver'], msg: [['driver', 'patient'], ['driver', 'control']], alt: ['5 minutes until ambulance 07 reaches you, bed not ready yet', 'Drive 280 metres, then turn right, asking the hospital for a bed', 'New patient, can you take them, 25 seconds left', 'Heart case, 5 minutes, coming'] },
      { name: 'Hospital', title: 'The hospital holds a bed', text: 'One tap holds ICU bed 6 and calls Dr. Meera, the heart doctor. Everyone sees it.', on: ['hospital'], msg: [['hospital', 'driver'], ['hospital', 'patient'], ['hospital', 'control']], alt: ['Bed, doctor and trolley are ready at gate 2', 'Bed and doctor are ready, 5 minutes to the patient', 'ICU bed 6 held, Dr. Meera ready, 8 minutes to your gate', '82 free beds, one fewer than before'] },
      { name: 'Report', title: 'The crew reports from the patient’s side', text: 'Awake, breathing, on oxygen. The hospital sees each tap before the ambulance moves.', on: ['driver'], msg: [['driver', 'hospital'], ['driver', 'patient']], alt: ['The crew is with the patient', 'How is the patient now: awake, breathing, on oxygen', 'Awake, breathing, on oxygen, 4 minutes to your gate', 'Heart case, here, aboard'] },
      { name: 'Drive', title: 'On the way to a bed that is ready', text: 'The patient is told to go to gate 2, not to the front desk.', on: ['driver', 'patient'], msg: [['driver', 'patient'], ['driver', 'hospital'], ['driver', 'control']], alt: ['2 minutes to the hospital, go to gate 2', '3 minutes to gate 2, Coastline Hospital', 'Ambulance 07 is coming to you, 3 minutes', 'Heart case, 3 minutes, moving'] },
      { name: 'Arrive', title: 'At gate 2', text: 'The driver taps once. Now the hospital has to confirm that it has the patient.', on: ['driver'], msg: [['driver', 'hospital'], ['driver', 'patient'], ['driver', 'control']], alt: ['You have arrived at the hospital, go straight in', 'Waiting for the hospital to receive the patient', 'Here, ambulance 07 is at gate 2', 'Heart case, here, arrived'] },
      { name: 'Close', title: 'The case closes', text: 'The patient is with the doctor, the ambulance is free again, and the bed count is right everywhere.', on: ['hospital'], msg: [['hospital', 'patient'], ['hospital', 'driver'], ['hospital', 'control']], alt: ['Safe, the patient is with the doctor', 'You are free, 1 trip today', 'No one is coming right now, 2 ICU beds free', '17 free ambulances, 0 open cases'] },
    ];
    const svg = el('svg', { class: 'msgs', 'aria-hidden': 'true' }), figs = {}, scr = {};
    const src = (i, w) => `img/eros/${i + 1}-${w}.webp`;
    const rail = el('div', { class: 'rail' }, svg);
    let v = null;
    who.forEach((w, k) => {
      scr[w] = frame(`Open the ${label[w].toLowerCase()} screen larger`, 600, 1169, () => openBig(v, () => ({ src: src(v.i, w), alt: steps[v.i].alt[k], cap: `${label[w]}, step ${v.i + 1}: ${steps[v.i].title}` })));
      figs[w] = el('figure', { 'data-who': w }, el('figcaption', { text: label[w] }), scr[w]); rail.append(figs[w]);
    });
    const strip = el('div', { class: 'strip', tabindex: 0, role: 'group', 'aria-label': 'Four EROS screens at the same moment. Scroll sideways on a small screen.' }, rail);
    let stop = () => {}, live = false;

    function arcs(s, moving) {
      moving = moving && !calm.matches; stop(); svg.replaceChildren();
      const o = rail.getBoundingClientRect(), x = {};
      who.forEach((w) => { const r = figs[w].getBoundingClientRect(); x[w] = r.left - o.left + r.width / 2; });
      const Y = 42, ps = s.msg.map(([a, b]) => {
        const d = Math.abs(who.indexOf(a) - who.indexOf(b)), top = Y - [0, 22, 34, 42][d];
        const p = el('path', { d: `M${x[a]} ${Y - 8}C${mix(x[a], x[b], .12)} ${top - 6} ${mix(x[a], x[b], .88)} ${top - 6} ${x[b]} ${Y - 8}` }); svg.append(p); return p;
      });
      who.forEach((w) => svg.append(el('circle', { cx: x[w], cy: Y, r: s.on.includes(w) ? 7.5 : 5, class: s.on.includes(w) ? 'on' : '' })));
      const runs = ps.map((p) => { const n = p.getTotalLength(), c = el('circle', { r: 5, class: 'run' }); if (moving) { p.style.strokeDasharray = n; p.style.strokeDashoffset = n; svg.append(c); } return [p, n, c]; });
      if (moving) stop = tween(620, (t) => { const e = both(clamp((t - .16) / .84)); runs.forEach(([p, n, c]) => { p.style.strokeDashoffset = n * (1 - e); const q = p.getPointAtLength(n * e); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); }); }, () => runs.forEach(([p, , c]) => { p.style.strokeDasharray = ''; c.remove(); }));
      else runs.forEach(([p]) => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; });
    }
    function show(s, i, was) {
      const ahead = was >= 0 && i === was + 1, sent = new Set(s.msg.map((m) => m[0]));
      who.forEach((w, k) => { figs[w].classList.toggle('on', s.on.includes(w)); if (live) scr[w].swap(src(i, w), steps[i].alt[k], was < 0 ? k * 150 : ahead && !sent.has(w) && s.msg.length ? 520 : 0); });
      if (live) requestAnimationFrame(() => arcs(s, ahead));
      if (strip.scrollWidth > strip.clientWidth + 8 && was >= 0) { const f = figs[s.on[0]]; strip.scrollTo({ left: f.offsetLeft - (strip.clientWidth - f.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }
      if (live && i + 1 < steps.length) who.forEach((w) => { new Image().src = src(i + 1, w); });
    }
    v = new Viewer(er, { steps, stage: strip, show, note: 'Real screens from the app, all taken at the same moment while one made-up emergency ran through it. Press a screen to see it larger.' });
    near(er, () => who.forEach((w) => { new Image().src = src(v.i, w); }));
    arrive(strip, () => { live = true; show(steps[v.i], v.i, -1); });
    let rt = 0; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => live && arcs(steps[v.i], false), 80); }).observe(rail);
  }

  /* HyperMart ------------------------------------------------------------- */
  const hy = document.getElementById('v-hyper');
  if (hy) {
    /* at: the part of the staff screen that matters in this step, as left, top, right and bottom */
    const steps = [
      { name: 'Choose', role: 'Operations', desk: 2, on: 'shop', at: [0, 0, 1, .5], msg: 0, title: 'The shopper picks a grade', text: 'Grade B has small marks and costs 10% less. The shopper also says what should happen if the item is missing.', alt: ['Fresh Tomatoes with grade B chosen, 29 rupees a kilo', 'No confirmed orders are waiting'] },
      { name: 'Pay', role: 'Operations', desk: 2, on: 'shop', at: [0, 0, 1, .5], msg: 1, title: 'The shopper pays', text: 'The server works out every price again before it accepts the order. The browser is never trusted with money.', alt: ['Checkout, UPI chosen, pay 214 rupees', 'No confirmed orders are waiting'] },
      { name: 'Release', role: 'Operations', desk: 3, on: 'desk', at: [.262, .17, .985, .56], msg: -1, title: 'Operations checks and releases', text: 'Paid, in stock, inside the delivery area. Only then does the warehouse see the order.', alt: ['Order confirmed, it can still be cancelled', 'Order for 214 rupees with five checks passed: release, hold or cancel'] },
      { name: 'Assign', role: 'Warehouse manager', desk: 4, on: 'desk', at: [.222, .19, .985, .77], msg: -1, title: 'The manager names three people', text: 'A picker, a packer and a checker. Each of them sees only their own task.', alt: ['Being picked', 'Picker, packer and quality checker are chosen for the order'] },
      { name: 'Pick', role: 'Picker', desk: 5, on: 'desk', at: [.285, .31, .922, .86], msg: -1, title: 'The picker weighs the bag', text: '5,700 grams instead of 6,000. That is inside the 10% limit, so the shopper gets the difference back.', alt: ['Being picked', 'Estimated weight 6000 g, actual 5700 g, complete picking'] },
      { name: 'Pack', role: 'Packer', desk: 6, on: 'desk', at: [.285, .385, .922, 1], msg: -1, title: 'The packer scans every item', text: 'The box cannot be closed before all six are scanned and the label is printed.', alt: ['Being picked', 'Scanned 6 of 6, box M, label printed'] },
      { name: 'Check', role: 'Quality checker', desk: 7, on: 'desk', at: [.285, .53, .922, 1], msg: -1, title: 'A third person checks the box', text: 'Pass, hold or fail. A fail needs a written reason.', alt: ['Packed and checked', 'Inspection checklist with pass, hold and fail'] },
      { name: 'Door', role: 'Delivery partner', desk: 8, on: 'both', at: [.205, .09, .99, .66], msg: 1, title: 'Four digits at the door', text: 'The shopper sees a code. The delivery partner has to type the same one, so nobody can close an order from the van.', alt: ['Out for delivery, delivery code 7345', 'Delivery code 7345 typed in, verify code and deliver'] },
      { name: 'Done', role: 'Delivery partner', desk: 9, on: 'shop', at: [.205, .09, .99, .56], msg: -1, title: 'Delivered', text: 'The order closes on both sides. The shopper still has a button for a quality complaint.', alt: ['Delivered, with a button for a quality complaint', 'The order is marked as delivered'] },
    ];
    let v = null, live = false, stop = () => {};
    const narrow = () => B.clientWidth / (B.clientHeight || 1) < 1.05, ph = (i) => `img/hyper/${i + 1}-phone.webp`, dk = (i) => `img/hyper/${steps[i].desk}-${narrow() ? 'slim' : 'desk'}.webp`;
    const A = frame('Open the shopper’s screen larger', 600, 1169, () => openBig(v, () => ({ src: ph(v.i), alt: steps[v.i].alt[0], cap: `Shopper, step ${v.i + 1}: ${steps[v.i].title}` })));
    const B = frame('Open the staff screen larger', 1760, 1107, () => openBig(v, () => ({ src: `img/hyper/${steps[v.i].desk}-desk.webp`, alt: steps[v.i].alt[1], cap: `${steps[v.i].role}, step ${v.i + 1}: ${steps[v.i].title}` })));
    B.style.aspectRatio = ''; B.classList.add('lap');
    const svg = el('svg', { class: 'msgs', 'aria-hidden': 'true' }), role = el('figcaption'), fa = el('figure', { class: 'fa' }, el('figcaption', { text: 'Shopper' }), A), fb = el('figure', { class: 'fb' }, role, B), pair = el('div', { class: 'both' }, svg, fa, fb);
    const strip = el('div', { class: 'strip', tabindex: 0, role: 'group', 'aria-label': 'The shopper’s phone and the staff screen at the same moment. Scroll sideways on a small screen.' }, pair);
    const arc = (dir, moving) => {
      stop(); svg.replaceChildren(); const o = pair.getBoundingClientRect(), a = fa.getBoundingClientRect(), b = fb.getBoundingClientRect(), x1 = a.left - o.left + a.width / 2, x2 = b.left - o.left + b.width / 2, p = el('path', { d: `M${x1} 34C${mix(x1, x2, .15)} 4 ${mix(x1, x2, .85)} 4 ${x2} 34` });
      svg.append(el('circle', { cx: x1, cy: 42, r: fa.classList.contains('on') ? 7.5 : 5, class: fa.classList.contains('on') ? 'on' : '' }), el('circle', { cx: x2, cy: 42, r: fb.classList.contains('on') ? 7.5 : 5, class: fb.classList.contains('on') ? 'on' : '' })); if (!dir) return; svg.prepend(p);
      if (!moving || calm.matches) return; const n = p.getTotalLength(), c = el('circle', { r: 5, class: 'run' }); svg.append(c); p.style.strokeDasharray = n;
      stop = tween(680, (t) => { const e = both(clamp((t - .12) / .88)), k = dir > 0 ? e : 1 - e; p.style.strokeDashoffset = dir > 0 ? n * (1 - e) : -n * (1 - e); const q = p.getPointAtLength(n * k); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); }, () => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; c.remove(); });
    };
    /* The picture always covers its frame. zoom() brings one part of it as close as it fits. */
    const zoom = (at) => {
      const fw = B.clientWidth, fh = B.clientHeight, iw = fh * 1760 / 1107, [x0, y0, x1, y1] = at, least = Math.max(1, fw / iw), z = clamp(Math.min(fw / ((x1 - x0) * iw), fh / ((y1 - y0) * fh)), least, 2.1), put = (n, v) => B.style.setProperty(n, v + 'px');
      B.classList.toggle('slimpic', narrow()); put('--iw', iw); put('--ih', fh); B.style.setProperty('--s', z); put('--tx', clamp(fw / 2 - (x0 + x1) / 2 * iw * z, fw - iw * z, 0)); put('--ty', clamp(fh / 2 - (y0 + y1) / 2 * fh * z, fh - fh * z, 0));
    };
    function show(s, i, was) {
      const ahead = was >= 0 && i === was + 1; fa.classList.toggle('on', s.on !== 'desk'); fb.classList.toggle('on', s.on !== 'shop'); role.textContent = s.role;
      if (live) {
        B.classList.add('flat'); A.swap(ph(i), s.alt[0], ahead && s.msg < 0 ? 560 : 0); const same = was >= 0 && steps[was].desk === s.desk; if (!same || was < 0) B.swap(dk(i), s.alt[1], ahead && s.msg > 0 ? 560 : 0);
        clearTimeout(show.t); show.t = setTimeout(() => { B.classList.remove('flat'); zoom(s.at); }, same ? 60 : calm.matches ? 0 : 1050); if (!same) zoom([0, 0, 1, .5]);
        requestAnimationFrame(() => arc(s.msg, ahead)); if (i + 1 < steps.length) { new Image().src = ph(i + 1); new Image().src = dk(i + 1); }
      }
      if (strip.scrollWidth > strip.clientWidth + 8 && was >= 0) { const f = s.on === 'desk' ? fb : fa; strip.scrollTo({ left: f.offsetLeft - (strip.clientWidth - f.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }
    }
    v = new Viewer(hy, { steps, stage: strip, show, note: 'Real screens from the app on demo data, taken while one order ran through it. The staff screen moves closer to the part that matters. Press a screen to see all of it.' });
    near(hy, () => { new Image().src = ph(v.i); new Image().src = dk(v.i); });
    arrive(strip, () => { live = true; show(steps[v.i], v.i, -1); });
    let rt = 0; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (!live) return; const s = steps[v.i]; arc(s.msg, false); if (B.classList.contains('slimpic') !== narrow()) B.swap(dk(v.i), s.alt[1], 0, true); zoom(s.at); }, 80); }).observe(pair);
  }

  /* SFM-GNN+ --------------------------------------------------------------- */
  const sf = document.getElementById('v-res');
  if (sf) {
    const steps = [
      { name: 'Graph', title: 'A ransomware flow becomes a graph', text: 'Its program, file, socket and flow, and the four numbers that gave it away.', alt: 'Dashboard: process, file and socket are joined with a red flow named ransomware. Below, four bars: L7_PROTO, TCP_WIN_MAX_IN, TCP_FLAGS, L4_DST_PORT' },
      { name: 'Feed', title: 'Every flow gets an answer', text: 'Attacks are red, normal traffic is green. The buttons send in a test attack from the public data.', alt: 'Dashboard: a list of flows, ransomware 99.9% and backdoor 100% in quarantine, benign flows allowed. Buttons to send in attacks' },
      { name: 'Block', title: 'The rule stands beside the alarm', text: 'Each confirmed attack gets its rule for the switch. One press releases it again.', alt: 'Dashboard: seven flows, three confirmed attacks, and a table with an OpenFlow rule for each of them' },
      { name: 'Learn', title: 'Three sites, one learning round', text: 'All three updates are small, so the server accepts them.', alt: 'Dashboard: headquarters, cloud and branch, each with its public key and an update of size 0.004, all accepted' },
      { name: 'Poison', title: 'A poisoned update is thrown out', text: 'The cloud site sends an update of size 4,305. The limit is 15.', alt: 'Dashboard: the update of the cloud site has size 4304.9 and is dropped, the other two are accepted' },
    ];
    let v = null, live = false; const src = (i) => `img/res/${i + 1}.webp`, scr = frame('Open the dashboard larger', 1480, 1000, () => openBig(v, () => ({ src: src(v.i), alt: steps[v.i].alt, cap: `Step ${v.i + 1}: ${steps[v.i].title}` })));
    const show = (s, i) => { if (!live) return; scr.swap(src(i), s.alt); if (i + 1 < steps.length) new Image().src = src(i + 1); };
    v = new Viewer(sf, { steps, stage: el('div', { class: 'wide1' }, scr), show, ms: 4600, note: 'The real dashboard of the project. For these pictures it was fed with flows from the public data and the answers of the trained model. Addresses and program names are made up.' });
    near(sf, () => { new Image().src = src(0); }); arrive(scr, () => { live = true; show(steps[v.i], v.i); });
  }

  /* AyurTrace ------------------------------------------------------------- */
  const ay = document.getElementById('v-ayur');
  if (ay) {
    const steps = [
      { name: 'Farm', title: 'The farmer records the harvest', text: 'Herb, weight, date and place. The batch gets its own number.', state: 1, rows: 1, alt: 'Farmer’s form: Tulsi, batch number, 42.5 kg, harvest date' },
      { name: 'Lab', title: 'The lab adds a test', text: 'The result belongs to the batch, so it can be found from any pack made with it.', state: 2, rows: 3, alt: 'Lab’s form: moisture content, test date, laboratory, technician' },
      { name: 'Drying', title: 'Drying: 42.5 kg becomes 12.8 kg', text: 'Each processing step is stored with its own weight.', state: 3, rows: 5, alt: 'Processing form: drying, output weight 12.8 kg' },
      { name: 'Packing', title: 'Packing completes the batch', text: 'The last step moves the batch to Completed.', state: 4, rows: 7, alt: 'Processing form: packaging, output weight 12.4 kg' },
      { name: 'Buyer', title: 'Anyone can follow the pack back', text: 'The public page needs no login. The batch number on the pack is enough.', state: 4, rows: 7, alt: 'Public page: drying 12.80 kg, final packaging 12.40 kg, collector Ravi Cooperative' },
    ];
    const log = [['batches', 'added', 'Collected'], ['quality_tests', 'added', 'moisture'], ['batches', 'changed', 'Quality Check'], ['processing_steps', 'added', 'drying'], ['batches', 'changed', 'In Processing'], ['processing_steps', 'added', 'packaging'], ['batches', 'changed', 'Completed']];
    const states = ['Collected', 'Quality Check', 'In Processing', 'Completed'].map((t) => el('li', { text: t }));
    const rows = log.map((r) => el('tr', {}, r.map((c) => el('td', { text: c }))));
    let v = null, live = false; const src = (i) => `img/ayur/${i + 1}.webp`;
    const scr = frame('Open the AyurTrace screen larger', 600, 1062, () => openBig(v, () => ({ src: src(v.i), alt: steps[v.i].alt, cap: `Step ${v.i + 1}: ${steps[v.i].title}` })));
    const stage = el('div', { class: 'trace' }, el('div', { class: 'one' }, scr), el('div', { class: 'rec' }, el('div', {}, el('p', { class: 'tag', text: 'State of the batch' }), el('ol', { class: 'states' }, states)), el('div', { class: 'log' }, el('p', { class: 'tag', text: 'Log, written by the database itself' }), el('table', {}, el('thead', {}, el('tr', {}, ['Table', 'Event', 'Value'].map((t) => el('th', { scope: 'col', text: t })))), el('tbody', {}, rows)))));
    const show = (s, i, was) => {
      if (live) { scr.swap(src(i), s.alt); if (i + 1 < steps.length) new Image().src = src(i + 1); }
      states.forEach((n, k) => { n.classList.toggle('done', k < s.state - 1); n.classList.toggle('on', k === s.state - 1); });
      const before = i ? steps[i - 1].rows : 0;
      rows.forEach((r, k) => { const vis = live && k < s.rows, fresh = vis && k >= before; r.classList.toggle('vis', vis); r.classList.toggle('fresh', fresh); const cut = Math.max(0, s.rows - 2); r.classList.toggle('tail', k === cut || k === cut + 1); r.style.setProperty('--d', fresh ? `${260 + (k - before) * 200}ms` : '0ms'); r.setAttribute('aria-hidden', String(!vis)); });
    };
    v = new Viewer(ay, { steps, stage, show, ms: 4600, note: 'Real screens and real log rows from the app, running on a made-up batch.' });
    near(ay, () => { new Image().src = src(v.i); });
    arrive(stage, () => { live = true; show(steps[v.i], v.i, -1); });
  }
})();
