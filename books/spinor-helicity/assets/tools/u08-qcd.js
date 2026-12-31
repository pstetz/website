// Unit 8: QCD 2 -> 2 from colour-ordered amplitudes. The engine (shared with
// scripts/verify/unit-08.mjs) squares the spinor-helicity formulas of section 8.6 and sums colours with
// the colour algebra of that section; the tool "u08-qcd" compares the result with the
// Ellis-Stirling-Webber table at a chosen scattering angle and plots the angular dependence.
// Conventions: all momenta incoming; legs 1, 2 are the beams, legs 3, 4 the outgoing particles written as
// incoming antiparticles. Roles: g gluon, q/a quark/antiquark of flavour 1, Q/A of flavour 2.
// s = s12, t = s13, u = s14. Results are (1/avg) sum |M|^2 / g^4.
(function (root, factory) {
  const U = factory();
  if (typeof module === "object" && module.exports) module.exports = U;
  else { root.U08Q = U; U.tool(root); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const N = 3;

  const ESW = {
    "qq'->qq'": (s, t, u) => (4 / 9) * (s * s + u * u) / (t * t),
    "qq->qq": (s, t, u) => (4 / 9) * ((s * s + u * u) / (t * t) + (s * s + t * t) / (u * u)) - (8 / 27) * (s * s) / (u * t),
    "qqb->q'qb'": (s, t, u) => (4 / 9) * (t * t + u * u) / (s * s),
    "qqb->qqb": (s, t, u) => (4 / 9) * ((s * s + u * u) / (t * t) + (t * t + u * u) / (s * s)) - (8 / 27) * (u * u) / (s * t),
    "qqb->gg": (s, t, u) => (32 / 27) * (t * t + u * u) / (t * u) - (8 / 3) * (t * t + u * u) / (s * s),
    "gg->qqb": (s, t, u) => (1 / 6) * (t * t + u * u) / (t * u) - (3 / 8) * (t * t + u * u) / (s * s),
    "qg->qg": (s, t, u) => -(4 / 9) * (s * s + u * u) / (s * u) + (u * u + s * s) / (t * t),
    "gg->gg": (s, t, u) => (9 / 2) * (3 - (t * u) / (s * s) - (s * u) / (t * t) - (s * t) / (u * u)),
  };
  const PROCESSES = [
    { key: "qq'->qq'", label: "q q′ → q q′", roles: "qQaA", avg: 36 },
    { key: "qq->qq", label: "q q → q q", roles: "qqaa", avg: 36 },
    { key: "qqb->q'qb'", label: "q q̄ → q′ q̄′", roles: "qaAQ", avg: 36 },
    { key: "qqb->qqb", label: "q q̄ → q q̄", roles: "qaaq", avg: 36 },
    { key: "qqb->gg", label: "q q̄ → g g", roles: "qagg", avg: 36 },
    { key: "gg->qqb", label: "g g → q q̄", roles: "ggaq", avg: 256 },
    { key: "qg->qg", label: "q g → q g", roles: "qgag", avg: 96 },
    { key: "gg->gg", label: "g g → g g", roles: "gggg", avg: 256 },
  ];

  function engine(S) {
    const { cx, ZERO, I, mul, div, add, neg, abs, ang, cpow, prod } = S;
    const hels = (n) => [...Array(1 << n).keys()].map((m) => [...Array(n).keys()].map((i) => ((m >> i) & 1 ? 1 : -1)));

    // 2 -> 2 kinematics at scattering angle theta (cos theta = c), sqrt(s) = 2, beams along z.
    function kin(c) {
      const sn = Math.sqrt(Math.max(0, 1 - c * c));
      return [[1, 0, 0, 1], [1, 0, 0, -1], [-1, -sn, 0, -c], [-1, sn, 0, c]].map((v) => S.particle(v));
    }
    const mandel = (k) => {
      const s2 = (i, j) => { const v = S.vadd(k[i].p, k[j].p); return S.dot(v, v).re; };
      return { s: s2(0, 1), t: s2(0, 2), u: s2(0, 3) };
    };

    // Quark-line MHV amplitude for the cyclic ordering `order` (leg indices), which starts with the
    // antiquark and ends with the quark: A(qb, g..., q). Exactly one gluon must have helicity -1.
    function quarkMHV(k, order, hel) {
      const ia = order[0], iq = order[order.length - 1];
      const neg1 = order.slice(1, -1).filter((i) => hel[i] < 0);
      if (hel[ia] === hel[iq] || neg1.length !== 1) return ZERO;
      const j = neg1[0];
      const num = hel[ia] < 0 ? mul(cx(0, -1), mul(cpow(ang(k[ia], k[j]), 3), ang(k[iq], k[j])))
        : mul(I, mul(cpow(ang(k[iq], k[j]), 3), ang(k[ia], k[j])));
      return div(num, prod(order.map((x, m) => ang(k[x], k[order[(m + 1) % order.length]]))));
    }
    // Four-quark amplitude for one gluon exchanged between the lines (a <- b) and (c <- d)
    // (a, c antiquarks; b, d quarks), stripped of the colour factor T~^x_{c_a c_b} T~^x_{c_c c_d}.
    function fourQuark(k, a, b, c, d, hel) {
      if (hel[a] === hel[b] || hel[c] === hel[d]) return ZERO;
      const m = [a, b, c, d].filter((i) => hel[i] < 0);
      const sgn = hel[a] !== hel[c] ? 1 : -1;
      return mul(cx(0, sgn), div(cpow(ang(k[m[0]], k[m[1]]), 2), mul(ang(k[a], k[b]), ang(k[c], k[d]))));
    }

    // Spin- and colour-summed |M|^2 / g^4 from colour-ordered amplitudes.
    function summed(k, roles) {
      const R = [...roles], idx = (ch) => R.map((r, i) => (r === ch ? i : -1)).filter((i) => i >= 0);
      const gl = idx("g");
      let tot = 0;
      if (gl.length === 4) {
        for (const h of hels(4)) {
          const A = [[0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2]].map((o) => S.gluonAmplitude(o.map((i) => k[i]), o.map((i) => h[i])));
          tot += 2 * N * N * (N * N - 1) * A.reduce((x, a) => x + abs(a) ** 2, 0);
        }
        return tot;
      }
      if (gl.length === 2) {
        const ia = idx("a")[0], iq = idx("q")[0], [g1, g2] = gl;
        for (const h of hels(4)) {
          const A12 = quarkMHV(k, [ia, g1, g2, iq], h), A21 = quarkMHV(k, [ia, g2, g1, iq], h);
          tot += ((N * N - 1) / N) * (N * N * (abs(A12) ** 2 + abs(A21) ** 2) - abs(add(A12, A21)) ** 2);
        }
        return tot;
      }
      // four quarks: explicit colour sum with the Fierz form of T~^x T~^x
      const q1 = idx("q"), a1 = idx("a"), q2 = idx("Q"), a2 = idx("A");
      const pairings = q2.length ? [[a1[0], q1[0], a2[0], q2[0], 1]]
        : [[a1[0], q1[0], a1[1], q1[1], 1], [a1[0], q1[1], a1[1], q1[0], -1]];
      const F = (ca, cb, cc, cd) => (ca === cd && cc === cb ? 1 : 0) - (ca === cb && cc === cd ? 1 / N : 0);
      for (const h of hels(4)) {
        const amps = pairings.map(([a, b, c, d, sg]) => [a, b, c, d, S.scale(fourQuark(k, a, b, c, d, h), sg)]);
        for (let cc = 0; cc < N ** 4; cc++) {
          const col = [0, 1, 2, 3].map((i) => Math.floor(cc / N ** i) % N);
          let M = ZERO;
          for (const [a, b, c, d, A] of amps) M = add(M, S.scale(A, F(col[a], col[b], col[c], col[d])));
          tot += abs(M) ** 2;
        }
      }
      return tot;
    }
    const averaged = (k, proc) => summed(k, proc.roles) / proc.avg;
    return { kin, mandel, quarkMHV, fourQuark, summed, averaged };
  }

  function tool(root) {
    if (typeof window === "undefined") return;
    window.BOOK_TOOLS = window.BOOK_TOOLS || {};
    window.BOOK_TOOLS["u08-qcd"] = function (el) {
      const S = root.SH, E = engine(S);
      let sel = 7;
      el.innerHTML = `
        <div class="tool-row"><label>cos θ <input class="q-c" type="range" min="-0.95" max="0.95" step="0.01" value="0.30" style="width:14rem"></label>
          <span class="q-cv" style="font-family:var(--mono)"></span></div>
        <div class="q-tab" style="overflow-x:auto"></div>
        <div class="q-plot"></div>
        <div class="muted" style="font-family:var(--sans);font-size:0.8rem">Click a row to plot it. Curve: the table formula. Dots: spinor-helicity amplitudes of §8.6 squared, with the colour sums done as in the text. Values are \u27e8|M|\u00b2\u27e9/g\u2074, averaged over initial and summed over final spins and colours; √s = 2, so s = 4 and t = −2(1 − cos θ).</div>`;
      const $ = (q) => el.querySelector(q);
      const fmt = (x) => (Math.abs(x) >= 1000 ? x.toExponential(4) : x.toPrecision(6));
      function table() {
        const c = +$(".q-c").value;
        $(".q-cv").textContent = `= ${c.toFixed(2)},  θ = ${(Math.acos(c) * 180 / Math.PI).toFixed(1)}°`;
        const k = E.kin(c), { s, t, u } = E.mandel(k);
        let h = `<table style="font-family:var(--sans);font-size:0.85rem;margin:0.5rem 0;width:100%"><tr><th>process</th><th>table formula</th><th>from amplitudes</th><th></th></tr>`;
        PROCESSES.forEach((p, i) => {
          const a = ESW[p.key](s, t, u), b = E.averaged(k, p);
          const ok = Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a));
          h += `<tr class="q-row" data-i="${i}" style="cursor:pointer;${i === sel ? "background:var(--accent-soft)" : ""}"><td>${p.label}</td>
            <td style="font-family:var(--mono)">${fmt(a)}</td><td style="font-family:var(--mono)">${fmt(b)}</td><td>${ok ? "✓" : "✗"}</td></tr>`;
        });
        $(".q-tab").innerHTML = h + "</table>";
        el.querySelectorAll(".q-row").forEach((r) => (r.onclick = () => { sel = +r.dataset.i; table(); plot(); }));
      }
      function plot() {
        const p = PROCESSES[sel], c0 = +$(".q-c").value;
        const W = 520, H = 220, L = 54, Rm = 12, T = 12, B = 34;
        const xs = [], ys = [];
        for (let c = -0.95; c <= 0.9501; c += 0.01) { const k = E.kin(c), m = E.mandel(k); xs.push(c); ys.push(ESW[p.key](m.s, m.t, m.u)); }
        const dots = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((c) => [c, E.averaged(E.kin(c), p)]);
        const lo = Math.floor(Math.log10(Math.min(...ys))), hi = Math.ceil(Math.log10(Math.max(...ys)));
        const X = (c) => L + ((c + 1) / 2) * (W - L - Rm), Y = (v) => T + (1 - (Math.log10(v) - lo) / Math.max(1, hi - lo)) * (H - T - B);
        let g = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;font-family:var(--sans);font-size:11px">`;
        for (let e = lo; e <= hi; e++) g += `<line x1="${L}" x2="${W - Rm}" y1="${Y(10 ** e)}" y2="${Y(10 ** e)}" stroke="var(--rule)"/><text x="${L - 6}" y="${Y(10 ** e) + 4}" text-anchor="end" fill="var(--ink-2)">10${String(e).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"[d === "-" ? 10 : +d]).join("")}</text>`;
        for (const c of [-1, -0.5, 0, 0.5, 1]) g += `<line x1="${X(c)}" x2="${X(c)}" y1="${H - B}" y2="${H - B + 4}" stroke="var(--ink-3)"/><text x="${X(c)}" y="${H - B + 16}" text-anchor="middle" fill="var(--ink-2)">${c}</text>`;
        g += `<text x="${(L + W - Rm) / 2}" y="${H - 2}" text-anchor="middle" fill="var(--ink-2)">cos θ</text>`;
        g += `<line x1="${X(c0)}" x2="${X(c0)}" y1="${T}" y2="${H - B}" stroke="var(--ink-3)" stroke-dasharray="3 3"/>`;
        g += `<polyline fill="none" stroke="var(--accent)" stroke-width="2" points="${xs.map((c, i) => `${X(c).toFixed(1)},${Y(ys[i]).toFixed(1)}`).join(" ")}"/>`;
        for (const [c, v] of dots) g += `<circle cx="${X(c)}" cy="${Y(v)}" r="4" fill="var(--def)"/>`;
        g += `<rect x="${L}" y="${T}" width="${W - L - Rm}" height="${H - T - B}" fill="none" stroke="var(--ink-3)"/>`;
        g += `<text x="${L + 8}" y="${T + 15}" fill="var(--ink)">${p.label}</text></svg>`;
        $(".q-plot").innerHTML = g;
      }
      $(".q-c").oninput = () => { table(); plot(); };
      table(); plot();
    };
  }

  return { N, ESW, PROCESSES, engine, tool };
});
