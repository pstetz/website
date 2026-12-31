// Tool "u04-pol": polarization vectors eps_+-(p; r) for a massless momentum p in direction (theta, phi)
// and a choice of reference r. Shows the components, the defining properties, the gauge part c p
// relative to the reference opposite to p, and the real field Re(eps e^{-i w t}) turning in the plane
// transverse to p (counterclockwise seen from the tip of p for helicity +).
(function () {
  "use strict";
  const S = window.SH;
  const { cx, sub, mul, div, conj, scale, dot, vsub } = S;
  const D2R = Math.PI / 180;

  const dir = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
  const REFS = {
    opp: { label: "−p̂ (opposite to p)" },
    x: { label: "+x̂", n: [1, 0, 0] }, y: { label: "+ŷ", n: [0, 1, 0] },
    z: { label: "+ẑ", n: [0, 0, 1] }, mz: { label: "−ẑ", n: [0, 0, -1] },
  };
  // Everything the tool displays, for p = (1, n(theta, phi)) and r = (1, n_r). Angles in degrees.
  function make(thDeg, phDeg, refKey) {
    const th = thDeg * D2R, ph = phDeg * D2R, n = dir(th, ph);
    const p = S.particle([1, ...n]);
    const opp = S.particle([1, ...n.map((x) => -x)]);
    const r = refKey === "opp" ? opp : S.particle([1, ...REFS[refKey].n]);
    const rp = S.ang(r, p);
    if (S.abs(rp) < 1e-9) return { p, r, singular: true };
    const ep = S.polarization(1, p, r), em = S.polarization(-1, p, r);
    // gauge part relative to the opposite reference: eps_+(p; r) = eps_+(p; -p^) + c p
    const c = div(scale(S.ang(opp, r), Math.SQRT2), mul(S.ang(opp, p), S.ang(r, p)));
    const thHat = [Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), -Math.sin(th)];
    const phHat = [-Math.sin(ph), Math.cos(ph), 0];
    return { p, r, n, ep, em, c, thHat, phHat, epOpp: S.polarization(1, p, opp), singular: false };
  }
  window.U04_POL = { make, dir, REFS };

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u04-pol"] = function (el) {
    el.innerHTML = `
      <div class="tool-row">
        <label>θ <input class="p-th" type="range" min="0" max="180" step="1" value="50"> <span class="p-thv"></span></label>
        <label>φ <input class="p-ph" type="range" min="0" max="359" step="1" value="30"> <span class="p-phv"></span></label>
      </div>
      <div class="tool-row">
        <label>reference r <select class="p-ref">${Object.entries(REFS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}</select></label>
        <span style="margin-left:0.6rem">helicity</span>
        <button class="btn p-hp on" type="button">+</button><button class="btn p-hm" type="button">−</button>
        <button class="btn p-play" type="button" style="margin-left:0.6rem">pause</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.8rem;align-items:flex-start;margin-top:0.3rem">
        <svg class="p-3d" viewBox="0 0 300 270" width="300" height="270" role="img" aria-label="momentum, reference and the rotating field in 3D"></svg>
        <svg class="p-2d" viewBox="0 0 230 270" width="230" height="270" role="img" aria-label="the field seen from the tip of p"></svg>
      </div>
      <div class="p-out tool-out no-math" style="font-family:var(--mono);font-size:0.82rem;line-height:1.5"></div>`;
    const $ = (q) => el.querySelector(q);
    let hel = 1, playing = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), t0 = performance.now(), tPause = 0, st = null;
    if (!playing) $(".p-play").textContent = "play";
    const f3 = (z) => S.fmt(z, 3);
    const vstr = (v) => "(" + v.map(f3).join(", ") + ")";
    const re3 = (v, ph) => v.slice(1).map((z) => z.re * Math.cos(ph) + z.im * Math.sin(ph)); // Re(z e^{-i ph})
    const az = 35 * D2R, el3 = 22 * D2R;
    const proj = (v) => [-Math.sin(az) * v[0] + Math.cos(az) * v[1], -Math.sin(el3) * Math.cos(az) * v[0] - Math.sin(el3) * Math.sin(az) * v[1] + Math.cos(el3) * v[2]];

    function update() {
      const th = +$(".p-th").value, ph = +$(".p-ph").value;
      $(".p-thv").textContent = th + "°";
      $(".p-phv").textContent = ph + "°";
      st = make(th, ph, $(".p-ref").value);
      const o = $(".p-out");
      if (st.singular) {
        o.innerHTML = `<span style="color:var(--accent)">r is parallel to p, so ⟨r p⟩ = 0 and ε(p; r) is undefined. Pick another reference.</span>`;
        blank();
        return;
      }
      const e = hel > 0 ? st.ep : st.em, eo = hel > 0 ? st.em : st.ep;
      const c = hel > 0 ? st.c : conj(st.c);
      const mx = (v) => Math.max(...v.map((z) => S.abs(z)));
      const lines = [
        `p   = ${vstr(st.p.p)}      r = ${vstr(st.r.p)}`,
        `ε${hel > 0 ? "₊" : "₋"}(p;r) = ${vstr(e)}`,
        `ε·p = ${f3(dot(e, st.p.p))}   ε·r = ${f3(dot(e, st.r.p))}   ε·ε = ${f3(dot(e, e))}   ε₊·ε₋ = ${f3(dot(e, eo))}`,
        `max |(ε₊)* − ε₋| = ${mx(vsub(st.ep.map(conj), st.em)).toExponential(1)}`,
        `ε(p;r) − ε(p;−p̂) = c·p with c = ${f3(c)}${S.abs(c) < 1e-9 ? "  (no gauge part: ε is purely transverse)" : ""}`,
      ];
      o.innerHTML = lines.map((l) => `<div>${l.replace(/</g, "&lt;")}</div>`).join("");
    }

    function frame(now) {
      if (!el.isConnected) return;
      const t = playing ? (now - t0) / 1000 : tPause;
      if (st && !st.singular) render(t * 1.6);
      else blank();
      requestAnimationFrame(frame);
    }
    function blank() { $(".p-3d").innerHTML = ""; $(".p-2d").innerHTML = ""; }
    function render(wt) {
      const e = hel > 0 ? st.ep : st.em;
      const eT = hel > 0 ? st.epOpp : st.epOpp.map(conj); // transverse part (reference -p^)
      const c = hel > 0 ? st.c : conj(st.c);
      const n = st.n;
      // ---- 3D view
      const R = 95, X0 = 150, Y0 = 140;
      const P = (v) => { const q = proj(v); return [X0 + R * q[0], Y0 - R * q[1]]; };
      const line = (a, b, col, w, extra = "") => { const A = P(a), B = P(b); return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${col}" stroke-width="${w}" ${extra}/>`; };
      const head = (a, b, col) => {
        const A = P(a), B = P(b), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
        if (L < 4) return "";
        const ux = dx / L, uy = dy / L, hx = B[0] - 7 * ux, hy = B[1] - 7 * uy;
        return `<polygon points="${B[0]},${B[1]} ${hx - 3.5 * uy},${hy + 3.5 * ux} ${hx + 3.5 * uy},${hy - 3.5 * ux}" fill="${col}"/>`;
      };
      const O = [0, 0, 0];
      let s = `<ellipse cx="${X0}" cy="${Y0}" rx="${R}" ry="${R}" fill="none" class="svg-rule" stroke-width="1"/>`;
      for (const [v, lab] of [[[1.15, 0, 0], "x"], [[0, 1.15, 0], "y"], [[0, 0, 1.15], "z"]]) {
        s += line(O, v, "var(--ink-3)", 1) + head(O, v, "var(--ink-3)");
        const L = P(v.map((x) => x * 1.08));
        s += `<text x="${L[0]}" y="${L[1]}" font-size="11" class="svg-ink3" text-anchor="middle">${lab}</text>`;
      }
      // transverse circle around the tip region: radius 0.55 in the plane perpendicular to n, centred at 0.6 n
      const C0 = n.map((x) => 0.6 * x), rad = 0.55 * Math.SQRT2; // |Re eps_T| has amplitude 1/sqrt2
      let path = "";
      for (let k = 0; k <= 64; k++) {
        const a = (2 * Math.PI * k) / 64;
        const v = C0.map((x, i) => x + (rad / Math.SQRT2) * (Math.cos(a) * st.thHat[i] + Math.sin(a) * st.phHat[i]));
        const q = P(v); path += (k ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
      }
      s += `<path d="${path}" fill="none" class="svg-rule" stroke-width="1.2"/>`;
      // reference direction
      const rn = st.r.p.slice(1).map((z) => z.re);
      s += line(O, rn, "var(--ink-3)", 1.5, 'stroke-dasharray="4 3"') + head(O, rn, "var(--ink-3)");
      const RL = P(rn.map((x) => x * 1.1));
      s += `<text x="${RL[0]}" y="${RL[1]}" font-size="11" class="svg-ink3" text-anchor="middle">r</text>`;
      // momentum
      s += line(O, n, "var(--accent)", 2.5) + head(O, n, "var(--accent)");
      const PL = P(n.map((x) => x * 1.12));
      s += `<text x="${PL[0]}" y="${PL[1]}" font-size="12" fill="var(--accent)" text-anchor="middle">p</text>`;
      // field: transverse part (scaled by 0.55), drawn from C0, plus the gauge part along n
      const fT = re3(eT, wt), g = c.re * Math.cos(wt) + c.im * Math.sin(wt);
      const tip = C0.map((x, i) => x + 0.55 * fT[i]);
      s += line(C0, tip, "var(--phys)", 2.5) + head(C0, tip, "var(--phys)");
      if (Math.abs(g) > 1e-6 || S.abs(c) > 1e-9) {
        const gEnd = tip.map((x, i) => x + 0.55 * g * n[i]);
        s += line(tip, gEnd, "var(--c5)", 2, 'stroke-dasharray="3 3"');
      }
      $(".p-3d").innerHTML = s + `<text x="6" y="264" font-size="10" class="svg-ink3">green: transverse field · dashed violet: gauge part ∝ p</text>`;
      // ---- 2D view from the tip of p: theta-hat to the right, phi-hat up (theta-hat x phi-hat = p-hat points at you)
      const W = 230, cx2 = 115, cy2 = 120, R2 = 80;
      const u = fT.reduce((a, x, i) => a + x * st.thHat[i], 0), v = fT.reduce((a, x, i) => a + x * st.phHat[i], 0);
      let s2 = `<circle cx="${cx2}" cy="${cy2}" r="${R2 / Math.SQRT2}" fill="none" class="svg-rule" stroke-width="1.2"/>`;
      s2 += `<line x1="${cx2 - R2}" y1="${cy2}" x2="${cx2 + R2}" y2="${cy2}" class="svg-rule"/><line x1="${cx2}" y1="${cy2 - R2}" x2="${cx2}" y2="${cy2 + R2}" class="svg-rule"/>`;
      s2 += `<text x="${cx2 + R2 + 2}" y="${cy2 + 4}" font-size="11" class="svg-ink3">θ̂</text><text x="${cx2 - 4}" y="${cy2 - R2 - 4}" font-size="11" class="svg-ink3">φ̂</text>`;
      s2 += `<circle cx="${cx2}" cy="${cy2}" r="5" fill="none" stroke="var(--accent)" stroke-width="1.5"/><circle cx="${cx2}" cy="${cy2}" r="1.8" fill="var(--accent)"/>`;
      // trail
      let tr = "";
      for (let k = 0; k <= 20; k++) {
        const w2 = wt - 0.06 * k, f2 = re3(eT, w2);
        const uu = f2.reduce((a, x, i) => a + x * st.thHat[i], 0), vv = f2.reduce((a, x, i) => a + x * st.phHat[i], 0);
        tr += (k ? "L" : "M") + (cx2 + R2 * uu).toFixed(1) + " " + (cy2 - R2 * vv).toFixed(1);
      }
      s2 += `<path d="${tr}" fill="none" stroke="var(--phys)" stroke-width="5" stroke-opacity="0.3" stroke-linecap="round"/>`;
      const X2 = cx2 + R2 * u, Y2 = cy2 - R2 * v;
      s2 += `<line x1="${cx2}" y1="${cy2}" x2="${X2}" y2="${Y2}" stroke="var(--phys)" stroke-width="2.5"/><circle cx="${X2}" cy="${Y2}" r="4" fill="var(--phys)"/>`;
      s2 += `<text x="${W / 2}" y="228" font-size="11" class="svg-ink2" text-anchor="middle">seen from the tip of p (p points at you)</text>`;
      s2 += `<text x="${W / 2}" y="246" font-size="12" text-anchor="middle" fill="var(--phys)">${hel > 0 ? "counterclockwise: helicity +1" : "clockwise: helicity −1"}</text>`;
      $(".p-2d").innerHTML = s2;
    }
    $(".p-th").oninput = update;
    $(".p-ph").oninput = update;
    $(".p-ref").onchange = update;
    const setHel = (h) => { hel = h; $(".p-hp").classList.toggle("on", h > 0); $(".p-hm").classList.toggle("on", h < 0); update(); };
    $(".p-hp").onclick = () => setHel(1);
    $(".p-hm").onclick = () => setHel(-1);
    $(".p-play").onclick = () => {
      if (playing) { tPause = (performance.now() - t0) / 1000; playing = false; $(".p-play").textContent = "play"; }
      else { t0 = performance.now() - tPause * 1000; playing = true; $(".p-play").textContent = "pause"; }
    };
    update();
    if (st && !st.singular) render(0);
    requestAnimationFrame(frame);
  };
})();
