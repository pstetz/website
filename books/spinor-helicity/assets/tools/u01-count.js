// Tool "u01-count": how the number of Feynman diagrams for n-gluon tree amplitudes grows, and how
// the 2^n helicity configurations split into vanishing, MHV, anti-MHV and the rest.
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
  const binom = (n, k) => (k < 0 || k > n ? 0 : Math.round(fact(n) / (fact(k) * fact(n - k))));
  // D(m): trees with m labelled legs joining one off-shell line, built from 3- and 4-gluon vertices.
  const memo = [0, 1], memoP = [0, 1];
  function D(m) {
    if (memo[m] !== undefined) return memo[m];
    let t = 0;
    for (let a = 1; a < m; a++) t += binom(m - 1, a - 1) * D(a) * D(m - a);
    for (let a = 1; a <= m - 2; a++) {
      let t2 = 0;
      for (let b = 1; b < m - a; b++) t2 += binom(m - a - 1, b - 1) * D(b) * D(m - a - b);
      t += binom(m - 1, a - 1) * D(a) * t2;
    }
    return (memo[m] = t);
  }
  // Planar version: the legs keep a fixed cyclic order.
  function Dp(m) {
    if (memoP[m] !== undefined) return memoP[m];
    let t = 0;
    for (let a = 1; a < m; a++) t += Dp(a) * Dp(m - a);
    for (let a = 1; a < m; a++) for (let b = 1; a + b < m; b++) t += Dp(a) * Dp(b) * Dp(m - a - b);
    return (memoP[m] = t);
  }
  const full = (n) => D(n - 1), planar = (n) => Dp(n - 1);
  const big = (x) => x.toLocaleString("en-US");

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u01-count"] = function (el) {
    const NMIN = 4, NMAX = 12;
    let n = 6;
    el.innerHTML = `
      <svg class="u01-chart" viewBox="0 0 640 250" width="100%" role="img" aria-label="diagram counts on a log scale"></svg>
      <div class="tool-row">
        <label>number of gluons \\(n\\) <input type="range" class="u01-n" min="${NMIN}" max="${NMAX}" step="1" value="${n}"> <b class="u01-nv"></b></label>
      </div>
      <div class="u01-out tool-out"></div>
      <svg class="u01-bar" viewBox="0 0 640 74" width="100%" role="img" aria-label="helicity budget"></svg>`;
    const chart = el.querySelector(".u01-chart"), bar = el.querySelector(".u01-bar");
    const out = el.querySelector(".u01-out"), slider = el.querySelector(".u01-n"), nv = el.querySelector(".u01-nv");

    const X0 = 58, X1 = 625, Y0 = 210, Y1 = 18, DEC = 10;
    const ylog = (v) => Y0 - (Math.log10(Math.max(v, 1)) / DEC) * (Y0 - Y1);
    const slot = (X1 - X0) / (NMAX - NMIN + 1);

    function drawChart() {
      chart.innerHTML = "";
      for (let d = 0; d <= DEC; d += 2) {
        const y = ylog(10 ** d);
        mk("line", { x1: X0, x2: X1, y1: y, y2: y, stroke: "var(--rule)", "stroke-width": 1 }, chart);
        const t = mk("text", { x: X0 - 6, y: y + 4, "font-size": 11, "text-anchor": "end", fill: "var(--ink-3)" }, chart);
        t.textContent = d === 0 ? "1" : "10";
        if (d > 0) mk("tspan", { "font-size": 8, dy: -5 }, t).textContent = String(d);
      }
      for (let m = NMIN; m <= NMAX; m++) {
        const cx = X0 + (m - NMIN + 0.5) * slot, w = slot * 0.3, sel = m === n;
        if (sel) mk("rect", { x: cx - slot / 2 + 2, y: Y1 - 8, width: slot - 4, height: Y0 - Y1 + 8, fill: "var(--shade)" }, chart);
        for (const [v, dx, col] of [[full(m), -w / 2 - 1, "var(--c1)"], [planar(m), w / 2 + 1, "var(--c2)"]]) {
          const y = ylog(v);
          mk("rect", { x: cx + dx - w / 2, y, width: w, height: Y0 - y, fill: col, opacity: sel ? 1 : 0.55 }, chart);
        }
        const t = mk("text", { x: cx, y: Y0 + 16, "font-size": 12, "text-anchor": "middle", fill: sel ? "var(--ink)" : "var(--ink-3)", "font-weight": sel ? 700 : 400 }, chart);
        t.textContent = String(m);
        mk("rect", { x: cx - slot / 2, y: Y1 - 8, width: slot, height: Y0 - Y1 + 30, fill: "transparent", style: "cursor:pointer" }, chart)
          .addEventListener("click", () => { n = m; slider.value = m; update(); });
      }
      // Parke-Taylor: one term for every n (MHV)
      const y1 = ylog(1);
      mk("line", { x1: X0, x2: X1, y1: y1 - 1.5, y2: y1 - 1.5, stroke: "var(--c4)", "stroke-width": 3 }, chart);
      mk("line", { x1: X0, x2: X0, y1: Y1, y2: Y0, stroke: "var(--ink-3)" }, chart);
      mk("text", { x: X0 + (X1 - X0) / 2, y: Y0 + 34, "font-size": 11, "text-anchor": "middle", fill: "var(--ink-3)" }, chart).textContent = "number of gluons n";
      const leg = [["var(--c1)", "all Feynman diagrams (full colour)"], ["var(--c2)", "colour-ordered diagrams, one ordering"], ["var(--c4)", "Parke–Taylor (MHV): one term"]];
      leg.forEach(([c, s], i) => {
        mk("rect", { x: X0 + 10, y: Y1 + 2 + 16 * i, width: 11, height: 11, fill: c }, chart);
        mk("text", { x: X0 + 26, y: Y1 + 12 + 16 * i, "font-size": 11.5, fill: "var(--ink-2)" }, chart).textContent = s;
      });
    }

    function drawBar() {
      bar.innerHTML = "";
      const tot = 2 ** n, zero = 2 * n + 2, mhv = binom(n, 2);
      // n = 4: the 6 two-minus configurations are MHV and anti-MHV at once
      const segs = n === 4
        ? [[zero, "var(--c6)", "zero"], [6, "var(--c5)", "MHV = anti-MHV"]]
        : [[zero, "var(--c6)", "zero"], [mhv, "var(--c2)", "MHV"], [mhv, "var(--c4)", "anti-MHV"], [tot - zero - 2 * mhv, "var(--c3)", n === 5 ? "" : "NᵏMHV, the rest"]];
      let x = 10;
      const W = 620;
      for (const [v, col, lab] of segs) {
        if (!v) continue;
        const w = (v / tot) * W;
        mk("rect", { x, y: 8, width: Math.max(w - 1, 0.5), height: 26, fill: col, opacity: 0.85 }, bar);
        if (w > 22) {
          mk("text", { x: x + w / 2, y: 26, "font-size": 12, "text-anchor": "middle", fill: "var(--paper)", "font-weight": 700 }, bar).textContent = big(v);
        }
        if (lab && w > 50) mk("text", { x: x + w / 2, y: 50, "font-size": 11, "text-anchor": "middle", fill: "var(--ink-2)" }, bar).textContent = lab;
        x += w;
      }
      mk("text", { x: 10, y: 68, "font-size": 11, fill: "var(--ink-3)" }, bar).textContent =
        `all 2^${n} = ${big(tot)} helicity configurations of an n = ${n} gluon tree amplitude (proportions to scale)`;
    }

    function update() {
      n = +slider.value;
      nv.textContent = n;
      drawChart();
      drawBar();
      const tot = 2 ** n, zero = 2 * n + 2, mhv = binom(n, 2), rest = tot - zero - 2 * mhv;
      const mhvLine = n === 4
        ? `the other \\(${binom(4, 2)}\\) have two minus and two plus: they are MHV and anti-MHV at once, each a one-line Parke–Taylor formula.`
        : `\\(\\binom{${n}}{2} = ${mhv}\\) are MHV (two minus, Parke–Taylor) and \\(${mhv}\\) anti-MHV (two plus)` +
          (rest ? `, leaving \\(${big(rest)}\\) (three or more of each sign) for the methods of Part III.` : `, and nothing is left over.`);
      out.innerHTML =
        `<p>\\(n=${n}\\): <b>${big(full(n))}</b> Feynman diagrams in full colour, against <b>${big(planar(n))}</b> colour-ordered diagrams for one cyclic ordering. ` +
        `The full amplitude sums \\((n-1)! = ${big(fact(n - 1))}\\) colour traces, each multiplying such a partial amplitude (Unit 6).</p>` +
        `<p>Helicities: of the \\(2^{${n}} = ${big(tot)}\\) configurations, \\(2n+2 = ${zero}\\) vanish at tree level (all equal, or one different); ${mhvLine}</p>`;
      window.renderMath(out);
    }
    slider.oninput = update;
    window.renderMath(el.querySelector(".tool-row"));
    update();
  };
})();
