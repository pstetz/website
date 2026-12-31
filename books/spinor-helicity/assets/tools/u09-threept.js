// Unit 9: three-point gluon amplitudes on complex kinematics. For all eight helicity
// configurations, compare the Berends-Giele (Feynman-rule) value with the little-group formula
// (c = i on [ij] = 0 kinematics, c = -i on <ij> = 0 kinematics), and show the little-group
// scaling A -> t^(-2h) A of one chosen leg.
(function () {
  "use strict";
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u09-threept"] = function (el) {
    const S = window.SH;
    const { cx, mul, div, cpow } = S;
    let seed = 5;
    el.innerHTML = `
      <div class="tool-row">
        <label>kinematics <select class="k-kind">
          <option value="sq">all [ij] = 0 (λ̃ parallel)</option>
          <option value="ang">all ⟨ij⟩ = 0 (λ parallel)</option></select></label>
        <button class="btn k-new" type="button">new point</button>
      </div>
      <div class="tool-row">
        <label>rescale leg <select class="k-leg"><option value="0">1</option><option value="1">2</option><option value="2">3</option></select></label>
        <label>log₁₀|t| <input type="range" class="k-mod" min="-0.5" max="0.5" step="0.01" value="0.3"></label>
        <label>arg t <input type="range" class="k-ph" min="-3.14" max="3.14" step="0.01" value="0.6"></label>
        <span class="k-t"></span>
      </div>
      <div class="k-br" style="font-family:var(--mono);font-size:0.82rem;color:var(--ink-2);margin:0.5rem 0"></div>
      <div style="overflow-x:auto"><table class="k-tab" style="font-size:0.84rem;margin:0.4rem 0"></table></div>
      <p class="k-msg" style="font-family:var(--sans);font-size:0.85rem;margin:0.4rem 0 0"></p>`;
    const $ = (s) => el.querySelector(s);

    const swap = (k) => k.map((x) => S.fromSpinors(x.lt, x.la));
    const lg = (k, i, t) => k.map((x, j) => (j === i ? S.fromSpinors(x.la.map((c) => mul(c, t)), x.lt.map((c) => div(c, t))) : x));
    const refsFor = (sd) => {
      const rand = S.rng(sd);
      const rc = () => cx(2 * rand() - 1, 2 * rand() - 1);
      return [0, 1, 2].map(() => S.fromSpinors([rc(), rc()], [rc(), rc()]));
    };
    // general three-point forms; c = i (angles) or -i (squares) for Yang-Mills
    function formula(k, h, kind) {
      const nMinus = h.filter((x) => x < 0).length;
      if (kind === "sq") {
        if (nMinus !== 2) return S.ZERO;
        const a = (i, j) => S.ang(k[i], k[j]);
        return mul(S.I, S.prod([cpow(a(0, 1), h[2] - h[0] - h[1]), cpow(a(1, 2), h[0] - h[1] - h[2]), cpow(a(2, 0), h[1] - h[2] - h[0])]));
      }
      if (nMinus !== 1) return S.ZERO;
      const b = (i, j) => S.sq(k[i], k[j]);
      return mul(cx(0, -1), S.prod([cpow(b(0, 1), h[0] + h[1] - h[2]), cpow(b(1, 2), h[1] + h[2] - h[0]), cpow(b(2, 0), h[2] + h[0] - h[1])]));
    }
    const hels = [];
    for (let m = 0; m < 8; m++) hels.push([0, 1, 2].map((i) => ((m >> i) & 1 ? 1 : -1)));
    const sign = (h) => (h > 0 ? "+" : "−");
    const f = (z) => S.fmt(z, 4);

    function draw() {
      const kind = $(".k-kind").value, leg = +$(".k-leg").value;
      const t = S.scale(S.expi(+$(".k-ph").value), Math.pow(10, +$(".k-mod").value));
      $(".k-t").textContent = "t = " + f(t);
      let k = S.complexKinematics(3, seed);
      if (kind === "ang") k = swap(k);
      const kt = lg(k, leg, t);
      const refs = refsFor(seed + 101);
      const pairs = [[0, 1], [1, 2], [2, 0]];
      $(".k-br").innerHTML = pairs.map(([i, j]) => `⟨${i + 1}${j + 1}⟩ = ${f(S.ang(k[i], k[j]))}`).join(" &nbsp; ") + "<br>" +
        pairs.map(([i, j]) => `[${i + 1}${j + 1}] = ${f(S.sq(k[i], k[j]))}`).join(" &nbsp; ");
      let worst = 0, worstScale = 0, nonzero = 0;
      const rows = hels.map((h) => {
        const bg = S.gluonAmplitude(k, h, refs), fo = formula(k, h, kind);
        const bgt = S.gluonAmplitude(kt, h, refs), pred = mul(cpow(t, -2 * h[leg]), bg);
        const scaleTo = Math.max(1, S.abs(bg), S.abs(fo));
        worst = Math.max(worst, S.abs(S.sub(bg, fo)) / scaleTo);
        worstScale = Math.max(worstScale, S.abs(S.sub(bgt, pred)) / Math.max(1, S.abs(bgt), S.abs(pred)));
        const live = S.abs(bg) > 1e-9;
        if (live) nonzero++;
        const st = live ? ' style="background:var(--phys-soft)"' : "";
        return `<tr${st}><td>A(1<sup>${sign(h[0])}</sup>2<sup>${sign(h[1])}</sup>3<sup>${sign(h[2])}</sup>)</td>` +
          `<td>${f(bg)}</td><td>${f(fo)}</td><td>${f(bgt)}</td><td>${f(pred)}</td></tr>`;
      }).join("");
      $(".k-tab").innerHTML = `<tr><th>helicities</th><th>Feynman rules (BG)</th><th>formula</th>` +
        `<th>BG, leg ${leg + 1} rescaled</th><th>t<sup>−2h${leg + 1}</sup> × BG</th></tr>` + rows;
      const ok = worst < 1e-8 && worstScale < 1e-8;
      $(".k-msg").innerHTML = `${nonzero} of 8 configurations are nonzero (shaded): the three with ` +
        (kind === "sq" ? "two minus helicities, given by i⟨ab⟩³/(⟨bc⟩⟨ca⟩)" : "two plus helicities, given by −i[ab]³/([bc][ca])") +
        `. Largest relative difference BG vs formula: ${worst.toExponential(1)}; BG after rescaling vs t<sup>−2h</sup>×BG: ${worstScale.toExponential(1)}` +
        (ok ? " ✓" : " ✗");
    }
    $(".k-new").addEventListener("click", () => { seed = 1 + Math.floor(Math.random() * 1e6); draw(); });
    ["k-kind", "k-leg", "k-mod", "k-ph"].forEach((c) => $("." + c).addEventListener("input", draw));
    draw();
  };
})();
