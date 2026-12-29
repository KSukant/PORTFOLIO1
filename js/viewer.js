/* The step-by-step viewer used by all three projects. It never moves unless someone presses a button. */
window.Viewer = class {
  constructor(root, { steps, stage, show, ms = 5200, note }) {
    const { el } = K; this.root = root; this.steps = steps; this.show = show; this.ms = ms; this.i = -1; this.playing = false;
    this.title = el('h4', { class: 'vt' }); this.text = el('p', { class: 'vx' }); this.count = el('span', { class: 'vc' });
    this.prev = el('button', { type: 'button', class: 'btn line', text: 'Back', onclick: () => this.step(-1, true) });
    this.next = el('button', { type: 'button', class: 'btn solid', text: 'Next', onclick: () => this.step(1, true) });
    this.play = el('button', { type: 'button', class: 'btn line play', text: 'Play all', onclick: () => (this.playing ? this.stop() : this.start()) });
    this.tabs = steps.map((s, i) => el('button', { type: 'button', onclick: () => this.go(i, true), 'aria-label': `Step ${i + 1}: ${s.name}` }, el('i'), el('span', { text: s.name })));
    root.append(
      el('div', { class: 'vhead', 'aria-live': 'polite' }, el('div', {}, this.count, this.title), this.text),
      el('div', { class: 'vstage' }, stage),
      el('div', { class: 'vctl' }, el('ol', { class: 'vsteps', style: `--n:${steps.length}` }, this.tabs.map((b) => el('li', {}, b))), el('div', { class: 'vbtn' }, this.prev, this.next, this.play)),
    );
    if (note) root.after(el('p', { class: 'fine vnote', text: note }));
    root.addEventListener('keydown', (e) => {
      if (e.target.closest('.strip') && e.target.classList.contains('strip')) return;
      if (e.key === 'ArrowRight') { this.step(1, true); e.preventDefault(); } if (e.key === 'ArrowLeft') { this.step(-1, true); e.preventDefault(); }
    });
    new IntersectionObserver((es) => { if (!es[0].isIntersecting) this.stop(); }).observe(root);
    this.go(0);
    /* Room for the longest caption, so the picture never jumps between steps. */
    const head = root.querySelector('.vhead');
    const level = () => {
      const t = this.title.textContent, x = this.text.textContent; let m = 0; head.style.minHeight = '0';
      for (const s of steps) { this.title.textContent = s.title; this.text.textContent = s.text; m = Math.max(m, head.offsetHeight); }
      this.title.textContent = t; this.text.textContent = x; head.style.minHeight = m + 'px';
    };
    let w = 0; new ResizeObserver(() => { if (root.offsetWidth !== w) { w = root.offsetWidth; level(); } }).observe(root);
    document.fonts && document.fonts.ready.then(level);
  }
  /* Whoever presses a button should see the whole step: title, picture and buttons. */
  frame() {
    const r = this.root.getBoundingClientRect(), bar = 62, room = innerHeight - bar;
    if (r.top >= bar && r.bottom <= innerHeight) return;
    if (r.height > room + 6) { if (r.top < bar - 4 || r.top > bar + 90) K.by(this.root, { top: r.top - bar - 4, behavior: K.calm.matches ? 'auto' : 'smooth' }); return; }
    K.by(this.root, { top: r.top - bar - (room - r.height) / 2, behavior: K.calm.matches ? 'auto' : 'smooth' });
  }
  step(d, by) { const n = this.i + d; if (n >= 0 && n < this.steps.length) this.go(n, by); }
  go(i, by) {
    if (by) { this.stop(); this.frame(); }
    if (i === this.i) return;
    const was = this.i, s = this.steps[i]; this.i = i;
    this.count.textContent = `Step ${i + 1} of ${this.steps.length}`; this.title.textContent = s.title; this.text.textContent = s.text;
    this.tabs.forEach((b, k) => { b.classList.toggle('done', k < i); b.classList.toggle('on', k === i); k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    this.prev.disabled = i === 0; this.next.disabled = i === this.steps.length - 1;
    this.show(s, i, was);
    this.root.dispatchEvent(new CustomEvent('step', { detail: i }));
  }
  start() {
    this.frame(); this.playing = true; this.root.classList.add('playing'); this.play.textContent = 'Pause'; this.play.setAttribute('aria-pressed', 'true');
    if (this.i === this.steps.length - 1) this.go(0);
    this.root.style.setProperty('--ms', this.ms + 'ms'); this.arm();
  }
  arm() {
    clearTimeout(this.t);
    this.t = setTimeout(() => { if (!this.playing) return; if (this.i < this.steps.length - 1) { this.go(this.i + 1); this.i < this.steps.length - 1 ? this.arm() : (this.t = setTimeout(() => this.stop(), this.ms)); } else this.stop(); }, this.ms);
  }
  stop() { if (!this.playing) return; this.playing = false; clearTimeout(this.t); this.root.classList.remove('playing'); this.play.textContent = 'Play all'; this.play.removeAttribute('aria-pressed'); }
};
