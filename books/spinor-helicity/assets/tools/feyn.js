// Tool "feyn": draws a Feynman diagram from a JSON spec in data-spec.
// { "w":220, "h":140, "n":{"a":[x,y],...},            nodes
//   "e":[["a","b","g","label",side,color], ...],        edges: g gluon, p photon, f fermion (arrow a->b),
//                                                       side = +1 or -1 (which side the label sits), color optional
//                                                       s scalar (dashed), l plain line, m momentum arrow
//   "t":[["text",x,y,"anchor"], ...],                   free labels (italic serif; ^ and _ become raised/lowered)
//   "dot":["v",...], "blob":[["v",r,"text"],...] }
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  function richText(el, s) {
    // "1^-" -> 1 with raised minus; "p_1" -> lowered 1; plain otherwise.
    const parts = s.match(/[\^_](\{[^}]*\}|.)|[^\^_]+/g) || [];
    for (const p of parts) {
      if (p[0] === "^" || p[0] === "_") {
        const txt = p.slice(1).replace(/^\{|\}$/g, "").replace(/-/g, "−");
        mk("tspan", { "baseline-shift": p[0] === "^" ? "super" : "sub", "font-size": "70%" }, el).textContent = txt;
      } else {
        mk("tspan", {}, el).textContent = p.replace(/-/g, "−");
      }
    }
  }
  function path(a, b, type) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const pts = [];
    if (type === "g") {
      const k = Math.max(2, Math.round(L / 9)), A = L / (2 * Math.PI * k), B = 4.2;
      const N = k * 24;
      for (let i = 0; i <= N; i++) {
        const th = (2 * Math.PI * k * i) / N;
        const along = A * th - B * 0.9 * Math.sin(th) * (i === 0 || i === N ? 0 : 1);
        const perp = B * (1 - Math.cos(th)) * 0.9 - 0;
        pts.push([a[0] + ux * along + nx * perp, a[1] + uy * along + ny * perp]);
      }
    } else if (type === "p") {
      const k = Math.max(2, Math.round(L / 8)), N = k * 16;
      for (let i = 0; i <= N; i++) {
        const t = i / N, perp = 3.5 * Math.sin(2 * Math.PI * k * t);
        pts.push([a[0] + dx * t + nx * perp, a[1] + dy * t + ny * perp]);
      }
    } else {
      pts.push(a, b);
    }
    return "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L");
  }
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  window.BOOK_TOOLS.feyn = function (el) {
    const spec = JSON.parse(el.dataset.spec);
    const W = spec.w || 220, H = spec.h || 140;
    const svg = mk("svg", { viewBox: `0 0 ${W} ${H}`, width: W * (spec.scale || 1), height: H * (spec.scale || 1), role: "img" });
    svg.style.maxWidth = "100%";
    const N = spec.n || {};
    const line = "var(--ink-2)";
    const defs = mk("defs", {}, svg);
    const id = "ar" + Math.random().toString(36).slice(2, 8);
    const m = mk("marker", { id, viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    mk("path", { d: "M0,1 L9,5 L0,9 z", fill: line }, m);
    for (const [from, to, type, label, side, color] of spec.e || []) {
      const a = N[from], b = N[to];
      const stroke = color ? `var(--${color})` : line;
      const attrs = { d: path(a, b, type), fill: "none", stroke, "stroke-width": type === "g" ? 1.3 : 1.6, "stroke-linecap": "round" };
      if (type === "s") attrs["stroke-dasharray"] = "5 4";
      mk("path", attrs, svg);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      if (type === "f" || type === "m") {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const off = type === "m" ? 10 * (side || 1) : 0;
        const ax = mx + nx * off, ay = my + ny * off, h = type === "m" ? 10 : 0.01;
        if (type === "m") {
          mk("path", { d: `M${ax - dx / L * h},${ay - dy / L * h} L${ax + dx / L * h},${ay + dy / L * h}`, stroke: line, "stroke-width": 1.1, "marker-end": `url(#${id})`, fill: "none" }, svg);
        } else {
          mk("path", { d: `M${mx - dx / L * 4},${my - dy / L * 4} L${mx + dx / L * 2},${my + dy / L * 2}`, stroke: stroke, "stroke-width": 1.6, "marker-end": `url(#${id})`, fill: "none" }, svg);
        }
      }
      if (label) {
        const s = (side || 1) * (type === "g" ? 14 : type === "m" ? 20 : 11);
        const t = mk("text", { x: (a[0] + b[0]) / 2 + nx * s, y: (a[1] + b[1]) / 2 + ny * s + 4, "text-anchor": "middle", class: "serif", "font-size": 13, fill: "var(--ink)" }, svg);
        richText(t, label);
      }
    }
    for (const [v, r, text, fill] of spec.blob || []) {
      mk("circle", { cx: N[v][0], cy: N[v][1], r, fill: fill ? `var(--${fill})` : "var(--shade)", stroke: line, "stroke-width": 1.4 }, svg);
      if (text) {
        const t = mk("text", { x: N[v][0], y: N[v][1] + 5, "text-anchor": "middle", class: "serif", "font-size": 14, fill: "var(--ink)" }, svg);
        richText(t, text);
      }
    }
    for (const v of spec.dot || []) mk("circle", { cx: N[v][0], cy: N[v][1], r: 2.6, fill: line }, svg);
    for (const [text, x, y, anchor] of spec.t || []) {
      const t = mk("text", { x, y, "text-anchor": anchor || "middle", class: "serif", "font-size": 14, fill: "var(--ink)" }, svg);
      richText(t, text);
    }
    el.innerHTML = "";
    el.appendChild(svg);
    el.style.display = "inline-block";
    el.style.margin = "0.3rem 0.6rem";
  };
})();
