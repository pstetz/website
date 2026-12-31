// Tool "calc": evaluate spinor-bracket expressions on random momentum-conserving kinematics.
// Syntax: <12>, [12], <1|2+3|4], [4|2+3|1>, s12, s123, A(--+++) (Feynman-diagram amplitude by
// Berends-Giele), PT(1,2) (Parke-Taylor), i, sqrt(), conj(), abs(), re(), im(), + - * / ^, implicit *.
// Data attributes: data-n, data-kin ("real" | "complex"), data-lhs, data-rhs, data-brackets.
(function () {
  "use strict";
  const S = window.SH;
  // Fixed generic (complex) reference spinors: gauge-invariant results, and unlike the default
  // next-particle references they also work at n = 3 and near collinear poles.
  const REFS = Array.from({ length: 16 }, (_, i) => S.fromSpinors(
    [S.cx(0.37 + 0.11 * i, -0.52 + 0.07 * i), S.cx(0.81 - 0.05 * i, 0.29 + 0.13 * i)],
    [S.cx(-0.44 + 0.09 * i, 0.63 - 0.04 * i), S.cx(0.58 + 0.03 * i, -0.21 + 0.06 * i)]));

  function tokenize(src) {
    const toks = [];
    let i = 0;
    const s = src.replace(/⟨/g, "<").replace(/⟩/g, ">").replace(/−/g, "-").replace(/·/g, "*").replace(/×/g, "*");
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        const m = s.slice(i).match(/^\d*\.?\d+/);
        toks.push({ t: "num", v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      if (c === "<" || c === "[") {
        const close = c === "<" ? ">" : "]";
        const other = c === "<" ? "]" : ">";
        const m = s.slice(i + 1).match(/^\s*(\d)\s*(\|([^|]+)\|\s*(\d)\s*([\]>])|(\d)\s*([\]>]))/);
        if (!m) throw new Error(`can't read bracket at "${s.slice(i, i + 8)}"`);
        if (m[2].startsWith("|")) {
          if (m[5] !== other) throw new Error(`a ${c}a|K|b sandwich must close with "${other}"`);
          const K = m[3].replace(/\s/g, "");
          if (!/^-?\d([+-]\d)*$/.test(K)) throw new Error(`middle of a sandwich must look like 2 or 2+3-5, got "${K}"`);
          toks.push({ t: "sand", a: +m[1], K, b: +m[4], kind: c });
        } else {
          if (m[7] !== close) throw new Error(`${c}${m[1]}${m[6]} must close with "${close}"`);
          toks.push({ t: c === "<" ? "ang" : "sq", a: +m[1], b: +m[6] });
        }
        i += 1 + m[0].length; continue;
      }
      if (/[a-zA-Z]/.test(c)) {
        const m = s.slice(i).match(/^[a-zA-Z]+/)[0];
        if (m === "s" || m === "S") {
          const d = s.slice(i + 1).match(/^_?\{?(\d+)\}?/);
          if (!d) throw new Error("write s12 or s123");
          toks.push({ t: "s", idx: d[1].split("").map(Number) }); i += 1 + d[0].length; continue;
        }
        if (m === "A") {
          const d = s.slice(i + 1).match(/^\s*\(\s*([+\-\s]+)\)/);
          if (!d) throw new Error("write A(--++) with one sign per particle");
          toks.push({ t: "amp", hel: d[1].replace(/\s/g, "").split("").map((x) => (x === "+" ? 1 : -1)) });
          i += 1 + d[0].length; continue;
        }
        if (m === "PT" || m === "PTbar") {
          const d = s.slice(i + m.length).match(/^\s*\(\s*(\d)\s*,\s*(\d)\s*\)/);
          if (!d) throw new Error(`write ${m}(1,2)`);
          toks.push({ t: m, a: +d[1], b: +d[2] }); i += m.length + d[0].length; continue;
        }
        if (m === "i") { toks.push({ t: "num", v: S.I }); i++; continue; }
        if (["sqrt", "conj", "abs", "re", "im"].includes(m)) { toks.push({ t: "fn", v: m }); i += m.length; continue; }
        if (m === "pi") { toks.push({ t: "num", v: Math.PI }); i += 2; continue; }
        throw new Error(`unknown name "${m}"`);
      }
      if ("+-*/^()".includes(c)) { toks.push({ t: c }); i++; continue; }
      throw new Error(`unexpected "${c}"`);
    }
    return toks;
  }

  function evaluate(src, kin) {
    const toks = tokenize(src);
    let k = 0;
    const peek = () => toks[k];
    const eat = (t) => { if (!toks[k] || toks[k].t !== t) throw new Error(`expected "${t}"`); return toks[k++]; };
    const n = kin.length;
    const P = (a) => { if (a < 1 || a > n) throw new Error(`particle ${a} doesn't exist (n = ${n})`); return kin[a - 1]; };
    const startsPrimary = (t) => t && ["num", "ang", "sq", "sand", "s", "amp", "fn", "PT", "PTbar", "("].includes(t.t);
    function expr() {
      let v = term();
      while (peek() && (peek().t === "+" || peek().t === "-")) {
        const op = toks[k++].t; const w = term();
        v = op === "+" ? S.add(v, w) : S.sub(v, w);
      }
      return v;
    }
    function term() {
      let v = power();
      for (;;) {
        const t = peek();
        if (t && (t.t === "*" || t.t === "/")) { k++; const w = power(); v = t.t === "*" ? S.mul(v, w) : S.div(v, w); }
        else if (startsPrimary(t)) v = S.mul(v, power());
        else return v;
      }
    }
    function power() {
      const b = unary();
      if (peek() && peek().t === "^") {
        k++;
        const e = power();
        if (Math.abs(e.im) > 1e-12) throw new Error("only real exponents");
        return S.cpow(b, Math.abs(e.re - Math.round(e.re)) < 1e-12 ? Math.round(e.re) : e.re);
      }
      return b;
    }
    function unary() {
      if (peek() && peek().t === "-") { k++; return S.neg(power()); }
      if (peek() && peek().t === "+") { k++; return power(); }
      return primary();
    }
    function primary() {
      const t = toks[k++];
      if (!t) throw new Error("expression ends too early");
      switch (t.t) {
        case "num": return S.toC(t.v);
        case "ang": return S.ang(P(t.a), P(t.b));
        case "sq": return S.sq(P(t.a), P(t.b));
        case "sand": {
          const terms = t.K.match(/-?\d/g).map((x) => (x[0] === "-" ? [-1, +x[1]] : [1, +x]));
          const K = terms.reduce((acc, [sg, j]) => S.vadd(acc, S.vscale(P(j).p, sg)), [S.ZERO, S.ZERO, S.ZERO, S.ZERO]);
          // <a|K|b] or [b|K|a> (= <a|K|b] with a, b swapped).
          return t.kind === "<" ? S.angKsq(P(t.a), K, P(t.b)) : S.angKsq(P(t.b), K, P(t.a));
        }
        case "s": { const Q = S.vsum(t.idx.map((j) => P(j).p)); return S.dot(Q, Q); }
        case "amp":
          if (t.hel.length !== n) throw new Error(`A(...) needs ${n} helicities`);
          return S.gluonAmplitude(kin, t.hel, REFS.slice(0, n));
        case "PT": return S.parkeTaylor(kin, t.a - 1, t.b - 1);
        case "PTbar": return S.parkeTaylorBar(kin, t.a - 1, t.b - 1);
        case "fn": {
          eat("("); const v = expr(); eat(")");
          return { sqrt: S.csqrt, conj: S.conj, abs: (z) => S.cx(S.abs(z)), re: (z) => S.cx(z.re), im: (z) => S.cx(z.im) }[t.v](v);
        }
        case "(": { const v = expr(); eat(")"); return v; }
        default: throw new Error(`unexpected "${t.t}"`);
      }
    }
    const v = expr();
    if (k < toks.length) throw new Error(`couldn't read past token ${k + 1}`);
    return v;
  }

  window.SH_CALC = { evaluate };

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS.calc = function (el) {
    let n = +(el.dataset.n || 4);
    let kinMode = el.dataset.kin || "real";
    let seed = 1;
    let kin;
    el.innerHTML = `
      <div class="tool-row">
        <label>particles <select class="c-n">${[3, 4, 5, 6, 7, 8].map((m) => `<option${m === n ? " selected" : ""}>${m}</option>`).join("")}</select></label>
        <label>momenta <select class="c-kin"><option value="real">real (1, 2 incoming)</option><option value="complex">complex</option></select></label>
        <button class="btn c-new" type="button">New random point</button>
        <label><input type="checkbox" class="c-show"${el.dataset.brackets ? " checked" : ""}> show brackets</label>
      </div>
      <div class="c-kinout muted no-math" style="font-family:var(--sans);font-size:0.82rem"></div>
      <div class="c-table"></div>
      <div class="tool-row"><label style="min-width:2.6rem">LHS</label><input class="c-lhs" type="text" spellcheck="false"></div>
      <div class="tool-row"><label style="min-width:2.6rem">RHS</label><input class="c-rhs" type="text" spellcheck="false" placeholder="optional: compare with this"></div>
      <div class="tool-row"><button class="btn c-go" type="button">Evaluate</button>
        <span class="muted" style="font-size:0.8rem">syntax: &lt;12&gt; [12] &lt;1|2+3|4] [4|2+3|1&gt; s12 s123 A(--++) PT(1,2) i sqrt() conj() abs()</span></div>
      <div class="c-out tool-out no-math"></div>`;
    const $ = (q) => el.querySelector(q);
    for (const inp of el.querySelectorAll("input[type=text]")) {
      Object.assign(inp.style, { flex: "1", fontFamily: "var(--mono)", fontSize: "0.9rem", padding: "0.3rem 0.45rem",
        border: "1px solid var(--rule)", borderRadius: "5px", background: "var(--paper)", color: "var(--ink)", minWidth: "12rem" });
    }
    $(".c-kin").value = kinMode;
    $(".c-lhs").value = el.dataset.lhs || "<12>[21]";
    $(".c-rhs").value = el.dataset.rhs || (el.dataset.lhs ? "" : "s12");

    function makeKin() {
      if (n === 3 && kinMode === "real") { kinMode = "complex"; $(".c-kin").value = "complex"; }
      kin = kinMode === "real" ? S.physicalKinematics(n, seed * 7919 + n) : S.complexKinematics(n, seed * 104729 + n);
      $(".c-kinout").textContent = kinMode === "real"
        ? `Point #${seed}: real momenta, all incoming (Σ p_i = 0): p1, p2 are the beams (positive energy); p3…pn have negative energy, i.e. they are final-state particles with physical momenta k_i = −p_i. √s = 2.`
        : `Point #${seed}: complex momenta built from random complex spinors with Σ λ_i λ̃_i = 0 (so Σ p_i = 0 and every p_i² = 0).`;
      table();
    }
    function table() {
      const box = $(".c-table");
      if (!$(".c-show").checked) { box.innerHTML = ""; return; }
      const f = (z) => S.fmt(z, 3);
      let h = `<div style="overflow-x:auto"><table class="center" style="font-family:var(--mono);font-size:0.78rem"><tr><th></th>`;
      for (let j = 1; j <= n; j++) h += `<th>${j}</th>`;
      h += "</tr>";
      for (let i = 1; i <= n; i++) {
        h += `<tr><th>${i}</th>`;
        for (let j = 1; j <= n; j++) {
          h += i === j ? "<td>·</td>" : `<td>⟨${i}${j}⟩ ${f(S.ang(kin[i - 1], kin[j - 1]))}<br>[${i}${j}] ${f(S.sq(kin[i - 1], kin[j - 1]))}</td>`;
        }
        h += "</tr>";
      }
      h += "</table></div>";
      h += `<div class="muted" style="font-family:var(--mono);font-size:0.76rem">` +
        kin.map((x, i) => `p${i + 1} = (${x.p.map((c) => f(c)).join(", ")})`).join("<br>") + "</div>";
      box.innerHTML = h;
    }
    function run() {
      const out = $(".c-out");
      const lhs = $(".c-lhs").value.trim(), rhs = $(".c-rhs").value.trim();
      try {
        const a = evaluate(lhs, kin);
        let h = `<div><b>LHS</b> = ${S.fmt(a, 6)}</div>`;
        if (rhs) {
          const b = evaluate(rhs, kin);
          h += `<div><b>RHS</b> = ${S.fmt(b, 6)}</div>`;
          const ok = S.close(a, b, 1e-7);
          const r = S.abs(b) > 1e-14 ? S.fmt(S.div(a, b), 6) : "—";
          h += `<div style="color:${ok ? "var(--phys)" : "var(--accent)"};font-weight:600">${ok ? "✓ equal at this point" : "✗ not equal"}</div>`;
          if (!ok) h += `<div class="muted">LHS / RHS = ${r}${/^-?1\.0+$/.test(r) || r === "-1.000000" ? "" : ""}. A ratio of −1, ±i or a pure phase usually means a sign or convention slip, not a wrong idea.</div>`;
          h += `<div class="muted" style="font-size:0.8rem">Try a few random points: agreement at several generic points is strong evidence of an identity.</div>`;
        }
        out.innerHTML = h;
      } catch (e) {
        out.innerHTML = `<span style="color:var(--accent)">${e.message}</span>`;
      }
    }
    $(".c-n").onchange = () => { n = +$(".c-n").value; makeKin(); run(); };
    $(".c-kin").onchange = () => { kinMode = $(".c-kin").value; makeKin(); run(); };
    $(".c-new").onclick = () => { seed++; makeKin(); run(); };
    $(".c-show").onchange = table;
    $(".c-go").onclick = run;
    el.querySelectorAll("input[type=text]").forEach((inp) => inp.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); }));
    makeKin();
    run();
  };
})();
