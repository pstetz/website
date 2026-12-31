// Unit 11: the BCFW z-plane. For a colour-ordered gluon amplitude and a shift
// [i^| = [i| + z[j|, |j^> = |j> - z|i>, draw A(z) over the complex z-plane (hue = phase,
// bands = modulus), mark the poles z_I = -P_I^2/<i|P_I|j], and compare the contour residue of
// A(z)/z at each pole with the factorized product A_L (i/P_I^2) A_R.
// The core (U11Z.makeCore) is shared with scripts/verify/unit-11.mjs.
(function (root, factory) {
  const U = factory();
  if (typeof module === "object" && module.exports) module.exports = U;
  else root.U11Z = U;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function makeCore(S) {
    const { cx, add, sub, mul, div, neg, abs, scale, expi, dot, vsum, vneg } = S;
    // generic null reference momenta: never collinear with the (shifted) legs
    function refs(n, seed) {
      const rand = S.rng(seed);
      const rc = () => cx(2 * rand() - 1, 2 * rand() - 1);
      return Array.from({ length: n }, () => S.fromSpinors([rc(), rc()], [rc(), rc()]));
    }
    function shift(parts, i, j, z) {
      return parts.map((p, k) => {
        if (k === i) return S.fromSpinors(p.la, [add(p.lt[0], mul(z, parts[j].lt[0])), add(p.lt[1], mul(z, parts[j].lt[1]))]);
        if (k === j) return S.fromSpinors([sub(p.la[0], mul(z, parts[i].la[0])), sub(p.la[1], mul(z, parts[i].la[1]))], p.lt);
        return p;
      });
    }
    // cyclic arcs containing i but not j, both sides with at least two legs
    function channels(n, i, j) {
      const out = [];
      for (let a = 0; a < n; a++) for (let len = 2; len <= n - 2; len++) {
        const arc = Array.from({ length: len }, (_, k) => (a + k) % n);
        if (arc.includes(i) && !arc.includes(j)) out.push(arc);
      }
      return out;
    }
    // contour residue of f(z)/z at z0 (trapezoid rule on a circle of radius r)
    function residue(f, z0, r, N) {
      let s = S.ZERO;
      for (let k = 0; k < N; k++) {
        const w = scale(expi((2 * Math.PI * k) / N), r);
        const z = add(z0, w);
        s = add(s, mul(div(f(z), z), w));
      }
      return scale(s, 1 / N);
    }
    function analyse(parts, hel, i, j, opts = {}) {
      const n = parts.length;
      const R = refs(n, 777), R3 = refs(n, 778);
      const A = (ps, hs) => S.gluonAmplitude(ps, hs, ps.length === n ? R : R3.slice(0, ps.length));
      const f = (z) => A(shift(parts, i, j, z), hel);
      const A0 = f(S.ZERO);
      const poles = channels(n, i, j).map((arc) => {
        const P = vsum(arc.map((k) => parts[k].p)), P2 = dot(P, P);
        const z = div(neg(P2), S.angKsq(parts[i], P, parts[j]));
        const sh = shift(parts, i, j, z);
        const Ph = vsum(arc.map((k) => sh[k].p));
        const rest = [];
        for (let k = (arc[arc.length - 1] + 1) % n; !arc.includes(k); k = (k + 1) % n) rest.push(k);
        const mP = S.particle(vneg(Ph)), pP = S.particle(Ph);
        let term = S.ZERO;
        for (const h of [1, -1]) {
          const AL = A([...arc.map((k) => sh[k]), mP], [...arc.map((k) => hel[k]), h]);
          const AR = A([...rest.map((k) => sh[k]), pP], [...rest.map((k) => hel[k]), -h]);
          term = add(term, mul(mul(AL, AR), div(S.I, P2)));
        }
        return { arc, z, P2, term };
      });
      for (const p of poles) {
        const d = Math.min(abs(p.z), ...poles.filter((q) => q !== p).map((q) => abs(sub(q.z, p.z))));
        p.res = residue(f, p.z, 0.2 * d, opts.N || 64);
      }
      const sumRes = poles.reduce((s, p) => add(s, p.res), S.ZERO);
      const sumTerms = poles.reduce((s, p) => add(s, p.term), S.ZERO);
      const boundary = add(A0, sumRes);
      // large-z exponent: d log|A| / d log|z| between |z| = 1e3 and 1e4
      const dir = expi(0.7);
      const slope = Math.log10(abs(f(scale(dir, 1e4))) / abs(f(scale(dir, 1e3))));
      return { A0, poles, sumRes, sumTerms, boundary, slope, f };
    }
    return { refs, shift, channels, residue, analyse };
  }

  if (typeof window === "undefined") return { makeCore };

  // ---------------- browser tool ----------------
  const S = window.SH;
  const core = makeCore(S);
  const nice = (x) => {
    const r = Math.abs(x) < 5e-13 ? 0 : x;
    const a = Math.abs(r);
    return a !== 0 && (a < 1e-3 || a >= 1e5) ? r.toExponential(3) : r.toFixed(4);
  };
  const fc = (c) => {
    const tiny = 1e-12 * Math.max(1, Math.abs(c.re), Math.abs(c.im));
    const re = Math.abs(c.re) < tiny ? 0 : c.re, im = Math.abs(c.im) < tiny ? 0 : c.im;
    if (im === 0) return nice(re);
    if (re === 0) return nice(im) + "i";
    return nice(re) + (im < 0 ? " − " : " + ") + nice(Math.abs(im)) + "i";
  };
  const hsl = (h, s, l) => {
    const k = (m) => (m + h * 12) % 12, a = s * Math.min(l, 1 - l);
    const f = (m) => l - a * Math.max(-1, Math.min(k(m) - 3, 9 - k(m), 1));
    return [f(0) * 255, f(8) * 255, f(4) * 255];
  };
  const presets = [
    ["---+++", 3, 4, "NMHV, two poles and a dead channel (§11.7)"],
    ["--+++", 2, 3, "MHV, the induction shift (§11.6)"],
    ["--+++", 1, 2, "MHV, a (−,−) shift (Example 11.4)"],
    ["-+-++", 1, 3, "MHV, non-adjacent: two poles"],
    ["+-+-+-", 6, 1, "alternating: three poles"],
    ["--+++", 3, 2, "a bad (+,−) shift"],
    ["--++", 2, 3, "four points (Example 11.3)"],
    ["-+-+-++", 1, 2, "seven points"],
  ];

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u11-zplane"] = function (el) {
    const st = { hel: "---+++", i: 3, j: 4, seed: 1, kin: "complex", zoom: 1 };
    const PIX = 112, W = 400;
    el.innerHTML = `
      <div class="tool-row"><label>example <select data-k="preset">${presets.map((p, k) => `<option value="${k}">${p[0]}, shift [${p[1]},${p[2]}⟩ · ${p[3]}</option>`).join("")}</select></label></div>
      <div class="tool-row">
        <label>helicities <input type="text" data-k="hel" size="9" spellcheck="false" style="font-family:var(--mono);padding:0.2rem 0.3rem;border:1px solid var(--rule);border-radius:5px;background:var(--paper);color:var(--ink)"></label>
        <label>shift [<i>î</i>| = [<i>i</i>| + <i>z</i>[<i>j</i>|, |<i>ĵ</i>⟩ = |<i>j</i>⟩ − <i>z</i>|<i>i</i>⟩ with <i>i</i> = <select data-k="i"></select> <i>j</i> = <select data-k="j"></select></label>
      </div>
      <div class="tool-row">
        <label>momenta <select data-k="kin"><option value="complex">complex</option><option value="real">real (physical)</option></select></label>
        <button class="btn" data-a="seed">new phase-space point</button>
        <button class="btn" data-a="in">zoom in</button><button class="btn" data-a="out">zoom out</button>
      </div>
      <div style="text-align:center"><canvas width="${W}" height="${W}" style="max-width:100%;height:auto;border:1px solid var(--rule);border-radius:6px"></canvas></div>
      <div class="zp-out tool-out" style="font-family:var(--sans);font-size:0.88rem"></div>`;
    const cv = el.querySelector("canvas"), ctx = cv.getContext("2d"), out = el.querySelector(".zp-out");
    const q = (k) => el.querySelector(`[data-k="${k}"]`);
    const off = document.createElement("canvas");
    off.width = PIX; off.height = PIX;
    const octx = off.getContext("2d");
    let job = 0, res = null, L = 1;

    function fillSelects() {
      const n = st.hel.length;
      for (const k of ["i", "j"]) {
        const s = q(k);
        s.innerHTML = Array.from({ length: n }, (_, m) => `<option value="${m + 1}">${m + 1}${st.hel[m] === "+" ? "⁺" : "⁻"}</option>`).join("");
        s.value = String(st[k]);
      }
      q("hel").value = st.hel;
      q("kin").value = st.kin;
    }
    const toPix = (z) => [((z.re / L + 1) / 2) * W, ((1 - z.im / L) / 2) * W];

    function overlay() {
      if (!res) return;
      ctx.clearRect(0, 0, W, W);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, 0, 0, W, W);
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, W / 2); ctx.lineTo(W, W / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, W); ctx.stroke();
      const label = (txt, x, y, align) => {
        ctx.font = "600 12px " + (window.cssVar ? window.cssVar("--sans") || "sans-serif" : "sans-serif");
        ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
        ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText(txt, x, y);
        ctx.fillStyle = "#fff"; ctx.fillText(txt, x, y);
      };
      label("Re z", W - 6, W / 2 - 10, "right");
      label("Im z", W / 2 + 6, 10, "left");
      label(`|z| ≤ ${nice(L)}`, 6, W - 10, "left");
      // origin
      const [ox, oy] = toPix(S.ZERO);
      ctx.lineWidth = 2.5; ctx.strokeStyle = "#000";
      ctx.beginPath(); ctx.moveTo(ox - 6, oy - 6); ctx.lineTo(ox + 6, oy + 6); ctx.moveTo(ox + 6, oy - 6); ctx.lineTo(ox - 6, oy + 6); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.strokeStyle = "#fff"; ctx.stroke();
      label("z = 0", ox + 9, oy + 10);
      for (const p of res.poles) {
        const [x, y] = toPix(p.z);
        if (x < -20 || x > W + 20 || y < -20 || y > W + 20) continue;
        const live = S.abs(p.term) > 1e-9 * Math.max(1e-300, S.abs(res.A0)) && S.abs(p.term) > 1e-14;
        ctx.setLineDash(live ? [] : [3, 3]);
        ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.85)";
        ctx.beginPath(); ctx.arc(x, y, 8, 0, 2 * Math.PI); ctx.stroke();
        ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
        ctx.setLineDash([]);
        const name = "{" + p.arc.map((k) => k + 1).join(",") + "}" + (live ? "" : " (no pole)");
        label(name, x + (x > W - 90 ? -12 : 12), y - 12, x > W - 90 ? "right" : "left");
      }
    }

    function render() {
      const my = ++job;
      const hel = [...st.hel].map((c) => (c === "+" ? 1 : -1));
      const n = hel.length;
      const parts = st.kin === "real" ? S.physicalKinematics(n, 50 + st.seed) : S.complexKinematics(n, 50 + st.seed);
      res = core.analyse(parts, hel, st.i - 1, st.j - 1);
      const zmax = Math.max(1e-6, ...res.poles.map((p) => S.abs(p.z)));
      L = (1.35 * zmax) / st.zoom;
      table();
      // domain colouring, a few rows per frame
      const img = octx.createImageData(PIX, PIX);
      let row = 0;
      const step = () => {
        if (my !== job) return;
        const t0 = performance.now();
        while (row < PIX && performance.now() - t0 < 24) {
          for (let c = 0; c < PIX; c++) {
            const z = S.cx(((c + 0.5) / PIX * 2 - 1) * L, (1 - (row + 0.5) / PIX * 2) * L);
            const a = res.f(z);
            const m = Math.hypot(a.re, a.im);
            let rgb = [128, 128, 128];
            if (isFinite(m) && m > 0) {
              const hue = (Math.atan2(a.im, a.re) / (2 * Math.PI) + 1) % 1;
              const lg = Math.log2(m), fr = lg - Math.floor(lg);
              rgb = hsl(hue, 0.78, 0.3 + 0.38 * Math.pow(fr, 0.7));
            }
            const o = 4 * (row * PIX + c);
            img.data[o] = rgb[0]; img.data[o + 1] = rgb[1]; img.data[o + 2] = rgb[2]; img.data[o + 3] = 255;
          }
          row++;
        }
        octx.putImageData(img, 0, 0);
        overlay();
        if (row < PIX) requestAnimationFrame(step);
      };
      step();
    }

    function table() {
      const r = res;
      const good = r.slope < -0.5;
      const rows = r.poles.map((p) => `<tr><td>{${p.arc.map((k) => k + 1).join(",")}}</td><td>${fc(p.z)}</td><td>${fc(p.res)}</td><td>${fc(p.term)}</td></tr>`).join("");
      const hi = st.hel[st.i - 1], hj = st.hel[st.j - 1];
      out.innerHTML = `
        <table style="font-size:0.84rem;width:100%"><tr><th>channel <i>I</i> (left legs)</th><th>pole <i>z<sub>I</sub></i></th><th>Res<sub><i>z<sub>I</sub></i></sub> 𝒜(<i>z</i>)/<i>z</i> (contour)</th><th>𝒜<sub>L</sub> · <i>i</i>/<i>P<sub>I</sub></i><sup>2</sup> · 𝒜<sub>R</sub></th></tr>${rows}
        <tr><td colspan="2"><b>sum</b></td><td>${fc(r.sumRes)}</td><td>${fc(r.sumTerms)}</td></tr></table>
        <p style="margin:0.5rem 0 0.2rem">𝒜(0) by Berends–Giele: <b>${fc(r.A0)}</b> &nbsp;·&nbsp; boundary term <i>B</i> = 𝒜(0) + Σ Res = <b>${fc(r.boundary)}</b></p>
        <p style="margin:0.2rem 0">Large <i>z</i>: |𝒜(<i>z</i>)| ∝ |<i>z</i>|<sup>${r.slope.toFixed(2)}</sup>, shift (${hi},${hj}). ${good
          ? "A good shift: 𝒜(z) → 0, so B = 0 and the last column adds up to 𝒜(0). Each residue is minus the factorized product."
          : "A bad shift: 𝒜(z) grows, the contour at infinity contributes, and the BCFW sum (last column) misses B."}</p>`;
    }

    el.addEventListener("change", (e) => {
      const k = e.target.dataset.k;
      if (k === "preset") {
        const p = presets[+e.target.value];
        Object.assign(st, { hel: p[0], i: p[1], j: p[2], zoom: 1 });
        fillSelects();
      } else if (k === "hel") {
        const v = e.target.value.replace(/[^+\-−]/g, "").replace(/−/g, "-");
        if (v.length < 4 || v.length > 8) { e.target.value = st.hel; return; }
        st.hel = v; st.i = Math.min(st.i, v.length); st.j = Math.min(st.j, v.length);
        if (st.i === st.j) st.j = (st.i % v.length) + 1;
        fillSelects();
      } else if (k === "i" || k === "j") {
        st[k] = +e.target.value;
        if (st.i === st.j) { st[k === "i" ? "j" : "i"] = (st[k] % st.hel.length) + 1; fillSelects(); }
      } else if (k === "kin") st.kin = e.target.value;
      else return;
      render();
    });
    el.addEventListener("click", (e) => {
      const a = e.target.dataset && e.target.dataset.a;
      if (!a) return;
      if (a === "seed") st.seed++;
      if (a === "in") st.zoom *= 2;
      if (a === "out") st.zoom /= 2;
      render();
    });
    window.addEventListener("themechange", overlay);
    fillSelects();
    render();
  };
  return { makeCore };
});
