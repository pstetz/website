// Unit 8: Parke-Taylor against Berends-Giele. The tool "u08-ptcheck" evaluates the colour-ordered
// amplitude by Berends-Giele recursion (equivalent to summing every colour-ordered Feynman diagram) for
// n = 4..9 and any helicities, compares it with the Parke-Taylor / anti-MHV formula when one applies, and
// tests cyclicity, reflection and U(1) decoupling on the spot.
(function (root, factory) {
  const U = factory();
  if (typeof module === "object" && module.exports) module.exports = U;
  else { root.U08P = U; U.tool(root); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Number of colour-ordered Feynman diagrams (cubic and quartic vertices) for n gluons.
  function diagramCount(n) {
    const c = [0, 1];
    for (let m = 2; m < n; m++) {
      let x = 0;
      for (let k = 1; k < m; k++) x += c[k] * c[m - k];
      for (let k = 1; k < m; k++) for (let l = 1; k + l < m; l++) x += c[k] * c[l] * c[m - k - l];
      c.push(x);
    }
    return c[n - 1];
  }

  // Formula for A_n with helicities hel (0-based legs): { kind, value | null }.
  function formula(S, parts, hel) {
    const n = hel.length, minus = [], plus = [];
    hel.forEach((h, i) => (h < 0 ? minus : plus).push(i));
    if (minus.length < 2 || plus.length < 2) return { kind: "zero", value: S.ZERO };
    if (minus.length === 2) return { kind: "MHV", value: S.mul(S.I, S.parkeTaylor(parts, minus[0], minus[1])), ij: minus };
    if (plus.length === 2) return { kind: "anti-MHV", value: S.mul(S.I, S.scale(S.parkeTaylorBar(parts, plus[0], plus[1]), n % 2 ? -1 : 1)), ij: plus };
    return { kind: "NkMHV", k: minus.length - 2, value: null };
  }

  // U(1) decoupling: sum over the n - 1 positions of leg 0 among the others, others in order.
  function decouplingSum(S, parts, hel) {
    const n = parts.length;
    let tot = S.ZERO;
    for (let pos = 1; pos < n; pos++) {
      const ord = [...Array(n).keys()].slice(1);
      ord.splice(pos - 1, 0, 0);
      tot = S.add(tot, S.gluonAmplitude(ord.map((i) => parts[i]), ord.map((i) => hel[i])));
    }
    return tot;
  }

  function tool(root) {
    if (typeof window === "undefined") return;
    window.BOOK_TOOLS = window.BOOK_TOOLS || {};
    window.BOOK_TOOLS["u08-ptcheck"] = function (el) {
      const S = root.SH;
      let n = +(el.dataset.n || 6), seed = 1, kinMode = "real";
      let hel = [];
      const reset = () => { hel = Array.from({ length: n }, (_, i) => (i === 0 || i === 2 ? -1 : 1)); };
      reset();
      const sup = (k) => String(k).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join("");
      el.innerHTML = `
        <div class="tool-row"><label>gluons n <select class="p-n">${[4, 5, 6, 7, 8, 9].map((k) => `<option${k === n ? " selected" : ""}>${k}</option>`).join("")}</select></label>
          <label>momenta <select class="p-k"><option value="real">real</option><option value="complex">complex</option></select></label>
          <button class="btn p-new" type="button">New point</button></div>
        <div class="p-legs"></div><div class="p-out" style="overflow-x:auto"></div>`;
      const $ = (q) => el.querySelector(q);
      function legs() {
        let h = `<table class="center" style="font-family:var(--sans);font-size:0.85rem;margin:0.4rem 0"><tr><th>gluon</th>`;
        for (let i = 0; i < n; i++) h += `<th>${i + 1}</th>`;
        h += `</tr><tr><th>helicity</th>`;
        for (let i = 0; i < n; i++) h += `<td><button class="btn p-h" data-i="${i}" type="button" style="min-width:2rem">${hel[i] > 0 ? "+" : "−"}</button></td>`;
        $(".p-legs").innerHTML = h + "</tr></table>";
        el.querySelectorAll(".p-h").forEach((b) => (b.onclick = () => { hel[+b.dataset.i] *= -1; legs(); run(); }));
      }
      function run() {
        const parts = kinMode === "real" ? S.physicalKinematics(n, 104729 * seed + n) : S.complexKinematics(n, 7741 * seed + n);
        const bg = S.gluonAmplitude(parts, hel);
        const f = formula(S, parts, hel);
        const cyc = S.gluonAmplitude([...parts.slice(1), parts[0]], [...hel.slice(1), hel[0]]);
        const refl = S.scale(S.gluonAmplitude([...parts].reverse(), [...hel].reverse()), n % 2 ? -1 : 1);
        const u1 = decouplingSum(S, parts, hel);
        const scale = Math.max(1e-300, S.abs(bg), S.abs(cyc));
        const tol = 1e-8 * Math.max(1, scale);
        const same = (a, b) => S.abs(S.sub(a, b)) <= tol;
        const v = (z) => (S.abs(z) <= tol ? "0" : S.fmt(z, 5));
        const minusList = hel.map((h, i) => (h < 0 ? i + 1 : 0)).filter(Boolean);
        let h = `<table style="font-family:var(--sans);font-size:0.85rem;margin:0.5rem 0;width:100%"><tr><th>quantity</th><th>value</th><th></th></tr>`;
        h += `<tr><td>Berends–Giele: all ${diagramCount(n).toLocaleString()} colour-ordered diagrams</td><td style="font-family:var(--mono)">${v(bg)}</td><td></td></tr>`;
        if (f.kind === "MHV") h += `<tr><td>Parke–Taylor i⟨${f.ij[0] + 1}${f.ij[1] + 1}⟩⁴/(⟨12⟩⋯⟨${n}1⟩)</td><td style="font-family:var(--mono)">${v(f.value)}</td><td>${same(bg, f.value) ? "✓ equal" : "✗"}</td></tr>`;
        else if (f.kind === "anti-MHV") h += `<tr><td>anti-MHV i(−1)${sup(n)}[${f.ij[0] + 1}${f.ij[1] + 1}]⁴/([12]⋯[${n}1])</td><td style="font-family:var(--mono)">${v(f.value)}</td><td>${same(bg, f.value) ? "✓ equal" : "✗"}</td></tr>`;
        else if (f.kind === "zero") h += `<tr><td>selection rule: fewer than two ${hel.filter((x) => x < 0).length < 2 ? "minus" : "plus"} helicities</td><td style="font-family:var(--mono)">0</td><td>${same(bg, S.ZERO) ? "✓ equal" : "✗"}</td></tr>`;
        else h += `<tr><td colspan="3"><b>${f.k === 1 ? "NMHV" : `N${sup(f.k)}MHV`}</b> (minus helicities ${minusList.join(", ")}): no one-term formula. Parke–Taylor does not apply; see §8.7.</td></tr>`;
        h += `<tr><td>cyclic shift A(2,…,${n},1)</td><td style="font-family:var(--mono)">${v(cyc)}</td><td>${same(bg, cyc) ? "✓ equal" : "✗"}</td></tr>`;
        h += `<tr><td>reflection (−1)${sup(n)}A(${n},…,1)</td><td style="font-family:var(--mono)">${v(refl)}</td><td>${same(bg, refl) ? "✓ equal" : "✗"}</td></tr>`;
        h += `<tr><td>U(1) decoupling: sum of the ${n - 1} orderings with gluon 1 moved</td><td style="font-family:var(--mono)">${v(u1)}</td><td>${same(u1, S.ZERO) ? "✓ zero" : "✗"}</td></tr>`;
        h += `</table><div class="muted" style="font-family:var(--sans);font-size:0.8rem">${kinMode === "real" ? `Real momenta, all incoming: gluons 1, 2 are the beams (√s = 2), the rest are outgoing with negative energy.` : `Complex momenta: random complex spinors, with momentum conservation imposed.`} Point #${seed}. Flip any helicity: the formula column follows.</div>`;
        $(".p-out").innerHTML = h;
      }
      $(".p-n").onchange = () => { n = +$(".p-n").value; reset(); legs(); run(); };
      $(".p-k").onchange = () => { kinMode = $(".p-k").value; run(); };
      $(".p-new").onclick = () => { seed++; run(); };
      legs(); run();
    };
  }

  return { diagramCount, formula, decouplingSum, tool };
});
