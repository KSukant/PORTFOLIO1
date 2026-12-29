/* Every project shows its scene first. All the rest lies in a box beside it: one press takes out the file with every detail.
   Without this file all parts are simply shown, one below the other. */
(() => {
  const { el, calm } = K, svgNS = (h) => { const n = el('i', { class: 'mini', 'aria-hidden': 'true' }); n.innerHTML = `<svg viewBox="0 0 100 74" fill="none">${h}</svg>`; return n; };
  const line = (x, y, w, c = '#171615', h = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`;
  /* a small drawing for every kind of paper */
  const MINI = {
    text: line(8, 8, 60) + [22, 32, 42].map((y, i) => line(8, y, [84, 78, 52][i], '#b7b2a4', 4)).join('') + line(8, 56, 36, '#3156d8', 10),
    tools: ['#3156d8', '#e94b35', '#171615', '#f7c645', '#8a8d61', '#3156d8'].map((c, i) => line(8 + (i % 2) * 44, 8 + Math.floor(i / 2) * 20, 38, c, 13)).join(''),
    plan: '<g stroke="#fff" stroke-width="2.4"><path d="M29 22h18M65 22h14v20M56 32v14M29 56h18"/><path d="M8 13h21v18H8zM47 13h18v18H47zM70 44h20v16H70zM8 46h21v18H8zM47 46h18v18H47z" fill="rgba(255,255,255,.16)"/></g>',
    tables: '<g fill="#fff" stroke="#3156d8" stroke-width="2.2"><path d="M8 9h34v26H8zM58 9h34v26H58zM33 45h34v24H33z"/><path d="M8 17h34M58 17h34M33 53h34M42 22h16M25 35v18h8M75 35v18h-8"/></g>',
    choices: [10, 32, 54].map((y, i) => `<path d="m8 ${y + 5} 5 5 9-10" stroke="${i === 1 ? '#e94b35' : '#2f9e62'}" stroke-width="3.6"/>` + line(32, y, 58, '#171615', 5) + line(32, y + 9, 42, '#b7b2a4', 4)).join(''),
    ask: '<path d="M12 10h62a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H40L26 62V48H12a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6Z" fill="#3156d8"/>' + line(18, 22, 46, '#fff', 5) + line(18, 33, 30, '#fff', 5),
    dials: [12, 27, 42, 57].map((y, i) => line(8, y, 84, '#d8d2c2', 7) + line(8, y, [70, 22, 46, 12][i], i ? '#3156d8' : '#e94b35', 7)).join(''),
    steps: '<path d="M14 58h18V44h18V30h18V16h22" stroke="#3156d8" stroke-width="5"/><circle cx="14" cy="58" r="6" fill="#e94b35"/>',
    share: '<g stroke="#3156d8" stroke-width="3"><path d="M22 20 50 50 78 20M50 50v14"/></g><g fill="#e94b35"><circle cx="22" cy="18" r="9"/><circle cx="50" cy="52" r="10"/><circle cx="78" cy="18" r="9"/></g>',
  };
  const KIND = { Overview: ['text', 'Overview'], 'Four fixes': ['steps', 'Four fixes'], 'Tech stack': ['tools', 'Tech stack'], 'High-level design': ['plan', 'High level'], 'Low-level design': ['tables', 'Low level'], Decisions: ['choices', 'Decisions'], 'How it works': ['steps', 'Steps'], 'Learn together': ['share', 'Learning'], 'Try the model': ['dials', 'Try it'], 'State and next': ['ask', 'State'] };
  const SHOT = { HyperMart: 'img/hyper/2-desk.webp', EROS: 'img/eros/3-control.webp', AyurTrace: 'img/ayur/2.webp', 'SFM-GNN+': 'img/res/1.webp' }, BOX = { HyperMart: 'hyper', EROS: 'eros', AyurTrace: 'ayur', 'SFM-GNN+': 'res' };
  const WHAT = { HyperMart: 'The problem, four fixes, screens and design', EROS: 'Uses, impact, screens, stack and design', AyurTrace: 'Uses, impact, screens, stack and design', 'SFM-GNN+': 'Twelve steps, screens, the model to try' };

  /* One history step stands for an open file, so a phone's back button closes it. Going back takes a moment: a file opened meanwhile waits for its own step. */
  const SHELF = { files: [], hist: false, pause: false, leaving: null, settle() { const q = SHELF.leaving; SHELF.leaving = null; if (q) q.forEach((f) => f()); },
    back() { if (!SHELF.hist) return; SHELF.hist = false; SHELF.leaving = []; try { history.back(); setTimeout(SHELF.settle, 700); } catch (e) { SHELF.settle(); } } };
  addEventListener('popstate', () => { if (SHELF.leaving) return SHELF.settle(); SHELF.hist = false; SHELF.files.forEach((f) => f()); });
  document.querySelectorAll('.tabbed').forEach((root) => {
    const panes = [...root.querySelectorAll(':scope > .pane')], name = root.dataset.title, tray = root.closest('.tray'), home = tray.closest('.case') || tray.closest('section');
    /* the file */
    const tabs = panes.map((p, i) => el('button', { type: 'button', role: 'tab', id: `${p.id}-tab`, 'aria-controls': p.id, text: p.dataset.name, onclick: () => go(i, true) }));
    const list = el('div', { class: 'tabs', role: 'tablist', 'aria-label': `Parts of ${name}` }, tabs), shut = el('button', { type: 'button', class: 'shut', 'aria-label': `Close the ${name} file` }); shut.innerHTML = '<span>Close</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
    const file = el('dialog', { class: 'dossier', 'aria-label': `${name}, every detail` }), next = el('button', { type: 'button', class: 'btn solid' }), back = el('button', { type: 'button', class: 'btn line', text: 'Back to the page' });
    tray.after(file); file.append(el('div', { class: 'file-top' }, el('b', { class: 'file-name', text: name }), el('div', { class: 'tabbar' }, list), shut), tray); root.after(el('div', { class: 'file-end' }, next, back));
    panes.forEach((p) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', `${p.id}-tab`); });
    let now = -1;
    function go(i, by) {
      const last = i === panes.length - 1; next.textContent = last ? 'Start again' : `Next: ${panes[i + 1].dataset.name}`; next.onclick = () => { go(last ? 0 : i + 1, true); tabs[last ? 0 : i + 1].focus({ preventScroll: true }); };
      if (i === now) { if (by) file.scrollTo(0, 0); return; } now = i;
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; }); panes.forEach((p, k) => { p.hidden = k !== i; });
      const t = tabs[i]; list.scrollTo({ left: t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2, behavior: calm.matches || !by ? 'auto' : 'smooth' });
      if (by) { file.scrollTo(0, 0); if (!calm.matches) { panes[i].classList.remove('come'); void panes[i].offsetWidth; panes[i].classList.add('come'); } panes[i].dispatchEvent(new CustomEvent('open')); }
    }
    list.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; const n = d ? (now + d + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1; if (n < 0) return; e.preventDefault(); go(n, true); tabs[n].focus({ preventScroll: true }); });

    /* the box: papers with the names of the parts, and the label that opens everything */
    const papers = panes.map((p, i) => { const nm = p.dataset.name, shot = nm === 'Screens' && SHOT[name], [k, short] = shot ? ['shot', 'Screens'] : KIND[nm] || ['text', nm]; const b = el('button', { type: 'button', class: `paper p-${k}`, 'aria-label': `${name}: ${nm}`, onclick: () => show(i) }, el('span', { text: short })); b.append(shot ? el('i', { class: 'mini', style: `background-image:url(${shot})` }) : svgNS(MINI[k])); return b; });
    const n = papers.length, far = Math.ceil(n / 2), n2 = n - far; papers.forEach((b, i) => { const rear = i < far, m = rear ? far : n2, k = rear ? i : i - far; const step = m === 1 ? 0 : Math.min(1.36, (rear ? 2.72 : 2.5) / (m - 1)); b.style.setProperty('--x', ((k - (m - 1) / 2) * step).toFixed(3)); b.style.setProperty('--y', rear ? 1.42 : .84); b.style.setProperty('--r', `${[-3, 1.6, -1.2, 2.6][(i * 3 + n) % 4]}deg`); b.style.setProperty('--i', i); });
    const label = el('button', { type: 'button', class: 'crate-label', onclick: () => show(0) }, el('b', { text: `Open the ${name} file` }), el('span', { text: WHAT[name] || '' })), kind = BOX[name];
    const box = el('div', { class: `crate b-${kind}`, role: 'group', 'aria-label': `The ${name} file` }, el('i', { class: 'crate-b', style: `background-image:url(img/f-${kind}-b.webp)` }), el('div', { class: 'papers' }, papers), el('i', { class: 'crate-f', style: `background-image:url(img/f-${kind}-f.webp)` }), label);
    const con = home.querySelector('.console>.wrap'); if (con) con.append(box); else home.querySelector('.net').after(box);
    /* the same way in, pinned to the wall of the scene, so that it is there from the first look */
    const wall = home.querySelector('.stage[data-world]'); if (wall && con) { const note = el('button', { type: 'button', class: `wallnote w-${kind}`, onclick: () => show(0) }, el('span', {}, el('b', { text: `Open the ${name} file` }), el('small', { text: WHAT[name] }))); note.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6l6 6-6 6"/></svg>'); wall.append(note); }
    if (calm.matches) box.classList.add('up'); else K.seen(box, () => box.classList.add('up'), .4);

    /* out of the box and back into it */
    let from = null;
    let src = box; const rect = () => { const r = src.getBoundingClientRect(); return `inset(${Math.max(0, r.top).toFixed(0)}px ${Math.max(0, innerWidth - r.right).toFixed(0)}px ${Math.max(0, innerHeight - r.bottom).toFixed(0)}px ${Math.max(0, r.left).toFixed(0)}px round 14px)`; };
    const near = () => { const r = src.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    function show(i, quick) {
      go(i); if (file.open) { panes[i].dispatchEvent(new CustomEvent('open')); return; } from = document.activeElement; src = (from && from.closest && from.closest('.wallnote')) || box; const start = near() ? rect() : 'inset(50% 20% 50% 20% round 14px)'; file.showModal(); file.scrollTop = 0; tabs[i].focus({ preventScroll: true });
      const t = window.TABLE && TABLE(); if (t && !t.manual) { t.manual = true; SHELF.pause = true; }   /* the scene waits while the file is open */
      const note = () => { try { history.pushState({ file: name }, ''); SHELF.hist = true; } catch (e) { SHELF.hist = false; } }; if (SHELF.leaving) SHELF.leaving.push(note); else note();
      panes[i].dispatchEvent(new CustomEvent('open')); if (!calm.matches && !quick) file.animate([{ clipPath: start }, { clipPath: 'inset(0 0 0 0 round 0px)' }], { duration: 460, easing: 'cubic-bezier(.3,.9,.25,1)' });
    }
    const wake = () => { if (SHELF.pause && !document.querySelector('dialog.dossier[open]')) { const t = TABLE(); t.manual = false; t.raf = 0; t.wake(); SHELF.pause = false; } };
    function gone() { if (!file.open) return; const done = () => { file.close(); wake(); if (from && from.isConnected) from.focus({ preventScroll: true }); }; if (calm.matches || !near()) return done(); const a = file.animate([{ clipPath: 'inset(0 0 0 0 round 0px)' }, { clipPath: rect() }], { duration: 280, easing: 'cubic-bezier(.5,0,.7,.4)' }); a.finished.then(done, done); }
    const close = () => { SHELF.back(); gone(); };
    shut.addEventListener('click', close); back.addEventListener('click', close); file.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); SHELF.files.push(gone);
    /* a link to another place on the page puts the file away first */
    file.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = document.querySelector(a.hash); if (t && !file.contains(t)) { SHELF.hist = false; file.close(); wake(); } });
    root.open = (p, node) => { show(Math.max(0, panes.indexOf(p)), true); if (node && node !== p) requestAnimationFrame(() => node.scrollIntoView({ block: 'start' })); }; go(0);
  });
  /* Something inside a file can be asked for by name, from a link anywhere on the page. */
  window.reveal = (node) => { const p = node && node.closest('.pane'); if (p && p.parentNode.open) p.parentNode.open(p, node); };
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2) return; let t = null; try { t = document.querySelector(a.hash); } catch (x) { return; } if (t && t.closest('.pane') && !a.closest('dialog')) { e.preventDefault(); reveal(t); } });
  const fromHash = () => { let t = null; try { t = location.hash.length > 1 && document.querySelector(location.hash); } catch (e) { return; } if (t && t.closest('.pane')) reveal(t); }; addEventListener('hashchange', fromHash); fromHash();
  /* scroll the file when it is open, otherwise the page */
  K.by = (node, o) => (node.closest('dialog') || window).scrollBy(o);
})();
