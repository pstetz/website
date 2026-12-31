// Tool "u02-spinors": factorize two null momenta into spinors, step by step, and form their brackets.
// The reader picks two 3-momenta and the sign of each energy; everything shown is computed with
// the book's library (assets/lib/spinor.js), so it uses exactly the conventions of the text.
(function () {
  "use strict";
  const S = window.SH;
  const PRESETS = [
    ["running example", [1, 2, 2, 1], [2, -1, -2, 1]],
    ["along z and x", [0, 0, 1, 1], [1, 0, 0, 1]],
    ["q crossed (E < 0)", [1, 2, 2, 1], [2, -1, -2, -1]],
    ["along −z", [0, 0, -1, 1], [0, 1, 0, 1]],
    ["nearly collinear", [0, 0, 1, 1], [0.05, 0, 1, 1]],
  ];
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u02-spinors"] = function (el) {
    const num = (cls, v) => `<input type="number" step="any" class="${cls}" value="${v}">`;
    const row = (name, v) => `
      <div class="tool-row"><b style="min-width:1.4rem">\\(\\vec ${name}\\)</b> = (
        ${num(name + "1", v[0])}, ${num(name + "2", v[1])}, ${num(name + "3", v[2])} )
        <select class="${name}s"><option value="1">E &gt; 0 · incoming</option><option value="-1">E &lt; 0 · outgoing, crossed</option></select>
      </div>`;
    el.innerHTML = `
      ${row("p", PRESETS[0][1])}${row("q", PRESETS[0][2])}
      <div class="tool-row">presets: ${PRESETS.map((p, i) => `<button type="button" class="btn" data-i="${i}">${p[0]}</button>`).join(" ")}</div>
      <div class="split"><div class="u02-p tool-out"></div><div class="u02-q tool-out"></div></div>
      <div class="u02-b tool-out"></div>`;
    const $ = (s) => el.querySelector(s);
    const f = (z) => S.fmt(z, 3);
    const vecTex = (v) => `\\left(${v.map(f).join(",\\ ")}\\right)`;
    const matTex = (M) => `\\begin{pmatrix}${M.map((r) => r.map(f).join(" & ")).join("\\\\")}\\end{pmatrix}`;

    function read(name) {
      const v = [1, 2, 3].map((i) => +$("." + name + i).value || 0);
      const E = Math.hypot(...v) * +$("." + name + "s").value;
      return [E, ...v];
    }
    function describe(name, P) {
      const p = P.p, M = S.pmatrix(p), E = p[0].re;
      const plus = S.add(p[0], p[3]);
      const branch = S.abs(plus) < 1e-12 * Math.max(1, Math.abs(E))
        ? `<p><b>\\(${name}^0+${name}^3=0\\)</b>: the formula divides by zero here, so the library uses the other branch, dividing by \\(\\sqrt{${name}^0-${name}^3}\\).</p>` : "";
      const conjRel = S.close(P.lt[0], S.conj(P.la[0])) && S.close(P.lt[1], S.conj(P.la[1])) ? "+\\lambda^*" : "-\\lambda^*";
      const lu = [P.la[1], S.neg(P.la[0])], tu = [P.lt[1], S.neg(P.lt[0])];
      return `<p>\\(${name}^\\mu = ${vecTex(p)}\\)</p>
        <p>\\(${name}_{\\alpha\\dot\\alpha} = ${matTex(M)}\\)<br>\\(\\det = ${f(S.sub(S.mul(M[0][0], M[1][1]), S.mul(M[0][1], M[1][0])))}\\)</p>${branch}
        <p>\\(\\lambda_\\alpha = ${vecTex(P.la)}\\)<br>\\(\\lamt_{\\dot\\alpha} = ${vecTex(P.lt)} = ${conjRel}\\)</p>
        <p>\\(\\lambda^\\alpha = ${vecTex(lu)}\\)<br>\\(\\lamt^{\\dot\\alpha} = ${vecTex(tu)}\\)</p>
        <p>\\(\\aket{${name}} = ${vecTex([P.la[0], P.la[1], S.ZERO, S.ZERO])}^{\\mathsf T}\\)<br>\\(\\sket{${name}} = ${vecTex([S.ZERO, S.ZERO, tu[0], tu[1]])}^{\\mathsf T}\\)</p>`;
    }
    function update() {
      const pv = read("p"), qv = read("q");
      if (Math.abs(pv[0]) < 1e-9 || Math.abs(qv[0]) < 1e-9) {
        $(".u02-b").innerHTML = "<p>Give both momenta a nonzero 3-vector.</p>";
        $(".u02-p").innerHTML = $(".u02-q").innerHTML = "";
        return;
      }
      const P = S.particle(pv), Q = S.particle(qv);
      $(".u02-p").innerHTML = describe("p", P);
      $(".u02-q").innerHTML = describe("q", Q);
      const a = S.ang(P, Q), b = S.sq(P, Q), bq = S.sq(Q, P), two = S.scale(S.dot(P.p, Q.p), 2);
      const same = pv[0] * qv[0] > 0;
      $(".u02-b").innerHTML = `
        <p>\\(\\ang{p}{q} = \\lambda_{p2}\\lambda_{q1}-\\lambda_{p1}\\lambda_{q2} = ${f(a)}\\)<br>\\(\\sq{p}{q} = \\lamt_{p1}\\lamt_{q2}-\\lamt_{p2}\\lamt_{q1} = ${f(b)},\\qquad \\sq{q}{p} = ${f(bq)}\\)</p>
        <p>\\(\\ang{p}{q}\\sq{q}{p} = ${f(S.mul(a, bq))},\\qquad 2p\\cdot q = ${f(two)},\\qquad \\abs{\\ang{p}{q}} = ${S.abs(a).toFixed(3)} = \\sqrt{\\abs{2p\\cdot q}}\\)</p>
        <p>Energies of ${same ? "the same" : "opposite"} sign, so \\(\\sq{p}{q} = ${same ? "-" : "+"}\\ang{p}{q}^* = ${f(same ? S.neg(S.conj(a)) : S.conj(a))}\\).</p>`;
      [".u02-p", ".u02-q", ".u02-b"].forEach((c) => window.renderMath($(c)));
    }
    el.querySelectorAll("input, select").forEach((x) => (x.oninput = update));
    el.querySelectorAll("button[data-i]").forEach((btn) => (btn.onclick = () => {
      const [, p, q] = PRESETS[+btn.dataset.i];
      [1, 2, 3].forEach((i) => { $(".p" + i).value = p[i - 1]; $(".q" + i).value = q[i - 1]; });
      $(".ps").value = String(p[3]); $(".qs").value = String(q[3]);
      update();
    }));
    el.querySelectorAll(".tool-row").forEach((r) => window.renderMath(r));
    update();
  };
})();
