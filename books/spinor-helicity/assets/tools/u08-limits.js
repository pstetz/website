// Unit 8: soft and collinear limits. The engine builds kinematics that approach a soft or collinear limit
// while keeping momentum conservation and on-shell conditions exact; it is shared with
// scripts/verify/unit-08.mjs. The tool "u08-limits" shows A_{n+1}/(Soft x A_n) and
// A_n/(sum_h Split x A_{n-1}) approaching 1 as the limit is taken.
(function (root, factory) {
  const U = factory();
  if (typeof module === "object" && module.exports) module.exports = U;
  else { root.U08L = U; U.tool(root); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function engine(S) {
    const { cx, add, sub, mul, div, scale, angL, ang, sq, neg, fromSpinors, particle } = S;
    const shiftLt = (lt, c, x) => [sub(lt[0], mul(c, x[0])), sub(lt[1], mul(c, x[1]))];

    // Holomorphic soft limit on complex momenta: insert a leg with lambda_s = laS, lambdaTilde_s = delta etaS
    // at position pos, and restore momentum conservation by shifting lambdaTilde of legs a and b, using
    // lambda_s = alpha lambda_a + beta lambda_b with alpha = <sb>/<ab>, beta = <as>/<ab> (Schouten).
    function softComplex(hard, pos, a, b, laS, etaS, delta) {
      const ltS = etaS.map((x) => scale(x, delta));
      const ab = angL(hard[a].la, hard[b].la);
      const alpha = div(angL(laS, hard[b].la), ab), beta = div(angL(hard[a].la, laS), ab);
      const out = hard.map((pt, i) => {
        if (i === a) return fromSpinors(pt.la, shiftLt(pt.lt, alpha, ltS));
        if (i === b) return fromSpinors(pt.la, shiftLt(pt.lt, beta, ltS));
        return fromSpinors(pt.la, pt.lt);
      });
      out.splice(pos, 0, fromSpinors(laS, ltS));
      return { parts: out, alpha, beta };
    }

    // Physical soft limit. hard: real kinematics with beams 0, 1 summing to (sqrtS, 0, 0, 0) and the other
    // legs outgoing (negative energy). Adds an outgoing gluon of energy delta * sqrtS along nhat at position
    // pos, then rescales and boosts the hard final state so that it carries Q - q exactly.
    function softReal(hard, pos, nhat, delta) {
      const Q = S.vadd(hard[0].p, hard[1].p).map((x) => x.re);
      const sqrtS = Q[0], E = delta * sqrtS;
      const q = [E, E * nhat[0], E * nhat[1], E * nhat[2]];
      const P = Q.map((x, i) => x - q[i]);
      const M = Math.sqrt(P[0] ** 2 - P[1] ** 2 - P[2] ** 2 - P[3] ** 2);
      const beta = [P[1] / P[0], P[2] / P[0], P[3] / P[0]], g = P[0] / M;
      const b2 = beta[0] ** 2 + beta[1] ** 2 + beta[2] ** 2;
      const boost = (v) => {
        const bv = beta[0] * v[1] + beta[1] * v[2] + beta[2] * v[3];
        const c = b2 > 0 ? ((g - 1) * bv) / b2 + g * v[0] : 0;
        return [g * (v[0] + bv), v[1] + c * beta[0], v[2] + c * beta[1], v[3] + c * beta[2]];
      };
      const out = hard.map((pt, i) => {
        if (i < 2) return particle(pt.p.map((x) => x.re));
        const f = pt.p.map((x) => (-x.re * M) / sqrtS);
        return particle(boost(f).map((x) => -x));
      });
      out.splice(pos, 0, particle(q.map((x) => -x)));
      return out;
    }

    // Collinear split of leg iP into a (at iP) and b (at iP + 1) with momentum fractions z and 1 - z:
    // lambda_a = sqrt z lambda_P + eps sqrt(1-z) eta, lambda_b = sqrt(1-z) lambda_P - eps sqrt z eta, and the
    // same for lambdaTilde with epsT, etaT. The leftover eps epsT eta etaT is absorbed by legs c and d.
    function collinearComplex(parts, iP, z, eps, epsT, eta, etaT, c, d) {
      const P = parts[iP], sz = Math.sqrt(z), sw = Math.sqrt(1 - z);
      const comb = (x, y, u, v) => [add(scale(x[0], u), scale(y[0], v)), add(scale(x[1], u), scale(y[1], v))];
      const la = comb(P.la, eta, sz, eps * sw), lb = comb(P.la, eta, sw, -eps * sz);
      const ta = comb(P.lt, etaT, sz, epsT * sw), tb = comb(P.lt, etaT, sw, -epsT * sz);
      const cd = angL(parts[c].la, parts[d].la);
      const al = div(angL(eta, parts[d].la), cd), be = div(angL(parts[c].la, eta), cd);
      const ee = cx(eps * epsT);
      const out = parts.map((pt, i) => {
        if (i === c) return fromSpinors(pt.la, shiftLt(pt.lt, mul(ee, al), etaT));
        if (i === d) return fromSpinors(pt.la, shiftLt(pt.lt, mul(ee, be), etaT));
        return fromSpinors(pt.la, pt.lt);
      });
      out.splice(iP, 1, fromSpinors(la, ta), fromSpinors(lb, tb));
      return out;
    }

    // Soft factors for a gluon s of helicity h between a and b.
    const soft = (h, a, s, b) => (h > 0 ? div(ang(a, b), mul(ang(a, s), ang(s, b))) : neg(div(sq(a, b), mul(sq(a, s), sq(s, b)))));
    // Split^{hP}(a^{ha}, b^{hb}): hP is the helicity of P as it appears in A_{n-1}.
    function split(hP, ha, hb, a, b, z) {
      const r = Math.sqrt(z * (1 - z)), A = scale(ang(a, b), r), B = scale(sq(a, b), r);
      const key = (ha > 0 ? "+" : "-") + (hb > 0 ? "+" : "-") + (hP > 0 ? "+" : "-");
      switch (key) {
        case "+++": return div(cx(1), A);
        case "-+-": return div(cx(z * z), A);
        case "+--": return div(cx((1 - z) ** 2), A);
        case "---": return div(cx(-1), B);
        case "-++": return div(cx(-((1 - z) ** 2)), B);
        case "+-+": return div(cx(-z * z), B);
        default: return cx(0);
      }
    }
    const total = (parts) => S.vsum(parts.map((p) => p.p));
    return { softComplex, softReal, collinearComplex, soft, split, total };
  }

  function tool(root) {
    if (typeof window === "undefined") return;
    window.BOOK_TOOLS = window.BOOK_TOOLS || {};
    window.BOOK_TOOLS["u08-limits"] = function (el) {
      const S = root.SH, E = engine(S);
      let mode = el.dataset.mode || "soft", n = 6, seed = 1, z = 0.3;
      let hel = [-1, 1, -1, 1, 1, 1];
      const sub = (k) => String(k).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[+d]).join("");
      el.innerHTML = `
        <div class="tool-row"><label>limit <select class="l-mode"><option value="soft">soft gluon</option><option value="coll">collinear pair</option></select></label>
          <label>n <select class="l-n"><option>5</option><option selected>6</option><option>7</option></select></label>
          <label class="l-zl">z <input class="l-z" type="range" min="0.05" max="0.95" step="0.05" value="0.3" style="width:8rem"> <span class="l-zv"></span></label>
          <button class="btn l-new" type="button">New point</button></div>
        <div class="l-legs"></div><div class="l-out" style="overflow-x:auto"></div>`;
      const $ = (q) => el.querySelector(q);
      function legs() {
        let h = `<table class="center" style="font-family:var(--sans);font-size:0.85rem;margin:0.4rem 0"><tr><th>gluon</th>`;
        for (let i = 0; i < n; i++) {
          const tag = mode === "soft" ? (i === n - 1 ? " (soft)" : "") : (i === n - 2 ? " (a)" : i === n - 1 ? " (b)" : "");
          h += `<th>${i + 1}${tag}</th>`;
        }
        h += `</tr><tr><th>helicity</th>`;
        for (let i = 0; i < n; i++) h += `<td><button class="btn l-h" data-i="${i}" type="button" style="min-width:2rem">${hel[i] > 0 ? "+" : "−"}</button></td>`;
        $(".l-legs").innerHTML = h + "</tr></table>";
        el.querySelectorAll(".l-h").forEach((b) => (b.onclick = () => { hel[+b.dataset.i] *= -1; legs(); run(); }));
      }
      const deltas = [1e-1, 1e-2, 1e-3, 1e-4, 1e-5];
      function run() {
        $(".l-zl").style.display = mode === "coll" ? "" : "none";
        $(".l-zv").textContent = z.toFixed(2);
        const rows = [];
        let label = "", note = "";
        if (mode === "soft") {
          const hard = S.physicalKinematics(n - 1, 4099 * seed + n);
          const rnd = S.rng(17 * seed + 5), c = 2 * rnd() - 1, ph = 2 * Math.PI * rnd(), sn = Math.sqrt(1 - c * c);
          const hh = hel.slice(0, n - 1), An = S.gluonAmplitude(hard, hh);
          for (const d of deltas) {
            const parts = E.softReal(hard, n - 1, [sn * Math.cos(ph), sn * Math.sin(ph), c], d);
            const lhs = S.gluonAmplitude(parts, hel);
            const rhs = S.mul(E.soft(hel[n - 1], parts[n - 2], parts[n - 1], parts[0]), An);
            rows.push([d, lhs, rhs]);
          }
          label = `A${sub(n)}(1,…,${n}) vs Soft${hel[n - 1] > 0 ? "⁺" : "⁻"}(${n - 1},${n},1) × A${sub(n - 1)}(1,…,${n - 1})`;
          note = `Real momenta. Gluon ${n} is outgoing with energy δ·√s; the other final-state momenta are rescaled and boosted so that momentum is conserved exactly.`;
        } else {
          const base = S.complexKinematics(n - 1, 6007 * seed + n);
          const rnd = S.rng(31 * seed + 7), rc = () => S.cx(2 * rnd() - 1, 2 * rnd() - 1);
          const eta = [rc(), rc()], etaT = [rc(), rc()];
          const A1 = [-1, 1].map((hP) => S.gluonAmplitude(base, [...hel.slice(0, n - 2), hP]));
          for (const d of deltas) {
            const parts = E.collinearComplex(base, n - 2, z, d, d, eta, etaT, 0, 1);
            const lhs = S.gluonAmplitude(parts, hel);
            let rhs = S.ZERO;
            [-1, 1].forEach((hP, m) => { rhs = S.add(rhs, S.mul(E.split(hP, hel[n - 2], hel[n - 1], parts[n - 2], parts[n - 1], z), A1[m])); });
            rows.push([d, lhs, rhs]);
          }
          label = `A${sub(n)} vs Σₕ Splitʰ(${n - 1}, ${n}) × A${sub(n - 1)}(1,…,${n - 2},Pʰ)`;
          note = `Complex momenta: legs ${n - 1} and ${n} are split off leg P with parameter δ, so ⟨${n - 1} ${n}⟩ and [${n - 1} ${n}] are both of order δ. Legs 1 and 2 absorb the O(δ²) remainder.`;
        }
        const scale = Math.max(...rows.map((r) => S.abs(r[2])));
        let h = `<div style="font-family:var(--sans);font-size:0.85rem;margin-top:0.4rem">${label}</div>
          <table style="font-family:var(--sans);font-size:0.84rem;margin:0.4rem 0;width:100%"><tr><th>δ</th><th>|left|</th><th>|right|</th><th>left / right</th><th>|ratio − 1|</th></tr>`;
        const errs = [];
        for (const [d, l, r] of rows) {
          const zero = S.abs(r) < 1e-12 * Math.max(1, scale);
          const rat = zero ? null : S.div(l, r), err = rat ? S.abs(S.sub(rat, S.cx(1))) : null;
          if (err !== null) errs.push([d, err]);
          h += `<tr><td>10${"⁻" + "¹²³⁴⁵"[Math.round(-Math.log10(d)) - 1]}</td><td style="font-family:var(--mono)">${S.abs(l).toExponential(3)}</td><td style="font-family:var(--mono)">${S.abs(r).toExponential(3)}</td>
            <td style="font-family:var(--mono)">${rat ? S.fmt(rat, 6) : "—"}</td><td style="font-family:var(--mono)">${err === null ? "—" : err.toExponential(1)}</td></tr>`;
        }
        h += `</table>`;
        if (!errs.length) h += `<div style="font-family:var(--sans);font-size:0.85rem">The factorized prediction vanishes here. The left column shows how fast the amplitude itself goes to zero relative to the singular terms.</div>`;
        h += `<div class="muted" style="font-family:var(--sans);font-size:0.8rem">${note} The error column falls by about a factor of 10 per row: the corrections are suppressed by one power of δ.</div>`;
        $(".l-out").innerHTML = h;
      }
      $(".l-mode").value = mode;
      $(".l-mode").onchange = () => { mode = $(".l-mode").value; legs(); run(); };
      $(".l-n").onchange = () => {
        n = +$(".l-n").value;
        hel = Array.from({ length: n }, (_, i) => (i === 0 || i === 2 ? -1 : 1));
        legs(); run();
      };
      $(".l-z").oninput = () => { z = +$(".l-z").value; run(); };
      $(".l-new").onclick = () => { seed++; run(); };
      legs(); run();
    };
  }

  return { engine, tool };
});
