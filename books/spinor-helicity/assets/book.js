// Shared page behaviour: math rendering, sidebar, theme, exercises, quizzes, tools.
(function () {
  "use strict";
  const page = window.SHF_PAGE || location.pathname.split("/").pop() || "index.html";
  const store = {
    get(k) { try { return localStorage.getItem("shf:" + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("shf:" + k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem("shf:" + k); } catch (e) {} },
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
  // Keep punctuation that follows inline math on the same line as the math.
  function gluePunctuation(el) {
    el.querySelectorAll(".katex:not(.katex-display .katex)").forEach((k) => {
      // auto-render wraps each formula in a bare <span>; glue that wrapper, not the .katex inside it
      if (k.parentNode.tagName === "SPAN" && !k.parentNode.className && k.parentNode.childNodes.length === 1) k = k.parentNode;
      const t = k.nextSibling;
      if (!t || t.nodeType !== 3 || k.parentNode.classList.contains("mglue")) return;
      const m = /^[.,;:!?)\]’”]+/.exec(t.data);
      if (!m) return;
      const span = document.createElement("span");
      span.className = "mglue";
      k.parentNode.insertBefore(span, k);
      span.appendChild(k);
      span.appendChild(document.createTextNode(m[0]));
      t.data = t.data.slice(m[0].length);
    });
  }
  window.renderMath = function (el) {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(el, katexOptions());
    gluePunctuation(el);
  };

  // ---------- theme ----------
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    store.set("theme", t);
    window.dispatchEvent(new Event("themechange"));
  }
  window.cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // ---------- sidebar ----------
  function buildSidebar() {
    const toc = window.BOOK_TOC;
    const nav = document.createElement("nav");
    nav.id = "sidebar";
    const units = toc.parts.flatMap((p) => p.units);
    const link = (href, label, num) => {
      const a = document.createElement("a");
      a.href = href;
      if (href === page) a.className = "current";
      a.innerHTML = (num != null ? `<span class="num">${num}</span>` : "") + label;
      const done = store.get("total:" + href) ? countDone(href) + "/" + store.get("total:" + href) : "";
      if (done) a.innerHTML += `<span class="progress">${done}</span>`;
      return a;
    };
    nav.innerHTML = `<a class="book-title" href="${toc.front.href}">${toc.title}</a>
      <div class="book-sub">${toc.subtitle}</div>
      <div class="tools"><button class="btn" id="theme-btn" type="button">◐ Theme</button></div>`;
    const ol = document.createElement("ol");
    const addItem = (a) => { const li = document.createElement("li"); li.appendChild(a); ol.appendChild(li); return li; };
    const li0 = addItem(link(toc.front.href, toc.front.title));
    if (page === toc.front.href) li0.appendChild(sectionList());
    for (const part of toc.parts) {
      const g = document.createElement("li");
      g.className = "group";
      g.textContent = part.title;
      ol.appendChild(g);
      for (const u of part.units) {
        if (u.ready) {
          const li = addItem(link(u.href, u.title, u.n));
          if (u.href === page) li.appendChild(sectionList());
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
    const liB = addItem(link(toc.back.href, toc.back.title));
    if (page === toc.back.href) liB.appendChild(sectionList());
    nav.appendChild(ol);
    document.body.prepend(nav);

    const menu = document.createElement("button");
    menu.id = "menu-btn"; menu.className = "btn"; menu.type = "button"; menu.textContent = "☰ Contents";
    menu.onclick = () => document.body.classList.toggle("menu-open");
    document.body.prepend(menu);
    nav.querySelector("#theme-btn").onclick = () =>
      setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

    // Pager
    const ready = [toc.front, ...units.filter((u) => u.ready), toc.back];
    const i = ready.findIndex((u) => u.href === page);
    const content = document.getElementById("content");
    if (i >= 0 && content) {
      const pager = document.createElement("div");
      pager.className = "pager";
      const lab = (u) => (u.n ? `Unit ${u.n} · ` : "") + u.title;
      pager.innerHTML =
        (i > 0 ? `<a href="${ready[i - 1].href}"><span class="lbl">← Previous</span>${lab(ready[i - 1])}</a>` : "<span></span>") +
        (i < ready.length - 1 ? `<a href="${ready[i + 1].href}" style="text-align:right"><span class="lbl">Next →</span>${lab(ready[i + 1])}</a>` : "");
      content.appendChild(pager);
    }
  }

  function sectionList() {
    const ol = document.createElement("ol");
    ol.className = "sections";
    document.querySelectorAll("#content h2[id]").forEach((h) => {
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
    const heads = [...document.querySelectorAll("#content h2[id]")];
    const links = new Map([...document.querySelectorAll("#sidebar .sections a")].map((a) => [a.getAttribute("href").slice(1), a]));
    if (!heads.length) return;
    const update = () => {
      let cur = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top < 140) cur = h;
      links.forEach((a, id) => a.classList.toggle("active", id === cur.id));
    };
    document.addEventListener("scroll", update, { passive: true });
    update();
  }

  // ---------- exercises ----------
  function countDone(href) {
    let n = 0;
    try {
      for (let k = 0; k < localStorage.length; k++) {
        const key = localStorage.key(k);
        if (key.startsWith("shf:done:" + href + "#")) n++;
      }
    } catch (e) {}
    return n;
  }
  function exercises() {
    const list = document.querySelectorAll(".exercise[id]");
    if (list.length) store.set("total:" + page, String(list.length));
    list.forEach((ex) => {
      const title = ex.querySelector(".box-title");
      if (!title) return;
      const key = "done:" + page + "#" + ex.id;
      const lab = document.createElement("label");
      lab.className = "done";
      lab.innerHTML = `<input type="checkbox"> done`;
      const box = lab.querySelector("input");
      box.checked = !!store.get(key);
      ex.classList.toggle("is-done", box.checked);
      box.onchange = () => {
        box.checked ? store.set(key, "1") : store.del(key);
        ex.classList.toggle("is-done", box.checked);
        const prog = document.querySelector("#sidebar a.current .progress");
        if (prog) prog.textContent = countDone(page) + "/" + list.length;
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

  // ---------- fill-in blanks: <span class="blank">\(answer\)</span> is hidden until clicked ----------
  function blanks() {
    document.querySelectorAll(".blank").forEach((b) => {
      b.title = "click to reveal";
      b.tabIndex = 0;
      const toggle = () => b.classList.toggle("shown");
      b.onclick = toggle;
      b.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } };
    });
    document.querySelectorAll(".derive").forEach((box) => {
      if (!box.querySelector(".blank")) return;
      const title = box.querySelector(".box-title");
      if (!title) return;
      const btn = document.createElement("button");
      btn.className = "btn reveal-all";
      btn.textContent = "reveal all";
      btn.onclick = () => {
        const all = [...box.querySelectorAll(".blank")];
        const show = all.some((b) => !b.classList.contains("shown"));
        all.forEach((b) => b.classList.toggle("shown", show));
        btn.textContent = show ? "hide all" : "reveal all";
      };
      title.appendChild(btn);
    });
  }

  // ---------- narrow screens ----------
  // Tables scroll sideways inside their own box; an inline formula that cannot break to fit its
  // line (no top-level = or +) scrolls inside its own box instead of widening the page.
  function wrapTables() {
    document.querySelectorAll("#content table").forEach((t) => {
      if (t.parentElement.classList.contains("table-wrap") || t.closest(".tool")) return;
      const w = document.createElement("div");
      w.className = "table-wrap";
      t.replaceWith(w);
      w.appendChild(t);
    });
  }
  function fitInlineMath() {
    const content = document.getElementById("content");
    if (!content) return;
    content.querySelectorAll(".katex.too-wide").forEach((k) => k.classList.remove("too-wide"));
    const wide = [];
    content.querySelectorAll(".katex").forEach((k) => {
      if (k.closest(".katex-display, .tool, .table-wrap")) return;
      const box = k.parentElement.closest("p, li, td, th, dd, div, figcaption, summary");
      if (!box) return;
      const cs = getComputedStyle(box);
      const right = box.getBoundingClientRect().right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
      if (k.getBoundingClientRect().right > right + 1) wide.push(k);
    });
    wide.forEach((k) => k.classList.add("too-wide"));
  }

  // ---------- tools ----------
  window.BOOK_TOOLS = window.BOOK_TOOLS || {};
  function tools() {
    document.querySelectorAll("[data-tool]").forEach((el) => {
      const fn = window.BOOK_TOOLS[el.dataset.tool];
      if (!fn) { el.textContent = "Missing tool: " + el.dataset.tool; return; }
      try { fn(el); } catch (e) { console.error(e); el.textContent = "Tool failed to load: " + e.message; }
    });
  }

  buildSidebar();
  exercises();
  quizzes();
  blanks();
  wrapTables();
  window.renderMath(document.getElementById("content"));
  tools();
  fitInlineMath();
  let fitT;
  window.addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(fitInlineMath, 200); });
  if (document.fonts) document.fonts.ready.then(fitInlineMath);
  scrollSpy();
  const hash = window.SHF_PAGE ? window.SHF_HASH : location.hash;
  if (hash) {
    const t = document.getElementById(hash.slice(1));
    if (t) { const d = t.closest("details"); if (d) d.open = true; t.scrollIntoView(); }
  }
})();
