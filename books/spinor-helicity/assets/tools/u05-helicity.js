// Unit 5 tool "u05-helicity": all 16 helicity amplitudes of a massless QED 2 -> 2 process in the CM
// frame, from the bracket formulas of Unit 5 evaluated with spinor.js, plus |M|^2 against cos(theta)
// with the textbook spin average overlaid. Labels are all-incoming (book convention).
(function () {
  "use strict";
  const S = window.SH;
  const { cx, mul, div, ang, sq, cpow, ZERO, abs } = S;

  // CM kinematics: p1 along +z, p2 along -z (incoming, E = 1); outgoing k3 at angle theta in the x-z
  // plane, k4 = -k3 spatially. All-incoming momenta p3 = -k3, p4 = -k4.
  function kinematics(theta) {
    const c = Math.cos(theta), s = Math.sin(theta);
    const v = (a) => a.map((x) => cx(x));
    return [v([1, 0, 0, 1]), v([1, 0, 0, -1]), v([-1, -s, 0, -c]), v([-1, s, 0, c])].map((p) => S.particle(p));
  }
  const key = (h) => h.map((x) => (x > 0 ? "+" : "-")).join("");

  // e(1) ebar(2) mubar(3) mu(4): M = (e^2/s)[2|gamma^mu|1>[3|gamma_mu|4>, four nonzero entries.
  function eemumu(k, h) {
    const [a, b, c, d] = k, s = S.dot(S.vadd(a.p, b.p), S.vadd(a.p, b.p));
    switch (key(h)) {
      case "-++-": return div(mul(2, mul(ang(a, d), sq(c, b))), s);
      case "-+-+": return div(mul(2, mul(ang(a, c), sq(d, b))), s);
      case "+-+-": return div(mul(2, mul(ang(b, d), sq(c, a))), s);
      case "+--+": return div(mul(2, mul(ang(b, c), sq(d, a))), s);
      default: return ZERO;
    }
  }
  // f(1) fbar(2) + photons 3..n (Unit 5, eq. for n photons), e = 1.
  function photons(k, h) {
    const n = k.length, c = Math.pow(-Math.SQRT2, n - 2), sgn = n % 2 ? -1 : 1;
    if (h[0] === h[1]) return ZERO;
    const minus = [], plus = [];
    for (let i = 2; i < n; i++) (h[i] < 0 ? minus : plus).push(i);
    const X = (br) => {
      let den = S.ONE;
      for (let i = 2; i < n; i++) den = mul(den, mul(br(k[0], k[i]), br(k[i], k[1])));
      return div(cpow(br(k[0], k[1]), n - 4), den);
    };
    if (minus.length === 1) {
      const j = k[minus[0]];
      if (h[0] < 0) return mul(-c, mul(mul(cpow(ang(k[0], j), 3), ang(k[1], j)), X(ang)));
      return mul(c, mul(mul(cpow(ang(k[1], j), 3), ang(k[0], j)), X(ang)));
    }
    if (plus.length === 1) {
      const j = k[plus[0]];
      if (h[0] < 0) return mul(sgn * c, mul(mul(cpow(sq(k[1], j), 3), sq(k[0], j)), X(sq)));
      return mul(-sgn * c, mul(mul(cpow(sq(k[0], j), 3), sq(k[1], j)), X(sq)));
    }
    return ZERO;
  }

  const L = (h) => (h < 0 ? "L" : "R"), P = (h) => (h < 0 ? "−" : "+");
  const PROC = {
    ee: {
      label: "e⁻e⁺ → μ⁻μ⁺",
      amp: (k, h) => eemumu(k, h),
      phys: (h) => `e⁻<sub>${L(h[0])}</sub> e⁺<sub>${L(h[1])}</sub> → μ⁻<sub>${L(-h[2])}</sub> μ⁺<sub>${L(-h[3])}</sub>`,
      avg: (c) => 1 + c * c, avgText: "(1/4)Σ|ℳ|² = e⁴(1 + cos²θ)", ymax: 4.4,
      note: "θ is the angle between the e⁻ and the μ⁻. Only same-line chiralities couple: e⁻<sub>L</sub>e⁺<sub>R</sub> and e⁻<sub>R</sub>e⁺<sub>L</sub>, giving (1 ± cos θ)².",
    },
    gg: {
      label: "f f̄ → γγ",
      amp: (k, h) => photons(k, h),
      phys: (h) => `f<sub>${L(h[0])}</sub> f̄<sub>${L(h[1])}</sub> → γ<sub>${P(-h[2])}</sub> γ<sub>${P(-h[3])}</sub>`,
      avg: (c) => (4 * (1 + c * c)) / (1 - c * c), avgText: "(1/4)Σ|ℳ|² = 2e⁴(u/t + t/u) = 4e⁴(1 + cos²θ)/sin²θ", ymax: 24,
      note: "θ is the angle between f and the first photon. The photons have opposite physical helicities; t- and u-channel poles appear at θ → 0, π.",
    },
    co: {
      label: "Compton e⁻γ → e⁻γ",
      // book labels 1 = e⁻ in, 2 = γ in, 3 = e⁻ out (incoming antifermion), 4 = γ out
      amp: (k, h) => photons([k[0], k[2], k[1], k[3]], [h[0], h[2], h[1], h[3]]),
      phys: (h) => `e⁻<sub>${L(h[0])}</sub> γ<sub>${P(h[1])}</sub> → e⁻<sub>${L(-h[2])}</sub> γ<sub>${P(-h[3])}</sub>`,
      avg: (c) => 1 + c + 4 / (1 + c), avgText: "(1/4)Σ|ℳ|² = −2e⁴(u/s + s/u) = e⁴[(1 + cos θ) + 4/(1 + cos θ)]", ymax: 24,
      note: "θ is the electron scattering angle. The u-channel pole 1/(1 + cos θ) at backward scattering appears only when the photon keeps the electron's helicity.",
    },
  };
  const HEL = [];
  for (let m = 0; m < 16; m++) HEL.push([0, 1, 2, 3].map((i) => ((m >> (3 - i)) & 1 ? 1 : -1)));
  const COLORS = ["var(--c1)", "var(--c2)", "var(--c4)", "var(--c5)"];

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u05-helicity"] = function (el) {
    let proc = el.dataset.process || "ee", deg = +(el.dataset.theta || 60);
    el.innerHTML = `
      <div class="tool-row"><label>process <select class="h-proc">${Object.entries(PROC).map(([k, v]) => `<option value="${k}"${k === proc ? " selected" : ""}>${v.label}</option>`).join("")}</select></label>
        <label>θ <input class="h-th" type="range" min="2" max="178" step="1" value="${deg}"> <span class="h-deg"></span></label>
        <label><input class="h-all" type="checkbox"> show the zero rows</label></div>
      <p class="h-note muted" style="font-size:0.92rem;margin:0.3rem 0"></p>
      <div class="split"><div class="h-tab" style="overflow-x:auto"></div><div><div class="h-plot"></div><p class="muted" style="font-size:0.8rem;margin:0 0 0.4rem;font-family:var(--sans)">solid: one curve per distinct nonzero |ℳ|² (colours match the table); dashed: textbook (1/4)Σ|ℳ|²; dots: (1/4)Σ of the 16 bracket values; dotted line: current θ.</p><div class="h-sum tool-out" style="font-size:0.92rem"></div></div></div>`;
    let showAll = false;
    const $ = (q) => el.querySelector(q);

    const SIGTH = [0.4, 1.1, 1.9, 2.6];
    const signature = (h) => SIGTH.map((th) => (abs(PROC[proc].amp(kinematics(th), h)) ** 2).toFixed(6)).join(",");
    function values(theta) {
      const k = kinematics(theta);
      return HEL.map((h) => ({ h, M: PROC[proc].amp(k, h) }));
    }
    function table(rows) {
      let t = `<table style="font-size:0.84rem;margin:0.2rem 0;font-family:var(--sans)"><tr><th>h₁h₂h₃h₄ (incoming)</th><th>physical</th><th>|ℳ|²/e⁴</th></tr>`;
      let hidden = 0;
      for (const r of rows) {
        const v = abs(r.M) ** 2, nz = v > 1e-10, ci = r.ci;
        if (!nz && !showAll) { hidden++; continue; }
        t += `<tr style="${nz ? "" : "color:var(--ink-3)"}"><td style="font-family:var(--mono)">${key(r.h).replace(/-/g, "−")}</td><td style="white-space:nowrap">${PROC[proc].phys(r.h)}</td>` +
          `<td style="text-align:right;${nz ? `font-weight:650;color:${COLORS[ci % 4]}` : ""}">${nz ? v.toFixed(4) : "0"}</td></tr>`;
      }
      if (hidden) t += `<tr><td colspan="3" style="color:var(--ink-3)">… and ${hidden} rows with ℳ = 0 (tick the box to show them)</td></tr>`;
      return t + "</table>";
    }
    function plot(theta) {
      const W = 330, H = 230, x0 = 40, y0 = 200, xw = 275, yh = 185, ymax = PROC[proc].ymax;
      const X = (c) => x0 + ((c + 1) / 2) * xw, Y = (v) => y0 - (Math.min(v, ymax) / ymax) * yh;
      // distinct nonzero curves, evaluated from the bracket formulas on a grid of angles
      const grid = [];
      for (let i = 1; i < 120; i++) grid.push(Math.acos(1 - (2 * i) / 120));
      const sample = values(theta).filter((r) => abs(r.M) > 1e-10).map((r) => r.h);
      const curves = [];
      for (const h of sample) {
        const sig = signature(h);
        if (curves.some((cv) => cv.sig === sig)) continue;
        curves.push({ h, sig, pts: grid.map((th) => [Math.cos(th), abs(PROC[proc].amp(kinematics(th), h)) ** 2]) });
      }
      let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img" aria-label="|M|^2 against cos theta">`;
      svg += `<line x1="${x0}" y1="${y0}" x2="${x0 + xw}" y2="${y0}" class="svg-line"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - yh}" class="svg-line"/>`;
      for (const c of [-1, -0.5, 0, 0.5, 1]) svg += `<text x="${X(c)}" y="${y0 + 14}" font-size="10" text-anchor="middle" class="svg-ink3">${c}</text>`;
      for (let v = 0; v <= ymax; v += ymax > 10 ? 4 : 1) svg += `<text x="${x0 - 5}" y="${Y(v) + 3}" font-size="10" text-anchor="end" class="svg-ink3">${v}</text>`;
      svg += `<text x="${x0 + xw}" y="${y0 + 26}" font-size="10" text-anchor="end" class="svg-ink2">cos θ</text>`;
      curves.forEach((cv, i) => {
        const d = cv.pts.map((p, j) => (j ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join(" ");
        svg += `<path d="${d}" fill="none" stroke="${COLORS[i % 4]}" stroke-width="2"/>`;
      });
      const avg = grid.map((th) => [Math.cos(th), PROC[proc].avg(Math.cos(th))]);
      svg += `<path d="${avg.map((p, j) => (j ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      // numerical spin average from the 16 bracket values, as dots
      for (let i = 4; i < grid.length; i += 8) {
        const th = grid[i], k = kinematics(th), a = HEL.reduce((s, h) => s + abs(PROC[proc].amp(k, h)) ** 2, 0) / 4;
        if (a <= ymax) svg += `<circle cx="${X(Math.cos(th)).toFixed(1)}" cy="${Y(a).toFixed(1)}" r="2.6" class="svg-ink"/>`;
      }
      svg += `<line x1="${X(Math.cos(theta))}" y1="${y0}" x2="${X(Math.cos(theta))}" y2="${y0 - yh}" stroke="var(--accent)" stroke-dasharray="2 3"/>`;
      svg += `</svg>`;
      return { svg, curves };
    }
    function update() {
      const theta = (deg * Math.PI) / 180;
      $(".h-deg").textContent = deg + "°  (cos θ = " + Math.cos(theta).toFixed(3) + ")";
      $(".h-note").innerHTML = PROC[proc].note;
      const { svg, curves } = plot(theta);
      const rows = values(theta).map((r) => {
        if (abs(r.M) < 1e-10) return { ...r, ci: 0 };
        const sig = signature(r.h);
        return { ...r, ci: Math.max(0, curves.findIndex((cv) => cv.sig === sig)) };
      });
      $(".h-tab").innerHTML = table(rows);
      $(".h-plot").innerHTML = svg;
      const avg = rows.reduce((s, r) => s + abs(r.M) ** 2, 0) / 4, nz = rows.filter((r) => abs(r.M) > 1e-10).length;
      $(".h-sum").innerHTML = `${nz} of 16 amplitudes are nonzero. (1/4)Σ over the table = <b>${avg.toFixed(6)}</b> e⁴; textbook ${PROC[proc].avgText} = <b>${PROC[proc].avg(Math.cos(theta)).toFixed(6)}</b> e⁴.`;
    }
    $(".h-proc").addEventListener("change", (e) => { proc = e.target.value; update(); });
    $(".h-th").addEventListener("input", (e) => { deg = +e.target.value; update(); });
    $(".h-all").addEventListener("change", (e) => { showAll = e.target.checked; update(); });
    update();
  };
})();
