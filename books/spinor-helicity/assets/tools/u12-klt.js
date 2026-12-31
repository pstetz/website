// Unit 12: KLT relabelling explorer. Builds the graviton amplitude from colour-ordered gluon
// amplitudes (KLT, n = 4, 5) for every relabelling of the external legs and plots, in the complex
// plane, the individual KLT terms (which move) and their sum Mbar (which does not).
// The core (U12K.makeCore) is shared with scripts/verify/unit-12.mjs.
(function (root, factory) {
  const U = factory();
  if (typeof module === "object" && module.exports) module.exports = U;
  else root.U12K = U;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function makeCore(S) {
    const { cx, mul, div, add } = S;
    function refs(n, seed) {
      const rand = S.rng(seed);
      const rc = () => cx(2 * rand() - 1, 2 * rand() - 1);
      return Array.from({ length: n }, () => S.fromSpinors([rc(), rc()], [rc(), rc()]));
    }
    const R = refs(5, 4242);
    const sij = (ps, a, b) => S.scale(S.dot(ps[a].p, ps[b].p), 2);
    // stripped colour-ordered amplitude Abar = A/i for the ordering ord
    const Ab = (ps, hel, ord) => div(S.gluonAmplitude(ord.map((k) => ps[k]), ord.map((k) => hel[k]), R.slice(0, ord.length)), S.I);
    // KLT terms; flip = -1 flips the sign of the second term (n = 5) or replaces s12 by s13 (n = 4)
    function klt(ps, hel, flip = 1) {
      if (ps.length === 4) {
        const s = flip === 1 ? sij(ps, 0, 1) : sij(ps, 0, 2);
        const t = mul(s, mul(Ab(ps, hel, [0, 1, 2, 3]), Ab(ps, hel, [0, 1, 3, 2])));
        return { terms: [t], M: t };
      }
      const t1 = mul(mul(sij(ps, 0, 1), sij(ps, 2, 3)), mul(Ab(ps, hel, [0, 1, 2, 3, 4]), Ab(ps, hel, [1, 0, 3, 2, 4])));
      const t2 = S.scale(mul(mul(sij(ps, 0, 2), sij(ps, 1, 3)), mul(Ab(ps, hel, [0, 2, 1, 3, 4]), Ab(ps, hel, [2, 0, 3, 1, 4]))), flip);
      return { terms: [t1, t2], M: add(t1, t2) };
    }
    function permutations(a) {
      if (a.length <= 1) return [a];
      return a.flatMap((x, k) => permutations([...a.slice(0, k), ...a.slice(k + 1)]).map((p) => [x, ...p]));
    }
    // evaluate KLT on every relabelling sigma: leg k of the formula is particle sigma[k]
    function scan(ps, hel, flip = 1) {
      return permutations([...ps.keys()]).map((sg) => ({ sg, ...klt(sg.map((k) => ps[k]), sg.map((k) => hel[k]), flip) }));
    }
    function spread(vals) {
      const m = vals.reduce((s, v) => add(s, v), S.ZERO);
      const mean = S.scale(m, 1 / vals.length);
      const dev = Math.max(...vals.map((v) => S.abs(S.sub(v, mean))));
      return dev / Math.max(1e-300, S.abs(mean));
    }
    return { klt, scan, spread, permutations };
  }

  if (typeof window === "undefined") return { makeCore };

  const S = window.SH;
  const core = makeCore(S);
  const NS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const sci = (x) => (x === 0 ? "0" : x < 1e-3 || x >= 1e4 ? x.toExponential(1) : x.toFixed(3));
  const fc = (c) => S.fmt(c, 4);

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u12-klt"] = function (el) {
    const st = { hel: "--+++", seed: 1, flip: false };
    const W = 420, H = 300;
    el.innerHTML = `
      <div class="tool-row">
        <label>graviton helicities <select data-k="hel">${["--++", "-+-+", "--+++", "-+-++", "++---", "+-+--"].map((h) => `<option>${h}</option>`).join("")}</select></label>
        <button class="btn" data-a="seed">new phase-space point</button>
        <label><input type="checkbox" data-k="flip"> break it: <span data-flip-text></span></label>
      </div>
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto;display:block;margin:0.4rem auto"></svg>
      <div class="klt-out tool-out" style="font-family:var(--sans);font-size:0.88rem"></div>`;
    const svg = el.querySelector("svg"), out = el.querySelector(".klt-out");
    el.querySelector('[data-k="hel"]').value = st.hel;

    function draw() {
      const hel = [...st.hel].map((c) => (c === "+" ? 1 : -1));
      const n = hel.length;
      el.querySelector("[data-flip-text]").textContent = n === 4 ? "use s₁₃ instead of s₁₂" : "flip the sign of the second term";
      const ps = S.complexKinematics(n, 900 + st.seed);
      const rows = core.scan(ps, hel, st.flip ? -1 : 1);
      const Ms = rows.map((r) => r.M), T1 = rows.map((r) => r.terms[0]), T2 = n === 5 ? rows.map((r) => r.terms[1]) : [];
      const pts = n === 5 ? [...T1, ...T2, ...Ms] : Ms;
      // robust scale: ignore the most extreme 5% of points
      const mags = pts.map((p) => Math.max(Math.abs(p.re), Math.abs(p.im))).sort((a, b) => a - b);
      const Lm = 1.15 * (mags[Math.floor(0.95 * (mags.length - 1))] || 1);
      const X = (z) => W / 2 + (z.re / Lm) * (H / 2 - 18), Y = (z) => H / 2 - (z.im / Lm) * (H / 2 - 18);
      const clip = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      svg.innerHTML = "";
      mk("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--shade)", rx: 6 }, svg);
      mk("line", { x1: 0, y1: H / 2, x2: W, y2: H / 2, stroke: "var(--rule)", "stroke-width": 1.2 }, svg);
      mk("line", { x1: W / 2, y1: 0, x2: W / 2, y2: H, stroke: "var(--rule)", "stroke-width": 1.2 }, svg);
      mk("text", { x: W - 6, y: H / 2 - 6, "text-anchor": "end", "font-size": 11, fill: "var(--ink-3)" }, svg).textContent = "Re";
      mk("text", { x: W / 2 + 6, y: 13, "font-size": 11, fill: "var(--ink-3)" }, svg).textContent = "Im";
      const dot = (z, attrs) => mk("circle", { cx: clip(X(z), 4, W - 4), cy: clip(Y(z), 4, H - 4), ...attrs }, svg);
      if (n === 5) {
        T1.forEach((z) => dot(z, { r: 3.2, fill: "none", stroke: "var(--ink-3)", "stroke-width": 1.2 }));
        T2.forEach((z) => dot(z, { r: 3.2, fill: "none", stroke: "var(--phys, #2b6ca3)", "stroke-width": 1.2 }));
      }
      Ms.forEach((z) => dot(z, { r: 4.2, fill: "var(--accent)", "fill-opacity": 0.75 }));
      // legend
      const lg = n === 5 ? [["first KLT term", "none", "var(--ink-3)"], ["second KLT term", "none", "var(--phys, #2b6ca3)"], ["sum = M̄", "var(--accent)", "none"]] : [["M̄ = s·Ā(1234)Ā(1243)", "var(--accent)", "none"]];
      lg.forEach(([t, f, s], k) => {
        mk("circle", { cx: 14, cy: 16 + 16 * k, r: 4, fill: f, stroke: s, "stroke-width": 1.2 }, svg);
        mk("text", { x: 24, y: 20 + 16 * k, "font-size": 11.5, fill: "var(--ink-2)" }, svg).textContent = t;
      });
      const spM = core.spread(Ms), sp1 = core.spread(T1);
      const id = rows[0];
      out.innerHTML = `<p style="margin:0.3rem 0">${rows.length} relabellings of the legs (the helicities travel with the legs).
        Identity labelling: M̄ = <b>${fc(id.M)}</b>${n === 5 ? ` = ${fc(id.terms[0])} + (${fc(id.terms[1])})` : ""}.</p>
        <p style="margin:0.3rem 0">Spread of M̄ over all relabellings: <b>${sci(spM)}</b> (relative)${n === 5 ? `; spread of the first term alone: <b>${sci(sp1)}</b>` : ""}.
        ${spM < 1e-8 ? (n === 5 ? "The sum is fully Bose symmetric, though neither term alone is: the filled dots all sit on one spot while the open circles scatter." : "M̄ is fully Bose symmetric: all the filled dots sit on one spot, although only 8 of the 24 relabellings are symmetries of the formula by inspection.") : "Bose symmetry is gone: the relabelled 'amplitudes' disagree, so this is not a graviton amplitude."}</p>`;
    }
    el.addEventListener("change", (e) => {
      const k = e.target.dataset.k;
      if (k === "hel") st.hel = e.target.value;
      else if (k === "flip") st.flip = e.target.checked;
      else return;
      draw();
    });
    el.addEventListener("click", (e) => {
      if (e.target.dataset && e.target.dataset.a === "seed") { st.seed++; draw(); }
    });
    window.addEventListener("themechange", draw);
    draw();
  };
  return { makeCore };
});
