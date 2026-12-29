/* Puts the models on the table. If the browser cannot draw 3D, the page stays complete without them. */
(() => {
  const root = document.documentElement, all = (h, s) => [...h.querySelectorAll(s)], $ = (h, s) => h.querySelector(s), { calm } = K;
  const can = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  const full = (h) => { const i = $(h, '.still'); if (!i || i.dataset.full) return; i.dataset.full = 1; const s = i.previousElementSibling; if (s) s.srcset = 'img/desk-full-s.webp'; i.src = 'img/desk-full.webp'; };
  const flat = () => { root.classList.remove('tri'); root.classList.add('no-3d'); dispatchEvent(new Event('no3d')); const c = $(document, '[data-world=cover]'); c && full(c); };
  if (!can) { flat(); return; }
  const load = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/world.js'; s.onload = ok; s.onerror = no; document.head.append(s); });

  /* the desk: pressing a model flies into it, and the page goes on in the section it belongs to */
  const data = (name = 'desk') => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `js/${name}-${innerWidth * Math.min(devicePixelRatio || 1, 2) > 1100 ? 'data' : 'small'}.js`; s.onload = ok; s.onerror = no; document.head.append(s); });
  let film = null;
  const veil = (p, ms) => { film = K.el('div', { class: 'dive' }); film.style.background = p.tone; document.body.append(film); film.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], { duration: 1080, fill: 'both', easing: 'linear' }); };
  const land = async (p, plain) => {
    const t = document.querySelector(p.to), f = film; if (!t) return; t.scrollIntoView({ behavior: 'instant' }); if (!t.hasAttribute('tabindex')) t.tabIndex = -1; t.focus({ preventScroll: true }); if (plain || !f) return;
    const lot = t.querySelector('.stage'), t0 = performance.now(); if (lot && (t.classList.contains('case') || t.id === 'research')) while (!lot.classList.contains('ready') && performance.now() - t0 < 1400) await new Promise((r) => setTimeout(r, 40)); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    film = null; const go = f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'both' }); go.finished.then(() => f.remove(), () => f.remove());
  };

  /* interests: a list of five drawers, and the desk they are in */
  const two = $(document, '.d-low'), pulls = all(two, '.pulls>li'), heads = pulls.map((li) => $(li, 'button')), holdB = $(two, '.d-hold'), againB = $(two, '.d-again'), bay = $(two, '.d-bay');
  const drawersUI = () => {
    let low = null, tour = 'new', at = -1, away = true, byHand = false; const zones = heads.map(() => bay.appendChild(K.el('button', { type: 'button', tabindex: '-1', 'aria-hidden': 'true' })));
    const mark = (k) => pulls.forEach((li, i) => { li.classList.toggle('on', i === k); li.style.setProperty('--p', 0); heads[i].setAttribute('aria-expanded', String(i === k)); });
    const words = () => { againB.hidden = low.open < 0 || calm.matches; holdB.hidden = calm.matches || !(tour === 'on' || low.hold); holdB.textContent = low.hold ? 'Go on' : 'Pause'; };
    const start = () => { if (tour !== 'new' || calm.matches || byHand) return; tour = 'on'; low.show(0); };
    const take = (k) => { byHand = true; tour = 'off'; low.hold = false; low.show(low.open === k ? -1 : k); words(); const b = bay.getBoundingClientRect(); if (low.open >= 0 && (b.top < -40 || b.bottom > innerHeight + 60) && innerWidth < 1100) bay.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); };
    const ui = {
      names: heads.map((b) => b.textContent.trim()),
      bay: () => { const a = cov.closest('.cover').getBoundingClientRect(), b = bay.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; },
      line: () => (innerWidth < 1100 ? bay : two).getBoundingClientRect().top - cov.closest('.cover').getBoundingClientRect().top - (innerWidth < 1100 ? 6 : 0), fade: () => (innerWidth < 1100 ? 34 : 26),
      shown: (k) => { mark(k); words(); }, tick: () => { if (low && low.open >= 0) { const d = low.D[low.open]; pulls[low.open].style.setProperty('--p', d.wait ? 0 : d.done ? 1 : Math.min(1, (low.clock() - d.since) / d.s.ms).toFixed(4)); } },
      played: (k) => { if (tour !== 'on') return; setTimeout(function next() { if (tour !== 'on' || low.open !== k) return; if (low.hold) return setTimeout(next, 400); if (k < 4) low.show(k + 1); else { tour = 'done'; words(); } }, 700); },
      fronts: (R) => { const o = ui.bay(); R.forEach((r) => { const z = zones[r.k].style, hide = low && low.open >= 0 && r.k > low.open; z.display = hide ? 'none' : 'block'; z.left = `${(r.x - o.x).toFixed(1)}px`; z.top = `${(r.y - o.y).toFixed(1)}px`; z.width = `${r.w.toFixed(1)}px`; z.height = `${r.h.toFixed(1)}px`; }); },
    };
    zones.forEach((z, k) => { z.addEventListener('click', () => take(k)); z.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') low.over(k); }); z.addEventListener('pointerleave', () => low.over(-1)); });
    heads.forEach((b, k) => { b.addEventListener('click', () => take(k)); b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch' && low.open !== k) low.over(k); }); b.addEventListener('pointerleave', () => low.over(-1)); });
    holdB.addEventListener('click', () => { low.hold = !low.hold; words(); }); againB.addEventListener('click', () => { low.hold = false; if (low.open >= 0) low.play(low.open); words(); });
    ui.ready = (l) => { low = l; mark(0); words(); let paused = false; new IntersectionObserver((es) => { const on = es[es.length - 1].intersectionRatio > .45 || es[es.length - 1].intersectionRect.height > innerHeight * .5; if (on === !away) return; away = !on; if (on) { if (paused) { paused = false; low.hold = false; words(); } setTimeout(start, 350); } else if (tour === 'on' && !low.hold) { paused = true; low.hold = true; } }, { threshold: [0, .15, .3, .45, .6, .8] }).observe(bay); if (calm.matches) low.show(0); };
    return ui;
  };
  pulls.forEach((li, i) => li.classList.toggle('on', i === 0));

  const at = (h) => h.closest('.case') || h.closest('.room');
  const ui = {
    cover: (h) => ({ spots: Object.fromEntries(all(h, '[data-piece]').map((a) => [a.dataset.piece, a])), fresh: () => !$(h, '.still').dataset.full && scrollY < innerHeight * .6, veil, land }),
    eros: (h) => ({ kinds: all(at(h), '[data-kind]'), go: $(at(h), '.go'), board: $(at(h), '.mboard') }), hyper: (h) => ({ picks: all(at(h), '[data-pick]'), pay: all(at(h), '[data-pay]'), board: $(at(h), '.mboard') }), ayur: (h) => ({ pick: $(at(h), '.pick'), scan: $(at(h), '.scan'), board: $(at(h), '.mboard') }),
    rail: (h) => window.SKILLS(h), book: () => window.BOOK(), lamp: () => window.SHOP(), shelf: (h) => ({ rows: all(at(h), '[data-thing]') }), nodes: () => window.GRAPH(), post: () => ({ press: () => $(document, '.copy').click() }),
  };
  const cov = $(document, '[data-world=cover]'); setTimeout(() => { if (!cov.classList.contains('ready')) full(cov); }, 3800);
  const bring = (h) => { if (h.dataset.up) return; h.dataset.up = 1; const name = h.dataset.world;
    const more = name === 'nodes' ? Promise.all([data('set-nodes'), window.loadNet && loadNet()]) : data(name === 'cover' ? 'desk' : `set-${name}`); load.then(() => (name === 'cover' ? more : more.then(() => new Promise((r) => (window.requestIdleCallback || setTimeout)(r, { timeout: 300 }))))).then(() => {
      const face = ui[name](h), w = mountWorld(name, h, face, name === 'cover' ? 0 : window.SETS[name]); h.world = w; if (name === 'rail') h.up(w); if (name === 'nodes') { face.up(w); h.face = face; } if (name === 'book') window.BOOKUP(w); if (name === 'lamp') window.SHOPUP(w); if (name !== 'cover') delete window.SETS[name];
      let used = false; h.closest('section').addEventListener('pointerdown', () => { used = true; }, { once: true }); h.quiet = () => { used = true; }; if (w.first) K.seen(h, () => { if (!used) w.first(); else if (w.wave) w.wave(); }, .5);
      if (name === 'cover') data('drawers').then(() => { const u = drawersUI(); return w.lower(window.DRAWERS, u).then((l) => { u.ready(l); }); }).catch((e) => console.error(e));
      if (name === 'shelf') $(document, '.turnit').addEventListener('click', () => { w.turn(); w.push(1); }); if (name === 'post') $(document, '.copy').addEventListener('click', () => w.send());
      if (name === 'cover' && !window.KEEP) setTimeout(() => all(document, '.stage[data-world]').forEach((q, i) => setTimeout(() => bring(q), i * 700)), 4200);
    }).catch((e) => { console.error(e); if (name === 'cover') full(h); if (!window.WORLDS || !Object.keys(WORLDS).length) flat(); });
  };
  all(document, '[data-world]').forEach((h) => K.watch(h, (on, io) => { if (on) { io && io.disconnect(); bring(h); } }, '700px 0px'));
})();
