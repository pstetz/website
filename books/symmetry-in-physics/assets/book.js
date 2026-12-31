
/* KaTeX macros shared by every page and by scripts/check.mjs. Each one is listed, with its
   meaning, in the notation table of reference.html; add new ones there too. */
window.BOOK_MACROS = {
  "\\id": "\\mathbb{1}",
  "\\Tr": "\\operatorname{Tr}",
  "\\sgn": "\\operatorname{sgn}",
  "\\diag": "\\operatorname{diag}",
  "\\Span": "\\operatorname{span}",
  "\\Ker": "\\operatorname{ker}",
  "\\Img": "\\operatorname{im}",
  "\\Aut": "\\operatorname{Aut}",
  "\\GL": "\\mathrm{GL}",
  "\\SL": "\\mathrm{SL}",
  "\\U": "\\mathrm{U}",
  "\\SU": "\\mathrm{SU}",
  "\\Or": "\\mathrm{O}",
  "\\SO": "\\mathrm{SO}",
  "\\Sp": "\\mathrm{Sp}",
  "\\Z": "\\mathbb{Z}",
  "\\R": "\\mathbb{R}",
  "\\C": "\\mathbb{C}",
  "\\inner": "\\langle #1,\\, #2\\rangle",
  "\\abs": "\\left|#1\\right|",
  "\\dd": "\\mathrm{d}",
  "\\Irr": "\\Gamma"
};


;

// Table of contents shared by every page. Set ready: true when a unit's page exists.
window.BOOK_TOC = {
  title: "Symmetry in Physics",
  subtitle: "Groups, representations, SU(2), SU(3) and beyond",
  front: { href: "index.html", title: "Start here" },
  back: { href: "reference.html", title: "Notation and glossary" },
  parts: [
    { title: "Part I · Finite groups", units: [
      { n: 1, href: "unit-01.html", title: "Symmetry is a group", ready: true },
      { n: 2, href: "unit-02.html", title: "Representations and characters", ready: true },
    ]},
    { title: "Part II · Lie groups and angular momentum", units: [
      { n: 3, href: "unit-03.html", title: "Continuous groups and Lie algebras", ready: true },
      { n: 4, href: "unit-04.html", title: "SU(2), SO(3) and spinors", ready: true },
      { n: 5, href: "unit-05.html", title: "Every spin from one algebra", ready: true },
      { n: 6, href: "unit-06.html", title: "Adding angular momentum", ready: true },
    ]},
    { title: "Part III · Internal symmetries", units: [
      { n: 7, href: "unit-07.html", title: "Isospin", ready: true },
      { n: 8, href: "unit-08.html", title: "SU(3): a rank-two algebra", ready: true },
      { n: 9, href: "unit-09.html", title: "Flavour SU(3) and the quark model", ready: true },
      { n: 10, href: "unit-10.html", title: "Colour SU(3)", ready: true },
      { n: 11, href: "unit-11.html", title: "Hidden symmetries", ready: true },
    ]},
    { title: "Part IV · The wider map", units: [
      { n: 12, href: "unit-12.html", title: "Symplectic groups", isNew: true, ready: true },
      { n: 13, href: "unit-13.html", title: "Classification and the exceptional groups", isNew: true, ready: true },
    ]},
  ],
};


;

// The symmetric group S3 as the symmetry group of an equilateral triangle. Shared by the tools.
// Positions: A at 90°, B at 210°, C at 330°. perm[i] = position that the content of position i moves to.
// Product g·h means "do h first, then g", so (g·h)[i] = g[h[i]].
(function () {
  const s3 = Math.sqrt(3) / 2;
  const rot = (deg) => { const t = (deg * Math.PI) / 180; return [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]]; };
  const refl = (axisDeg) => { const t = (2 * axisDeg * Math.PI) / 180; return [[Math.cos(t), Math.sin(t)], [Math.sin(t), -Math.cos(t)]]; };
  const els = [
    { name: "e", tex: "e", perm: [0, 1, 2], cycle: "()", kind: "identity", M: rot(0), angle: 0 },
    { name: "r", tex: "r", perm: [1, 2, 0], cycle: "(A\\,B\\,C)", kind: "rotation", M: rot(120), angle: 120 },
    { name: "r²", tex: "r^2", perm: [2, 0, 1], cycle: "(A\\,C\\,B)", kind: "rotation", M: rot(240), angle: 240 },
    { name: "s_A", tex: "s_A", perm: [0, 2, 1], cycle: "(B\\,C)", kind: "reflection", M: refl(90), axis: 90 },
    { name: "s_B", tex: "s_B", perm: [2, 1, 0], cycle: "(A\\,C)", kind: "reflection", M: refl(30), axis: 30 },
    { name: "s_C", tex: "s_C", perm: [1, 0, 2], cycle: "(A\\,B)", kind: "reflection", M: refl(150), axis: 150 },
  ];
  const key = (p) => p.join("");
  const index = new Map(els.map((g, i) => [key(g.perm), i]));
  const mul = (i, j) => index.get(key(els[j].perm.map((x) => els[i].perm[x])));
  const table = els.map((_, i) => els.map((_, j) => mul(i, j)));
  const inv = els.map((_, i) => els.findIndex((_, j) => table[i][j] === 0));
  const classes = [[0], [1, 2], [3, 4, 5]];
  const subgroups = [
    { label: "\\{e\\}", members: [0] },
    { label: "C_3=\\{e,r,r^2\\}", members: [0, 1, 2] },
    { label: "\\{e,s_A\\}", members: [0, 3] },
    { label: "\\{e,s_B\\}", members: [0, 4] },
    { label: "\\{e,s_C\\}", members: [0, 5] },
    { label: "S_3", members: [0, 1, 2, 3, 4, 5] },
  ];
  // Irreps, ordered A1, A2, E. E is the defining 2x2 representation (the matrices M above).
  const irreps = [
    { name: "A_1", dim: 1, D: els.map(() => [[1]]) },
    { name: "A_2", dim: 1, D: els.map((g) => [[g.kind === "reflection" ? -1 : 1]]) },
    { name: "E", dim: 2, D: els.map((g) => g.M) },
  ];
  const chars = [[1, 1, 1], [1, 1, -1], [2, -1, 0]];
  window.S3 = { els, mul, table, inv, classes, subgroups, irreps, chars, rot, refl, s3 };
})();


;

// Triangle playground: apply symmetry operations to a labelled triangle and watch the
// group element and its 2x2 matrix update. data-tool="triangle"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const mm = (A, B) => [
    [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
  ];
  const ap = (M, p) => [M[0][0] * p[0] + M[0][1] * p[1], M[1][0] * p[0] + M[1][1] * p[1]];
  const fmt = (x) => {
    const v = Math.round(x * 1000) / 1000;
    const table = { "0": "0", "1": "1", "-1": "-1", "0.5": "\\tfrac12", "-0.5": "-\\tfrac12",
      "0.866": "\\tfrac{\\sqrt3}{2}", "-0.866": "-\\tfrac{\\sqrt3}{2}" };
    return table[String(v)] ?? v.toFixed(2);
  };
  const mtex = (M) => `\\begin{pmatrix}${fmt(M[0][0])} & ${fmt(M[0][1])}\\\\ ${fmt(M[1][0])} & ${fmt(M[1][1])}\\end{pmatrix}`;

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS.triangle = function (root) {
    const { els, mul, rot } = window.S3;
    root.innerHTML = `
      <div class="split">
        <svg viewBox="-160 -155 320 310" width="320" height="310" aria-label="Triangle with labelled corners"></svg>
        <div>
          <div class="tool-row" data-role="buttons"></div>
          <div class="tool-row"><button class="btn" data-role="reset" type="button">Reset</button>
            <label><input type="checkbox" data-role="axes" checked> show mirror lines</label></div>
          <div class="tool-out" data-role="out"></div>
        </div>
      </div>`;
    const svg = root.querySelector("svg");
    const out = root.querySelector('[data-role="out"]');
    const R = 100, S = 1;
    const P = [90, 210, 330].map((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]);
    const toSvg = (p, r = R) => [p[0] * r * S, -p[1] * r * S];
    const el = (tag, attrs, parent = svg) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v);
        else e.setAttribute(k, v);
      }
      parent.appendChild(e);
      return e;
    };

    // Fixed scenery: mirror lines and position names.
    const axes = el("g", {});
    for (const g of els.filter((g) => g.kind === "reflection")) {
      const t = (g.axis * Math.PI) / 180, d = [Math.cos(t), Math.sin(t)];
      const [x1, y1] = toSvg(d, 128), [x2, y2] = toSvg([-d[0], -d[1]], 128);
      el("line", { x1, y1, x2, y2, stroke: "var(--ink-3)", "stroke-opacity": 0.5, "stroke-dasharray": "4 4", "stroke-width": 1.2 }, axes);
      // Label the end of the mirror line away from the corner it passes through.
      const fixed = P["ABC".indexOf(g.name.slice(2))];
      const sgn = d[0] * fixed[0] + d[1] * fixed[1] > 0 ? -1 : 1;
      const [tx, ty] = toSvg([sgn * d[0], sgn * d[1]], 141);
      const lab = el("text", { x: tx, y: ty + 4, "text-anchor": "middle", "font-size": 12, class: "svg-ink3 serif" }, axes);
      lab.textContent = "s";
      const sub = el("tspan", { "baseline-shift": "sub", "font-size": 9 }, lab);
      sub.textContent = g.name.slice(2);
    }
    ["A", "B", "C"].forEach((n, i) => {
      // Sit each position name beside its corner, off the mirror line through it.
      const t0 = Math.atan2(P[i][1], P[i][0]) + 0.3;
      const [x, y] = toSvg([Math.cos(t0), Math.sin(t0)], 122);
      const t = el("text", { x, y: y + 5, "text-anchor": "middle", "font-size": 14, class: "svg-ink3" });
      t.textContent = n;
    });
    const poly = el("polygon", { fill: "var(--shade)", stroke: "var(--ink-2)", "stroke-width": 2, "stroke-linejoin": "round" });
    const arrow = el("path", { fill: "none", stroke: "var(--accent)", "stroke-width": 2.2 });
    const head = el("polygon", { fill: "var(--accent)" });
    const dots = [0, 1, 2].map((i) => {
      const g = el("g", {});
      el("circle", { r: 13, fill: `var(--c${i + 1})` }, g);
      const t = el("text", { y: 5, "text-anchor": "middle", "font-size": 14, fill: "#fff", "font-weight": 700 }, g);
      t.textContent = String(i + 1);
      return g;
    });

    let cur = 0, history = [], busy = false;
    const draw = (X) => {
      const pts = P.map((p) => toSvg(ap(X, p)));
      poly.setAttribute("points", pts.map((p) => p.join(",")).join(" "));
      dots.forEach((d, i) => d.setAttribute("transform", `translate(${pts[i][0]},${pts[i][1]})`));
      const arc = [];
      for (let a = 110; a <= 330; a += 10) {
        const t = (a * Math.PI) / 180;
        arc.push(toSvg(ap(X, [0.3 * Math.cos(t), 0.3 * Math.sin(t)])));
      }
      arrow.setAttribute("d", "M" + arc.map((p) => p.join(",")).join(" L"));
      const t1 = (342 * Math.PI) / 180, tb = (318 * Math.PI) / 180;
      const tip = toSvg(ap(X, [0.3 * Math.cos(t1), 0.3 * Math.sin(t1)]));
      const b1 = toSvg(ap(X, [0.38 * Math.cos(tb), 0.38 * Math.sin(tb)]));
      const b2 = toSvg(ap(X, [0.22 * Math.cos(tb), 0.22 * Math.sin(tb)]));
      head.setAttribute("points", [tip, b1, b2].map((p) => p.join(",")).join(" "));
    };
    const report = (step) => {
      const g = els[cur];
      let s = `<p>Net symmetry so far: \\(${g.tex}\\)` +
        (g.kind === "identity" ? "" : `, a ${g.kind}; as a permutation of positions \\(${g.cycle}\\)`) + `.</p>`;
      s += `<p>Its matrix in the defining representation: \\(D(${g.tex}) = ${mtex(g.M)}\\), with \\(\\det D = ${g.kind === "reflection" ? "-1" : "+1"}\\).</p>`;
      if (step) s += `<p>Last step: \\(${step}\\).</p>`;
      if (history.length > 1) {
        s += `<p class="muted">Word (rightmost acts first): \\(${history.slice().reverse().map((i) => els[i].tex).join("\\cdot ")} = ${g.tex}\\)</p>`;
      }
      out.innerHTML = s;
      window.renderMath(out);
    };
    const apply = (gi) => {
      if (busy) return;
      busy = true;
      const g = els[gi], X0 = els[cur].M, start = performance.now(), dur = 650;
      const G = (t) => {
        if (g.kind === "rotation") return rot((g.angle > 180 ? g.angle - 360 : g.angle) * t);
        if (g.kind === "reflection") return mm(mm(rot(g.axis), [[1, 0], [0, 1 - 2 * t]]), rot(-g.axis));
        return [[1, 0], [0, 1]];
      };
      const frame = (now) => {
        const u = Math.min(1, (now - start) / dur), t = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        draw(mm(G(t), X0));
        if (u < 1) return requestAnimationFrame(frame);
        const prev = cur;
        cur = mul(gi, cur);
        history.push(gi);
        draw(els[cur].M);
        busy = false;
        report(`${g.tex}\\cdot ${els[prev].tex} = ${els[cur].tex}`);
      };
      requestAnimationFrame(frame);
    };
    const bar = root.querySelector('[data-role="buttons"]');
    els.forEach((g, i) => {
      const b = document.createElement("button");
      b.className = "btn"; b.type = "button";
      b.innerHTML = window.tex(g.tex);
      b.title = g.kind === "rotation" ? `rotate by ${g.angle}° counterclockwise` : g.kind === "reflection" ? `reflect in the line through ${g.name.slice(2)}` : "do nothing";
      b.onclick = () => apply(i);
      bar.appendChild(b);
    });
    root.querySelector('[data-role="reset"]').onclick = () => { if (!busy) { cur = 0; history = []; draw(els[0].M); report(); } };
    root.querySelector('[data-role="axes"]').onchange = (e) => { axes.style.display = e.target.checked ? "" : "none"; };
    draw(els[0].M);
    report();
  };
})();

// Figure: the six operations, each applied to the labelled starting triangle. data-tool="s3-panels"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  window.BOOK_TOOLS["s3-panels"] = function (root) {
    const { els } = window.S3;
    const P = [90, 210, 330].map((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]);
    const R = 42, toS = (p, r = R) => [p[0] * r, -p[1] * r];
    root.style.display = "grid";
    root.style.gridTemplateColumns = "repeat(3, minmax(0, 150px))";
    root.style.justifyContent = "center";
    root.style.gap = "0.4rem";
    els.forEach((g) => {
      const cell = document.createElement("div");
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "-60 -58 120 112");
      svg.setAttribute("width", "118");
      const add = (tag, attrs, text) => {
        const e = document.createElementNS(NS, tag);
        for (const k in attrs) {
          const v = attrs[k];
          if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v); else e.setAttribute(k, v);
        }
        if (text != null) e.textContent = text;
        svg.appendChild(e);
        return e;
      };
      // Content originally at corner i now sits at corner perm[i].
      const at = [0, 1, 2].map((i) => toS(P[g.perm[i]]));
      add("polygon", { points: P.map((p) => toS(p).join(",")).join(" "), fill: "var(--shade)", stroke: "var(--ink-2)", "stroke-width": 1.5 });
      if (g.kind === "reflection") {
        const t = (g.axis * Math.PI) / 180, d = [Math.cos(t), Math.sin(t)];
        const a = toS(d, 56), b = toS([-d[0], -d[1]], 56);
        add("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "var(--accent)", "stroke-width": 1.4, "stroke-dasharray": "4 3" });
      }
      if (g.kind === "rotation") {
        const end = g.angle, pts = [];
        for (let a = 0; a <= end - 25; a += 8) { const t = ((a + 100) * Math.PI) / 180; pts.push(toS([Math.cos(t), Math.sin(t)], 14)); }
        add("path", { d: "M" + pts.map((p) => p.join(",")).join(" L"), fill: "none", stroke: "var(--accent)", "stroke-width": 1.6 });
        const t = ((end + 100 - 17) * Math.PI) / 180, tb = ((end + 100 - 32) * Math.PI) / 180;
        const tip = toS([Math.cos(t), Math.sin(t)], 14), b1 = toS([Math.cos(tb), Math.sin(tb)], 19), b2 = toS([Math.cos(tb), Math.sin(tb)], 9);
        add("polygon", { points: [tip, b1, b2].map((p) => p.join(",")).join(" "), fill: "var(--accent)" });
      }
      at.forEach(([x, y], i) => {
        add("circle", { cx: x, cy: y, r: 9, fill: `var(--c${i + 1})` });
        add("text", { x, y: y + 4, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#fff" }, String(i + 1));
      });
      cell.appendChild(svg);
      const cap = document.createElement("div");
      cap.style.fontSize = "0.9rem";
      cap.innerHTML = window.tex(`${g.tex} = ${g.cycle}`);
      cell.appendChild(cap);
      root.appendChild(cell);
    });
  };
})();


;

// Cayley table of S3 with colouring by cosets of a chosen subgroup or by conjugacy class.
// data-tool="cayley"
(function () {
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS.cayley = function (root) {
    const { els, table, classes, subgroups } = window.S3;
    const T = (i) => window.tex(els[i].tex);
    root.innerHTML = `
      <div class="tool-row">
        <label>Colour by
          <select data-role="mode">
            <option value="none">nothing</option>
            <option value="left" selected>left cosets gH</option>
            <option value="right">right cosets Hg</option>
            <option value="class">conjugacy classes</option>
          </select></label>
        <label data-role="hwrap">subgroup H
          <select data-role="sub"></select></label>
      </div>
      <table class="cayley" data-role="table"></table>
      <div class="tool-out" data-role="hover">&nbsp;</div>
      <div class="tool-out" data-role="legend"></div>`;
    const sub = root.querySelector('[data-role="sub"]');
    subgroups.forEach((s, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = s.label.replace(/\\\{|\\\}/g, (m) => m[1]).replace(/\^2/g, "²").replace(/_/g, "").replace(/\\/g, "");
      if (i === 2) o.selected = true;
      sub.appendChild(o);
    });
    const tbl = root.querySelector('[data-role="table"]');
    let html = `<tr><th>\\(\\cdot\\)</th>${els.map((_, j) => `<th data-col="${j}">${T(j)}</th>`).join("")}</tr>`;
    els.forEach((_, i) => {
      html += `<tr><th data-row="${i}">${T(i)}</th>` +
        els.map((_, j) => `<td data-i="${i}" data-j="${j}" data-v="${table[i][j]}">${T(table[i][j])}</td>`).join("") + "</tr>";
    });
    tbl.innerHTML = html;
    window.renderMath(tbl);
    const hover = root.querySelector('[data-role="hover"]');
    const legend = root.querySelector('[data-role="legend"]');

    const partition = (mode, H) => {
      if (mode === "class") return classes;
      const seen = new Set(), parts = [];
      for (let g = 0; g < 6; g++) {
        if (seen.has(g)) continue;
        const c = H.map((h) => (mode === "left" ? table[g][h] : table[h][g]));
        c.forEach((x) => seen.add(x));
        parts.push(c.sort((a, b) => a - b));
      }
      return parts;
    };
    const update = () => {
      const mode = root.querySelector('[data-role="mode"]').value;
      root.querySelector('[data-role="hwrap"]').style.display = mode === "left" || mode === "right" ? "" : "none";
      const H = subgroups[Number(sub.value)].members;
      const parts = mode === "none" ? [] : partition(mode, H);
      const color = new Map();
      parts.forEach((p, k) => p.forEach((x) => color.set(x, `color-mix(in srgb, var(--c${k + 1}) 32%, var(--paper))`)));
      tbl.querySelectorAll("td").forEach((td) => { td.style.background = color.get(Number(td.dataset.v)) || ""; });
      tbl.querySelectorAll("th[data-row]").forEach((th) => { th.style.background = color.get(Number(th.dataset.row)) || ""; });
      tbl.querySelectorAll("th[data-col]").forEach((th) => { th.style.background = color.get(Number(th.dataset.col)) || ""; });
      if (mode === "none") { legend.innerHTML = ""; return; }
      const set = (p) => `\\{${p.map((x) => els[x].tex).join(",")}\\}`;
      let s;
      if (mode === "class") {
        s = "Conjugacy classes: " + parts.map((p) => `\\(${set(p)}\\)`).join(", ") + ".";
      } else {
        const label = subgroups[Number(sub.value)].label.replace(/=.*/, "");
        s = (mode === "left" ? "Left" : "Right") + ` cosets of \\(H = ${label}\\): ` +
          parts.map((p) => `\\(${set(p)}\\)`).join(", ") + `. There are \\(${parts.length} = 6/${H.length}\\) of them, each of size \\(${H.length}\\).`;
        const other = partition(mode === "left" ? "right" : "left", H).map((p) => p.join()).sort().join("|");
        const same = parts.map((p) => p.join()).sort().join("|") === other;
        s += same
          ? ` Left and right cosets coincide, so \\(H\\) is a normal subgroup.`
          : ` Left and right cosets differ (switch the menu to compare), so \\(H\\) is not normal.`;
      }
      legend.innerHTML = s;
      window.renderMath(legend);
    };
    root.querySelector('[data-role="mode"]').onchange = update;
    sub.onchange = update;
    tbl.addEventListener("mouseover", (e) => {
      const td = e.target.closest("td");
      tbl.querySelectorAll(".hl").forEach((x) => x.classList.remove("hl"));
      if (!td) return;
      const i = Number(td.dataset.i), j = Number(td.dataset.j);
      td.classList.add("hl");
      tbl.querySelector(`th[data-row="${i}"]`).classList.add("hl");
      tbl.querySelector(`th[data-col="${j}"]`).classList.add("hl");
      hover.innerHTML = `\\(${els[i].tex}\\cdot ${els[j].tex} = ${els[table[i][j]].tex}\\): first do \\(${els[j].tex}\\), then \\(${els[i].tex}\\).`;
      window.renderMath(hover);
    });
    update();
  };
})();


;

// Hydrogen orbitals drawn on canvas. Exposes window.Hydrogen (also used by orbital3d.js) and one tool:
//   data-tool="orbital-rotate"   cos(α) p_x + sin(α) p_y in the xy-plane, with a slider for α
// Units: Bohr radius a0 = 1. Real orbitals use cos(mφ) for m > 0 and sin(|m|φ) for m < 0.
(function () {
  const fact = (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  function laguerre(k, a, x) {
    if (k === 0) return 1;
    let L0 = 1, L1 = 1 + a - x;
    for (let j = 1; j < k; j++) { const L2 = ((2 * j + 1 + a - x) * L1 - (j + a) * L0) / (j + 1); L0 = L1; L1 = L2; }
    return L1;
  }
  function legendre(l, m, x) {
    let pmm = 1;
    if (m > 0) { const s = Math.sqrt(Math.max(0, (1 - x) * (1 + x))); let f = 1; for (let i = 1; i <= m; i++) { pmm *= f * s; f += 2; } }
    if (l === m) return pmm;
    let pmm1 = x * (2 * m + 1) * pmm;
    if (l === m + 1) return pmm1;
    let pll = 0;
    for (let ll = m + 2; ll <= l; ll++) { pll = ((2 * ll - 1) * x * pmm1 - (ll + m - 1) * pmm) / (ll - m); pmm = pmm1; pmm1 = pll; }
    return pll;
  }
  function orbital(n, l, m) {
    const am = Math.abs(m);
    const Nr = Math.sqrt(Math.pow(2 / n, 3) * fact(n - l - 1) / (2 * n * fact(n + l)));
    const Ny = Math.sqrt(((2 * l + 1) / (4 * Math.PI)) * fact(l - am) / fact(l + am)) * (m === 0 ? 1 : Math.SQRT2);
    return (x, y, z) => {
      const r = Math.sqrt(x * x + y * y + z * z);
      if (r === 0) return l === 0 ? Nr * Ny * laguerre(n - 1, 1, 0) : 0;
      const rho = (2 * r) / n;
      const R = Nr * Math.exp(-r / n) * Math.pow(rho, l) * laguerre(n - l - 1, 2 * l + 1, rho);
      const ang = m === 0 ? 1 : m > 0 ? Math.cos(am * Math.atan2(y, x)) : Math.sin(am * Math.atan2(y, x));
      return R * Ny * legendre(l, am, z / r) * ang;
    };
  }
  const NAMES = {
    "0,0": "s", "1,1": "p_x", "1,-1": "p_y", "1,0": "p_z",
    "2,-2": "d_{xy}", "2,-1": "d_{yz}", "2,0": "d_{z^2}", "2,1": "d_{xz}", "2,2": "d_{x^2-y^2}",
  };
  const name = (n, l, m) => n + (NAMES[l + "," + m] || "spdfgh"[l] + "_{" + m + "}");
  const extentFor = (n) => [0, 4.5, 10, 19, 30, 44][n] || 60;

  const hex = (s) => {
    s = s.trim();
    if (s.startsWith("#")) {
      if (s.length === 4) s = "#" + [...s.slice(1)].map((c) => c + c).join("");
      return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    }
    const m = s.match(/\d+(\.\d+)?/g);
    return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
  };
  const palette = () => ({ pos: hex(window.cssVar("--pos")), neg: hex(window.cssVar("--neg")), bg: hex(window.cssVar("--paper")), ink: window.cssVar("--ink-3") });

  // Draw f (a function of x, y, z) on a canvas.
  // opts: { mode: "slice" | "cloud", plane: "xy" | "xz", extent, az, el, samples, tripod }
  function draw(canvas, f, opts) {
    const W = canvas.width, H = canvas.height, L = opts.extent, ctx = canvas.getContext("2d");
    const img = ctx.createImageData(W, H), d = img.data, P = palette();
    const val = new Float32Array(W * H), sgn = new Float32Array(W * H);
    let max = 0, u, v, c;
    if (opts.mode === "cloud") {
      const az = ((opts.az ?? 25) * Math.PI) / 180, el = ((opts.el ?? 20) * Math.PI) / 180;
      c = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
      u = [-Math.sin(az), Math.cos(az), 0];
      v = [c[1] * u[2] - c[2] * u[1], c[2] * u[0] - c[0] * u[2], c[0] * u[1] - c[1] * u[0]];
    } else {
      u = [1, 0, 0];
      v = opts.plane === "xz" ? [0, 0, 1] : [0, 1, 0];
    }
    const S = opts.samples || 48;
    for (let j = 0; j < H; j++) {
      const b = L * (1 - (2 * (j + 0.5)) / H);
      for (let i = 0; i < W; i++) {
        const a = L * ((2 * (i + 0.5)) / W - 1);
        const k = j * W + i;
        if (opts.mode === "cloud") {
          let pos = 0, neg = 0;
          for (let s = 0; s < S; s++) {
            const t = L * ((2 * (s + 0.5)) / S - 1);
            const x = a * u[0] + b * v[0] + t * c[0], y = a * u[1] + b * v[1] + t * c[1], z = a * u[2] + b * v[2] + t * c[2];
            const w = f(x, y, z), w2 = w * w;
            if (w > 0) pos += w2; else neg += w2;
          }
          val[k] = pos + neg;
          sgn[k] = pos + neg > 0 ? pos / (pos + neg) : 0.5;
        } else {
          const w = f(a * u[0] + b * v[0], a * u[1] + b * v[1], a * u[2] + b * v[2]);
          val[k] = Math.abs(w);
          sgn[k] = w >= 0 ? 1 : 0;
        }
        if (val[k] > max) max = val[k];
      }
    }
    const gamma = opts.mode === "cloud" ? 0.55 : 0.7;
    for (let k = 0; k < W * H; k++) {
      const a = max > 0 ? Math.pow(val[k] / max, gamma) : 0, s = sgn[k];
      for (let ch = 0; ch < 3; ch++) {
        const col = s * P.pos[ch] + (1 - s) * P.neg[ch];
        d[4 * k + ch] = P.bg[ch] * (1 - a) + col * a;
      }
      d[4 * k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    if (opts.tripod !== false) {
      const o = [W * 0.13, H * 0.87], len = W * 0.08;
      ctx.font = `${Math.round(W * 0.06)}px sans-serif`;
      ctx.lineWidth = Math.max(1, W / 200);
      ctx.strokeStyle = ctx.fillStyle = P.ink;
      [["x", [1, 0, 0]], ["y", [0, 1, 0]], ["z", [0, 0, 1]]].forEach(([lab, e]) => {
        const px = e[0] * u[0] + e[1] * u[1] + e[2] * u[2], py = e[0] * v[0] + e[1] * v[1] + e[2] * v[2];
        if (Math.hypot(px, py) < 0.15) return;
        ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(o[0] + px * len, o[1] - py * len); ctx.stroke();
        ctx.fillText(lab, o[0] + px * len * 1.35 - W * 0.015, o[1] - py * len * 1.35 + W * 0.02);
      });
    }
  }
  window.Hydrogen = { orbital, draw, name, extentFor, laguerre, legendre, fact };

  // Render lazily when a canvas scrolls into view, and again when the theme changes.
  function lazy(el, fn) {
    let shown = false;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting) && !shown) { shown = true; io.disconnect(); fn(); }
    }, { rootMargin: "300px" });
    io.observe(el);
    window.addEventListener("themechange", () => { if (shown) fn(); });
  }

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};

  window.BOOK_TOOLS["orbital-rotate"] = function (root) {
    root.innerHTML = `
      <div class="split">
        <canvas width="300" height="300" style="width:300px;max-width:100%;border-radius:8px"></canvas>
        <div>
          <div class="tool-row"><label>rotation angle \\(\\alpha\\) about the \\(z\\) axis
            <input type="range" min="0" max="360" value="30" step="1" data-role="a"></label></div>
          <div class="tool-out" data-role="out"></div>
        </div>
      </div>`;
    window.renderMath(root);
    const cv = root.querySelector("canvas"), out = root.querySelector('[data-role="out"]'), slider = root.querySelector("input");
    const px = orbital(2, 1, 1), py = orbital(2, 1, -1);
    const render = () => {
      const a = (Number(slider.value) * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
      draw(cv, (x, y, z) => ca * px(x, y, z) + sa * py(x, y, z), { mode: "slice", plane: "xy", extent: 9, tripod: true });
      out.innerHTML = `<p>\\(\\alpha = ${slider.value}^\\circ\\)</p>
        <p>\\(${ca.toFixed(2)}\\,\\psi_{2p_x} ${sa < 0 ? "-" : "+"} ${Math.abs(sa).toFixed(2)}\\,\\psi_{2p_y}\\)</p>
        <p>This is \\(\\psi_{2p_x}\\) rotated by \\(\\alpha\\). It still has energy \\(E_2 = -13.6\\ \\text{eV}/2^2 = -3.40\\ \\text{eV}\\).</p>
        <p class="muted">Slice through the \\(xy\\)-plane. Blue: \\(\\psi>0\\); orange: \\(\\psi<0\\).</p>`;
      window.renderMath(out);
    };
    slider.oninput = render;
    lazy(cv, render);
  };

})();


;

// 3D hydrogen orbital viewer. A WebGL2 fragment shader ray-marches the exact wavefunction.
//   data-tool="orbital-3d"  optional data-n, data-l, data-m, data-basis ("real" | "complex"), data-nmax
// Needs orbitals.js (window.Hydrogen). Units: Bohr radius a0 = 1.
// Complex states: ψ_nlm = N R_nl(r) P_l^|m|(cos θ) e^{imφ} (no Condon–Shortley phase).
// Real states: √2 cos(mφ) for m > 0 and √2 sin(|m|φ) for m < 0 in place of e^{imφ}.
// The surface drawn is |ψ|² = c, with c chosen so that the region inside holds a chosen fraction of the probability.
(function () {
  const { laguerre, legendre, fact } = window.Hydrogen;
  const LETTERS = "spdfghi";
  const FOV = (28 * Math.PI) / 180, TAN = Math.tan(FOV / 2);
  const REAL_NAMES = {
    "1,1": "p_x", "1,-1": "p_y", "1,0": "p_z",
    "2,0": "d_{z^2}", "2,1": "d_{xz}", "2,-1": "d_{yz}", "2,2": "d_{x^2-y^2}", "2,-2": "d_{xy}",
    "3,0": "f_{z^3}", "3,1": "f_{xz^2}", "3,-1": "f_{yz^2}", "3,2": "f_{z(x^2-y^2)}", "3,-2": "f_{xyz}",
    "3,3": "f_{x(x^2-3y^2)}", "3,-3": "f_{y(3x^2-y^2)}",
  };
  const sgn = (m) => (m > 0 ? "+" + m : String(m));
  const fix = (x, d = 1) => x.toFixed(d).replace("-", "−");
  function label(n, l, m, basis) {
    if (l === 0) return n + "s";
    if (basis === "real") return n + (REAL_NAMES[l + "," + m] || LETTERS[l] + "_{" + sgn(m) + "}");
    return n + LETTERS[l] + "_{" + sgn(m) + "}";
  }

  // ---------- exact wavefunction pieces ----------
  function norms(n, l, m, basis) {
    const am = Math.abs(m);
    const Nr = Math.sqrt((Math.pow(2 / n, 3) * fact(n - l - 1)) / (2 * n * fact(n + l)));
    const Ny = Math.sqrt(((2 * l + 1) / (4 * Math.PI)) * (fact(l - am) / fact(l + am))) * (basis === "real" && m !== 0 ? Math.SQRT2 : 1);
    return { Nr, Ny };
  }
  const Rnl = (n, l, r) => { const rho = (2 * r) / n; return Math.exp(-rho / 2) * Math.pow(rho, l) * laguerre(n - l - 1, 2 * l + 1, rho); };

  function bisect(f, a, b) {
    let fa = f(a);
    for (let i = 0; i < 60; i++) { const c = 0.5 * (a + b), fc = f(c); if (fa * fc <= 0) b = c; else { a = c; fa = fc; } }
    return 0.5 * (a + b);
  }

  const radCache = new Map();
  function radialInfo(n, l) {
    const key = n + "," + l;
    if (radCache.has(key)) return radCache.get(key);
    const { Nr } = norms(n, l, 0, "complex");
    const rMax = 4 * n * n + 8 * n + 12, N = 4000, dr = rMax / N;
    const P = new Float64Array(N + 1), cum = new Float64Array(N + 1);
    let tot = 0, peak = 0;
    for (let i = 0; i <= N; i++) {
      const r = i * dr, R = Nr * Rnl(n, l, r);
      P[i] = r * r * R * R;
      if (i) tot += 0.5 * (P[i] + P[i - 1]) * dr;
      cum[i] = tot;
      if (P[i] > P[peak]) peak = i;
    }
    const at = (q) => { for (let i = 0; i <= N; i++) if (cum[i] >= q * tot) return i * dr; return rMax; };
    const nodes = [], k = n - l - 1, a = 2 * l + 1, L = (r) => laguerre(k, a, (2 * r) / n);
    for (let i = 1; i <= N && nodes.length < k; i++) {
      if (L((i - 1) * dr) * L(i * dr) < 0) nodes.push(bisect(L, (i - 1) * dr, i * dr));
    }
    const info = { Nr, r999: at(0.999), r9999: at(0.9999), nodes, peak: peak * dr, mean: (3 * n * n - l * (l + 1)) / 2 };
    radCache.set(key, info);
    return info;
  }

  // Threshold c such that {|ψ|² > c} holds the fraction `frac` of the probability, plus the
  // largest radius of that surface. Sampled on a separable (r, cos θ, φ) grid with a log histogram.
  const statCache = new Map();
  function stats(n, l, am, real, frac) {
    real = real && am > 0;
    const key = [n, l, am, real, frac].join();
    if (statCache.has(key)) return statCache.get(key);
    const rad = radialInfo(n, l), { Nr, Ny } = norms(n, l, am, real ? "real" : "complex");
    const NR = 240, NT = 60 + 8 * l, NP = real ? 24 : 1, rTop = rad.r9999, h = rTop / NR;
    const lr = new Float64Array(NR), wr = new Float64Array(NR), lt = new Float64Array(NT), lp = new Float64Array(NP);
    for (let i = 0; i < NR; i++) {
      const r = (i + 0.5) * h, R = Nr * Rnl(n, l, r);
      lr[i] = R === 0 ? -Infinity : Math.log(R * R); wr[i] = r * r;
    }
    for (let j = 0; j < NT; j++) {
      const Y = Ny * legendre(l, am, -1 + ((j + 0.5) * 2) / NT);
      lt[j] = Y === 0 ? -Infinity : Math.log(Y * Y);
    }
    for (let k = 0; k < NP; k++) { const f = real ? Math.cos(((k + 0.5) * Math.PI) / NP) : 1; lp[k] = Math.log(f * f); }
    const mxr = Math.max(...lr), mxt = Math.max(...lt), mxp = Math.max(...lp), top = mxr + mxt + mxp;
    const B = 3000, lo = top - 36, bw = (top - lo) / B, mass = new Float64Array(B);
    for (let i = 0; i < NR; i++) {
      if (lr[i] === -Infinity) continue;
      for (let j = 0; j < NT; j++) {
        const a = lr[i] + lt[j];
        if (!(a + mxp >= lo)) continue;
        for (let k = 0; k < NP; k++) {
          const v = a + lp[k];
          if (!(v >= lo)) continue;
          mass[Math.min(B - 1, Math.floor((v - lo) / bw))] += Math.exp(v - top) * wr[i];
        }
      }
    }
    let total = 0;
    for (let b = 0; b < B; b++) total += mass[b];
    let acc = 0, lc = lo;
    for (let b = B - 1; b >= 0; b--) {
      if (acc + mass[b] >= frac * total) { lc = lo + (b + 1 - (frac * total - acc) / mass[b]) * bw; break; }
      acc += mass[b];
    }
    const angMax = mxt + mxp, edge = (level) => {
      for (let i = 1200; i > 0; i--) {
        const r = (i / 1200) * rTop, R = Nr * Rnl(n, l, r);
        if (R !== 0 && Math.log(R * R) + angMax >= level) return r;
      }
      return rTop;
    };
    const s = { c: Math.exp(lc), rSurf: edge(lc), rCloud: edge(lc - Math.log(200)) };
    statCache.set(key, s);
    return s;
  }
  // Camera framing for a whole multiplet (n, l), so that turning between its members keeps the scale.
  const frame = (n, l, real) => {
    let F = 0;
    for (let am = 0; am <= l; am++) F = Math.max(F, stats(n, l, am, real, 0.9).rSurf);
    return 1.25 * F;
  };

  // ---------- exact polynomials for the formula ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const binom = (n, k) => (k < 0 || k > n ? 0 : Math.round(fact(n) / (fact(k) * fact(n - k))));
  const reduce = (cs) => { const g = cs.reduce((g, c) => gcd(g, c), 0) || 1; return cs.map((c) => c / g); };
  // k! L_k^a(ρ), coefficients of ρ^i
  const lagRho = (k, a) => [...Array(k + 1)].map((_, i) => (i % 2 ? -1 : 1) * binom(k + a, k - i) * (fact(k) / fact(i)));
  // d^{l+m}/dx^{l+m} (x²−1)^l, coefficients of x^j; P_l^m(x) is a positive multiple of (1−x²)^{m/2} times this
  function legQ(l, m) {
    const D = l + m, q = new Array(l - m + 1).fill(0);
    for (let k = 0; k <= l; k++) {
      if (2 * k < D) continue;
      q[2 * k - D] += ((l - k) % 2 ? -1 : 1) * binom(l, k) * (fact(2 * k) / fact(2 * k - D));
    }
    return q;
  }
  const pw = (v, e) => (e === 0 ? "" : e === 1 ? v : `${v}^{${e}}`);
  const pwTrig = (f, e) => (e === 0 ? "" : e === 1 ? `\\${f}\\theta` : `\\${f}^{${e}}\\theta`);
  function polyTex(terms) {
    terms = terms.filter(([c]) => c !== 0);
    return terms.map(([c, mono], i) => {
      const a = Math.abs(c), body = mono ? (a === 1 ? "" : a) + mono : String(a);
      return (c < 0 ? (i ? " - " : "-") : i ? " + " : "") + body;
    }).join("");
  }
  const factorTex = (terms) => {
    terms = terms.filter(([c]) => c !== 0);
    if (terms.length === 1 && terms[0][0] === 1) return terms[0][1];
    return "(" + polyTex(terms) + ")";
  };
  function formulaTex(n, l, m, basis) {
    const am = Math.abs(m), k = n - l - 1, a = 2 * l + 1;
    const inR = reduce(lagRho(k, a).map((c, i) => c * 2 ** i * n ** (k - i)));
    const useRho = Math.max(...inR.map(Math.abs)) > 99999, v = useRho ? "\\rho" : "r";
    const lag = useRho ? reduce(lagRho(k, a)) : inR;
    const lagTex = k === 0 ? "" : factorTex(lag.map((c, i) => [c, pw(v, i)]));
    const expTex = useRho ? "e^{-\\rho/2}" : n === 1 ? "e^{-r}" : `e^{-r/${n}}`;
    const tail = useRho ? `,\\quad \\rho = 2r/${n}` : "";
    const Q = reduce(legQ(l, am));
    if (basis === "real" || m === 0) {
      const zr = Q.map((q, j) => [q, pw("z", j) + pw("r", l - am - j)]).reverse();
      const xy = [];
      for (let kk = 0; kk <= am; kk++) {
        const even = kk % 2 === 0;
        if ((m >= 0) !== even) continue;
        const s = even ? (kk / 2) % 2 ? -1 : 1 : ((kk - 1) / 2) % 2 ? -1 : 1;
        xy.push([s * binom(am, kk), pw("x", am - kk) + pw("y", kk)]);
      }
      const xyR = reduce(xy.map((t) => t[0])).map((c, i) => [c, xy[i][1]]);
      const parts = [am ? xyR : null, zr].filter((t) => t && !(t.length === 1 && t[0][1] === ""))
        .map(factorTex).sort((p, q) => (p[0] === "(") - (q[0] === "("));
      const pre = lagTex + parts.join("");
      return `\\psi \\propto ${pre}${pre ? "\\," : ""}${expTex}${tail}`;
    }
    const cosT = Q.map((q, j) => [q, pwTrig("cos", j)]).reverse();
    const qTex = cosT.filter(([c]) => c).length === 1 && cosT.find(([c]) => c)[1] === "" ? "" : factorTex(cosT);
    const rl = pw(v, l), ph = `e^{${m < 0 ? "-" : ""}${am === 1 ? "" : am}i\\varphi}`;
    return `\\psi \\propto ${lagTex}${rl}\\,${expTex}\\,${pwTrig("sin", am)}${qTex}\\,${ph}${tail}`;
  }

  // ---------- nodes ----------
  function angularNodes(l, m, basis) {
    const am = Math.abs(m), Q = legQ(l, am), roots = [], N = 4000;
    const f = (x) => Q.reduce((s, q, j) => s + q * x ** j, 0);
    for (let i = 0; i + 1 < N; i++) {
      const a = -1 + (2 * (i + 0.5)) / N, b = -1 + (2 * (i + 1.5)) / N;
      if (f(a) * f(b) < 0) roots.push(bisect(f, a, b));
    }
    const out = [];
    roots.map((x) => (Math.acos(x) * 180) / Math.PI).sort((a, b) => a - b).forEach((t) => {
      out.push(Math.abs(t - 90) < 1e-6 ? "the \\(xy\\)-plane" : `a cone at \\(\\theta = ${t.toFixed(1)}^\\circ\\)`);
    });
    if (am && (basis === "real" || m === 0)) {
      for (let k = 0; k < am; k++) {
        const phi = (((m > 0 ? 2 * k + 1 : 2 * k) * 90) / am) % 180;
        out.push(Math.abs(phi) < 1e-6 ? "the \\(xz\\)-plane" : Math.abs(phi - 90) < 1e-6 ? "the \\(yz\\)-plane"
          : `the vertical plane at \\(\\varphi = ${+phi.toFixed(1)}^\\circ\\)`);
      }
    }
    return out;
  }

  // ---------- colours ----------
  const parse = (s) => {
    s = (s || "").trim();
    if (s.startsWith("#")) {
      if (s.length === 4) s = "#" + [...s.slice(1)].map((c) => c + c).join("");
      return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
    }
    const m = s.match(/\d+(\.\d+)?/g);
    return m ? m.slice(0, 3).map((x) => x / 255) : [0.5, 0.5, 0.5];
  };
  const palette = () => ({
    pos: parse(window.cssVar("--pos")), neg: parse(window.cssVar("--neg")), axis: parse(window.cssVar("--ink-3")),
    ink: window.cssVar("--ink-2"), ink3: window.cssVar("--ink-3"), sans: window.cssVar("--sans") || "sans-serif",
    accent: window.cssVar("--accent"), soft: window.cssVar("--accent-soft"),
  });
  function hueRGB(a) {
    const h = ((((210 + (a * 180) / Math.PI) % 360) + 360) % 360) / 60;
    return [0, 4, 2].map((o) => {
      const k = Math.min(Math.max(Math.abs(((h + o) % 6) - 3) - 1, 0), 1);
      return Math.round(255 * 0.95 * (1 - 0.78 + 0.78 * k));
    });
  }

  // ---------- WebGL2 renderer (one per page, drawn into 2D canvases) ----------
  const VS = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const FS = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform vec3 uCam, uF, uR, uU; uniform float uTan;
uniform int uN, uL, uM, uBasis, uMode, uCut, uSteps;
uniform float uNorm, uBound, uGain, uAxisLen, uAxisOn;
uniform vec3 uPos, uNeg, uAxisCol;
out vec4 outColor;
float lag(int k, float a, float x) {
  if (k == 0) return 1.0;
  float L0 = 1.0, L1 = 1.0 + a - x;
  for (int j = 1; j < k; j++) { float L2 = ((2.0 * float(j) + 1.0 + a - x) * L1 - (float(j) + a) * L0) / float(j + 1); L0 = L1; L1 = L2; }
  return L1;
}
float leg(int l, int m, float x) {
  float pmm = 1.0;
  if (m > 0) { float s = sqrt(max(0.0, (1.0 - x) * (1.0 + x))), f = 1.0; for (int i = 1; i <= m; i++) { pmm *= f * s; f += 2.0; } }
  if (l == m) return pmm;
  float pm1 = x * (2.0 * float(m) + 1.0) * pmm;
  if (l == m + 1) return pm1;
  float pll = 0.0;
  for (int ll = m + 2; ll <= l; ll++) { pll = ((2.0 * float(ll) - 1.0) * x * pm1 - float(ll + m - 1) * pmm) / float(ll - m); pmm = pm1; pm1 = pll; }
  return pll;
}
float amp(vec3 p) {
  float r = length(p), rho = 2.0 * r / float(uN);
  float R = exp(-0.5 * rho) * lag(uN - uL - 1, float(2 * uL + 1), rho);
  for (int i = 0; i < uL; i++) R *= rho;
  float ct = r > 1e-6 ? clamp(p.z / r, -1.0, 1.0) : 1.0;
  return uNorm * R * leg(uL, abs(uM), ct);
}
float phi(vec3 p) { return (p.x == 0.0 && p.y == 0.0) ? 0.0 : float(abs(uM)) * atan(p.y, p.x); }
float dens(vec3 p) {
  float A = amp(p);
  if (uBasis == 1 && uM != 0) { float f = uM > 0 ? cos(phi(p)) : sin(phi(p)); A *= f; }
  return A * A;
}
vec3 hue(float a) {
  float h = fract((210.0 + degrees(a)) / 360.0);
  vec3 k = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return 0.95 * mix(vec3(1.0), k, 0.78);
}
vec3 colourAt(vec3 p) {
  float A = amp(p);
  if (uBasis == 1) { if (uM != 0) A *= uM > 0 ? cos(phi(p)) : sin(phi(p)); return A >= 0.0 ? uPos : uNeg; }
  float ph = uM < 0 ? -phi(p) : phi(p);
  return hue(atan(A * sin(ph), A * cos(ph)));
}
bool clipped(vec3 p) {
  if (uCut == 1) return p.x > 0.0 && p.y > 0.0;
  if (uCut == 2) return dot(p, -uF) > 0.0;
  return false;
}
vec3 shade(vec3 base, vec3 N, vec3 V) {
  vec3 L = normalize(-uF + 0.75 * uU - 0.55 * uR);
  float diff = max(dot(N, L), 0.0), spec = pow(max(dot(N, normalize(L + V)), 0.0), 48.0);
  return base * (0.34 + 0.66 * diff) + 0.25 * spec;
}
void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uRes) / uRes.y;
  vec3 d = normalize(uF + (uv.x * uR + uv.y * uU) * uTan), ro = uCam;
  float tA = 1e9, cA = 0.0;
  if (uAxisOn > 0.5) {
    float pix = 2.0 * uTan / uRes.y;
    for (int k = 0; k < 3; k++) {
      vec3 e = k == 0 ? vec3(1.0, 0.0, 0.0) : k == 1 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
      float b = dot(d, e), dd = dot(d, ro), ee = dot(e, ro), den = 1.0 - b * b;
      if (den < 1e-6) continue;
      float sc = (b * ee - dd) / den, tc = (ee - b * dd) / den;
      if (sc <= 0.0 || abs(tc) > uAxisLen) continue;
      if (tc < 0.0 && fract(-tc / (uAxisLen * 0.05)) < 0.45) continue;
      float dist = length(ro + d * sc - e * tc), w = pix * sc;
      float cov = clamp((0.75 * w - dist) / w + 0.5, 0.0, 1.0);
      if (cov > 0.0 && sc < tA) { tA = sc; cA = cov * (tc < 0.0 ? 0.55 : 0.9); }
    }
  }
  vec4 col = vec4(0.0);
  float tHit = 1e9;
  float b = dot(ro, d), c = dot(ro, ro) - uBound * uBound, disc = b * b - c;
  if (disc > 0.0) {
    float s = sqrt(disc), t0 = max(-b - s, 0.0), t1 = -b + s, dt = 2.0 * uBound / float(uSteps);
    if (uMode == 0) {
      float tp = t0; bool pc = false;
      for (int i = 0; i < 4096; i++) {
        float t = t0 + float(i) * dt;
        if (t > t1) break;
        vec3 p = ro + d * t;
        bool cl = clipped(p);
        if (!cl && dens(p) > 1.0) {
          float lo = tp, hi = t; bool face = false;
          if (i == 0) { lo = t; }
          else if (pc) {
            for (int j = 0; j < 10; j++) { float mid = 0.5 * (lo + hi); if (clipped(ro + d * mid)) lo = mid; else hi = mid; }
            if (dens(ro + d * hi) > 1.0) face = true; else { lo = hi; hi = t; }
          }
          vec3 N, hp;
          if (face || i == 0) {
            hp = ro + d * hi;
            N = uCut == 2 ? -uF : (abs(hp.x) < abs(hp.y) ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0));
            if (i == 0) N = -d;
            float k = clamp(log(dens(hp)) / log(40.0), 0.0, 1.0);
            col = vec4(shade(colourAt(hp), N, -d) * (0.6 + 0.4 * k), 1.0);
          } else {
            for (int j = 0; j < 8; j++) { float mid = 0.5 * (lo + hi); if (dens(ro + d * mid) > 1.0) hi = mid; else lo = mid; }
            hp = ro + d * hi;
            float h = uBound * 0.0015;
            vec3 g = vec3(dens(hp + vec3(h, 0, 0)) - dens(hp - vec3(h, 0, 0)), dens(hp + vec3(0, h, 0)) - dens(hp - vec3(0, h, 0)),
                          dens(hp + vec3(0, 0, h)) - dens(hp - vec3(0, 0, h)));
            N = length(g) > 0.0 ? -normalize(g) : -d;
            col = vec4(shade(colourAt(hp), N, -d), 1.0);
          }
          tHit = hi;
          break;
        }
        pc = cl; tp = t;
      }
      if (tA < tHit) col = vec4(uAxisCol * cA + col.rgb * (1.0 - cA), cA + col.a * (1.0 - cA));
    } else {
      float T = 1.0, TA = -1.0;
      vec3 acc = vec3(0.0);
      float jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      for (int i = 0; i < 4096; i++) {
        float t = t0 + (float(i) + jit) * dt;
        if (t > t1) break;
        if (TA < 0.0 && t > tA) TA = T;
        vec3 p = ro + d * t;
        if (clipped(p)) continue;
        float D = dens(p);
        float a = 1.0 - exp(-uGain * pow(D, 0.7) * dt / uBound);
        if (a > 1e-4) { acc += T * a * colourAt(p); T *= 1.0 - a; if (T < 0.01) break; }
      }
      if (TA < 0.0) TA = tA < 1e8 ? T : 0.0;
      col = vec4(acc + TA * cA * uAxisCol, min(1.0, 1.0 - T + TA * cA));
    }
  } else if (cA > 0.0) col = vec4(uAxisCol * cA, cA);
  outColor = col;
}`;

  let shared;
  function renderer() {
    if (shared !== undefined) return shared;
    const cv = document.createElement("canvas");
    const gl = cv.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return (shared = null);
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    const U = {};
    ["uRes", "uCam", "uF", "uR", "uU", "uTan", "uN", "uL", "uM", "uBasis", "uMode", "uCut", "uSteps", "uNorm", "uBound",
      "uGain", "uAxisLen", "uAxisOn", "uPos", "uNeg", "uAxisCol"].forEach((u) => (U[u] = gl.getUniformLocation(prog, u)));
    const vao = gl.createVertexArray();
    shared = {
      // Render into the 2D context `ctx` (canvas size w×h device pixels).
      draw(p, ctx, w, h) {
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog); gl.bindVertexArray(vao);
        gl.uniform2f(U.uRes, w, h);
        gl.uniform3fv(U.uCam, p.cam.cam); gl.uniform3fv(U.uF, p.cam.f); gl.uniform3fv(U.uR, p.cam.r); gl.uniform3fv(U.uU, p.cam.u);
        gl.uniform1f(U.uTan, TAN);
        gl.uniform1i(U.uN, p.n); gl.uniform1i(U.uL, p.l); gl.uniform1i(U.uM, p.m);
        gl.uniform1i(U.uBasis, p.real ? 1 : 0); gl.uniform1i(U.uMode, p.cloud ? 1 : 0); gl.uniform1i(U.uCut, p.cut);
        gl.uniform1i(U.uSteps, p.steps);
        gl.uniform1f(U.uNorm, p.norm); gl.uniform1f(U.uBound, p.bound); gl.uniform1f(U.uGain, p.gain);
        gl.uniform1f(U.uAxisLen, p.axisLen); gl.uniform1f(U.uAxisOn, p.axes ? 1 : 0);
        gl.uniform3fv(U.uPos, p.pal.pos); gl.uniform3fv(U.uNeg, p.pal.neg); gl.uniform3fv(U.uAxisCol, p.pal.axis);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height);
      },
    };
    return shared;
  }

  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const s = Math.hypot(...a); return a.map((x) => x / s); };
  function camera(az, el, F, zoom) {
    const A = (az * Math.PI) / 180, E = (el * Math.PI) / 180, D = F / Math.sin(FOV / 2) / zoom;
    const dir = [Math.cos(E) * Math.cos(A), Math.cos(E) * Math.sin(A), Math.sin(E)];
    const f = dir.map((v) => -v), r = unit(cross(f, [0, 0, 1])), u = cross(r, f);
    return { cam: dir.map((v) => v * D), f, r, u, D };
  }
  // Pixel position (in a W×H canvas) of a point in space.
  function project(cam, p, W, H) {
    const rel = sub(p, cam.cam), z = dot(rel, cam.f);
    return [W / 2 + ((dot(rel, cam.r) / (z * TAN)) * H) / 2, H / 2 - ((dot(rel, cam.u) / (z * TAN)) * H) / 2];
  }

  function orbitalParams(n, l, m, view) {
    const real = view.basis === "real", am = Math.abs(m);
    const s = stats(n, l, am, real, view.frac / 100), { Nr, Ny } = norms(n, l, m, view.basis);
    const F = frame(n, l, real), cloud = view.mode === "cloud";
    return {
      n, l, m, real, cloud, cut: view.cut, F,
      norm: (Nr * Ny) / Math.sqrt(s.c),
      bound: (cloud ? s.rCloud : s.rSurf) * 1.03,
      steps: Math.round((view.thumb ? 110 : 150) + 40 * n + 8 * l),
      gain: 2.2, axisLen: F * 0.98,
    };
  }

  // ---------- the tool ----------
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["orbital-3d"] = function (root) {
    const ds = root.dataset, nmax = +(ds.nmax || 7);
    const st = {
      n: +(ds.n || 3), l: +(ds.l || 2), m: +(ds.m || 1), basis: ds.basis || "real",
      mode: "surface", cut: 0, frac: 90, az: 30, el: 20, zoom: 1, spin: false,
    };
    root.classList.add("orb3d-root");
    root.innerHTML = `
      <div class="orb3d">
        <div class="orb3d-view">
          <canvas class="orb3d-main" width="600" height="600" tabindex="0"
            aria-label="Hydrogen orbital in 3D. Drag or use the arrow keys to turn it."></canvas>
          <div class="orb3d-zoom">
            <button class="btn" type="button" data-act="zin" title="zoom in">+</button>
            <button class="btn" type="button" data-act="zout" title="zoom out">−</button>
            <button class="btn" type="button" data-act="reset" title="reset the view">⟲</button>
          </div>
        </div>
        <div class="orb3d-side">
          <div class="orb3d-ctl">
            <span>\\(n\\)</span><div class="seg" data-role="n"></div>
            <span>\\(\\ell\\)</span><div class="seg" data-role="l"></div>
            <span>\\(m\\)</span><div class="seg" data-role="m"></div>
            <span>basis</span><div class="seg" data-role="basis">
              <button class="btn" type="button" value="complex" title="states with definite L_z = mħ">complex \\(\\ket{n\\,\\ell\\,m}\\)</button>
              <button class="btn" type="button" value="real" title="the real combinations used in chemistry">real</button></div>
            <span>show</span><div class="seg" data-role="mode">
              <button class="btn" type="button" value="surface">surface</button>
              <button class="btn" type="button" value="cloud">cloud</button></div>
            <span>cut</span><div class="seg" data-role="cut">
              <button class="btn" type="button" value="0">none</button>
              <button class="btn" type="button" value="1" title="remove the quarter x > 0, y > 0">quarter</button>
              <button class="btn" type="button" value="2" title="remove the half nearest to you">front half</button></div>
            <span>surface</span><div><input type="range" min="50" max="98" step="1" value="90" data-role="frac">
              <span data-role="fracv"></span></div>
            <span></span><div class="seg"><button class="btn" type="button" data-act="spin">spin</button></div>
          </div>
          <div class="orb3d-info" data-role="info"></div>
        </div>
      </div>
      <div class="orb3d-shell" data-role="shell"></div>`;
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const cv = root.querySelector(".orb3d-main"), ctx = cv.getContext("2d");
    const view = root.querySelector(".orb3d-view");
    window.renderMath(root.querySelector(".orb3d-ctl"));
    let R = null, glError = "";
    try { R = renderer(); } catch (e) { glError = e.message; console.error(e); }
    let pal = palette(), hint = true;

    // ----- controls -----
    const seg = (role, items, on) => {
      q(role).innerHTML = items.map(([v, html, dis, title]) =>
        `<button class="btn${String(v) === String(on) ? " on" : ""}" type="button" value="${v}"${dis ? " disabled" : ""}${title ? ` title="${title}"` : ""}>${html}</button>`).join("");
    };
    function buildButtons() {
      seg("n", [...Array(nmax)].map((_, i) => [i + 1, i + 1]), st.n);
      seg("l", [...Array(nmax)].map((_, l) => [l, `${l}<span class="muted"> ${LETTERS[l]}</span>`, l >= st.n, `ℓ = ${l}`]), st.l);
      const ms = [];
      for (let m = -st.l; m <= st.l; m++) {
        const tex = st.basis === "real" && REAL_NAMES[st.l + "," + m] ? `\\(${REAL_NAMES[st.l + "," + m]}\\)` : sgn(m).replace("-", "−");
        ms.push([m, tex, false, st.basis === "real" && m ? (m > 0 ? `cos ${m}φ` : `sin ${-m}φ`) : `m = ${m}`]);
      }
      seg("m", ms, st.m);
      root.querySelectorAll('[data-role="basis"] button').forEach((b) => b.classList.toggle("on", b.value === st.basis));
      root.querySelectorAll('[data-role="mode"] button').forEach((b) => b.classList.toggle("on", b.value === st.mode));
      root.querySelectorAll('[data-role="cut"] button').forEach((b) => b.classList.toggle("on", +b.value === st.cut));
      root.querySelector('[data-act="spin"]').classList.toggle("on", st.spin);
      q("fracv").textContent = `encloses ${st.frac}% of the probability`;
      window.renderMath(q("m"));
    }

    // ----- info panel -----
    function info() {
      const { n, l, m, basis } = st, am = Math.abs(m), real = basis === "real" || m === 0, rad = radialInfo(n, l);
      const E = -13.6057 / (n * n), name = label(n, l, m, basis);
      const head = real ? `\\(${name}\\)` : `\\(${name}\\) <span class="muted">=</span> \\(\\ket{${n},${l},${sgn(m)}}\\)`;
      let qn = `\\(n=${n}\\), \\(\\ell=${l}\\) (\\(${LETTERS[l]}\\)), \\(m=${sgn(m)}\\)`;
      if (basis === "real" && m) {
        qn = `\\(n=${n}\\), \\(\\ell=${l}\\), \\(|m|=${am}\\). An equal mix of \\(m=\\pm${am}\\): \\(${m > 0 ? `\\tfrac{1}{\\sqrt2}(\\psi_{${n}${l}${am}}+\\psi_{${n}${l},-${am}})`
          : `\\tfrac{1}{i\\sqrt2}(\\psi_{${n}${l}${am}}-\\psi_{${n}${l},-${am}})`}\\)`;
      }
      const Lz = real && m ? `\\(L_z\\) has no definite value: a measurement gives \\(+${am === 1 ? "" : am}\\hbar\\) or \\(-${am === 1 ? "" : am}\\hbar\\), each with probability \\(\\tfrac12\\).`
        : `\\(L_z = m\\hbar = ${m === 0 ? "0" : (m < 0 ? "-" : "+") + (am === 1 ? "" : am) + "\\hbar"}\\).`;
      const nodesR = rad.nodes.length ? `${rad.nodes.length === 1 ? "a sphere" : rad.nodes.length + " spheres"} at \\(r = ${rad.nodes.map((r) => r.toFixed(2)).join(",\\ ")}\\,a_0\\)` : "none";
      const ang = angularNodes(l, m, basis);
      const nodesA = real
        ? (ang.length ? ang.join("; ") : "none")
        : `${ang.length ? ang.join("; ") : "no nodal surface"}. In place of the \\(|m| = ${am}\\) nodal plane${am > 1 ? "s" : ""} of the real orbitals, the phase of \\(\\psi\\) winds ${am === 1 ? "once" : am + " times"} around the \\(z\\) axis, which is a nodal line.`;
      q("info").innerHTML = `
        <p class="orb3d-title">${head}</p>
        <dl>
          <dt>quantum numbers</dt><dd>${qn}</dd>
          <dt>energy</dt><dd>\\(E_{${n}} = -13.6\\ \\text{eV}/${n}^2 = ${E.toFixed(2)}\\ \\text{eV}\\), shared by all \\(n^2 = ${n * n}\\) states of the shell.</dd>
          <dt>angular momentum</dt><dd>\\(L^2 = \\ell(\\ell+1)\\hbar^2 = ${l * (l + 1)}\\hbar^2\\). ${Lz}</dd>
          <dt>symmetry</dt><dd>One of the \\(2\\ell+1 = ${2 * l + 1}\\) states of the irreducible representation \\(D^{(${l})}\\) of \\(\\SO(3)\\). Parity \\((-1)^\\ell = ${l % 2 ? "-1" : "+1"}\\): \\(\\psi(-\\vec x) = ${l % 2 ? "-" : ""}\\psi(\\vec x)\\).</dd>
          <dt>radial nodes</dt><dd>\\(n-\\ell-1 = ${n - l - 1}\\): ${nodesR}.</dd>
          <dt>angular nodes</dt><dd>${real ? `\\(\\ell = ${l}\\): ` : `\\(\\ell-|m| = ${l - am}\\): `}${nodesA}</dd>
          <dt>size</dt><dd>\\(\\langle r\\rangle = \\tfrac12[3n^2-\\ell(\\ell+1)]\\,a_0 = ${+rad.mean.toFixed(1)}\\,a_0\\); the most probable radius is \\(${rad.peak.toFixed(2)}\\,a_0\\).</dd>
          <dt>wavefunction</dt><dd>\\(${formulaTex(n, l, m, basis)}\\) <span class="muted">(\\(r\\) in units of \\(a_0\\))</span></dd>
        </dl>
        <canvas class="orb3d-radial" width="600" height="200"></canvas>
        <p class="orb3d-cap">Radial probability \\(P(r) = r^2 R_{n\\ell}(r)^2\\): the chance of finding the electron at distance \\(r\\). Dots: radial nodes. Dashed: \\(\\langle r\\rangle\\).</p>
        <details class="orb3d-sym"><summary>Symbols</summary>
          <p>\\(n = 1,2,\\dots\\): principal quantum number (the energy level). \\(\\ell = 0,\\dots,n-1\\): orbital angular momentum quantum number, written \\(s,p,d,f,g,h,i\\) for \\(\\ell = 0,\\dots,6\\). \\(m = -\\ell,\\dots,\\ell\\): magnetic quantum number. \\(a_0 = 0.529\\) Å: Bohr radius. \\(\\hbar\\): reduced Planck constant. \\(L^2\\), \\(L_z\\): squared length and \\(z\\)-component of the orbital angular momentum (Unit 5). \\((r,\\theta,\\varphi)\\): spherical coordinates, \\(\\theta\\) measured from the \\(z\\) axis. \\(\\psi_{n\\ell m} = R_{n\\ell}(r)\\,Y_\\ell^m(\\theta,\\varphi)\\), with \\(Y_\\ell^m \\propto P_\\ell^{|m|}(\\cos\\theta)\\,e^{im\\varphi}\\); phases here omit the Condon–Shortley sign \\((-1)^m\\).</p>
        </details>`;
      window.renderMath(q("info"));
      drawRadial(q("info").querySelector(".orb3d-radial"), n, l, rad);
    }

    function drawRadial(c, n, l, rad) {
      const dpr = window.devicePixelRatio || 1, W = c.clientWidth || 300, H = 104;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.height = H + "px";
      const g = c.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const top = rad.r999 * 1.05, pl = 6, pr = 30, pt = 6, pb = 20, N = 400, pts = [];
      let P = 0;
      for (let i = 0; i <= N; i++) { const r = (i / N) * top, R = rad.Nr * Rnl(n, l, r), v = r * r * R * R; pts.push(v); P = Math.max(P, v); }
      const X = (r) => pl + (r / top) * (W - pl - pr), Y = (v) => H - pb - (v / P) * (H - pb - pt);
      g.beginPath(); g.moveTo(X(0), Y(0));
      pts.forEach((v, i) => g.lineTo(X((i / N) * top), Y(v)));
      g.lineTo(X(top), Y(0)); g.closePath();
      g.fillStyle = pal.soft; g.fill();
      g.beginPath(); pts.forEach((v, i) => g[i ? "lineTo" : "moveTo"](X((i / N) * top), Y(v)));
      g.strokeStyle = pal.accent; g.lineWidth = 1.6; g.stroke();
      g.strokeStyle = pal.ink3; g.lineWidth = 1;
      g.beginPath(); g.moveTo(pl, H - pb + 0.5); g.lineTo(W - pr, H - pb + 0.5); g.stroke();
      g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(rad.mean), pt); g.lineTo(X(rad.mean), H - pb); g.stroke(); g.setLineDash([]);
      g.fillStyle = pal.ink;
      rad.nodes.forEach((r) => { g.beginPath(); g.arc(X(r), H - pb, 3, 0, 2 * Math.PI); g.fill(); });
      const step = [1, 2, 5, 10, 20, 50, 100].find((s) => top / s <= 6) || 200;
      g.font = `11px ${pal.sans}`; g.textAlign = "center"; g.fillStyle = pal.ink3;
      for (let r = 0; r <= top; r += step) g.fillText(String(r), X(r), H - 5);
      g.textAlign = "left"; g.fillText("r / a₀", W - pr + 3, H - pb + 4);
    }

    // ----- shell picker -----
    let thumbs = [];
    function buildShell() {
      const n = st.n, avail = q("shell").clientWidth || 700;
      const T = Math.max(46, Math.min(84, Math.floor((avail - 8) / (2 * n - 1)) - 6));
      const E = -13.6057 / (n * n);
      let html = `<p class="orb3d-shell-head">Shell \\(n = ${n}\\): all \\(n^2 = ${n * n}\\) states have energy \\(${E.toFixed(2)}\\ \\text{eV}\\). Each row is one irreducible representation of \\(\\SO(3)\\), with \\(2\\ell+1\\) states. Click a state to view it.</p>`;
      for (let l = 0; l < n; l++) {
        html += `<div class="orb3d-row"><span class="orb3d-rowlab">\\(\\ell = ${l}\\)</span>`;
        for (let m = -l; m <= l; m++) {
          html += `<button type="button" class="orb3d-th" data-l="${l}" data-m="${m}" title="${label(n, l, m, st.basis).replace(/[{}\\]/g, "")}">
            <canvas width="${Math.round(T * (window.devicePixelRatio || 1))}" height="${Math.round(T * (window.devicePixelRatio || 1))}" style="width:${T}px;height:${T}px"></canvas>
            <span>\\(${label(n, l, m, st.basis)}\\)</span></button>`;
        }
        html += `<span class="orb3d-rowlab"></span></div>`;
      }
      q("shell").innerHTML = html;
      window.renderMath(q("shell"));
      thumbs = [...q("shell").querySelectorAll(".orb3d-th")];
      thumbs.forEach((b) => (b.onclick = () => { st.l = +b.dataset.l; st.m = +b.dataset.m; changed("lm"); }));
      highlight();
      renderThumbs();
    }
    const highlight = () => thumbs.forEach((b) => b.classList.toggle("on", +b.dataset.l === st.l && +b.dataset.m === st.m));

    let thumbJob = 0, thumbTimer = 0;
    function renderThumbs() {
      if (!R) return;
      const job = ++thumbJob, list = thumbs.slice();
      let i = 0;
      const step = () => {
        if (job !== thumbJob) return;
        const t0 = performance.now();
        while (i < list.length && performance.now() - t0 < 12) {
          const b = list[i++], c = b.querySelector("canvas"), l = +b.dataset.l, m = +b.dataset.m;
          const p = orbitalParams(st.n, l, m, { ...st, thumb: true });
          p.cam = camera(st.az, st.el, p.F, 1); p.pal = pal; p.axes = false;
          R.draw(p, c.getContext("2d"), c.width, c.height);
        }
        if (i < list.length) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    // ----- main view -----
    let raf = 0, idle = 0, lastMove = 0, visible = false, lastT = 0;
    function draw(quality) {
      const dpr = window.devicePixelRatio || 1, Wc = cv.clientWidth || 500;
      const W = Math.round(Wc * dpr);
      if (cv.width !== W) { cv.width = W; cv.height = W; }
      if (!R) {
        ctx.clearRect(0, 0, W, W);
        ctx.fillStyle = pal.ink; ctx.font = `${14 * dpr}px ${pal.sans}`; ctx.textAlign = "center";
        ctx.fillText("This view needs WebGL 2, which this browser does not provide.", W / 2, W / 2);
        if (glError) ctx.fillText(glError.slice(0, 80), W / 2, W / 2 + 22 * dpr);
        return;
      }
      const p = orbitalParams(st.n, st.l, st.m, st);
      st.zoom = Math.min(st.zoom, (p.F / Math.sin(FOV / 2)) / (p.bound * 1.05));
      p.cam = camera(st.az, st.el, p.F, st.zoom); p.pal = pal; p.axes = true;
      const g = Math.max(1, Math.round(W * quality));
      R.draw(p, ctx, g, g);
      overlay(p, W, dpr);
    }
    function overlay(p, W, dpr) {
      ctx.save();
      ctx.font = `${12 * dpr}px ${pal.sans}`; ctx.fillStyle = pal.ink; ctx.strokeStyle = pal.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      [["x", [1, 0, 0]], ["y", [0, 1, 0]], ["z", [0, 0, 1]]].forEach(([s, e]) => {
        const [x, y] = project(p.cam, e.map((v) => v * p.axisLen * 1.07), W, W);
        ctx.font = `italic ${13 * dpr}px ${pal.sans}`;
        const pad = 10 * dpr;
        ctx.fillText(s, Math.min(W - pad, Math.max(pad, x)), Math.min(W - pad, Math.max(pad, y)));
      });
      ctx.font = `${11.5 * dpr}px ${pal.sans}`;
      const ppa = W / 2 / (p.cam.D * TAN);
      const target = (0.2 * W) / ppa, e = 10 ** Math.floor(Math.log10(target));
      const len = [5, 2, 1].map((k) => k * e).find((v) => v <= target) || e;
      const x0 = 14 * dpr, y0 = W - 16 * dpr;
      ctx.lineWidth = 1.5 * dpr; ctx.beginPath();
      ctx.moveTo(x0, y0 - 4 * dpr); ctx.lineTo(x0, y0); ctx.lineTo(x0 + len * ppa, y0); ctx.lineTo(x0 + len * ppa, y0 - 4 * dpr); ctx.stroke();
      ctx.textAlign = "left"; ctx.fillText(`${len} a₀`, x0 + len * ppa + 6 * dpr, y0 - 2 * dpr);
      const lx = W - 14 * dpr, ly = W - 16 * dpr;
      ctx.textAlign = "right";
      if (p.real) {
        const sw = (col, txt, x) => {
          ctx.fillStyle = `rgb(${col.map((c) => c * 255).join(",")})`; ctx.fillRect(x - 10 * dpr, ly - 5 * dpr, 10 * dpr, 10 * dpr);
          ctx.fillStyle = pal.ink; ctx.fillText(txt, x - 14 * dpr, ly);
          return x - 14 * dpr - ctx.measureText(txt).width - 12 * dpr;
        };
        sw(p.pal.pos, "ψ > 0", sw(p.pal.neg, "ψ < 0", lx));
      } else {
        const bw = 90 * dpr, bx = lx - bw;
        for (let i = 0; i < bw; i++) { ctx.fillStyle = `rgb(${hueRGB((i / bw) * 2 * Math.PI).join(",")})`; ctx.fillRect(bx + i, ly - 5 * dpr, 1.5, 10 * dpr); }
        ctx.fillStyle = pal.ink; ctx.fillText("phase of ψ:", bx - 6 * dpr, ly);
        ctx.textAlign = "center"; ctx.font = `${10 * dpr}px ${pal.sans}`;
        [["0", 0], ["π", 0.5], ["2π", 1]].forEach(([t, f]) => ctx.fillText(t, bx + f * bw, ly - 13 * dpr));
      }
      if (hint) {
        ctx.textAlign = "left"; ctx.fillStyle = pal.ink3; ctx.font = `${12 * dpr}px ${pal.sans}`;
        ctx.fillText("drag to turn · pinch or +/− to zoom", 14 * dpr, 18 * dpr);
      }
      ctx.restore();
    }
    function tick(t) {
      raf = 0;
      if (st.spin && visible) {
        st.az += lastT ? Math.min(50, t - lastT) * 0.02 : 0;
        lastT = t; raf = requestAnimationFrame(tick);
      } else lastT = 0;
      const moving = st.spin || performance.now() - lastMove < 200;
      draw(moving ? 0.5 : 1);
      if (moving && !st.spin) { clearTimeout(idle); idle = setTimeout(request, 220); }
    }
    const request = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const viewChanged = () => {
      lastMove = performance.now(); hint = false; request();
      clearTimeout(thumbTimer); thumbTimer = setTimeout(renderThumbs, 450);
    };

    function changed(what) {
      if (what === "n") { st.l = Math.min(st.l, st.n - 1); st.m = Math.max(-st.l, Math.min(st.l, st.m)); }
      if (what === "l") st.m = Math.max(-st.l, Math.min(st.l, st.m));
      buildButtons();
      if (what === "n" || what === "basis") buildShell();
      else if (what === "lm" || what === "l" || what === "m") highlight();
      else renderThumbs();
      info();
      request();
    }

    root.querySelector(".orb3d-side").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      const role = b.parentElement.dataset.role;
      if (role === "n") { st.n = +b.value; changed("n"); }
      else if (role === "l") { st.l = +b.value; changed("l"); }
      else if (role === "m") { st.m = +b.value; changed("m"); }
      else if (role === "basis") { st.basis = b.value; changed("basis"); }
      else if (role === "mode") { st.mode = b.value; changed("mode"); }
      else if (role === "cut") { st.cut = +b.value; changed("cut"); }
      else if (b.dataset.act === "spin") { st.spin = !st.spin; buildButtons(); if (!st.spin) viewChanged(); request(); }
    });
    q("frac").oninput = () => { st.frac = +q("frac").value; buildButtons(); request(); clearTimeout(thumbTimer); thumbTimer = setTimeout(renderThumbs, 300); };
    root.querySelector(".orb3d-zoom").addEventListener("click", (e) => {
      const a = e.target.closest("button")?.dataset.act;
      if (a === "zin") st.zoom *= 1.25;
      if (a === "zout") st.zoom = Math.max(0.5, st.zoom / 1.25);
      if (a === "reset") { st.az = 30; st.el = 20; st.zoom = 1; }
      viewChanged();
    });
    let drag = null;
    cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; });
    cv.addEventListener("pointermove", (e) => {
      if (!drag) return;
      st.az -= (e.clientX - drag[0]) * 0.45;
      st.el = Math.max(-89, Math.min(89, st.el + (e.clientY - drag[1]) * 0.45));
      drag = [e.clientX, e.clientY]; viewChanged();
    });
    const end = () => { drag = null; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    cv.addEventListener("wheel", (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault(); st.zoom = Math.max(0.5, st.zoom * Math.exp(-e.deltaY * 0.01)); viewChanged();
    }, { passive: false });
    cv.addEventListener("dblclick", () => { st.az = 30; st.el = 20; st.zoom = 1; viewChanged(); });
    cv.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
      if (k) { st.az += k[0]; st.el = Math.max(-89, Math.min(89, st.el + k[1])); }
      else if (e.key === "+" || e.key === "=") st.zoom *= 1.25;
      else if (e.key === "-") st.zoom = Math.max(0.5, st.zoom / 1.25);
      else return;
      e.preventDefault(); viewChanged();
    });

    let started = false;
    new IntersectionObserver((es) => {
      visible = es.some((x) => x.isIntersecting);
      if (visible && !started) { started = true; buildButtons(); info(); buildShell(); }
      if (visible) request();
    }, { rootMargin: "200px" }).observe(root);
    new ResizeObserver(() => { if (started) request(); }).observe(view);
    window.addEventListener("themechange", () => { pal = palette(); if (started) { info(); request(); renderThumbs(); } });
  };

  window.Hydrogen3D = { stats, radialInfo, formulaTex, angularNodes, label, legQ };
})();


;

// S3 character tools.
//   data-tool="decompose"  split a representation of S3 into irreducibles from its characters
//   data-tool="got"        the six matrix-element functions of S3's irreps and their overlaps
(function () {
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  const frac = (x) => {
    if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
    for (const q of [2, 3, 4, 6, 12]) if (Math.abs(x * q - Math.round(x * q)) < 1e-9) {
      const p = Math.round(x * q);
      return `${p < 0 ? "-" : ""}\\tfrac{${Math.abs(p)}}{${q}}`;
    }
    return x.toFixed(3);
  };

  window.BOOK_TOOLS.decompose = function (root) {
    const { chars } = window.S3;
    const names = ["A_1", "A_2", "E"], dims = [1, 1, 2], sizes = [1, 2, 3];
    const presets = [
      ["corners: permutation representation", [3, 0, 1]],
      ["E (the defining 2×2 matrices)", [2, -1, 0]],
      ["regular representation", [6, 0, 0]],
      ["E ⊗ E", [4, 1, 0]],
      ["NH₃: all 12 atomic displacements", [12, 0, 2]],
      ["NH₃: vibrations only", [6, 0, 2]],
      ["not a representation (try it)", [2, 1, 1]],
    ];
    root.innerHTML = `
      <div class="tool-row"><label>preset <select data-role="preset">${presets.map((p, i) => `<option value="${i}">${p[0]}</option>`).join("")}</select></label></div>
      <div class="tool-row">
        <label>\\(\\chi(e)\\) <input type="number" data-k="0" step="1"></label>
        <label>\\(\\chi(r)=\\chi(r^2)\\) <input type="number" data-k="1" step="1"></label>
        <label>\\(\\chi(s_A)=\\chi(s_B)=\\chi(s_C)\\) <input type="number" data-k="2" step="1"></label>
      </div>
      <div class="tool-out" data-role="out"></div>`;
    window.renderMath(root);
    const inputs = [...root.querySelectorAll("input[data-k]")], out = root.querySelector('[data-role="out"]');
    const run = () => {
      const chi = inputs.map((i) => Number(i.value) || 0);
      let s = "\\[\\begin{aligned}";
      const ns = chars.map((row, a) => {
        const n = (sizes[0] * row[0] * chi[0] + sizes[1] * row[1] * chi[1] + sizes[2] * row[2] * chi[2]) / 6;
        s += `n_{${names[a]}} &= \\tfrac16\\big[1\\cdot(${row[0]})(${chi[0]}) + 2\\cdot(${row[1]})(${chi[1]}) + 3\\cdot(${row[2]})(${chi[2]})\\big] = ${frac(n)}\\\\`;
        return n;
      });
      s += "\\end{aligned}\\]";
      const ok = ns.every((n) => n > -1e-9 && Math.abs(n - Math.round(n)) < 1e-9);
      const norm = (sizes[0] * chi[0] ** 2 + sizes[1] * chi[1] ** 2 + sizes[2] * chi[2] ** 2) / 6;
      if (ok) {
        const parts = ns.map((n, a) => (Math.round(n) ? (Math.round(n) > 1 ? Math.round(n) : "") + names[a] : null)).filter(Boolean);
        s += `<p>So the representation is \\(${parts.join("\\oplus ") || "0"}\\).
          Dimension check: \\(${ns.map((n, a) => `${Math.round(n)}\\cdot ${dims[a]}`).join("+")} = ${chi[0]} = \\chi(e)\\).</p>
          <p>\\(\\inner{\\chi}{\\chi} = \\tfrac16\\sum_g |\\chi(g)|^2 = ${frac(norm)} = \\sum_\\mu n_\\mu^2\\)` +
          (Math.abs(norm - 1) < 1e-9 ? `, so this representation is <b>irreducible</b>.</p>` : `, so it is reducible.</p>`);
      } else {
        s += `<p>Some multiplicities are not non-negative integers, so no representation of \\(S_3\\) has these characters.</p>`;
      }
      out.innerHTML = s;
      window.renderMath(out);
    };
    const preset = root.querySelector('[data-role="preset"]');
    const load = () => { presets[preset.value][1].forEach((v, k) => (inputs[k].value = v)); run(); };
    preset.onchange = load;
    inputs.forEach((i) => (i.oninput = run));
    load();
  };

  window.BOOK_TOOLS.got = function (root) {
    const { els, irreps } = window.S3;
    const funcs = [];
    irreps.forEach((R) => {
      for (let i = 0; i < R.dim; i++) for (let j = 0; j < R.dim; j++) {
        funcs.push({ tex: R.dim === 1 ? `D^{(${R.name})}` : `D^{(${R.name})}_{${i + 1}${j + 1}}`, mu: R.name, i, j, d: R.dim, v: R.D.map((M) => M[i][j]) });
      }
    });
    const NS = "http://www.w3.org/2000/svg";
    const bw = 26, gap = 8, h = 34;
    root.innerHTML = `<p class="muted" style="font-family:var(--sans);font-size:0.85rem;margin-top:0">Each row is one function on the six group elements
      \\(${els.map((g) => g.tex).join(",\\ ")}\\) (bars up: positive, down: negative). Click two rows to take their inner product.</p>
      <div data-role="rows"></div><div class="tool-out" data-role="out"></div>`;
    const rows = root.querySelector('[data-role="rows"]');
    let sel = [0, 2];
    funcs.forEach((f, a) => {
      const row = document.createElement("div");
      row.className = "tool-row";
      row.style.cursor = "pointer";
      row.dataset.a = a;
      row.innerHTML = `<span style="width:5.5rem">\\(${f.tex}\\)</span>`;
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", 6 * (bw + gap));
      svg.setAttribute("height", 2 * h + 4);
      const axis = document.createElementNS(NS, "line");
      Object.entries({ x1: 0, x2: 6 * (bw + gap), y1: h + 2, y2: h + 2 }).forEach(([k, v]) => axis.setAttribute(k, v));
      axis.style.stroke = "var(--ink-3)";
      svg.appendChild(axis);
      f.v.forEach((x, g) => {
        const r = document.createElementNS(NS, "rect");
        const hh = Math.abs(x) * h;
        Object.entries({ x: g * (bw + gap) + gap / 2, y: x >= 0 ? h + 2 - hh : h + 2, width: bw, height: Math.max(hh, 0.5), rx: 2 }).forEach(([k, v]) => r.setAttribute(k, v));
        r.style.fill = x >= 0 ? "var(--pos)" : "var(--neg)";
        const t = document.createElementNS(NS, "title");
        t.textContent = `${els[g].name}: ${x.toFixed(3)}`;
        r.appendChild(t);
        svg.appendChild(r);
      });
      row.appendChild(svg);
      row.onclick = () => { sel = [sel[1], a]; update(); };
      rows.appendChild(row);
    });
    const out = root.querySelector('[data-role="out"]');
    const update = () => {
      rows.querySelectorAll(".tool-row").forEach((r) => {
        const on = sel.includes(Number(r.dataset.a));
        r.style.background = on ? "var(--accent-soft)" : "";
        r.style.borderRadius = "6px";
      });
      const [A, B] = sel.map((k) => funcs[k]);
      const dot = A.v.reduce((s, x, g) => s + x * B.v[g], 0);
      const same = A.mu === B.mu && A.i === B.i && A.j === B.j;
      const gram = funcs.map((f) => funcs.map((g2) => f.v.reduce((s, x, g) => s + x * g2.v[g], 0)));
      const gtex = `\\begin{pmatrix}${gram.map((r, a) => r.map((x, b) => {
        const t = frac(x);
        return (a === sel[0] && b === sel[1]) || (a === sel[1] && b === sel[0]) ? `\\boxed{${t}}` : t;
      }).join("&")).join("\\\\")}\\end{pmatrix}`;
      out.innerHTML = `<p>\\(\\displaystyle\\sum_{g\\in S_3} ${A.tex}(g)\\,${B.tex}(g) = ${frac(dot)}\\)` +
        (same ? ` \\(= |G|/d = 6/${A.d}\\).` : ` (different functions: orthogonal).`) + `</p>
        <p>All 36 inner products at once (rows and columns in the order listed above):
        \\[${gtex}\\]</p>`;
      window.renderMath(out);
    };
    window.renderMath(rows);
    window.renderMath(root.querySelector("p"));
    update();
  };
})();


;

// Hückel model of three p orbitals on a triangle, with an E-type distortion δ:
// β_AB = β_AC = β(1 − δ/2), β_BC = β(1 + δ). Energies in units of |β| relative to α (β < 0).
// data-tool="huckel"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  function levels(d) {
    const b1 = -(1 - d / 2), b2 = -(1 + d);
    const disc = Math.sqrt(b2 * b2 + 8 * b1 * b1);
    return [
      { E: (b2 - disc) / 2, label: "sym", tag: "a" },
      { E: -b2, label: "anti", tag: "b" },
      { E: (b2 + disc) / 2, label: "sym", tag: "a" },
    ].sort((x, y) => x.E - y.E);
  }
  const total = (d, ne, k) => {
    const L = levels(d);
    let e = 0, left = ne;
    for (const l of L) { const take = Math.min(2, left); e += take * l.E; left -= take; }
    return e + 0.5 * k * d * d;
  };

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS.huckel = function (root) {
    root.innerHTML = `
      <div class="tool-row">
        <label>electrons <select data-role="ne">
          <option value="2">2 (H₃⁺, C₃H₃⁺)</option><option value="3">3 (H₃)</option><option value="4">4 (C₃H₃⁻)</option>
        </select></label>
        <label>distortion \\(\\delta\\) <input type="range" min="-0.5" max="0.5" step="0.01" value="0" data-role="d"></label>
        <label>stiffness \\(k\\) <input type="range" min="0.5" max="8" step="0.1" value="3" data-role="k"></label>
      </div>
      <div class="split">
        <svg viewBox="0 0 300 260" width="300" height="260" data-role="lev"></svg>
        <svg viewBox="0 0 300 260" width="300" height="260" data-role="curve"></svg>
      </div>
      <div class="tool-out" data-role="out"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const mk = (svg, tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v); else e.setAttribute(k, v);
      }
      if (text != null) e.textContent = text;
      svg.appendChild(e);
      return e;
    };
    const draw = () => {
      const d = Number(q("d").value), ne = Number(q("ne").value), k = Number(q("k").value);
      const lev = q("lev"), cur = q("curve");
      lev.innerHTML = ""; cur.innerHTML = "";
      // Level diagram: energies from -2.6 to 1.8 (units of |β|) mapped to y.
      const y = (E) => 20 + ((1.8 - E) / 4.4) * 210;
      mk(lev, "line", { x1: 14, x2: 14, y1: 10, y2: 240, stroke: "var(--ink-3)" });
      mk(lev, "text", { x: 18, y: 16, "font-size": 11, fill: "var(--ink-3)" }, "E");
      mk(lev, "line", { x1: 14, x2: 300, y1: y(0), y2: y(0), stroke: "var(--ink-3)", "stroke-dasharray": "2 4" });
      mk(lev, "text", { x: 2, y: y(0) - 4, "font-size": 11, fill: "var(--ink-3)" }, "α");
      const L = levels(d);
      let left = ne;
      L.forEach((l, i) => {
        const anti = l.label === "anti", x0 = i === 0 ? 115 : anti ? 75 : 175, w = 70, yy = y(l.E);
        mk(lev, "line", { x1: x0, x2: x0 + w, y1: yy, y2: yy, stroke: "var(--ink)", "stroke-width": 2.5 });
        mk(lev, "text", { x: x0 + w / 2, y: yy + 14, "font-size": 9, "text-anchor": "middle", fill: "var(--ink-3)" }, anti ? "antisymmetric" : "symmetric");
        const right = i > 0 && !anti;
        mk(lev, "text", { x: right ? x0 + w + 4 : x0 - 4, y: yy + 4, "font-size": 10, "text-anchor": right ? "start" : "end", fill: "var(--ink-2)" },
          (l.E >= 0 ? "α+" : "α−") + Math.abs(l.E).toFixed(2) + "|β|");
        const take = Math.min(2, left); left -= take;
        for (let e = 0; e < take; e++) {
          mk(lev, "text", { x: x0 + w / 2 + (e === 0 ? -9 : 9), y: yy + 5, "font-size": 18, "text-anchor": "middle", fill: "var(--accent)" }, e === 0 ? "↑" : "↓");
        }
      });
      // Total energy curve.
      const xs = [], N = 101;
      for (let i = 0; i < N; i++) xs.push(-0.5 + i / (N - 1));
      const Es = xs.map((x) => total(x, ne, k)), lo = Math.min(...Es), hi = Math.max(...Es);
      const px = (x) => 40 + ((x + 0.5) / 1) * 240, py = (E) => 230 - ((E - lo) / (hi - lo || 1)) * 200;
      mk(cur, "line", { x1: 40, x2: 280, y1: 230, y2: 230, stroke: "var(--ink-3)" });
      mk(cur, "line", { x1: px(0), x2: px(0), y1: 20, y2: 230, stroke: "var(--ink-3)", "stroke-dasharray": "2 4" });
      mk(cur, "text", { x: 280, y: 248, "font-size": 11, "text-anchor": "end", fill: "var(--ink-3)" }, "δ");
      mk(cur, "text", { x: 40, y: 14, "font-size": 11, fill: "var(--ink-3)" }, "total energy");
      mk(cur, "path", { d: "M" + xs.map((x, i) => `${px(x).toFixed(1)},${py(Es[i]).toFixed(1)}`).join(" L"), fill: "none", stroke: "var(--accent)", "stroke-width": 2 });
      mk(cur, "circle", { cx: px(d), cy: py(total(d, ne, k)), r: 5, fill: "var(--accent)" });
      let best = 0;
      xs.forEach((x, i) => { if (Es[i] < Es[best]) best = i; });
      const dmin = xs[best];
      q("out").innerHTML = `<p>Levels at \\(\\delta=${d.toFixed(2)}\\): \\(${L.map((l) => "\\alpha" + (l.E >= 0 ? "+" : "-") + Math.abs(l.E).toFixed(3) + "|\\beta|").join(",\\ ")}\\).
        Total energy \\(E(\\delta) = \\sum_{\\text{occupied}}\\varepsilon + \\tfrac12 k\\delta^2\\) is lowest at \\(\\delta \\approx ${dmin.toFixed(2)}\\)` +
        (Math.abs(dmin) > 0.02 ? ": the equilateral triangle is unstable." : ": the equilateral triangle is stable.") + `</p>`;
      window.renderMath(q("out"));
    };
    ["ne", "d", "k"].forEach((r) => (q(r).oninput = draw));
    q("ne").onchange = draw;
    draw();
    window.addEventListener("themechange", draw);
  };
})();


;

// Unit 3 rotation tools. A phone-shaped box is turned about the fixed lab axes
// (x right, y away from you, z up) and drawn in an orthographic view that can be orbited.
//   data-tool="u03-order": R_y(b)R_x(a) beside R_x(a)R_y(b), and the rotation that separates them.
//   data-tool="u03-loop":  the loop +x, +y, -x, -y by eps; the net rotation is about -eps^2 about z.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const D = Math.PI / 180;
  const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const mm = (A, B) => A.map((r, i) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const ap = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const tr = (A) => A[0].map((_, j) => A.map((r) => r[j]));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const n = Math.hypot(a[0], a[1], a[2]); return a.map((x) => x / n); };
  const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const rot = (k, t) => {
    const c = Math.cos(t), s = Math.sin(t);
    if (k === 0) return [[1, 0, 0], [0, c, -s], [0, s, c]];
    if (k === 1) return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
    return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
  };
  // Angle in [0, pi] and unit axis of a rotation matrix (axis is null for the identity).
  function axisAngle(R) {
    const c = Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2));
    const th = Math.acos(c);
    if (th < 1e-9) return { th: 0, n: null };
    if (th > Math.PI - 1e-4) {
      const d = [0, 1, 2].map((i) => (R[i][i] + 1) / 2);
      const i = d.indexOf(Math.max(...d));
      const col = [0, 1, 2].map((j) => (R[j][i] + R[i][j]) / 4);
      col[i] = d[i];
      return { th, n: unit(col) };
    }
    const v = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]];
    return { th, n: unit(v) };
  }
  const num = (x, d = 2) => {
    const v = Number(x.toFixed(d));
    return (Object.is(v, -0) || Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);
  };
  const mtex = (M) => "\\begin{pmatrix}" + M.map((r) => r.map((x) => num(x)).join(" & ")).join("\\\\") + "\\end{pmatrix}";
  const vtex = (v) => `(${v.map((x) => num(x)).join(",\\,")})`;
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) {
      const v = attrs[k];
      if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v);
      else e.setAttribute(k, v);
    }
    if (parent) parent.appendChild(e);
    return e;
  };
  const pts = (P) => P.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");

  // Orientation after progress s along a list of legs {k: axis, a: angle}, each turned about a lab axis.
  function along(legs, s) {
    let R = I3;
    for (let i = 0; i < legs.length; i++) {
      const f = Math.max(0, Math.min(1, s - i));
      if (f === 0) break;
      R = mm(rot(legs[i].k, legs[i].a * f), R);
    }
    return R;
  }

  // ---------- the 3D scene ----------
  const H = [0.5, 0.9, 0.125]; // half-sizes of the phone: x width, y length, z thickness
  const V = [...Array(8)].map((_, i) => [i & 1 ? H[0] : -H[0], i & 2 ? H[1] : -H[1], i & 4 ? H[2] : -H[2]]);
  const FACES = [
    { n: [0, 0, 1], v: [4, 5, 7, 6], fill: "var(--c2)" },
    { n: [0, 0, -1], v: [0, 2, 3, 1], fill: "var(--c6)" },
    { n: [1, 0, 0], v: [1, 3, 7, 5], fill: "var(--c6)" },
    { n: [-1, 0, 0], v: [0, 4, 6, 2], fill: "var(--c6)" },
    { n: [0, 1, 0], v: [2, 6, 7, 3], fill: "var(--c1)" },
    { n: [0, -1, 0], v: [0, 1, 5, 4], fill: "var(--c6)" },
  ];
  const EDGES = [];
  for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) EDGES.push([i, i | b]);
  const ARROW = [[-0.07, -0.5], [0.07, -0.5], [0.07, 0.3], [0.2, 0.3], [0, 0.66], [-0.2, 0.3], [-0.07, 0.3]]
    .map(([x, y]) => [x, y, H[2] + 0.002]);
  const S = 100, AX = 1.55;

  function Scene(svg, cam) {
    this.svg = svg; this.cam = cam;
    svg.setAttribute("viewBox", "-175 -150 350 300");
    const g = (name) => el("g", {}, svg);
    this.gAxes = g(); this.gGhost = g(); this.gBody = g(); this.gTrace = g(); this.gTop = g();
    this.axes = [0, 1, 2].map(() => el("line", { stroke: "var(--ink-3)", "stroke-width": 1.6, "stroke-linecap": "round" }, this.gAxes));
    this.heads = [0, 1, 2].map(() => el("polygon", { fill: "var(--ink-3)" }, this.gAxes));
    this.labels = ["x", "y", "z"].map((t) => { const e = el("text", { "font-size": 17, "text-anchor": "middle", class: "svg-ink2 serif" }, this.gTop); e.textContent = t; return e; });
    this.ghost = EDGES.map(() => el("line", { stroke: "var(--ink-3)", "stroke-width": 1.1, "stroke-dasharray": "4 3" }, this.gGhost));
    this.faces = FACES.map((f) => ({
      base: el("polygon", { fill: f.fill, stroke: "var(--ink)", "stroke-width": 1.2, "stroke-linejoin": "round" }, this.gBody),
      shade: el("polygon", { fill: "#000", "pointer-events": "none" }, this.gBody),
    }));
    this.arrow = el("polygon", { fill: "var(--paper)", "stroke-linejoin": "round" }, this.gBody);
    this.trace = el("polyline", { fill: "none", stroke: "var(--accent)", "stroke-width": 2.2, "stroke-linejoin": "round" }, this.gTrace);
    this.tip = el("circle", { r: 4, fill: "var(--accent)" }, this.gTrace);
    this.spin = el("path", { fill: "none", stroke: "var(--accent)", "stroke-width": 2.2 }, this.gTop);
    this.spinHead = el("polygon", { fill: "var(--accent)" }, this.gTop);
    this.showGhost = false; this.tracePts = null;
  }
  Scene.prototype.basis = function () {
    const a = this.cam.az * D, e = this.cam.el * D;
    const c = [Math.cos(e) * Math.sin(a), -Math.cos(e) * Math.cos(a), Math.sin(e)];
    const u = unit(cross([0, 0, 1], c));
    return { c, u, w: cross(c, u) };
  };
  // R: orientation; hl: {k, sign} lab axis being turned about, or null.
  Scene.prototype.draw = function (R, hl) {
    const { c, u, w } = this.basis();
    const P = (p) => [S * dot(p, u), -S * dot(p, w)];
    const light = unit([c[0] + 0.35 * w[0] - 0.3 * u[0], c[1] + 0.35 * w[1] - 0.3 * u[1], c[2] + 0.35 * w[2] - 0.3 * u[2]]);
    for (let k = 0; k < 3; k++) {
      const on = hl && hl.k === k;
      const tip = P(E[k].map((x) => x * AX)), o = P([0, 0, 0]);
      const col = on ? "var(--accent)" : "var(--ink-3)";
      const L = this.axes[k];
      L.setAttribute("x1", o[0]); L.setAttribute("y1", o[1]); L.setAttribute("x2", tip[0]); L.setAttribute("y2", tip[1]);
      L.style.setProperty("stroke", col); L.setAttribute("stroke-width", on ? 3 : 1.6);
      const d = [tip[0] - o[0], tip[1] - o[1]], len = Math.hypot(d[0], d[1]) || 1, t = [d[0] / len, d[1] / len];
      const hs = on ? 11 : 9;
      this.heads[k].setAttribute("points", pts([[tip[0] + t[0] * hs, tip[1] + t[1] * hs], [tip[0] - t[1] * hs * 0.45, tip[1] + t[0] * hs * 0.45], [tip[0] + t[1] * hs * 0.45, tip[1] - t[0] * hs * 0.45]]));
      this.heads[k].style.setProperty("fill", col);
      const lp = P(E[k].map((x) => x * (AX + 0.27)));
      let lx = Math.max(-165, Math.min(165, lp[0])), ly = Math.max(-134, Math.min(146, lp[1] + 6));
      if (lx !== lp[0] || ly !== lp[1] + 6) { // pushed back inside the view: sit beside the axis, not on it
        const sg = -t[1] - t[0] >= 0 ? 1 : -1; // the side that is up or to the right
        lx += sg * -t[1] * 13; ly += sg * t[0] * 13;
      }
      this.labels[k].setAttribute("x", lx); this.labels[k].setAttribute("y", ly);
    }
    const W = V.map((v) => ap(R, v));
    const Q = W.map(P);
    FACES.forEach((f, i) => {
      const n = ap(R, f.n), vis = dot(n, c) > 1e-6;
      const F = this.faces[i];
      F.base.style.display = F.shade.style.display = vis ? "" : "none";
      if (!vis) return;
      const p = pts(f.v.map((j) => Q[j]));
      F.base.setAttribute("points", p); F.shade.setAttribute("points", p);
      F.shade.setAttribute("fill-opacity", (0.42 * (1 - Math.max(0, dot(n, light)))).toFixed(3));
    });
    const scr = dot(ap(R, [0, 0, 1]), c) > 1e-6;
    this.arrow.style.display = scr ? "" : "none";
    if (scr) this.arrow.setAttribute("points", pts(ARROW.map((v) => P(ap(R, v)))));
    this.gGhost.style.display = this.showGhost ? "" : "none";
    if (this.showGhost) {
      const G = V.map(P);
      EDGES.forEach(([a, b], i) => { const L = this.ghost[i]; L.setAttribute("x1", G[a][0]); L.setAttribute("y1", G[a][1]); L.setAttribute("x2", G[b][0]); L.setAttribute("y2", G[b][1]); });
    }
    if (this.tracePts && this.tracePts.length) {
      const T = this.tracePts.map(P);
      this.trace.setAttribute("points", pts(T));
      const last = T[T.length - 1];
      this.tip.setAttribute("cx", last[0]); this.tip.setAttribute("cy", last[1]);
      this.gTrace.style.display = "";
    } else this.gTrace.style.display = "none";
    // A curled arrow round the axis being turned about, in the sense of the turn.
    if (hl) {
      const a = E[hl.k], e1 = E[(hl.k + 1) % 3], e2 = E[(hl.k + 2) % 3], r = 0.2, h = AX - 0.35;
      const arc = [];
      for (let i = 0; i <= 36; i++) {
        const t = hl.sign * (0.25 + 1.4 * Math.PI * (i / 36));
        arc.push(P([0, 1, 2].map((j) => h * a[j] + r * (Math.cos(t) * e1[j] + Math.sin(t) * e2[j]))));
      }
      this.spin.setAttribute("d", "M" + arc.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L"));
      const p1 = arc[arc.length - 1], p0 = arc[arc.length - 3];
      const d = [p1[0] - p0[0], p1[1] - p0[1]], len = Math.hypot(d[0], d[1]) || 1, t = [d[0] / len, d[1] / len];
      this.spinHead.setAttribute("points", pts([[p1[0] + t[0] * 8, p1[1] + t[1] * 8], [p1[0] - t[1] * 5, p1[1] + t[0] * 5], [p1[0] + t[1] * 5, p1[1] - t[0] * 5]]));
      this.spin.style.display = this.spinHead.style.display = "";
    } else this.spin.style.display = this.spinHead.style.display = "none";
  };

  // Drag any of the given svgs to orbit the shared camera.
  function orbit(svgs, cam, redraw) {
    for (const svg of svgs) {
      svg.style.touchAction = "none";
      svg.style.cursor = "grab";
      let last = null;
      svg.addEventListener("pointerdown", (e) => { svg.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; svg.style.cursor = "grabbing"; });
      svg.addEventListener("pointermove", (e) => {
        if (!last) return;
        cam.az -= (e.clientX - last[0]) * 0.5;
        cam.el = Math.max(-80, Math.min(80, cam.el + (e.clientY - last[1]) * 0.5));
        last = [e.clientX, e.clientY];
        redraw();
      });
      const end = () => { last = null; svg.style.cursor = "grab"; };
      svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
    }
  }
  const CAM0 = { az: 32, el: 24 };
  const ease = (x) => x * x * (3 - 2 * x);

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};

  // ---------- Tool: order matters ----------
  window.BOOK_TOOLS["u03-order"] = function (root) {
    root.innerHTML = `
      <div class="tool-row">
        <label>\\(\\alpha\\) about \\(x\\) <input type="range" min="-180" max="180" step="5" value="90" data-role="a"> <span class="u03-val" data-role="av"></span></label>
        <label>\\(\\beta\\) about \\(y\\) <input type="range" min="-180" max="180" step="5" value="90" data-role="b"> <span class="u03-val" data-role="bv"></span></label>
      </div>
      <div class="tool-row">
        <button class="btn" type="button" data-role="play">Play both</button>
        <button class="btn" type="button" data-role="view">Reset view</button>
        <span class="muted u03-legend"><span class="u03-swatch" style="background: var(--c2)"></span>screen <span class="u03-swatch" style="background: var(--c1)"></span>top edge</span>
      </div>
      <div class="split u03-pair">
        <div><p class="u03-cap">\\(x\\) first, then \\(y\\): \\(R_y(\\beta)R_x(\\alpha)\\)</p><svg class="u03-svg" role="img" aria-label="Phone turned about x then y"></svg><div class="u03-where" data-role="w0"></div></div>
        <div><p class="u03-cap">\\(y\\) first, then \\(x\\): \\(R_x(\\alpha)R_y(\\beta)\\)</p><svg class="u03-svg" role="img" aria-label="Phone turned about y then x"></svg><div class="u03-where" data-role="w1"></div></div>
      </div>
      <div class="tool-out" data-role="out"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const cam = Object.assign({}, CAM0);
    const svgs = [...root.querySelectorAll("svg")];
    const scenes = svgs.map((s) => new Scene(s, cam));
    let t = 2, raf = 0;
    const legs = () => {
      const a = +q("a").value * D, b = +q("b").value * D;
      return [[{ k: 0, a }, { k: 1, a: b }], [{ k: 1, a: b }, { k: 0, a }]];
    };
    const where = (R) => {
      const s = ap(R, [0, 0, 1]), u = ap(R, [0, 1, 0]);
      const nm = (v) => {
        const i = [0, 1, 2].find((j) => Math.abs(v[j]) > 0.9995);
        return i === undefined ? vtex(v) : (v[i] > 0 ? "+" : "-") + "xyz"[i];
      };
      return `screen faces \\(${nm(s)}\\), top edge points along \\(${nm(u)}\\)`;
    };
    function draw() {
      const L = legs();
      L.forEach((lg, i) => {
        const R = along(lg, t);
        const k = Math.min(1, Math.floor(t));
        const hl = t < 2 && lg[k].a !== 0 ? { k: lg[k].k, sign: Math.sign(lg[k].a) } : null;
        scenes[i].draw(R, hl);
      });
    }
    function out() {
      const L = legs();
      const A = along(L[0], 2), B = along(L[1], 2);
      q("w0").innerHTML = where(A); q("w1").innerHTML = where(B);
      window.renderMath(q("w0")); window.renderMath(q("w1"));
      const a = +q("a").value, b = +q("b").value;
      q("av").textContent = a + "°"; q("bv").textContent = b + "°";
      const M = mm(B, tr(A));
      const { th, n } = axisAngle(M);
      const pred = a * D * b * D; // radians
      let s = `\\(R_y(\\beta)R_x(\\alpha) = ${mtex(A)},\\quad R_x(\\alpha)R_y(\\beta) = ${mtex(B)}\\)`;
      s += `<br>They differ by \\(M = R_x(\\alpha)R_y(\\beta)R_x(-\\alpha)R_y(-\\beta)\\), so that \\(R_x(\\alpha)R_y(\\beta) = M\\,R_y(\\beta)R_x(\\alpha)\\). `;
      s += n ? `\\(M\\) turns by \\(${(th / D).toFixed(th / D < 10 ? 2 : 1)}^\\circ\\) about \\(\\hat n = ${vtex(n)}\\).` : `\\(M = \\id\\): the two orders agree.`;
      s += ` The small-angle rule of §3.4 predicts \\(\\alpha\\beta = ${(Math.abs(pred) / D).toFixed(Math.abs(pred) / D < 10 ? 2 : 1)}^\\circ\\)${pred ? ` about \\(${pred > 0 ? "+" : "-"}\\hat z\\)` : ""}`;
      s += Math.abs(a) <= 20 && Math.abs(b) <= 20 ? "." : " (try angles below \\(20^\\circ\\)).";
      q("out").innerHTML = s;
      window.renderMath(q("out"));
    }
    function play() {
      cancelAnimationFrame(raf);
      const t0 = performance.now(), dur = 1400;
      const frame = (now) => {
        const x = Math.max(0, (now - t0) / dur);
        t = Math.min(2, Math.floor(x) + ease(x - Math.floor(x)));
        if (x >= 2) t = 2;
        draw();
        if (x < 2) raf = requestAnimationFrame(frame);
      };
      t = 0; draw(); raf = requestAnimationFrame(frame);
    }
    q("a").addEventListener("input", () => { cancelAnimationFrame(raf); t = 2; draw(); out(); });
    q("b").addEventListener("input", () => { cancelAnimationFrame(raf); t = 2; draw(); out(); });
    q("play").addEventListener("click", play);
    q("view").addEventListener("click", () => { Object.assign(cam, CAM0); draw(); });
    orbit(svgs, cam, draw);
    window.addEventListener("themechange", draw);
    draw(); out();
  };

  // ---------- Tool: a small loop ----------
  window.BOOK_TOOLS["u03-loop"] = function (root) {
    root.innerHTML = `
      <div class="tool-row">
        <label>\\(\\varepsilon\\) <input type="range" min="1" max="90" step="1" value="30" data-role="e"> <span class="u03-val" data-role="ev"></span></label>
        <label>loops <select data-role="n"><option>1</option><option>2</option><option>3</option><option>6</option><option>12</option></select></label>
        <label><input type="checkbox" data-role="rev"> \\(y\\) first</label>
      </div>
      <div class="tool-row">
        <button class="btn" type="button" data-role="play">Play</button>
        <button class="btn" type="button" data-role="view">Reset view</button>
        <span class="muted u03-legend">dashed: start · line: path of the top edge</span>
      </div>
      <div class="split u03-pair">
        <svg class="u03-svg" role="img" aria-label="Phone carried round a loop of four rotations"></svg>
        <svg class="u03-plot" viewBox="0 0 330 290" role="img" aria-label="Net rotation against loop size, log-log"></svg>
      </div>
      <div class="tool-out" data-role="out"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const cam = { az: 28, el: 30 };
    const [svg, plot] = root.querySelectorAll("svg");
    const scene = new Scene(svg, cam);
    scene.showGhost = true;
    const TIP = [0, H[1], 0];
    let s = 0, raf = 0, legs = [], path = [];

    function setup() {
      const e = +q("e").value * D, n = +q("n").value, rev = q("rev").checked;
      const one = rev ? [{ k: 1, a: e }, { k: 0, a: e }, { k: 1, a: -e }, { k: 0, a: -e }]
        : [{ k: 0, a: e }, { k: 1, a: e }, { k: 0, a: -e }, { k: 1, a: -e }];
      legs = [];
      for (let i = 0; i < n; i++) legs.push(...one);
      path = [];
      const steps = 16;
      for (let i = 0; i <= legs.length * steps; i++) path.push(ap(along(legs, i / steps), TIP));
    }
    function draw() {
      const R = along(legs, s);
      const steps = 16, m = Math.floor(s * steps + 1e-9);
      const tp = path.slice(0, m + 1);
      tp.push(ap(R, TIP));
      scene.tracePts = tp;
      const k = Math.min(legs.length - 1, Math.floor(s));
      scene.draw(R, s < legs.length ? { k: legs[k].k, sign: Math.sign(legs[k].a) } : null);
    }
    function loopOf(eDeg, rev) {
      const e = eDeg * D;
      const one = rev ? [{ k: 1, a: e }, { k: 0, a: e }, { k: 1, a: -e }, { k: 0, a: -e }]
        : [{ k: 0, a: e }, { k: 1, a: e }, { k: 0, a: -e }, { k: 1, a: -e }];
      return along(one, 4);
    }

    // log-log plot of the net angle of one loop against eps
    const X0 = 58, X1 = 312, Y0 = 250, Y1 = 18;
    const lx = (d) => X0 + (Math.log10(d) / Math.log10(90)) * (X1 - X0);
    const ly = (d) => Y0 + ((Math.log10(d) + 2) / 4.5) * (Y1 - Y0); // 0.01 .. ~316 degrees
    el("rect", { x: X0, y: Y1, width: X1 - X0, height: Y0 - Y1, fill: "none", stroke: "var(--rule)" }, plot);
    for (const v of [1, 3, 10, 30, 90]) {
      el("line", { x1: lx(v), x2: lx(v), y1: Y1, y2: Y0, stroke: "var(--rule)" }, plot);
      const t = el("text", { x: lx(v), y: Y0 + 16, "text-anchor": "middle", "font-size": 12, class: "svg-ink3" }, plot); t.textContent = v + "°";
    }
    for (const v of [0.01, 0.1, 1, 10, 100]) {
      el("line", { x1: X0, x2: X1, y1: ly(v), y2: ly(v), stroke: "var(--rule)" }, plot);
      const t = el("text", { x: X0 - 6, y: ly(v) + 4, "text-anchor": "end", "font-size": 12, class: "svg-ink3" }, plot); t.textContent = v + "°";
    }
    const xl = el("text", { x: (X0 + X1) / 2, y: Y0 + 34, "text-anchor": "middle", "font-size": 13, class: "svg-ink2" }, plot); xl.textContent = "size of each turn, ε";
    const yl = el("text", { x: 14, y: (Y0 + Y1) / 2, "text-anchor": "middle", "font-size": 13, class: "svg-ink2", transform: `rotate(-90 14 ${(Y0 + Y1) / 2})` }, plot); yl.textContent = "net rotation of one loop";
    const curve = (f) => {
      const P = [];
      for (let i = 0; i <= 120; i++) { const d = 10 ** ((i / 120) * Math.log10(90)); P.push([lx(d), ly(f(d))]); }
      return pts(P);
    };
    el("polyline", { points: curve((d) => d * d * D), fill: "none", stroke: "var(--ink-2)", "stroke-width": 1.6, "stroke-dasharray": "6 4" }, plot);
    el("polyline", { points: curve((d) => axisAngle(loopOf(d, false)).th / D), fill: "none", stroke: "var(--accent)", "stroke-width": 2.4 }, plot);
    const k1 = el("text", { x: lx(4.2), y: ly(4.2 * 4.2 * D) - 12, "font-size": 12, class: "svg-ink2", transform: `rotate(-37 ${lx(4.2)} ${ly(4.2 * 4.2 * D) - 12})` }, plot); k1.textContent = "ε² (slope 2)";
    const k2 = el("text", { x: lx(60), y: ly(60) + 48, "text-anchor": "middle", "font-size": 12, style: "fill: var(--accent)" }, plot); k2.textContent = "exact";
    const dot1 = el("circle", { r: 5.5, fill: "var(--accent)", stroke: "var(--paper)", "stroke-width": 2 }, plot);
    plot.style.touchAction = "none"; plot.style.cursor = "pointer";
    const pick = (e) => {
      const r = plot.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 330;
      const d = 10 ** (((x - X0) / (X1 - X0)) * Math.log10(90));
      q("e").value = Math.round(Math.max(1, Math.min(90, d)));
      update();
    };
    let picking = false;
    plot.addEventListener("pointerdown", (e) => { plot.setPointerCapture(e.pointerId); picking = true; pick(e); });
    plot.addEventListener("pointermove", (e) => { if (picking) pick(e); });
    plot.addEventListener("pointerup", () => { picking = false; });
    plot.addEventListener("pointercancel", () => { picking = false; });

    function out() {
      const eDeg = +q("e").value, n = +q("n").value, rev = q("rev").checked;
      q("ev").textContent = eDeg + "°";
      const L = loopOf(eDeg, rev);
      const one = axisAngle(L);
      dot1.setAttribute("cx", lx(eDeg)); dot1.setAttribute("cy", ly(one.th / D));
      const e = eDeg * D;
      let s = `\\(\\varepsilon = ${eDeg}^\\circ = ${e.toFixed(3)}\\) rad. One loop turns the phone by \\(${(one.th / D).toFixed(2)}^\\circ\\) about \\(\\hat n = ${vtex(one.n)}\\). `;
      s += `Small-angle prediction: \\(\\varepsilon^2 = ${(e * e).toFixed(4)}\\) rad \\(= ${(e * e / D).toFixed(2)}^\\circ\\) about \\(${rev ? "+" : "-"}\\hat z\\).`;
      if (n > 1) {
        let P = I3;
        for (let i = 0; i < n; i++) P = mm(L, P);
        const r = axisAngle(P);
        s += ` After ${n} loops: \\(${(r.th / D).toFixed(2)}^\\circ\\)${r.n ? ` about \\(${vtex(r.n)}\\)` : ""}.`;
      }
      q("out").innerHTML = s;
      window.renderMath(q("out"));
    }
    function update() { cancelAnimationFrame(raf); setup(); s = legs.length; draw(); out(); }
    function play() {
      cancelAnimationFrame(raf);
      const legDur = Math.min(650, 9000 / legs.length);
      const t0 = performance.now();
      const frame = (now) => {
        const x = Math.max(0, (now - t0) / legDur);
        const i = Math.floor(x);
        s = x >= legs.length ? legs.length : i + ease(x - i);
        draw();
        if (x < legs.length) raf = requestAnimationFrame(frame);
      };
      s = 0; draw(); raf = requestAnimationFrame(frame);
    }
    for (const r of ["e", "n", "rev"]) q(r).addEventListener(r === "e" ? "input" : "change", update);
    q("play").addEventListener("click", play);
    q("view").addEventListener("click", () => { cam.az = 28; cam.el = 30; draw(); });
    orbit([svg], cam, draw);
    window.addEventListener("themechange", draw);
    update();
  };
})();


;

// Tool 4.1 · The belt trick. data-tool="u04-belt"
// A belt runs from a wall (u = 0) to a buckle (u = 1). The orientation of its cross-section at u
// is a rotation F(u); the centre line is the integral of F(u)x̂, so the belt never stretches.
// 4π mode: F_s(u) = R(2πv, n_s) R(2πv, x̂) with v the position along the twisted part and
// n_s = (cos πs, 0, sin πs). At s = 0 this is a 4π twist about x̂, at s = 1 the identity, and
// F_s(1) = 1 throughout, so the buckle is carried round without turning.
// 2π mode: the same with half the angles. The twist can be removed only by turning the buckle.
// The right panel shows the path u ↦ F_s(u) in the ball model of SO(3), computed from the
// SU(2) lift q = a0 − i a·σ (stored as a quaternion [a0, a1, a2, a3]).
(function () {
  "use strict";
  const PI = Math.PI;
  const qmul = (p, q) => [
    p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
    p[0] * q[1] + q[0] * p[1] + p[2] * q[3] - p[3] * q[2],
    p[0] * q[2] + q[0] * p[2] + p[3] * q[1] - p[1] * q[3],
    p[0] * q[3] + q[0] * p[3] + p[1] * q[2] - p[2] * q[1],
  ];
  const qaxis = (th, n) => { const s = Math.sin(th / 2); return [Math.cos(th / 2), n[0] * s, n[1] * s, n[2] * s]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // R(q)v = v + 2a0 (a × v) + 2 a × (a × v)
  function rot(q, v) {
    const a = [q[1], q[2], q[3]], c1 = cross(a, v), c2 = cross(a, c1);
    return [v[0] + 2 * q[0] * c1[0] + 2 * c2[0], v[1] + 2 * q[0] * c1[1] + 2 * c2[1], v[2] + 2 * q[0] * c1[2] + 2 * c2[2]];
  }
  const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const STRAIGHT = 0.2, N = 220, HALFW = 0.065, PLATE = 0.13;

  // Frames and centre line of the belt for mode k (1 = 4π, 0.5 = 2π) and untwisting parameter s.
  function belt(k, s) {
    const n = [Math.cos(PI * s), 0, Math.sin(PI * s)];
    const us = [], qs = [], ps = [];
    let p = [0, 0, 0];
    for (let i = 0; i <= N; i++) {
      const u = i / N, v = Math.max(0, (u - STRAIGHT) / (1 - STRAIGHT));
      const q = qmul(qaxis(2 * PI * k * v, n), qaxis(2 * PI * k * v, X));
      if (i > 0) {
        const t0 = rot(qs[i - 1], X), t1 = rot(q, X);
        p = add(p, add(t0, t1), 0.5 / N);
      }
      us.push(u); qs.push(q); ps.push(p);
    }
    return { us, qs, ps };
  }
  // Rotation vector θ n̂ (|θ| ≤ π) of a unit quaternion, choosing the lift with a0 ≥ 0.
  function rotvec(q) {
    let a0 = q[0], a = [q[1], q[2], q[3]];
    if (a0 < 0) { a0 = -a0; a = a.map((x) => -x); }
    const s = Math.hypot(a[0], a[1], a[2]);
    if (s < 1e-12) return [0, 0, 0];
    const th = 2 * Math.atan2(s, a0);
    return a.map((x) => (x / s) * th);
  }

  function rgb(css) {
    css = (css || "").trim();
    let m = css.match(/^#([0-9a-f]{6})$/i);
    if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
    m = css.match(/^#([0-9a-f]{3})$/i);
    if (m) return [0, 1, 2].map((i) => 17 * parseInt(m[1][i], 16));
    m = css.match(/rgba?\(([^)]+)\)/);
    if (m) return m[1].split(",").slice(0, 3).map((x) => parseFloat(x));
    return [128, 128, 128];
  }
  const shade = (c, k) => `rgb(${c.map((x) => Math.round(Math.min(255, x * k))).join(",")})`;

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u04-belt"] = function (root) {
    root.innerHTML = `
      <div class="u04-belt-grid">
        <div><canvas class="u04-cv" data-role="belt" aria-label="A belt from a wall to a buckle"></canvas>
          <div class="u04-cap">the belt: wall on the left, buckle on the right</div></div>
        <div><canvas class="u04-cv" data-role="ball" aria-label="The path of the belt's rotations in the ball model of SO(3)"></canvas>
          <div class="u04-cap">its rotations \\(F(u)\\) in the ball of radius \\(\\pi\\)</div></div>
      </div>
      <div class="tool-row">
        <button class="btn on" type="button" data-mode="1">start with a 4π twist</button>
        <button class="btn" type="button" data-mode="0.5">start with a 2π twist</button>
        <button class="btn" type="button" data-role="play">▶ untwist</button>
      </div>
      <div class="tool-row"><label>untwisting \\(s\\) <input type="range" min="0" max="1" step="0.005" value="0" data-role="s"></label>
        <span class="u04-val" data-role="sval"></span></div>
      <div class="tool-out" data-role="out"></div>`;
    window.renderMath(root);
    const cvB = root.querySelector('[data-role="belt"]'), cvR = root.querySelector('[data-role="ball"]');
    const sIn = root.querySelector('[data-role="s"]'), sVal = root.querySelector('[data-role="sval"]');
    const out = root.querySelector('[data-role="out"]'), playBtn = root.querySelector('[data-role="play"]');
    const modeBtns = [...root.querySelectorAll("[data-mode]")];
    let k = 1, s = 0, yaw = -0.5, pitch = 0.42, playing = false, last = 0, pal = {};

    function palette() {
      const v = window.cssVar;
      pal = { ink: v("--ink"), ink2: v("--ink-2"), ink3: v("--ink-3"), rule: v("--rule"), paper: v("--paper"), shade: v("--shade"),
        acc: v("--accent"), accSoft: v("--accent-soft"), faceA: rgb(v("--c2")), faceB: rgb(v("--c3")), c1: v("--c1"), c2: v("--c2") };
    }
    // world (x along the belt, z up) -> camera (X right, Y up, Z towards the viewer)
    function cam(p) {
      const c = Math.cos(yaw), sn = Math.sin(yaw);
      const x1 = p[0] * c - p[1] * sn, y1 = p[0] * sn + p[1] * c, z1 = p[2];
      const Yc = z1, Zc = -y1, cp = Math.cos(pitch), sp = Math.sin(pitch);
      return [x1, Yc * cp - Zc * sp, Yc * sp + Zc * cp];
    }
    function fit(cv) {
      const dpr = window.devicePixelRatio || 1, w = Math.max(200, cv.clientWidth || 300), h = Math.round(w * 0.86);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + "px";
      }
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      return { ctx, w, h };
    }

    function drawBelt(B) {
      const { ctx, w, h } = fit(cvB);
      const sc = w / 1.75, oy = h * 0.55;
      const P = (p) => { const c = cam(add(p, [-0.5, 0, 0])); return [w * 0.5 + sc * c[0], oy - sc * c[1], c[2]]; };
      const items = [];
      // wall: a grid of small squares in the plane x = 0
      const g = 6, half = 0.28;
      for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) {
        const y0 = -half + (2 * half * i) / g, y1 = y0 + (2 * half) / g, z0 = -half + (2 * half * j) / g, z1 = z0 + (2 * half) / g;
        const quad = [[0, y0, z0], [0, y1, z0], [0, y1, z1], [0, y0, z1]].map((p) => add(p, [-0.004, 0, 0]));
        const sp = quad.map(P), d = (sp[0][2] + sp[1][2] + sp[2][2] + sp[3][2]) / 4;
        items.push({ d, draw() { poly(sp); ctx.fillStyle = pal.shade; ctx.fill(); ctx.strokeStyle = pal.rule; ctx.lineWidth = 0.6; ctx.stroke(); } });
      }
      // belt segments
      for (let i = 0; i < N; i++) {
        const qa = B.qs[i], qb = B.qs[i + 1];
        const wa = rot(qa, Y).map((x) => x * HALFW), wb = rot(qb, Y).map((x) => x * HALFW);
        const pa = B.ps[i], pb = B.ps[i + 1];
        const quad = [add(pa, wa), add(pb, wb), add(pb, wb, -1), add(pa, wa, -1)].map(P);
        const nrm = cam(rot(qa, Z));
        const d = (quad[0][2] + quad[1][2] + quad[2][2] + quad[3][2]) / 4;
        const face = nrm[2] >= 0 ? pal.faceA : pal.faceB, kk = 0.5 + 0.55 * Math.abs(nrm[2]);
        items.push({ d, draw() {
          poly(quad); ctx.fillStyle = shade(face, kk); ctx.fill(); ctx.strokeStyle = shade(face, kk); ctx.lineWidth = 0.8; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(quad[0][0], quad[0][1]); ctx.lineTo(quad[1][0], quad[1][1]);
          ctx.moveTo(quad[2][0], quad[2][1]); ctx.lineTo(quad[3][0], quad[3][1]);
          ctx.strokeStyle = shade(face, kk * 0.6); ctx.lineWidth = 1.1; ctx.stroke();
        } });
      }
      // buckle: a square plate at the end, with a flag along F(1)ẑ to show its orientation
      const qe = B.qs[N], pe = B.ps[N], ey = rot(qe, Y), ez = rot(qe, Z);
      const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => P(add(add(pe, ey, a * PLATE), ez, b * PLATE)));
      const flag = [P(add(pe, ez, 0.02)), P(add(add(pe, ez, PLATE * 0.9), ey, 0.05)), P(add(add(pe, ez, PLATE * 0.9), ey, -0.05))];
      items.push({ d: P(pe)[2] + 0.01, draw() {
        poly(corners); ctx.fillStyle = pal.accSoft; ctx.fill(); ctx.strokeStyle = pal.acc; ctx.lineWidth = 2; ctx.stroke();
        poly(flag); ctx.fillStyle = pal.acc; ctx.fill();
      } });
      items.sort((a, b) => a.d - b.d).forEach((it) => it.draw());
      function poly(sp) { ctx.beginPath(); ctx.moveTo(sp[0][0], sp[0][1]); for (let i = 1; i < sp.length; i++) ctx.lineTo(sp[i][0], sp[i][1]); ctx.closePath(); }
      ctx.font = "12px " + window.cssVar("--sans");
      ctx.fillStyle = pal.ink3;
      const wl = P([0, 0, -0.33]);
      ctx.textAlign = "center"; ctx.fillText("wall", wl[0], wl[1] + 12);
    }

    function drawBall(B) {
      const { ctx, w, h } = fit(cvR);
      const R = Math.min(w, h) * 0.4, cx = w / 2, cy = h / 2;
      const P = (v) => { const c = cam(v.map((x) => x / PI)); return [cx + R * c[0], cy - R * c[1], c[2]]; };
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * PI); ctx.fillStyle = pal.shade; ctx.fill();
      ctx.strokeStyle = pal.ink3; ctx.lineWidth = 1.2; ctx.stroke();
      // axes
      ctx.font = "italic 12px " + window.cssVar("--serif");
      for (const [v, name] of [[X, "x"], [Y, "y"], [Z, "z"]]) {
        const a = P(v.map((x) => -x * PI)), b = P(v.map((x) => x * PI)), lab = P(v.map((x) => x * PI * 1.13));
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = pal.rule; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = pal.ink3; ctx.textAlign = "center"; ctx.fillText(name, lab[0], lab[1] + 4);
      }
      // path of rotation vectors, broken where it jumps to the antipode
      const pts = B.qs.map(rotvec), seg = [[pts[0]]], jumps = [];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        if (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > PI) { jumps.push(a, b); seg.push([]); }
        seg[seg.length - 1].push(b);
      }
      ctx.lineWidth = 2.4; ctx.strokeStyle = pal.acc; ctx.lineJoin = "round";
      for (const sgm of seg) {
        if (sgm.length < 2) continue;
        ctx.beginPath();
        sgm.forEach((v, i) => { const p = P(v); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
        ctx.stroke();
      }
      for (const v of jumps) {
        const p = P(v);
        ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, 2 * PI); ctx.fillStyle = pal.paper; ctx.fill();
        ctx.strokeStyle = pal.c1; ctx.lineWidth = 2; ctx.stroke();
      }
      const o = P([0, 0, 0]);
      ctx.beginPath(); ctx.arc(o[0], o[1], 3, 0, 2 * PI); ctx.fillStyle = pal.ink; ctx.fill();
      const e = P(pts[pts.length - 1]);
      ctx.beginPath(); ctx.arc(e[0], e[1], 5, 0, 2 * PI); ctx.fillStyle = pal.acc; ctx.fill();
      ctx.font = "12px " + window.cssVar("--sans"); ctx.fillStyle = pal.ink2; ctx.textAlign = "left";
      ctx.fillText("buckle", e[0] + 8, e[1] - 6);
      return jumps.length / 2;
    }

    let mathKey = "";
    function draw() {
      const B = belt(k, s);
      drawBelt(B);
      const crossings = drawBall(B);
      sVal.textContent = "s = " + s.toFixed(2);
      const qe = B.qs[N], turned = (2 * Math.acos(Math.min(1, Math.abs(qe[0]))) * 180) / PI;
      const a0 = Math.abs(qe[0]) < 0.005 ? "0" : qe[0].toFixed(2);
      let html;
      if (k === 1) {
        html = `Buckle: \\(F(1) = \\id\\) for every \\(s\\); it never turns. Its \\(\\SU(2)\\) lift ends at \\(+\\id\\).<br>` +
          (Math.abs(s - 0.5) < 0.0025
            ? `The two crossings have met at one point of the surface; beyond \\(s = \\tfrac12\\) the path need not reach the surface at all.`
            : `The path crosses the surface of the ball <b>${crossings}</b> time${crossings === 1 ? "" : "s"}` +
              (s >= 1 ? ". The twist is gone." : crossings === 0 ? "; it can now be shrunk to the centre." : "."));
      } else {
        const tail = `Crossings of the surface: <b>${crossings}</b>. A \\(2\\pi\\) twist cannot be removed with the buckle held fixed.`;
        if (s < 0.0025) html = `The buckle is at rest, but the \\(\\SU(2)\\) lift of the twisted belt ends at \\(-\\id\\) (\\(a_0 = -1\\)).<br>` + tail;
        else if (s > 0.9975) html = `The twist is gone and the lift ends at \\(+\\id\\), but only because the buckle made a full turn on the way.<br>` + tail;
        else html = `Buckle turned by <b>${turned.toFixed(0)}°</b>; its \\(\\SU(2)\\) lift ends at \\(a_0 = ${a0}\\), on its way from \\(-1\\) to \\(+1\\).<br>` + tail;
      }
      const key = html;
      if (key !== mathKey) { out.innerHTML = html; window.renderMath(out); mathKey = key; }
    }
    function step(t) {
      if (!playing) return;
      if (!root.isConnected) { playing = false; return; }
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      s = Math.min(1, s + dt / 5);
      sIn.value = s;
      draw();
      if (s >= 1) { playing = false; playBtn.textContent = "▶ untwist"; return; }
      requestAnimationFrame(step);
    }
    playBtn.addEventListener("click", () => {
      if (playing) { playing = false; playBtn.textContent = "▶ untwist"; return; }
      if (s >= 1) s = 0;
      playing = true; last = 0; playBtn.textContent = "❚❚ pause";
      requestAnimationFrame(step);
    });
    sIn.addEventListener("input", () => { s = +sIn.value; playing = false; playBtn.textContent = "▶ untwist"; draw(); });
    modeBtns.forEach((b) => b.addEventListener("click", () => {
      k = +b.dataset.mode; modeBtns.forEach((x) => x.classList.toggle("on", x === b));
      s = 0; sIn.value = 0; draw();
    }));
    for (const cv of [cvB, cvR]) {
      cv.style.touchAction = "none";
      let drag = null;
      cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; });
      cv.addEventListener("pointermove", (e) => {
        if (!drag) return;
        yaw += (e.clientX - drag[0]) * 0.01;
        pitch = Math.max(-1.45, Math.min(1.45, pitch + (e.clientY - drag[1]) * 0.01));
        drag = [e.clientX, e.clientY];
        draw();
      });
      const end = () => { drag = null; };
      cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    }
    palette();
    new ResizeObserver(() => draw()).observe(root);
    window.addEventListener("themechange", () => { palette(); draw(); });
    draw();
  };
})();


;

// Tool 4.2 · Turning a spinor. data-tool="u04-spinor"
// A spin-½ state ψ0 is rotated by U(θ, n̂) = cos(θ/2)𝟙 − i sin(θ/2) n̂·σ for 0 ≤ θ ≤ 720°.
// Left: the Bloch vector ⟨σ⟩ on the sphere (it turns at the full rate θ). Right: the overlap
// ⟨ψ0|ψ(θ)⟩ in the complex plane (it moves at the half rate and reaches −1 at 360°), and the
// interferometer intensity 1 + Re⟨ψ0|ψ(θ)⟩ = 1 + cos(θ/2) against 1 + cos θ for a vector.
(function () {
  "use strict";
  const PI = Math.PI, D = PI / 180;
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const conj = (a) => [a[0], -a[1]];
  const AXES = {
    x: { n: [1, 0, 0], tex: "\\sigma_x", label: "x" },
    y: { n: [0, 1, 0], tex: "\\sigma_y", label: "y" },
    z: { n: [0, 0, 1], tex: "\\sigma_z", label: "z" },
    d: { n: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)], tex: "\\tfrac{1}{\\sqrt3}(\\sigma_x+\\sigma_y+\\sigma_z)", label: "(1,1,1)/√3" },
  };
  // initial states by Bloch angles (ϑ, φ): ψ0 = (cos ϑ/2, e^{iφ} sin ϑ/2)
  const STATES = {
    up: { b: 0, p: 0, label: "spin up along z" },
    px: { b: 90, p: 0, label: "spin up along x" },
    tilt: { b: 60, p: 45, label: "tilted: ϑ = 60°, φ = 45°" },
  };
  // U(θ, n)ψ with U = c𝟙 − i s n·σ
  function apply(th, n, psi) {
    const c = Math.cos(th / 2), s = Math.sin(th / 2);
    // n·σ = [[nz, nx − i ny], [nx + i ny, −nz]]
    const a = psi[0], b = psi[1];
    const ns0 = cadd([n[2] * a[0], n[2] * a[1]], cm([n[0], -n[1]], b));
    const ns1 = cadd(cm([n[0], n[1]], a), [-n[2] * b[0], -n[2] * b[1]]);
    // −i s z = [s z_im, −s z_re]
    return [cadd([c * a[0], c * a[1]], [s * ns0[1], -s * ns0[0]]), cadd([c * b[0], c * b[1]], [s * ns1[1], -s * ns1[0]])];
  }
  function bloch(psi) {
    const ab = cm(conj(psi[0]), psi[1]);
    return [2 * ab[0], 2 * ab[1], psi[0][0] ** 2 + psi[0][1] ** 2 - psi[1][0] ** 2 - psi[1][1] ** 2];
  }
  const overlap = (p, q) => cadd(cm(conj(p[0]), q[0]), cm(conj(p[1]), q[1]));
  const num = (x, d = 2) => { const v = Math.abs(x) < 0.5 * 10 ** -d ? 0 : x; return v.toFixed(d); };
  // A complex number as TeX: { neg, body } so that a sign can be pulled out in front.
  function cparts(z) {
    const re = Math.abs(z[0]) < 0.005 ? 0 : z[0], im = Math.abs(z[1]) < 0.005 ? 0 : z[1];
    if (im === 0) return { neg: re < 0, body: num(Math.abs(re)) };
    if (re === 0) return { neg: im < 0, body: num(Math.abs(im)) + "\\,i" };
    return { neg: false, body: "(" + num(re) + (im < 0 ? " - " : " + ") + num(Math.abs(im)) + "\\,i)" };
  }
  const ctex = (z) => { const c = cparts(z); return (c.neg ? "-" : "") + c.body; };
  const cterm = (z) => { const c = cparts(z); return (c.neg ? " - " : " + ") + c.body; };

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u04-spinor"] = function (root) {
    root.innerHTML = `
      <div class="split">
        <div><canvas class="u04-cv" data-role="sphere" aria-label="Bloch sphere"></canvas>
          <div class="u04-cap">Bloch vector \\(\\langle\\vec\\sigma\\rangle\\): drag to turn the sphere</div></div>
        <div>
          <div class="tool-row"><label>\\(\\theta\\) <input type="range" min="0" max="720" step="1" value="0" data-role="th"></label>
            <span class="u04-val" data-role="thv"></span></div>
          <div class="tool-row"><button class="btn" type="button" data-role="play">▶ play</button>
            ${[0, 180, 360, 540, 720].map((a) => `<button class="btn" type="button" data-jump="${a}">${a}°</button>`).join("")}</div>
          <div class="tool-row"><label>axis \\(\\hat n\\) <select data-role="axis">${Object.keys(AXES).map((k) => `<option value="${k}"${k === "y" ? " selected" : ""}>${AXES[k].label}</option>`).join("")}</select></label>
            <label>start <select data-role="state">${Object.keys(STATES).map((k) => `<option value="${k}">${STATES[k].label}</option>`).join("")}</select></label></div>
          <div class="u04-dial"><canvas class="u04-cv" data-role="dial" aria-label="The overlap of the rotated state with the starting state, in the complex plane"></canvas>
            <div class="u04-cap">\\(\\braket{\\psi_0|\\psi(\\theta)}\\) in the complex plane</div></div>
        </div>
      </div>
      <div class="tool-out" data-role="out"></div>
      <canvas class="u04-cv u04-strip" data-role="strip" aria-label="Interferometer intensity against rotation angle"></canvas>
      <div class="u04-cap">if the rotation acts on one arm of an interferometer: intensity \\(1+\\cos\\frac\\theta2\\) (solid) for a spinor, \\(1+\\cos\\theta\\) (dashed) for a vector</div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const cvS = q("sphere"), cvD = q("dial"), cvI = q("strip"), thIn = q("th"), thV = q("thv"), out = q("out");
    const axisSel = q("axis"), stateSel = q("state"), playBtn = q("play");
    let th = 0, axis = "y", st = "up", yaw = -2.1, pitch = 0.38, playing = false, last = 0, pal = {};

    function palette() {
      const v = window.cssVar;
      pal = { ink: v("--ink"), ink2: v("--ink-2"), ink3: v("--ink-3"), rule: v("--rule"), paper: v("--paper"), shade: v("--shade"),
        acc: v("--accent"), c1: v("--c1"), c2: v("--c2"), c4: v("--c4"), sans: v("--sans"), serif: v("--serif") };
    }
    const psi0 = () => { const s = STATES[st], b = s.b * D, p = s.p * D; return [[Math.cos(b / 2), 0], [Math.cos(p) * Math.sin(b / 2), Math.sin(p) * Math.sin(b / 2)]]; };
    function cam(p) {
      const c = Math.cos(yaw), sn = Math.sin(yaw);
      const x1 = p[0] * c - p[1] * sn, y1 = p[0] * sn + p[1] * c;
      const Yc = p[2], Zc = -y1, cp = Math.cos(pitch), sp = Math.sin(pitch);
      return [x1, Yc * cp - Zc * sp, Yc * sp + Zc * cp];
    }
    function fit(cv, ratio) {
      const dpr = window.devicePixelRatio || 1, w = Math.max(120, cv.clientWidth || 300), h = Math.round(w * ratio);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + "px";
      }
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      return { ctx, w, h };
    }
    function line(ctx, pts, colour, width, dash) {
      if (pts.length < 2) return;
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
    }
    // Draw a 3D polyline, dashed and faint where it lies behind the sphere's centre plane.
    function curve3(ctx, P, pts3, colour, width) {
      let run = [], back = null;
      const flush = () => { if (run.length > 1) { ctx.globalAlpha = back ? 0.45 : 1; line(ctx, run, colour, width, back ? [4, 4] : null); ctx.globalAlpha = 1; } };
      for (const v of pts3) {
        const p = P(v), b = p[2] < 0;
        if (back !== null && b !== back) { run.push(p); flush(); run = [run[run.length - 1]]; }
        back = b; run.push(p);
      }
      flush();
    }

    function drawSphere(n, b0, bt, trail) {
      const { ctx, w, h } = fit(cvS, 1);
      const R = w * 0.36, cx = w / 2, cy = h / 2;
      const P = (v) => { const c = cam(v); return [cx + R * c[0], cy - R * c[1], c[2]]; };
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * PI); ctx.fillStyle = pal.shade; ctx.fill(); ctx.strokeStyle = pal.ink3; ctx.lineWidth = 1.2; ctx.stroke();
      const circ = (f) => Array.from({ length: 121 }, (_, i) => f((2 * PI * i) / 120));
      curve3(ctx, P, circ((t) => [Math.cos(t), Math.sin(t), 0]), pal.ink3, 1);
      curve3(ctx, P, circ((t) => [0, Math.cos(t), Math.sin(t)]), pal.rule, 1);
      ctx.font = "italic 13px " + pal.serif; ctx.textAlign = "center";
      for (const [v, name] of [[[1, 0, 0], "x"], [[0, 1, 0], "y"], [[0, 0, 1], "z"]]) {
        curve3(ctx, P, [v.map((x) => -1.2 * x), [0, 0, 0], v.map((x) => 1.2 * x)], pal.ink3, 1);
        const l = P(v.map((x) => 1.32 * x)); ctx.fillStyle = pal.ink2; ctx.fillText(name, l[0], l[1] + 4);
      }
      // rotation axis
      curve3(ctx, P, [n.map((x) => -1.25 * x), n.map((x) => 1.25 * x)], pal.c4, 2);
      const la = P(n.map((x) => 1.42 * x)); ctx.fillStyle = pal.c4; ctx.font = "bold italic 14px " + pal.serif; ctx.fillText("n", la[0], la[1] + 4);
      line(ctx, [[la[0] - 3.5, la[1] - 6], [la[0], la[1] - 9.5], [la[0] + 3.5, la[1] - 6]], pal.c4, 1.3);
      // trail and vectors
      curve3(ctx, P, trail, pal.c1, 2.2);
      const o = P([0, 0, 0]), p0 = P(b0), pt = P(bt);
      ctx.globalAlpha = 0.5; line(ctx, [o, p0], pal.ink2, 2, [3, 3]); ctx.globalAlpha = 1;
      line(ctx, [o, pt], pal.acc, 3);
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 5, 0, 2 * PI); ctx.fillStyle = pal.acc; ctx.fill();
    }
    function drawDial(ov, trailOv) {
      const { ctx, w, h } = fit(cvD, 0.62);
      const R = h * 0.36, cx = w / 2, cy = h / 2;
      const P = (z) => [cx + R * z[0], cy - R * z[1]];
      line(ctx, [[cx - R * 1.3, cy], [cx + R * 1.3, cy]], pal.rule, 1); line(ctx, [[cx, cy - R * 1.25], [cx, cy + R * 1.25]], pal.rule, 1);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * PI); ctx.strokeStyle = pal.ink3; ctx.lineWidth = 1; ctx.stroke();
      ctx.font = "12px " + pal.sans; ctx.fillStyle = pal.ink2; ctx.textAlign = "center";
      ctx.fillText("+1", cx + R + 12, cy + 16); ctx.fillText("−1", cx - R - 12, cy + 16);
      ctx.fillText("i", cx + 8, cy - R - 5); ctx.fillText("Re", cx + R * 1.3 - 8, cy - 6);
      line(ctx, trailOv.map(P), pal.c1, 2.2);
      const p = P(ov);
      line(ctx, [[cx, cy], p], pal.acc, 2.4);
      ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 2 * PI); ctx.fillStyle = pal.acc; ctx.fill();
    }
    function drawStrip() {
      const { ctx, w, h } = fit(cvI, 0.2);
      const x0 = 36, x1 = w - 12, y0 = h - 22, y1 = 10;
      const X = (a) => x0 + ((x1 - x0) * a) / 720, Y = (v) => y0 - ((y0 - y1) * v) / 2;
      line(ctx, [[x0, y0], [x1, y0]], pal.ink3, 1); line(ctx, [[x0, y0], [x0, y1]], pal.ink3, 1);
      ctx.font = "11px " + pal.sans; ctx.fillStyle = pal.ink2; ctx.textAlign = "center";
      for (const a of [0, 180, 360, 540, 720]) { ctx.fillText(a + "°", X(a), y0 + 14); if (a) line(ctx, [[X(a), y0], [X(a), y1]], pal.rule, 1, [2, 3]); }
      ctx.textAlign = "right"; ctx.fillText("2", x0 - 5, Y(2) + 4); ctx.fillText("0", x0 - 5, Y(0) + 4);
      const fn = (g) => Array.from({ length: 241 }, (_, i) => { const a = 3 * i; return [X(a), Y(g(a * D))]; });
      line(ctx, fn((t) => 1 + Math.cos(t)), pal.ink3, 1.5, [5, 4]);
      line(ctx, fn((t) => 1 + Math.cos(t / 2)), pal.acc, 2.4);
      line(ctx, [[X(th), y0], [X(th), y1]], pal.ink, 1.2);
      ctx.beginPath(); ctx.arc(X(th), Y(1 + Math.cos((th * D) / 2)), 4.5, 0, 2 * PI); ctx.fillStyle = pal.acc; ctx.fill();
    }

    let outKey = "";
    function draw() {
      const n = AXES[axis].n, p0 = psi0(), t = th * D;
      const pt = apply(t, n, p0), b0 = bloch(p0), bt = bloch(pt), ov = overlap(p0, pt);
      const M = Math.max(2, Math.round(th / 3));
      const trail = [], trailOv = [];
      for (let i = 0; i <= M; i++) { const ti = (t * i) / M, pi = apply(ti, n, p0); trail.push(bloch(pi)); trailOv.push(overlap(p0, pi)); }
      drawSphere(n, b0, bt, trail);
      drawDial(ov, trailOv);
      drawStrip();
      thV.textContent = th + "°";
      const c = Math.cos(t / 2), s = Math.sin(t / 2);
      let U;
      if (Math.abs(s) < 1e-9) U = c > 0 ? "+\\id" : "-\\id";
      else U = `${num(c)}\\,\\id ${s >= 0 ? "-" : "+"} ${num(Math.abs(s))}\\,i\\,${AXES[axis].tex}`;
      const lines = [
        `\\(U(\\theta,\\hat n) = ${U}\\)`,
        `\\(\\ket{\\psi(\\theta)} = ${ctex(pt[0])}\\ket{\\uparrow}${cterm(pt[1])}\\ket{\\downarrow}\\)`,
        `\\(\\langle\\vec\\sigma\\rangle = (${bt.map((x) => num(x)).join(",\\ ")})\\), \\(\\quad\\braket{\\psi_0|\\psi(\\theta)} = ${ctex(ov)}\\)` +
          (th === 360 ? " — the same direction, but \\(-1\\) times the state" : th === 720 ? " — home at last" : ""),
      ];
      const html = lines.join("<br>");
      if (html !== outKey) { out.innerHTML = html; window.renderMath(out); outKey = html; }
    }
    function setTheta(v) { th = Math.max(0, Math.min(720, Math.round(v))); thIn.value = th; draw(); }
    function stop() { playing = false; playBtn.textContent = "▶ play"; }
    let animT = 0;
    function stepAnim(ts) {
      if (!playing) return;
      if (!root.isConnected) { playing = false; return; }
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
      last = ts;
      animT = Math.min(720, animT + 90 * dt);
      setTheta(animT);
      if (animT >= 720) { stop(); return; }
      requestAnimationFrame(stepAnim);
    }
    playBtn.addEventListener("click", () => {
      if (playing) { stop(); return; }
      if (th >= 720) th = 0;
      animT = th; playing = true; last = 0; playBtn.textContent = "❚❚ pause";
      requestAnimationFrame(stepAnim);
    });
    thIn.addEventListener("input", () => { stop(); setTheta(+thIn.value); });
    root.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () => { stop(); setTheta(+b.dataset.jump); }));
    axisSel.addEventListener("change", () => { axis = axisSel.value; draw(); });
    stateSel.addEventListener("change", () => { st = stateSel.value; draw(); });
    cvS.style.touchAction = "none";
    let drag = null;
    cvS.addEventListener("pointerdown", (e) => { cvS.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; });
    cvS.addEventListener("pointermove", (e) => {
      if (!drag) return;
      yaw += (e.clientX - drag[0]) * 0.01;
      pitch = Math.max(-1.45, Math.min(1.45, pitch + (e.clientY - drag[1]) * 0.01));
      drag = [e.clientX, e.clientY];
      draw();
    });
    const end = () => { drag = null; };
    cvS.addEventListener("pointerup", end); cvS.addEventListener("pointercancel", end);
    palette();
    new ResizeObserver(() => draw()).observe(root);
    window.addEventListener("themechange", () => { palette(); draw(); });
    draw();
  };
})();


;

// Unit 5 spin tools.
//   data-tool="u05-matrices"  exact J_z, J_±, J_x, J_y, J^2 matrices for any j, with live checks
//   data-tool="u05-wigner"    the Wigner d-matrix d^j(β) as a heat map, with |d_{m'm}|^2 for a chosen column
// Basis order everywhere: m = j, j-1, ..., -j (rows and columns). Condon–Shortley phases.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};

  // j is stored as the integer J2 = 2j; m as M2 = 2m.
  const jList = (max2) => Array.from({ length: max2 + 1 }, (_, i) => i);
  const halfTeX = (n2) => {
    if (n2 % 2 === 0) return String(n2 / 2);
    return `${n2 < 0 ? "-" : ""}\\tfrac{${Math.abs(n2)}}{2}`;
  };
  const halfTxt = (n2) => (n2 % 2 === 0 ? String(n2 / 2) : `${n2 < 0 ? "−" : ""}${Math.abs(n2)}/2`).replace(/^-/, "−");
  const ms = (J2) => Array.from({ length: J2 + 1 }, (_, r) => J2 - 2 * r);
  // sqrt(n) as a*sqrt(b) in TeX.
  const sqTeX = (n) => {
    if (n === 0) return "0";
    let a = 1, b = n;
    for (let f = 2; f * f <= b; f++) while (b % (f * f) === 0) { b /= f * f; a *= f; }
    if (b === 1) return String(a);
    return (a === 1 ? "" : String(a)) + `\\sqrt{${b}}`;
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const fracTeX = (p, q) => {
    const g = gcd(p, q); p /= g; q /= g;
    return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`;
  };
  // n for <m+1|J+|m> with M2 = 2m: (j-m)(j+m+1) = (J2-M2)(J2+M2+2)/4.
  const nPlus = (J2, M2) => ((J2 - M2) * (J2 + M2 + 2)) / 4;
  const pmat = (rows) => `\\begin{pmatrix}${rows.map((r) => r.join("&")).join("\\\\")}\\end{pmatrix}`;

  // Complex matrices as {re, im} arrays of arrays.
  const zeros = (n) => Array.from({ length: n }, () => new Array(n).fill(0));
  const cm = (n) => ({ re: zeros(n), im: zeros(n) });
  const cmul = (A, B) => {
    const n = A.re.length, C = cm(n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      let r = 0, s = 0;
      for (let k = 0; k < n; k++) {
        r += A.re[i][k] * B.re[k][j] - A.im[i][k] * B.im[k][j];
        s += A.re[i][k] * B.im[k][j] + A.im[i][k] * B.re[k][j];
      }
      C.re[i][j] = r; C.im[i][j] = s;
    }
    return C;
  };
  const numeric = (J2) => {
    const n = J2 + 1, M = ms(J2), Jx = cm(n), Jy = cm(n), Jz = cm(n);
    for (let c = 0; c < n; c++) {
      Jz.re[c][c] = M[c] / 2;
      if (c > 0) {
        const v = Math.sqrt(nPlus(J2, M[c])); // row c-1, col c
        Jx.re[c - 1][c] = v / 2; Jx.re[c][c - 1] = v / 2;
        Jy.im[c - 1][c] = -v / 2; Jy.im[c][c - 1] = v / 2;
      }
    }
    return { Jx, Jy, Jz };
  };
  // Eigenvalues of a real symmetric matrix (cyclic Jacobi).
  const jacobiEig = (S) => {
    const n = S.length, A = S.map((r) => r.slice());
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
      if (off < 1e-26) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = A[k][p], akq = A[k][q];
          A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k], aqk = A[q][k];
          A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk;
        }
      }
    }
    return A.map((r, i) => r[i]).sort((a, b) => b - a);
  };

  const btnRow = (role, items, cur) =>
    items.map((it) => `<button class="btn${it.v === cur ? " on" : ""}" data-${role}="${it.v}">${it.label}</button>`).join("");

  // ---------------------------------------------------------------- matrices
  window.BOOK_TOOLS["u05-matrices"] = function (root) {
    const ops = [
      { v: "z", label: "\\(J_z\\)" }, { v: "p", label: "\\(J_+\\)" }, { v: "m", label: "\\(J_-\\)" },
      { v: "x", label: "\\(J_x\\)" }, { v: "y", label: "\\(J_y\\)" }, { v: "c", label: "\\(J^2\\)" },
    ];
    const js = jList(8).map((J2) => ({ v: String(J2), label: `\\(${halfTeX(J2)}\\)` }));
    let J2 = 3, op = "p";
    root.innerHTML = `
      <div class="tool-row"><span>\\(j=\\)</span>${btnRow("j", js, String(J2))}</div>
      <div class="tool-row"><span>operator</span>${btnRow("op", ops, op)}</div>
      <div class="u05-mat" data-role="mat"></div>
      <div class="u05-basis" data-role="basis"></div>
      <div class="tool-out" data-role="rule"></div>
      <div class="u05-checks" data-role="checks"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);

    const texOf = () => {
      const M = ms(J2), n = J2 + 1, Z = () => zeros(n).map((r) => r.map(() => "0"));
      const half = J2 % 2 === 1;
      if (op === "z") {
        const R = Z();
        M.forEach((m2, i) => { R[i][i] = half ? String(m2) : String(m2 / 2); });
        return `J_z = ${half ? "\\tfrac12" : ""}${pmat(R)}`;
      }
      if (op === "c") {
        const R = Z();
        for (let i = 0; i < n; i++) R[i][i] = "1";
        const v = fracTeX(J2 * (J2 + 2), 4);
        return `J^2 = ${v === "0" ? "0\\cdot" : v}${pmat(R)}`;
      }
      const R = Z();
      for (let c = 1; c < n; c++) {
        const s = sqTeX(nPlus(J2, M[c]));
        if (op === "p") R[c - 1][c] = s;
        else if (op === "m") R[c][c - 1] = s;
        else if (op === "x") { R[c - 1][c] = s; R[c][c - 1] = s; }
        else { R[c - 1][c] = s; R[c][c - 1] = `-${s}`; }
      }
      const name = { p: "J_+", m: "J_-", x: "J_x", y: "J_y" }[op];
      return `${name} = ${op === "x" ? "\\tfrac12" : op === "y" ? "\\tfrac1{2i}" : ""}${pmat(R)}`;
    };
    const rules = {
      z: "\\bra{j\\,m'}J_z\\ket{j\\,m} = m\\,\\delta_{m'm}",
      p: "\\bra{j\\,m{+}1}J_+\\ket{j\\,m} = \\sqrt{(j-m)(j+m+1)}",
      m: "\\bra{j\\,m{-}1}J_-\\ket{j\\,m} = \\sqrt{(j+m)(j-m+1)}",
      x: "J_x = \\tfrac12(J_+ + J_-)",
      y: "J_y = \\tfrac1{2i}(J_+ - J_-)",
      c: "J^2 = J_x^2+J_y^2+J_z^2 = j(j+1)\\,\\id",
    };
    const fmtErr = (e) => (e < 1e-12 ? `\\lt 10^{-12}` : e.toExponential(1));
    const draw = () => {
      window.tex(texOf(), q("mat"), true);
      q("mat").style.fontSize = J2 >= 7 ? "0.8em" : J2 >= 5 ? "0.9em" : "";
      const M = ms(J2);
      q("basis").innerHTML = `rows and columns: ${window.tex(`m = ${M.map(halfTeX).join(",\\ ")}`)} &nbsp;·&nbsp; dimension ${window.tex(`2j+1 = ${J2 + 1}`)}`;
      window.tex(rules[op], q("rule"), false);
      const { Jx, Jy, Jz } = numeric(J2), n = J2 + 1, jj = (J2 * (J2 + 2)) / 4;
      const XY = cmul(Jx, Jy), YX = cmul(Jy, Jx);
      let e1 = 0, e2 = 0;
      const sq = [cmul(Jx, Jx), cmul(Jy, Jy), cmul(Jz, Jz)];
      for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
        const re = XY.re[i][k] - YX.re[i][k] + Jz.im[i][k], im = XY.im[i][k] - YX.im[i][k] - Jz.re[i][k];
        e1 = Math.max(e1, Math.hypot(re, im));
        const cre = sq[0].re[i][k] + sq[1].re[i][k] + sq[2].re[i][k] - (i === k ? jj : 0);
        const cim = sq[0].im[i][k] + sq[1].im[i][k] + sq[2].im[i][k];
        e2 = Math.max(e2, Math.hypot(cre, cim));
      }
      const ev = jacobiEig(Jx.re), e3 = Math.max(...ev.map((v, i) => Math.abs(v - M[i] / 2)));
      const ok = (e) => (e < 1e-9 ? ` <span class="u05-ok">✓</span>` : " ✗");
      q("checks").innerHTML =
        `Numerical checks: largest entry of ${window.tex("[J_x,J_y]-iJ_z")} is ${window.tex(fmtErr(e1))}${ok(e1)}; ` +
        `of ${window.tex("J^2-j(j+1)\\,\\id")}, ${window.tex(fmtErr(e2))}${ok(e2)}; ` +
        `eigenvalues of ${window.tex("J_x")}: ${ev.map((v) => (Math.abs(v) < 5e-10 ? 0 : v).toFixed(3).replace("-", "−")).join(", ")}, the same ladder as ${window.tex("J_z")}${ok(e3)}`;
    };
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.j != null) { J2 = Number(b.dataset.j); root.querySelectorAll("[data-j]").forEach((x) => x.classList.toggle("on", x === b)); }
      if (b.dataset.op != null) { op = b.dataset.op; root.querySelectorAll("[data-op]").forEach((x) => x.classList.toggle("on", x === b)); }
      draw();
    });
    draw();
  };

  // ---------------------------------------------------------------- Wigner d
  const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  // d^j_{m'm}(β) by Wigner's formula (5.14); arguments doubled (J2 = 2j, P2 = 2m', M2 = 2m).
  const wignerD = (J2, P2, M2, beta) => {
    const c = Math.cos(beta / 2), s = Math.sin(beta / 2);
    const jpm = (J2 + M2) / 2, jmm = (J2 - M2) / 2, jpp = (J2 + P2) / 2, jmp = (J2 - P2) / 2, dm = (P2 - M2) / 2;
    const pre = Math.sqrt(fact(jpm) * fact(jmm) * fact(jpp) * fact(jmp));
    let sum = 0;
    for (let k = Math.max(0, -dm); k <= Math.min(jpm, jmp); k++) {
      const sign = (k + dm) % 2 === 0 ? 1 : -1;
      sum += sign * pre / (fact(jpm - k) * fact(k) * fact(jmp - k) * fact(k + dm)) *
        Math.pow(c, J2 - 2 * k - dm) * Math.pow(s, 2 * k + dm);
    }
    return sum;
  };
  window.BOOK_TOOLS["u05-wigner"] = function (root) {
    const js = jList(8).slice(1).map((J2) => ({ v: String(J2), label: `\\(${halfTeX(J2)}\\)` }));
    let J2 = 2, col = 0, beta = Math.PI / 3, raf = 0, last = 0;
    root.innerHTML = `
      <div class="tool-row"><span>\\(j=\\)</span>${btnRow("j", js, String(J2))}</div>
      <div class="tool-row">
        <label>\\(\\beta\\) <input type="range" min="0" max="${(4 * Math.PI).toFixed(4)}" step="0.005" value="${beta}" data-role="beta" aria-label="beta"></label>
        <span data-role="bval"></span>
        <button class="btn" data-role="play">play</button>
        <button class="btn" data-preset="${Math.PI / 2}">\\(\\pi/2\\)</button>
        <button class="btn" data-preset="${Math.PI}">\\(\\pi\\)</button>
        <button class="btn" data-preset="${2 * Math.PI}">\\(2\\pi\\)</button>
      </div>
      <div class="split">
        <div class="u05-svgwrap"><svg data-role="heat"></svg></div>
        <div class="u05-svgwrap"><svg data-role="bars"></svg><div class="u05-basis" data-role="cap"></div></div>
      </div>
      <div class="u05-checks" data-role="note"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const slider = q("beta");
    const mk = (svg, tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v); else e.setAttribute(k, v);
      }
      if (text != null) e.textContent = text;
      svg.appendChild(e);
      return e;
    };
    const draw = () => {
      const M = ms(J2), n = J2 + 1;
      const d = M.map((p) => M.map((m) => wignerD(J2, p, m, beta)));
      // Heat map.
      const cell = 46, L = 46, T = 40, W = L + n * cell + 6, H = T + n * cell + 6;
      const heat = q("heat");
      heat.innerHTML = "";
      heat.setAttribute("viewBox", `0 0 ${W} ${H}`);
      heat.setAttribute("width", W); heat.setAttribute("height", H);
      mk(heat, "text", { x: L + (n * cell) / 2, y: 12, "text-anchor": "middle", "font-size": 11, fill: "var(--ink-3)", "font-family": "var(--sans)" }, "column m (start)");
      mk(heat, "text", { x: 10, y: T + (n * cell) / 2, "text-anchor": "middle", "font-size": 11, fill: "var(--ink-3)", "font-family": "var(--sans)", transform: `rotate(-90 10 ${T + (n * cell) / 2})` }, "row m′ (measured)");
      M.forEach((m, c) => {
        const t = mk(heat, "text", { x: L + c * cell + cell / 2, y: T - 8, "text-anchor": "middle", "font-size": 12, fill: c === col ? "var(--accent)" : "var(--ink-2)", "font-family": "var(--sans)" }, halfTxt(m));
        t.classList.add("u05-cell"); t.dataset.col = c;
      });
      M.forEach((p, r) => mk(heat, "text", { x: L - 8, y: T + r * cell + cell / 2 + 4, "text-anchor": "end", "font-size": 12, fill: "var(--ink-2)", "font-family": "var(--sans)" }, halfTxt(p)));
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const v = d[r][c], a = Math.abs(v);
        const g = mk(heat, "g", {});
        g.classList.add("u05-cell"); g.dataset.col = c;
        mk(g, "rect", { x: L + c * cell + 1, y: T + r * cell + 1, width: cell - 2, height: cell - 2, rx: 3, fill: v >= 0 ? "var(--pos)" : "var(--neg)", "fill-opacity": (0.06 + 0.74 * a).toFixed(3), stroke: "var(--rule)", "stroke-width": 0.6 });
        mk(g, "text", { x: L + c * cell + cell / 2, y: T + r * cell + cell / 2 + 4, "text-anchor": "middle", "font-size": n > 7 ? 10 : 11, fill: "var(--ink)", "font-family": "var(--sans)" },
          (Math.abs(v) < 0.0005 ? "0" : v.toFixed(2)).replace("-", "−"));
      }
      mk(heat, "rect", { x: L + col * cell, y: T - 22, width: cell, height: n * cell + 22, rx: 4, fill: "none", stroke: "var(--accent)", "stroke-width": 2.2 });
      // Probability bars for the chosen column.
      const bars = q("bars"), bw = Math.max(22, Math.min(44, 280 / n)), BL = 34, BT = 14, BH = 150, BW = BL + n * bw + 10;
      bars.innerHTML = "";
      bars.setAttribute("viewBox", `0 0 ${BW} ${BT + BH + 34}`);
      bars.setAttribute("width", BW); bars.setAttribute("height", BT + BH + 34);
      [0, 0.5, 1].forEach((v) => {
        const y = BT + BH * (1 - v);
        mk(bars, "line", { x1: BL - 4, x2: BL + n * bw, y1: y, y2: y, stroke: "var(--rule)", "stroke-dasharray": v ? "3 3" : "" });
        mk(bars, "text", { x: BL - 7, y: y + 4, "text-anchor": "end", "font-size": 10, fill: "var(--ink-3)", "font-family": "var(--sans)" }, String(v));
      });
      let sum = 0;
      M.forEach((p, r) => {
        const P = d[r][col] ** 2; sum += P;
        mk(bars, "rect", { x: BL + r * bw + bw * 0.18, y: BT + BH * (1 - P), width: bw * 0.64, height: Math.max(0.5, BH * P), fill: "var(--accent)", rx: 2 });
        mk(bars, "text", { x: BL + r * bw + bw / 2, y: BT + BH + 14, "text-anchor": "middle", "font-size": 11, fill: "var(--ink-2)", "font-family": "var(--sans)" }, halfTxt(p));
      });
      mk(bars, "text", { x: BL + (n * bw) / 2, y: BT + BH + 30, "text-anchor": "middle", "font-size": 11, fill: "var(--ink-3)", "font-family": "var(--sans)" }, "m′");
      q("cap").innerHTML = `start in ${window.tex(`\\ket{${halfTeX(J2)}\\,${halfTeX(M[col])}}`)}, rotate by ${window.tex("\\beta")} about ${window.tex("y")}, measure ${window.tex("J_z")}: ${window.tex(`P(m') = |d^{${halfTeX(J2)}}_{m',${halfTeX(M[col])}}(\\beta)|^2`)}, total ${sum.toFixed(3)}`;
      // Readout and orthogonality check.
      const deg = (beta * 180) / Math.PI;
      q("bval").textContent = `${beta.toFixed(3)} rad = ${deg.toFixed(1)}°`;
      let err = 0;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        let s = 0;
        for (let r = 0; r < n; r++) s += d[r][a] * d[r][b];
        err = Math.max(err, Math.abs(s - (a === b ? 1 : 0)));
      }
      const k2 = beta / (2 * Math.PI), near = Math.abs(k2 - Math.round(k2)) < 0.002 && Math.round(k2) > 0;
      let note = `${window.tex("d^j(\\beta)")} is real orthogonal: largest entry of ${window.tex("d^{\\mathsf T}d-\\id")} is ${err < 1e-12 ? window.tex("\\lt 10^{-12}") : err.toExponential(1)}. `;
      if (near) {
        const sgn = (J2 * Math.round(k2)) % 2 ? -1 : 1;
        note += `<b>At ${window.tex(Math.round(k2) === 1 ? "\\beta = 2\\pi" : "\\beta = 4\\pi")}: ${window.tex(`d^{${halfTeX(J2)}} = ${sgn < 0 ? "-" : "+"}\\id`)}</b>${sgn < 0 ? `, the sign ${window.tex("(-1)^{2j}")} of a half-integer spin.` : "."}`;
      } else if (Math.abs(beta - Math.PI) < 0.003) {
        note += `At ${window.tex("\\beta=\\pi")} the matrix is anti-diagonal: ${window.tex("\\ket{j\\,m}\\to\\pm\\ket{j\\,{-m}}")}.`;
      }
      q("note").innerHTML = note;
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; q("play").textContent = "play"; q("play").classList.remove("on"); };
    const tick = (t) => {
      if (last) {
        beta += ((t - last) / 1000) * 0.8;
        if (beta >= 4 * Math.PI) { beta = 4 * Math.PI; slider.value = beta; draw(); stop(); return; }
        slider.value = beta;
        draw();
      }
      last = t;
      raf = requestAnimationFrame(tick);
    };
    q("play").addEventListener("click", () => {
      if (raf) { stop(); return; }
      if (beta >= 4 * Math.PI - 1e-3) beta = 0;
      last = 0; q("play").textContent = "pause"; q("play").classList.add("on");
      raf = requestAnimationFrame(tick);
    });
    slider.addEventListener("input", () => { stop(); beta = Number(slider.value); draw(); });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b && b.dataset.j != null) {
        J2 = Number(b.dataset.j); col = Math.min(col, J2);
        root.querySelectorAll("[data-j]").forEach((x) => x.classList.toggle("on", x === b));
        draw(); return;
      }
      if (b && b.dataset.preset != null) { stop(); beta = Number(b.dataset.preset); slider.value = beta; draw(); return; }
      const c = e.target.closest(".u05-cell");
      if (c && c.dataset.col != null) { col = Number(c.dataset.col); draw(); }
    });
    draw();
  };
})();


;

// Unit 5 magnetic-resonance tool.
//   data-tool="u05-rabi"  Rabi oscillations of a spin j on the Bloch sphere, in the rotating or lab frame.
// Rotating frame: H = Δ J_z + Ω J_x, so the spin direction turns about n = (Ω, 0, Δ)/Ω_R by the angle Ω_R t.
// Starting state |j j>; it stays a spin-coherent state, so P(m') = C(2j, j-m') cos^{2(j+m')}(β/2) sin^{2(j-m')}(β/2).
(function () {
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  const TAU = 2 * Math.PI, MAXT = 4 * Math.PI, LAB_RATIO = 6; // nominal drive frequency ω = 6Ω in the lab view
  const rot = (v, n, a) => { // Rodrigues: rotate v about unit n by angle a
    const c = Math.cos(a), s = Math.sin(a), d = n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
    const x = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
    return [0, 1, 2].map((i) => v[i] * c + x[i] * s + n[i] * d * (1 - c));
  };
  const rotZ = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
  const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
  const halfTxt = (n2) => (n2 < 0 ? "−" : "") + (n2 % 2 === 0 ? String(Math.abs(n2) / 2) : `${Math.abs(n2)}/2`);

  window.BOOK_TOOLS["u05-rabi"] = function (root) {
    let J2 = 1, det = 0, area = Math.PI / 2, lab = false, yaw = -0.62, elev = 0.36, raf = 0, last = 0;
    root.innerHTML = `
      <div class="tool-row"><span>\\(j=\\)</span>
        <button class="btn" data-j="1">\\(\\tfrac12\\)</button><button class="btn" data-j="2">\\(1\\)</button><button class="btn" data-j="3">\\(\\tfrac32\\)</button>
        <span style="margin-left:0.6rem">frame</span>
        <button class="btn" data-frame="rot">rotating</button><button class="btn" data-frame="lab">lab</button>
      </div>
      <div class="tool-row">
        <label>detuning \\(\\Delta/\\Omega\\) <input type="range" min="-3" max="3" step="0.05" value="0" data-role="det" aria-label="detuning"></label>
        <span data-role="detv"></span>
      </div>
      <div class="tool-row">
        <label>pulse area \\(\\Omega t\\) <input type="range" min="0" max="${MAXT.toFixed(4)}" step="0.005" value="${area}" data-role="area" aria-label="pulse area"></label>
        <span data-role="areav"></span>
        <button class="btn" data-role="play">play</button>
        <button class="btn" data-preset="${Math.PI / 2}">\\(\\pi/2\\)</button>
        <button class="btn" data-preset="${Math.PI}">\\(\\pi\\)</button>
        <button class="btn" data-preset="${TAU}">\\(2\\pi\\)</button>
      </div>
      <div class="split">
        <canvas class="u05-bloch" data-role="sphere" aria-label="Bloch sphere; drag to turn"></canvas>
        <div>
          <div class="u05-basis">populations \\(P(m')\\)</div>
          <div class="u05-pops" data-role="pops"></div>
          <canvas class="u05-plot" data-role="plot"></canvas>
          <div class="u05-basis" data-role="legend"></div>
          <div class="u05-flag" data-role="flag"></div>
          <div class="u05-basis" data-role="ulabel"></div>
          <div class="u05-umat" data-role="umat"></div>
        </div>
      </div>
      <div class="u05-checks" data-role="out"></div>`;
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const cv = q("sphere"), plot = q("plot");
    let pal = {};
    const palette = () => {
      const v = (k) => window.cssVar(k) || "#888";
      pal = { ink: v("--ink"), ink2: v("--ink-2"), ink3: v("--ink-3"), rule: v("--rule"), acc: v("--accent"), c2: v("--c2"), c3: v("--c3"), neg: v("--neg"), sans: v("--sans") || "sans-serif" };
    };
    palette();

    const state = (a) => { // Bloch vector after pulse area a (= Ω t), plus axis, in the chosen frame
      const OR = Math.hypot(1, det), n = [1 / OR, 0, det / OR];
      let u = rot([0, 0, 1], n, OR * a), axis = n;
      if (lab) { u = rotZ(u, LAB_RATIO * a); axis = rotZ(n, LAB_RATIO * a); }
      return { u, axis, phi: OR * a };
    };
    const pops = (uz) => {
      const c2 = Math.max(0, (1 + uz) / 2), s2 = Math.max(0, (1 - uz) / 2);
      const out = [];
      for (let r = 0; r <= J2; r++) out.push(binom(J2, r) * Math.pow(c2, J2 - r) * Math.pow(s2, r)); // m' = j - r
      return out;
    };
    const fitCanvas = (c, h) => {
      const dpr = window.devicePixelRatio || 1, W = c.clientWidth || 300, H = h || c.clientHeight || W;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      const g = c.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      return { g, W, H };
    };

    const drawSphere = () => {
      const { g, W, H } = fitCanvas(cv);
      const R = Math.min(W, H) * 0.36, cx = W / 2, cy = H / 2 + 4;
      const cy_ = Math.cos(yaw), sy_ = Math.sin(yaw), ce = Math.cos(elev), se = Math.sin(elev);
      const P = (p) => { // orthographic projection; returns screen x, y and depth (towards viewer > 0)
        const x1 = p[0] * cy_ - p[1] * sy_, y1 = p[0] * sy_ + p[1] * cy_;
        return [cx + R * y1, cy - R * (p[2] * ce - x1 * se), x1 * ce + p[2] * se];
      };
      const curve = (pts, color, width, dashBack) => {
        for (let i = 1; i < pts.length; i++) {
          const a = P(pts[i - 1]), b = P(pts[i]), back = a[2] + b[2] < 0;
          g.strokeStyle = color; g.lineWidth = width; g.globalAlpha = back ? 0.35 : 1;
          g.setLineDash(back && dashBack ? [3, 4] : []);
          g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        }
        g.globalAlpha = 1; g.setLineDash([]);
      };
      g.strokeStyle = pal.ink3; g.lineWidth = 1.2;
      g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
      const circ = (f) => Array.from({ length: 97 }, (_, i) => f((i / 96) * TAU));
      curve(circ((t) => [Math.cos(t), Math.sin(t), 0]), pal.ink3, 1, true);
      curve(circ((t) => [Math.cos(t), 0, Math.sin(t)]), pal.rule, 0.8, true);
      const label = (p, txt, col) => { const s = P(p); g.fillStyle = col; g.fillText(txt, s[0], s[1]); };
      g.font = `13px ${pal.sans}`; g.textAlign = "center"; g.textBaseline = "middle";
      [[1, 0, 0, "x"], [0, 1, 0, "y"], [0, 0, 1, "z"]].forEach(([x, y, z, t]) => {
        curve([[-x, -y, -z], [x, y, z]], pal.ink3, 0.8, true);
        label([1.17 * x, 1.17 * y, 1.17 * z], t, pal.ink2);
      });
      const st = state(area), ax = st.axis;
      // Rotation axis n (effective field in the rotating frame).
      g.setLineDash([6, 4]); curve([[-ax[0], -ax[1], -ax[2]], ax], pal.c2, 1.8, false); g.setLineDash([]);
      const tip = P(ax);
      g.fillStyle = pal.c2; g.fillText("n̂", tip[0] + 10, tip[1] - 12);
      // Trajectory so far.
      const N = Math.max(2, Math.ceil(area / 0.02)), path = [];
      for (let i = 0; i <= N; i++) path.push(state((area * i) / N).u);
      curve(path, pal.acc, 1.6, true);
      // Current spin direction.
      const u = st.u, o = P([0, 0, 0]), e = P(u);
      g.strokeStyle = pal.ink; g.lineWidth = 3; g.globalAlpha = e[2] < 0 ? 0.55 : 1;
      g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(e[0], e[1]); g.stroke();
      g.fillStyle = pal.acc; g.beginPath(); g.arc(e[0], e[1], 6, 0, TAU); g.fill();
      g.globalAlpha = 1;
      g.fillStyle = pal.ink3; g.font = `11px ${pal.sans}`; g.textAlign = "left"; g.textBaseline = "alphabetic";
      g.fillText(lab ? `lab frame (drive at ω = ${LAB_RATIO}Ω)` : "rotating frame", 8, H - 8);
    };

    const drawPlot = () => {
      const { g, W, H } = fitCanvas(plot, 150);
      const L = 30, Rm = 8, T = 10, B = 22, x = (a) => L + ((W - L - Rm) * a) / MAXT, y = (v) => T + (H - T - B) * (1 - v);
      g.font = `10px ${pal.sans}`; g.fillStyle = pal.ink3; g.strokeStyle = pal.rule; g.lineWidth = 1;
      g.textAlign = "right"; g.textBaseline = "middle";
      [1, 0.5, 0].forEach((v) => { g.beginPath(); g.moveTo(L, y(v)); g.lineTo(W - Rm, y(v)); g.stroke(); g.fillText(String(v), L - 4, y(v)); });
      g.textAlign = "center"; g.textBaseline = "top";
      ["0", "π", "2π", "3π", "4π"].forEach((t, i) => { g.fillText(t, x(i * Math.PI), H - B + 5); g.beginPath(); g.moveTo(x(i * Math.PI), T); g.lineTo(x(i * Math.PI), H - B); g.stroke(); });
      g.textAlign = "left"; g.fillText("Ωt", 2, H - B + 5);
      const OR = Math.hypot(1, det), n = [1 / OR, 0, det / OR], M = 400;
      const series = (f, col, dash) => {
        g.strokeStyle = col; g.lineWidth = 1.8; g.setLineDash(dash); g.beginPath();
        for (let i = 0; i <= M; i++) { const a = (MAXT * i) / M, v = f(rot([0, 0, 1], n, OR * a)[2]); i ? g.lineTo(x(a), y(v)) : g.moveTo(x(a), y(v)); }
        g.stroke(); g.setLineDash([]);
      };
      series((uz) => Math.pow(Math.max(0, (1 - uz) / 2), J2), pal.acc, []);
      series((uz) => (1 - uz) / 2, pal.c3, [5, 3]);
      g.strokeStyle = pal.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(x(area), T); g.lineTo(x(area), H - B); g.stroke();
    };

    const fmtC = (re, im) => {
      const f = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3);
      const r = f(re), i = f(Math.abs(im));
      return `${r.startsWith("-") ? "−" + r.slice(1) : " " + r} ${im < -0.0005 ? "−" : "+"} ${i}i`;
    };
    const info = () => {
      const st = state(area), P = pops(st.u[2]);
      q("pops").innerHTML = P.map((p, r) => `<div><span>${p.toFixed(2)}</span><div class="u05-bar" style="height:${(p * 64).toFixed(1)}px"></div><span>${halfTxt(J2 - 2 * r)}</span></div>`).join("");
      // Spin-1/2 evolution operator in the rotating frame: U = cos(φ/2) − i sin(φ/2) n·σ.
      const OR = Math.hypot(1, det), nx = 1 / OR, nz = det / OR, c = Math.cos(st.phi / 2), s = Math.sin(st.phi / 2);
      q("umat").textContent = `⎛${fmtC(c, -s * nz)}   ${fmtC(0, -s * nx)} ⎞\n⎝${fmtC(0, -s * nx)}   ${fmtC(c, s * nz)} ⎠`;
      const k = st.phi / TAU, near = Math.abs(k - Math.round(k)) < 0.002 && Math.round(k) > 0;
      let flag = "";
      if (near) {
        const sgn = (J2 * Math.round(k)) % 2 ? "−" : "+";
        flag = `rotation by ${Math.round(k) === 1 ? "2π" : "4π"}: every direction is back, and D = ${sgn}1 for j = ${halfTxt(J2)}` + (sgn === "−" ? " (U = −1)" : "");
      }
      q("flag").textContent = flag;
      const deg = (st.phi * 180) / Math.PI;
      q("out").innerHTML = `Generalised Rabi frequency ${window.tex(`\\Omega_R/\\Omega = ${OR.toFixed(3)}`)}; rotation angle ${window.tex(`\\Omega_R t = ${st.phi.toFixed(3)}`)} (${deg.toFixed(1)}°). ` +
        `Tilt from ${window.tex("z")}: ${(Math.acos(Math.max(-1, Math.min(1, st.u[2]))) * 180 / Math.PI).toFixed(1)}°; ${window.tex(`\\langle J_z\\rangle/j = ${st.u[2].toFixed(3)}`)}. ` +
        `Largest possible flip probability for spin ½, by (5.31): ${window.tex(`\\Omega^2/(\\Omega^2+\\Delta^2) = ${(1 / (1 + det * det)).toFixed(3)}`)}.`;
      q("detv").textContent = det.toFixed(2).replace("-", "−");
      q("areav").textContent = `${(area / Math.PI).toFixed(3)} π`;
    };
    const draw = () => { drawSphere(); drawPlot(); info(); };
    const setOn = (sel, on) => root.querySelectorAll(sel).forEach((b) => b.classList.toggle("on", on(b)));
    const sync = () => {
      setOn("[data-j]", (b) => Number(b.dataset.j) === J2);
      setOn("[data-frame]", (b) => (b.dataset.frame === "lab") === lab);
    };

    q("legend").innerHTML = `<span style="display:inline-block;width:1.6em;border-top:2px solid var(--accent);vertical-align:middle"></span> \\(P(m{=}{-j})\\) &nbsp; <span style="display:inline-block;width:1.6em;border-top:2px dashed var(--c3);vertical-align:middle"></span> \\((1-\\langle J_z\\rangle/j)/2\\), the spin-\\(\\tfrac12\\) formula (5.31)`;
    q("ulabel").innerHTML = `rotating-frame \\(U = e^{-i\\tilde Ht}\\) for spin \\(\\tfrac12\\):`;
    window.renderMath(root);

    const stop = () => { cancelAnimationFrame(raf); raf = 0; q("play").textContent = "play"; q("play").classList.remove("on"); };
    const tick = (t) => {
      if (last) {
        area += ((t - last) / 1000) * 1.2;
        if (area >= MAXT) { area = MAXT; q("area").value = area; draw(); stop(); return; }
        q("area").value = area;
        draw();
      }
      last = t;
      raf = requestAnimationFrame(tick);
    };
    q("play").addEventListener("click", () => {
      if (raf) { stop(); return; }
      if (area >= MAXT - 1e-3) area = 0;
      last = 0; q("play").textContent = "pause"; q("play").classList.add("on");
      raf = requestAnimationFrame(tick);
    });
    q("det").addEventListener("input", (e) => { det = Number(e.target.value); draw(); });
    q("area").addEventListener("input", (e) => { stop(); area = Number(e.target.value); draw(); });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.j) { J2 = Number(b.dataset.j); sync(); draw(); }
      if (b.dataset.frame) { lab = b.dataset.frame === "lab"; sync(); draw(); }
      if (b.dataset.preset) { stop(); area = Number(b.dataset.preset); q("area").value = area; draw(); }
    });
    // Drag to turn the view (pointer events cover mouse, pen and touch).
    let drag = null;
    cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; });
    cv.addEventListener("pointermove", (e) => {
      if (!drag) return;
      yaw -= (e.clientX - drag[0]) * 0.01;
      elev = Math.max(-1.4, Math.min(1.4, elev + (e.clientY - drag[1]) * 0.01));
      drag = [e.clientX, e.clientY];
      drawSphere();
    });
    const end = () => { drag = null; };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);
    new ResizeObserver(() => { drawSphere(); drawPlot(); }).observe(root);
    window.addEventListener("themechange", () => { palette(); draw(); });
    sync();
    draw();
  };
})();


;

// Unit 5 crystal-field tool.
//   data-tool="u05-subduce"  restrict the spin-ℓ irrep of SO(3) to O, and on to D4 or D3; correlation diagram.
// Uses χ_ℓ(θ) = sin((2ℓ+1)θ/2) / sin(θ/2) on each class and the multiplicity formula n = (1/|G|) Σ |C| χ_Γ(C) χ(C).
(function () {
  const NS = "http://www.w3.org/2000/svg";
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  const PI = Math.PI;
  const O = {
    name: "O", order: 24,
    classes: ["e", "8C_3", "3C_2", "6C_4", "6C_2'"], angles: [0, (2 * PI) / 3, PI, PI / 2, PI], angTeX: ["0", "2\\pi/3", "\\pi", "\\pi/2", "\\pi"],
    sizes: [1, 8, 3, 6, 6],
    irreps: [["A_1", "A₁", [1, 1, 1, 1, 1]], ["A_2", "A₂", [1, 1, 1, -1, -1]], ["E", "E", [2, -1, 2, 0, 0]], ["T_1", "T₁", [3, 0, -1, 1, -1]], ["T_2", "T₂", [3, 0, -1, -1, 1]]],
  };
  const SUB = {
    D4: {
      name: "D_4", txt: "D₄", order: 8, what: "stretch the octahedron along \\(z\\)",
      classes: ["e", "2C_4", "C_2", "2C_2'", "2C_2''"], angles: [0, PI / 2, PI, PI, PI], angTeX: ["0", "\\pi/2", "\\pi", "\\pi", "\\pi"],
      sizes: [1, 2, 1, 2, 2], inO: [0, 3, 2, 2, 4],
      irreps: [["A_1", "A₁", [1, 1, 1, 1, 1]], ["A_2", "A₂", [1, 1, 1, -1, -1]], ["B_1", "B₁", [1, -1, 1, 1, -1]], ["B_2", "B₂", [1, -1, 1, -1, 1]], ["E", "E", [2, 0, -2, 0, 0]]],
    },
    D3: {
      name: "D_3", txt: "D₃", order: 6, what: "squash the octahedron along a body diagonal",
      classes: ["e", "2C_3", "3C_2'"], angles: [0, (2 * PI) / 3, PI], angTeX: ["0", "2\\pi/3", "\\pi"],
      sizes: [1, 2, 3], inO: [0, 1, 4],
      irreps: [["A_1", "A₁", [1, 1, 1]], ["A_2", "A₂", [1, 1, -1]], ["E", "E", [2, -1, 0]]],
    },
  };
  const chiL = (l, th) => (Math.abs(Math.sin(th / 2)) < 1e-12 ? 2 * l + 1 : Math.round(Math.sin(((2 * l + 1) * th) / 2) / Math.sin(th / 2)));
  const decompose = (G, chi) => G.irreps.map(([, , ch]) => Math.round(ch.reduce((s, c, k) => s + G.sizes[k] * c * chi[k], 0) / G.order));
  const sumTeX = (G, ns) => ns.map((n, a) => (n ? (n > 1 ? n : "") + G.irreps[a][0] : null)).filter(Boolean).join("\\oplus ") || "0";
  const dims = (G, ns) => ns.flatMap((n, a) => Array(n).fill(G.irreps[a][2][0]));

  const table = (G, chi, ns, l) => {
    const t = (s) => window.tex(s);
    let h = `<table class="u05-table"><tr><th>${t(G.name)}</th>${G.classes.map((c) => `<th>${t(c)}</th>`).join("")}<th>${t("n_\\Gamma")}</th></tr>`;
    h += `<tr><td class="muted">${t("\\theta")}</td>${G.angTeX.map((a) => `<td class="muted">${t(a)}</td>`).join("")}<td></td></tr>`;
    G.irreps.forEach(([nm, , ch], a) => {
      h += `<tr><td>${t(nm)}</td>${ch.map((c) => `<td>${t(String(c))}</td>`).join("")}<td${ns[a] ? ' class="u05-hl"' : ""}>${t(String(ns[a]))}</td></tr>`;
    });
    h += `<tr class="u05-hl"><td>${t(`\\chi_{${l}}`)}</td>${chi.map((c) => `<td>${t(String(c))}</td>`).join("")}<td></td></tr></table>`;
    return h;
  };

  window.BOOK_TOOLS["u05-subduce"] = function (root) {
    let l = 2, chain = "O";
    root.innerHTML = `
      <div class="tool-row"><span>\\(\\ell=\\)</span>${[0, 1, 2, 3, 4, 5, 6].map((v) => `<button class="btn${v === l ? " on" : ""}" data-l="${v}">${v}</button>`).join("")}</div>
      <div class="tool-row"><span>site symmetry</span>
        <button class="btn on" data-chain="O">octahedron \\(O\\)</button>
        <button class="btn" data-chain="D4">\\(O\\to D_4\\) (stretched)</button>
        <button class="btn" data-chain="D3">\\(O\\to D_3\\) (trigonal)</button>
      </div>
      <div class="tool-out" data-role="out"></div>
      <div class="split">
        <div data-role="tabO"></div>
        <div data-role="tabH"></div>
      </div>
      <div class="u05-svgwrap"><svg data-role="corr"></svg></div>
      <div class="u05-basis" data-role="cap"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const mk = (svg, tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v); else e.setAttribute(k, v);
      }
      if (text != null) e.textContent = text;
      svg.appendChild(e);
      return e;
    };

    const draw = () => {
      const chiO = O.angles.map((th) => chiL(l, th)), nO = decompose(O, chiO);
      const H = SUB[chain];
      q("tabO").innerHTML = table(O, chiO, nO, l);
      let out = `\\(D^{(${l})}\\!\\downarrow\\! O = ${sumTeX(O, nO)}\\)\\(\\quad(${2 * l + 1} = ${dims(O, nO).join("+")})\\)`;
      // Levels: O levels (one per irrep copy), each with its D4/D3 children (subduce the O irrep).
      const levels = [];
      nO.forEach((n, a) => { for (let k = 0; k < n; k++) levels.push({ a, kids: [] }); });
      if (H) {
        const chiH = H.angles.map((th) => chiL(l, th)), nH = decompose(H, chiH);
        q("tabH").innerHTML = table(H, chiH, nH, l);
        const viaO = H.irreps.map(() => 0);
        levels.forEach((lv) => {
          const ch = H.inO.map((k) => O.irreps[lv.a][2][k]), ns = decompose(H, ch);
          ns.forEach((n, b) => { viaO[b] += n; for (let k = 0; k < n; k++) lv.kids.push(b); });
        });
        const agree = viaO.every((n, b) => n === nH[b]);
        out += `<br>\\(D^{(${l})}\\!\\downarrow\\! ${H.name} = ${sumTeX(H, nH)}\\)\\(\\quad(${dims(H, nH).join("+")})\\)` +
          ` <span class="muted">— from \\(\\chi_{${l}}\\) on the classes of \\(${H.name}\\) directly; ` +
          (agree ? `the same as restricting each level of \\(O\\) in turn <span class="u05-ok">✓</span></span>` : `does not match the levels of \\(O\\) ✗</span>`);
      } else {
        q("tabH").innerHTML = `<div class="u05-checks">The multiplicities come from \\[ n_\\Gamma = \\frac1{24}\\sum_C |C|\\,\\chi_\\Gamma(C)\\,\\chi_{${l}}(\\theta_C), \\]` +
          `with the character (5.16) \\[ \\chi_\\ell(\\theta) = \\frac{\\sin\\bigl((2\\ell+1)\\theta/2\\bigr)}{\\sin(\\theta/2)}. \\]` +
          `Each class needs only its rotation angle \\(\\theta\\): the characters of \\(\\SO(3)\\) know nothing else about a rotation.` +
          (l === 2 ? ` For d orbitals, chemists write \\(e_g\\) for \\(E\\) and \\(t_{2g}\\) for \\(T_2\\).` : "") +
          ` Choose \\(D_4\\) or \\(D_3\\) to lower the symmetry further.</div>`;
      }
      q("out").innerHTML = out;
      window.renderMath(q("out"));
      window.renderMath(q("tabH"));
      drawCorr(levels, H);
    };

    const drawCorr = (levels, H) => {
      const svg = q("corr"), row = 30, top = 34, lw = 58;
      const xs = H ? [40, 210, 380] : [70, 260];
      const rowsN = H ? levels.reduce((s, lv) => s + lv.kids.length, 0) : levels.length;
      const W = (H ? 480 : 370), Ht = top + Math.max(1, rowsN) * row + 12;
      svg.innerHTML = "";
      svg.setAttribute("viewBox", `0 0 ${W} ${Ht}`);
      svg.setAttribute("width", W); svg.setAttribute("height", Ht);
      const text = (x, y, s, o = {}) => mk(svg, "text", Object.assign({ x, y, "font-size": 12, fill: "var(--ink-2)", "font-family": "var(--sans)" }, o), s);
      const lev = (x, y, s, deg) => {
        mk(svg, "line", { x1: x, x2: x + lw, y1: y, y2: y, stroke: "var(--ink)", "stroke-width": 2.4 });
        const t = text(x + lw / 2, y - 5, s, { fill: "var(--ink)", "text-anchor": "middle" });
        mk(t, "tspan", { fill: "var(--ink-3)", "font-size": 10.5 }, ` (${deg})`);
      };
      const link = (x1, y1, x2, y2) => mk(svg, "line", { x1, y1, x2, y2, stroke: "var(--ink-3)", "stroke-width": 0.9, "stroke-dasharray": "3 3" });
      text(xs[0] + lw / 2, 16, "SO(3)", { "text-anchor": "middle", fill: "var(--ink-3)" });
      text(xs[1] + lw / 2, 16, "O", { "text-anchor": "middle", fill: "var(--ink-3)" });
      if (H) text(xs[2] + lw / 2, 16, H.txt, { "text-anchor": "middle", fill: "var(--ink-3)" });
      let r = 0;
      const yO = levels.map((lv) => {
        if (!H) return top + (r++ + 0.5) * row;
        const y0 = top + (r + 0.5) * row;
        lv.ys = lv.kids.map(() => top + (r++ + 0.5) * row);
        return (y0 + lv.ys[lv.ys.length - 1]) / 2;
      });
      const ySO = (yO[0] + yO[yO.length - 1]) / 2;
      levels.forEach((lv, i) => {
        link(xs[0] + lw, ySO, xs[1], yO[i]);
        if (H) lv.kids.forEach((b, k) => link(xs[1] + lw, yO[i], xs[2], lv.ys[k]));
      });
      lev(xs[0], ySO, `ℓ = ${l}`, 2 * l + 1);
      levels.forEach((lv, i) => {
        const [, nm, ch] = O.irreps[lv.a];
        lev(xs[1], yO[i], nm, ch[0]);
        if (H) lv.kids.forEach((b, k) => lev(xs[2], lv.ys[k], H.irreps[b][1], H.irreps[b][2][0]));
      });
      q("cap").textContent = "Labels and degeneracies are fixed by symmetry; the vertical order is schematic, not energy.";
    };

    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.l != null) { l = Number(b.dataset.l); root.querySelectorAll("[data-l]").forEach((x) => x.classList.toggle("on", x === b)); }
      if (b.dataset.chain) { chain = b.dataset.chain; root.querySelectorAll("[data-chain]").forEach((x) => x.classList.toggle("on", x === b)); }
      draw();
    });
    draw();
  };
})();


;

// Unit 6 · Clebsch–Gordan calculator. Exact coefficients <j1 m1 j2 m2|J M> as ±√(p/q),
// computed from Racah's formula with BigInt rationals (Condon–Shortley phases).
//   data-tool="u06-cg"   options: data-j1, data-j2, data-J, data-M (decimals, e.g. "1.5")
// window.U06CG.cg(2*j1, 2*m1, 2*j2, 2*m2, 2*J, 2*M) returns { sign, p, q } (BigInt p/q = c²) for testing.
(function () {
  "use strict";
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  const F = [1n];
  for (let i = 1; i <= 60; i++) F[i] = F[i - 1] * BigInt(i);
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const red = (p, q) => { if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; return [p / g, q / g]; };
  const isqrt = (n) => {
    if (n < 2n) return n;
    let x = BigInt(Math.floor(Math.sqrt(Number(n))));
    while (x * x > n) x--;
    while ((x + 1n) * (x + 1n) <= n) x++;
    return x;
  };

  // All arguments doubled (t = 2j, u = 2m), so they are integers.
  function cg(t1, u1, t2, u2, T, U) {
    const zero = { sign: 0, p: 0n, q: 1n };
    if (u1 + u2 !== U) return zero;
    if (T < Math.abs(t1 - t2) || T > t1 + t2 || (t1 + t2 + T) % 2) return zero;
    if (Math.abs(u1) > t1 || Math.abs(u2) > t2 || Math.abs(U) > T) return zero;
    if ((t1 + u1) % 2 || (t2 + u2) % 2 || (T + U) % 2) return zero;
    const h = (x) => x / 2;
    let num = BigInt(T + 1) * F[h(T + t1 - t2)] * F[h(T - t1 + t2)] * F[h(t1 + t2 - T)]
      * F[h(T + U)] * F[h(T - U)] * F[h(t1 - u1)] * F[h(t1 + u1)] * F[h(t2 - u2)] * F[h(t2 + u2)];
    let den = F[h(t1 + t2 + T) + 1];
    // Racah's alternating sum, as an exact fraction sp/sq.
    let sp = 0n, sq = 1n;
    for (let k = 0; k <= 60; k++) {
      const a = [k, h(t1 + t2 - T) - k, h(t1 - u1) - k, h(t2 + u2) - k, h(T - t2 + u1) + k, h(T - t1 - u2) + k];
      if (a.some((x) => x < 0)) continue;
      const d = a.reduce((s, x) => s * F[x], 1n);
      const sgn = k % 2 ? -1n : 1n;
      [sp, sq] = red(sp * d + sgn * sq, sq * d);
    }
    if (sp === 0n) return zero;
    const [p, q] = red(num * sp * sp, den * sq * sq);
    return { sign: sp > 0n ? 1 : -1, p, q };
  }
  window.U06CG = { cg };

  // TeX helpers. t is a doubled quantum number.
  const jTex = (t) => (t % 2 ? `\\tfrac{${t}}{2}` : String(t / 2));
  const mTex = (u) => (u === 0 ? "0" : (u > 0 ? "+" : "-") + jTex(Math.abs(u)));
  function valTex(c, withPlus) {
    if (c.sign === 0) return "0";
    const s = c.sign < 0 ? "-" : withPlus ? "+" : "";
    const rp = isqrt(c.p), rq = isqrt(c.q);
    if (rp * rp === c.p && rq * rq === c.q) return s + (rq === 1n ? `${rp}` : `\\tfrac{${rp}}{${rq}}`);
    return s + `\\sqrt{\\tfrac{${c.p}}{${c.q}}}`;
  }
  const fracTex = (c) => (c.sign === 0 ? "0" : c.q === 1n ? `${c.p}` : `\\tfrac{${c.p}}{${c.q}}`);
  const value = (c) => c.sign * Math.sqrt(Number(c.p) / Number(c.q));

  window.BOOK_TOOLS["u06-cg"] = function (root) {
    const d = root.dataset;
    let t1 = Math.round(2 * Number(d.j1 ?? 1)), t2 = Math.round(2 * Number(d.j2 ?? 0.5));
    let T = Math.round(2 * Number(d.J ?? 1.5)), U = Math.round(2 * Number(d.M ?? 0.5));
    const presets = [[1, 1], [2, 1], [2, 2], [3, 2], [4, 2], [3, 3]];
    root.innerHTML = `
      <div class="tool-row" data-role="presets">presets
        ${presets.map(([a, b]) => `<button class="btn" type="button" data-a="${a}" data-b="${b}">\\(${jTex(a)}\\otimes${jTex(b)}\\)</button>`).join("")}
      </div>
      <div class="tool-row" data-role="pickers">
        <label>\\(j_1\\) <select data-role="t1"></select></label>
        <label>\\(j_2\\) <select data-role="t2"></select></label>
        <label>total \\(J\\) <select data-role="T"></select></label>
        <label>\\(M\\) <select data-role="U"></select></label>
      </div>
      <div class="tool-out" data-role="state"></div>
      <p class="u06-cg-note" data-role="blockhead"></p>
      <div class="u06-cg-block" data-role="block"></div>
      <svg class="u06-cg-bars" data-role="bars" role="img" aria-label="Probabilities of the product states"></svg>
      <p class="u06-cg-note" data-role="check"></p>`;
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const fill = (sel, vals, cur, lab) => {
      sel.innerHTML = vals.map((v) => `<option value="${v}"${v === cur ? " selected" : ""}>${lab(v)}</option>`).join("");
    };
    const plain = (t) => (t % 2 ? `${t}/2` : String(t / 2));
    const plainM = (u) => (u > 0 ? "+" : u < 0 ? "−" : "") + plain(Math.abs(u));
    const range = (a, b, step = 2) => { const r = []; for (let x = a; x <= b; x += step) r.push(x); return r; };

    function sync() {
      fill(q("t1"), range(0, 8, 1), t1, plain);
      fill(q("t2"), range(0, 8, 1), t2, plain);
      const Ts = range(Math.abs(t1 - t2), t1 + t2);
      if (!Ts.includes(T)) T = Ts[Ts.length - 1];
      fill(q("T"), Ts, T, plain);
      const Us = range(-T, T);
      if (!Us.includes(U)) U = Us.includes(1) ? 1 : Us.includes(0) ? 0 : Us[Us.length - 1];
      fill(q("U"), Us, U, plainM);
      draw();
    }

    function draw() {
      // Product states with m1 + m2 = M, m1 descending; J values in this M block, J descending.
      const cols = range(-t1, t1).reverse().filter((u1) => Math.abs(U - u1) <= t2).map((u1) => [u1, U - u1]);
      const rows = range(Math.abs(t1 - t2), t1 + t2).reverse().filter((TT) => TT >= Math.abs(U));
      const C = rows.map((TT) => cols.map(([u1, u2]) => cg(t1, u1, t2, u2, TT, U)));
      const ket = ([u1, u2]) => `\\ket{${mTex(u1)}}\\ket{${mTex(u2)}}`;
      const row = C[rows.indexOf(T)];

      // The selected state as a sum of product states.
      const terms = cols.map((c, i) => [row[i], c]).filter(([c]) => c.sign !== 0);
      const parts = terms.map(([c, k], i) => {
        const v = valTex(c, i > 0);
        return (v === "1" ? "" : v === "-1" ? "-" : v === "+1" ? "+" : v + "\\,") + ket(k);
      });
      // Long sums wrap: try one line, then 3, 2 or 1 terms per line until the formula fits the tool.
      const lhs = `\\ket{J\\,M} = \\ket{${jTex(T)}\\,${mTex(U)}}`;
      const eqTex = (per, split) => {
        const lines = [];
        for (let i = 0; i < parts.length; i += per) lines.push(parts.slice(i, i + per).join(" "));
        if (split) return `\\begin{aligned}&${lhs} \\\\ &\\quad {}= ${lines.join(" \\\\ &\\qquad {} ")}\\end{aligned}`;
        return lines.length > 1
          ? `\\begin{aligned}${lhs} &= ${lines.join(" \\\\ &\\quad {} ")}\\end{aligned}`
          : `${lhs} = ${lines[0]}`;
      };
      const note = `<p class="u06-cg-note">Product states are written \\(\\ket{m_1}\\ket{m_2}\\), short for \\(\\ket{j_1\\,m_1}\\ket{j_2\\,m_2}\\) with \\(j_1=${jTex(t1)}\\), \\(j_2 = ${jTex(t2)}\\).
        ${U === T && t1 > 0 && t2 > 0 ? `Condon–Shortley check: the coefficient of \\(\\ket{${mTex(t1)}}\\ket{${mTex(T - t1)}}\\) is positive.` : ""}</p>`;
      const fits = () => {
        const d = q("state").querySelector(".katex-display");
        return !q("state").clientWidth || !d || d.scrollWidth <= d.clientWidth + 1;
      };
      for (const [per, split] of [[parts.length, false], [3, false], [2, false], [2, true], [1, true]]) {
        q("state").innerHTML = `\\[${eqTex(per, split)}\\]${note}`;
        window.renderMath(q("state"));
        if (fits()) break;
      }

      q("blockhead").innerHTML = `All coefficients with \\(M = ${mTex(U)}\\): one row per total \\(J\\), one column per product state. Click a row to choose \\(J\\).`;
      window.renderMath(q("blockhead"));
      q("block").innerHTML = `<table><thead><tr><th>\\(J\\)</th>${cols.map((k) => `<th>\\(${ket(k)}\\)</th>`).join("")}</tr></thead>
        <tbody>${rows.map((TT, a) => `<tr data-T="${TT}"${TT === T ? ' class="on"' : ""}><td>\\(${jTex(TT)}\\)</td>${C[a].map((c) =>
          `<td title="${value(c).toFixed(5)}">\\(${valTex(c, false)}\\)</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      window.renderMath(q("block"));
      q("block").querySelectorAll("tbody tr").forEach((tr) => {
        tr.onclick = () => { T = Number(tr.dataset.T); sync(); };
      });

      // Probability bars for the selected state.
      const svg = q("bars"), n = cols.length, W = 560, H = 150, pad = 30;
      const bw = Math.min(56, (W - 2 * pad) / n - 8);
      const x0 = (W - n * (bw + 8) + 8) / 2;
      let s = `<line x1="${pad}" x2="${W - pad}" y1="${H - 34}" y2="${H - 34}" style="stroke: var(--ink-3)"/>`;
      cols.forEach((k, i) => {
        const c = row[i], pr = Number(c.p) / Number(c.q), hh = pr * (H - 60);
        const x = x0 + i * (bw + 8);
        s += `<rect x="${x.toFixed(1)}" y="${(H - 34 - hh).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(hh, 0.6).toFixed(1)}" rx="3"
          style="fill: var(${c.sign < 0 ? "--neg" : "--pos"})"><title>${plainM(k[0])}, ${plainM(k[1])}: probability ${pr.toFixed(4)}</title></rect>`;
        s += `<text x="${(x + bw / 2).toFixed(1)}" y="${(H - 38 - hh).toFixed(1)}" text-anchor="middle" font-size="11" style="fill: var(--ink-2)">${c.sign ? (c.q === 1n ? c.p : c.p + "/" + c.q) : "0"}</text>`;
        s += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 18}" text-anchor="middle" font-size="11" style="fill: var(--ink-3)">${plainM(k[0])}</text>`;
        s += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="11" style="fill: var(--ink-3)">${plainM(k[1])}</text>`;
      });
      s += `<text x="4" y="${H - 18}" font-size="11" style="fill: var(--ink-3)">m₁</text><text x="4" y="${H - 4}" font-size="11" style="fill: var(--ink-3)">m₂</text>`;
      s += `<text x="4" y="14" font-size="11" style="fill: var(--ink-3)">probability |c|² (blue: c > 0, orange: c &lt; 0)</text>`;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = s;

      // Orthonormality of the selected row against every row of the block.
      const dots = rows.map((_, a) => C[a].reduce((acc, c, i) => acc + value(c) * value(row[i]), 0));
      const sumsq = row.map(fracTex).join(" + ");
      q("check").innerHTML = `Squares in this row: \\(${sumsq} = 1\\). Dot products with the other rows: ${
        rows.filter((TT) => TT !== T).map((TT) => `\\(J=${jTex(TT)}\\): ${Math.abs(dots[rows.indexOf(TT)]) < 1e-12 ? "0" : dots[rows.indexOf(TT)].toExponential(2)}`).join(", ") || "none (a single row)"}.
        The block is an orthogonal matrix.`;
      window.renderMath(q("check"));
    }

    q("t1").onchange = () => { t1 = Number(q("t1").value); sync(); };
    q("t2").onchange = () => { t2 = Number(q("t2").value); sync(); };
    q("T").onchange = () => { T = Number(q("T").value); sync(); };
    q("U").onchange = () => { U = Number(q("U").value); draw(); };
    root.querySelectorAll('[data-role="presets"] button').forEach((b) => {
      b.onclick = () => { t1 = Number(b.dataset.a); t2 = Number(b.dataset.b); T = t1 + t2; U = (t1 + t2) % 2; sync(); };
    });
    window.renderMath(q("presets"));
    window.renderMath(q("pickers"));
    let lastW = 0, timer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (root.clientWidth !== lastW) { lastW = root.clientWidth; draw(); } }, 150);
    });
    sync();
    lastW = root.clientWidth;
  };
})();


;

// Unit 6 · Vector model of L + S = J. L and S precess quickly about their fixed sum J (the
// spin–orbit coupling locks their relative angle); in a weak field B along z, J itself precesses
// slowly about z at the angle fixed by m_j. Lengths are sqrt(l(l+1)) etc., in units of hbar.
//   data-tool="u06-vector"   options: data-l, data-s, data-j, data-m (decimals, e.g. "1.5")
(function () {
  "use strict";
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  const D = Math.PI / 180;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (k, a) => [k * a[0], k * a[1], k * a[2]];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  // Exact fractions [p, q] for the readouts; doubled quantum numbers t = 2j keep everything integral.
  const fr = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); return [p / g, q / g]; };
  const ftex = ([p, q]) => (q === 1 ? `${p}` : `${p < 0 ? "-" : ""}\\tfrac{${Math.abs(p)}}{${q}}`);
  const sq = (t) => [t * (t + 2), 4]; // j(j+1) as a fraction, j = t/2
  // sqrt(p/q) in simplest form c*sqrt(r)/d.
  function rootTex(x) {
    const [p, q] = fr(x[0], x[1]);
    if (p === 0) return "0";
    let r = p * q, a = 1;
    for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) { r /= k * k; a *= k; }
    const [c, d] = fr(a, q);
    if (r === 1) return ftex([c, d]);
    const num = (c === 1 ? "" : c) + `\\sqrt{${r}}`;
    return d === 1 ? num : `\\tfrac{${num}}{${d}}`;
  }
  const half = (t) => (t % 2 ? `${t}/2` : String(t / 2));
  const halfTex = (t) => (t % 2 ? `\\tfrac{${t}}{2}` : String(t / 2));
  const mTex = (u) => (u < 0 ? "-" : "") + halfTex(Math.abs(u));

  window.BOOK_TOOLS["u06-vector"] = function (root) {
    const d = root.dataset;
    let tl = 2 * Number(d.l ?? 1), ts = Math.round(2 * Number(d.s ?? 0.5));
    let tj = Math.round(2 * Number(d.j ?? 1.5)), um = Math.round(2 * Number(d.m ?? 0.5));
    root.innerHTML = `
      <div class="tool-row">
        <label>\\(\\ell\\) <select data-role="l">${[0, 1, 2, 3].map((l) => `<option value="${2 * l}">${l}</option>`).join("")}</select></label>
        <label>\\(s\\) <select data-role="s"><option value="1">1/2</option><option value="2">1</option></select></label>
        <label>\\(j\\) <select data-role="j"></select></label>
        <label>\\(m_j\\) <select data-role="m"></select></label>
      </div>
      <div class="tool-row">
        <button class="btn" type="button" data-role="play">Pause</button>
        <label><input type="checkbox" data-role="field" checked> weak field \\(\\vec B\\) along \\(z\\)</label>
        <label><input type="checkbox" data-role="mu"> show \\(\\vec L + 2\\vec S\\)</label>
        <span class="muted">drag or use the arrow keys to turn the view</span>
      </div>
      <div class="u06-vec-wrap"><canvas class="u06-vec-canvas" tabindex="0" aria-label="Vector model of L, S and J; drag to turn the view"></canvas></div>
      <div class="tool-out" data-role="out"></div>`;
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const cv = root.querySelector("canvas"), wrap = root.querySelector(".u06-vec-wrap");
    const ctx = cv.getContext("2d");
    let az = -35 * D, el = 18 * D; // view azimuth and elevation
    let t = 0, last = null, running = true, visible = true, raf = 0, pal = {};
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) running = false;

    function palette() {
      const c = (n) => window.cssVar(n);
      pal = { ink: c("--ink"), ink3: c("--ink-3"), rule: c("--rule"), L: c("--c1"), S: c("--c2"), J: c("--accent"),
        mu: c("--c4"), paper: c("--paper"), sans: c("--sans") || "sans-serif" };
    }

    function options() {
      const js = [];
      for (let x = Math.abs(tl - ts); x <= tl + ts; x += 2) js.push(x);
      if (!js.includes(tj)) tj = js[js.length - 1];
      q("j").innerHTML = js.map((x) => `<option value="${x}"${x === tj ? " selected" : ""}>${half(x)}</option>`).join("");
      if (Math.abs(um) > tj || (um + tj) % 2) um = tj % 2 ? 1 : 0;
      const ms = [];
      for (let x = tj; x >= -tj; x -= 2) ms.push(x);
      q("m").innerHTML = ms.map((x) => `<option value="${x}"${x === um ? " selected" : ""}>${x > 0 ? "+" : x < 0 ? "−" : ""}${half(Math.abs(x))}</option>`).join("");
      q("l").value = String(tl);
      q("s").value = String(ts);
      readout();
      draw();
    }

    // Squared lengths (in units of hbar^2) and the fixed dot products.
    function numbers() {
      const L2 = sq(tl), S2 = sq(ts), J2 = sq(tj);
      const LS = fr(J2[0] - L2[0] - S2[0], 8); // (J² - L² - S²)/2, all over 4
      const JS = fr(J2[0] + S2[0] - L2[0], 8);
      const JL = fr(J2[0] + L2[0] - S2[0], 8);
      const g = tj ? fr(3 * J2[0] + S2[0] - L2[0], 2 * J2[0]) : null; // Landé: 1 + J·S/J²
      return { L2, S2, J2, LS, JS, JL, g };
    }

    function readout() {
      const n = numbers(), val = (f) => f[0] / f[1];
      const L = Math.sqrt(val(n.L2)), S = Math.sqrt(val(n.S2)), J = Math.sqrt(val(n.J2));
      const ang = L && S ? Math.acos(Math.max(-1, Math.min(1, val(n.LS) / (L * S)))) / D : null;
      const tilt = J ? Math.acos(um / 2 / J) / D : null;
      const gtex = n.g ? ftex(fr(n.g[0], n.g[1])) : "\\text{undefined}";
      q("out").innerHTML = `
        \\(\\abs{\\vec L} = ${rootTex(n.L2)}\\), \\(\\abs{\\vec S} = ${rootTex(n.S2)}\\), \\(\\abs{\\vec J} = ${rootTex(n.J2)}\\) &nbsp;·&nbsp;
        \\(\\vec L\\cdot\\vec S = \\tfrac12\\big[j(j+1)-\\ell(\\ell+1)-s(s+1)\\big] = ${ftex(n.LS)}\\)
        ${ang === null ? "" : `, so the angle between \\(\\vec L\\) and \\(\\vec S\\) is \\(${ang.toFixed(1)}^\\circ\\)`}<br>
        ${J ? `\\(J_z = m_j = ${mTex(um)}\\): \\(\\vec J\\) makes \\(${tilt.toFixed(1)}^\\circ\\) with the \\(z\\) axis &nbsp;·&nbsp;
        time-averaged \\(\\vec S\\) (dashed) \\(= \\dfrac{\\vec J\\cdot\\vec S}{J^2}\\,\\vec J = ${ftex(fr(n.JS[0] * 4, n.JS[1] * n.J2[0]))}\\,\\vec J\\) &nbsp;·&nbsp;
        Landé \\(g_J = 1 + \\dfrac{\\vec J\\cdot\\vec S}{J^2} = ${gtex}\\)`
        : `\\(j = 0\\): \\(\\vec L\\) and \\(\\vec S\\) cancel exactly, nothing singles out a direction, and the level does not shift in a weak field.`}`;
      window.renderMath(q("out"));
    }

    function size() {
      const dpr = window.devicePixelRatio || 1, W = wrap.clientWidth || 480;
      const H = Math.round(Math.min(420, Math.max(260, W * 0.68)));
      cv.style.width = W + "px"; cv.style.height = H + "px";
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return [W, H];
    }
    let dims = [480, 320];

    // Orthographic view: azimuth about z, then tilt by the elevation; screen y points down.
    function proj(v, sc, cx, cy) {
      const x = v[0] * Math.cos(az) - v[1] * Math.sin(az);
      const y = v[0] * Math.sin(az) + v[1] * Math.cos(az);
      const up = v[2] * Math.cos(el) - y * Math.sin(el);
      return [cx + sc * x, cy - sc * up];
    }

    function arrow(a, b, col, w, dash, label, away) {
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w;
      ctx.setLineDash(dash ? [6, 5] : []);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]);
      if (len > 12) { ctx.lineTo(b[0] - dx / len * 9, b[1] - dy / len * 9); }
      ctx.stroke(); ctx.setLineDash([]);
      if (len > 12) {
        const ux = dx / len, uy = dy / len;
        ctx.beginPath(); ctx.moveTo(b[0], b[1]);
        ctx.lineTo(b[0] - 12 * ux + 5 * uy, b[1] - 12 * uy - 5 * ux);
        ctx.lineTo(b[0] - 12 * ux - 5 * uy, b[1] - 12 * uy + 5 * ux);
        ctx.closePath(); ctx.fill();
      }
      if (label) {
        ctx.font = `italic 600 15px ${pal.sans}`;
        const ux = len ? dx / len : 0, uy = len ? dy / len : -1;
        if (away) {
          // Label the middle of the arrow, on the side facing away from the point `away`.
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          let px = -uy, py = ux;
          if (px * (mx - away[0]) + py * (my - away[1]) < 0) { px = -px; py = -py; }
          ctx.fillText(label, mx + 13 * px - 5, my + 13 * py + 5);
        } else {
          ctx.fillText(label, b[0] + 9 * ux - 4, b[1] + 11 * uy + 5);
        }
      }
    }

    function ring(center, e1, e2, r, sc, cx, cy, col) {
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath();
      for (let k = 0; k <= 72; k++) {
        const a = (k / 72) * 2 * Math.PI;
        const p = proj(add(center, add(mul(r * Math.cos(a), e1), mul(r * Math.sin(a), e2))), sc, cx, cy);
        k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
      }
      ctx.stroke(); ctx.setLineDash([]);
    }

    function draw() {
      const [W, H] = dims, n = numbers(), val = (f) => f[0] / f[1];
      const Lm = Math.sqrt(val(n.L2)), Sm = Math.sqrt(val(n.S2)), Jm = Math.sqrt(val(n.J2));
      const field = q("field").checked, showMu = q("mu").checked;
      const MUm = Math.sqrt(Math.max(0, val(n.L2) + 4 * val(n.S2) + 4 * val(n.LS)));
      const R = Math.max(Jm, Lm, Sm, showMu ? MUm : 0, 1);
      const sc = Math.min(W, H) * 0.4 / R, cx = W / 2, cy = H * 0.56;
      ctx.clearRect(0, 0, W, H);
      const O = proj([0, 0, 0], sc, cx, cy);

      // Axes: z (the field direction) and a faint horizontal frame.
      ctx.strokeStyle = pal.rule; ctx.lineWidth = 1;
      for (const v of [[1, 0, 0], [0, 1, 0]]) {
        const a = proj(mul(-R * 1.05, v), sc, cx, cy), b = proj(mul(R * 1.05, v), sc, cx, cy);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      arrow(proj([0, 0, -R * 1.05], sc, cx, cy), proj([0, 0, R * 1.18], sc, cx, cy), pal.ink3, 1.2, false, field ? "z (B)" : "z");

      // J: polar angle from m_j, azimuth turning slowly when the field is on.
      const ct = Jm ? um / 2 / Jm : 1, st = Math.sqrt(Math.max(0, 1 - ct * ct));
      const ph = (field ? 0.35 * t : 0) + 30 * D;
      const Jh = [st * Math.cos(ph), st * Math.sin(ph), ct];
      const e1 = [ct * Math.cos(ph), ct * Math.sin(ph), -st], e2 = [-Math.sin(ph), Math.cos(ph), 0];
      const Jv = mul(Jm, Jh);
      if (Jm && st > 1e-9) {
        ring([0, 0, Jm * ct], [1, 0, 0], [0, 1, 0], Jm * st, sc, cx, cy, pal.J);
        // m_j marker on the z axis
        const zt = proj([0, 0, Jm * ct], sc, cx, cy), jt = proj(Jv, sc, cx, cy);
        ctx.strokeStyle = pal.ink3; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(zt[0], zt[1]); ctx.lineTo(jt[0], jt[1]); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = pal.ink3; ctx.font = `13px ${pal.sans}`;
        ctx.fillText(`m = ${um > 0 ? "+" : um < 0 ? "−" : ""}${half(Math.abs(um))}`, zt[0] + (zt[0] < jt[0] ? -64 : 8), zt[1] + 4);
      }

      // L on its cone about J (or about a slowly turning axis when J = 0); S = J − L.
      const psi = 1.6 * t;
      let Lv, Sv;
      if (!Jm) {
        const dir = [Math.sin(0.5) * Math.cos(0.35 * t), Math.sin(0.5) * Math.sin(0.35 * t), Math.cos(0.5)];
        Lv = mul(Lm, dir); Sv = mul(-1, Lv);
      } else if (!Lm) {
        Lv = [0, 0, 0]; Sv = Jv;
      } else {
        const ca = val(n.JL) / (Jm * Lm), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
        const perp = add(mul(Math.cos(psi), e1), mul(Math.sin(psi), e2));
        Lv = mul(Lm, add(mul(ca, Jh), mul(sa, perp)));
        Sv = add(Jv, mul(-1, Lv));
        if (sa > 1e-9) ring(mul(Lm * ca, Jh), e1, e2, Lm * sa, sc, cx, cy, pal.L);
      }
      const Lp = proj(Lv, sc, cx, cy), Jp = proj(Jv, sc, cx, cy);
      if (Jm) {
        const Sbar = proj(mul(val(n.JS) / val(n.J2), Jv), sc, cx, cy);
        arrow(O, Sbar, pal.S, 2, true, "");
      }
      if (showMu) arrow(O, proj(add(Lv, mul(2, Sv)), sc, cx, cy), pal.mu, 2, false, "L+2S");
      if (Lm) arrow(O, Lp, pal.L, 3, false, "L");
      if (Sm && Jm) arrow(Lm ? Lp : O, Lm ? proj(add(Lv, Sv), sc, cx, cy) : proj(Sv, sc, cx, cy), pal.S, 3, false, "S", Lm ? O : null);
      if (Jm) arrow(O, Jp, pal.J, 3.5, false, "J");
      if (!Jm) arrow(O, proj(Sv, sc, cx, cy), pal.S, 3, false, "S");
      ctx.fillStyle = pal.ink; ctx.beginPath(); ctx.arc(O[0], O[1], 3, 0, 2 * Math.PI); ctx.fill();
    }

    function frame(now) {
      raf = 0;
      if (last !== null) t += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw();
      if (running && visible) raf = requestAnimationFrame(frame);
      else last = null;
    }
    const kick = () => { if (!raf && running && visible) raf = requestAnimationFrame(frame); };

    q("l").onchange = () => { tl = Number(q("l").value); options(); };
    q("s").onchange = () => { ts = Number(q("s").value); options(); };
    q("j").onchange = () => { tj = Number(q("j").value); options(); };
    q("m").onchange = () => { um = Number(q("m").value); readout(); draw(); };
    q("field").onchange = draw;
    q("mu").onchange = draw;
    const label = () => { q("play").textContent = running ? "Pause" : "Play"; };
    q("play").onclick = () => { running = !running; label(); kick(); };
    label();

    let drag = null;
    cv.style.touchAction = "none";
    cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; });
    cv.addEventListener("pointermove", (e) => {
      if (!drag) return;
      az -= (e.clientX - drag[0]) * 0.01;
      el = Math.max(-80 * D, Math.min(80 * D, el + (e.clientY - drag[1]) * 0.01));
      drag = [e.clientX, e.clientY];
      draw();
    });
    const end = () => { drag = null; };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);
    cv.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
      if (!k) return;
      e.preventDefault();
      az += k[0] * D;
      el = Math.max(-80 * D, Math.min(80 * D, el + k[1] * D));
      draw();
    });

    new ResizeObserver(() => { dims = size(); draw(); }).observe(wrap);
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick(); }).observe(cv);
    window.addEventListener("themechange", () => { palette(); draw(); });
    root.querySelectorAll(".tool-row").forEach((r) => window.renderMath(r));
    palette();
    dims = size();
    options();
    kick();
  };
})();


;

// Tool 7.1 · isospin composer. Exact Clebsch–Gordan decomposition of j1 ⊗ j2 (Condon–Shortley,
// Racah's formula in BigInt arithmetic), with particle names for the common isospin pairs.
// Antiparticle doublets carry the signs of §7.4: (−n̄, p̄) and (−d̄, ū).
// data-tool="u07-isospin"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const fact = (n) => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };

  // All arguments doubled (so j = 1/2 is 1). Returns { s, n, d } with C = s·sqrt(n/d), or null if C = 0.
  function cg(J1, M1, J2, M2, J, M) {
    if (M1 + M2 !== M || Math.abs(M1) > J1 || Math.abs(M2) > J2 || Math.abs(M) > J) return null;
    if (J < Math.abs(J1 - J2) || J > J1 + J2 || (J1 + J2 + J) % 2) return null;
    const f = (x) => fact(x / 2);
    const Pn = BigInt(J + 1) * f(J + J1 - J2) * f(J - J1 + J2) * f(J1 + J2 - J) *
      f(J + M) * f(J - M) * f(J1 - M1) * f(J1 + M1) * f(J2 - M2) * f(J2 + M2);
    const Pd = f(J1 + J2 + J + 2);
    let Sn = 0n, Sd = 1n;
    for (let k = 0; ; k += 2) {
      const a = [k, J1 + J2 - J - k, J1 - M1 - k, J2 + M2 - k, J - J2 + M1 + k, J - J1 - M2 + k];
      if (a[1] < 0 || a[2] < 0 || a[3] < 0) break;
      if (a[4] < 0 || a[5] < 0) continue;
      const den = a.reduce((p, x) => p * f(x), 1n);
      Sn = Sn * den + ((k / 2) % 2 ? -Sd : Sd);
      Sd *= den;
      const g = gcd(Sn, Sd); if (g > 1n) { Sn /= g; Sd /= g; }
    }
    if (Sn === 0n) return null;
    let n = Pn * Sn * Sn, d = Pd * Sd * Sd;
    const g = gcd(n, d); n /= g; d /= g;
    return { s: Sn > 0n ? 1 : -1, n, d };
  }

  // Labels run from m = +j down to −j: [TeX, sign, plain text, overlined?].
  const L = {
    N: [["p", 1, "p"], ["n", 1, "n"]],
    Nb: [["\\bar n", -1, "n", 1], ["\\bar p", 1, "p", 1]],
    q: [["u", 1, "u"], ["d", 1, "d"]],
    qb: [["\\bar d", -1, "d", 1], ["\\bar u", 1, "u", 1]],
    pi: [["\\pi^+", 1, "π⁺"], ["\\pi^0", 1, "π⁰"], ["\\pi^-", 1, "π⁻"]],
    D: [["\\Delta^{++}", 1, "Δ⁺⁺"], ["\\Delta^+", 1, "Δ⁺"], ["\\Delta^0", 1, "Δ⁰"], ["\\Delta^-", 1, "Δ⁻"]],
  };
  const PRESETS = [
    { key: "NN", text: "N N", tex: "NN", a: "N", b: "N", note: { 0: "The singlet: with \\(S=1\\) and \\(\\ell=0\\) this is the deuteron (§7.3).", 2: "The triplet: \\(pp\\), \\(np\\) and \\(nn\\) in the same state feel the same strong force." } },
    { key: "NNb", text: "N N̄", tex: "N\\bar N", a: "N", b: "Nb", note: { 0: "With the signed antidoublet the singlet is \\((p\\bar p+n\\bar n)/\\sqrt2\\), the invariant \\(\\sum_i N_i\\bar N_i\\).", 2: "Three \\(N\\bar N\\) states with \\(I=1\\), like the pion's three charges." } },
    { key: "qqb", text: "q q̄", tex: "q\\bar q", a: "q", b: "qb", note: { 0: "\\((u\\bar u+d\\bar d)/\\sqrt2\\): the non-strange part of \\(\\eta\\) and \\(\\omega\\).", 2: "The pion triplet: \\(\\pi^+=-u\\bar d\\), \\(\\pi^0=(u\\bar u-d\\bar d)/\\sqrt2\\), \\(\\pi^-=d\\bar u\\) (also \\(\\rho\\))." } },
    { key: "piN", text: "π N", tex: "\\pi N", a: "pi", b: "N", note: { 1: "\\(I=\\tfrac12\\): the nucleon itself, and the non-resonant \\(\\pi N\\) waves.", 3: "\\(I=\\tfrac32\\): the four \\(\\Delta\\) states. The squared weights are the decay fractions." } },
    { key: "Npi", text: "N π", tex: "N\\pi", a: "N", b: "pi", note: { 1: "Same states as \\(\\pi N\\), but the \\(I=\\tfrac12\\) coefficients change sign: the order of coupling is a convention.", 3: "Same as \\(\\pi N\\): the symmetric top multiplet does not depend on the order." } },
    { key: "pipi", text: "π π", tex: "\\pi\\pi", a: "pi", b: "pi", note: { 0: "Symmetric under exchange: even \\(\\ell\\) (Bose).", 2: "Antisymmetric under exchange: odd \\(\\ell\\), like the \\(\\rho\\). Note \\(\\braket{\\pi^0\\pi^0|1,0}=0\\).", 4: "Symmetric: even \\(\\ell\\). No \\(I=2\\) meson made of \\(q\\bar q\\) exists." } },
    { key: "piD", text: "π Δ", tex: "\\pi\\Delta", a: "pi", b: "D", note: {} },
    { key: "gen", text: "general", a: null, b: null, note: {} },
  ];
  const JS = [1, 2, 3, 4]; // doubled spins offered for the general case
  const half = (x) => (x % 2 ? `\\tfrac{${x}}{2}` : `${x / 2}`);
  const sgnHalf = (x) => (x > 0 ? "+" : x < 0 ? "-" : "") + half(Math.abs(x));
  const plainHalf = (x) => (x % 2 ? `${x}/2` : `${x / 2}`).replace("-", "−");
  const fracTex = (n, d) => (d === 1n ? `${n}` : `\\tfrac{${n}}{${d}}`);
  const coefTex = (c, first) => {
    const mag = c.n === c.d ? "" : `\\sqrt{${fracTex(c.n, c.d)}}\\,`;
    if (first) return (c.s < 0 ? "-" : "") + mag;
    return (c.s < 0 ? " - " : " + ") + mag;
  };

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u07-isospin"] = function (root) {
    root.innerHTML = `
      <div class="tool-row" data-role="presets"></div>
      <div class="tool-row" data-role="gen" hidden>
        <label>\\(j_1\\) <select data-role="j1"></select></label>
        <label>\\(j_2\\) <select data-role="j2"></select></label>
      </div>
      <div class="tool-row"><span>total \\(I\\)</span> <span data-role="Ibtn"></span>
        <span style="margin-left:0.6rem">\\(I_3\\)</span> <span data-role="Mbtn"></span></div>
      <div class="u07-comp">
        <svg data-role="grid" role="img" aria-label="Product states arranged by I3 of each particle"></svg>
        <div><div class="u07-eq" data-role="eq"></div><div class="u07-bars" data-role="bars"></div></div>
      </div>
      <div class="tool-out" data-role="note"></div>`;
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    window.renderMath(root);
    for (const sel of [q("j1"), q("j2")]) {
      JS.forEach((x) => { const o = document.createElement("option"); o.value = x; o.textContent = plainHalf(x); sel.appendChild(o); });
    }
    q("j1").value = "2"; q("j2").value = "1";

    const st = { preset: PRESETS[3], I: 3, M: 1, mode: "coupled", m1: 2, m2: -1 };
    const spins = () => {
      if (!st.preset.a) return [Number(q("j1").value), Number(q("j2").value)];
      return [L[st.preset.a].length - 1, L[st.preset.b].length - 1];
    };
    const label = (which, m, j) => {
      const key = which === 1 ? st.preset.a : st.preset.b;
      if (!key) return { tex: `\\ket{${sgnHalf(m)}}`, sign: 1, plain: plainHalf(m), bar: 0 };
      const e = L[key][(j - m) / 2];
      return { tex: e[0], sign: e[1], plain: e[2], bar: e[3] || 0, neg: e[1] < 0 };
    };
    const pairTex = (m1, m2, j1, j2) => {
      const a = label(1, m1, j1), b = label(2, m2, j2);
      return { tex: st.preset.a ? `${a.tex}\\,${b.tex}` : `${a.tex}${b.tex}`, sign: a.sign * b.sign };
    };

    const presetRow = q("presets");
    PRESETS.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn"; b.setAttribute("aria-label", p.text);
      if (p.tex) window.tex(p.tex, b); else b.textContent = p.text;
      b.onclick = () => { st.preset = p; q("gen").hidden = !!p.a; const [j1, j2] = spins(); st.I = j1 + j2; st.M = j1 + j2; st.mode = "coupled"; draw(); };
      p.btn = b; presetRow.appendChild(b);
    });
    q("j1").onchange = q("j2").onchange = () => { const [j1, j2] = spins(); st.I = j1 + j2; st.M = st.I; st.mode = "coupled"; draw(); };

    const mk = (svg, tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v); else e.setAttribute(k, v);
      }
      if (text != null) e.textContent = text;
      svg.appendChild(e);
      return e;
    };
    const svgLabel = (svg, x, y, lab, anchor) => {
      const t = mk(svg, "text", { x, y, "font-size": 13, "text-anchor": anchor, fill: "var(--ink-2)" });
      if (lab.neg) t.appendChild(document.createTextNode("−"));
      const s = document.createElementNS(NS, "tspan");
      s.textContent = lab.plain;
      if (lab.bar) s.style.textDecoration = "overline";
      t.appendChild(s);
    };

    function buttons() {
      const [j1, j2] = spins();
      const Ib = q("Ibtn"), Mb = q("Mbtn");
      Ib.innerHTML = ""; Mb.innerHTML = "";
      for (let I = Math.abs(j1 - j2); I <= j1 + j2; I += 2) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn" + (st.mode === "coupled" && I === st.I ? " on" : "");
        b.textContent = plainHalf(I);
        b.onclick = () => { st.I = I; if (Math.abs(st.M) > I) st.M = I; st.mode = "coupled"; draw(); };
        Ib.appendChild(b);
      }
      for (let M = st.I; M >= -st.I; M -= 2) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn" + (st.mode === "coupled" && M === st.M ? " on" : "");
        b.textContent = (M > 0 ? "+" : "") + plainHalf(M);
        b.onclick = () => { st.M = M; st.mode = "coupled"; draw(); };
        Mb.appendChild(b);
      }
    }

    function draw() {
      PRESETS.forEach((p) => p.btn.classList.toggle("on", p === st.preset));
      const [j1, j2] = spins();
      if (st.mode === "product" && (Math.abs(st.m1) > j1 || Math.abs(st.m2) > j2)) st.mode = "coupled";
      buttons();
      const M = st.mode === "coupled" ? st.M : st.m1 + st.m2;

      // Grid of product states: m1 across, m2 down; the dashed line joins states with m1 + m2 = M.
      const grid = q("grid");
      grid.innerHTML = "";
      const n1 = j1 + 1, n2 = j2 + 1, cell = 46, x0 = 58, y0 = 34;
      const W = x0 + n1 * cell + 12, H = y0 + n2 * cell + 30;
      grid.setAttribute("viewBox", `0 0 ${W} ${H}`);
      grid.setAttribute("width", W);
      const cx = (m1) => x0 + ((j1 - m1) / 2 + 0.5) * cell, cy = (m2) => y0 + ((j2 - m2) / 2 + 0.5) * cell;
      for (let m1 = j1; m1 >= -j1; m1 -= 2) svgLabel(grid, cx(m1), 20, label(1, m1, j1), "middle");
      for (let m2 = j2; m2 >= -j2; m2 -= 2) svgLabel(grid, x0 - 10, cy(m2) + 5, label(2, m2, j2), "end");
      mk(grid, "rect", { x: x0, y: y0, width: n1 * cell, height: n2 * cell, rx: 6, fill: "none", stroke: "var(--rule)" });
      const diag = [];
      for (let m1 = j1; m1 >= -j1; m1 -= 2) { const m2 = M - m1; if (Math.abs(m2) <= j2) diag.push([cx(m1), cy(m2)]); }
      if (diag.length > 1) mk(grid, "line", { x1: diag[0][0], y1: diag[0][1], x2: diag[diag.length - 1][0], y2: diag[diag.length - 1][1], stroke: "var(--accent)", "stroke-width": 1.5, "stroke-dasharray": "4 4" });
      mk(grid, "text", { x: W - 6, y: H - 10, "font-size": 11, "text-anchor": "end", fill: "var(--ink-3)" }, `I₃ = ${(M > 0 ? "+" : "") + plainHalf(M)} on the dashed line`);
      for (let m1 = j1; m1 >= -j1; m1 -= 2) for (let m2 = j2; m2 >= -j2; m2 -= 2) {
        let r = 3, fill = "var(--rule)";
        if (m1 + m2 === M) {
          if (st.mode === "coupled") {
            const c = cg(j1, m1, j2, m2, st.I, M), s = pairTex(m1, m2, j1, j2).sign;
            if (c) { r = 4 + 15 * Math.sqrt(Number(c.n) / Number(c.d)); fill = c.s * s > 0 ? "var(--pos)" : "var(--neg)"; }
          } else if (m1 === st.m1 && m2 === st.m2) { r = 12; fill = "var(--accent)"; }
          else { r = 5; fill = "var(--ink-3)"; }
        }
        const dot = mk(grid, "circle", { cx: cx(m1), cy: cy(m2), r, fill, "fill-opacity": 0.85 });
        const hit = mk(grid, "circle", { cx: cx(m1), cy: cy(m2), r: cell / 2 - 2, fill: "transparent", cursor: "pointer" });
        hit.addEventListener("pointerdown", (ev) => { ev.preventDefault(); st.mode = "product"; st.m1 = m1; st.m2 = m2; draw(); });
        void dot;
      }

      // Equation and probability bars.
      const bars = q("bars");
      bars.innerHTML = "";
      const addBar = (lhsTex, c, sign) => {
        const p = Number(c.n) / Number(c.d), row = document.createElement("div");
        row.className = "u07-bar";
        row.innerHTML = `<span class="u07-bar-l"></span><span class="u07-bar-t"><span class="u07-bar-f"></span></span><span class="u07-bar-p">${c.n}/${c.d}</span>`;
        if (c.n === c.d) row.lastChild.textContent = "1";
        window.tex(lhsTex, row.firstChild);
        const fbar = row.querySelector(".u07-bar-f");
        fbar.style.width = (100 * p).toFixed(1) + "%";
        fbar.style.background = c.s * sign > 0 ? "var(--pos)" : "var(--neg)";
        bars.appendChild(row);
      };
      let eq = "", note = "";
      if (st.mode === "coupled") {
        eq = `\\ket{${half(st.I)},${sgnHalf(st.M)}} = `;
        let first = true;
        for (let m1 = j1; m1 >= -j1; m1 -= 2) {
          const m2 = M - m1;
          if (Math.abs(m2) > j2) continue;
          const c = cg(j1, m1, j2, m2, st.I, M);
          if (!c) continue;
          const pt = pairTex(m1, m2, j1, j2), cc = { s: c.s * pt.sign, n: c.n, d: c.d };
          eq += coefTex(cc, first) + pt.tex; first = false;
          addBar(pt.tex, c, pt.sign);
        }
        if (first) eq += "0";
        note = st.preset.note[st.I] || "";
        note = (note ? note + " " : "") + "Bar lengths are probabilities; blue and orange mark the sign of each coefficient.";
      } else {
        const pt = pairTex(st.m1, st.m2, j1, j2);
        eq = pt.tex + " = ";
        let first = true;
        for (let I = j1 + j2; I >= Math.max(Math.abs(j1 - j2), Math.abs(M)); I -= 2) {
          const c = cg(j1, st.m1, j2, st.m2, I, M);
          if (!c) continue;
          const cc = { s: c.s * pt.sign, n: c.n, d: c.d }, ket = `\\ket{${half(I)},${sgnHalf(M)}}`;
          eq += coefTex(cc, first) + ket; first = false;
          addBar(`I=${half(I)}`, c, pt.sign);
        }
        note = "A product state is a mixture of total isospins. In a reaction each \\(I\\) has its own amplitude, weighted by these coefficients (§7.6). Click an \\(I\\) button to go back.";
      }
      window.tex(eq, q("eq"), true);
      q("note").innerHTML = note;
      window.renderMath(q("note"));
    }
    window.addEventListener("themechange", draw);
    draw();
  };
})();


;

// Tool 7.2 · πN scattering through the Δ(1232). The I = 3/2 wave is a Breit–Wigner with a P-wave
// width Γ(k) = Γ0 (k/k0)^3 (1 + (k0 R)^2)/(1 + (k R)^2); the I = 1/2 wave is a toy non-resonant wave of
// the same J with phase δ½ ∝ k. Cross-sections from the isospin decomposition of §7.6.
// Data: PDG compilation of π±p total cross-sections (Carter et al. 1971; Pedroni et al. 1978).
// data-tool="u07-pin"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const mpi = 139.57, mN = 938.27, hc = 197.327, MD = 1232, G0 = 117, R = 1.0;
  const kin = (T) => {
    const s = mpi * mpi + mN * mN + 2 * mN * (T + mpi), W = Math.sqrt(s);
    return { W, k: Math.sqrt((s - (mN + mpi) ** 2) * (s - (mN - mpi) ** 2)) / (2 * W) };
  };
  const k0 = Math.sqrt((MD * MD - (mN + mpi) ** 2) * (MD * MD - (mN - mpi) ** 2)) / (2 * MD);
  const delta3 = (T) => {
    const { W, k } = kin(T), x = (k * R) / hc, x0 = (k0 * R) / hc;
    const G = G0 * (k / k0) ** 3 * (1 + x0 * x0) / (1 + x * x);
    return Math.atan2(G / 2, MD - W);
  };
  const amp = (d) => [Math.sin(d) * Math.cos(d), Math.sin(d) ** 2]; // e^{iδ} sin δ
  function model(T, d1peak) {
    const { W, k } = kin(T), lim = 8 * Math.PI * (hc / k) ** 2 * 10; // mb; 1 fm² = 10 mb
    const d3 = delta3(T), d1 = d1peak * k / k0, a3 = amp(d3), a1 = amp(d1);
    const fm = [(a3[0] + 2 * a1[0]) / 3, (a3[1] + 2 * a1[1]) / 3];
    const f0 = [Math.SQRT2 * (a3[0] - a1[0]) / 3, Math.SQRT2 * (a3[1] - a1[1]) / 3];
    const n2 = (z) => z[0] * z[0] + z[1] * z[1];
    const el = lim * n2(fm), cex = lim * n2(f0);
    return { W, k, lim, d3, d1, a3, a1, fm, f0, plus: lim * n2(a3), el, cex, minus: el + cex };
  }
  const PLUS = [[71.5,26.1,0.5],[72.8,25.3,2.2],[85.1,37.3,1.0],[95.4,50.3,1.8],[97.0,52.8,2.6],[97.4,54.7,0.3],[107.6,71.4,1.3],[109.3,75.2,1.8],[118.9,96.2,0.5],[120.4,101.0,1.0],[121.0,97.6,2.1],[122.7,103.7,1.9],[134.6,131.2,1.7],[136.0,141.2,0.6],[136.3,139.6,2.1],[138.7,148.6,0.6],[147.6,167.7,1.2],[149.4,173.2,1.5],[155.8,189.7,0.6],[160.8,192.0,3.1],[161.2,198.4,0.6],[162.6,198.3,1.7],[168.0,204.2,0.7],[169.7,204.3,1.5],[174.2,203.7,3.3],[176.0,204.7,1.6],[182.5,202.9,0.7],[183.2,203.1,1.3],[187.7,194.2,1.5],[189.5,194.3,1.5],[196.8,188.3,1.2],[201.3,178.3,1.5],[203.1,174.7,1.4],[205.3,173.5,0.6],[216.0,156.8,1.0],[216.9,154.8,1.3],[228.5,134.8,0.4],[228.9,134.0,0.9],[230.7,131.9,1.1],[242.8,113.9,0.8],[244.7,111.9,0.9],[254.1,100.6,0.4],[256.8,96.2,1.1],[258.7,96.6,0.8],[270.9,84.3,0.6],[271.8,84.1,0.7],[282.8,73.8,0.3],[285.0,73.8,0.5],[299.2,64.7,0.4],[312.5,57.4,0.4],[326.8,51.0,0.3],[341.1,45.8,0.3],[355.5,41.4,0.3],[369.0,37.8,0.3]];
  const MINUS = [[72.8,13.6,1.9],[76.7,15.8,0.2],[85.1,17.7,0.9],[95.4,21.2,1.0],[96.0,23.1,0.1],[97.0,22.2,2.0],[107.6,28.0,0.8],[109.3,29.3,1.2],[114.4,33.7,0.2],[119.9,38.4,0.2],[121.0,38.6,0.7],[122.7,39.3,1.1],[127.2,44.5,0.2],[134.6,47.7,0.8],[136.3,50.3,1.2],[140.9,55.4,0.2],[147.6,58.2,0.7],[149.4,59.1,0.8],[159.6,67.9,0.2],[160.8,66.2,0.6],[162.6,68.1,0.9],[164.7,70.3,0.2],[169.7,71.0,0.9],[172.6,70.7,0.2],[174.2,71.9,0.6],[176.0,72.2,0.8],[183.2,70.6,0.8],[184.6,69.8,0.2],[187.7,68.8,0.6],[189.5,68.8,0.8],[196.8,65.5,0.8],[201.3,62.3,0.6],[203.1,62.7,0.7],[208.9,59.4,0.2],[216.0,55.0,0.5],[216.9,56.4,0.7],[228.9,48.8,0.4],[230.7,48.8,0.5],[232.6,47.1,0.2],[242.8,42.9,0.4],[244.7,41.5,0.5],[255.4,38.5,0.1],[256.8,38.1,0.6],[258.7,38.3,0.5],[270.9,33.3,0.4],[285.0,31.1,0.4],[290.1,30.0,0.1],[299.2,29.0,0.3],[312.5,27.8,0.4],[326.8,27.0,0.2],[341.1,26.6,0.2],[355.5,26.1,0.3],[369.0,26.4,0.3]];
  const TMIN = 60, TMAX = 450, SMAX = 240;

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u07-pin"] = function (root) {
    root.innerHTML = `
      <div class="tool-row">
        <label>pion energy \\(T_\\pi\\) <input type="range" min="${TMIN}" max="${TMAX}" step="1" value="190" data-role="T"></label>
        <label>\\(I=\\tfrac12\\) phase at the peak, \\(\\delta_{1/2}\\) <input type="range" min="-20" max="20" step="1" value="0" data-role="d1"></label>
        <span data-role="d1v"></span>
      </div>
      <div class="tool-row">
        <button type="button" class="btn on" data-role="data">data points</button>
        <button type="button" class="btn" data-role="parts">π⁻p elastic and charge exchange</button>
      </div>
      <div class="u07-pin">
        <svg viewBox="0 0 380 270" data-role="plot" role="img" aria-label="Cross-sections against pion energy"></svg>
        <svg viewBox="0 0 250 300" data-role="arg" role="img" aria-label="Isospin amplitudes in the complex plane"></svg>
      </div>
      <div class="tool-out"><div data-role="o1"></div><div data-role="o2"></div></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const opt = { data: true, parts: false };
    const mk = (svg, tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v); else e.setAttribute(k, v);
      }
      if (text != null) e.textContent = text;
      svg.appendChild(e);
      return e;
    };
    const px = (T) => 44 + ((T - TMIN) / (TMAX - TMIN)) * 322, py = (s) => 238 - (s / SMAX) * 222;
    const path = (f) => {
      let d = "";
      for (let T = TMIN; T <= TMAX; T += 2) d += (d ? "L" : "M") + px(T).toFixed(1) + "," + py(Math.min(f(T), SMAX)).toFixed(1);
      return d;
    };

    function drawPlot(T, d1) {
      const svg = q("plot");
      svg.innerHTML = "";
      for (let s = 0; s <= SMAX; s += 40) {
        mk(svg, "line", { x1: 44, x2: 366, y1: py(s), y2: py(s), stroke: "var(--rule)" });
        mk(svg, "text", { x: 39, y: py(s) + 4, "font-size": 10, "text-anchor": "end", fill: "var(--ink-3)" }, String(s));
      }
      for (let t = 100; t <= TMAX; t += 50) {
        mk(svg, "line", { x1: px(t), x2: px(t), y1: 238, y2: 242, stroke: "var(--ink-3)" });
        mk(svg, "text", { x: px(t), y: 254, "font-size": 10, "text-anchor": "middle", fill: "var(--ink-3)" }, String(t));
      }
      mk(svg, "text", { x: 366, y: 267, "font-size": 11, "text-anchor": "end", fill: "var(--ink-2)" }, "Tπ (MeV)");
      mk(svg, "text", { x: 48, y: 12, "font-size": 11, fill: "var(--ink-2)" }, "σ (mb)");
      mk(svg, "path", { d: path((t) => model(t, d1).lim), fill: "none", stroke: "var(--ink-3)", "stroke-width": 1.2, "stroke-dasharray": "2 3" });
      if (opt.parts) {
        mk(svg, "path", { d: path((t) => model(t, d1).el), fill: "none", stroke: "var(--c2)", "stroke-width": 1.5, "stroke-dasharray": "6 3" });
        mk(svg, "path", { d: path((t) => model(t, d1).cex), fill: "none", stroke: "var(--c4)", "stroke-width": 1.5, "stroke-dasharray": "6 3" });
      }
      mk(svg, "path", { d: path((t) => model(t, d1).minus), fill: "none", stroke: "var(--c2)", "stroke-width": 2.2 });
      mk(svg, "path", { d: path((t) => model(t, d1).plus), fill: "none", stroke: "var(--c1)", "stroke-width": 2.2 });
      if (opt.data) {
        for (const [t, s] of PLUS) mk(svg, "circle", { cx: px(t), cy: py(s), r: 2.6, fill: "var(--paper)", stroke: "var(--c1)", "stroke-width": 1.2 });
        for (const [t, s] of MINUS) mk(svg, "rect", { x: px(t) - 2.3, y: py(s) - 2.3, width: 4.6, height: 4.6, fill: "var(--paper)", stroke: "var(--c2)", "stroke-width": 1.2 });
      }
      mk(svg, "line", { x1: px(T), x2: px(T), y1: 16, y2: 238, stroke: "var(--accent)", "stroke-width": 1.2 });
      mk(svg, "line", { x1: 44, x2: 366, y1: 238, y2: 238, stroke: "var(--ink-3)" });
      const lg = [["var(--c1)", "π⁺p (I = 3/2 only)", ""], ["var(--c2)", "π⁻p total", ""], ["var(--ink-3)", "limit 8π/k²", "2 3"]];
      if (opt.parts) lg.push(["var(--c2)", "π⁻p → π⁻p", "6 3"], ["var(--c4)", "π⁻p → π⁰n", "6 3"]);
      lg.forEach(([c, t, dash], i) => {
        const y = 26 + i * 14;
        mk(svg, "line", { x1: 250, x2: 270, y1: y - 4, y2: y - 4, stroke: c, "stroke-width": 2, "stroke-dasharray": dash || "none" });
        mk(svg, "text", { x: 274, y, "font-size": 10, fill: "var(--ink-2)" }, t);
      });
    }

    function drawArgand(m) {
      const svg = q("arg");
      svg.innerHTML = "";
      const S = 190, ox = 125, oy = 228, X = (z) => ox + S * z[0], Y = (z) => oy - S * z[1];
      mk(svg, "line", { x1: 8, x2: 242, y1: oy, y2: oy, stroke: "var(--ink-3)" });
      mk(svg, "line", { x1: ox, x2: ox, y1: 16, y2: 236, stroke: "var(--ink-3)" });
      mk(svg, "text", { x: 240, y: oy + 14, "font-size": 10, "text-anchor": "end", fill: "var(--ink-3)" }, "Re");
      mk(svg, "text", { x: ox + 5, y: 24, "font-size": 10, fill: "var(--ink-3)" }, "Im");
      mk(svg, "circle", { cx: ox, cy: oy - S / 2, r: S / 2, fill: "none", stroke: "var(--rule)", "stroke-width": 1.5 });
      mk(svg, "text", { x: 246, y: 44, "font-size": 10, "text-anchor": "end", fill: "var(--ink-3)" }, "unitarity circle");
      let d = "";
      for (let T = TMIN; T <= TMAX; T += 3) { const a = amp(delta3(T)); d += (d ? "L" : "M") + X(a).toFixed(1) + "," + Y(a).toFixed(1); }
      mk(svg, "path", { d, fill: "none", stroke: "var(--c1)", "stroke-opacity": 0.35, "stroke-width": 1.2 });
      const arrow = (z1, z2, c, w, hmax = 8) => {
        const x1 = X(z1), y1 = Y(z1), x2 = X(z2), y2 = Y(z2), L = Math.hypot(x2 - x1, y2 - y1);
        if (L < 1) return;
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = Math.min(hmax, L * 0.45);
        mk(svg, "line", { x1, y1, x2: x2 - ux * h * 0.6, y2: y2 - uy * h * 0.6, stroke: c, "stroke-width": w });
        mk(svg, "path", { d: `M${x2},${y2}L${x2 - ux * h - uy * h * 0.45},${y2 - uy * h + ux * h * 0.45}L${x2 - ux * h + uy * h * 0.45},${y2 - uy * h - ux * h * 0.45}Z`, fill: c });
      };
      const O = [0, 0], sf0 = [Math.SQRT2 * m.f0[0], Math.SQRT2 * m.f0[1]];
      // f₊ is drawn wide underneath, so it stays visible where the triangle lies along it.
      arrow(O, m.a3, "var(--c1)", 6, 13);
      arrow(O, m.fm, "var(--c2)", 2.4);
      arrow(m.fm, [m.fm[0] + sf0[0], m.fm[1] + sf0[1]], "var(--c4)", 2.4);
      mk(svg, "circle", { cx: X(m.a1), cy: Y(m.a1), r: 3, fill: "var(--ink-3)" });
      const lab = [["var(--c1)", "f₊ = A3/2  (π⁺p → π⁺p)"], ["var(--c2)", "f₋  (π⁻p → π⁻p)"], ["var(--c4)", "√2 f₀  (π⁻p → π⁰n)"], ["var(--ink-3)", "• A1/2"]];
      lab.forEach(([c, t], i) => mk(svg, "text", { x: 8, y: 250 + i * 13, "font-size": 10, fill: c }, t));
    }

    function draw() {
      const T = Number(q("T").value), d1 = (Number(q("d1").value) * Math.PI) / 180;
      q("d1v").textContent = `${q("d1").value}°`;
      const m = model(T, d1);
      drawPlot(T, d1);
      drawArgand(m);
      const deg = (x) => ((x * 180) / Math.PI).toFixed(0);
      window.tex(
        `T_\\pi=${T}\\ \\text{MeV},\\ W=${m.W.toFixed(0)}\\ \\text{MeV},\\ k=${m.k.toFixed(0)}\\ \\text{MeV};\\quad ` +
        `\\delta_{3/2}=${deg(m.d3)}^\\circ`, q("o1"));
      window.tex(
        `\\sigma(\\pi^+p)=${m.plus.toFixed(0)}\\ \\text{mb},\\ \\sigma(\\pi^-p)=${m.minus.toFixed(1)}\\ \\text{mb};\\quad ` +
        `\\text{ratio } ${(m.plus / m.minus).toFixed(2)};\\quad \\text{elastic : CEX} = 1 : ${(m.cex / m.el).toFixed(2)}`,
        q("o2"));
    }
    q("T").addEventListener("input", draw);
    q("d1").addEventListener("input", draw);
    q("data").onclick = () => { opt.data = !opt.data; q("data").classList.toggle("on", opt.data); draw(); };
    q("parts").onclick = () => { opt.parts = !opt.parts; q("parts").classList.toggle("on", opt.parts); draw(); };

    // Drag on the plot to set the energy.
    const plot = q("plot");
    const setFromPointer = (ev) => {
      const r = plot.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * 380;
      const T = Math.round(TMIN + ((x - 44) / 322) * (TMAX - TMIN));
      q("T").value = String(Math.max(TMIN, Math.min(TMAX, T)));
      draw();
    };
    plot.addEventListener("pointerdown", (ev) => { ev.preventDefault(); plot.setPointerCapture(ev.pointerId); setFromPointer(ev); });
    plot.addEventListener("pointermove", (ev) => { if (plot.hasPointerCapture(ev.pointerId)) setFromPointer(ev); });
    window.addEventListener("themechange", draw);
    draw();
  };
})();


;

// SU(3) weight diagrams (Unit 8).
//   data-tool="u08-weights"  : the weight diagram of any irrep (p,q), with multiplicities,
//                              ladder strings through a chosen weight, and readouts.
//   data-tool="u08-products" : a tensor product of two or three irreps, decomposed by peeling
//                              off highest weights.
// Weights are stored in Dynkin coordinates (a,b), meaning mu = a*Lambda_1 + b*Lambda_2, and drawn in
// the (T3,T8) plane: T3 = a/2, T8 = (a+2b)/(2 sqrt 3); or in the (I3,Y) plane: Y = (a+2b)/3.
// The multiplicity rule is the one proved in Unit 8, section 8.5: write mu = c1 w1 + c2 w2 + c3 w3 with
// c1+c2+c3 = p-q; mu is a weight iff -q <= ci <= p, and its multiplicity is min(depth, min(p,q)) + 1
// with depth = min_i min(p - ci, q + ci).
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const R3 = Math.sqrt(3);

  // ---------- algebra ----------
  const dim = (p, q) => ((p + 1) * (q + 1) * (p + q + 2)) / 2;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const frac = (n, d) => {
    if (n === 0) return "0";
    const g = gcd(n, d); n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    const s = n < 0 ? "-" : "";
    return d === 1 ? s + Math.abs(n) : `${s}\\tfrac{${Math.abs(n)}}{${d}}`;
  };
  // n / (2 sqrt 3), simplified
  const t8tex = (n) => {
    if (n === 0) return "0";
    const s = n < 0 ? "-" : "", m = Math.abs(n);
    if (m % 3 === 0) {
      const k = m / 3, c = (j) => (j === 1 ? "" : j);
      return k % 2 === 0 ? `${s}${c(k / 2)}\\sqrt3` : `${s}\\tfrac{${c(k)}\\sqrt3}{2}`;
    }
    if (m % 2 === 0) return `${s}\\tfrac{${m / 2 === 1 ? 1 : m / 2}}{\\sqrt3}`;
    return `${s}\\tfrac{${m}}{2\\sqrt3}`;
  };
  function weights(p, q) {
    const out = new Map(), lo = Math.min(p, q), R = 2 * (p + q) + 2;
    for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) {
      const num = p - q - a - 2 * b;
      if (((num % 3) + 3) % 3) continue;
      const c3 = num / 3, c2 = c3 + b, c1 = c2 + a, cs = [c1, c2, c3];
      if (cs.some((c) => c < -q || c > p)) continue;
      const depth = Math.min(...cs.map((c) => Math.min(p - c, q + c)));
      out.set(a + "," + b, Math.min(depth, lo) + 1);
    }
    return out;
  }
  const keyAB = (k) => k.split(",").map(Number);
  function product(A, B) {
    const out = new Map();
    for (const [k1, m1] of A) {
      const [a1, b1] = keyAB(k1);
      for (const [k2, m2] of B) {
        const [a2, b2] = keyAB(k2), k = a1 + a2 + "," + (b1 + b2);
        out.set(k, (out.get(k) || 0) + m1 * m2);
      }
    }
    return out;
  }
  function decompose(ch) {
    ch = new Map(ch);
    const parts = [];
    let guard = 0;
    // the multiplicity left at the highest remaining weight counts the copies of that irrep
    while (ch.size && guard++ < 5000) {
      let best = null;
      for (const [k] of ch) {
        const [a, b] = keyAB(k);
        if (!best || a + b > best[0] + best[1] || (a + b === best[0] + best[1] && a > best[0])) best = [a, b];
      }
      const n = ch.get(best.join(","));
      for (let i = 0; i < n; i++) parts.push(best);
      for (const [k, m] of weights(best[0], best[1])) {
        const left = (ch.get(k) || 0) - n * m;
        if (left) ch.set(k, left); else ch.delete(k);
      }
    }
    return parts;
  }
  const name = (p, q) => {
    const d = String(dim(p, q)), pr = Math.max(p, q) === 4 && Math.min(p, q) === 0 ? "'" : "";
    const core = d.length > 1 ? `\\mathbf{${d}}` : `\\mathbf ${d}`;
    return (q > p ? (d.length > 1 ? `\\overline{\\mathbf{${d}}}` : `\\bar{\\mathbf ${d}}`) : core) + pr;
  };
  const casimir = (p, q) => frac(p * p + q * q + p * q + 3 * (p + q), 3);
  const triality = (p, q) => (((p - q) % 3) + 3) % 3;

  // ---------- drawing ----------
  const mk = (parent, tag, attrs, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) {
      const v = attrs[k];
      if (typeof v === "string" && v.indexOf("var(") >= 0) e.style.setProperty(k, v); else e.setAttribute(k, v);
    }
    if (text != null) e.textContent = text;
    parent.appendChild(e);
    return e;
  };
  // plane: "T8" -> (T3,T8); "Y" -> (I3,Y)
  const coords = (a, b, plane) => [a / 2, plane === "Y" ? (a + 2 * b) / 3 : (a + 2 * b) / (2 * R3)];
  // Corners of the hexagon (or triangle) of (p,q), in Dynkin coordinates, in cyclic order.
  const hullAB = (p, q) => {
    const pts = [[p, q], [-p, p + q], [-p - q, p], [-q, -p], [q, -p - q], [p + q, -q]];
    const out = [];
    for (const v of pts) if (!out.some((u) => u[0] === v[0] && u[1] === v[1])) out.push(v);
    return out;
  };

  // Draws a weight diagram into svg. opts: {ch: Map, plane, width, hulls: [[p,q,cls]], sel, strings}
  function drawDiagram(svg, opts) {
    svg.innerHTML = "";
    const pts = [...opts.ch].map(([k, m]) => { const [a, b] = keyAB(k); return { a, b, m, xy: coords(a, b, opts.plane) }; });
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p.xy[0]); x1 = Math.max(x1, p.xy[0]); y0 = Math.min(y0, p.xy[1]); y1 = Math.max(y1, p.xy[1]); }
    const W = opts.width, padX = 34, padY = 30;
    const spanX = Math.max(x1 - x0, 1), spanY = Math.max(y1 - y0, 0.8);
    const s = Math.max(14, Math.min(110, (W - 2 * padX) / spanX, (opts.maxH - 2 * padY) / spanY));
    const H = Math.round(spanY * s + 2 * padY);
    const cx = W / 2 - s * (x0 + x1) / 2, cy = padY + s * y1;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    const X = (v) => cx + s * v[0], Y = (v) => cy - s * v[1];
    // axes
    mk(svg, "line", { x1: 4, x2: W - 4, y1: Y([0, 0]), y2: Y([0, 0]), stroke: "var(--rule)", "stroke-width": 1 });
    mk(svg, "line", { x1: X([0, 0]), x2: X([0, 0]), y1: 4, y2: H - 4, stroke: "var(--rule)", "stroke-width": 1 });
    for (let t = Math.ceil(2 * (x0 - 0.5)) / 2; t <= x1 + 0.5; t += 0.5) {
      if (X([t, 0]) < 8 || X([t, 0]) > W - 8) continue;
      mk(svg, "line", { x1: X([t, 0]), x2: X([t, 0]), y1: Y([0, 0]) - 3, y2: Y([0, 0]) + 3, stroke: "var(--ink-3)" });
      if (Number.isInteger(t) && t !== 0 && s >= 24)
        mk(svg, "text", { x: X([t, 0]), y: Y([0, 0]) + 15, "font-size": 10, "text-anchor": "middle", fill: "var(--ink-3)" }, String(t).replace("-", "−"));
    }
    const hl = mk(svg, "text", { x: W - 6, y: Y([0, 0]) - 6, "font-size": 12, "text-anchor": "end", fill: "var(--ink-3)", class: "serif" });
    hl.textContent = opts.plane === "Y" ? "I" : "T"; mk(hl, "tspan", { "baseline-shift": "sub", "font-size": 9 }, "3");
    const vl = mk(svg, "text", { x: X([0, 0]) + 6, y: 15, "font-size": 12, fill: "var(--ink-3)", class: "serif" });
    if (opts.plane === "Y") vl.textContent = "Y"; else { vl.textContent = "T"; mk(vl, "tspan", { "baseline-shift": "sub", "font-size": 9 }, "8"); }
    // hulls
    for (const [p, q, kind] of opts.hulls || []) {
      const c = hullAB(p, q).map(([a, b]) => coords(a, b, opts.plane));
      if (c.length === 1) continue;
      const style = kind === "outer" ? { stroke: "var(--ink-3)", "stroke-width": 1.2 }
        : kind === "hi" ? { stroke: "var(--accent)", "stroke-width": 2.4 }
        : { stroke: "var(--ink-3)", "stroke-width": 0.9, "stroke-dasharray": "3 3" };
      mk(svg, "polygon", Object.assign({ points: c.map((v) => X(v).toFixed(1) + "," + Y(v).toFixed(1)).join(" "), fill: "none" }, style));
    }
    // ladder strings through the selected weight
    if (opts.sel && opts.strings) {
      const [sa, sb] = opts.sel;
      const dirs = [[2, -1, "var(--c2)", "I"], [-1, 2, "var(--c4)", "U"], [1, 1, "var(--c5)", "V"]];
      for (const [da, db, col] of dirs) {
        let lo = 0, hi = 0;
        while (opts.ch.has(sa + (lo - 1) * da + "," + (sb + (lo - 1) * db))) lo--;
        while (opts.ch.has(sa + (hi + 1) * da + "," + (sb + (hi + 1) * db))) hi++;
        if (lo === hi) continue;
        const A = coords(sa + lo * da, sb + lo * db, opts.plane), B = coords(sa + hi * da, sb + hi * db, opts.plane);
        mk(svg, "line", { x1: X(A), y1: Y(A), x2: X(B), y2: Y(B), stroke: col, "stroke-width": 5, "stroke-linecap": "round", opacity: 0.45 });
      }
    }
    // weights
    const r0 = Math.max(2.6, Math.min(5, s * 0.1)), gap = Math.max(2.4, Math.min(3.6, s * 0.075));
    const nodes = [];
    for (const p of pts) {
      const x = X(p.xy), y = Y(p.xy);
      const isSel = opts.sel && opts.sel[0] === p.a && opts.sel[1] === p.b;
      const ringsFit = r0 + gap * (p.m - 1) <= 0.46 * s && p.m <= 6;
      if (p.m === 1 || ringsFit) {
        for (let k = 1; k < p.m; k++) mk(svg, "circle", { cx: x, cy: y, r: r0 + gap * k, fill: "none", stroke: "var(--accent)", "stroke-width": 1.1 });
        mk(svg, "circle", { cx: x, cy: y, r: isSel ? r0 + 1.5 : r0, fill: isSel ? "var(--accent)" : "var(--ink)" });
      } else {
        mk(svg, "circle", { cx: x, cy: y, r: Math.min(0.42 * s, 10), fill: "var(--accent-soft)", stroke: "var(--accent)", "stroke-width": isSel ? 2.2 : 1 });
        mk(svg, "text", { x, y: y + 3.6, "font-size": 10, "text-anchor": "middle", fill: "var(--accent)", "font-weight": 700 }, String(p.m));
      }
      nodes.push({ a: p.a, b: p.b, m: p.m, x, y });
    }
    return { nodes, s };
  }
  // nearest weight to a pointer event, in svg coordinates
  function pick(svg, nodes, s, ev) {
    const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    const x = (ev.clientX - r.left) * (vb.width / r.width), y = (ev.clientY - r.top) * (vb.height / r.height);
    let best = null, bd = Infinity;
    for (const n of nodes) { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } }
    return bd <= Math.max(12, 0.5 * s) ? best : null;
  }
  const watchWidth = (root, cb) => {
    let last = 0;
    const go = () => { const w = root.clientWidth; if (w && Math.abs(w - last) > 4) { last = w; cb(); } };
    if (window.ResizeObserver) new ResizeObserver(go).observe(root); else window.addEventListener("resize", go);
  };
  const stepper = (label, role) =>
    `<span class="u08-step"><span class="u08-step-l">${label}</span><button class="btn" data-role="${role}-" aria-label="decrease ${role}">−</button><b data-role="${role}"></b><button class="btn" data-role="${role}+" aria-label="increase ${role}">+</button></span>`;

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};

  // ---------- Tool: weight diagram of (p,q) ----------
  window.BOOK_TOOLS["u08-weights"] = function (root) {
    const MAX = 6;
    const st = { p: Number(root.dataset.p || 2), q: Number(root.dataset.q || 1), plane: "T8", strings: true, layers: true, sel: null, hover: null };
    const presets = [["1", 0, 0], ["3", 1, 0], ['<span class="u08-bar">3</span>', 0, 1], ["6", 2, 0], ["8", 1, 1], ["10", 3, 0], ["15", 2, 1], ["27", 2, 2], ["64", 3, 3]];
    root.innerHTML = `
      <div class="tool-row">${stepper("p", "p")}${stepper("q", "q")}
        <span class="u08-presets">${presets.map(([n, p, q]) => `<button class="btn" data-p="${p}" data-q="${q}">${n}</button>`).join("")}</span></div>
      <div class="tool-row">
        <span class="u08-seg"><button class="btn" data-plane="T8">(T₃, T₈) plane</button><button class="btn" data-plane="Y">(I₃, Y) plane</button></span>
        <button class="btn" data-role="strings">I, U, V strings</button>
        <button class="btn" data-role="layers">layers</button></div>
      <svg class="u08-svg" data-role="svg" role="img" aria-label="SU(3) weight diagram"></svg>
      <div class="tool-out" data-role="sum"></div>
      <div class="tool-out u08-readout" data-role="pt"></div>`;
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const svg = q("svg");
    let view = { nodes: [], s: 40 }, ch = new Map();

    const summary = () => {
      const { p, q: qq } = st, d = dim(p, qq);
      const conj = p === qq ? "itself (it is self-conjugate)" : `\\((${qq},${p}) = ${name(qq, p)}\\)`;
      q("sum").innerHTML = `<p>\\(${name(p, qq)} = (${p},${qq})\\): \\(\\dim = \\tfrac12(${p}+1)(${qq}+1)(${p}+${qq}+2) = ${d}\\); ` +
        `\\(C_2 = ${casimir(p, qq)}\\); triality \\(${triality(p, qq)}\\); ${ch.size} distinct weights. Conjugate: ${conj}. ` +
        `Highest weight \\((T_3,T_8) = (${frac(p, 2)}, ${t8tex(p + 2 * qq)})\\), i.e. \\((I_3,Y) = (${frac(p, 2)}, ${frac(p + 2 * qq, 3)})\\).</p>`;
      window.renderMath(q("sum"));
    };
    const readout = () => {
      const w = st.sel || st.hover;
      if (!w) { q("pt").innerHTML = `<p class="muted">Point at or tap a weight to read it off. Rings count the multiplicity (a number is shown when rings would not fit).</p>`; return; }
      const [a, b] = w, m = ch.get(a + "," + b);
      // isospin content of the row (fixed Y)
      const row = new Map();
      for (const [k, mm] of ch) { const [x, y] = keyAB(k); if (x + 2 * y === a + 2 * b) row.set(x, mm); }
      const amax = Math.max(...row.keys()), parts = [];
      for (let t = amax; t >= 0; t -= 2) {
        const n = (row.get(t) || 0) - (row.get(t + 2) || 0);
        if (n > 0) parts.push((n > 1 ? n + "\\times" : "") + "I=" + frac(t, 2));
      }
      const strs = [[2, -1, "I"], [-1, 2, "U"], [1, 1, "V"]].map(([da, db, nm]) => {
        let lo = 0, hi = 0;
        while (ch.has(a + (lo - 1) * da + "," + (b + (lo - 1) * db))) lo--;
        while (ch.has(a + (hi + 1) * da + "," + (b + (hi + 1) * db))) hi++;
        return `${nm}: ${hi - lo + 1}`;
      });
      q("pt").innerHTML = `<p>Weight \\((T_3,T_8) = (${frac(a, 2)}, ${t8tex(a + 2 * b)})\\), \\((I_3, Y) = (${frac(a, 2)}, ${frac(a + 2 * b, 3)})\\), ` +
        `charge \\(Q = I_3 + Y/2 = ${frac(2 * a + b, 3)}\\), multiplicity <b>${m}</b>. ` +
        `Row \\(Y = ${frac(a + 2 * b, 3)}\\) holds \\(${parts.join(",\\ ")}\\). Weights on the strings through it: ${strs.join(", ")}.</p>`;
      window.renderMath(q("pt"));
    };
    const draw = () => {
      ch = weights(st.p, st.q);
      if (st.sel && !ch.has(st.sel.join(","))) st.sel = null;
      const hulls = [[st.p, st.q, "outer"]];
      if (st.layers) for (let k = 1; k <= Math.min(st.p, st.q); k++) hulls.push([st.p - k, st.q - k, "layer"]);
      const width = Math.max(240, Math.min(660, root.clientWidth - 4));
      view = drawDiagram(svg, { ch, plane: st.plane, width, maxH: Math.min(520, Math.max(300, width * 0.85)), hulls, sel: st.sel || st.hover, strings: st.strings });
      q("p").textContent = st.p; q("q").textContent = st.q;
      q("p-").disabled = st.p === 0; q("q-").disabled = st.q === 0; q("p+").disabled = st.p === MAX; q("q+").disabled = st.q === MAX;
      root.querySelectorAll("[data-plane]").forEach((b) => b.classList.toggle("on", b.dataset.plane === st.plane));
      root.querySelectorAll("[data-p]").forEach((b) => b.classList.toggle("on", +b.dataset.p === st.p && +b.dataset.q === st.q));
      q("strings").classList.toggle("on", st.strings); q("layers").classList.toggle("on", st.layers);
      summary(); readout();
    };
    const set = (p, qq) => { st.p = Math.max(0, Math.min(MAX, p)); st.q = Math.max(0, Math.min(MAX, qq)); st.sel = st.hover = null; draw(); };
    q("p-").onclick = () => set(st.p - 1, st.q); q("p+").onclick = () => set(st.p + 1, st.q);
    q("q-").onclick = () => set(st.p, st.q - 1); q("q+").onclick = () => set(st.p, st.q + 1);
    root.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => set(+b.dataset.p, +b.dataset.q)));
    root.querySelectorAll("[data-plane]").forEach((b) => (b.onclick = () => { st.plane = b.dataset.plane; draw(); }));
    q("strings").onclick = () => { st.strings = !st.strings; draw(); };
    q("layers").onclick = () => { st.layers = !st.layers; draw(); };
    svg.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse" || st.sel) return;
      const n = pick(svg, view.nodes, view.s, ev), h = n ? [n.a, n.b] : null;
      if (String(h) !== String(st.hover)) { st.hover = h; draw(); }
    });
    svg.addEventListener("pointerleave", () => { if (st.hover && !st.sel) { st.hover = null; draw(); } });
    svg.addEventListener("pointerdown", (ev) => {
      const n = pick(svg, view.nodes, view.s, ev);
      st.sel = n && !(st.sel && st.sel[0] === n.a && st.sel[1] === n.b) ? [n.a, n.b] : null;
      st.hover = null; draw();
    });
    window.addEventListener("themechange", draw);
    watchWidth(root, draw);
    draw();
  };

  // ---------- Tool: tensor products ----------
  window.BOOK_TOOLS["u08-products"] = function (root) {
    const MAX = 4;
    const st = { f: [[1, 0], [1, 0], [1, 0]], three: false, hi: null };
    const presets = [
      ["3 ⊗ 3", [[1, 0], [1, 0]]], ['3 ⊗ <span class="u08-bar">3</span>', [[1, 0], [0, 1]]], ["3 ⊗ 3 ⊗ 3", [[1, 0], [1, 0], [1, 0]]],
      ["6 ⊗ 3", [[2, 0], [1, 0]]], ["8 ⊗ 3", [[1, 1], [1, 0]]], ["8 ⊗ 8", [[1, 1], [1, 1]]], ["10 ⊗ 8", [[3, 0], [1, 1]]],
      ['3 ⊗ 3 ⊗ <span class="u08-bar">3</span>', [[1, 0], [1, 0], [0, 1]]],
    ];
    root.innerHTML = `
      <div class="tool-row u08-presets">${presets.map(([n], i) => `<button class="btn" data-pre="${i}">${n}</button>`).join("")}</div>
      <div class="tool-row">${[0, 1, 2].map((i) => `<span class="u08-factor" data-role="f${i}"><span class="muted">${["first", "second", "third"][i]}</span> ${stepper("p", "p" + i)}${stepper("q", "q" + i)}</span>`).join("")}
        <button class="btn" data-role="three">third factor</button></div>
      <div class="tool-out" data-role="out"></div>
      <svg class="u08-svg" data-role="svg" role="img" aria-label="Weights of the tensor product"></svg>
      <div class="tool-out" data-role="steps"></div>`;
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const svg = q("svg");
    let parts = [];
    const compute = () => {
      const fs = st.three ? st.f : st.f.slice(0, 2);
      let ch = weights(...fs[0]);
      for (let i = 1; i < fs.length; i++) ch = product(ch, weights(...fs[i]));
      return { fs, ch };
    };
    const draw = () => {
      const { fs, ch } = compute();
      parts = decompose(ch);
      const width = Math.max(240, Math.min(660, root.clientWidth - 4));
      const hulls = parts.map(([p, qq]) => [p, qq, "layer"]);
      const seen = new Set();
      const hu = hulls.filter((h) => { const k = h[0] + "," + h[1]; if (seen.has(k)) return false; seen.add(k); return true; });
      // long products: group equal irreps, and list the peeling steps once per distinct irrep
      const groups = [], gi = new Map();
      for (const [p, qq] of parts) {
        const k = p + "," + qq;
        if (gi.has(k)) groups[gi.get(k)][2]++; else { gi.set(k, groups.length); groups.push([p, qq, 1]); }
      }
      const many = parts.length > 12, LIST = 12;
      const steps = parts.length > 24 ? groups : parts.map(([p, qq]) => [p, qq, 1]);
      if (st.hi != null && steps[st.hi]) hu.push([steps[st.hi][0], steps[st.hi][1], "hi"]);
      drawDiagram(svg, { ch, plane: "T8", width, maxH: Math.min(480, Math.max(280, width * 0.8)), hulls: hu });
      const lhs = fs.map(([p, qq]) => name(p, qq)).join("\\otimes ");
      const rhs = many
        ? groups.slice(0, LIST).map(([p, qq, m]) => (m > 1 ? m + "\\cdot " : "") + name(p, qq)).join("\\oplus ") + (groups.length > LIST ? "\\oplus\\cdots" : "")
        : parts.map(([p, qq]) => name(p, qq)).join("\\oplus ");
      const dl = fs.map(([p, qq]) => dim(p, qq)), dr = parts.map(([p, qq]) => dim(p, qq));
      const tl = fs.reduce((t, [p, qq]) => t + triality(p, qq), 0) % 3;
      const singlets = parts.filter(([p, qq]) => p === 0 && qq === 0).length;
      const total = dl.reduce((x, y) => x * y, 1);
      const dims = many
        ? `\\(${dl.join("\\times")} = ${total}\\), shared among ${parts.length} irreps (${groups.length} different${groups.length > LIST ? `; the first ${LIST} are listed` : ""}). `
        : `\\(${dl.join("\\times")} = ${total} = ${dr.join("+")}\\). `;
      q("out").innerHTML = `<p>\\(${lhs} = ${rhs}\\)</p><p>Dimensions: ${dims}` +
        `Triality of the product: \\(${fs.map(([p, qq]) => triality(p, qq)).join("+")} \\equiv ${tl} \\pmod 3\\), and every piece has triality ${tl}. ` +
        (singlets ? `It contains ${singlets === 1 ? "one singlet" : singlets + " singlets"}.` : `No singlet${tl ? " (triality is not 0)" : ""}.`) + `</p>`;
      q("steps").innerHTML = `<p class="muted">Peeling, highest weight first${steps === groups ? ", each different irrep listed once" : ""} (tap a step to outline that irrep):</p><ol class="u08-steps">` +
        steps.map(([p, qq, m], i) => `<li><button class="btn${st.hi === i ? " on" : ""}" data-step="${i}">\\((${p},${qq}) = ${name(p, qq)}\\)</button> <span class="muted">` +
          (m > 1 ? `${m} times: remove ${m}·${dim(p, qq)} = ${m * dim(p, qq)} states` : `remove ${dim(p, qq)} states`) + `</span></li>`).join("") + `</ol>`;
      window.renderMath(q("out")); window.renderMath(q("steps"));
      q("steps").querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => { st.hi = st.hi === +b.dataset.step ? null : +b.dataset.step; draw(); }));
      for (let i = 0; i < 3; i++) {
        q("p" + i).textContent = st.f[i][0]; q("q" + i).textContent = st.f[i][1];
        q("p" + i + "-").disabled = st.f[i][0] === 0; q("q" + i + "-").disabled = st.f[i][1] === 0;
        q("p" + i + "+").disabled = st.f[i][0] === MAX; q("q" + i + "+").disabled = st.f[i][1] === MAX;
      }
      q("f2").style.display = st.three ? "" : "none";
      q("three").classList.toggle("on", st.three);
      root.querySelectorAll("[data-pre]").forEach((b) => {
        const f = presets[+b.dataset.pre][1];
        b.classList.toggle("on", f.length === fs.length && f.every((x, i) => x[0] === fs[i][0] && x[1] === fs[i][1]));
      });
    };
    for (let i = 0; i < 3; i++) for (const [k, j] of [["p", 0], ["q", 1]]) {
      q(k + i + "-").onclick = () => { st.f[i][j] = Math.max(0, st.f[i][j] - 1); st.hi = null; draw(); };
      q(k + i + "+").onclick = () => { st.f[i][j] = Math.min(MAX, st.f[i][j] + 1); st.hi = null; draw(); };
    }
    q("three").onclick = () => { st.three = !st.three; st.hi = null; draw(); };
    root.querySelectorAll("[data-pre]").forEach((b) => (b.onclick = () => {
      const f = presets[+b.dataset.pre][1];
      st.three = f.length === 3;
      f.forEach((x, i) => (st.f[i] = x.slice()));
      st.hi = null; draw();
    }));
    window.addEventListener("themechange", draw);
    watchWidth(root, draw);
    draw();
  };
})();


;

// Tool 9.1 · hadron multiplets in the (I3, Y) plane, with PDG masses (MeV), quark content,
// quantum numbers and decays; I/U/V-spin lines, lines of constant charge and ladder arrows.
// data-tool="u09-multiplets"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const R3 = Math.sqrt(3);
  const mk = (p, tag, attrs, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (p) p.appendChild(e);
    return e;
  };
  const frac = (x) => {
    if (Math.abs(x) < 1e-9) return "0";
    for (const d of [1, 2, 3, 6]) {
      const n = Math.round(x * d);
      if (Math.abs(n / d - x) < 1e-9) return d === 1 ? `${n}` : `${n < 0 ? "-" : ""}\\tfrac{${Math.abs(n)}}{${d}}`;
    }
    return x.toFixed(3);
  };
  const sfrac = (x) => (x < -1e-9 ? "" : "+") + frac(x);

  // [TeX name, svg base, svg suffix, overline base?, I3, Y, I, quark content (TeX), mass, decay (HTML with \( \))]
  const S = (n, b, sf, ob, i3, y, I, q, m, d) => ({ n, b, sf, ob, i3, y, I, q, m, d });
  const h = 0.5, t = 1 / 3;
  const SETS = [
    { key: "q", btn: "quarks 3", title: "\\mathbf 3", B: t, JP: "\\tfrac12^+", rep: "(1,0)", states: [
      S("u", "u", "", 0, h, t, h, "u", "2.2\\ \\text{MeV}", "Confined (Unit 10): never seen alone. This is the \\(\\overline{\\text{MS}}\\) mass at 2 GeV; inside hadrons it acts like a constituent of about 336 MeV (§9.6)."),
      S("d", "d", "", 0, -h, t, h, "d", "4.7\\ \\text{MeV}", "Confined. Constituent mass about 336 MeV, like the \\(u\\): that near-equality is why isospin works."),
      S("s", "s", "", 0, 0, -2 * t, 0, "s", "93.5\\ \\text{MeV}", "Confined. Constituent mass about 510 MeV (from \\(\\mu_\\Lambda\\), §9.6): each \\(s\\) adds roughly 150–180 MeV to a hadron."),
    ] },
    { key: "qb", btn: "antiquarks 3̄", title: "\\bar{\\mathbf 3}", B: -t, JP: "\\tfrac12^-", rep: "(0,1)", states: [
      S("\\bar d", "d", "", 1, h, -t, h, "\\bar d", "4.7\\ \\text{MeV}", "The weights of the \\(\\mathbf 3\\), reflected through the origin. With \\(\\bar u\\) it forms the isospin doublet \\((-\\bar d,\\bar u)\\) (§9.3)."),
      S("\\bar u", "u", "", 1, -h, -t, h, "\\bar u", "2.2\\ \\text{MeV}", "Lower member of the antiquark doublet \\((-\\bar d,\\bar u)\\)."),
      S("\\bar s", "s", "", 1, 0, 2 * t, 0, "\\bar s", "93.5\\ \\text{MeV}", "Strangeness \\(+1\\): a \\(K^+\\) or \\(K^0\\) contains one."),
    ] },
    { key: "ps", btn: "0⁻ mesons", title: "0^-\\ \\text{nonet}", B: 0, JP: "0^-", rep: "\\mathbf 8\\oplus\\mathbf 1", states: [
      S("K^0", "K⁰", "", 0, -h, 1, h, "d\\bar s", 497.611, "Mixes with \\(\\bar K^0\\): \\(K_S\\) lives \\(0.90\\times10^{-10}\\) s, \\(K_L\\) \\(5.1\\times10^{-8}\\) s. Weak."),
      S("K^+", "K⁺", "", 0, h, 1, h, "u\\bar s", 493.677, "\\(\\tau = 1.24\\times10^{-8}\\) s. Weak: \\(\\mu^+\\nu_\\mu\\) 64%, \\(\\pi^+\\pi^0\\) 21%."),
      S("\\pi^-", "π⁻", "", 0, -1, 0, 1, "d\\bar u", 139.570, "\\(\\tau = 2.60\\times10^{-8}\\) s. Weak: \\(\\mu^-\\bar\\nu_\\mu\\) 99.99%."),
      S("\\pi^0", "π⁰", "", 0, 0, 0, 1, "\\tfrac1{\\sqrt2}(u\\bar u-d\\bar d)", 134.977, "\\(\\tau = 8.4\\times10^{-17}\\) s. Electromagnetic: \\(\\gamma\\gamma\\) 98.8%."),
      S("\\eta", "η", "", 0, 0, 0, 0, "\\approx\\eta_8=\\tfrac1{\\sqrt6}(u\\bar u+d\\bar d-2s\\bar s)", 547.862, "\\(\\Gamma = 1.31\\) keV: \\(\\gamma\\gamma\\) 39%, \\(3\\pi\\) 56% (isospin-violating). Mixed with \\(\\eta_1\\) by \\(\\theta_P\\approx-11^\\circ\\)."),
      S("\\eta'", "η′", "", 0, 0, 0, 0, "\\approx\\eta_1=\\tfrac1{\\sqrt3}(u\\bar u+d\\bar d+s\\bar s)", 957.78, "\\(\\Gamma = 0.19\\) MeV: \\(\\pi\\pi\\eta\\) 65%, \\(\\rho^0\\gamma\\) 30%. Mostly SU(3) singlet, so the ladders reach it only through its small octet part."),
      S("\\pi^+", "π⁺", "", 0, 1, 0, 1, "u\\bar d", 139.570, "\\(\\tau = 2.60\\times10^{-8}\\) s. Weak: \\(\\mu^+\\nu_\\mu\\) 99.99%."),
      S("K^-", "K⁻", "", 0, -h, -1, h, "s\\bar u", 493.677, "Antiparticle of \\(K^+\\): \\(\\tau = 1.24\\times10^{-8}\\) s. Weak."),
      S("\\bar K^0", "K", "⁰", 1, h, -1, h, "s\\bar d", 497.611, "Antiparticle of \\(K^0\\); the pair mixes into \\(K_S\\) and \\(K_L\\). Weak."),
    ] },
    { key: "v", btn: "1⁻ mesons", title: "1^-\\ \\text{nonet}", B: 0, JP: "1^-", rep: "\\mathbf 8\\oplus\\mathbf 1", states: [
      S("K^{*0}", "K*⁰", "", 0, -h, 1, h, "d\\bar s", 895.55, "\\(\\Gamma\\approx 47\\) MeV. Strong: \\(K\\pi\\) \\(\\approx\\) 100%."),
      S("K^{*+}", "K*⁺", "", 0, h, 1, h, "u\\bar s", 891.67, "\\(\\Gamma\\approx 51\\) MeV. Strong: \\(K\\pi\\) \\(\\approx\\) 100%."),
      S("\\rho^-", "ρ⁻", "", 0, -1, 0, 1, "d\\bar u", 775.11, "\\(\\Gamma = 149\\) MeV. Strong: \\(\\pi^-\\pi^0\\) \\(\\approx\\) 100%."),
      S("\\rho^0", "ρ⁰", "", 0, 0, 0, 1, "\\tfrac1{\\sqrt2}(u\\bar u-d\\bar d)", 775.26, "\\(\\Gamma = 149\\) MeV. Strong: \\(\\pi^+\\pi^-\\) \\(\\approx\\) 100%."),
      S("\\omega", "ω", "", 0, 0, 0, 0, "\\approx\\tfrac1{\\sqrt2}(u\\bar u+d\\bar d)", 782.66, "\\(\\Gamma = 8.7\\) MeV: \\(\\pi^+\\pi^-\\pi^0\\) 89%, \\(\\pi^0\\gamma\\) 8%. Nearly ideal mixing (Exercise 9.10)."),
      S("\\phi", "φ", "", 0, 0, 0, 0, "\\approx s\\bar s", 1019.461, "\\(\\Gamma = 4.25\\) MeV: \\(K^+K^-\\) 49%, \\(K_LK_S\\) 34%, \\(3\\pi\\) 15%. The OZI rule suppresses the pions."),
      S("\\rho^+", "ρ⁺", "", 0, 1, 0, 1, "u\\bar d", 775.11, "\\(\\Gamma = 149\\) MeV. Strong: \\(\\pi^+\\pi^0\\) \\(\\approx\\) 100%."),
      S("K^{*-}", "K*⁻", "", 0, -h, -1, h, "s\\bar u", 891.67, "\\(\\Gamma\\approx 51\\) MeV. Strong: \\(\\bar K\\pi\\)."),
      S("\\bar K^{*0}", "K", "*⁰", 1, h, -1, h, "s\\bar d", 895.55, "\\(\\Gamma\\approx 47\\) MeV. Strong: \\(\\bar K\\pi\\)."),
    ] },
    { key: "b8", btn: "½⁺ baryons", title: "\\tfrac12^+\\ \\text{octet}", B: 1, JP: "\\tfrac12^+", rep: "\\mathbf 8", states: [
      S("n", "n", "", 0, -h, 1, h, "udd", 939.565, "\\(\\tau = 878\\) s. Weak: \\(pe^-\\bar\\nu_e\\). Stable inside most nuclei."),
      S("p", "p", "", 0, h, 1, h, "uud", 938.272, "Stable: no lighter baryon to decay into (\\(\\tau > 10^{34}\\) years)."),
      S("\\Sigma^-", "Σ⁻", "", 0, -1, 0, 1, "dds", 1197.449, "\\(\\tau = 1.48\\times10^{-10}\\) s. Weak: \\(n\\pi^-\\) 99.8%."),
      S("\\Sigma^0", "Σ⁰", "", 0, 0, 0, 1, "uds\\ (ud\\text{ in } I=1)", 1192.642, "\\(\\tau = 7.4\\times10^{-20}\\) s. Electromagnetic: \\(\\Lambda\\gamma\\) 100%."),
      S("\\Lambda", "Λ", "", 0, 0, 0, 0, "uds\\ (ud\\text{ in } I=0)", 1115.683, "\\(\\tau = 2.6\\times10^{-10}\\) s. Weak: \\(p\\pi^-\\) 64%, \\(n\\pi^0\\) 36%."),
      S("\\Sigma^+", "Σ⁺", "", 0, 1, 0, 1, "uus", 1189.37, "\\(\\tau = 0.80\\times10^{-10}\\) s. Weak: \\(p\\pi^0\\) 52%, \\(n\\pi^+\\) 48%."),
      S("\\Xi^-", "Ξ⁻", "", 0, -h, -1, h, "dss", 1321.71, "\\(\\tau = 1.64\\times10^{-10}\\) s. Weak: \\(\\Lambda\\pi^-\\) 99.9%."),
      S("\\Xi^0", "Ξ⁰", "", 0, h, -1, h, "uss", 1314.86, "\\(\\tau = 2.9\\times10^{-10}\\) s. Weak: \\(\\Lambda\\pi^0\\) 99.5%."),
    ] },
    { key: "b10", btn: "3/2⁺ baryons", title: "\\tfrac32^+\\ \\text{decuplet}", B: 1, JP: "\\tfrac32^+", rep: "\\mathbf{10}", states: [
      S("\\Delta^-", "Δ⁻", "", 0, -3 * h, 1, 3 * h, "ddd", 1232, "\\(\\Gamma\\approx117\\) MeV. Strong: \\(N\\pi\\)."),
      S("\\Delta^0", "Δ⁰", "", 0, -h, 1, 3 * h, "udd", 1232, "\\(\\Gamma\\approx117\\) MeV. Strong: \\(N\\pi\\)."),
      S("\\Delta^+", "Δ⁺", "", 0, h, 1, 3 * h, "uud", 1232, "\\(\\Gamma\\approx117\\) MeV. Strong: \\(N\\pi\\)."),
      S("\\Delta^{++}", "Δ⁺⁺", "", 0, 3 * h, 1, 3 * h, "uuu", 1232, "\\(\\Gamma\\approx117\\) MeV. Strong: \\(p\\pi^+\\). Three identical quarks with parallel spins: the puzzle of Unit 10."),
      S("\\Sigma^{*-}", "Σ*⁻", "", 0, -1, 0, 1, "dds", 1387.2, "\\(\\Gamma\\approx39\\) MeV. Strong: \\(\\Lambda\\pi\\) 87%, \\(\\Sigma\\pi\\) 12%."),
      S("\\Sigma^{*0}", "Σ*⁰", "", 0, 0, 0, 1, "uds", 1383.7, "\\(\\Gamma\\approx36\\) MeV. Strong: \\(\\Lambda\\pi\\) 87%, \\(\\Sigma\\pi\\) 12%."),
      S("\\Sigma^{*+}", "Σ*⁺", "", 0, 1, 0, 1, "uus", 1382.83, "\\(\\Gamma\\approx36\\) MeV. Strong: \\(\\Lambda\\pi\\) 87%, \\(\\Sigma\\pi\\) 12%."),
      S("\\Xi^{*-}", "Ξ*⁻", "", 0, -h, -1, h, "dss", 1535.0, "\\(\\Gamma\\approx10\\) MeV. Strong: \\(\\Xi\\pi\\)."),
      S("\\Xi^{*0}", "Ξ*⁰", "", 0, h, -1, h, "uss", 1531.8, "\\(\\Gamma\\approx9\\) MeV. Strong: \\(\\Xi\\pi\\)."),
      S("\\Omega^-", "Ω⁻", "", 0, 0, -2, 0, "sss", 1672.45, "\\(\\tau = 8.2\\times10^{-11}\\) s. Weak, since no \\(S=-3\\) state is lighter: \\(\\Lambda K^-\\) 68%, \\(\\Xi^0\\pi^-\\) 24%, \\(\\Xi^-\\pi^0\\) 9%. Predicted 1962, found 1964 (§9.4)."),
    ] },
  ];
  // roots in the (I3, Y) plane: [dI3, dY, name, colour, dash]
  const ROOTS = [
    [1, 0, "I₊", "--ex", ""], [-1, 0, "I₋", "--ex", ""],
    [-h, 1, "U₊", "--thm", "6 4"], [h, -1, "U₋", "--thm", "6 4"],
    [h, 1, "V₊", "--pos", "2 3"], [-h, -1, "V₋", "--pos", "2 3"],
  ];
  const DOT = ["--c2", "--c4", "--c1", "--c5"]; // by |S|
  const key = (i3, y) => `${Math.round(i3 * 6)},${Math.round(y * 6)}`;

  function hull(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
    for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-9) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u09-multiplets"] = function (root) {
    const st = { set: "b8", sel: null, hover: null, I: true, U: false, V: false, Q: false, mass: true, lad: true };
    const toggles = [["I", "I-spin"], ["U", "U-spin"], ["V", "V-spin"], ["Q", "charge lines"], ["mass", "masses"], ["lad", "ladders"]];
    root.innerHTML = `
      <div class="tool-row">${SETS.map((s) => `<button class="btn" data-set="${s.key}">${s.btn}</button>`).join("")}</div>
      <div class="tool-row">${toggles.map(([k, l]) => `<button class="btn" data-tog="${k}">${l}</button>`).join("")}</div>
      <div class="split">
        <div><svg class="u09-plot" role="img" aria-label="Weight diagram of the chosen hadron multiplet in the isospin-hypercharge plane"></svg></div>
        <div><div class="u09-info" aria-live="polite"></div><div class="tool-row u09-chips"></div><p class="u09-note"></p></div>
      </div>`;
    const svg = root.querySelector("svg");
    const info = root.querySelector(".u09-info");
    const chips = root.querySelector(".u09-chips");
    const note = root.querySelector(".u09-note");
    let view = { pos: [], W: 400 };

    const cur = () => SETS.find((s) => s.key === st.set);
    const label = (p, s, x, y, attrs) => {
      const e = mk(p, "text", Object.assign({ x, y, "text-anchor": "middle" }, attrs));
      if (s.ob) { mk(e, "tspan", { style: "text-decoration: overline" }, s.b); if (s.sf) mk(e, "tspan", {}, s.sf); }
      else e.textContent = s.b + s.sf;
      return e;
    };

    function draw() {
      const set = cur(), shown = st.hover || st.sel;
      const W = Math.max(260, Math.min(480, svg.parentNode.clientWidth || 400));
      const s = Math.min(105, (W - 70) / 3.4);
      const H = Math.round(s * R3 / 2 * 3 + 112);
      const ys = set.states.map((q) => q.y), ymid = (Math.max(...ys) + Math.min(...ys)) / 2;
      const cx = W / 2 + 8, cy = H / 2 + s * R3 / 2 * ymid - 4;
      const X = (i3) => cx + s * i3, Y = (y) => cy - s * R3 / 2 * y;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = "";
      const defs = mk(svg, "defs", {});
      const clip = mk(defs, "clipPath", { id: "u09-clip" });
      mk(clip, "rect", { x: 26, y: 6, width: W - 32, height: H - 30 });
      for (const c of ["--ex", "--thm", "--pos"]) {
        const m = mk(defs, "marker", { id: "u09-ar" + c, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
        mk(m, "path", { d: "M0,0 L10,5 L0,10 z", style: `fill: var(${c})` });
      }
      // axes
      const ax = mk(svg, "g", { "font-size": 11, class: "svg-ink3" });
      mk(ax, "line", { x1: 26, x2: W - 8, y1: Y(0), y2: Y(0), style: "stroke: var(--rule)", "stroke-dasharray": "2 4" });
      mk(ax, "line", { x1: cx, x2: cx, y1: 8, y2: H - 26, style: "stroke: var(--rule)", "stroke-dasharray": "2 4" });
      const yv = [...new Set(ys.map((v) => Math.round(v * 6) / 6))].sort((a, b) => b - a);
      for (const v of yv) mk(ax, "text", { x: 14, y: Y(v) + 4, "text-anchor": "middle" }, frac(v).replace(/\\tfrac\{(\d)\}\{(\d)\}/, "$1/$2").replace("-", "−"));
      mk(ax, "text", { x: 14, y: 16, "text-anchor": "middle", "font-style": "italic" }, "Y");
      for (let k = -3; k <= 3; k++) {
        const v = k / 2, lab = k % 2 ? (k < 0 ? "−" : "") + Math.abs(k) + "/2" : (k < 0 ? "−" : "") + Math.abs(k / 2);
        mk(ax, "text", { x: X(v), y: H - 10, "text-anchor": "middle" }, lab);
      }
      mk(ax, "text", { x: W - 14, y: H - 10, "text-anchor": "middle", "font-style": "italic" }, "I₃");
      // group states by weight
      const pos = new Map();
      set.states.forEach((q, i) => { const k = key(q.i3, q.y); if (!pos.has(k)) pos.set(k, { i3: q.i3, y: q.y, list: [] }); pos.get(k).list.push(i); });
      view = { pos: [...pos.values()], W, H, X, Y };
      // hull
      const hp = hull(view.pos.map((p) => [X(p.i3), Y(p.y)]));
      if (hp.length > 2) mk(svg, "polygon", { points: hp.map((p) => p.join(",")).join(" "), fill: "none", style: "stroke: var(--rule)", "stroke-width": 1.2 });
      // constant-charge lines (they run along the U direction)
      if (st.Q) {
        const g = mk(svg, "g", { "clip-path": "url(#u09-clip)" });
        const qs = new Map();
        for (const q of set.states) { const Q = q.i3 + q.y / 2; if (!qs.has(key(Q, 0))) qs.set(key(Q, 0), [Q, q]); }
        for (const [, [Q, q]] of qs) {
          const px = X(q.i3), py = Y(q.y), L = 2 * H;
          mk(g, "line", { x1: px + L / 2, y1: py + L * R3 / 2, x2: px - L / 2, y2: py - L * R3 / 2, style: "stroke: var(--accent)", "stroke-width": 1, "stroke-dasharray": "1 4", opacity: 0.8 });
          // label where the line leaves the plot: the top edge, or else the left edge
          let ty = 20, tx = px - (py - ty) / R3;
          if (tx < 44) { tx = 44; ty = py - (px - tx) * R3 + 12; }
          if (tx < W - 30 && ty < H - 40) mk(svg, "text", { x: tx + 4, y: ty, "font-size": 10.5, style: "fill: var(--accent)" }, "Q = " + (Q > 0 ? "+" : Q < 0 ? "−" : "") + frac(Math.abs(Q)).replace(/\\tfrac\{(\d)\}\{(\d)\}/, "$1/$2"));
        }
      }
      // I, U, V lines between neighbouring weights
      for (const [di, dy, nm, col, dash] of ROOTS.filter((r) => r[2].endsWith("₊"))) {
        if (!st[nm[0]]) continue;
        for (const p of view.pos) {
          if (!pos.has(key(p.i3 + di, p.y + dy))) continue;
          mk(svg, "line", { x1: X(p.i3), y1: Y(p.y), x2: X(p.i3 + di), y2: Y(p.y + dy), style: `stroke: var(${col})`, "stroke-width": 1.6, "stroke-dasharray": dash, opacity: 0.85 });
        }
      }
      // ladder arrows from the shown state
      if (st.lad && shown != null) {
        const q = set.states[shown];
        for (const [di, dy, nm, col] of ROOTS) {
          if (!pos.has(key(q.i3 + di, q.y + dy))) continue;
          if (nm[0] === "I" && Math.abs(q.i3 + di) > q.I + 1e-9) continue; // I± kills the ends of an isospin multiplet
          const x1 = X(q.i3), y1 = Y(q.y), x2 = X(q.i3 + di), y2 = Y(q.y + dy), len = Math.hypot(x2 - x1, y2 - y1);
          const ux = (x2 - x1) / len, uy = (y2 - y1) / len, a = 13, b = len - 15;
          mk(svg, "line", { x1: x1 + ux * a, y1: y1 + uy * a, x2: x1 + ux * b, y2: y1 + uy * b, style: `stroke: var(${col})`, "stroke-width": 2.4, "marker-end": `url(#u09-ar${col})` });
          const mx = x1 + ux * len * 0.5 - uy * 10, my = y1 + uy * len * 0.5 + ux * 10 + 4;
          mk(svg, "text", { x: mx, y: my, "font-size": 11, "text-anchor": "middle", style: `fill: var(${col})`, "font-weight": 600 }, nm);
        }
      }
      // states
      for (const p of view.pos) {
        const x = X(p.i3), y = Y(p.y), n = p.list.length;
        const ns = Math.round(Math.abs(set.states[p.list[0]].y - set.B));
        const col = `var(${DOT[Math.min(3, ns)]})`;
        const on = p.list.includes(shown);
        if (on) mk(svg, "circle", { cx: x, cy: y, r: 9 + 4 * n, fill: "none", style: "stroke: var(--accent)", "stroke-width": 2.2 });
        for (let k = n - 1; k >= 1; k--) mk(svg, "circle", { cx: x, cy: y, r: 6 + 4 * k, fill: "none", style: `stroke: ${col}`, "stroke-width": 2 });
        mk(svg, "circle", { cx: x, cy: y, r: n > 1 ? 5.5 : 8, style: `fill: ${col}` });
        const g = mk(svg, "g", { "font-size": 13.5, class: "svg-ink" });
        const names = p.list.map((i) => set.states[i]);
        const ly = y - 9 - 4 * n;
        if (n === 1) label(g, names[0], x, ly, {});
        else {
          const e = mk(g, "text", { x, y: ly, "text-anchor": "middle" });
          names.forEach((q, k) => {
            if (k) mk(e, "tspan", {}, ", ");
            const isSel = set.states.indexOf(q) === shown;
            const tsp = mk(e, "tspan", isSel ? { style: "fill: var(--accent)", "font-weight": 700 } : {});
            if (q.ob) { mk(tsp, "tspan", { style: "text-decoration: overline" }, q.b); if (q.sf) mk(tsp, "tspan", {}, q.sf); } else tsp.textContent = q.b + q.sf;
          });
        }
        if (st.mass) {
          const ms = names.map((q) => (typeof q.m === "number" ? (Number.isInteger(q.m) ? String(q.m) : q.m.toFixed(1)) : q.m.replace(/\\ \\text\{MeV\}/, "")));
          mk(svg, "text", { x, y: y + 13 + 4 * n, "text-anchor": "middle", "font-size": 10.5, class: "svg-ink3" }, ms.join(" / "));
        }
      }
      // controls
      root.querySelectorAll("[data-set]").forEach((b) => b.classList.toggle("on", b.dataset.set === st.set));
      root.querySelectorAll("[data-tog]").forEach((b) => b.classList.toggle("on", !!st[b.dataset.tog]));
      chips.querySelectorAll("button").forEach((b) => b.classList.toggle("on", +b.dataset.i === st.sel));
      readout();
    }

    function readout() {
      const set = cur(), i = st.hover != null ? st.hover : st.sel;
      if (i == null) {
        info.innerHTML = `<p>${window.tex(set.title)}: the representation ${window.tex(set.rep)}, with \\(J^P = ${set.JP}\\) and \\(B = ${frac(set.B)}\\). Point at or tap a state; tap a ringed centre again to step through the states that share it.</p>`;
      } else {
        const q = set.states[i], Q = q.i3 + q.y / 2, Sx = q.y - set.B;
        const mt = typeof q.m === "number" ? `${q.m}\\ \\text{MeV}` : q.m;
        info.innerHTML = `<p><b>${window.tex(q.n)}</b> &nbsp; \\(J^P = ${set.JP}\\), quark content \\(${q.q}\\), mass \\(${mt}\\)</p>
          <table class="center"><tr><th>\\(B\\)</th><th>\\(S\\)</th><th>\\(Y\\)</th><th>\\(I\\)</th><th>\\(I_3\\)</th><th>\\(Q\\)</th></tr>
          <tr><td>\\(${frac(set.B)}\\)</td><td>\\(${frac(Sx)}\\)</td><td>\\(${frac(q.y)}\\)</td><td>\\(${frac(q.I)}\\)</td><td>\\(${frac(q.i3)}\\)</td><td>\\(${frac(Q)}\\)</td></tr></table>
          <p>\\(Q = I_3 + \\tfrac12 Y = ${frac(q.i3)} ${sfrac(q.y / 2)} = ${frac(Q)}\\).</p><p>${q.d}</p>`;
      }
      window.renderMath(info);
      note.textContent = "Dot colour counts strange quarks or antiquarks: none blue, one green, two red, three purple. Ladder arrows show only the moves that give a nonzero state.";
    }

    function buildChips() {
      chips.innerHTML = cur().states.map((q, i) => `<button class="btn" data-i="${i}" aria-label="${q.ob ? "anti-" : ""}${q.b}${q.sf}"></button>`).join("");
      chips.querySelectorAll("button").forEach((b) => {
        window.tex(cur().states[+b.dataset.i].n, b);
        b.onclick = () => { st.sel = st.sel === +b.dataset.i ? null : +b.dataset.i; st.hover = null; draw(); };
      });
    }

    const pick = (ev) => {
      const r = svg.getBoundingClientRect();
      if (!r.width) return null;
      const x = (ev.clientX - r.left) * view.W / r.width, y = (ev.clientY - r.top) * view.H / r.height;
      let best = null, bd = 22;
      for (const p of view.pos) { const d = Math.hypot(view.X(p.i3) - x, view.Y(p.y) - y); if (d < bd) { bd = d; best = p; } }
      return best;
    };
    svg.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse") return;
      const p = pick(ev), hv = p ? (p.list.includes(st.sel) ? st.sel : p.list[0]) : null;
      if (hv !== st.hover) { st.hover = hv; draw(); }
    });
    svg.addEventListener("pointerleave", () => { if (st.hover != null) { st.hover = null; draw(); } });
    svg.addEventListener("pointerdown", (ev) => {
      const p = pick(ev);
      if (!p) st.sel = null;
      else if (p.list.includes(st.sel)) { const k = p.list.indexOf(st.sel); st.sel = p.list.length > 1 ? p.list[(k + 1) % p.list.length] : null; }
      else st.sel = p.list[0];
      st.hover = null;
      draw();
    });
    root.querySelectorAll("[data-set]").forEach((b) => (b.onclick = () => { st.set = b.dataset.set; st.sel = st.hover = null; buildChips(); draw(); }));
    root.querySelectorAll("[data-tog]").forEach((b) => (b.onclick = () => { st[b.dataset.tog] = !st[b.dataset.tog]; draw(); }));
    window.addEventListener("themechange", draw);
    let lastW = 0;
    const onResize = () => { const w = svg.parentNode.clientWidth; if (w && w !== lastW) { lastW = w; draw(); } };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(root); else window.addEventListener("resize", onResize);
    buildChips();
    draw();
  };
})();


;

// Tool 9.2 · Gell-Mann–Okubo fan. Fits m (or m²) = a + bY + c[I(I+1) − Y²/4] to isospin-averaged
// PDG masses by unweighted least squares over isospin multiplets, optionally leaving one out to
// predict it, and draws each multiplet's mass as the breaking is turned on from 0 to 1.
// data-tool="u09-gmo"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const mk = (p, tag, attrs, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (p) p.appendChild(e);
    return e;
  };
  const br = (I, Y) => I * (I + 1) - Y * Y / 4;
  const half = (x) => (Math.abs(x % 1) > 1e-9 ? `${x < 0 ? "-" : ""}\\tfrac{${Math.round(Math.abs(2 * x))}}{2}` : `${x}`);
  const M = (n, t, I, Y, k, m, col) => ({ n, t, I, Y, k, m, col });
  // isospin averages of PDG masses (MeV); k = number of states in the isospin multiplet
  const SETS = {
    b8: { btn: "½⁺ octet", sq: false, out: -1, basis: [0, 1, 2], mults: [
      M("N", "N", 0.5, 1, 2, 938.919, "--c2"), M("\\Sigma", "Σ", 1, 0, 3, 1193.154, "--c4"),
      M("\\Lambda", "Λ", 0, 0, 1, 1115.683, "--c3"), M("\\Xi", "Ξ", 0.5, -1, 2, 1318.285, "--c1")] },
    b10: { btn: "3/2⁺ decuplet", sq: false, out: 3, basis: [0, 1], mults: [
      M("\\Delta", "Δ", 1.5, 1, 4, 1232.0, "--c2"), M("\\Sigma^*", "Σ*", 1, 0, 3, 1384.577, "--c4"),
      M("\\Xi^*", "Ξ*", 0.5, -1, 2, 1533.40, "--c1"), M("\\Omega", "Ω", 0, -2, 1, 1672.45, "--c5")] },
    ps: { btn: "0⁻ octet", sq: true, out: 2, basis: [0, 2], mults: [
      M("\\pi", "π", 1, 0, 3, 138.039, "--c2"), M("K,\\bar K", "K", 0.5, 1, 4, 495.644, "--c4"),
      M("\\eta", "η", 0, 0, 1, 547.862, "--c3")] },
  };
  const NOTE = {
    b8: "Three constants for four multiplets: one genuine relation, (9.16). Leave out Λ or Ξ to predict it from the other three.",
    b10: "In the decuplet the bracket is linear in Y, so only a + bY survives: equal spacing. Leaving out Ω reproduces the 1962 prediction.",
    ps: "Charge conjugation makes K and K̄ degenerate, so b = 0. Fitting m² is natural for mesons (Unit 11); try fitting m instead.",
  };
  const phi = (u, j) => (j === 0 ? 1 : j === 1 ? u.Y : br(u.I, u.Y));

  function solve(A, b) {
    const n = b.length, a = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      [a[c], a[p]] = [a[p], a[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = a[r][c] / a[c][c]; for (let k = c; k <= n; k++) a[r][k] -= f * a[c][k]; }
    }
    return a.map((r, i) => r[n] / r[i]);
  }
  function fit(set, sq, out) {
    const f = (u) => (sq ? u.m * u.m : u.m), J = set.basis, n = J.length;
    const use = set.mults.filter((u, i) => i !== out);
    const A = J.map((j) => J.map((k) => use.reduce((s, u) => s + phi(u, j) * phi(u, k), 0)));
    const b = J.map((j) => use.reduce((s, u) => s + phi(u, j) * f(u), 0));
    const c = solve(A, b), coef = [0, 0, 0];
    J.forEach((j, i) => (coef[j] = c[i]));
    const val = set.mults.map((u) => coef[0] + coef[1] * u.Y + coef[2] * br(u.I, u.Y));
    const nst = set.mults.reduce((s, u) => s + u.k, 0);
    const f0 = set.mults.reduce((s, u, i) => s + u.k * val[i], 0) / nst;
    return { coef, val, f0, n };
  }
  const toM = (f, sq) => (sq ? Math.sqrt(Math.max(f, 0)) : f);
  const num = (x, d) => {
    const s = Math.abs(x).toFixed(d), [ip, fp] = s.split(".");
    const g = ip.length > 4 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "{,}") : ip;
    return (x < 0 ? "-" : "") + g + (fp ? "." + fp : "");
  };
  const signed = (x, d) => (x < 0 ? " - " : " + ") + num(Math.abs(x), d);

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u09-gmo"] = function (root) {
    const st = { set: "b10", sq: false, out: 3, eps: 1, drag: false };
    root.innerHTML = `
      <div class="tool-row">${Object.entries(SETS).map(([k, s]) => `<button class="btn" data-set="${k}">${s.btn}</button>`).join("")}
        <span style="flex:1"></span><button class="btn" data-sq="0">fit m</button><button class="btn" data-sq="1">fit m²</button></div>
      <div class="tool-row u09-leave"></div>
      <svg class="u09-plot" role="img" aria-label="Masses of each isospin multiplet as the SU(3) breaking is switched on"></svg>
      <div class="tool-row"><label>breaking \\(\\varepsilon\\) <input type="range" min="0" max="1" step="0.01" value="1" aria-label="breaking strength"></label><span class="u09-eps"></span></div>
      <div class="tool-out u09-fit"></div>
      <p class="u09-note"></p>`;
    window.renderMath(root.querySelector("label"));
    const svg = root.querySelector("svg"), range = root.querySelector("input[type=range]");
    const leave = root.querySelector(".u09-leave"), out = root.querySelector(".u09-fit");
    const epsOut = root.querySelector(".u09-eps"), note = root.querySelector(".u09-note");
    let geo = null, F = null;

    function buildLeave() {
      const set = SETS[st.set];
      leave.innerHTML = `<span>leave out:</span><button class="btn" data-out="-1">none</button>` +
        set.mults.map((u, i) => `<button class="btn" data-out="${i}"></button>`).join("");
      leave.querySelectorAll("[data-out]").forEach((b) => {
        const i = +b.dataset.out;
        if (i >= 0) window.tex(set.mults[i].n, b);
        b.onclick = () => { st.out = i; update(); };
      });
    }

    function draw() {
      const set = SETS[st.set], sq = st.sq;
      const W = Math.max(300, Math.min(680, root.clientWidth - 2)), H = 300;
      const L = 52, R = W < 420 ? 118 : 128, T = 30, B = 34;
      const ms = set.mults.map((u) => u.m).concat(F.val.map((v) => toM(v, sq)), [toM(F.f0, sq)]);
      let lo = Math.min(...ms), hi = Math.max(...ms);
      const step = hi - lo > 600 ? 200 : hi - lo > 250 ? 100 : 50;
      lo = Math.floor((lo - 15) / step) * step; hi = Math.ceil((hi + 15) / step) * step;
      const X = (e) => L + e * (W - L - R), Yp = (m) => T + (hi - m) / (hi - lo) * (H - T - B);
      geo = { X, W, L, R };
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = "";
      const ax = mk(svg, "g", { "font-size": 11, class: "svg-ink3" });
      for (let m = lo; m <= hi + 1e-9; m += step) {
        mk(ax, "line", { x1: L, x2: W - R, y1: Yp(m), y2: Yp(m), style: "stroke: var(--rule)" });
        mk(ax, "text", { x: L - 6, y: Yp(m) + 4, "text-anchor": "end" }, String(m));
      }
      mk(ax, "text", { x: L - 6, y: T - 14, "text-anchor": "end" }, "MeV");
      mk(ax, "text", { x: X(0), y: H - 12, "text-anchor": "start" }, "SU(3) exact");
      mk(ax, "text", { x: X(1), y: H - 12, "text-anchor": "end" }, "physical");
      mk(ax, "text", { x: X(0.5), y: H - 12, "text-anchor": "middle", "font-style": "italic" }, "breaking ε →");
      const f0 = F.f0, mAt = (i, e) => toM(f0 + e * (F.val[i] - f0), sq);
      // fan lines
      set.mults.forEach((u, i) => {
        const pts = [];
        for (let k = 0; k <= 40; k++) { const e = k / 40; pts.push(`${X(e).toFixed(1)},${Yp(mAt(i, e)).toFixed(1)}`); }
        const isOut = i === st.out;
        mk(svg, "polyline", { points: pts.join(" "), fill: "none", style: `stroke: var(${u.col})`, "stroke-width": isOut ? 2 : 2.4, "stroke-dasharray": isOut ? "6 4" : "" });
      });
      mk(svg, "circle", { cx: X(0), cy: Yp(toM(f0, sq)), r: 4, class: "svg-ink2" });
      // measured masses and labels at ε = 1
      const labs = set.mults.map((u, i) => ({ i, y: Yp(toM(F.val[i], sq)) }));
      labs.sort((a, b) => a.y - b.y);
      for (let k = 1; k < labs.length; k++) if (labs[k].y - labs[k - 1].y < 15) labs[k].y = labs[k - 1].y + 15;
      for (const { i, y } of labs) {
        const u = set.mults[i], isOut = i === st.out, x1 = X(1);
        const ym = Yp(u.m), yf = Yp(toM(F.val[i], sq));
        if (isOut) mk(svg, "line", { x1: x1 + 7, x2: x1 + 7, y1: ym, y2: yf, style: "stroke: var(--accent)", "stroke-width": 1.5 });
        mk(svg, "circle", { cx: x1, cy: yf, r: 4.5, fill: "none", style: `stroke: var(${u.col})`, "stroke-width": 2 });
        mk(svg, "rect", { x: x1 - 3.5, y: ym - 3.5, width: 7, height: 7, class: "svg-ink" });
        const d = toM(F.val[i], sq) - u.m;
        const t = mk(svg, "text", { x: x1 + 14, y: y + 4, "font-size": 12 });
        mk(t, "tspan", { style: `fill: var(${u.col})`, "font-weight": 700 }, u.t);
        mk(t, "tspan", { class: "svg-ink3", "font-size": 11 }, ` ${u.m.toFixed(1)}`);
        if (isOut) mk(t, "tspan", { style: "fill: var(--accent)", "font-size": 11 }, ` (${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(1)})`);
      }
      // ε cursor
      const xe = X(st.eps);
      mk(svg, "line", { x1: xe, x2: xe, y1: T - 4, y2: H - B + 4, style: "stroke: var(--accent)", "stroke-width": 1.2, "stroke-dasharray": "3 3" });
      set.mults.forEach((u, i) => mk(svg, "circle", { cx: xe, cy: Yp(mAt(i, st.eps)), r: 3.5, style: `fill: var(${u.col})` }));
      mk(svg, "text", { x: Math.min(Math.max(xe, L + 22), W - R - 22), y: T - 4, "text-anchor": "middle", "font-size": 10.5, style: "fill: var(--accent)" }, `ε = ${st.eps.toFixed(2)}`);
      epsOut.textContent = set.mults.map((u, i) => `${u.t} ${mAt(i, st.eps).toFixed(1)}`).join(" · ") + " MeV";
    }

    function table() {
      const set = SETS[st.set], sq = st.sq, c = F.coef, u2 = sq ? "\\ \\text{MeV}^2" : "\\ \\text{MeV}";
      const q = sq ? "m^2" : "m", d = sq ? 0 : 1, unit = sq ? "MeV²" : "MeV";
      let formula = `${q} = ${num(c[0], d)}`;
      if (set.basis.includes(1)) formula += `${signed(c[1], d)}\\,Y`;
      if (set.basis.includes(2)) formula += `${signed(c[2], d)}\\big[I(I+1)-\\tfrac14Y^2\\big]`;
      formula += u2;
      const rows = set.mults.map((u, i) => {
        const g = toM(F.val[i], sq), diff = g - u.m;
        return `<tr${i === st.out ? ' class="u09-out"' : ""}><td>\\(${u.n}\\)${i === st.out ? " (predicted)" : ""}</td><td>\\(${half(u.I)}\\)</td><td>\\(${u.Y === 1 && u.t === "K" ? "\\pm1" : u.Y}\\)</td><td>${u.k}</td><td>${u.m.toFixed(1)}</td><td>${g.toFixed(1)}</td><td>${(diff >= 0 ? "+" : "−") + Math.abs(diff).toFixed(1)}</td></tr>`;
      }).join("");
      const f = (i) => (sq ? set.mults[i].m ** 2 : set.mults[i].m);
      let check = "";
      if (st.set === "b8") {
        const l = (f(0) + f(3)) / 2, r = (3 * f(2) + f(1)) / 4;
        check = `\\(\\tfrac12(${q}_N+${q}_\\Xi) = ${num(l, d)}\\) and \\(\\tfrac14(3${q}_\\Lambda+${q}_\\Sigma) = ${num(r, d)}\\) ${unit}: they differ by ${(100 * Math.abs(l - r) / r).toFixed(2)}%.`;
      } else if (st.set === "b10") {
        const s = [0, 1, 2].map((i) => f(i + 1) - f(i));
        check = `Measured steps between rows: ${s.map((x) => num(x, d).replace(/\{,\}/g, ",")).join("; ")} ${unit}.`;
      } else {
        const l = 4 * f(1), r = 3 * f(2) + f(0);
        check = `\\(4${q}_K = ${num(l, d)}\\) and \\(3${q}_\\eta+${q}_\\pi = ${num(r, d)}\\) ${unit}: they differ by ${(100 * Math.abs(l - r) / r).toFixed(1)}%.`;
      }
      const sym = toM(F.f0, sq);
      out.innerHTML = `<p>${window.tex(formula)}</p>
        <div class="u09-scroll"><table class="center"><tr><th>multiplet</th><th>\\(I\\)</th><th>\\(Y\\)</th><th>states</th><th>measured</th><th>fit</th><th>fit − measured</th></tr>${rows}</table></div>
        <p>${check} At \\(\\varepsilon = 0\\) every state has the symmetric mass ${sym.toFixed(1)} MeV, ${sq ? "whose square is the state-weighted average of the fitted \\(m^2\\)" : "the state-weighted average of the fitted masses"}; it stays fixed as the breaking grows, because an octet operator is traceless on each irrep (Exercise 9.15).</p>`;
      window.renderMath(out);
    }

    function update() {
      F = fit(SETS[st.set], st.sq, st.out);
      root.querySelectorAll("[data-set]").forEach((b) => b.classList.toggle("on", b.dataset.set === st.set));
      root.querySelectorAll("[data-sq]").forEach((b) => b.classList.toggle("on", +b.dataset.sq === +st.sq));
      leave.querySelectorAll("[data-out]").forEach((b) => b.classList.toggle("on", +b.dataset.out === st.out));
      note.textContent = NOTE[st.set] + " At the right edge, rings are the fit and squares the measured masses.";
      draw();
      table();
    }

    const setEps = (ev) => {
      const r = svg.getBoundingClientRect();
      if (!r.width || !geo) return;
      const x = (ev.clientX - r.left) * geo.W / r.width;
      st.eps = Math.max(0, Math.min(1, (x - geo.L) / (geo.W - geo.L - geo.R)));
      range.value = st.eps;
      draw();
    };
    svg.addEventListener("pointerdown", (ev) => { st.drag = true; svg.setPointerCapture(ev.pointerId); setEps(ev); });
    svg.addEventListener("pointermove", (ev) => { if (st.drag) setEps(ev); });
    const end = () => { st.drag = false; };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
    range.addEventListener("input", () => { st.eps = +range.value; draw(); });
    root.querySelectorAll("[data-set]").forEach((b) => (b.onclick = () => {
      st.set = b.dataset.set; st.sq = SETS[st.set].sq; st.out = SETS[st.set].out; buildLeave(); update();
    }));
    root.querySelectorAll("[data-sq]").forEach((b) => (b.onclick = () => { st.sq = b.dataset.sq === "1"; update(); }));
    window.addEventListener("themechange", draw);
    let lastW = 0;
    const onResize = () => { const w = root.clientWidth; if (w && w !== lastW) { lastW = w; if (F) draw(); } };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(root); else window.addEventListener("resize", onResize);
    buildLeave();
    update();
  };
})();


;

// Colour factors for one-gluon exchange: pick two SU(3) irreps R1, R2, decompose R1 ⊗ R2 into irreps R
// (weights from Gelfand–Tsetlin patterns, then peel off highest weights) and show
// ½[C2(R) − C2(R1) − C2(R2)] for each channel, with the dimension-weighted sum rule.
// data-tool="u10-colour-factors"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const PRESETS = [[1, 0], [0, 1], [2, 0], [0, 2], [1, 1], [3, 0], [0, 3], [2, 2]];
  const dim = (p, q) => ((p + 1) * (q + 1) * (p + q + 2)) / 2;
  const c2x3 = (p, q) => p * p + q * q + p * q + 3 * p + 3 * q; // 3·C2(p,q)
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const frac = (n, d) => {
    if (n === 0) return "0";
    const g = gcd(Math.abs(n), d), a = n / g, b = d / g;
    const s = a < 0 ? "-" : "";
    return b === 1 ? s + Math.abs(a) : `${s}\\tfrac{${Math.abs(a)}}{${b}}`;
  };
  const name = (p, q) => {
    const d = dim(p, q);
    const primed = (p === 4 && q === 0) || (p === 0 && q === 4) ? "'" : "";
    return q > p ? `\\${d > 9 ? "overline" : "bar"}{\\mathbf{${d}}}${primed}` : `\\mathbf{${d}}${primed}`;
  };
  // States of irrep (p,q) as Gelfand–Tsetlin patterns → occupation numbers (n1,n2,n3).
  function states(p, q) {
    const m13 = p + q, m23 = q, out = [];
    for (let m12 = m23; m12 <= m13; m12++)
      for (let m22 = 0; m22 <= m23; m22++)
        for (let m11 = m22; m11 <= m12; m11++) {
          const n1 = m11, n2 = m12 + m22 - m11, n3 = m13 + m23 - m12 - m22;
          out.push([n1, n2, n3]);
        }
    return out;
  }
  // Dynkin labels of each weight: (n1 − n2, n2 − n3).
  const dynkin = (p, q) => states(p, q).map(([a, b, c]) => [a - b, b - c]);
  function decompose(r1, r2) {
    const bag = new Map();
    const add = (k, v) => bag.set(k, (bag.get(k) || 0) + v);
    for (const w1 of dynkin(...r1)) for (const w2 of dynkin(...r2)) add(w1[0] + w2[0] + "," + (w1[1] + w2[1]), 1);
    const res = [];
    for (;;) {
      let best = null, bh = -Infinity;
      for (const [k, v] of bag) if (v > 0) { const [a, b] = k.split(",").map(Number); if (a + b > bh) { bh = a + b; best = [a, b]; } }
      if (!best) break;
      res.push(best);
      for (const w of dynkin(...best)) add(w[0] + "," + w[1], -1);
    }
    const groups = [];
    for (const r of res) {
      const g = groups.find((x) => x.p === r[0] && x.q === r[1]);
      if (g) g.mult++; else groups.push({ p: r[0], q: r[1], mult: 1 });
    }
    // order by colour factor (most attractive first), then dimension
    const k1 = c2x3(...r1), k2 = c2x3(...r2);
    groups.forEach((g) => { g.num = c2x3(g.p, g.q) - k1 - k2; }); // colour factor = num / 6
    return groups.sort((a, b) => a.num - b.num || dim(a.p, a.q) - dim(b.p, b.q));
  }

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u10-colour-factors"] = function (root) {
    const btns = (role) => PRESETS.map(([p, q], i) => `<button class="btn" type="button" data-role="${role}" data-i="${i}">\\(${name(p, q)}\\)</button>`).join("");
    root.innerHTML = `
      <div class="tool-row"><span class="u10-cf-lab">particle 1</span>${btns("a")}</div>
      <div class="tool-row"><span class="u10-cf-lab">particle 2</span>${btns("b")}</div>
      <div class="u10-cf-eq" data-role="eq"></div>
      <div class="split">
        <div><div class="u10-cf-axis"><span>← attractive</span><span>repulsive →</span></div><div data-role="bars"></div></div>
        <svg viewBox="-130 -118 260 236" data-role="wd" class="u10-cf-wd" role="img" aria-label="Weight diagram of the selected channel"></svg>
      </div>
      <div class="tool-out" data-role="out"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    let r1 = [1, 0], r2 = [0, 1], sel = 0, groups = [];

    const mk = (svg, tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v); else e.setAttribute(k, v);
      }
      if (text != null) e.textContent = text;
      svg.appendChild(e);
      return e;
    };

    function drawWeights() {
      const svg = q("wd");
      svg.innerHTML = "";
      const g = groups[sel];
      if (!g) return;
      const pts = new Map();
      for (const [n1, n2, n3] of states(g.p, g.q)) {
        const t3 = (n1 - n2) / 2, t8 = (n1 + n2 - 2 * n3) / (2 * Math.sqrt(3));
        const k = t3.toFixed(4) + "," + t8.toFixed(4);
        const e = pts.get(k) || { t3, t8, m: 0 };
        e.m++; pts.set(k, e);
      }
      let ext = 0.5;
      for (const e of pts.values()) ext = Math.max(ext, Math.abs(e.t3), Math.abs(e.t8));
      const S = 92 / ext, rad = Math.max(2.2, Math.min(6, S * 0.16));
      mk(svg, "path", { d: "M-122 0H122M0 108V-108", stroke: "var(--rule)", "stroke-width": 1 });
      mk(svg, "text", { x: 122, y: 13, "text-anchor": "end", "font-size": 10, fill: "var(--ink-3)" }, "T₃");
      mk(svg, "text", { x: 4, y: -100, "font-size": 10, fill: "var(--ink-3)" }, "T₈");
      for (const e of pts.values()) {
        const x = e.t3 * S, y = -e.t8 * S;
        mk(svg, "circle", { cx: x, cy: y, r: rad, fill: g.num < 0 ? "var(--phys)" : g.num > 0 ? "var(--neg)" : "var(--ink-3)" });
        for (let j = 1; j < e.m; j++) mk(svg, "circle", { cx: x, cy: y, r: rad + 2.6 * j, fill: "none", stroke: "var(--ink-2)", "stroke-width": 1 });
      }
      mk(svg, "text", { x: -124, y: -104, "font-size": 11, fill: "var(--ink-2)" }, `(${g.p}, ${g.q}) · ${dim(g.p, g.q)} state${dim(g.p, g.q) === 1 ? "" : "s"}`);
    }

    function details() {
      const g = groups[sel];
      if (!g) return;
      const c = (p, qq) => frac(c2x3(p, qq), 3);
      const out = q("out");
      out.innerHTML = "";
      const line = document.createElement("div");
      window.tex(`\\text{channel } ${name(g.p, g.q)}=(${g.p},${g.q}):\\quad \\tfrac12\\big[C_2 - C_2(R_1) - C_2(R_2)\\big] = \\tfrac12\\big[${c(g.p, g.q)} - ${c(...r1)} - ${c(...r2)}\\big] = ${frac(g.num, 6)}`, line, false);
      out.appendChild(line);
      const sum = document.createElement("div");
      sum.className = "u10-cf-sum";
      const terms = groups.map((x) => `${x.mult > 1 ? x.mult + "\\cdot" : ""}${dim(x.p, x.q)}\\,(${frac(x.num, 6)})`).join(" + ").replace(/\+ -/g, "- ");
      const total = groups.reduce((s, x) => s + x.mult * dim(x.p, x.q) * x.num, 0);
      window.tex(`\\textstyle\\sum_R \\dim R\\times(\\text{factor}) = ${terms} = ${frac(total, 6)}`, sum, false);
      out.appendChild(sum);
    }

    function update() {
      root.querySelectorAll('[data-role="a"]').forEach((b) => b.classList.toggle("on", PRESETS[b.dataset.i] === r1));
      root.querySelectorAll('[data-role="b"]').forEach((b) => b.classList.toggle("on", PRESETS[b.dataset.i] === r2));
      groups = decompose(r1, r2);
      sel = Math.min(sel, groups.length - 1);
      const rhs = groups.map((g) => (g.mult > 1 ? g.mult + "\\times " : "") + name(g.p, g.q)).join("\\oplus ");
      const tot = groups.reduce((s, g) => s + g.mult * dim(g.p, g.q), 0);
      window.tex(`${name(...r1)}\\otimes${name(...r2)} = ${rhs}\\qquad (${dim(...r1)}\\times${dim(...r2)} = ${tot})`, q("eq"), true);
      const max = Math.max(...groups.map((g) => Math.abs(g.num)), 1);
      const bars = q("bars");
      bars.innerHTML = "";
      groups.forEach((g, i) => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "u10-cf-row" + (i === sel ? " on" : "");
        const w = (Math.abs(g.num) / max) * 50;
        const col = g.num < 0 ? "var(--phys)" : "var(--neg)";
        row.innerHTML = `<span class="u10-cf-name"></span><span class="u10-cf-track"><span class="u10-cf-bar" style="${g.num < 0 ? "right:50%" : "left:50%"};width:${w}%;background:${col}"></span></span><span class="u10-cf-val"></span>`;
        window.tex(`${g.mult > 1 ? g.mult + "\\times" : ""}${name(g.p, g.q)}`, row.querySelector(".u10-cf-name"));
        window.tex(frac(g.num, 6), row.querySelector(".u10-cf-val"));
        row.addEventListener("pointerenter", () => { if (sel !== i) { sel = i; mark(); } });
        row.addEventListener("click", () => { sel = i; mark(); });
        bars.appendChild(row);
      });
      mark();
    }
    function mark() {
      q("bars").querySelectorAll(".u10-cf-row").forEach((r, i) => r.classList.toggle("on", i === sel));
      drawWeights();
      details();
    }

    root.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-role]");
      if (!b) return;
      const r = PRESETS[b.dataset.i];
      if (b.dataset.role === "a") r1 = r; else r2 = r;
      sel = 0;
      update();
    });
    window.addEventListener("themechange", drawWeights);
    update();
  };
})();


;

// Running strong coupling α_s(μ): one- or two-loop renormalisation group, integrated from α_s(M_Z),
// with quark-flavour thresholds or a fixed number of flavours. μ² dα/dμ² = −β0 α²/(4π) − β1 α³/(4π)².
// data-tool="u10-running"
(function () {
  const MZ = 91.1876, MC = 1.27, MB = 4.18, MT = 172.5;
  const LO = 0, HI = 4; // log10(μ / GeV)
  const b0 = (n) => 11 - (2 * n) / 3, b1 = (n) => 102 - (38 * n) / 3;

  // Integrate in t = ln μ² with RK4 from M_Z to every sample point; stop at a Landau pole.
  function curve(a0, loops, nfOf, samples) {
    const rhs = (t, a) => {
      const n = nfOf(Math.exp(t / 2));
      return -(b0(n) / (4 * Math.PI)) * a * a - (loops > 1 ? (b1(n) / (16 * Math.PI * Math.PI)) * a * a * a : 0);
    };
    const run = (dir) => {
      const out = [];
      let t = 2 * Math.log(MZ), a = a0, i = dir > 0 ? samples.findIndex((s) => s >= MZ) : samples.findLastIndex((s) => s < MZ);
      while (i >= 0 && i < samples.length) {
        const tt = 2 * Math.log(samples[i]);
        const n = Math.max(1, Math.ceil(Math.abs(tt - t) / 0.01)), h = (tt - t) / n;
        for (let k = 0; k < n && a > 0 && a < 4; k++) {
          const k1 = rhs(t, a), k2 = rhs(t + h / 2, a + (h / 2) * k1), k3 = rhs(t + h / 2, a + (h / 2) * k2), k4 = rhs(t + h, a + h * k3);
          a += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); t += h;
        }
        if (!(a > 0 && a < 4)) break;
        out[i] = a; i += dir;
      }
      return out;
    };
    const up = run(1), down = run(-1);
    return samples.map((_, i) => (up[i] !== undefined ? up[i] : down[i]));
  }

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u10-running"] = function (root) {
    root.innerHTML = `
      <div class="tool-row">
        <label>\\(\\alpha_s(M_Z)\\) <input type="range" min="0.100" max="0.135" step="0.001" value="0.118" data-role="a0"></label>
        <span data-role="a0v" class="u10-run-num"></span>
        <button class="btn" type="button" data-role="loop" data-v="1">1 loop</button>
        <button class="btn on" type="button" data-role="loop" data-v="2">2 loops</button>
        <button class="btn on" type="button" data-role="view" data-v="a">\\(\\alpha_s\\)</button>
        <button class="btn" type="button" data-role="view" data-v="inv">\\(1/\\alpha_s\\)</button>
      </div>
      <div class="tool-row">
        <button class="btn on" type="button" data-role="mode" data-v="thr">real quark thresholds</button>
        <button class="btn" type="button" data-role="mode" data-v="fix">fixed \\(n_f\\)</button>
        <label>\\(n_f\\) <input type="range" min="0" max="18" step="1" value="5" data-role="nf" disabled></label>
        <span data-role="nfv" class="u10-run-num"></span>
      </div>
      <canvas data-role="cv" class="u10-run-cv"></canvas>
      <div class="tool-out" data-role="out"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const cv = q("cv"), ctx = cv.getContext("2d");
    const st = { loops: 2, view: "a", mode: "thr", cursor: 1.777 };
    let W = 600, H = 320, data = null, samples = [];

    const nfOf = () => (st.mode === "fix" ? () => Number(q("nf").value) : (mu) => (mu < MC ? 3 : mu < MB ? 4 : mu < MT ? 5 : 6));
    const pad = { l: 46, r: 14, t: 14, b: 34 };
    const xOf = (mu) => pad.l + ((Math.log10(mu) - LO) / (HI - LO)) * (W - pad.l - pad.r);
    const muOf = (x) => 10 ** (LO + ((x - pad.l) / (W - pad.l - pad.r)) * (HI - LO));

    function compute() {
      const N = 400;
      samples = Array.from({ length: N + 1 }, (_, i) => 10 ** (LO + ((HI - LO) * i) / N));
      data = curve(Number(q("a0").value), st.loops, nfOf(), samples);
    }
    const valAt = (mu) => {
      const i = Math.round(((Math.log10(mu) - LO) / (HI - LO)) * (samples.length - 1));
      return data[Math.max(0, Math.min(samples.length - 1, i))];
    };

    function draw() {
      const css = (v) => window.cssVar(v);
      const dpr = window.devicePixelRatio || 1;
      W = Math.max(280, cv.clientWidth || 600);
      H = Math.round(Math.min(340, Math.max(220, W * 0.52)));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const inv = st.view === "inv";
      const vals = data.filter((v) => v !== undefined).map((v) => (inv ? 1 / v : v));
      const ymax = inv ? Math.min(60, Math.max(15, Math.ceil(Math.max(...vals, 1) / 5) * 5)) : 0.5;
      const yOf = (v) => H - pad.b - (v / ymax) * (H - pad.t - pad.b);
      ctx.font = "11px " + css("--sans");
      // grid + axes
      ctx.strokeStyle = css("--rule"); ctx.lineWidth = 1; ctx.fillStyle = css("--ink-2");
      ctx.textAlign = "right";
      const ystep = inv ? (ymax > 30 ? 10 : 5) : 0.1;
      for (let v = 0; v <= ymax + 1e-9; v += ystep) {
        const y = yOf(v);
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
        ctx.fillText(inv ? String(Math.round(v)) : v.toFixed(1), pad.l - 6, y + 4);
      }
      ctx.textAlign = "center";
      for (let e = LO; e <= HI; e++) {
        const x = xOf(10 ** e);
        ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, H - pad.b); ctx.stroke();
        ctx.textAlign = e === HI ? "right" : "center";
        ctx.fillText(["1 GeV", "10 GeV", "100 GeV", "1 TeV", "10 TeV"][e], e === HI ? x + 2 : x, H - pad.b + 16);
      }
      ctx.fillStyle = css("--ink-3");
      ctx.fillText("energy scale μ (log scale)", (pad.l + W - pad.r) / 2, H - 4);
      // thresholds
      ctx.setLineDash([3, 3]); ctx.strokeStyle = css("--ink-3");
      const marks = st.mode === "thr" ? [[MC, "m_c"], [MB, "m_b"], [MT, "m_t"]] : [];
      marks.push([MZ, "M_Z"], [1.777, "m_τ"]);
      ctx.textAlign = "left";
      for (const [m, lab] of marks) {
        const x = xOf(m);
        ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, H - pad.b); ctx.stroke();
        ctx.fillText(lab.replace("_", ""), x + 3, pad.t + 10);
      }
      ctx.setLineDash([]);
      // curve
      ctx.strokeStyle = css("--accent"); ctx.lineWidth = 2.2;
      ctx.beginPath();
      let pen = false;
      samples.forEach((mu, i) => {
        const v = data[i];
        if (v === undefined) { pen = false; return; }
        const y = Math.max(pad.t - 2, yOf(inv ? 1 / v : v));
        if (pen) ctx.lineTo(xOf(mu), y); else ctx.moveTo(xOf(mu), y);
        pen = y > pad.t - 2;
      });
      ctx.stroke();
      // world average at M_Z
      const wa = 0.118, we = 0.0009, xz = xOf(MZ);
      ctx.strokeStyle = css("--ink"); ctx.fillStyle = css("--paper"); ctx.lineWidth = 1.5;
      const ya = (v) => yOf(inv ? 1 / v : v);
      ctx.beginPath(); ctx.moveTo(xz, ya(wa - we)); ctx.lineTo(xz, ya(wa + we)); ctx.stroke();
      ctx.beginPath(); ctx.arc(xz, ya(wa), 4, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      // cursor
      const xc = xOf(st.cursor), vc = valAt(st.cursor);
      ctx.strokeStyle = css("--def"); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(xc, pad.t); ctx.lineTo(xc, H - pad.b); ctx.stroke();
      if (vc !== undefined) {
        ctx.fillStyle = css("--def");
        ctx.beginPath(); ctx.arc(xc, Math.max(pad.t, yOf(inv ? 1 / vc : vc)), 4.5, 0, 2 * Math.PI); ctx.fill();
      }
      ctx.fillStyle = css("--ink-2"); ctx.textAlign = "left"; ctx.font = "15px " + css("--serif");
      const lab = inv ? "1/α" : "α", lx = pad.l + 8, ly = pad.t + 28;
      ctx.fillText(lab, lx, ly);
      const lw = ctx.measureText(lab).width;
      ctx.font = "italic 11px " + css("--serif");
      ctx.fillText("s", lx + lw + 1, ly + 4);
      readout();
    }

    function readout() {
      const n = nfOf()(st.cursor), v = valAt(st.cursor), B0 = b0(n);
      const b0s = Number.isInteger(B0) ? String(B0) : `${B0 < 0 ? "-" : ""}\\tfrac{${Math.abs(33 - 2 * n)}}{3}`;
      const mu = st.cursor < 10 ? st.cursor.toFixed(2) : st.cursor < 1000 ? st.cursor.toFixed(0) : (st.cursor / 1000).toFixed(1);
      const unit = st.cursor < 1000 ? "GeV" : "TeV";
      let s = `\\mu = ${mu}\\,\\text{${unit}}:\\ n_f = ${n},\\ \\beta_0 = ${b0s}`;
      if (v !== undefined) {
        s += `,\\ \\alpha_s = ${v.toFixed(3)},\\ 1/\\alpha_s = ${(1 / v).toFixed(2)}`;
        if (B0 !== 0) {
          const lam = st.cursor * Math.exp((-2 * Math.PI) / (B0 * v));
          if (B0 > 0) s += lam >= 1e-3 ? `,\\ \\Lambda_{\\text{1-loop}} = ${(lam * 1000).toFixed(0)}\\,\\text{MeV}` : `,\\ \\Lambda_{\\text{1-loop}} \\approx 10^{${Math.round(Math.log10(lam))}}\\,\\text{GeV}`;
        }
      } else s += `,\\ \\text{coupling has blown up between here and } M_Z \\text{ (Landau pole)}`;
      window.tex(s, q("out"));
      const note = document.createElement("div");
      note.className = "u10-run-note";
      note.textContent = B0 > 0 ? "β₀ > 0: the coupling falls as μ rises (asymptotic freedom)." : B0 < 0 ? "β₀ < 0: the coupling grows with μ, as in QED. Asymptotic freedom is lost." : "β₀ = 0: no running at one loop.";
      q("out").appendChild(note);
    }

    const sync = () => {
      q("a0v").textContent = Number(q("a0").value).toFixed(3);
      q("nfv").textContent = st.mode === "fix" ? "= " + q("nf").value : "";
      q("nf").disabled = st.mode !== "fix";
      for (const role of ["loop", "view", "mode"]) {
        root.querySelectorAll(`[data-role="${role}"]`).forEach((b) => b.classList.toggle("on", b.dataset.v === String({ loop: st.loops, view: st.view, mode: st.mode }[role])));
      }
      compute(); draw();
    };
    root.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-role]");
      if (!b) return;
      if (b.dataset.role === "loop") st.loops = Number(b.dataset.v);
      if (b.dataset.role === "view") st.view = b.dataset.v;
      if (b.dataset.role === "mode") st.mode = b.dataset.v;
      sync();
    });
    q("a0").addEventListener("input", sync);
    q("nf").addEventListener("input", sync);
    const point = (ev) => {
      const r = cv.getBoundingClientRect();
      const x = Math.max(pad.l, Math.min(W - pad.r, ev.clientX - r.left));
      st.cursor = muOf(x);
      draw();
    };
    let drag = false;
    cv.addEventListener("pointerdown", (ev) => { drag = true; cv.setPointerCapture(ev.pointerId); point(ev); });
    cv.addEventListener("pointermove", (ev) => { if (drag || ev.pointerType === "mouse") point(ev); });
    const end = () => { drag = false; };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);
    window.addEventListener("themechange", draw);
    let lastW = 0;
    const onResize = () => {
      const w = cv.clientWidth;
      if (w && w !== lastW) { lastW = w; requestAnimationFrame(draw); }
    };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(root);
    else window.addEventListener("resize", onResize);
    sync();
  };
})();


;

// Tool 11.1: from the oscillator's SU(3) shells to the nuclear magic numbers.
// Modified-oscillator (Nilsson) single-particle energies, in units of ħω:
//   E = N + 3/2 − 2κ ℓ·s − κμ (ℓ(ℓ+1) − N(N+3)/2),  ℓ·s = ℓ/2 (j = ℓ+½) or −(ℓ+1)/2 (j = ℓ−½).
// data-tool="u11-shells"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const LETTERS = "spdfghijklmno";
  const MAGIC = [2, 8, 20, 28, 50, 82, 126];
  const NMAX = 14, EMIN = 1.0, EMAX = 7.9, GAP = 0.3;

  function levels(kappa, mu) {
    const out = [];
    for (let N = 0; N <= NMAX; N++) {
      for (let l = N; l >= 0; l -= 2) {
        for (const up of [true, false]) {
          if (!up && l === 0) continue;
          const ls = up ? l / 2 : -(l + 1) / 2;
          const j2 = up ? 2 * l + 1 : 2 * l - 1;
          const E = N + 1.5 - 2 * kappa * ls - kappa * mu * (l * (l + 1) - N * (N + 3) / 2);
          out.push({ N, l, j2, ls, E, n: (N - l) / 2 + 1, deg: j2 + 1, key: N + "," + l + "," + j2 });
        }
      }
    }
    out.sort((a, b) => a.E - b.E || a.N - b.N || b.l - a.l);
    let c = 0;
    for (const L of out) { L.below = c; c += L.deg; L.cum = c; }
    return out;
  }

  // Spread labels so they are at least `sep` apart, staying inside [lo, hi].
  function spread(items, sep, lo, hi) {
    items.sort((a, b) => a.y - b.y);
    items.forEach((it, i) => { it.p = Math.max(it.y, lo, i ? items[i - 1].p + sep : lo); });
    for (let i = items.length - 1; i >= 0; i--) {
      const cap = i === items.length - 1 ? hi : items[i + 1].p - sep;
      if (items[i].p > cap) items[i].p = cap;
    }
    return items;
  }

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u11-shells"] = function (root) {
    root.innerHTML = `
      <div class="tool-row">
        <label>spin–orbit \\(\\kappa\\) <input type="range" min="0" max="0.1" step="0.005" value="0.06" data-role="k"></label>
        <span class="u11-val" data-role="kv"></span>
        <label>\\(\\ell^2\\) term \\(\\mu\\) <input type="range" min="0" max="0.5" step="0.01" value="0.35" data-role="m"></label>
        <span class="u11-val" data-role="mv"></span>
      </div>
      <div class="tool-row">
        <button class="btn" data-preset="0,0">pure oscillator</button>
        <button class="btn" data-preset="0.06,0">spin–orbit only</button>
        <button class="btn" data-preset="0.06,0.35">realistic</button>
      </div>
      <svg class="u11-stage" data-role="svg" role="img" aria-label="Oscillator shells and their split levels"></svg>
      <div class="tool-out u11-out" data-role="out"></div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const svg = q("svg"), out = q("out");
    const kIn = q("k"), mIn = q("m");
    let selected = null, lastW = 0;

    const mk = (parent, tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v); else e.setAttribute(k, v);
      }
      if (text != null) e.textContent = text;
      parent.appendChild(e);
      return e;
    };
    const colour = (N) => `var(--c${(N % 6) + 1})`;
    const name = (L) => `${L.n}${LETTERS[L.l]}`;
    const jtxt = (L) => `${L.j2}/2`;
    // A label such as 1g₉/₂, built from tspans.
    const label = (parent, x, y, list, size) => {
      const t = mk(parent, "text", { x, y, "font-size": size, fill: "var(--ink-2)" });
      list.forEach((L, i) => {
        mk(t, "tspan", { dx: i ? 5 : 0, dy: i ? -3 : 0, fill: colour(L.N) }, name(L));
        mk(t, "tspan", { dy: 3, "font-size": size - 3 }, jtxt(L));
      });
      return t;
    };

    function draw() {
      const kappa = Number(kIn.value), mu = Number(mIn.value);
      q("kv").textContent = kappa.toFixed(3);
      q("mv").textContent = mu.toFixed(2);
      root.querySelectorAll("[data-preset]").forEach((b) => {
        const [pk, pm] = b.dataset.preset.split(",").map(Number);
        b.classList.toggle("on", Math.abs(pk - kappa) < 1e-9 && Math.abs(pm - mu) < 1e-9);
      });

      const W = Math.max(380, Math.min(940, svg.clientWidth || root.clientWidth - 32));
      const H = 560, top = 40, bot = H - 16;
      lastW = W;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = "";
      const y = (E) => top + ((EMAX - E) / (EMAX - EMIN)) * (bot - top);
      const sx0 = 74, sx1 = sx0 + Math.max(50, 0.13 * W);
      const lx0 = Math.max(sx1 + 50, 0.37 * W), lx1 = lx0 + Math.max(46, 0.11 * W);
      const cx = W - 30, labX = lx1 + 26;
      const fs = W < 560 ? 10.5 : 11.5;

      mk(svg, "text", { x: (sx0 + sx1) / 2, y: 16, "text-anchor": "middle", "font-size": 11, fill: "var(--ink-2)", "font-weight": 600 }, "oscillator, SU(3)");
      mk(svg, "text", { x: (sx0 + sx1) / 2, y: 29, "text-anchor": "middle", "font-size": 10, fill: "var(--ink-3)" }, "N   nucleons");
      mk(svg, "text", { x: (lx0 + lx1) / 2, y: 16, "text-anchor": "middle", "font-size": 11, fill: "var(--ink-2)", "font-weight": 600 }, "levels n ℓ j");
      mk(svg, "text", { x: cx, y: 16, "text-anchor": "middle", "font-size": 11, fill: "var(--ink-2)", "font-weight": 600 }, "gaps at");
      mk(svg, "line", { x1: 8, x2: W - 8, y1: top - 6, y2: top - 6, stroke: "var(--rule)" });

      // Oscillator shells.
      for (let N = 0; N <= 6; N++) {
        const yy = y(N + 1.5);
        mk(svg, "line", { x1: sx0, x2: sx1, y1: yy, y2: yy, stroke: colour(N), "stroke-width": 2.5 });
        mk(svg, "text", { x: 6, y: yy + 4, "font-size": fs, fill: "var(--ink)" }, `N=${N}`);
        mk(svg, "text", { x: sx0 - 6, y: yy + 4, "font-size": fs - 1, fill: "var(--ink-3)", "text-anchor": "end" }, String((N + 1) * (N + 2)));
        const hit = mk(svg, "rect", { x: 0, y: yy - 7, width: sx1 + 4, height: 14, class: "u11-hit" });
        hit.style.fill = "transparent";
        hit.addEventListener("click", () => { selected = "shell:" + N; draw(); });
        if (N < 6) {
          const closed = ((N + 1) * (N + 2) * (N + 3)) / 3;
          mk(svg, "text", { x: (sx0 + sx1) / 2, y: (yy + y(N + 2.5)) / 2 + 4, "text-anchor": "middle", "font-size": fs - 1,
            fill: MAGIC.includes(closed) ? "var(--accent)" : "var(--ink-3)" }, String(closed));
        }
      }

      const all = levels(kappa, mu);
      const vis = all.filter((L) => L.E <= EMAX);

      // Connectors from each shell to its levels, clipped at the top edge.
      for (const L of vis) {
        let x1 = sx1, y1 = y(L.N + 1.5);
        const x2 = lx0, y2 = y(L.E);
        if (y1 < top) { const t = (top - y1) / (y2 - y1); x1 += t * (x2 - x1); y1 = top; }
        mk(svg, "line", { x1, y1, x2, y2, stroke: colour(L.N), "stroke-width": 1, "stroke-opacity": 0.45 });
      }

      // Gaps and the numbers of nucleons below them.
      const gaps = [];
      for (let i = 0; i + 1 < all.length; i++) {
        const a = all[i], b = all[i + 1];
        if (b.E > EMAX) break;
        if (b.E - a.E >= GAP - 1e-9) gaps.push({ y: (y(a.E) + y(b.E)) / 2, n: a.cum, dE: b.E - a.E });
      }
      for (const g of gaps) mk(svg, "line", { x1: lx0 - 4, x2: lx1 + 4, y1: g.y, y2: g.y, stroke: "var(--rule)", "stroke-dasharray": "3 3" });
      spread(gaps, 13, top + 6, bot);
      for (const g of gaps) {
        const magic = MAGIC.includes(g.n);
        mk(svg, "line", { x1: cx - 26, x2: cx - 18, y1: g.p - 4, y2: g.p - 4, stroke: "var(--rule)" });
        mk(svg, "text", { x: cx, y: g.p, "text-anchor": "middle", "font-size": fs, "font-weight": magic ? 700 : 400,
          fill: magic ? "var(--accent)" : "var(--ink-3)" }, String(g.n));
      }

      // Levels, grouped when they (nearly) coincide, then labelled.
      const groups = [];
      for (const L of vis) {
        const g = groups[groups.length - 1];
        if (g && Math.abs(y(L.E) - g.y) < 6) g.list.push(L); else groups.push({ y: y(L.E), list: [L] });
      }
      const maxChars = Math.max(1, Math.floor((cx - 34 - labX) / (fs * 3.1)));
      spread(groups, fs + 2, top + 4, bot);
      for (const g of groups) {
        for (const L of g.list) {
          const yy = y(L.E), sel = selected === L.key;
          if (sel) mk(svg, "line", { x1: lx0 - 3, x2: lx1 + 3, y1: yy, y2: yy, stroke: "var(--accent)", "stroke-width": 6, "stroke-opacity": 0.35 });
          mk(svg, "line", { x1: lx0, x2: lx1, y1: yy, y2: yy, stroke: colour(L.N), "stroke-width": 2 });
        }
        mk(svg, "polyline", { points: `${lx1 + 2},${g.y} ${lx1 + 10},${g.y} ${labX - 4},${g.p - 4}`, fill: "none", stroke: "var(--rule)" });
        const shown = g.list.slice(0, maxChars);
        const t = label(svg, labX, g.p, shown, fs);
        if (g.list.length > shown.length) mk(t, "tspan", { dx: 4, dy: -3, fill: "var(--ink-3)" }, "…");
      }
      // Hit targets on top of everything else in the level column.
      for (const L of vis) {
        const hit = mk(svg, "rect", { x: lx0 - 6, y: y(L.E) - 5, width: lx1 - lx0 + 12, height: 10, class: "u11-hit" });
        hit.style.fill = "transparent";
        hit.addEventListener("click", () => { selected = L.key; draw(); });
      }

      // Text output.
      const closes = gaps.map((g) => g.n).sort((a, b) => a - b);
      const fmt = (n) => `<span class="${MAGIC.includes(n) ? "u11-magic" : "u11-other"}">${n}</span>`;
      let html = `Gaps of at least \\(0.3\\,\\hbar\\omega\\) after ${closes.map(fmt).join(", ")} nucleons. Observed magic numbers: ${MAGIC.map((n) => `<span class="u11-magic">${n}</span>`).join(", ")}.`;
      if (kappa === 0 && mu === 0) html += ` With \\(\\kappa=\\mu=0\\) the \\(\\SU(3)\\) symmetry is exact: every level of a shell coincides.`;
      let info = "Click a level or a shell for details.";
      if (selected && selected.startsWith("shell:")) {
        const N = Number(selected.slice(6));
        const ls = [];
        for (let l = N; l >= 0; l -= 2) ls.push(l);
        info = `<b>Shell \\(N=${N}\\)</b>: the \\(\\SU(3)\\) irrep \\((${N},0)\\), \\(${((N + 1) * (N + 2)) / 2}\\) orbital states, \\(\\ell=${ls.join(",")}\\); with spin it holds \\(${(N + 1) * (N + 2)}\\) protons or neutrons, at \\(E=${(N + 1.5).toFixed(1)}\\,\\hbar\\omega\\).`;
      } else if (selected) {
        const L = all.find((x) => x.key === selected);
        if (L) {
          const so = -2 * kappa * L.ls, l2 = -kappa * mu * (L.l * (L.l + 1) - (L.N * (L.N + 3)) / 2);
          info = `<b>${name(L)}<sub>${jtxt(L)}</sub></b>: from shell \\(N=${L.N}\\), \\(\\ell=${L.l}\\), \\(j=${L.j2}/2\\), holds \\(${L.deg}\\) nucleons. \\(E=${L.E.toFixed(3)}\\,\\hbar\\omega\\) = \\(${(L.N + 1.5).toFixed(1)}\\) (oscillator) \\(${so < 0 ? "-" : "+"}\\,${Math.abs(so).toFixed(3)}\\) (spin–orbit) \\(${l2 < 0 ? "-" : "+"}\\,${Math.abs(l2).toFixed(3)}\\) (\\(\\ell^2\\)). Filled up to here: \\(${L.cum}\\).`;
        }
      }
      out.innerHTML = `<div>${html}</div><div>${info}</div>`;
      window.renderMath(out);
    }

    kIn.addEventListener("input", draw);
    mIn.addEventListener("input", draw);
    root.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
      const [pk, pm] = b.dataset.preset.split(",");
      kIn.value = pk; mIn.value = pm; draw();
    }));
    window.addEventListener("themechange", draw);
    if (window.ResizeObserver) {
      new ResizeObserver(() => { const w = svg.clientWidth; if (w && Math.abs(w - lastW) > 4) draw(); }).observe(svg);
    } else window.addEventListener("resize", draw);
    draw();
  };
})();


;

// Tool 11.2: Kepler orbits of one energy, the Runge–Lenz vector and the hodograph.
// Units m = k = 1, semi-major axis a = 1 (so E = −1/2 and the period is 2π).
// A = p × L − r̂; the optional term −δL²/r³ (as in general relativity) makes A precess.
// data-tool="u11-kepler"
(function () {
  const FAMILY = [0, 0.3, 0.6, 0.9];
  const TAU = 2 * Math.PI;

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u11-kepler"] = function (root) {
    root.innerHTML = `
      <div class="tool-row">
        <label>eccentricity \\(e\\) <input type="range" min="0" max="0.95" step="0.01" value="0.6" data-role="e"></label>
        <span class="u11-val" data-role="ev"></span>
        <label>direction of \\(\\vec A\\) <input type="range" min="0" max="359" step="1" value="30" data-role="th"></label>
        <span class="u11-val" data-role="thv"></span>
      </div>
      <div class="tool-row">
        <label>perturbation \\(\\delta\\) <input type="range" min="0" max="0.01" step="0.0005" value="0" data-role="d"></label>
        <span class="u11-val" data-role="dv"></span>
        <button class="btn" data-role="play">pause</button>
        <button class="btn" data-role="clear">clear trail</button>
      </div>
      <canvas class="u11-stage u11-grab" data-role="cv" aria-label="Kepler orbits of one energy with the Runge–Lenz vector and the velocity circle"></canvas>
      <div class="tool-out u11-out" data-role="out">
        <div>\\(E=\\)<span class="u11-val" data-o="E"></span> \\(L=\\)<span class="u11-val" data-o="L"></span> \\(|\\vec A|=\\)<span class="u11-val" data-o="A"></span>
        · \\(A^2=\\)<span class="u11-val" data-o="A2"></span> and \\(m^2k^2+2mEL^2=\\)<span class="u11-val" data-o="R"></span></div>
        <div data-o="prec"></div>
      </div>`;
    window.renderMath(root);
    const q = (r) => root.querySelector(`[data-role="${r}"]`);
    const o = (r) => root.querySelector(`[data-o="${r}"]`);
    const cv = q("cv"), ctx = cv.getContext("2d");
    const eIn = q("e"), thIn = q("th"), dIn = q("d"), playBtn = q("play");
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let playing = !reduce, visible = true, raf = 0;
    let W = 0, H = 0, dpr = 1, col = {};
    let st, trail, view, track, frame = 0, drag = null;

    const readColours = () => {
      for (const n of ["ink", "ink-2", "ink-3", "rule", "accent", "c1", "c2", "c3", "shade", "paper"]) col[n] = window.cssVar("--" + n);
    };
    const params = () => ({ e: Number(eIn.value), th: (Number(thIn.value) * Math.PI) / 180, d: Number(dIn.value) });
    // Keep the extra force small at perihelion (3δ/r_p ≲ 0.075), where first-order perturbation theory holds to ~15%.
    const deltaEff = (p) => Math.min(p.d, 0.025 * (1 - p.e));

    function reset() {
      const p = params();
      const rp = 1 - p.e, v = Math.sqrt((1 + p.e) / rp);
      const c = Math.cos(p.th), s = Math.sin(p.th);
      st = { x: rp * c, y: rp * s, vx: -v * s, vy: v * c, t: 0 };
      trail = [[st.x, st.y]];
      // The start is a perihelion only if r is at a minimum there (with δ > 0 it can be the aphelion instead).
      const L2 = 1 - p.e * p.e, ddr = L2 / rp ** 3 - 1 / rp ** 2 - (3 * deltaEff(p) * L2) / rp ** 4;
      track = ddr > 0 ? { last: p.th, n: 0, sum: 0 } : null;
    }
    const kepler = (S) => {
      const r = Math.hypot(S.x, S.y), L = S.x * S.vy - S.y * S.vx;
      const E = 0.5 * (S.vx * S.vx + S.vy * S.vy) - 1 / r;
      const Ax = S.vy * L - S.x / r, Ay = -S.vx * L - S.y / r;
      return { r, L, E, Ax, Ay, A: Math.hypot(Ax, Ay) };
    };
    const acc = (x, y, vx, vy, delta) => {
      const r = Math.hypot(x, y), L = x * vy - y * vx;
      const f = -1 / (r * r) - (3 * delta * L * L) / (r * r * r * r);
      return [(f * x) / r, (f * y) / r];
    };
    function advance(T) {
      const delta = deltaEff(params());
      let done = 0;
      while (done < T) {
        const r = Math.hypot(st.x, st.y), rv0 = st.x * st.vx + st.y * st.vy;
        const dt = Math.min(T - done, 0.002 * Math.pow(r, 1.5) + 1e-5);
        const [ax, ay] = acc(st.x, st.y, st.vx, st.vy, delta);
        const hx = st.vx + 0.5 * dt * ax, hy = st.vy + 0.5 * dt * ay;
        st.x += dt * hx; st.y += dt * hy;
        const [bx, by] = acc(st.x, st.y, hx, hy, delta);
        st.vx = hx + 0.5 * dt * bx; st.vy = hy + 0.5 * dt * by;
        done += dt;
        if (rv0 < 0 && st.x * st.vx + st.y * st.vy >= 0) perihelion(Math.atan2(st.y, st.x));
        const last = trail[trail.length - 1];
        if (Math.hypot(st.x - last[0], st.y - last[1]) > 0.012) { trail.push([st.x, st.y]); if (trail.length > 5000) trail.shift(); }
      }
      st.t += T;
      if (Math.hypot(st.x, st.y) < 0.01 || !isFinite(st.x)) reset();
    }

    function layout() {
      const w = cv.clientWidth || root.clientWidth - 32;
      if (!(w > 0)) return; // hidden
      W = w;
      const side = W >= 620;
      H = side ? Math.round(Math.min(460, Math.max(320, W * 0.5))) : Math.round(W * 1.0);
      cv.style.height = H + "px";
      dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (side) {
        const m = H;
        const box = Math.min(W - m - 24, H - 40);
        view = { cx: m / 2, cy: H / 2, s: (m / 2 - 14) / 1.97, hx: m + (W - m - box) / 2, hy: (H - box) / 2 + 8, hs: box, inset: false };
      } else {
        const box = Math.round(W * 0.36);
        view = { cx: W / 2, cy: H / 2 + W * 0.08, s: (W / 2 - 10) / 1.97, hx: W - box - 6, hy: 6, hs: box, inset: true };
      }
    }

    const P = (x, y) => [view.cx + view.s * x, view.cy - view.s * y];
    function ellipse(a, e, th, stroke, width, dash) {
      const b = a * Math.sqrt(Math.max(0, 1 - e * e));
      const [cx, cy] = P(-a * e * Math.cos(th), -a * e * Math.sin(th));
      ctx.beginPath();
      ctx.ellipse(cx, cy, a * view.s, b * view.s, -th, 0, TAU);
      ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.setLineDash(dash || []);
      ctx.stroke(); ctx.setLineDash([]);
    }
    function arrow(x0, y0, x1, y1, colr, w) {
      const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(10, len * 0.5);
      ctx.strokeStyle = colr; ctx.fillStyle = colr; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - hd * 0.7 * Math.cos(ang), y1 - hd * 0.7 * Math.sin(ang)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.lineTo(x1 - hd * Math.cos(ang - 0.4), y1 - hd * Math.sin(ang - 0.4));
      ctx.lineTo(x1 - hd * Math.cos(ang + 0.4), y1 - hd * Math.sin(ang + 0.4));
      ctx.closePath(); ctx.fill();
    }
    const text = (s, x, y, c, size, align) => {
      ctx.fillStyle = c; ctx.font = `${size || 12}px ${window.cssVar("--sans") || "sans-serif"}`;
      ctx.textAlign = align || "left"; ctx.fillText(s, x, y);
    };

    function draw() {
      if (!W) return;
      const p = params(), K = kepler(st);
      const thA = Math.atan2(K.Ay, K.Ax);
      ctx.clearRect(0, 0, W, H);

      // Orbits of the same energy (same a), sharing the focus and the direction of A.
      for (const e of FAMILY) ellipse(1, e, p.th, col.rule, 1);
      // The osculating ellipse of the present state.
      const a = -1 / (2 * K.E);
      if (a > 0 && isFinite(a)) ellipse(a, Math.min(K.A, 0.999), thA, col["ink-3"], 1.2, [5, 4]);
      // Trail.
      ctx.strokeStyle = col.accent; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.75;
      ctx.beginPath();
      trail.forEach(([x, y], i) => { const [X, Y] = P(x, y); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
      const [PX, PY] = P(st.x, st.y);
      ctx.lineTo(PX, PY); ctx.stroke(); ctx.globalAlpha = 1;
      // Sun, Runge–Lenz vector, planet.
      const [FX, FY] = P(0, 0);
      ctx.fillStyle = col.c3; ctx.beginPath(); ctx.arc(FX, FY, 6, 0, TAU); ctx.fill();
      const [TX, TY] = P(K.Ax * a, K.Ay * a);
      if (K.A > 0.01) arrow(FX, FY, TX, TY, col.c1, 2.4);
      ctx.strokeStyle = col.c1; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(TX, TY, 7, 0, TAU); ctx.stroke();
      text("A", TX + 9 * Math.cos(thA) + 4, TY - 9 * Math.sin(thA) + 4, col.c1, 13);
      ctx.fillStyle = col.ink; ctx.beginPath(); ctx.arc(PX, PY, 5, 0, TAU); ctx.fill();
      text("same energy: e = 0, 0.3, 0.6, 0.9", 8, H - 10, col["ink-3"], 11);

      // Hodograph: the velocity traces a circle of radius 1/L, centred e/L from the origin, perpendicular to A.
      const { hx, hy, hs } = view, hc = [hx + hs / 2, hy + hs / 2];
      if (view.inset) {
        ctx.fillStyle = col.paper; ctx.globalAlpha = 0.9; ctx.fillRect(hx, hy, hs, hs); ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = col.rule; ctx.lineWidth = 1; ctx.strokeRect(hx, hy, hs, hs);
      const vmax = (1 + K.A) / Math.abs(K.L);
      const vs = (hs / 2 - 10) / Math.max(vmax, 1e-6);
      const V = (vx, vy) => [hc[0] + vs * vx, hc[1] - vs * vy];
      ctx.strokeStyle = col.rule; ctx.beginPath();
      ctx.moveTo(hx + 4, hc[1]); ctx.lineTo(hx + hs - 4, hc[1]); ctx.moveTo(hc[0], hy + 4); ctx.lineTo(hc[0], hy + hs - 4); ctx.stroke();
      const sg = Math.sign(K.L) || 1;
      const [CX, CY] = V((-sg * K.Ay) / Math.abs(K.L), (sg * K.Ax) / Math.abs(K.L));
      ctx.strokeStyle = col["ink-3"]; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(CX, CY, vs / Math.abs(K.L), 0, TAU); ctx.stroke();
      ctx.fillStyle = col.c2; ctx.beginPath(); ctx.arc(CX, CY, 3, 0, TAU); ctx.fill();
      const [VX, VY] = V(st.vx, st.vy);
      arrow(hc[0], hc[1], VX, VY, col.accent, 2);
      text("velocity space", hx + 6, hy + 15, col["ink-2"], 11);
      text("v", VX + 6, VY - 4, col.accent, 12);
    }

    function report() {
      const p = params(), K = kepler(st);
      o("E").textContent = K.E.toFixed(3);
      o("L").textContent = K.L.toFixed(3);
      o("A").textContent = K.A.toFixed(3);
      o("A2").textContent = (K.A * K.A).toFixed(4);
      o("R").textContent = (1 + 2 * K.E * K.L * K.L).toFixed(4);
      const de = deltaEff(p);
      let msg;
      if (de === 0) msg = "With \\(\\delta=0\\) the force is exactly \\(1/r^2\\): \\(\\vec A\\) stays fixed and the orbit closes.";
      else {
        const pred = (6 * Math.PI * de / (1 - p.e * p.e)) * 180 / Math.PI;
        msg = `\\(\\vec A\\) turns forward; first-order prediction \\(6\\pi\\delta/a(1-e^2)=${pred.toFixed(1)}^\\circ\\) per orbit`;
        if (de < p.d) msg += ` (\\(\\delta\\) limited to \\(${de.toFixed(4)}\\) to keep the perturbation small at perihelion)`;
        if (track && track.n >= 1 && p.e >= 0.05) msg += `; measured from successive perihelia: \\(${(track.sum * 180 / Math.PI / track.n).toFixed(1)}^\\circ\\) per orbit over \\(${track.n}\\) orbit${track.n > 1 ? "s" : ""}.`;
        else msg += ".";
      }
      const el = o("prec");
      if (el.dataset.msg !== msg) { el.dataset.msg = msg; el.innerHTML = msg; window.renderMath(el); }
    }
    // Apsidal precession, measured from the angles of successive perihelia (the osculating A also wobbles within an orbit).
    function perihelion(ang) {
      if (!track) { track = { last: ang, n: 0, sum: 0 }; return; }
      let d = ang - track.last;
      while (d > Math.PI) d -= TAU;
      while (d < -Math.PI) d += TAU;
      track.sum += d; track.n += 1; track.last = ang;
    }

    function tick() {
      raf = 0;
      if (!playing || !visible) return;
      advance(TAU / 360);
      draw();
      if (++frame % 12 === 0) report();
      raf = requestAnimationFrame(tick);
    }
    const run = () => { if (!raf && playing && visible) raf = requestAnimationFrame(tick); };
    const labels = () => {
      const p = params();
      q("ev").textContent = p.e.toFixed(2);
      q("thv").textContent = thIn.value + "°";
      q("dv").textContent = p.d.toFixed(4);
    };
    const restart = () => { labels(); reset(); draw(); report(); };

    eIn.addEventListener("input", restart);
    thIn.addEventListener("input", restart);
    dIn.addEventListener("input", () => { labels(); trail = [[st.x, st.y]]; st.t = 0; track = null; report(); draw(); });
    q("clear").addEventListener("click", () => { trail = [[st.x, st.y]]; st.t = 0; track = null; draw(); report(); });
    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing ? "pause" : "play";
      playBtn.classList.toggle("on", !playing);
      run();
    });
    playBtn.textContent = playing ? "pause" : "play";

    // Drag: near the tip of A sets both e and its direction; elsewhere it turns the orbit.
    const local = (ev) => { const r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    cv.addEventListener("pointerdown", (ev) => {
      const [x, y] = local(ev), p = params();
      if (x > view.hx && x < view.hx + view.hs && y > view.hy && y < view.hy + view.hs) return;
      const ux = (x - view.cx) / view.s, uy = (view.cy - y) / view.s;
      const tip = [p.e * Math.cos(p.th), p.e * Math.sin(p.th)];
      const nearTip = Math.hypot(ux - tip[0], uy - tip[1]) * view.s < 16;
      drag = { tip: nearTip, start: Math.atan2(uy, ux), th0: Number(thIn.value) };
      cv.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    });
    cv.addEventListener("pointermove", (ev) => {
      if (!drag) return;
      const [x, y] = local(ev);
      const ux = (x - view.cx) / view.s, uy = (view.cy - y) / view.s;
      const ang = Math.atan2(uy, ux);
      let th = drag.tip ? (ang * 180) / Math.PI : drag.th0 + ((ang - drag.start) * 180) / Math.PI;
      th = ((Math.round(th) % 360) + 360) % 360;
      thIn.value = th;
      if (drag.tip) eIn.value = Math.min(0.95, Math.hypot(ux, uy)).toFixed(2);
      restart();
    });
    const end = () => { drag = null; };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);

    window.addEventListener("themechange", () => { readColours(); draw(); });
    if (window.ResizeObserver) new ResizeObserver(() => { if (Math.abs((cv.clientWidth || 0) - W) > 2) { layout(); draw(); } }).observe(cv);
    else window.addEventListener("resize", () => { layout(); draw(); });
    if (window.IntersectionObserver) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; run(); }).observe(cv);
    }

    readColours();
    labels();
    reset();
    layout();
    draw();
    report();
    run();
  };
})();


;

// Phase-plane maps: apply linear symplectic maps (and two foils) to a cloud of initial conditions,
// tracking the area of its boundary and the trace/eigenvalues of the map. data-tool="u12-phase"
(function () {
  const TAU = 2 * Math.PI;
  const deg = Math.PI / 180;
  const lin = (M) => (q, p) => [M[0][0] * q + M[0][1] * p, M[1][0] * q + M[1][1] * p];
  const wrap = (x) => x - TAU * Math.floor((x + Math.PI) / TAU);

  // Each map: parameter range, matrix (or Jacobian at the origin), and the point map.
  const MAPS = {
    rot: { name: "Rotation", lab: "angle θ (°)", min: 0, max: 90, step: 1, val: 15,
      M: (a) => [[Math.cos(a * deg), Math.sin(a * deg)], [-Math.sin(a * deg), Math.cos(a * deg)]],
      note: "H = ½(q² + p²): the oscillator, run for time θ." },
    sq: { name: "Squeeze", lab: "t", min: 0, max: 0.5, step: 0.01, val: 0.15,
      M: (t) => [[Math.exp(t), 0], [0, Math.exp(-t)]], note: "H = qp: stretch q, compress p." },
    drift: { name: "Drift", lab: "length d", min: 0, max: 1, step: 0.01, val: 0.3,
      M: (d) => [[1, d], [0, 1]], note: "H = ½p²: free flight, q → q + dp." },
    kick: { name: "Thin lens", lab: "power 1/f", min: 0, max: 1, step: 0.01, val: 0.3,
      M: (k) => [[1, 0], [-k, 1]], note: "H = ½q²/f applied briefly: p → p − q/f." },
    fodo: { name: "FODO cell", lab: "L / f", min: 0, max: 2.5, step: 0.01, val: 1.2,
      M: (x) => [[1 + x, 2 + x], [-x * x, 1 - x - x * x]],
      note: "Lens f, drift L, lens −f, drift L (units with L = 1). Stable iff L < 2f." },
    euler: { name: "Euler", lab: "step h", min: 0, max: 0.5, step: 0.01, val: 0.2,
      M: (h) => [[1, h], [-h, 1]], note: "Explicit Euler for the oscillator: not symplectic." },
    seuler: { name: "Symplectic Euler", lab: "step h", min: 0, max: 2.2, step: 0.01, val: 0.3,
      M: (h) => [[1 - h * h, h], [-h, 1]], note: "Kick, then drift: symplectic. Stable iff h < 2." },
    std: { name: "Standard map", lab: "K", min: 0, max: 2.5, step: 0.01, val: 0.9, nonlinear: true,
      M: (K) => [[1 - K, 1], [-K, 1]],
      f: (K) => (q, p) => { const p2 = p - K * Math.sin(q); return [q + p2, p2]; },
      note: "p′ = p − K sin q, q′ = q + p′, shown mod 2π. Nonlinear, but every Jacobian has det 1." },
  };
  const ORDER = ["rot", "sq", "drift", "kick", "fodo", "euler", "seuler", "std"];

  const fmt = (x, d = 3) => {
    if (!isFinite(x)) return "\\infty";
    if (Math.abs(x) >= 1e4) return x.toExponential(2).replace(/e\+?(-?)(\d+)/, "\\times10^{$1$2}");
    const s = x.toFixed(d);
    return /^-0\.0+$/.test(s) ? s.slice(1) : s;
  };
  const mtex = (M) => `\\begin{pmatrix}${fmt(M[0][0])}&${fmt(M[0][1])}\\\\${fmt(M[1][0])}&${fmt(M[1][1])}\\end{pmatrix}`;

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u12-phase"] = function (root) {
    root.innerHTML = `
      <div class="split">
        <canvas class="u12-canvas" aria-label="Phase plane with a cloud of points"></canvas>
        <div class="u12-panel">
          <div class="tool-row" data-role="maps"></div>
          <div class="u12-slider"><label data-role="plab"></label><input type="range" data-role="param"><output data-role="pval"></output></div>
          <div class="tool-row">
            <button class="btn" type="button" data-role="step">Step</button>
            <button class="btn" type="button" data-role="run">Run</button>
            <button class="btn" type="button" data-role="reset">Reset cloud</button>
            <button class="btn" type="button" data-role="clear">Clear orbits</button>
          </div>
          <div class="u12-read" data-role="note"></div>
          <div class="tool-out" data-role="mat"></div>
          <div class="u12-read" data-role="eig"></div>
          <div class="u12-read" data-role="live"></div>
          <div class="u12-read muted">Tap empty space to follow a single orbit. Drag the cloud to move it.</div>
        </div>
      </div>`;
    const $ = (r) => root.querySelector(`[data-role="${r}"]`);
    const canvas = root.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const slider = $("param");

    let key = "rot";
    const params = {};
    for (const k of ORDER) params[k] = MAPS[k].val;
    let home = [1.0, 0.6];
    const R0 = 0.55;
    let cloud, cols, base, cur, hist, area0, steps, unresolved = false, running = false, raf = 0;
    let orbits = [];

    const curMap = () => {
      const m = MAPS[key], a = params[key];
      return m.nonlinear ? m.f(a) : lin(m.M(a));
    };
    const range = () => (MAPS[key].nonlinear ? Math.PI : 3);
    const shoelace = (pts) => {
      let s = 0;
      for (let i = 0, n = pts.length; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        s += a[0] * b[1] - a[1] * b[0];
      }
      return Math.abs(s) / 2;
    };

    function resetCloud() {
      cloud = []; cols = [];
      // a disc of points on rings, coloured by angular sector
      for (let r = 1; r <= 9; r++) {
        const rr = (R0 * r) / 9, n = Math.max(6, Math.round(7 * r));
        for (let j = 0; j < n; j++) {
          const th = (TAU * (j + 0.5 * (r % 2))) / n;
          cloud.push([home[0] + rr * Math.cos(th), home[1] + rr * Math.sin(th)]);
          cols.push(1 + (Math.floor(((th % TAU) / TAU) * 6) % 6));
        }
      }
      cloud.push(home.slice()); cols.push(1);
      base = [];
      for (let j = 0; j < 240; j++) {
        const th = (TAU * j) / 240;
        base.push([home[0] + R0 * Math.cos(th), home[1] + R0 * Math.sin(th)]);
      }
      cur = base.map((p) => p.slice());
      hist = [];
      area0 = shoelace(cur);
      steps = 0;
      unresolved = false;
    }

    // Keep the boundary resolved: insert midpoints (computed from the baseline, then pushed
    // through every map applied since) where neighbouring images drift apart.
    function refine() {
      const R = range(), px = 6 / 460 * 2 * R;
      for (let pass = 0; pass < 4 && cur.length < 4000; pass++) {
        const nb = [], nc = [];
        let added = 0;
        for (let i = 0, n = cur.length; i < n; i++) {
          nb.push(base[i]); nc.push(cur[i]);
          const j = (i + 1) % n;
          const d = Math.hypot(cur[j][0] - cur[i][0], cur[j][1] - cur[i][1]);
          if (d > px && cur.length + added < 4000 && isFinite(d)) {
            let m = [(base[i][0] + base[j][0]) / 2, (base[i][1] + base[j][1]) / 2];
            const b = m.slice();
            for (const f of hist) m = f(m[0], m[1]);
            nb.push(b); nc.push(m); added++;
          }
        }
        base = nb; cur = nc;
        if (!added) break;
      }
      // once the point budget is spent, long chords cut across the folds and the area is meaningless
      unresolved = false;
      if (cur.length >= 4000 && MAPS[key].nonlinear) {
        for (let i = 0, n = cur.length; i < n && !unresolved; i++) {
          const j = (i + 1) % n;
          if (Math.hypot(cur[j][0] - cur[i][0], cur[j][1] - cur[i][1]) > 3 * px) unresolved = true;
        }
      }
    }

    function rebase() { base = cur.map((p) => p.slice()); hist = []; }

    function step() {
      const f = curMap();
      cloud = cloud.map((p) => f(p[0], p[1]));
      cur = cur.map((p) => f(p[0], p[1]));
      hist.push(f);
      if (hist.length > 400) rebase();
      for (const o of orbits) {
        const last = o.pts[o.pts.length - 1];
        o.pts.push(f(last[0], last[1]));
        if (o.pts.length > 3000) o.pts.shift();
      }
      steps++;
      refine();
      const big = cloud.some((p) => Math.abs(p[0]) > 1e7 || Math.abs(p[1]) > 1e7);
      if (big && running) toggleRun();
      draw(); live();
    }

    function toggleRun() {
      running = !running;
      $("run").textContent = running ? "Pause" : "Run";
      $("run").classList.toggle("on", running);
      cancelAnimationFrame(raf);
      let last = 0;
      const loop = (t) => {
        if (!running) return;
        if (t - last > 140) { last = t; step(); }
        raf = requestAnimationFrame(loop);
      };
      if (running) raf = requestAnimationFrame(loop);
    }

    // ---------- readouts ----------
    function analyse() {
      const m = MAPS[key], a = params[key], M = m.M(a);
      const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
      const tr = M[0][0] + M[1][1];
      $("note").textContent = m.note;
      const lead = m.nonlinear ? "J(0,0) = " : "M = ";
      window.tex(`${lead}${mtex(M)}`, $("mat"));
      let cls, txt;
      const disc = tr * tr - 4 * det;
      if (Math.abs(det - 1) > 1e-9) {
        const mod = Math.sqrt(det);
        cls = "u12-stab-bad";
        txt = `not symplectic: det M = ${det.toFixed(4)}, eigenvalues of modulus ${mod.toFixed(4)}; areas grow by ${det.toFixed(4)} per step`;
      } else if (Math.abs(Math.abs(tr) - 2) < 1e-9) {
        cls = "u12-stab-bad";
        txt = `parabolic (|Tr M| = 2): double eigenvalue ${tr > 0 ? 1 : -1}, marginal`;
      } else if (disc < 0) {
        const mu = Math.acos(tr / 2) / deg;
        cls = "u12-stab-ok";
        txt = `elliptic (|Tr M| &lt; 2): eigenvalues e<sup>±iμ</sup>, μ = ${mu.toFixed(1)}°; stable`;
      } else {
        const l1 = (tr + Math.sign(tr) * Math.sqrt(disc)) / 2;
        cls = "u12-stab-bad";
        txt = `hyperbolic (|Tr M| &gt; 2): eigenvalues ${l1.toFixed(3)} and ${(1 / l1).toFixed(3)}; unstable`;
      }
      const at = m.nonlinear ? "At the fixed point (0, 0): " : "";
      const extra = m.nonlinear ? ` At (π, 0) the trace is ${(2 + a).toFixed(2)}: always hyperbolic.` : "";
      $("eig").innerHTML = `${at}det = <b>${det.toFixed(4)}</b>, Tr = <b>${tr.toFixed(4)}</b>. <span class="${cls}">${txt}</span>.${extra}`;
    }
    function live() {
      const A = shoelace(cur);
      const ratio = unresolved ? "—" : isFinite(A) ? (A / area0).toFixed(4) : "∞";
      $("live").innerHTML = `steps <b>${steps}</b> · boundary area / initial area = <b>${ratio}</b>` +
        (unresolved ? " (the boundary is now too folded to trace; Reset cloud to start again)" : "");
    }

    // ---------- drawing ----------
    let W = 400, H = 400, dpr = 1;
    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1;
      W = Math.max(200, r.width); H = W;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      draw();
    }
    const toPx = (q, p) => {
      const R = range();
      if (MAPS[key].nonlinear) { q = wrap(q); p = wrap(p); }
      return [W / 2 + (q / R) * (W / 2 - 14), H / 2 - (p / R) * (H / 2 - 14)];
    };
    const fromPx = (x, y) => {
      const R = range();
      return [((x - W / 2) / (W / 2 - 14)) * R, (-(y - H / 2) / (H / 2 - 14)) * R];
    };
    function draw() {
      const c = {
        ink: cssVar("--ink"), ink2: cssVar("--ink-2"), ink3: cssVar("--ink-3"), rule: cssVar("--rule"),
        paper: cssVar("--paper"), cs: [1, 2, 3, 4, 5, 6].map((k) => cssVar(`--c${k}`)),
      };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = c.paper; ctx.fillRect(0, 0, W, H);
      const R = range(), nl = MAPS[key].nonlinear;
      // grid
      ctx.lineWidth = 1; ctx.strokeStyle = c.rule;
      const ticks = nl ? [-Math.PI / 2, Math.PI / 2] : [-3, -2, -1, 1, 2, 3];
      for (const t of ticks) {
        const [x] = toPx(t, 0), [, y] = toPx(0, t);
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.strokeStyle = c.ink3;
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
      ctx.fillStyle = c.ink2; ctx.font = "italic 14px Georgia, serif";
      ctx.fillText("q", W - 16, H / 2 - 6); ctx.fillText("p", W / 2 + 6, 16);
      ctx.font = "11px " + cssVar("--sans");
      ctx.fillStyle = c.ink3;
      ctx.fillText(nl ? "π" : String(R), W - 22, H / 2 + 14);
      // orbits
      for (const o of orbits) {
        ctx.fillStyle = c.cs[o.c];
        for (const p of o.pts) {
          if (!isFinite(p[0]) || !isFinite(p[1])) continue;
          const [x, y] = toPx(p[0], p[1]);
          if (x < -2 || y < -2 || x > W + 2 || y > H + 2) continue;
          ctx.fillRect(x - 1, y - 1, 2, 2);
        }
      }
      // cloud
      for (let i = 0; i < cloud.length; i++) {
        const p = cloud[i];
        if (!isFinite(p[0]) || !isFinite(p[1])) continue;
        const [x, y] = toPx(p[0], p[1]);
        if (x < -3 || y < -3 || x > W + 3 || y > H + 3) continue;
        ctx.fillStyle = c.cs[cols[i] - 1];
        ctx.fillRect(x - 1.6, y - 1.6, 3.2, 3.2);
      }
      // boundary
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.3; ctx.beginPath();
      let prev = null;
      for (let i = 0; i <= cur.length; i++) {
        const p = cur[i % cur.length];
        if (!isFinite(p[0]) || !isFinite(p[1])) { prev = null; continue; }
        const xy = toPx(p[0], p[1]);
        const jump = prev && (Math.abs(xy[0] - prev[0]) > W / 2 || Math.abs(xy[1] - prev[1]) > H / 2);
        if (!prev || jump) ctx.moveTo(xy[0], xy[1]); else ctx.lineTo(xy[0], xy[1]);
        prev = xy;
      }
      ctx.stroke();
    }

    // ---------- controls ----------
    const mapsRow = $("maps");
    for (const k of ORDER) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn"; b.textContent = MAPS[k].name; b.dataset.k = k;
      b.onclick = () => selectMap(k);
      mapsRow.appendChild(b);
    }
    function syncSlider() {
      const m = MAPS[key];
      slider.min = m.min; slider.max = m.max; slider.step = m.step; slider.value = params[key];
      $("plab").textContent = m.lab;
      $("pval").textContent = (+params[key]).toFixed(m.step < 1 ? 2 : 0);
    }
    function selectMap(k) {
      const wasNl = MAPS[key].nonlinear;
      key = k;
      mapsRow.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
      syncSlider();
      if (!!MAPS[k].nonlinear !== !!wasNl) { orbits = []; resetCloud(); } else rebase();
      analyse(); live(); draw();
    }
    slider.addEventListener("input", () => {
      params[key] = +slider.value;
      $("pval").textContent = (+slider.value).toFixed(MAPS[key].step < 1 ? 2 : 0);
      rebase(); analyse();
    });
    $("step").onclick = () => step();
    $("run").onclick = () => toggleRun();
    $("reset").onclick = () => { resetCloud(); live(); draw(); };
    $("clear").onclick = () => { orbits = []; draw(); };

    // pointer: drag the cloud, or tap to start an orbit
    let drag = null;
    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      let near = false;
      for (const p of cloud) {
        const [px, py] = toPx(p[0], p[1]);
        if (Math.hypot(px - x, py - y) < 12) { near = true; break; }
      }
      canvas.setPointerCapture(e.pointerId);
      drag = { x, y, x0: x, y0: y, cloud: near };
      if (near) rebase();
      e.preventDefault();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag || !drag.cloud) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const a = fromPx(drag.x, drag.y), b = fromPx(x, y);
      const dq = b[0] - a[0], dp = b[1] - a[1];
      const sh = (p) => [p[0] + dq, p[1] + dp];
      cloud = cloud.map(sh); cur = cur.map(sh); base = base.map(sh);
      home = [home[0] + dq, home[1] + dp];
      drag.x = x; drag.y = y;
      draw();
    });
    const up = (e) => {
      if (!drag) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (!drag.cloud && Math.hypot(x - drag.x0, y - drag.y0) < 6) {
        let [q, p] = fromPx(x, y);
        orbits.push({ pts: [[q, p]], c: orbits.length % 6 });
        if (orbits.length > 8) orbits.shift();
        draw();
      }
      drag = null;
    };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", () => { drag = null; });

    new ResizeObserver(resize).observe(canvas);
    window.addEventListener("themechange", draw);
    resetCloud();
    selectMap("rot");
    resize();
  };
})();


;

// Squeezed light: the uncertainty ellipse of one mode of light under squeezing, rotation,
// displacement and loss, with the noise of a homodyne measurement at angle θ. data-tool="u12-squeeze"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const deg = Math.PI / 180;
  const DB = 10 / Math.LN10; // dB per unit of ln(variance)

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u12-squeeze"] = function (root) {
    const sliders = [
      ["r", "squeeze r", 0, 2, 0.01, 0.6],
      ["phi", "squeeze axis φ (°)", 0, 180, 1, 0],
      ["eta", "efficiency η", 0.2, 1, 0.01, 1],
      ["theta", "measure at θ (°)", 0, 180, 1, 0],
    ];
    root.innerHTML = `
      <div class="split u12-sq">
        <svg viewBox="0 0 300 300" aria-label="Uncertainty ellipse in the X–P plane"></svg>
        <div class="u12-panel">
          ${sliders.map(([k, lab]) => `<div class="u12-slider"><label for="u12sq-${k}">${lab}</label><input type="range" id="u12sq-${k}" data-k="${k}"><output data-o="${k}"></output></div>`).join("")}
          <div class="tool-row">
            <button class="btn" type="button" data-p="vac">Vacuum</button>
            <button class="btn" type="button" data-p="rec">15 dB record</button>
            <button class="btn" type="button" data-p="loss">15 dB, 30% loss</button>
            <button class="btn" type="button" data-p="virgo">Virgo O3</button>
            <button class="btn" type="button" data-p="centre">Re-centre</button>
          </div>
          <div class="tool-out" data-role="V"></div>
          <div class="u12-read" data-role="read"></div>
          <svg viewBox="0 0 300 142" data-role="curve" aria-label="Noise against measurement angle"></svg>
        </div>
      </div>`;
    const svg = root.querySelector("svg");
    const curve = root.querySelector('[data-role="curve"]');
    const S = { r: 0.6, phi: 0, eta: 1, theta: 0, m: [0, 0] };
    const inputs = {};
    for (const [k, , min, max, step, val] of sliders) {
      const i = root.querySelector(`input[data-k="${k}"]`);
      Object.assign(i, { min, max, step, value: val });
      i.addEventListener("input", () => { S[k] = +i.value; update(); });
      inputs[k] = i;
    }
    const setS = (o) => {
      Object.assign(S, o);
      for (const k in inputs) inputs[k].value = S[k];
      update();
    };
    const presets = {
      vac: { r: 0, eta: 1, m: [0, 0] },
      rec: { r: 15 / (2 * DB), phi: 0, eta: 1, theta: 0 },
      loss: { r: 15 / (2 * DB), phi: 0, eta: 0.7, theta: 0 },
      virgo: { r: 10 / (2 * DB), phi: 0, eta: 0.58, theta: 0 },
      centre: { m: [0, 0] },
    };
    root.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => setS(presets[b.dataset.p])));

    // geometry of the plane
    const C = 150, RANGE = 4.2, SC = 140 / RANGE;
    const px = (X, P) => [C + SC * X, C - SC * P];
    const el = (tag, attrs, parent) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v);
        else e.setAttribute(k, v);
      }
      (parent || svg).appendChild(e);
      return e;
    };
    // static layers
    for (let t = -4; t <= 4; t++) {
      if (!t) continue;
      const [x] = px(t, 0), [, y] = px(0, t);
      el("line", { x1: x, y1: 8, x2: x, y2: 292, stroke: "var(--rule)", "stroke-width": 0.7 });
      el("line", { x1: 8, y1: y, x2: 292, y2: y, stroke: "var(--rule)", "stroke-width": 0.7 });
    }
    el("line", { x1: 6, y1: C, x2: 294, y2: C, stroke: "var(--ink-3)" });
    el("line", { x1: C, y1: 6, x2: C, y2: 294, stroke: "var(--ink-3)" });
    const tx = (x, y, s, cls, anchor) => { const t = el("text", { x, y, class: cls, "font-size": 13, "text-anchor": anchor || "start" }); t.textContent = s; return t; };
    tx(282, C - 6, "X", "svg-ink2 serif"); tx(C + 6, 18, "P", "svg-ink2 serif");
    const [one] = px(1, 0); tx(one, C + 14, "1", "svg-ink3", "middle");
    const measLine = el("line", { stroke: "var(--ink-3)", "stroke-width": 1, "stroke-dasharray": "2 3" });
    const vac = el("circle", { r: SC / Math.SQRT2, class: "u12-vac" });
    const ell = el("ellipse", { class: "u12-ell", fill: "var(--c2)", stroke: "var(--c2)" });
    const vacBar = el("line", { stroke: "var(--ink-3)", "stroke-width": 7, "stroke-linecap": "butt", opacity: 0.35 });
    const bar = el("line", { stroke: "var(--accent)", "stroke-width": 3.5, "stroke-linecap": "round" });
    const ctr = el("circle", { r: 3, fill: "var(--ink)" });
    const thLab = tx(0, 0, "θ", "svg-ink2 serif", "middle");

    // curve panel
    const cv = (tag, attrs) => el(tag, attrs, curve);
    const CX0 = 34, CX1 = 280, CY0 = 10, CY1 = 108;
    cv("rect", { x: CX0, y: CY0, width: CX1 - CX0, height: CY1 - CY0, fill: "none", stroke: "var(--rule)" });
    const zero = cv("line", { x1: CX0, x2: CX1, stroke: "var(--ink-3)", "stroke-dasharray": "3 3" });
    const path = cv("path", { fill: "none", stroke: "var(--c2)", "stroke-width": 1.8 });
    const mark = cv("circle", { r: 4, fill: "var(--accent)" });
    const ylabT = cv("text", { x: CX0 - 4, y: CY0 + 8, "font-size": 10, "text-anchor": "end", class: "svg-ink3" });
    const ylabB = cv("text", { x: CX0 - 4, y: CY1, "font-size": 10, "text-anchor": "end", class: "svg-ink3" });
    const ylab0 = cv("text", { x: CX0 - 4, "font-size": 10, "text-anchor": "end", class: "svg-ink3" });
    ylab0.textContent = "0";
    for (const [t, s] of [[0, "0°"], [90, "90°"], [180, "180°"]]) {
      const x = CX0 + ((CX1 - CX0) * t) / 180;
      const e = cv("text", { x, y: CY1 + 13, "font-size": 10, "text-anchor": "middle", class: "svg-ink3" });
      e.textContent = s;
    }
    const cap = cv("text", { x: (CX0 + CX1) / 2, y: CY1 + 30, "font-size": 10, "text-anchor": "middle", class: "svg-ink2" });
    cap.textContent = "noise of the θ quadrature relative to vacuum (dB)";

    function covariance() {
      const e2 = Math.exp(-2 * S.r), E2 = Math.exp(2 * S.r);
      const c = Math.cos(S.phi * deg), s = Math.sin(S.phi * deg);
      // V0 = ½ R diag(e^{-2r}, e^{2r}) R^T: the narrow axis points along φ
      const a = 0.5 * (e2 * c * c + E2 * s * s), d = 0.5 * (e2 * s * s + E2 * c * c), b = 0.5 * (e2 - E2) * c * s;
      const k = 0.5 * (1 - S.eta);
      return [[S.eta * a + k, S.eta * b], [S.eta * b, S.eta * d + k]];
    }
    const varAt = (V, th) => {
      const c = Math.cos(th * deg), s = Math.sin(th * deg);
      return V[0][0] * c * c + 2 * V[0][1] * c * s + V[1][1] * s * s;
    };
    const f3 = (x) => x.toFixed(3);
    const sdb = (x) => (x >= 0.005 ? "+" : x <= -0.005 ? "−" : "") + Math.abs(x).toFixed(2) + " dB";

    function update() {
      for (const [k, , , , step] of sliders) {
        const o = root.querySelector(`[data-o="${k}"]`);
        o.textContent = step < 1 ? (+S[k]).toFixed(2) : String(Math.round(S[k]));
      }
      const V = covariance();
      const tr = V[0][0] + V[1][1], det = V[0][0] * V[1][1] - V[0][1] * V[0][1];
      const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
      const l1 = tr / 2 + disc, l2 = tr / 2 - disc; // big, small
      const ang = 0.5 * Math.atan2(2 * V[0][1], V[0][0] - V[1][1]); // direction of the big axis
      const [cx, cy] = px(S.m[0], S.m[1]);
      ell.setAttribute("cx", cx); ell.setAttribute("cy", cy);
      ell.setAttribute("rx", SC * Math.sqrt(l1)); ell.setAttribute("ry", SC * Math.sqrt(l2));
      ell.setAttribute("transform", `rotate(${(-ang / deg).toFixed(2)} ${cx} ${cy})`);
      ctr.setAttribute("cx", cx); ctr.setAttribute("cy", cy);
      vac.setAttribute("cx", C); vac.setAttribute("cy", C);
      // measurement direction and the ellipse's shadow on it
      const c = Math.cos(S.theta * deg), s = Math.sin(S.theta * deg);
      const [ax, ay] = px(4.1 * c, 4.1 * s), [bx, by] = px(-4.1 * c, -4.1 * s);
      Object.entries({ x1: ax, y1: ay, x2: bx, y2: by }).forEach(([k, v]) => measLine.setAttribute(k, v));
      const sd = Math.sqrt(varAt(V, S.theta)), mean = S.m[0] * c + S.m[1] * s;
      const seg = (L, a1, a2) => {
        const [x1, y1] = px(a1 * c, a1 * s), [x2, y2] = px(a2 * c, a2 * s);
        Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => L.setAttribute(k, v));
      };
      seg(bar, mean - sd, mean + sd);
      seg(vacBar, mean - Math.SQRT1_2, mean + Math.SQRT1_2);
      const [lx, ly] = px(3.7 * c, 3.7 * s);
      thLab.setAttribute("x", lx + 10 * s); thLab.setAttribute("y", ly + 10 * c + 4);

      // readouts
      window.tex(`V = \\begin{pmatrix}${f3(V[0][0])}&${f3(V[0][1])}\\\\${f3(V[1][0])}&${f3(V[1][1])}\\end{pmatrix}`, root.querySelector('[data-role="V"]'));
      const noise = DB * Math.log(2 * sd * sd);
      const nbar = 0.5 * (S.m[0] ** 2 + S.m[1] ** 2 + tr - 1);
      const nu = Math.sqrt(det);
      root.querySelector('[data-role="read"]').innerHTML =
        `ΔX<sub>θ</sub> = <b>${f3(sd)}</b> (vacuum 0.707): noise <b>${sdb(noise)}</b>.<br>` +
        `Best quadrature ${sdb(DB * Math.log(2 * l2))}, worst ${sdb(DB * Math.log(2 * l1))}. ` +
        `det V = <b>${det.toFixed(4)}</b> (≥ 0.25), ν = ${nu.toFixed(3)}${S.eta < 1 && S.r > 0 ? ", raised by loss" : ""}; ⟨n⟩ = ${nbar.toFixed(2)}.` +
        `<br>Injected squeezing ${(2 * DB * S.r).toFixed(1)} dB.`;

      // noise curve
      const N = 181, ys = [];
      for (let i = 0; i < N; i++) ys.push(DB * Math.log(2 * varAt(V, i)));
      const top = Math.max(6, Math.ceil(Math.max(...ys.map(Math.abs)) / 3) * 3);
      const Y = (v) => CY0 + ((top - v) / (2 * top)) * (CY1 - CY0);
      const X = (t) => CX0 + ((CX1 - CX0) * t) / 180;
      path.setAttribute("d", "M" + ys.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(" L"));
      zero.setAttribute("y1", Y(0)); zero.setAttribute("y2", Y(0));
      ylab0.setAttribute("y", Y(0) + 3);
      ylabT.textContent = `+${top}`; ylabB.textContent = `−${top}`;
      mark.setAttribute("cx", X(S.theta)); mark.setAttribute("cy", Y(noise));
    }

    // pointer: drag the ellipse to displace the state; drag elsewhere to turn the measurement axis
    const toXP = (e) => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      return [(q.x - C) / SC, (C - q.y) / SC];
    };
    let mode = null, grab = null;
    svg.addEventListener("pointerdown", (e) => {
      const [X, P] = toXP(e);
      const V = covariance();
      const dx = X - S.m[0], dp = P - S.m[1];
      const det = V[0][0] * V[1][1] - V[0][1] * V[0][1];
      const inside = (V[1][1] * dx * dx - 2 * V[0][1] * dx * dp + V[0][0] * dp * dp) / det <= 1 || Math.hypot(dx, dp) < 0.35;
      mode = inside ? "move" : "turn";
      grab = [dx, dp];
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
      move(e);
    });
    const move = (e) => {
      if (!mode) return;
      const [X, P] = toXP(e);
      if (mode === "move") {
        const lim = 3.5;
        S.m = [Math.max(-lim, Math.min(lim, X - grab[0])), Math.max(-lim, Math.min(lim, P - grab[1]))];
      } else {
        let t = Math.atan2(P, X) / deg;
        t = ((t % 180) + 180) % 180;
        S.theta = Math.round(t); inputs.theta.value = S.theta;
      }
      update();
    };
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerup", () => (mode = null));
    svg.addEventListener("pointercancel", () => (mode = null));
    window.addEventListener("themechange", update);
    update();
  };
})();


;

// Unit 13 shared routines: Cartan matrices (Bourbaki numbering), root lengths, positive roots,
// exponents and Weyl group orders, the Weyl dimension formula, explicit simple-root vectors,
// the E8 lattice roots and Coxeter-plane projections. Exposed as window.U13Lie.
(function () {
  "use strict";

  // A_ij = 2(alpha_i, alpha_j)/(alpha_j, alpha_j), nodes numbered 1..n as in Bourbaki.
  function cartan(type, n) {
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 2 : 0)));
    const link = (i, j, aij = -1, aji = -1) => { A[i - 1][j - 1] = aij; A[j - 1][i - 1] = aji; };
    if (type === "A") for (let i = 1; i < n; i++) link(i, i + 1);
    else if (type === "B" || type === "C") {
      for (let i = 1; i < n - 1; i++) link(i, i + 1);
      if (n >= 2) type === "B" ? link(n - 1, n, -2, -1) : link(n - 1, n, -1, -2);
    } else if (type === "D") {
      for (let i = 1; i < n - 1; i++) link(i, i + 1);
      link(n - 2, n);
    } else if (type === "E") {
      const chain = [1, 3, 4, 5, 6, 7, 8].filter((k) => k <= n);
      for (let k = 0; k + 1 < chain.length; k++) link(chain[k], chain[k + 1]);
      if (n >= 4) link(2, 4);
    } else if (type === "F") { link(1, 2); link(2, 3, -2, -1); link(3, 4); }
    else if (type === "G") link(1, 2, -1, -3);
    return A;
  }

  // Squared lengths: A_ij |a_j|^2 = A_ji |a_i|^2 along every bond; longest roots get length^2 2.
  function lengths(A) {
    const n = A.length, len = Array(n).fill(0);
    for (let s = 0; s < n; s++) {
      if (len[s]) continue;
      len[s] = 1;
      const stack = [s];
      while (stack.length) {
        const i = stack.pop();
        for (let j = 0; j < n; j++) if (j !== i && A[i][j] !== 0 && !len[j]) { len[j] = (A[j][i] * len[i]) / A[i][j]; stack.push(j); }
      }
    }
    const mx = Math.max(...len);
    return len.map((x) => (2 * x) / mx);
  }

  const gram = (A) => { const L = lengths(A); return A.map((row, i) => row.map((a, j) => (a * L[j]) / 2)); };

  // Positive roots as integer coefficient vectors, built height by height with root strings.
  function positiveRoots(A) {
    const n = A.length, key = (v) => v.join(","), seen = new Set(), roots = [];
    let layer = [];
    for (let i = 0; i < n; i++) { const v = Array(n).fill(0); v[i] = 1; layer.push(v); }
    while (layer.length) {
      for (const b of layer) { roots.push(b); seen.add(key(b)); }
      const next = [], nextKeys = new Set();
      for (const b of layer) {
        for (let j = 0; j < n; j++) {
          let q = 0; const w = b.slice();
          for (;;) { w[j]--; if (w[j] >= 0 && seen.has(key(w))) q++; else break; }
          let pair = 0;
          for (let i = 0; i < n; i++) pair += b[i] * A[i][j];
          if (q - pair > 0) {
            const c = b.slice(); c[j]++;
            const k = key(c);
            if (!nextKeys.has(k)) { nextKeys.add(k); next.push(c); }
          }
        }
      }
      layer = next;
    }
    return roots;
  }

  const height = (v) => v.reduce((s, x) => s + x, 0);

  // Exponents from the height partition: #exponents equal to k = c_k - c_{k+1}.
  function exponents(pos) {
    const c = [];
    for (const r of pos) { const h = height(r); c[h] = (c[h] || 0) + 1; }
    const ex = [];
    for (let k = 1; k < c.length; k++) for (let t = 0; t < (c[k] || 0) - (c[k + 1] || 0); t++) ex.push(k);
    return ex;
  }

  // |W| = product of the degrees m_i + 1 (exact, as a BigInt).
  const weylOrder = (ex) => ex.reduce((p, m) => p * BigInt(m + 1), 1n);

  // Weyl dimension formula with integer weights d_i = |a_i|^2 / min |a|^2.
  function weylDim(A, lam, pos) {
    pos = pos || positiveRoots(A);
    const L = lengths(A), mn = Math.min(...L), d = L.map((x) => Math.round(x / mn));
    let num = 1n, den = 1n;
    for (const r of pos) {
      let a = 0, b = 0;
      for (let i = 0; i < r.length; i++) { a += r[i] * (lam[i] + 1) * d[i]; b += r[i] * d[i]; }
      num *= BigInt(a); den *= BigInt(b);
    }
    return num / den;
  }

  function det(M) {
    const n = M.length, a = M.map((r) => r.slice());
    let d = 1;
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      if (Math.abs(a[p][c]) < 1e-12) return 0;
      if (p !== c) { [a[p], a[c]] = [a[c], a[p]]; d = -d; }
      d *= a[c][c];
      for (let r = c + 1; r < n; r++) { const f = a[r][c] / a[c][c]; for (let k = c; k < n; k++) a[r][k] -= f * a[c][k]; }
    }
    return Math.round(d);
  }

  // Simple roots as Euclidean vectors: rows of the Cholesky factor of the Gram matrix.
  function simpleVectors(A) {
    const B = gram(A), n = B.length, L = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = B[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 0)) : s / L[j][j];
    }
    return L;
  }

  const combine = (coef, S) => S[0].map((_, k) => coef.reduce((s, c, i) => s + c * S[i][k], 0));
  const dot = (x, y) => x.reduce((s, v, i) => s + v * y[i], 0);

  // E8 from its lattice: +-e_i +- e_j (112) and (+-1/2)^8 with an even number of minus signs (128).
  function e8Lattice() {
    const R = [];
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) for (const si of [1, -1]) for (const sj of [1, -1]) {
      const v = Array(8).fill(0); v[i] = si; v[j] = sj; R.push(v);
    }
    for (let m = 0; m < 256; m++) {
      let neg = 0; const v = [];
      for (let i = 0; i < 8; i++) { const s = (m >> i) & 1; neg += s; v.push(s ? -0.5 : 0.5); }
      if (neg % 2 === 0) R.push(v);
    }
    const e = (i) => { const v = Array(8).fill(0); v[i - 1] = 1; return v; };
    const sub = (x, y) => x.map((v, k) => v - y[k]);
    const simple = [[0.5, -0.5, -0.5, -0.5, -0.5, -0.5, -0.5, 0.5], e(1).map((v, k) => v + e(2)[k])];
    for (let i = 1; i <= 6; i++) simple.push(sub(e(i + 1), e(i)));
    return { roots: R, simple };
  }

  // Coxeter element c = s_1 s_2 ... s_n and the plane on which it turns by 2 pi m / h.
  function coxeterPlane(simple, h, m = 1) {
    const n = simple[0].length;
    const reflect = (a, x) => { const f = (2 * dot(a, x)) / dot(a, a); return x.map((v, k) => v - f * a[k]); };
    const c = (x) => { let y = x; for (let i = simple.length - 1; i >= 0; i--) y = reflect(simple[i], y); return y; };
    for (let attempt = 0; attempt < 5; attempt++) {
      let x = Array.from({ length: n }, (_, k) => Math.sin(1.7 * (k + 1) + 0.9 * attempt) + 0.3);
      const re = Array(n).fill(0), im = Array(n).fill(0);
      for (let k = 0; k < h; k++) {
        const t = (2 * Math.PI * k * m) / h;
        for (let i = 0; i < n; i++) { re[i] += Math.cos(t) * x[i]; im[i] -= Math.sin(t) * x[i]; }
        x = c(x);
      }
      const nr = Math.sqrt(dot(re, re));
      if (nr < 1e-6) continue;
      const u = re.map((v) => v / nr);
      const pr = dot(im, u), w0 = im.map((v, i) => v - pr * u[i]), nw = Math.sqrt(dot(w0, w0));
      if (nw < 1e-6) continue;
      const w = w0.map((v) => v / nw), cu = c(u);
      return { u, w, angle: Math.atan2(dot(cu, w), dot(cu, u)), c };
    }
    return null;
  }

  // Everything a tool needs about one Dynkin type.
  function info(type, n) {
    const A = cartan(type, n), pos = positiveRoots(A), ex = exponents(pos);
    const L = lengths(A);
    const highest = pos.reduce((b, r) => (height(r) > height(b) ? r : b), pos[0]);
    const fund = A.map((_, i) => weylDim(A, A.map((__, j) => (j === i ? 1 : 0)), pos));
    return { type, n, A, L, pos, ex, h: height(highest) + 1, highest, W: weylOrder(ex), det: det(A),
      dim: n + 2 * pos.length, fund };
  }

  function groupName(type, n) {
    if (type === "A") return `SU(${n + 1})`;
    if (type === "B") return `SO(${2 * n + 1})`;
    if (type === "C") return `Sp(${n})`;
    if (type === "D") return `SO(${2 * n})`;
    return `${type}${n}`;
  }

  const fmt = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  window.U13Lie = { cartan, lengths, gram, positiveRoots, height, exponents, weylOrder, weylDim, det,
    simpleVectors, combine, dot, e8Lattice, coxeterPlane, info, groupName, fmt };
})();


;

// Tool 13.1: rank-2 root systems. Drag the positivity vector t to choose positive and simple
// roots; drag the weight λ and reflect it with s1, s2 or by clicking any root. data-tool="u13-roots"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const deg = Math.PI / 180;
  // Each system: simple roots in standard position (alpha_1 along +x), Bourbaki order.
  const SYSTEMS = {
    "A1×A1": { simple: [[1, 0], [0, 1]], label: "A_1\\times A_1" },
    A2: { simple: [[1, 0], [Math.cos(120 * deg), Math.sin(120 * deg)]], label: "A_2" },
    B2: { simple: [[1, 0], [Math.cos(135 * deg) / Math.SQRT2, Math.sin(135 * deg) / Math.SQRT2]], label: "B_2 = C_2" },
    G2: { simple: [[1 / Math.sqrt(3), 0], [Math.cos(150 * deg), Math.sin(150 * deg)]], label: "G_2" },
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const scale = (a, s) => [a[0] * s, a[1] * s];
  const reflect = (a, x) => sub(x, scale(a, (2 * dot(a, x)) / dot(a, a)));
  const close = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 1e-9;

  function allRoots(simple) {
    const roots = simple.map((r) => r.slice());
    for (let k = 0; k < roots.length; k++) for (const s of simple) {
      const r = reflect(s, roots[k]);
      if (!roots.some((q) => close(q, r))) roots.push(r);
    }
    return roots;
  }
  function orbit(simple, x) {
    const pts = [x];
    for (let k = 0; k < pts.length; k++) for (const s of simple) {
      const y = reflect(s, pts[k]);
      if (!pts.some((q) => close(q, y))) pts.push(y);
    }
    return pts;
  }
  const sub0 = (k) => ["₁", "₂"][k];

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u13-roots"] = function (root) {
    root.innerHTML = `
      <div class="tool-row" data-role="types"></div>
      <div class="split">
        <svg class="u13-roots-svg" viewBox="-150 -150 300 300" width="340" height="340" aria-label="Rank-2 root system"></svg>
        <div>
          <div class="tool-row">
            <button class="btn" type="button" data-role="s0">reflect λ by s₁</button>
            <button class="btn" type="button" data-role="s1">reflect λ by s₂</button>
            <button class="btn" type="button" data-role="reset">reset</button>
          </div>
          <div class="tool-row"><label><input type="checkbox" data-role="orbit" checked> show the Weyl orbit of λ</label></div>
          <div class="tool-out" data-role="out"></div>
        </div>
      </div>`;
    const svg = root.querySelector("svg"), out = root.querySelector('[data-role="out"]');
    const orbitBox = root.querySelector('[data-role="orbit"]');
    const el = (tag, attrs, parent) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v);
        else e.setAttribute(k, v);
      }
      (parent || svg).appendChild(e);
      return e;
    };
    const R = 118;
    let name = "A2", sys, roots, maxLen, t, lam, word = [];

    const typeRow = root.querySelector('[data-role="types"]');
    for (const k of Object.keys(SYSTEMS)) {
      const b = document.createElement("button");
      b.className = "btn"; b.type = "button"; b.textContent = k.replace("1", "₁").replace("1", "₁").replace("2", "₂");
      b.onclick = () => { name = k; setup(); };
      b.dataset.name = k;
      typeRow.appendChild(b);
    }

    function setup() {
      sys = SYSTEMS[name];
      roots = allRoots(sys.simple);
      maxLen = Math.max(...roots.map((r) => Math.hypot(...r)));
      const a1 = sys.simple[0], a2 = sys.simple[1];
      const th = Math.atan2(a2[1], a2[0]);
      t = [Math.cos(th / 2 - 0.12), Math.sin(th / 2 - 0.12)].map((v) => v * 0.55 * maxLen);
      lam = add(scale(a1, 0.62), scale(a2, 0.25));
      if (name === "B2") lam = add(scale(a1, 0.45), scale(a2, 0.35));
      word = [];
      typeRow.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.name === name));
      draw();
    }

    const toSvg = (p) => [(p[0] / maxLen) * R, (-p[1] / maxLen) * R];
    const fromSvg = (q) => [(q[0] / R) * maxLen, (-q[1] / R) * maxLen];

    // Positive roots for the current t, simple roots = positive roots that are not sums of two.
    function current() {
      let tt = t;
      if (roots.some((r) => Math.abs(dot(r, tt)) < 1e-6)) tt = add(tt, [1e-3, 2e-3]);
      const pos = roots.filter((r) => dot(r, tt) > 0);
      const simple = pos.filter((b) => !pos.some((g) => pos.some((h) => close(add(g, h), b))));
      // Bourbaki order: B2 long first, G2 short first; otherwise clockwise of t first.
      const len = (r) => dot(r, r);
      const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
      simple.sort((a, b) => {
        if (name === "B2" && Math.abs(len(a) - len(b)) > 1e-9) return len(b) - len(a);
        if (name === "G2" && Math.abs(len(a) - len(b)) > 1e-9) return len(a) - len(b);
        return cross(a, tt) > 0 ? -1 : 1;
      });
      return { pos, simple };
    }

    function coeffs(b, S) {
      const d = S[0][0] * S[1][1] - S[0][1] * S[1][0];
      return [Math.round((b[0] * S[1][1] - b[1] * S[1][0]) / d), Math.round((S[0][0] * b[1] - S[0][1] * b[0]) / d)];
    }
    const lin = (k) => {
      const term = (c, i) => (c === 0 ? "" : (c === 1 ? "" : c === -1 ? "-" : c) + `\\alpha_${i + 1}`);
      const parts = k.map(term).filter(Boolean);
      return parts.join("+").replace(/\+-/g, "-") || "0";
    };

    function arrow(p, style, width, parent) {
      const [x, y] = toSvg(p), L = Math.hypot(x, y), ux = x / L, uy = y / L, hw = 4.5 + width, hl = 9 + width;
      el("line", { x1: 0, y1: 0, x2: x - ux * hl * 0.8, y2: y - uy * hl * 0.8, stroke: style, "stroke-width": width, "stroke-linecap": "round" }, parent);
      el("polygon", { points: `${x},${y} ${x - ux * hl - uy * hw},${y - uy * hl + ux * hw} ${x - ux * hl + uy * hw},${y - uy * hl - ux * hw}`, fill: style }, parent);
    }

    function draw() {
      svg.textContent = "";
      const { pos, simple } = current();
      const longL = Math.max(...roots.map((r) => dot(r, r)));
      const isLong = (r) => Math.abs(dot(r, r) - longL) < 1e-9;
      // Fundamental chamber: x . alpha_i > 0 for both simple roots.
      const [s1, s2] = simple;
      const perp = (a, other) => { let v = [-a[1], a[0]]; if (dot(v, other) < 0) v = scale(v, -1); return v; };
      const r1 = perp(s1, s2), r2 = perp(s2, s1);
      let a0 = Math.atan2(r1[1], r1[0]), a1 = Math.atan2(r2[1], r2[0]);
      let span = a1 - a0;
      while (span <= -Math.PI) span += 2 * Math.PI;
      while (span > Math.PI) span -= 2 * Math.PI;
      const pts = ["0,0"];
      for (let k = 0; k <= 24; k++) { const a = a0 + (span * k) / 24; pts.push(`${146 * Math.cos(a)},${-146 * Math.sin(a)}`); }
      el("polygon", { points: pts.join(" "), fill: "var(--accent-soft)", "fill-opacity": 0.85 });
      // Mirrors.
      for (const r of pos) {
        const d = [-r[1], r[0]], L = Math.hypot(...d);
        el("line", { x1: (d[0] / L) * 146, y1: (-d[1] / L) * 146, x2: (-d[0] / L) * 146, y2: (d[1] / L) * 146, stroke: "var(--ink-3)", "stroke-width": 0.8, "stroke-dasharray": "3 4" });
      }
      // Orbit of lambda.
      if (orbitBox.checked) {
        const orb = orbit(sys.simple, lam).map(toSvg).sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]));
        if (orb.length > 2) el("polygon", { points: orb.map((p) => p.join(",")).join(" "), fill: "var(--c3)", "fill-opacity": 0.12, stroke: "var(--c3)", "stroke-width": 1 });
        for (const p of orb) el("circle", { cx: p[0], cy: p[1], r: 3.2, fill: "var(--c3)" });
      }
      // Roots: positive solid, negative faded; simple roots thick and labelled.
      for (const r of roots) {
        const g = el("g", { class: "u13-root", "data-x": r[0], "data-y": r[1] });
        const isPos = pos.some((q) => close(q, r)), si = simple.findIndex((q) => close(q, r));
        const col = isLong(r) ? "var(--c2)" : "var(--c1)";
        g.style.opacity = isPos ? 1 : 0.4;
        arrow(r, col, si >= 0 ? 3 : 1.6, g);
        const [x, y] = toSvg(r);
        el("line", { x1: 0, y1: 0, x2: x, y2: y, stroke: "transparent", "stroke-width": 14 }, g);
        if (si >= 0) {
          const L = Math.hypot(x, y);
          const tx = el("text", { x: x + (x / L) * 14, y: y + (y / L) * 14 + 4, "text-anchor": "middle", "font-size": 13, class: "serif", fill: col }, g);
          tx.textContent = "α" + sub0(si);
        }
        g.addEventListener("click", () => { lam = reflect(r, lam); word.unshift(r); draw(); });
      }
      // t and lambda handles.
      const [tx, ty] = toSvg(t);
      el("line", { x1: 0, y1: 0, x2: tx, y2: ty, stroke: "var(--accent)", "stroke-width": 1.2, "stroke-dasharray": "2 2" });
      const th = el("g", { class: "u13-handle", "data-h": "t" });
      el("rect", { x: tx - 6, y: ty - 6, width: 12, height: 12, transform: `rotate(45 ${tx} ${ty})`, fill: "var(--accent)" }, th);
      el("text", { x: tx + 9, y: ty - 8, "font-size": 13, class: "serif", fill: "var(--accent)" }, th).textContent = "t";
      const [lx, ly] = toSvg(lam);
      const lh = el("g", { class: "u13-handle", "data-h": "lam" });
      el("circle", { cx: lx, cy: ly, r: 7, fill: "var(--c5)", stroke: "var(--paper)", "stroke-width": 1.5 }, lh);
      el("text", { x: lx + 9, y: ly - 8, "font-size": 13, class: "serif", fill: "var(--c5)" }, lh).textContent = "λ";
      readout(pos, simple);
    }

    function readout(pos, simple) {
      const A = simple.map((ai) => simple.map((aj) => Math.round((2 * dot(ai, aj)) / dot(aj, aj))));
      const ang = Math.round(Math.acos(dot(simple[0], simple[1]) / Math.hypot(...simple[0]) / Math.hypot(...simple[1])) / deg);
      const posList = pos.map((b) => coeffs(b, simple)).sort((p, q) => p[0] + p[1] - q[0] - q[1] || q[0] - p[0]).map(lin);
      const labels = simple.map((a) => (2 * dot(lam, a)) / dot(a, a));
      const W = orbit(sys.simple, [0.31, 0.17]).length;
      const w = word.length ? word.slice(0, 8).map((r) => `s_{${lin(coeffs(r, simple))}}`).join("\\,") + (word.length > 8 ? "\\cdots" : "") : "1";
      out.innerHTML = `<p>\\(${sys.label}\\): ${roots.length} roots, \\(|W| = ${W}\\), angle between simple roots \\(${ang}^\\circ\\).</p>
        <p>\\(A = \\begin{pmatrix}${A[0][0]} & ${A[0][1]}\\\\ ${A[1][0]} & ${A[1][1]}\\end{pmatrix}\\)</p>
        <p>Positive roots: \\(${posList.join(",\\ ")}\\)</p>
        <p>\\(2(\\lambda,\\alpha_i)/(\\alpha_i,\\alpha_i) = (${labels.map((x) => x.toFixed(2)).join(",\\ ")})\\); reflections applied (latest first): \\(${w}\\)</p>`;
      window.renderMath(out);
    }

    // Dragging t and lambda with mouse, pen or touch.
    let drag = null;
    const svgPoint = (ev) => {
      const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
      const q = p.matrixTransform(svg.getScreenCTM().inverse());
      return [q.x, q.y];
    };
    svg.addEventListener("pointerdown", (ev) => {
      const h = ev.target.closest(".u13-handle");
      if (!h) return;
      drag = h.dataset.h;
      svg.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    });
    svg.addEventListener("pointermove", (ev) => {
      if (!drag) return;
      let q = svgPoint(ev);
      const L = Math.hypot(...q);
      if (L > 140) q = scale(q, 140 / L);
      if (drag === "t") { if (L > 8) t = fromSvg(q); } else { lam = fromSvg(q); word = []; }
      draw();
    });
    const end = () => { drag = null; };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
    root.querySelector('[data-role="s0"]').onclick = () => { const s = current().simple[0]; lam = reflect(s, lam); word.unshift(s); draw(); };
    root.querySelector('[data-role="s1"]').onclick = () => { const s = current().simple[1]; lam = reflect(s, lam); word.unshift(s); draw(); };
    root.querySelector('[data-role="reset"]').onclick = setup;
    orbitBox.onchange = draw;
    setup();
  };
})();


;

// Tool 13.2: Dynkin diagrams and Cartan matrices for every simple type. Click a node to see its
// fundamental representation; label nodes by number, fundamental dimension or highest-root
// coefficient. data-tool="u13-dynkin"
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const RANGE = { A: [1, 10], B: [2, 10], C: [2, 10], D: [3, 10], E: [3, 8], F: [4, 4], G: [2, 2] };
  const NOTES = {
    A1: "\\(A_1 = B_1 = C_1\\): \\(\\mathfrak{su}(2)\\cong\\mathfrak{so}(3)\\cong\\mathfrak{sp}(1)\\).",
    C2: "\\(C_2 = B_2\\) (relabel the nodes): \\(\\mathfrak{sp}(2)\\cong\\mathfrak{so}(5)\\).",
    B2: "\\(B_2 = C_2\\): \\(\\mathfrak{so}(5)\\cong\\mathfrak{sp}(2)\\).",
    D3: "\\(D_3 = A_3\\): \\(\\mathfrak{so}(6)\\cong\\mathfrak{su}(4)\\); the two spinors are the \\(\\mathbf 4\\) and \\(\\bar{\\mathbf 4}\\).",
    D4: "\\(D_4\\): the three outer nodes (8, 8, 8) are permuted by triality.",
    E3: "\\(E_3\\) is not new: \\(A_2\\times A_1 = \\mathfrak{su}(3)\\oplus\\mathfrak{su}(2)\\) (det \\(= 6\\)).",
    E4: "\\(E_4\\) is not new: \\(A_4 = \\mathfrak{su}(5)\\).",
    E5: "\\(E_5\\) is not new: \\(D_5 = \\mathfrak{so}(10)\\).",
  };
  const algebra = (t, n) => ({ A: `\\mathfrak{su}(${n + 1})`, B: `\\mathfrak{so}(${2 * n + 1})`, C: `\\mathfrak{sp}(${n})`, D: `\\mathfrak{so}(${2 * n})` }[t] || `\\mathfrak{${t.toLowerCase()}}_${n}`);
  const groupTex = (t, n) => ({ A: `\\SU(${n + 1})`, B: `\\SO(${2 * n + 1})`, C: `\\Sp(${n})`, D: `\\SO(${2 * n})`,
    E: { 3: "\\SU(3)\\times\\SU(2)", 4: "\\SU(5)", 5: "\\SO(10)" }[n] }[t] || `${t}_${n}`);
  const supDigits = (s) => s.replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  const short = (big) => {
    const s = big.toString();
    if (s.length <= 6) return s;
    return `${s[0]}.${s[1]}·10${supDigits(String(s.length - 1))}`;
  };

  function layout(type, n) {
    const P = [];
    if (type === "D") {
      for (let i = 1; i <= n - 2; i++) P[i] = [i - 1, 0];
      P[n - 1] = [n - 2 + 0.7, -0.62]; P[n] = [n - 2 + 0.7, 0.62];
    } else if (type === "E") {
      [1, 3, 4, 5, 6, 7, 8].filter((k) => k <= n).forEach((k, x) => { P[k] = [x, 0]; });
      P[2] = [2, 1];
    } else for (let i = 1; i <= n; i++) P[i] = [i - 1, 0];
    return P;
  }

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u13-dynkin"] = function (root) {
    const Lie = window.U13Lie;
    root.innerHTML = `
      <div class="tool-row" data-role="types"></div>
      <div class="tool-row"><span>rank</span>
        <button class="btn" type="button" data-role="minus">−</button><b data-role="n"></b>
        <button class="btn" type="button" data-role="plus">+</button>
        <span style="margin-left:0.8rem">label nodes by</span>
        <button class="btn" type="button" data-label="num">number</button>
        <button class="btn" type="button" data-label="dim">fundamental dimension</button>
        <button class="btn" type="button" data-label="mark">highest-root coefficient</button>
      </div>
      <svg class="u13-dynkin-svg" width="100%" aria-label="Dynkin diagram"></svg>
      <div class="split">
        <div class="tool-out" data-role="facts"></div>
        <div class="tool-out" data-role="matrix"></div>
      </div>
      <details class="u13-roots-list"><summary>Positive roots by height (coefficients of \\(\\alpha_1,\\dots,\\alpha_r\\))</summary><div data-role="list"></div></details>`;
    window.renderMath(root.querySelector("summary"));
    const svg = root.querySelector("svg");
    let type = "E", n = 8, sel = null, labelMode = "num", I;

    const typeRow = root.querySelector('[data-role="types"]');
    for (const t of "ABCDEFG") {
      const b = document.createElement("button");
      b.className = "btn"; b.type = "button"; b.textContent = t; b.dataset.t = t;
      b.onclick = () => {
        type = t;
        const [lo, hi] = RANGE[t];
        n = t === "E" ? 8 : Math.min(Math.max(n, lo), hi);
        sel = null; update();
      };
      typeRow.appendChild(b);
    }
    root.querySelector('[data-role="minus"]').onclick = () => { if (n > RANGE[type][0]) { n--; sel = null; update(); } };
    root.querySelector('[data-role="plus"]').onclick = () => { if (n < RANGE[type][1]) { n++; sel = null; update(); } };
    root.querySelectorAll("[data-label]").forEach((b) => { b.onclick = () => { labelMode = b.dataset.label; draw(); }; });

    const el = (tag, attrs, parent) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) {
        const v = attrs[k];
        if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v);
        else e.setAttribute(k, v);
      }
      (parent || svg).appendChild(e);
      return e;
    };

    function draw() {
      root.querySelectorAll("[data-label]").forEach((b) => b.classList.toggle("on", b.dataset.label === labelMode));
      svg.textContent = "";
      const P = layout(type, n), S = 58, r = 8;
      const xs = P.filter(Boolean).map((p) => p[0]), ys = P.filter(Boolean).map((p) => p[1]);
      const x0 = Math.min(...xs) * S - 40, x1 = Math.max(...xs) * S + 40, y0 = Math.min(...ys) * S - 30, y1 = Math.max(...ys) * S + 30;
      svg.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
      svg.style.maxWidth = `${Math.min(640, (x1 - x0) * 1.15)}px`;
      svg.style.height = "auto";
      const at = (i) => [P[i][0] * S, P[i][1] * S];
      for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) {
        if (!I.A[i - 1][j - 1]) continue;
        const m = I.A[i - 1][j - 1] * I.A[j - 1][i - 1];
        const [ax, ay] = at(i), [bx, by] = at(j);
        const L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, px = -dy, py = dx;
        const offs = m === 1 ? [0] : m === 2 ? [-2.6, 2.6] : [-3.8, 0, 3.8];
        for (const o of offs) el("line", { x1: ax + px * o, y1: ay + py * o, x2: bx + px * o, y2: by + py * o, stroke: "var(--ink-2)", "stroke-width": 1.4 });
        if (m > 1) {
          // Arrow points towards the shorter root.
          const s = I.L[i - 1] > I.L[j - 1] ? 1 : -1, mx = (ax + bx) / 2, my = (ay + by) / 2;
          el("path", { d: `M${mx - s * dx * 6 + px * 8},${my - s * dy * 6 + py * 8} L${mx + s * dx * 5},${my + s * dy * 5} L${mx - s * dx * 6 - px * 8},${my - s * dy * 6 - py * 8}`, fill: "none", stroke: "var(--ink-2)", "stroke-width": 1.6, "stroke-linejoin": "round" });
        }
      }
      for (let i = 1; i <= n; i++) {
        const [x, y] = at(i);
        const g = el("g", { class: "u13-node", "data-i": i });
        el("circle", { cx: x, cy: y, r: 13, fill: "transparent" }, g);
        el("circle", { cx: x, cy: y, r, fill: sel === i ? "var(--accent)" : "var(--paper)", stroke: sel === i ? "var(--accent)" : "var(--ink)", "stroke-width": 1.6 }, g);
        const txt = labelMode === "num" ? String(i) : labelMode === "dim" ? short(I.fund[i - 1]) : String(I.highest[i - 1]);
        const below = type === "E" && i === 2 ? true : type === "D" && i === n ? true : !(type === "D" && i === n - 1) && !(type === "E" && i === 4);
        const tl = el("text", { x, y: below ? y + 24 : y - 15, "text-anchor": "middle", "font-size": labelMode === "dim" ? 11 : 12, fill: sel === i ? "var(--accent)" : "var(--ink-2)" }, g);
        if (type === "E" && i === 2) tl.setAttribute("x", x + (txt.length > 3 ? 22 + txt.length * 2 : 16)), tl.setAttribute("y", y + 4);
        tl.textContent = txt;
        g.addEventListener("click", () => { sel = sel === i ? null : i; draw(); });
      }
      matrix();
    }

    function matrix() {
      const rows = I.A.map((row, i) => row.map((a) => (sel === i + 1 ? `\\htmlClass{u13-hl}{${a}}` : String(a))).join(" & ")).join("\\\\ ");
      let txt = `<p>\\(A = \\begin{pmatrix}${rows}\\end{pmatrix}\\)</p>`;
      if (sel) {
        const lab = I.A.map((_, j) => (j === sel - 1 ? 1 : 0)).join(",");
        txt += `<p>Node ${sel}: the fundamental weight \\(\\omega_{${sel}}\\), Dynkin labels \\((${lab})\\), is the highest weight of an irrep of dimension <b>${Lie.fmt(I.fund[sel - 1])}</b>. Its coefficient in the highest root is ${I.highest[sel - 1]}; the root \\(\\alpha_{${sel}}\\) is ${I.L[sel - 1] > 1.999 ? "long" : "short"}.</p>`;
      } else txt += `<p class="u13-muted">Click a node to see its fundamental representation.</p>`;
      const out = root.querySelector('[data-role="matrix"]');
      out.innerHTML = txt;
      window.renderMath(out);
    }

    function update() {
      I = Lie.info(type, n);
      typeRow.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.t === type));
      root.querySelector('[data-role="n"]').textContent = n;
      const degs = I.ex.map((m) => m + 1);
      const name = `${type}_{${n}}`;
      const connected = !(type === "E" && n === 3);
      const minFund = I.fund.reduce((a, b) => (b < a ? b : a));
      const facts = [
        ["algebra, group", `\\(${name} = ${algebra(type, n)}\\), \\(${groupTex(type, n)}\\)`],
        ["rank, dimension", `\\(${n}\\), \\(${n} + ${2 * I.pos.length} = ${I.dim}\\)`],
        ["roots", `\\(${2 * I.pos.length}\\) (\\(${I.pos.length}\\) positive)`],
        ["Weyl group", `\\(|W| = ${degs.join("\\cdot")} = ${Lie.fmt(I.W).replace(/,/g, "{,}")}\\)`],
        ["\\(\\det A = |P/Q|\\)", `\\(${I.det}\\)`],
        ["Coxeter number", connected ? `\\(h = ${I.h}\\); exponents \\(${I.ex.join(", ")}\\)` : "(not simple)"],
        ["smallest irrep", `\\(${Lie.fmt(minFund)}\\)`],
      ];
      const note = NOTES[type + n] ? `<p class="u13-muted">${NOTES[type + n]}</p>` : "";
      const fo = root.querySelector('[data-role="facts"]');
      fo.innerHTML = `<table class="u13-facts">${facts.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</table>${note}`;
      window.renderMath(fo);
      const byH = {};
      for (const r of I.pos) (byH[Lie.height(r)] = byH[Lie.height(r)] || []).push(r.join(""));
      root.querySelector('[data-role="list"]').innerHTML = Object.keys(byH).map((h) => `<div><b>${h}</b>: <code>${byH[h].join(" ")}</code></div>`).join("");
      draw();
    }
    update();
  };
})();


;

// Tool 13.3: the roots of E8 (built from the lattice) and of other exceptional types, projected
// onto the Coxeter plane. Rings = orbits of the Coxeter element c. data-tool="u13-e8"
(function () {
  const TYPES = [["E", 8], ["E", 7], ["E", 6], ["F", 4], ["D", 4], ["G", 2]];
  const RING_VARS = ["--c1", "--neg", "--c3", "--c4", "--c2", "--c5", "--u13-ring7", "--c6"];
  const SUBS = "₀₁₂₃₄₅₆₇₈₉";
  const sub = (k) => String(k).replace(/\d/g, (d) => SUBS[d]);

  function describeE8(v) {
    if (v.some((x) => Math.abs(x) === 0.5)) return "½(" + v.map((x) => (x > 0 ? "+" : "−")).join("") + ")";
    const nz = v.map((x, i) => [x, i]).filter(([x]) => x !== 0);
    return nz.map(([x, i], k) => (x > 0 ? (k ? " + " : "") : k ? " − " : "−") + "e" + sub(i + 1)).join("");
  }

  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS["u13-e8"] = function (root) {
    const Lie = window.U13Lie;
    root.innerHTML = `
      <div class="tool-row" data-role="types"></div>
      <div class="tool-row">
        <button class="btn" type="button" data-role="apply">apply \\(c\\)</button>
        <label><input type="checkbox" data-role="edges" checked> edges (60° neighbours)</label>
        <label><input type="checkbox" data-role="rings" checked> colour by ring</label>
        <span data-role="planes"></span>
      </div>
      <div class="u13-e8-wrap"><canvas aria-label="Roots projected onto the Coxeter plane"></canvas><div class="u13-tip" hidden></div></div>
      <div class="tool-out" data-role="out"></div>`;
    window.renderMath(root.querySelector('[data-role="apply"]'));
    const canvas = root.querySelector("canvas"), ctx = canvas.getContext("2d");
    const tip = root.querySelector(".u13-tip"), out = root.querySelector('[data-role="out"]');
    const edgesBox = root.querySelector('[data-role="edges"]'), ringsBox = root.querySelector('[data-role="rings"]');
    let cur = TYPES[0], m = 1, data, rot = 0, marked = null, hover = null, anim = null, size = 400;

    const typeRow = root.querySelector('[data-role="types"]');
    for (const T of TYPES) {
      const b = document.createElement("button");
      b.className = "btn"; b.type = "button"; b.textContent = T[0] + sub(T[1]);
      b.onclick = () => { cur = T; m = 1; marked = null; rot = 0; build(); };
      b.dataset.k = T.join("");
      typeRow.appendChild(b);
    }

    function build() {
      const [t, n] = cur, I = Lie.info(t, n), h = I.h;
      let roots, simple, lattice = false;
      if (t === "E" && n === 8) {
        const E = Lie.e8Lattice();
        roots = E.roots; simple = E.simple; lattice = true;
      } else {
        simple = Lie.simpleVectors(I.A);
        const pos = I.pos.map((p) => Lie.combine(p, simple));
        roots = pos.concat(pos.map((v) => v.map((x) => -x)));
      }
      const P = Lie.coxeterPlane(simple, h, m);
      const pts = roots.map((v) => [Lie.dot(v, P.u), Lie.dot(v, P.w)]);
      const rad = pts.map((p) => Math.hypot(p[0], p[1]));
      const radii = [];
      for (const r of rad) if (!radii.some((q) => Math.abs(q - r) < 1e-6 * (1 + r))) radii.push(r);
      radii.sort((a, b) => a - b);
      const ring = rad.map((r) => radii.findIndex((q) => Math.abs(q - r) < 1e-6 * (1 + r)));
      // Edges: pairs of roots at the smallest nonzero distance in the full space.
      let dmin = Infinity;
      const d2 = (a, b) => a.reduce((s, x, k) => s + (x - b[k]) ** 2, 0);
      for (let j = 1; j < roots.length; j++) dmin = Math.min(dmin, d2(roots[0], roots[j]));
      const edges = [];
      for (let i = 0; i < roots.length; i++) for (let j = i + 1; j < roots.length; j++) if (Math.abs(d2(roots[i], roots[j]) - dmin) < 1e-6) edges.push([i, j]);
      data = { I, h, roots, pts, ring, radii, edges, P, lattice };
      typeRow.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.k === cur.join("")));
      const planes = root.querySelector('[data-role="planes"]');
      const once = I.ex.filter((x) => I.ex.indexOf(x) === I.ex.lastIndexOf(x) && 2 * x !== h && x < h / 2);
      planes.innerHTML = once.length > 1 ? "plane: " + once.map((x) => `<button class="btn${x === m ? " on" : ""}" type="button" data-m="${x}">m = ${x}</button>`).join(" ") : "";
      planes.querySelectorAll("button").forEach((b) => { b.onclick = () => { m = +b.dataset.m; marked = null; rot = 0; build(); }; });
      readout();
      draw();
    }

    function readout() {
      const { I, h, roots, radii, ring, lattice } = data;
      const [t, n] = cur, counts = radii.map((_, k) => ring.filter((x) => x === k).length);
      const rows = radii.map((r, k) => `<td>${(r / radii[0]).toFixed(3)}</td>`).join("");
      const head = radii.map((_, k) => `<th style="color:var(${RING_VARS[k % 8]})">${k + 1}</th>`).join("");
      const sizes = counts.map((c) => `<td>${c}</td>`).join("");
      let txt = `<p>\\(${t}_${n}\\): ${roots.length} roots`;
      if (lattice) txt += ` (built from the lattice: 112 of type \\(\\pm e_i\\pm e_j\\) and 128 of type \\(\\tfrac12(\\pm1,\\dots,\\pm1)\\))`;
      txt += `. Coxeter number \\(h = ${h}\\), so \\(c\\) has order ${h} and turns the plane \\(m = ${m}\\) by \\(2\\pi\\cdot${m}/${h}\\); the roots form ${roots.length / h} orbits of size ${h} (\\(${roots.length} = ${roots.length / h}\\times${h}\\)).</p>
        <table class="center u13-rings"><tr><th>ring</th>${head}</tr><tr><th>points</th>${sizes}</tr><tr><th>radius / innermost</th>${rows}</tr></table>`;
      if (t === "E" && n === 8 && m === 1) txt += `<p class="u13-muted">These eight ratios are the masses of Zamolodchikov's eight particles (§13.7): \\(m_2/m_1 = 2\\cos\\frac{\\pi}{5}\\), the golden ratio.</p>`;
      out.innerHTML = txt;
      window.renderMath(out);
    }

    function resize() {
      const w = Math.min(root.clientWidth || 400, 560);
      size = Math.max(240, w);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = size * dpr; canvas.height = size * dpr;
      canvas.style.width = size + "px"; canvas.style.height = size + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function screen(k) {
      const { pts, radii } = data, s = (size / 2 - 14) / radii[radii.length - 1];
      const [x, y] = pts[k], c = Math.cos(rot), sn = Math.sin(rot);
      return [size / 2 + s * (c * x - sn * y), size / 2 - s * (sn * x + c * y)];
    }

    function draw() {
      if (!data) return;
      const css = window.cssVar;
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = css("--paper"); ctx.fillRect(0, 0, size, size);
      const S = data.roots.map((_, k) => screen(k));
      if (edgesBox.checked) {
        ctx.strokeStyle = css("--ink-3"); ctx.globalAlpha = data.edges.length > 2000 ? 0.13 : 0.3; ctx.lineWidth = 0.6;
        ctx.beginPath();
        for (const [i, j] of data.edges) { ctx.moveTo(S[i][0], S[i][1]); ctx.lineTo(S[j][0], S[j][1]); }
        ctx.stroke(); ctx.globalAlpha = 1;
      }
      // The orbit of the marked root under c.
      if (marked != null) {
        const ring = data.ring[marked], pts = [];
        let v = data.roots[marked];
        for (let k = 0; k < data.h; k++) { pts.push(data.roots.findIndex((r) => r.every((x, q) => Math.abs(x - v[q]) < 1e-6))); v = data.P.c(v); }
        ctx.strokeStyle = css(RING_VARS[ring % 8]); ctx.lineWidth = 1.6; ctx.beginPath();
        pts.forEach((k, q) => (q ? ctx.lineTo(S[k][0], S[k][1]) : ctx.moveTo(S[k][0], S[k][1])));
        ctx.closePath(); ctx.stroke();
      }
      const rpx = data.roots.length > 100 ? 3.2 : 4.5;
      data.roots.forEach((_, k) => {
        ctx.fillStyle = ringsBox.checked ? css(RING_VARS[data.ring[k] % 8]) : css("--ink-2");
        ctx.beginPath(); ctx.arc(S[k][0], S[k][1], rpx, 0, 2 * Math.PI); ctx.fill();
      });
      for (const k of [marked, hover]) {
        if (k == null) continue;
        ctx.strokeStyle = css("--ink"); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(S[k][0], S[k][1], rpx + 3.5, 0, 2 * Math.PI); ctx.stroke();
      }
    }

    function nearest(ev) {
      const b = canvas.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
      let best = null, bd = 12 * 12;
      data.roots.forEach((_, k) => { const [sx, sy] = screen(k), d = (sx - x) ** 2 + (sy - y) ** 2; if (d < bd) { bd = d; best = k; } });
      return { k: best, x, y };
    }
    function showTip(k, x, y) {
      if (k == null) { tip.hidden = true; return; }
      const v = data.roots[k];
      const desc = data.lattice ? describeE8(v) : "Σ kᵢαᵢ, k = (" + data.I.pos.concat(data.I.pos.map((p) => p.map((q) => -q)))[k].join(", ") + ")";
      tip.textContent = `${desc} · ring ${data.ring[k] + 1}, radius ${(Math.hypot(...data.pts[k]) / data.radii[0]).toFixed(3)}`;
      tip.hidden = false;
      tip.style.left = canvas.offsetLeft + Math.min(x + 12, size - 230) + "px"; tip.style.top = canvas.offsetTop + y + 14 + "px";
    }
    canvas.addEventListener("pointermove", (ev) => {
      if (ev.pointerType === "touch") return;
      const { k, x, y } = nearest(ev);
      if (k !== hover) { hover = k; draw(); }
      showTip(k, x, y);
    });
    canvas.addEventListener("pointerleave", () => { hover = null; tip.hidden = true; draw(); });
    canvas.addEventListener("pointerdown", (ev) => {
      const { k, x, y } = nearest(ev);
      marked = k === marked ? null : k;
      showTip(k, x, y);
      draw();
    });

    root.querySelector('[data-role="apply"]').onclick = () => {
      if (anim) return;
      const start = rot, target = rot + data.P.angle, t0 = performance.now(), dur = 700;
      const step = (now) => {
        const f = Math.min(1, (now - t0) / dur), e = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2;
        rot = start + (target - start) * e;
        draw();
        if (f < 1) anim = requestAnimationFrame(step);
        else {
          anim = null; rot = 0;
          if (marked != null) {
            const v = data.P.c(data.roots[marked]);
            marked = data.roots.findIndex((r) => r.every((x, q) => Math.abs(x - v[q]) < 1e-6));
          }
          draw();
        }
      };
      anim = requestAnimationFrame(step);
    };
    edgesBox.onchange = draw;
    ringsBox.onchange = draw;
    window.addEventListener("themechange", draw);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(root);
    else window.addEventListener("resize", resize);
    build();
    resize();
  };
})();


;

// Shared page behaviour: math rendering, sidebar, theme, exercises, quizzes, tools.
(function () {
  "use strict";
  const content = document.getElementById("content");
  // Single-file edition (npm run single): every page is a <section class="page" data-page="unit-NN.html">
  // inside #content, links between pages are in-document anchors (#unit-NN), and one page is shown at a
  // time; its math and tools are set up the first time it is shown.
  const single = !!content && "single" in content.dataset;
  const pageEls = single ? [...content.querySelectorAll(":scope > .page")] : content ? [content] : [];
  let page = single ? pageEls[0].dataset.page : location.pathname.split("/").pop() || "index.html";
  let shown = single ? null : content; // the page on screen
  const pageOf = (el) => (single ? el.closest(".page").dataset.page : page);
  const pageEl = (href) => pageEls.find((p) => (single ? p.dataset.page : page) === href);
  const url = (href) => (single ? "#" + href.replace(/\.html$/, "") : href);
  const store = {
    get(k) { try { return localStorage.getItem("sip:" + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("sip:" + k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem("sip:" + k); } catch (e) {} },
  };

  // ---------- math ----------
  const katexOptions = () => ({
    delimiters: [
      { left: "\\[", right: "\\]", display: true },
      { left: "\\(", right: "\\)", display: false },
    ],
    macros: Object.assign({}, window.BOOK_MACROS),
    throwOnError: false,
    trust: true,
    strict: "ignore",
    ignoredClasses: ["no-math"],
  });
  // Render TeX into an element (used by interactive tools).
  window.tex = function (src, el, display) {
    const html = window.katex.renderToString(src, Object.assign(katexOptions(), { displayMode: !!display }));
    if (el) el.innerHTML = html;
    return html;
  };
  window.renderMath = function (el) {
    if (window.renderMathInElement) window.renderMathInElement(el, katexOptions());
  };

  // ---------- theme ----------
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    store.set("theme", t);
    window.dispatchEvent(new Event("themechange"));
  }
  window.cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // ---------- sidebar ----------
  const pageLinks = new Map(); // page href -> sidebar <li>
  function setCurrent(href) {
    pageLinks.forEach((li, h) => {
      li.classList.toggle("open", h === href);
      li.firstChild.classList.toggle("current", h === href);
    });
    const li = pageLinks.get(href), nav = document.getElementById("sidebar");
    if (single && li && nav) {
      const t = li.offsetTop;
      if (t < nav.scrollTop + 40 || t > nav.scrollTop + nav.clientHeight - 120) nav.scrollTop = t - 120;
    }
  }
  function buildSidebar() {
    const toc = window.BOOK_TOC;
    const nav = document.createElement("nav");
    nav.id = "sidebar";
    const units = toc.parts.flatMap((p) => p.units);
    const link = (href, label, num) => {
      const a = document.createElement("a");
      a.href = url(href);
      a.dataset.page = href;
      if (single) a.onclick = () => document.body.classList.remove("menu-open");
      a.innerHTML = (num != null ? `<span class="num">${num}</span>` : "") + label;
      const done = store.get("total:" + href) ? countDone(href) + "/" + store.get("total:" + href) : "";
      if (done) a.innerHTML += `<span class="progress">${done}</span>`;
      return a;
    };
    nav.innerHTML = `<a class="book-title" href="${url(toc.front.href)}">${toc.title}</a>
      <div class="book-sub">${toc.subtitle}</div>
      <div class="tools"><button class="btn" id="theme-btn" type="button">◐ Theme</button></div>`;
    const ol = document.createElement("ol");
    const addItem = (a) => { const li = document.createElement("li"); li.appendChild(a); ol.appendChild(li); return li; };
    const addPage = (href, title, num) => {
      const li = addItem(link(href, title, num));
      const el = pageEl(href);
      if (el) li.appendChild(sectionList(el));
      pageLinks.set(href, li);
    };
    addPage(toc.front.href, toc.front.title);
    for (const part of toc.parts) {
      const g = document.createElement("li");
      g.className = "group";
      g.textContent = part.title;
      ol.appendChild(g);
      for (const u of part.units) {
        if (u.ready) {
          addPage(u.href, u.title, u.n);
        } else {
          const s = document.createElement("span");
          s.className = "soon";
          s.innerHTML = `<span class="num">${u.n}</span>${u.title}`;
          addItem(s);
        }
      }
    }
    const g = document.createElement("li");
    g.className = "group";
    g.textContent = "Back matter";
    ol.appendChild(g);
    addPage(toc.back.href, toc.back.title);
    nav.appendChild(ol);
    document.body.prepend(nav);
    setCurrent(page);

    const menu = document.createElement("button");
    menu.id = "menu-btn"; menu.className = "btn"; menu.type = "button"; menu.textContent = "☰ Contents";
    menu.onclick = () => document.body.classList.toggle("menu-open");
    document.body.prepend(menu);
    // On narrow screens the button floats over the text: slide it away while scrolling down.
    let lastY = window.scrollY;
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 8) return;
      menu.classList.toggle("away", y > lastY && y > 80 && !document.body.classList.contains("menu-open"));
      lastY = y;
    }, { passive: true });
    nav.querySelector("#theme-btn").onclick = () =>
      setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

    // Pager
    const ready = [toc.front, ...units.filter((u) => u.ready), toc.back];
    const lab = (u) => (u.n ? `Unit ${u.n} · ` : "") + u.title;
    for (const el of pageEls) {
      const i = ready.findIndex((u) => u.href === pageOf(el));
      if (i < 0) continue;
      const pager = document.createElement("div");
      pager.className = "pager";
      pager.innerHTML =
        (i > 0 ? `<a href="${url(ready[i - 1].href)}"><span class="lbl">← Previous</span>${lab(ready[i - 1])}</a>` : "<span></span>") +
        (i < ready.length - 1 ? `<a href="${url(ready[i + 1].href)}" style="text-align:right"><span class="lbl">Next →</span>${lab(ready[i + 1])}</a>` : "");
      el.appendChild(pager);
    }
  }

  function sectionList(el) {
    const ol = document.createElement("ol");
    ol.className = "sections";
    el.querySelectorAll("h2[id]").forEach((h) => {
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.dataset.short || h.textContent;
      a.onclick = () => document.body.classList.remove("menu-open");
      const li = document.createElement("li");
      li.appendChild(a);
      ol.appendChild(li);
    });
    return ol;
  }

  function scrollSpy() {
    const links = new Map([...document.querySelectorAll("#sidebar .sections a")].map((a) => [a.getAttribute("href").slice(1), a]));
    const update = () => {
      const heads = shown ? shown.querySelectorAll("h2[id]") : [];
      if (!heads.length) return;
      let cur = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top < 140) cur = h;
      links.forEach((a, id) => a.classList.toggle("active", id === cur.id));
    };
    document.addEventListener("scroll", update, { passive: true });
    update();
    return update;
  }

  // ---------- exercises ----------
  function countDone(href) {
    let n = 0;
    try {
      for (let k = 0; k < localStorage.length; k++) {
        const key = localStorage.key(k);
        if (key.startsWith("sip:done:" + href + "#")) n++;
      }
    } catch (e) {}
    return n;
  }
  function exercises() {
    const list = document.querySelectorAll(".exercise[id]");
    const totals = new Map();
    list.forEach((ex) => totals.set(pageOf(ex), (totals.get(pageOf(ex)) || 0) + 1));
    totals.forEach((n, p) => store.set("total:" + p, String(n)));
    list.forEach((ex) => {
      const title = ex.querySelector(".box-title");
      if (!title) return;
      const p = pageOf(ex);
      const key = "done:" + p + "#" + ex.id;
      const lab = document.createElement("label");
      lab.className = "done";
      lab.innerHTML = `<input type="checkbox"> done`;
      const box = lab.querySelector("input");
      box.checked = !!store.get(key);
      ex.classList.toggle("is-done", box.checked);
      box.onchange = () => {
        box.checked ? store.set(key, "1") : store.del(key);
        ex.classList.toggle("is-done", box.checked);
        const a = pageLinks.has(p) && pageLinks.get(p).firstChild;
        if (!a) return;
        let prog = a.querySelector(".progress");
        if (!prog) { prog = document.createElement("span"); prog.className = "progress"; a.appendChild(prog); }
        prog.textContent = countDone(p) + "/" + totals.get(p);
      };
      title.appendChild(lab);
    });
    // Wrap details bodies so they can be indented consistently.
    document.querySelectorAll("details.hint, details.solution, details.notation").forEach((d) => {
      if (d.querySelector(":scope > .inner")) return;
      const inner = document.createElement("div");
      inner.className = "inner";
      [...d.childNodes].forEach((n) => { if (n.nodeName !== "SUMMARY") inner.appendChild(n); });
      d.appendChild(inner);
    });
  }

  // ---------- quizzes ----------
  function quizzes() {
    document.querySelectorAll(".quiz .q").forEach((q) => {
      const ans = Number(q.dataset.answer);
      const opts = [...q.querySelectorAll("ol.opts > li")];
      opts.forEach((li, i) => {
        li.onclick = () => {
          opts.forEach((o) => o.classList.remove("right", "wrong"));
          li.classList.add(i === ans ? "right" : "wrong");
          if (i === ans) q.classList.add("answered");
        };
      });
    });
  }

  // ---------- tools ----------
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  function tools(root) {
    root.querySelectorAll("[data-tool]").forEach((el) => {
      const fn = window.BOOK_TOOLS[el.dataset.tool];
      if (!fn) { el.textContent = "Missing tool: " + el.dataset.tool; return; }
      try { fn(el); } catch (e) { console.error(e); el.textContent = "Tool failed to load: " + e.message; }
    });
  }

  function showTarget() {
    if (!location.hash) return;
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) { const d = t.closest("details"); if (d) d.open = true; t.scrollIntoView(); }
  }

  // ---------- single-file pages ----------
  function showPage(el) {
    if (el === shown) return;
    if (shown) shown.classList.remove("shown");
    el.classList.add("shown");
    shown = el;
    page = el.dataset.page;
    if (el.dataset.title) document.title = el.dataset.title;
    setCurrent(page);
    if (!el.dataset.built) {
      el.dataset.built = "";
      window.renderMath(el);
      tools(el);
    } else {
      window.dispatchEvent(new Event("resize")); // let tools re-measure after being hidden
    }
  }
  // Show the page holding the hash target. Back/forward restore the scroll position saved in history.state.
  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    const t = id ? document.getElementById(id) : null;
    const el = (t && t.closest("#content > .page")) || (id ? shown : null) || pageEls[0];
    showPage(el);
    const y = history.state && history.state.y;
    if (y != null) window.scrollTo(0, y);
    else if (t && t !== el && el.contains(t)) { const d = t.closest("details"); if (d) d.open = true; t.scrollIntoView(); }
    else window.scrollTo(0, 0);
    spy();
  }
  let spy = () => {};
  function paginate() {
    history.scrollRestoration = "manual";
    content.classList.add("paged");
    let timer;
    const save = () => { clearTimeout(timer); history.replaceState({ y: window.scrollY }, ""); };
    window.addEventListener("scroll", () => { clearTimeout(timer); timer = setTimeout(save, 250); }, { passive: true });
    document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest('a[href^="#"]')) save(); }, true);
    window.addEventListener("hashchange", route);
    route();
  }

  buildSidebar();
  exercises();
  quizzes();
  if (single) {
    paginate();
  } else {
    window.renderMath(content);
    tools(content || document);
  }
  spy = scrollSpy();
  if (!single) showTarget();
})();

