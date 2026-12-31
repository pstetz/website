// Unit 6 tool "u06-orderings": every colour-ordered amplitude A(1, sigma) of n gluons at one physical
// phase-space point (spinor.js Berends-Giele), the reflection and U(1)-decoupling identities, and the
// exact SU(N) colour sum A^dag C A (colour matrix by loop counting) against the leading-colour formula.
(function () {
  "use strict";
  const S = window.SH;
  const { add, mul, conj, abs, ZERO } = S;

  function permutations(a) {
    if (a.length <= 1) return [a.slice()];
    const out = [];
    a.forEach((x, i) => { for (const p of permutations([...a.slice(0, i), ...a.slice(i + 1)])) out.push([x, ...p]); });
    return out;
  }
  // C_{sigma tau} = sum over colours of Tr(T~^sigma) Tr(T~^tau)^*, as a polynomial in N (map power -> coeff):
  // each gluon line is replaced by the Fierz identity, delta delta - (1/N) delta delta, and closed index
  // loops are counted.
  function colourPoly(sigma, tau) {
    const n = sigma.length, second = tau.slice().reverse();
    const posA = new Map(sigma.map((g, k) => [g, k])), posB = new Map(second.map((g, k) => [g, n + k]));
    const poly = new Map();
    for (let mask = 0; mask < 1 << n; mask++) {
      const parent = [...Array(4 * n)].map((_, i) => i);
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      const unite = (x, y) => { parent[find(x)] = find(y); };
      for (let k = 0; k < n; k++) { unite(2 * k + 1, 2 * ((k + 1) % n)); unite(2 * (n + k) + 1, 2 * (n + ((k + 1) % n))); }
      let sign = 1, minus = 0;
      for (let gi = 0; gi < n; gi++) {
        const g = sigma[gi], x = posA.get(g), y = posB.get(g);
        if ((mask >> gi) & 1) { unite(2 * x, 2 * x + 1); unite(2 * y, 2 * y + 1); minus++; sign = -sign; }
        else { unite(2 * x, 2 * y + 1); unite(2 * y, 2 * x + 1); }
      }
      const roots = new Set([...Array(4 * n)].map((_, i) => find(i)));
      const p = roots.size - minus;
      poly.set(p, (poly.get(p) || 0) + sign);
    }
    return poly;
  }
  const evalPoly = (poly, N) => [...poly].reduce((s, [p, c]) => s + c * Math.pow(N, p), 0);
  const cache = {};
  function colourMatrix(n, ords) {
    if (cache[n]) return cache[n];
    const memo = new Map();
    const M = ords.map((s) => ords.map((t) => {
      const pos = new Map(s.map((g, i) => [g, i])), tt = t.map((g) => pos.get(g)), r0 = tt.indexOf(0);
      const canon = [...tt.slice(r0), ...tt.slice(0, r0)], key = canon.join("");
      if (!memo.has(key)) memo.set(key, colourPoly(s.map((_, i) => i), canon));
      return memo.get(key);
    }));
    return (cache[n] = M);
  }
  const fmtC = (z) => {
    const r = z.re, i = z.im, f = (x) => (Math.abs(x) < 5e-5 ? "0" : Math.abs(x) >= 1000 || Math.abs(x) < 0.01 ? x.toExponential(2) : x.toFixed(4));
    if (Math.abs(i) < 5e-5 * Math.max(1, Math.abs(r))) return f(r);
    if (Math.abs(r) < 5e-5 * Math.max(1, Math.abs(i))) return f(i) + "i";
    return `${f(r)} ${i < 0 ? "−" : "+"} ${f(Math.abs(i))}i`;
  };
  const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u06-orderings"] = function (el) {
    let n = +(el.dataset.n || 4), N = 3, seed = 7;
    let hel = [-1, -1, 1, 1, 1, 1].slice(0, n);
    el.innerHTML = `
      <div class="tool-row"><label>gluons <select class="o-n"><option>4</option><option>5</option><option>6</option></select></label>
        <span class="o-hel"></span>
        <label>N <input class="o-N" type="number" min="2" max="20" value="3"></label>
        <button class="btn o-new" type="button">New random point</button></div>
      <div class="o-tab" style="max-height:22rem;overflow:auto"></div><div class="o-chk" style="font-family:var(--sans);font-size:0.88rem;margin-top:0.6rem"></div>`;
    const $ = (q) => el.querySelector(q);
    $(".o-n").value = String(n);

    function helButtons() {
      $(".o-hel").innerHTML = "helicities " + hel.map((h, i) => `<button class="btn o-h" data-i="${i}" type="button" style="min-width:2rem">${i + 1}${h > 0 ? "⁺" : "⁻"}</button>`).join(" ");
      el.querySelectorAll(".o-h").forEach((b) => b.addEventListener("click", () => { hel[+b.dataset.i] *= -1; update(); }));
    }
    function update() {
      helButtons();
      const k = S.physicalKinematics(n, seed);
      const ords = permutations([...Array(n - 1)].map((_, i) => i + 1)).map((s) => [0, ...s]);
      const amp = (o) => S.gluonAmplitude(o.map((i) => k[i]), o.map((i) => hel[i]));
      const A = ords.map(amp);
      const sq = A.map((a) => abs(a) ** 2), sumSq = sq.reduce((s, x) => s + x, 0), mx = Math.max(...sq, 1e-300);
      const idx = new Map(ords.map((o, i) => [o.join(","), i]));
      const sgn = n % 2 ? -1 : 1;
      let worstRefl = 0;
      let t = `<table style="font-size:0.82rem;margin:0;font-family:var(--sans);white-space:nowrap"><tr><th>ordering</th><th>A(1,σ)</th><th>|A|²</th><th></th><th>reflection</th></tr>`;
      ords.forEach((o, i) => {
        const r = [0, ...o.slice(1).reverse()], j = idx.get(r.join(","));
        const dev = abs(S.sub(A[j], mul(sgn, A[i]))) / Math.max(1e-300, abs(A[i]) + 1e-12);
        worstRefl = Math.max(worstRefl, abs(A[i]) > 1e-12 ? dev : 0);
        const w = Math.round((sq[i] / mx) * 70);
        t += `<tr><td style="font-family:var(--mono)">(${o.map((x) => x + 1).join(" ")})</td><td style="text-align:right">${fmtC(A[i])}</td>` +
          `<td style="text-align:right">${sq[i] < 1e-20 ? "0" : sq[i].toPrecision(4)}</td>` +
          `<td><svg width="72" height="10"><rect x="0" y="1" width="${w}" height="8" fill="var(--accent)"/></svg></td>` +
          `<td style="font-family:var(--mono);color:var(--ink-3)">= ${sgn > 0 ? "+" : "−"}A(${r.map((x) => x + 1).join(" ")})</td></tr>`;
      });
      $(".o-tab").innerHTML = t + "</table>";

      // U(1) decoupling: leg 1 moves through the ordered list 2, 3, ..., n
      const rest = [...Array(n - 1)].map((_, i) => i + 1);
      let u1 = ZERO;
      const terms = [];
      for (let p = 0; p < n - 1; p++) {
        const o = [...rest.slice(0, p + 1), 0, ...rest.slice(p + 1)];
        const a = amp(o);
        terms.push(a); u1 = add(u1, a);
      }
      // colour sums
      const Cm = colourMatrix(n, ords);
      const exact = (NN) => {
        let q = ZERO;
        for (let i = 0; i < A.length; i++) for (let j = 0; j < A.length; j++) q = add(q, mul(mul(conj(A[i]), evalPoly(Cm[i][j], NN)), A[j]));
        return q.re;
      };
      const lead = (NN) => Math.pow(NN, n - 2) * (NN * NN - 1) * sumSq;
      const ex = exact(N), ld = lead(N);
      let rows = "";
      for (const NN of [2, 3, 4, 6, 10, 30]) {
        const r = sumSq > 1e-30 ? exact(NN) / lead(NN) - 1 : 0;
        rows += `<tr><td>${NN}</td><td style="text-align:right">${Math.abs(r) < 1e-10 ? "0" : r.toExponential(3)}</td><td style="text-align:right">${Math.abs(r) < 1e-10 ? "—" : (r * NN * NN).toFixed(4)}</td></tr>`;
      }
      $(".o-chk").innerHTML = `
        <p style="margin:0.2rem 0"><b>${ords.length}</b> = (n−1)! orderings; reflection pairs leave ${ords.length / 2}; Kleiss–Kuijf leaves ${fact(n - 2)}; BCJ leaves ${fact(n - 3)}.</p>
        <p style="margin:0.4rem 0">Reflection A(1,σ<sup>T</sup>) = (−1)<sup>n</sup>A(1,σ): largest relative deviation ${worstRefl.toExponential(1)}.</p>
        <p style="margin:0.4rem 0">U(1) decoupling, leg 1 moved through (2 … ${n}): Σ = ${fmtC(u1)} <span class="muted">(terms up to ${Math.max(...terms.map(abs)).toPrecision(3)})</span>.</p>
        <p style="margin:0.4rem 0">Colour sum at N = ${N}: exact A<sup>†</sup>CA = <b>${ex.toPrecision(6)}</b>; leading N<sup>${n - 2}</sup>(N²−1)Σ|A|² = <b>${ld.toPrecision(6)}</b>
        ${sumSq < 1e-30 ? "(all amplitudes vanish for this helicity choice)" : ""}</p>
        <div style="display:flex;gap:1.2rem;align-items:flex-start;flex-wrap:wrap">
        <table style="font-size:0.82rem;margin:0.3rem 0;white-space:nowrap"><tr><th>N</th><th>exact/leading − 1</th><th>× N²</th></tr>${rows}</table>
        <p class="muted" style="margin:0.3rem 0;flex:1;min-width:12rem">For n = 4, 5 the leading formula is exact for every N. At n = 6 the last column is the same for every N: the exact sum is leading × (1 + c/N²).</p></div>`;
    }
    $(".o-n").addEventListener("change", (e) => {
      n = +e.target.value;
      hel = [-1, -1, 1, 1, 1, 1].slice(0, n);
      $(".o-chk").textContent = "computing…";
      setTimeout(update, 10);
    });
    $(".o-N").addEventListener("change", (e) => { N = Math.max(2, Math.min(20, Math.round(+e.target.value) || 3)); e.target.value = N; update(); });
    $(".o-new").addEventListener("click", () => { seed++; update(); });
    update();
  };
})();
