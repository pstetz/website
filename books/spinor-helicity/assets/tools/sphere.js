// Tool "sphere": two null momenta as points on the celestial sphere; their spinor products in
// the complex plane; a little-group phase slider that rotates <pq> and [pq] but not 2p.q.
(function () {
  "use strict";
  const S = window.SH;
  const NS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS.sphere = function (el) {
    const st = { tp: 60, fp: 20, ep: 1, tq: 120, fq: 200, eq: 1.5, alpha: 0 };
    const slider = (key, label, min, max, step) =>
      `<label>${label} <input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${st[key]}"> <span data-v="${key}"></span></label>`;
    el.innerHTML = `
      <div class="split">
        <div><svg class="sp-sphere" viewBox="-120 -120 240 240" width="240" height="240"></svg></div>
        <div><svg class="sp-plane" viewBox="-120 -120 240 240" width="240" height="240"></svg></div>
      </div>
      <div class="tool-row">${slider("tp", "θ<sub>p</sub>", 1, 179, 1)} ${slider("fp", "φ<sub>p</sub>", 0, 359, 1)} ${slider("ep", "E<sub>p</sub>", 0.2, 2, 0.05)}</div>
      <div class="tool-row">${slider("tq", "θ<sub>q</sub>", 1, 179, 1)} ${slider("fq", "φ<sub>q</sub>", 0, 359, 1)} ${slider("eq", "E<sub>q</sub>", 0.2, 2, 0.05)}</div>
      <div class="tool-row">${slider("alpha", "little-group phase α on p", -180, 180, 1)}</div>
      <div class="sp-out tool-out"></div>`;
    const sph = el.querySelector(".sp-sphere"), pl = el.querySelector(".sp-plane"), out = el.querySelector(".sp-out");
    const rad = Math.PI / 180;
    // camera: azimuth 35 deg, elevation 20 deg
    const az = 35 * rad, elv = 20 * rad;
    const proj = (v) => {
      const x1 = v[0] * Math.cos(az) + v[1] * Math.sin(az);
      const y1 = -v[0] * Math.sin(az) + v[1] * Math.cos(az);
      const z1 = v[2];
      const depth = x1 * Math.cos(elv) + z1 * Math.sin(elv);
      const up = -x1 * Math.sin(elv) + z1 * Math.cos(elv);
      return [y1 * 95, -up * 95, depth];
    };
    const dir = (t, f) => [Math.sin(t * rad) * Math.cos(f * rad), Math.sin(t * rad) * Math.sin(f * rad), Math.cos(t * rad)];
    function drawSphere(np, nq) {
      sph.innerHTML = "";
      mk("circle", { cx: 0, cy: 0, r: 95, fill: "var(--shade)", stroke: "var(--rule)" }, sph);
      const ring = (fn) => {
        let d = "", prevBack = null;
        for (let i = 0; i <= 120; i++) {
          const p = proj(fn((2 * Math.PI * i) / 120));
          const back = p[2] < 0;
          d += (i === 0 || back !== prevBack ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1);
          prevBack = back;
        }
        mk("path", { d, fill: "none", stroke: "var(--ink-3)", "stroke-width": 0.7, opacity: 0.6 }, sph);
      };
      ring((t) => [Math.cos(t), Math.sin(t), 0]);
      ring((t) => [Math.cos(t), 0, Math.sin(t)]);
      const axes = [[[0, 0, 1.15], "z"], [[1.2, 0, 0], "x"], [[0, 1.2, 0], "y"]];
      for (const [v, lab] of axes) {
        const p = proj(v);
        mk("line", { x1: 0, y1: 0, x2: p[0], y2: p[1], stroke: "var(--ink-3)", "stroke-width": 0.6, "stroke-dasharray": "2 2" }, sph);
        mk("text", { x: p[0] + 4, y: p[1], "font-size": 10, fill: "var(--ink-3)" }, sph).textContent = lab;
      }
      const P = proj(np), Q = proj(nq);
      mk("line", { x1: P[0], y1: P[1], x2: Q[0], y2: Q[1], stroke: "var(--accent)", "stroke-width": 2 }, sph);
      for (const [pt, lab, col] of [[P, "p", "var(--c2)"], [Q, "q", "var(--c4)"]]) {
        mk("circle", { cx: pt[0], cy: pt[1], r: 5, fill: col, opacity: pt[2] < 0 ? 0.45 : 1 }, sph);
        const t = mk("text", { x: pt[0] + 7, y: pt[1] - 6, "font-size": 13, class: "serif", fill: col }, sph);
        t.textContent = lab;
      }
      mk("text", { x: -112, y: 112, "font-size": 10, fill: "var(--ink-3)" }, sph).textContent = "directions p̂, q̂ on the unit sphere; red = chord";
    }
    function drawPlane(a, b, scale) {
      pl.innerHTML = "";
      mk("line", { x1: -115, y1: 0, x2: 115, y2: 0, stroke: "var(--rule)" }, pl);
      mk("line", { x1: 0, y1: -115, x2: 0, y2: 115, stroke: "var(--rule)" }, pl);
      const R = Math.sqrt(S.abs(a) * S.abs(b));
      mk("circle", { cx: 0, cy: 0, r: R * scale, fill: "none", stroke: "var(--ink-3)", "stroke-dasharray": "3 3" }, pl);
      for (const [z, lab, col] of [[a, "⟨pq⟩", "var(--c2)"], [b, "[qp]", "var(--c4)"]]) {
        const x = z.re * scale, y = -z.im * scale;
        mk("line", { x1: 0, y1: 0, x2: x, y2: y, stroke: col, "stroke-width": 2.2 }, pl);
        mk("circle", { cx: x, cy: y, r: 3.5, fill: col }, pl);
        mk("text", { x: x + 6, y: y - 6, "font-size": 12, fill: col }, pl).textContent = lab;
      }
      mk("text", { x: 108, y: -6, "font-size": 10, fill: "var(--ink-3)", "text-anchor": "end" }, pl).textContent = "Re";
      mk("text", { x: 6, y: -106, "font-size": 10, fill: "var(--ink-3)" }, pl).textContent = "Im";
      mk("text", { x: -112, y: 112, "font-size": 10, fill: "var(--ink-3)" }, pl).textContent = "dashed circle: radius √(2p·q)";
    }
    function update() {
      el.querySelectorAll("input[type=range]").forEach((r) => { st[r.dataset.k] = +r.value; });
      el.querySelectorAll("[data-v]").forEach((s) => {
        const k = s.dataset.v; s.textContent = k.startsWith("e") ? st[k].toFixed(2) : st[k] + "°";
      });
      const np = dir(st.tp, st.fp), nq = dir(st.tq, st.fq);
      const p = S.particle([st.ep, ...np.map((x) => st.ep * x)]);
      const q = S.particle([st.eq, ...nq.map((x) => st.eq * x)]);
      const ph = S.expi((st.alpha * rad) / 2);
      p.la = p.la.map((x) => S.mul(x, ph));
      p.lt = p.lt.map((x) => S.mul(x, S.conj(ph)));
      const a = S.ang(p, q), b = S.sq(q, p);
      const two = S.scale(S.dot(p.p, q.p), 2).re;
      const cosT = np[0] * nq[0] + np[1] * nq[1] + np[2] * nq[2];
      const chord = Math.sqrt(Math.max(0, 2 - 2 * cosT));
      drawSphere(np, nq);
      drawPlane(a, b, 95 / Math.max(2 * Math.sqrt(st.ep * st.eq), 0.6));
      const f = (z) => S.fmt(z, 3);
      out.innerHTML =
        `\\(\\lambda_p = (${f(p.la[0])},\\ ${f(p.la[1])})\\qquad \\lamt_p = (${f(p.lt[0])},\\ ${f(p.lt[1])})\\)<br>` +
        `\\(\\ang pq = ${f(a)},\\quad \\sq qp = ${f(b)},\\quad \\ang pq\\sq qp = ${f(S.mul(a, b))}\\)<br>` +
        `\\(2p\\cdot q = ${two.toFixed(3)},\\qquad |\\ang pq| = ${S.abs(a).toFixed(3)} = \\sqrt{E_pE_q}\\times\\text{chord} = ${(Math.sqrt(st.ep * st.eq) * chord).toFixed(3)}\\)`;
      window.renderMath(out);
    }
    el.querySelectorAll("input[type=range]").forEach((r) => (r.oninput = update));
    update();
  };
})();
