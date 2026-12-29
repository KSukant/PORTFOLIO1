/* The trained SFM-GNN+ model, running in the page. One flow at a time, with its program and its socket, the way the live stream of the project does it.
   Same steps as src/models/hetero_gat.py, src/models/penultimate_verifier.py and src/explainability/xai_explainer.py. */
(() => {
  const D = window.NET_DATA; if (!D) return;
  const raw = atob(D.b), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const q = new Int16Array(bytes.buffer), W = {};
  for (const [name, at, shape, k] of D.t) { const n = shape.reduce((a, b) => a * b, 1), v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = q[at + i] * k; W[name] = { v, r: shape[0], c: shape[1] || 1 }; }
  const lin = (x, k) => { const w = W[k + 'W'], b = W[k + 'B'], o = new Float64Array(w.r); for (let i = 0, p = 0; i < w.r; i++) { let s = b ? b.v[i] : 0; for (let j = 0; j < w.c; j++) s += w.v[p++] * x[j]; o[i] = s; } return o; };
  const add = (...a) => a[0].map((v, i) => a.reduce((s, x) => s + x[i], 0));
  /* error function, accurate to about 1e-12: series near zero, continued fraction further out */
  const erf = x => { const a = Math.abs(x); let r; if (a < 2.4) { let t = a, s = a, n = 0; const z = a * a; while (Math.abs(t) > 1e-16 * Math.abs(s) && n < 90) { n++; t *= -z / n; s += t / (2 * n + 1); } r = s * 1.1283791670955126; } else if (a > 6) r = 1; else { let f = 0; for (let n = 60; n > 0; n--) f = n / 2 / (a + f); r = 1 - Math.exp(-a * a) / (a + f) / 1.772453850905516; } return x < 0 ? -r : r; };
  const gelu = x => x.map(v => v * .5 * (1 + erf(v / Math.SQRT2)));
  const norm = (x, k) => { const n = x.length; let m = 0, s = 0; for (const v of x) m += v; m /= n; for (const v of x) s += (v - m) * (v - m); s = Math.sqrt(s / n + 1e-5); const w = W[k + 'W'].v, b = W[k + 'B'].v; return x.map((v, i) => (v - m) / s * w[i] + b[i]); };
  const hp = lin(D.proc, 'proc'), hk = lin(D.sock, 'sock'), fromProc = lin(hp, 'pk'), ownSock = lin(hk, 'sK'), toFlow = lin(hk, 'kf');
  const scale = f => Float64Array.from(f, (v, i) => (Math.fround(Math.max(-1e12, Math.min(1e12, v))) - D.mean[i]) / D.scale[i]);
  function forward(X) {
    const f = lin(gelu(norm(lin(X, 'f0'), 'n0')), 'f3'), a = lin(f, 'fk');
    const k1 = gelu(norm(ownSock.map((v, i) => v + (a[i] + fromProc[i]) / 2), 'nK')), f1 = gelu(norm(add(lin(f, 'sF'), toFlow), 'nF'));
    const f2 = gelu(norm(add(lin(f1, 'sF2'), lin(k1, 'kf2')), 'nF2')), pen = gelu(norm(lin(f2, 'p0'), 'n9'));
    return { f, k1, f1, f2, pen, z: lin(pen, 'cl') };
  }
  const far = (a, c) => { let s = 0; for (let i = 0; i < 64; i++) { const d = a[i] - W.C.v[c * 64 + i]; s += d * d; } return Math.sqrt(s); };
  const between = (a, b) => { let s = 0; for (let i = 0; i < 64; i++) { const d = W.C.v[a * 64 + i] - W.C.v[b * 64 + i]; s += d * d; } return Math.sqrt(s); };
  function run(flow) {
    const X = scale(flow), h = forward(X), m = Math.max(...h.z), e = h.z.map(v => Math.exp(v - m)), t = e.reduce((a, b) => a + b, 0), p = Array.from(e, v => v / t), c = p.indexOf(Math.max(...p));
    const dT = far(h.pen, c), dB = far(h.pen, 0), R = D.radii;
    const says = c === 0 ? 'normal' : dB < dT * .9 && dB <= R[0] ? 'false alarm' : dT > R[c] * 1.5 && p[c] < .75 ? 'unsure' : 'attack';
    let why = null;
    return { X, h, p, c, name: D.cls[c], conf: p[c], dT, dB, D: c ? between(0, c) : 0, rT: R[c], rB: R[0], says,
      /* how strongly each number moved the answer: |number x slope|, as in the project */
      get why() { if (!why) { const s = 1e-4; why = Array.from(X, (v, j) => { const u = X.slice(), w = X.slice(); u[j] += s; w[j] -= s; return { j, col: D.cols[j], raw: flow[j], v: Math.abs((forward(u).z[c] - forward(w).z[c]) / (2 * s) * v) }; }).sort((a, b) => b.v - a.v); } return why; } };
  }
  window.NET = { run, weight: W.clW.v[9 * 64 + 5], show: D.show, cls: D.cls, cols: D.cols, mean: D.mean };
})();
