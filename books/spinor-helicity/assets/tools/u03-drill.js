// Tool "u03-drill": simplification drill for the spinor identities of Unit 3.
// The reader types a simplified form in calc syntax; it is compared with the prompt at several random
// momentum-conserving points, and its little-group weights and mass dimension are reported too.
(function () {
  "use strict";
  const S = window.SH;

  // Each problem: title, TeX prompt, n, the prompt in calc syntax (lhs) and a model answer (ans, ansTex).
  const PROBLEMS = [
    { t: "Rationalise a bracket", n: 4, tex: "\\frac{1}{\\ang{1}{2}}", lhs: "1/<12>", ans: "[21]/s12", ansTex: "\\frac{\\sq{2}{1}}{s_{12}}", hint: "Multiply top and bottom by \\(\\sq{2}{1}\\)." },
    { t: "Order matters", n: 4, tex: "\\sq{1}{2}\\ang{2}{1}", lhs: "[12]<21>", ans: "s12", ansTex: "s_{12}", hint: "Rearrange to \\(\\ang{2}{1}\\sq{1}{2}\\), which has the pattern \\(\\ang{i}{j}\\sq{j}{i}\\)." },
    { t: "Four-point ratio", n: 4, tex: "\\frac{\\ang{1}{2}\\sq{2}{3}}{\\ang{1}{4}\\sq{4}{3}}", lhs: "<12>[23]/(<14>[43])", ans: "-1", ansTex: "-1", hint: "\\(\\sum_k\\ang{1}{k}\\sq{k}{3}=0\\) and only \\(k=2,4\\) survive." },
    { t: "A vanishing sandwich", n: 4, tex: "\\asb{2}{1+3}{4}", lhs: "<2|1+3|4]", ans: "0", ansTex: "0", hint: "Add the terms \\(k=2\\) and \\(k=4\\), which are zero anyway." },
    { t: "Mandelstam sum", n: 4, tex: "s_{12}+s_{13}+s_{23}", lhs: "s12+s13+s23", ans: "0", ansTex: "0", hint: "At four points \\(s_{23}=s_{14}\\)." },
    { t: "Sandwich at five points", n: 5, tex: "\\asb{1}{2+3}{4}", lhs: "<1|2+3|4]", ans: "-<15>[54]", ansTex: "-\\ang{1}{5}\\sq{5}{4}", hint: "\\(p_2+p_3=-(p_1+p_4+p_5)\\)." },
    { t: "Three-particle invariant", n: 5, tex: "s_{123}", lhs: "s123", ans: "<45>[54]", ansTex: "\\ang{4}{5}\\sq{5}{4}=s_{45}", hint: "\\((p_1+p_2+p_3)^2=(p_4+p_5)^2\\)." },
    { t: "Diagonal sandwich", n: 5, tex: "\\asb{1}{2+3}{1}", lhs: "<1|2+3|1]", ans: "s12+s13", ansTex: "s_{12}+s_{13}", hint: "Expand \\(\\asb{a}{K}{b}=\\sum_k\\ang{a}{k}\\sq{k}{b}\\)." },
    { t: "Row sum of invariants", n: 5, tex: "\\ang{1}{2}\\sq{2}{1}+\\ang{1}{3}\\sq{3}{1}+\\ang{1}{4}\\sq{4}{1}", lhs: "<12>[21]+<13>[31]+<14>[41]", ans: "-s15", ansTex: "-s_{15}", hint: "\\(\\sum_{j\\ne1}s_{1j}=2p_1\\cdot\\sum_j p_j=0\\)." },
    { t: "Strip a chain", n: 4, tex: "\\sq{1}{2}\\ang{2}{4}\\sq{4}{3}", lhs: "[12]<24>[43]", ans: "-s12 [13]", ansTex: "-s_{12}\\sq{1}{3}", hint: "Use momentum conservation on \\(\\ang{2}{4}\\sq{4}{3}\\)." },
    { t: "A chain at five points", n: 5, tex: "\\sq{4}{5}\\asb{5}{1+2}{3}", lhs: "[45]<5|1+2|3]", ans: "s45 [34]", ansTex: "s_{45}\\sq{3}{4}", hint: "\\(\\asb{5}{1+2}{3}=-\\ang{5}{4}\\sq{4}{3}\\)." },
    { t: "Schouten", n: 5, tex: "\\ang{1}{2}\\ang{3}{4}+\\ang{1}{4}\\ang{2}{3}", lhs: "<12><34>+<14><23>", ans: "<13><24>", ansTex: "\\ang{1}{3}\\ang{2}{4}", hint: "Schouten with \\(i,j,k,l=1,2,3,4\\); watch the order inside \\(\\ang{4}{2}\\)." },
    { t: "Partial fractions", n: 5, tex: "\\frac{\\ang{1}{3}}{\\ang{1}{2}\\ang{2}{3}}-\\frac{\\ang{1}{5}}{\\ang{1}{2}\\ang{2}{5}}", lhs: "<13>/(<12><23>) - <15>/(<12><25>)", ans: "<53>/(<52><23>)", ansTex: "\\frac{\\ang{5}{3}}{\\ang{5}{2}\\ang{2}{3}}", hint: "The eikonal identity (3.13) with \\(a,b,c,x = 1,2,3,5\\)." },
    { t: "A four-bracket trace", n: 4, tex: "\\ang{1}{2}\\sq{2}{3}\\ang{3}{4}\\sq{4}{1}", lhs: "<12>[23]<34>[41]", ans: "-s12 s14", ansTex: "-s_{12}s_{14}=-su", hint: "Trade \\(\\ang{1}{2}\\sq{2}{3}\\) for \\(-\\ang{1}{4}\\sq{4}{3}\\)." },
    { t: "MHV in square brackets", n: 4, tex: "\\frac{\\ang{1}{2}^4}{\\ang{1}{2}\\ang{2}{3}\\ang{3}{4}\\ang{4}{1}}", lhs: "<12>^4/(<12><23><34><41>)", ans: "[34]^4/([12][23][34][41])", ansTex: "\\frac{\\sq{3}{4}^4}{\\sq{1}{2}\\sq{2}{3}\\sq{3}{4}\\sq{4}{1}}", hint: "Example 3.9 does it step by step. Match little-group weights first." },
    { t: "Product of two sandwiches", n: 5, tex: "\\asb{1}{2+3}{4}\\,\\asb{4}{2+3}{1}", lhs: "<1|2+3|4]<4|2+3|1]", ans: "s15 s45", ansTex: "s_{15}\\,s_{45}", hint: "Simplify each sandwich first, as in problem 6." },
    { t: "Angle times square", n: 5, tex: "\\mathrm{PT}(1,2)\\,\\overline{\\mathrm{PT}}(1,2)", lhs: "PT(1,2) PTbar(1,2)", ans: "-s12^4/(s12 s23 s34 s45 s51)", ansTex: "-\\frac{s_{12}^4}{s_{12}s_{23}s_{34}s_{45}s_{51}}", hint: "\\(\\ang{i}{j}\\sq{i}{j}=-s_{ij}\\); count the minus signs." },
    { t: "Modulus of a bracket", n: 5, tex: "\\abs{\\ang{1}{3}}^2\\ \\text{(real momenta)}", lhs: "abs(<13>)^2", ans: "abs(s13)", ansTex: "\\abs{s_{13}}", kin: "real", hint: "For real momenta \\(\\sq{1}{3}=\\pm\\ang{1}{3}^*\\)." },
  ];
  window.U03_DRILL_PROBLEMS = PROBLEMS;

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u03-drill"] = function (el) {
    const ev = window.SH_CALC && window.SH_CALC.evaluate;
    if (!ev) throw new Error("needs calc.js");
    let cur = 0;
    el.innerHTML = `
      <div class="tool-row">
        <label>problem <select class="d-sel">${PROBLEMS.map((p, i) => `<option value="${i}">${i + 1}. ${p.t}</option>`).join("")}</select></label>
        <button class="btn d-prev" type="button">←</button><button class="btn d-next" type="button">→</button>
        <button class="btn d-rand" type="button">random</button>
      </div>
      <div class="d-prompt" style="margin:0.5rem 0 0.2rem;font-size:1.05rem"></div>
      <div class="d-n muted" style="font-family:var(--sans);font-size:0.8rem"></div>
      <div class="tool-row"><label style="min-width:5.2rem">your answer</label><input class="d-in" type="text" spellcheck="false" placeholder="e.g. -<15>[54]"></div>
      <div class="tool-row">
        <button class="btn d-go" type="button">Check</button>
        <button class="btn d-hint" type="button">Hint</button>
        <button class="btn d-ans" type="button">Show answer</button>
      </div>
      <div class="d-out tool-out no-math" style="font-family:var(--sans);font-size:0.9rem"></div>
      <div class="d-extra" style="font-size:0.95rem"></div>`;
    const $ = (q) => el.querySelector(q);
    const inp = $(".d-in");
    Object.assign(inp.style, { flex: "1", fontFamily: "var(--mono)", fontSize: "0.9rem", padding: "0.3rem 0.45rem",
      border: "1px solid var(--rule)", borderRadius: "5px", background: "var(--paper)", color: "var(--ink)", minWidth: "12rem" });

    const points = (n, mode) => {
      const pts = [];
      for (let s = 1; s <= 3; s++) pts.push(S.physicalKinematics(n, 31 * s + n));
      if (mode !== "real") for (let s = 1; s <= 3; s++) pts.push(S.complexKinematics(n, 57 * s + n));
      return pts;
    };
    const rescale = (kin, i, t) => kin.map((x, j) => (j === i ? S.fromSpinors(x.la.map((c) => S.mul(c, t)), x.lt.map((c) => S.div(c, t))) : x));
    const dilate = (kin, k) => kin.map((x) => S.fromSpinors(x.la.map((c) => S.scale(c, Math.sqrt(k))), x.lt.map((c) => S.scale(c, Math.sqrt(k)))));
    const expo = (r) => {
      const w = Math.log(S.abs(r)) / Math.log(2);
      return Math.abs(w - Math.round(w)) < 1e-6 ? String(Math.round(w)) : w.toFixed(2);
    };
    function weights(src, kin) {
      const v = ev(src, kin);
      if (S.abs(v) < 1e-12) return null;
      return { lg: kin.map((_, i) => expo(S.div(ev(src, rescale(kin, i, S.cx(2))), v))), dim: expo(S.div(ev(src, dilate(kin, 2)), v)) };
    }
    const fmtW = (w) => (w ? `weights (${w.lg.map((x) => (x > 0 && x[0] !== "-" && x !== "0" ? "+" : "") + x).join(", ")}), dimension ${w.dim}` : "zero, so no weights");

    function show() {
      const p = PROBLEMS[cur];
      $(".d-sel").value = String(cur);
      window.tex("\\text{Simplify: }\\;" + p.tex, $(".d-prompt"), true);
      $(".d-n").textContent = `n = ${p.n} particles, all momenta incoming, Σ p = 0. Syntax as in the calculator: <12> [12] <1|2+3|4] s12 s123 PT(1,2) abs() …`;
      inp.value = "";
      $(".d-out").innerHTML = "";
      $(".d-extra").innerHTML = "";
    }
    function check() {
      const p = PROBLEMS[cur];
      const src = inp.value.trim();
      const out = $(".d-out");
      if (!src) { out.innerHTML = `<span class="muted">Type an expression first.</span>`; return; }
      try {
        const pts = points(p.n, p.kin);
        let ok = 0, ratio = null;
        for (const kin of pts) {
          const a = ev(p.lhs, kin), b = ev(src, kin);
          if (S.close(a, b, 1e-7)) ok++;
          else if (ratio === null && S.abs(b) > 1e-12) ratio = S.div(a, b);
        }
        let h;
        if (ok === pts.length) h = `<div style="color:var(--phys);font-weight:600">✓ Correct: equal at all ${pts.length} random points (${p.kin === "real" ? "real momenta" : "3 real, 3 complex"}).</div>`;
        else {
          h = `<div style="color:var(--accent);font-weight:600">✗ Not equal (${ok} of ${pts.length} points agree).</div>`;
          if (ratio) h += `<div class="muted">prompt ÷ yours = ${S.fmt(ratio, 4)} at one point. A constant −1 or ±i signals a sign or ordering slip.</div>`;
        }
        if (/abs|conj|re\(|im\(/.test(p.lhs + src)) { out.innerHTML = h + `<div class="muted">(abs, conj, re and im are not holomorphic, so no little-group weights are shown.)</div>`; return; }
        const wT = weights(p.lhs, pts[pts.length - 1]), wY = weights(src, pts[pts.length - 1]);
        h += `<div class="muted" style="margin-top:0.3rem">prompt: ${fmtW(wT)}<br>yours: ${fmtW(wY)}</div>`;
        if (wT && wY && wT.lg.join() !== wY.lg.join()) h += `<div style="color:var(--accent)">The little-group weights differ, so these cannot be equal: fix the bracket content before the signs.</div>`;
        out.innerHTML = h;
      } catch (e) {
        out.innerHTML = `<span style="color:var(--accent)">${e.message}</span>`;
      }
    }
    $(".d-sel").onchange = () => { cur = +$(".d-sel").value; show(); };
    $(".d-prev").onclick = () => { cur = (cur + PROBLEMS.length - 1) % PROBLEMS.length; show(); };
    $(".d-next").onclick = () => { cur = (cur + 1) % PROBLEMS.length; show(); };
    $(".d-rand").onclick = () => { let k; do { k = Math.floor(Math.random() * PROBLEMS.length); } while (k === cur && PROBLEMS.length > 1); cur = k; show(); };
    $(".d-go").onclick = check;
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
    $(".d-hint").onclick = () => { $(".d-extra").innerHTML = "<b>Hint.</b> " + PROBLEMS[cur].hint; window.renderMath($(".d-extra")); };
    $(".d-ans").onclick = () => {
      const p = PROBLEMS[cur];
      $(".d-extra").innerHTML = `<b>Answer.</b> \\(${p.ansTex}\\) <span class="muted" style="font-family:var(--mono);font-size:0.82rem">(${p.ans.replace(/</g, "&lt;")})</span>`;
      window.renderMath($(".d-extra"));
      inp.value = p.ans;
    };
    show();
  };
})();
