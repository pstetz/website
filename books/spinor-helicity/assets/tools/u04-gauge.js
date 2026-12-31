// Tool "u04-gauge": the three colour-ordered Feynman diagrams of the four-gluon amplitude A(1,2,3,4)
// (D_s with propagator 1/s12, D_u with 1/s23 = 1/u, contact D_c) for chosen helicities and reference momenta. Individual diagrams
// move when a reference changes; their sum does not. Also shows which products eps_i.eps_j vanish.
// Rules (all momenta incoming, Feynman gauge, colour-ordered; the same as spinor.js):
//   V3 = (i/sqrt2)[g^{nu rho}(k2-k3)^mu + g^{rho mu}(k3-k1)^nu + g^{mu nu}(k1-k2)^rho]
//   V4 = (i/2)[2 g^{mu rho} g^{nu sigma} - g^{mu nu} g^{rho sigma} - g^{mu sigma} g^{nu rho}]
//   propagator -i g_{mu nu}/P^2
(function () {
  "use strict";
  const S = window.SH;
  const { cx, add, div, neg, scale, dot, vadd, vsub, vscale } = S;
  const iR2 = cx(0, Math.SQRT1_2), i2 = cx(0, 0.5);

  // Cubic vertex contracted with currents J1 (momentum P1) and J2 (momentum P2); the free index is the
  // third leg, whose incoming momentum is -(P1+P2).
  const V3 = (J1, P1, J2, P2) =>
    vscale(vadd(vadd(vscale(J2, dot(vadd(P1, vscale(P2, 2)), J1)), vscale(J1, neg(dot(vadd(vscale(P1, 2), P2), J2)))),
      vscale(vsub(P1, P2), dot(J1, J2))), iR2);
  // Quartic vertex contracted with J1, J2, J3 in colour order; the free index is the fourth leg.
  const V4 = (J1, J2, J3) =>
    vscale(vsub(vsub(vscale(J2, scale(dot(J1, J3), 2)), vscale(J3, dot(J1, J2))), vscale(J1, dot(J2, J3))), i2);

  function diagrams(parts, hel, refs) {
    const e = parts.map((x, i) => S.polarization(hel[i], x, refs[i]));
    return diagramsEps(parts, e);
  }
  // Same, with explicit vectors in the external slots (used for Ward-identity checks).
  function diagramsEps(parts, e) {
    const p = parts.map((x) => x.p);
    const P12 = vadd(p[0], p[1]), P23 = vadd(p[1], p[2]);
    const J12 = vscale(V3(e[0], p[0], e[1], p[1]), div(cx(0, -1), dot(P12, P12)));
    const J23 = vscale(V3(e[1], p[1], e[2], p[2]), div(cx(0, -1), dot(P23, P23)));
    const s12 = dot(V3(J12, P12, e[2], p[2]), e[3]);
    const s23 = dot(V3(e[0], p[0], J23, P23), e[3]);
    const contact = dot(V4(e[0], e[1], e[2]), e[3]);
    return { s12, s23, contact, sum: add(add(s12, s23), contact), eps: e };
  }
  // Centre-of-mass point: beams along +-z, outgoing gluon 3 at angle theta in the x-z plane; all incoming.
  function kinematics(thetaDeg) {
    const t = (thetaDeg * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
    return [[1, 0, 0, 1], [1, 0, 0, -1], [-1, -s, 0, -c], [-1, s, 0, c]].map((p) => S.particle(p));
  }
  const EXTRA = { y: [1, 0, 1, 0], w: [1, 0.48, 0.6, 0.64] };
  // The formula: i<ij>^4/(<12><23><34><41>) when exactly legs i, j are negative; zero otherwise (n = 4).
  function formula(parts, hel) {
    const m = hel.map((h, i) => (h < 0 ? i : -1)).filter((i) => i >= 0);
    if (m.length !== 2) return S.ZERO;
    return S.mul(cx(0, 1), S.parkeTaylor(parts, m[0], m[1]));
  }
  window.U04_GAUGE = { V3, V4, diagrams, diagramsEps, kinematics, formula, EXTRA };

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u04-gauge"] = function (el) {
    const refName = (k) => (k === "y" ? "ŷ" : k === "w" ? "w" : "p" + (+k + 1));
    const legSel = (i) => `<label>r<sub>${i + 1}</sub> <select class="g-r" data-i="${i}">${[0, 1, 2, 3].filter((j) => j !== i)
      .map((j) => `<option value="${j}">p${j + 1}</option>`).join("")}<option value="y">ŷ</option><option value="w">w</option></select></label>`;
    const helSel = (i) => `<label>${i + 1}<select class="g-h" data-i="${i}"><option value="-1">−</option><option value="1">+</option></select></label>`;
    el.innerHTML = `
      <div class="tool-row"><span>helicities</span>${[0, 1, 2, 3].map(helSel).join("")}
        <label style="margin-left:0.8rem">θ <input class="g-th" type="range" min="10" max="170" step="1" value="60"> <span class="g-thv">60°</span></label></div>
      <div class="tool-row"><span>references</span>${[0, 1, 2, 3].map(legSel).join("")}</div>
      <div class="tool-row"><span>presets</span>
        <button class="btn g-p1" type="button">r<sub>i</sub> = p<sub>i+1</sub></button>
        <button class="btn g-p2" type="button">zeros (§4.4)</button>
        <button class="btn g-p3" type="button">all ŷ</button>
        <button class="btn g-p4" type="button">random</button></div>
      <div class="g-wrap" style="display:flex;flex-wrap:wrap;gap:1rem;align-items:flex-start;margin-top:0.4rem">
        <svg class="g-svg" viewBox="0 0 320 260" width="320" height="260" role="img" aria-label="diagrams as arrows in the complex plane"></svg>
        <div style="flex:1;min-width:16rem">
          <table class="g-tab" style="margin:0;font-family:var(--mono);font-size:0.82rem"></table>
          <div class="g-ee" style="margin-top:0.6rem"></div>
        </div>
      </div>
      <div class="g-note muted" style="font-family:var(--sans);font-size:0.8rem;margin-top:0.3rem">
        ŷ = (1,0,1,0), w = (1, 0.48, 0.6, 0.64). Beams p<sub>1</sub>, p<sub>2</sub> along ±z (√s = 2); gluons 3 and 4 leave at angle θ, so p<sub>3</sub>, p<sub>4</sub> have negative energy.</div>`;
    const $ = (q) => el.querySelector(q), $$ = (q) => [...el.querySelectorAll(q)];
    const hs = $$(".g-h"), rs = $$(".g-r");
    const setHel = (h) => hs.forEach((s, i) => (s.value = String(h[i])));
    const setRefs = (r) => rs.forEach((s, i) => (s.value = String(r[i])));
    setHel([-1, -1, 1, 1]);
    setRefs([1, 2, 3, 0]);
    const COL = ["var(--c2)", "var(--c4)", "var(--c3)"];
    const NAMES = ["D<sub>s</sub> (1/s<sub>12</sub>)", "D<sub>u</sub> (1/s<sub>23</sub>)", "D<sub>c</sub> contact"];
    const f3 = (z) => S.fmt(z, 4);

    function clever(h) {
      // plus legs take the momentum of the first minus leg; minus legs that of the last plus leg
      const minus = h.map((x, i) => (x < 0 ? i : -1)).filter((i) => i >= 0), plus = h.map((x, i) => (x > 0 ? i : -1)).filter((i) => i >= 0);
      return h.map((x, i) => {
        if (x > 0) return minus.length ? (minus[0] !== i ? minus[0] : "y") : "y";
        return plus.length ? plus[plus.length - 1] : "y";
      });
    }
    function draw() {
      const th = +$(".g-th").value;
      $(".g-thv").textContent = th + "°";
      const parts = U04().kinematics(th);
      const hel = hs.map((s) => +s.value);
      const refKeys = rs.map((s) => s.value);
      const refs = refKeys.map((k) => (k === "y" || k === "w" ? S.particle(U04().EXTRA[k]) : parts[+k]));
      const d = U04().diagrams(parts, hel, refs);
      const F = U04().formula(parts, hel);
      const D = [d.s12, d.s23, d.contact];
      // table
      let t = `<tr><th>diagram</th><th style="text-align:right">value</th><th style="text-align:right">|value|</th></tr>`;
      D.forEach((z, i) => (t += `<tr><td style="color:${COL[i]};font-family:var(--sans)">■ ${NAMES[i]}</td><td style="text-align:right">${f3(z)}</td><td style="text-align:right">${S.abs(z).toFixed(4)}</td></tr>`));
      t += `<tr><td style="font-family:var(--sans);font-weight:650">sum</td><td style="text-align:right;font-weight:650">${f3(d.sum)}</td><td style="text-align:right">${S.abs(d.sum).toFixed(4)}</td></tr>`;
      const ok = S.close(d.sum, F, 1e-9);
      t += `<tr><td style="font-family:var(--sans)">formula</td><td style="text-align:right">${f3(F)}</td><td style="text-align:right;color:${ok ? "var(--phys)" : "var(--accent)"}">${ok ? "✓ equal" : "✗"}</td></tr>`;
      $(".g-tab").innerHTML = t;
      // eps.eps table
      let z = 0, h = `<div style="font-family:var(--sans);font-size:0.8rem;color:var(--ink-2);margin-bottom:0.2rem">products ε<sub>i</sub>·ε<sub>j</sub></div><table style="margin:0;font-family:var(--mono);font-size:0.78rem"><tr><th></th>${[2, 3, 4].map((j) => `<th>${j}</th>`).join("")}</tr>`;
      for (let i = 0; i < 3; i++) {
        h += `<tr><th>${i + 1}</th>`;
        for (let j = 1; j < 4; j++) {
          if (j <= i) { h += "<td></td>"; continue; }
          const v = dot(d.eps[i], d.eps[j]);
          const zero = S.abs(v) < 1e-10;
          if (zero) z++;
          h += `<td style="${zero ? "color:var(--phys);font-weight:650" : ""}">${zero ? "0" : f3(v)}</td>`;
        }
        h += "</tr>";
      }
      h += `</table><div style="font-family:var(--sans);font-size:0.8rem;margin-top:0.25rem">${z} of 6 products vanish${z === 6 ? " — so every diagram vanishes term by term" : z === 5 ? " — every surviving term contains the one product left" : ""}.</div>`;
      $(".g-ee").innerHTML = h;
      // complex-plane picture: head-to-tail arrows
      const pts = [S.ZERO, D[0], add(D[0], D[1]), d.sum];
      const R = Math.max(0.5, ...pts.map((p) => Math.max(Math.abs(p.re), Math.abs(p.im))), Math.abs(F.re), Math.abs(F.im)) * 1.3;
      const W = 320, H = 260, cxp = W / 2, cyp = H / 2, k = Math.min(W, H) / 2 / R;
      const X = (p) => cxp + k * p.re, Y = (p) => cyp - k * p.im;
      const arrow = (a, b, col, w, dash) => {
        const dx = X(b) - X(a), dy = Y(b) - Y(a), L = Math.hypot(dx, dy);
        if (L < 1) return "";
        const ux = dx / L, uy = dy / L, hx = X(b) - 8 * ux, hy = Y(b) - 8 * uy;
        return `<line x1="${X(a)}" y1="${Y(a)}" x2="${hx}" y2="${hy}" stroke="${col}" stroke-width="${w}" ${dash ? 'stroke-dasharray="5 4"' : ""}/>` +
          `<polygon points="${X(b)},${Y(b)} ${hx - 4 * uy},${hy + 4 * ux} ${hx + 4 * uy},${hy - 4 * ux}" fill="${col}"/>`;
      };
      let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="none" class="svg-rule" stroke-width="1"/>`;
      s += `<line x1="0" y1="${cyp}" x2="${W}" y2="${cyp}" class="svg-rule" stroke-width="1"/><line x1="${cxp}" y1="0" x2="${cxp}" y2="${H}" class="svg-rule" stroke-width="1"/>`;
      s += `<text x="${W - 6}" y="${cyp - 5}" text-anchor="end" font-size="11" class="svg-ink3">Re</text><text x="${cxp - 5}" y="12" text-anchor="end" font-size="11" class="svg-ink3">Im</text>`;
      s += `<text x="6" y="${H - 6}" font-size="10" class="svg-ink3">scale: half-width = ${R.toFixed(2)}</text>`;
      s += `<circle cx="${X(F)}" cy="${Y(F)}" r="9" fill="none" stroke="var(--accent)" stroke-width="2"/>`;
      s += arrow(S.ZERO, d.sum, "var(--ink)", 2.5, true);
      for (let i = 0; i < 3; i++) s += arrow(pts[i], pts[i + 1], COL[i], 2.5, false);
      s += `<text x="${X(F) + 12}" y="${Y(F) - 10}" font-size="11" fill="var(--accent)">A</text>`;
      $(".g-svg").innerHTML = s;
    }
    const U04 = () => window.U04_GAUGE;
    $(".g-p1").onclick = () => { setRefs([1, 2, 3, 0]); draw(); };
    $(".g-p2").onclick = () => { setRefs(clever(hs.map((s) => +s.value))); draw(); };
    $(".g-p3").onclick = () => { setRefs(["y", "y", "y", "y"]); draw(); };
    $(".g-p4").onclick = () => { rs.forEach((s) => (s.selectedIndex = Math.floor(Math.random() * s.options.length))); draw(); };
    hs.forEach((s) => (s.onchange = draw));
    rs.forEach((s) => (s.onchange = draw));
    $(".g-th").oninput = draw;
    draw();
  };
})();
