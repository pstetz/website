// Unit 10: watch an amplitude factorize. Deform the momenta with a BCFW-type shift until a channel
// momentum P goes on shell, and compare P^2 A_n with i * sum_h A_L(..., (-P)^h) A_R(P^-h, ...).
(function () {
  "use strict";
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  const CASES = [
    { lab: "A₄(1⁻2⁻3⁺4⁺), P = p₁+p₂ ([12] → 0)", hel: [-1, -1, 1, 1], chan: [0, 1], a: 0, b: 3 },
    { lab: "A₅(1⁻2⁻3⁺4⁺5⁺), P = p₁+p₂+p₃ (⟨45⟩ → 0)", hel: [-1, -1, 1, 1, 1], chan: [0, 1, 2], a: 0, b: 4 },
    { lab: "A₆(1⁻2⁻3⁻4⁺5⁺6⁺), P = p₂+p₃+p₄", hel: [-1, -1, -1, 1, 1, 1], chan: [1, 2, 3], a: 1, b: 4 },
    { lab: "A₆(1⁻2⁻3⁻4⁺5⁺6⁺), P = p₃+p₄+p₅", hel: [-1, -1, -1, 1, 1, 1], chan: [2, 3, 4], a: 2, b: 5 },
    { lab: "A₆(1⁻2⁺3⁻4⁺5⁻6⁺), P = p₁+p₂+p₃", hel: [-1, 1, -1, 1, -1, 1], chan: [0, 1, 2], a: 0, b: 3 },
    { lab: "A₆(1⁻2⁻3⁺4⁺5⁺6⁺), P = p₁+p₂+p₃ (MHV: no pole)", hel: [-1, -1, 1, 1, 1, 1], chan: [0, 1, 2], a: 0, b: 3 },
    { lab: "A₆(1⁻2⁻3⁻4⁺5⁺6⁺), P = p₁+p₂+p₃ (no pole)", hel: [-1, -1, -1, 1, 1, 1], chan: [0, 1, 2], a: 0, b: 3 },
    { lab: "A₈(1⁻2⁻3⁺4⁺5⁻6⁻7⁺8⁺), P = p₁+…+p₄", hel: [-1, -1, 1, 1, -1, -1, 1, 1], chan: [0, 1, 2, 3], a: 0, b: 4 },
  ];
  window.BOOK_TOOLS["u10-factor"] = function (el) {
    const S = window.SH;
    const { cx, add, sub, mul, div } = S;
    let seed = 3;
    el.innerHTML = `
      <div class="tool-row">
        <label>amplitude and channel <select class="f-case">${CASES.map((c, i) => `<option value="${i}">${c.lab}</option>`).join("")}</select></label>
      </div>
      <div class="tool-row">
        <label>spinors of −P <select class="f-conv">
          <option value="book">|−P⟩ = i|P⟩, |−P] = i|P] (this book)</option>
          <option value="eh">|−P⟩ = −|P⟩, |−P] = |P]</option></select></label>
        <button class="btn f-new" type="button">new point</button>
      </div>
      <div style="overflow-x:auto"><table class="f-tab" style="font-family:var(--mono);font-size:0.8rem;margin:0.4rem 0"></table></div>
      <div style="overflow-x:auto"><table class="f-fac" style="font-family:var(--mono);font-size:0.8rem;margin:0.4rem 0"></table></div>
      <p class="f-msg" style="font-family:var(--sans);font-size:0.85rem;margin:0.4rem 0 0"></p>`;
    const $ = (s) => el.querySelector(s);
    const rngRefs = (sd, m) => {
      const rand = S.rng(sd);
      const rc = () => cx(2 * rand() - 1, 2 * rand() - 1);
      return Array.from({ length: m }, () => S.fromSpinors([rc(), rc()], [rc(), rc()]));
    };
    // [a| -> [a| + z[b|, |b> -> |b> - z|a>
    const shift = (k, a, b, z) => k.map((x, i) => {
      if (i === a) return S.fromSpinors(x.la, x.lt.map((c, m) => add(c, mul(z, k[b].lt[m]))));
      if (i === b) return S.fromSpinors(x.la.map((c, m) => sub(c, mul(z, k[a].la[m]))), x.lt);
      return x;
    });
    const mom = (k, idx) => S.vsum(idx.map((i) => k[i].p));
    const f = (z) => S.fmt(z, 5);
    const sgn = (h) => (h > 0 ? "+" : "−");

    function draw() {
      const c = CASES[+$(".f-case").value], conv = $(".f-conv").value;
      const n = c.hel.length;
      const k = S.complexKinematics(n, seed * 7 + n);
      const P2 = (z) => { const P = mom(shift(k, c.a, c.b, z), c.chan); return S.dot(P, P); };
      const f0 = P2(cx(0)), slope = sub(P2(cx(1)), f0), zP = div(S.neg(f0), slope);
      // approach the pole along a fixed complex direction
      const dir = S.expi(0.7);
      let rows = `<tr><th>|z − z<sub>P</sub>|</th><th>P²</th><th>P² · A<sub>${n}</sub> (Feynman rules)</th></tr>`;
      // Random references: the default (the next momentum) can become collinear with a leg at the
      // pole, making single diagrams more singular than 1/P^2 and costing digits in the sum.
      const refs = rngRefs(seed + 5, n);
      const P2A = (z) => {
        const kz = shift(k, c.a, c.b, z), PP = mom(kz, c.chan), p2 = S.dot(PP, PP);
        return [p2, mul(p2, S.gluonAmplitude(kz, c.hel, refs))];
      };
      const vals = [];
      for (let e = 1; e <= 6; e++) {
        const [p2, v] = P2A(add(zP, S.scale(dir, Math.pow(10, -e))));
        vals.push(v);
        rows += `<tr><td>10<sup>−${e}</sup></td><td>${f(p2)}</td><td>${f(v)}</td></tr>`;
      }
      $(".f-tab").innerHTML = rows;
      // the factorized product at the pole
      const kk = shift(k, c.a, c.b, zP), P = mom(kk, c.chan);
      const pP = S.particle(P);
      const cc = conv === "book" ? [S.I, S.I] : [cx(-1), cx(1)];
      const mP = S.fromSpinors(pP.la.map((x) => mul(cc[0], x)), pP.lt.map((x) => mul(cc[1], x)));
      const rest = [];
      for (let j = 1; j <= n - c.chan.length; j++) rest.push((c.chan[c.chan.length - 1] + j) % n);
      const L = c.chan.map((i) => kk[i]), R = rest.map((i) => kk[i]);
      const nameL = c.chan.map((i) => `${i + 1}${sgn(c.hel[i])}`).join(" "), nameR = rest.map((i) => `${i + 1}${sgn(c.hel[i])}`).join(" ");
      let sum = S.ZERO;
      let fac = `<tr><th>h</th><th>A<sub>L</sub>(${nameL}, (−P)<sup>h</sup>)</th><th>A<sub>R</sub>(P<sup>−h</sup>, ${nameR})</th><th>product</th></tr>`;
      for (const h of [1, -1]) {
        const AL = S.gluonAmplitude([...L, mP], [...c.chan.map((i) => c.hel[i]), h], rngRefs(seed + 11, L.length + 1));
        const AR = S.gluonAmplitude([pP, ...R], [-h, ...rest.map((i) => c.hel[i])], rngRefs(seed + 23, R.length + 1));
        const pr = mul(AL, AR);
        sum = add(sum, pr);
        const live = S.abs(pr) > 1e-9 * Math.max(1, S.abs(AL), S.abs(AR));
        fac += `<tr${live ? ' style="background:var(--phys-soft)"' : ""}><td>${sgn(h)}</td><td>${f(AL)}</td><td>${f(AR)}</td><td>${f(pr)}</td></tr>`;
      }
      fac += `<tr><td colspan="3" style="text-align:right">i × Σ<sub>h</sub></td><td>${f(mul(S.I, sum))}</td></tr>`;
      $(".f-fac").innerHTML = fac;
      // the mean over z_P +- d cancels the linear term: an O(d^2) estimate of the value at the pole
      const d = S.scale(dir, 1e-6);
      const atPole = S.scale(add(P2A(add(zP, d))[1], P2A(sub(zP, d))[1]), 0.5);
      // P^2 A tends to a constant at a pole and to zero like |z - z_P| otherwise
      const pole = S.abs(atPole) > 1e-6 * Math.max(...vals.map(S.abs));
      let msg;
      if (!pole) msg = "P²A → 0: this amplitude has no pole in this channel, and every factorized term vanishes too.";
      else {
        const ratio = div(atPole, sum);
        msg = `P²A tends to a finite value. Extrapolated to the pole, (P²A)/Σ<sub>h</sub>A<sub>L</sub>A<sub>R</sub> = ${f(ratio)}` +
          (conv === "book" ? ", i.e. the factor is +i." : ", i.e. the factor is −i with this continuation of the spinors.") +
          " Shaded rows are the internal helicities that contribute.";
      }
      $(".f-msg").innerHTML = msg;
    }
    $(".f-new").addEventListener("click", () => { seed = 1 + Math.floor(Math.random() * 1e6); draw(); });
    ["f-case", "f-conv"].forEach((cl) => $("." + cl).addEventListener("input", draw));
    draw();
  };
})();
