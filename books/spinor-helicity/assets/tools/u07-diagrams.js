// Unit 7: individual colour-ordered Feynman diagrams for n gluons.
// Engine (U07D) is shared with scripts/verify/unit-07.mjs; the tool "u07-diagrams" lists every
// planar diagram of A_n(1,...,n) for chosen helicities and reference momenta, its value, and the sum.
// Rules (all momenta incoming, Feynman gauge), as in assets/lib/spinor.js:
//   V3^{mu nu rho}(k1,k2,k3) = (i/sqrt2)[g^{nu rho}(k2-k3)^mu + g^{rho mu}(k3-k1)^nu + g^{mu nu}(k1-k2)^rho]
//   V4^{mu nu rho sigma}     = (i/2)[2 g^{mu rho} g^{nu sigma} - g^{mu nu} g^{rho sigma} - g^{mu sigma} g^{nu rho}]
//   propagator -i g_{mu nu}/P^2
(function (root, factory) {
  const U = factory(typeof module === "object" && module.exports ? null : root.SH);
  if (typeof module === "object" && module.exports) module.exports = U;
  else root.U07D = U;
})(typeof self !== "undefined" ? self : this, function (SHglobal) {
  "use strict";

  // Planar trees for the consecutive legs lo..hi (an off-shell current), as nested objects.
  function trees(lo, hi, memo) {
    const key = lo + "," + hi;
    if (memo.has(key)) return memo.get(key);
    let out = [];
    if (lo === hi) out = [{ leg: lo, lo, hi }];
    else {
      for (let k = lo; k < hi; k++)
        for (const a of trees(lo, k, memo)) for (const b of trees(k + 1, hi, memo)) out.push({ kids: [a, b], lo, hi });
      for (let k = lo; k < hi; k++) for (let l = k + 1; l < hi; l++)
        for (const a of trees(lo, k, memo)) for (const b of trees(k + 1, l, memo)) for (const c of trees(l + 1, hi, memo))
          out.push({ kids: [a, b, c], lo, hi });
    }
    memo.set(key, out);
    return out;
  }
  // All colour-ordered diagrams of A_n(1..n): trees on legs 0..n-2, closed by leg n-1.
  const enumerate = (n) => trees(0, n - 2, new Map());

  function propagators(t, n, acc = []) {
    if (t.kids) {
      t.kids.forEach((k) => propagators(k, n, acc));
      if (t.lo !== 0 || t.hi !== n - 2) acc.push([t.lo, t.hi]);
    }
    return acc;
  }
  function quartics(t) { return t.kids ? (t.kids.length === 3 ? 1 : 0) + t.kids.reduce((s, k) => s + quartics(k), 0) : 0; }
  // Name the channel of a propagator by the smaller side, with 1-based labels in cyclic order.
  function channel([lo, hi], n) {
    let set = []; for (let i = lo; i <= hi; i++) set.push(i);
    if (set.length > n / 2 || (set.length === n / 2 && !set.includes(0))) {
      const c = []; for (let i = hi + 1; i < lo + n; i++) c.push(i % n); set = c;
    }
    return set.map((i) => i + 1);
  }
  function describe(t, n) {
    const ch = propagators(t, n).map((p) => channel(p, n)).sort((a, b) => a.length - b.length || a[0] - b[0]);
    return { channels: ch, quartics: quartics(t) };
  }

  function engine(S) {
    const { add, sub, mul, div, dot, vadd, vsub, vscale, vsum, cx, ZERO } = S;
    const r2 = Math.SQRT2;
    const V3 = (J1, P1, J2, P2) => {
      const K3 = S.vneg(vadd(P1, P2));
      const t = vadd(vadd(vscale(J2, dot(J1, vsub(P2, K3))), vscale(J1, dot(J2, vsub(K3, P1)))), vscale(vsub(P1, P2), dot(J1, J2)));
      return vscale(t, cx(0, 1 / r2));
    };
    const V4 = (J1, J2, J3) =>
      vscale(vsub(vsub(vscale(J2, S.scale(dot(J1, J3), 2)), vscale(J3, dot(J1, J2))), vscale(J1, dot(J2, J3))), cx(0, 0.5));
    // Returns [J^mu, P^mu] for a tree; the top node (whole amplitude) gets no propagator.
    function current(t, parts, eps, top) {
      if (t.leg !== undefined) return [eps[t.leg], parts[t.leg].p];
      const sub_ = t.kids.map((k) => current(k, parts, eps, false));
      const P = vsum(sub_.map((x) => x[1]));
      let V = t.kids.length === 2 ? V3(sub_[0][0], sub_[0][1], sub_[1][0], sub_[1][1]) : V4(sub_[0][0], sub_[1][0], sub_[2][0]);
      if (!top) V = vscale(V, div(cx(0, -1), dot(P, P)));
      return [V, P];
    }
    function polarizations(parts, hel, refs) {
      const n = parts.length;
      // refs[i] is a 0-based index into parts, or a particle (e.g. an arbitrary null vector q).
      return parts.map((pt, i) => {
        const r = refs ? refs[i] : (i + 1) % n;
        return S.polarization(hel[i], pt, typeof r === "number" ? parts[r] : r);
      });
    }
    // Value of each diagram of A_n(1..n). refs[i] is the (0-based) index of the reference momentum of leg i.
    function diagrams(parts, hel, refs) {
      const n = parts.length;
      const eps = polarizations(parts, hel, refs);
      return enumerate(n).map((t) => {
        const [J] = current(t, parts, eps, true);
        return Object.assign({ value: dot(J, eps[n - 1]) }, describe(t, n));
      });
    }
    const total = (list) => S.sum(list.map((d) => d.value));
    return { diagrams, total, polarizations, V3, V4 };
  }

  const U = { enumerate, describe, channel, engine };

  // ---------- browser tool ----------
  if (SHglobal && typeof window !== "undefined") {
    const S = SHglobal, E = engine(S);
    // An arbitrary null reference vector q (not one of the momenta), for "common reference" choices.
    const Q = S.particle([1, 0.3, -0.5, Math.sqrt(1 - 0.09 - 0.25)].map((x) => S.cx(x)));
    window.BOOK_TOOLS = window.BOOK_TOOLS || {};
    window.BOOK_TOOLS["u07-diagrams"] = function (el) {
      let n = +(el.dataset.n || 4), seed = 1;
      let hel = [], refs = [];
      const presets = {
        4: { "Schwartz: r₁=r₂=p₄, r₃=r₄=p₁": { hel: [-1, -1, 1, 1], refs: [3, 3, 0, 0] },
          "default rᵢ = pᵢ₊₁": { hel: [-1, -1, 1, 1], refs: [1, 2, 3, 0] },
          "all plus, common r = q": { hel: [1, 1, 1, 1], refs: ["q", "q", "q", "q"] },
          "one minus: r₁ = p₂, others p₁": { hel: [-1, 1, 1, 1], refs: [1, 0, 0, 0] } },
        5: { "§7.6: r₁=r₂=p₅, r₃=r₄=r₅=p₁": { hel: [-1, -1, 1, 1, 1], refs: [4, 4, 0, 0, 0] },
          "default rᵢ = pᵢ₊₁": { hel: [-1, -1, 1, 1, 1], refs: [1, 2, 3, 4, 0] },
          "r₁=r₂=p₃, r₃=r₄=r₅=p₁": { hel: [-1, -1, 1, 1, 1], refs: [2, 2, 0, 0, 0] },
          "all plus, common r = q": { hel: [1, 1, 1, 1, 1], refs: ["q", "q", "q", "q", "q"] },
          "one minus: r₁ = p₂, others p₁": { hel: [-1, 1, 1, 1, 1], refs: [1, 0, 0, 0, 0] } },
      };
      el.innerHTML = `
        <div class="tool-row"><label>gluons <select class="d-n"><option>4</option><option>5</option></select></label>
          <label>preset <select class="d-pre"></select></label>
          <button class="btn d-new" type="button">New random point</button></div>
        <div class="d-legs"></div>
        <div class="d-out" style="overflow-x:auto"></div>`;
      const $ = (q) => el.querySelector(q);
      const sub = (k) => String(k).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[+d]).join("");
      function loadPreset(name) { const p = presets[n][name]; hel = p.hel.slice(); refs = p.refs.slice(); }
      function fillPresets() {
        $(".d-pre").innerHTML = Object.keys(presets[n]).map((k) => `<option>${k}</option>`).join("");
        loadPreset(Object.keys(presets[n])[0]);
      }
      function legs() {
        let h = `<table class="center" style="font-family:var(--sans);font-size:0.85rem;margin:0.4rem 0"><tr><th>gluon</th>`;
        for (let i = 0; i < n; i++) h += `<th>${i + 1}</th>`;
        h += `</tr><tr><th>helicity</th>`;
        for (let i = 0; i < n; i++) h += `<td><button class="btn d-h" data-i="${i}" type="button" style="min-width:2rem">${hel[i] > 0 ? "+" : "−"}</button></td>`;
        h += `</tr><tr><th>reference r</th>`;
        for (let i = 0; i < n; i++) {
          h += `<td><select class="d-r" data-i="${i}">`;
          for (let j = 0; j < n; j++) if (j !== i) h += `<option value="${j}"${refs[i] === j ? " selected" : ""}>p${sub(j + 1)}</option>`;
          h += `<option value="q"${refs[i] === "q" ? " selected" : ""}>q</option>`;
          h += `</select></td>`;
        }
        h += `</tr></table>`;
        $(".d-legs").innerHTML = h;
        el.querySelectorAll(".d-h").forEach((b) => (b.onclick = () => { hel[+b.dataset.i] *= -1; legs(); run(); }));
        el.querySelectorAll(".d-r").forEach((s) => (s.onchange = () => { refs[+s.dataset.i] = s.value === "q" ? "q" : +s.value; run(); }));
      }
      function run() {
        const parts = S.physicalKinematics(n, 7919 * seed + 31 * n);
        const rr = refs.map((r) => (r === "q" ? Q : r));
        const list = E.diagrams(parts, hel, rr);
        const tot = E.total(list);
        const bg = S.gluonAmplitude(parts, hel);
        const scale = Math.max(1e-300, ...list.map((d) => S.abs(d.value)), S.abs(bg));
        const minus = hel.map((x, i) => (x < 0 ? i : -1)).filter((i) => i >= 0);
        let pt = null, ptName = "";
        if (minus.length === 2) { pt = S.mul(S.I, S.parkeTaylor(parts, minus[0], minus[1])); ptName = `i⟨${minus[0] + 1}${minus[1] + 1}⟩⁴/(⟨12⟩⋯⟨${n}1⟩)`; }
        else if (minus.length === n - 2) {
          const plus = hel.map((x, i) => (x > 0 ? i : -1)).filter((i) => i >= 0);
          pt = S.mul(S.I, S.scale(S.parkeTaylorBar(parts, plus[0], plus[1]), n % 2 ? -1 : 1));
          ptName = `i(−1)${n === 5 ? "⁵" : "⁴"}[${plus[0] + 1}${plus[1] + 1}]⁴/([12]⋯[${n}1])`;
        } else if (minus.length <= 1 || minus.length >= n - 1) { pt = S.ZERO; ptName = "0 (selection rule)"; }
        const zero = (z) => S.abs(z) < 1e-10 * scale;
        let alive = 0;
        let h = `<table style="font-family:var(--sans);font-size:0.84rem;margin:0.5rem 0;width:100%"><tr><th>#</th><th>propagators</th><th>vertices</th><th>value</th><th></th></tr>`;
        list.forEach((d, k) => {
          const z = zero(d.value);
          if (!z) alive++;
          const ch = d.channels.length ? d.channels.map((c) => (c.length === 1 ? "—" : "1/s" + sub(c.join("")))).join(" · ") : "none";
          const vx = d.quartics ? (d.quartics === 1 && n === 4 ? "one 4-vertex" : `${d.quartics} four-, ${n - 2 - 2 * d.quartics} three-vertex`) : `${n - 2} three-vertex`;
          h += `<tr style="${z ? "color:var(--ink-3)" : ""}"><td>${k + 1}</td><td>${ch}</td><td>${vx}</td>
            <td style="font-family:var(--mono)">${z ? "0" : S.fmt(d.value, 5)}</td>
            <td>${z ? "vanishes" : `<b style="color:var(--accent)">survives</b>`}</td></tr>`;
        });
        h += `<tr><td></td><td colspan="2"><b>sum of diagrams</b></td><td style="font-family:var(--mono)"><b>${S.fmt(tot, 5)}</b></td><td>${alive} of ${list.length} survive</td></tr>`;
        h += `<tr><td></td><td colspan="2">Berends–Giele (default refs)</td><td style="font-family:var(--mono)">${S.fmt(bg, 5)}</td><td>${S.close(bg, tot, 1e-7) ? "✓ equal" : "✗"}</td></tr>`;
        if (pt) h += `<tr><td></td><td colspan="2">${ptName}</td><td style="font-family:var(--mono)">${S.fmt(pt, 5)}</td><td>${S.close(pt, tot, 1e-7) ? "✓ equal" : "✗"}</td></tr>`;
        const eps = E.polarizations(parts, hel, rr), nz = [];
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++)
          if (S.abs(S.dot(eps[i], eps[j])) > 1e-10) nz.push(`ε${sub(i + 1)}·ε${sub(j + 1)}`);
        h += `</table><div style="font-family:var(--sans);font-size:0.85rem;margin:0.3rem 0">Non-zero products εᵢ·εⱼ: ${nz.length ? nz.join(", ") : "<b>none</b> (so every diagram vanishes, §7.1)"}</div><div class="muted" style="font-family:var(--sans);font-size:0.8rem">Real momenta, all incoming, point #${seed}: gluons 1, 2 are the beams (√s = 2), 3…${n} are outgoing with k = −p. q is a fixed null vector, not one of the momenta. Change one reference: the individual diagrams change, their sum does not.</div>`;
        $(".d-out").innerHTML = h;
      }
      $(".d-n").value = String(n);
      $(".d-n").onchange = () => { n = +$(".d-n").value; fillPresets(); legs(); run(); };
      $(".d-pre").onchange = () => { loadPreset($(".d-pre").value); legs(); run(); };
      $(".d-new").onclick = () => { seed++; run(); };
      fillPresets(); legs(); run();
    };
  }
  return U;
});
