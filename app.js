(() => {
  const DATA_URL = "data/resume-data.json";
  const DEFAULT_CATEGORY = "全部";
  const SVG_NS = "http://www.w3.org/2000/svg";

  const state = {
    data: null,
    activeCategory: DEFAULT_CATEGORY,
    activeProjectId: null,
    activeImageIndex: 0
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs = {}, text) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function isSafeHref(url) {
    if (!url || typeof url !== "string") return false;
    return url.startsWith("https://") || url.startsWith("http://") || url.startsWith("mailto:");
  }

  function isSafeAsset(src) {
    return typeof src === "string" && src.startsWith("assets/") && !src.includes("..");
  }

  function buildAuditFunnelSvg() {
    const svg = svgEl("svg", {
      viewBox: "0 0 640 240",
      class: "funnel-svg",
      role: "img",
      "aria-label": "AI 审核与质检双插件四层架构示意图"
    });

    const defs = svgEl("defs");
    const grid = svgEl("pattern", {
      id: "arch-grid",
      width: "32",
      height: "32",
      patternUnits: "userSpaceOnUse"
    });
    grid.appendChild(svgEl("path", {
      d: "M 32 0 L 0 0 0 32",
      fill: "none",
      stroke: "rgba(243,240,232,0.04)",
      "stroke-width": "1"
    }));
    defs.appendChild(grid);
    svg.appendChild(defs);

    svg.appendChild(svgEl("rect", { width: "640", height: "240", fill: "url(#arch-grid)" }));

    const nodes = [
      { x: 24, y: 58, w: 124, h: 98, top: "输入层", title: "54 条规范", sub: "字段本机脱敏", accent: false },
      { x: 178, y: 58, w: 132, h: 98, top: "本地快筛", title: "0-API 拦截", sub: "7 天结果缓存", accent: false },
      { x: 340, y: 58, w: 130, h: 98, top: "推理复核", title: "上下文推理", sub: "人工改审回查", accent: false },
      { x: 500, y: 58, w: 118, h: 98, top: "双端门禁", title: "3,888 对照", sub: "0 异常交付", accent: true }
    ];

    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const x1 = a.x + a.w;
      const x2 = b.x;
      const midY = a.y + a.h / 2;
      svg.appendChild(svgEl("line", {
        x1, y1: midY, x2: x2 - 4, y2: midY,
        stroke: i === 2 ? "#D2B27E" : "rgba(243,240,232,0.28)",
        "stroke-width": "1.5"
      }));
      svg.appendChild(svgEl("polygon", {
        points: `${x2 - 6},${midY - 4} ${x2},${midY} ${x2 - 6},${midY + 4}`,
        fill: i === 2 ? "#D2B27E" : "rgba(243,240,232,0.45)"
      }));
    }

    for (const n of nodes) {
      svg.appendChild(svgEl("rect", {
        x: n.x, y: n.y, width: n.w, height: n.h, rx: "8",
        fill: n.accent ? "rgba(210,178,126,0.12)" : "#15181F",
        stroke: n.accent ? "rgba(210,178,126,0.65)" : "rgba(243,240,232,0.16)",
        "stroke-width": "1.2"
      }));
      svg.appendChild(svgEl("text", {
        x: n.x + 14, y: n.y + 26,
        fill: n.accent ? "#D2B27E" : "#8B8880",
        "font-size": "12",
        "font-weight": "500"
      }, n.top));
      svg.appendChild(svgEl("text", {
        x: n.x + 14, y: n.y + 56,
        fill: "#F3F0E8",
        "font-size": "16",
        "font-weight": "700"
      }, n.title));
      svg.appendChild(svgEl("text", {
        x: n.x + 14, y: n.y + 80,
        fill: n.accent ? "#E2C595" : "#ABA79E",
        "font-size": "12",
        "font-weight": "500"
      }, n.sub));
    }

    // Bottom status bar
    svg.appendChild(svgEl("line", {
      x1: "24", y1: "184", x2: "618", y2: "184",
      stroke: "rgba(243,240,232,0.09)",
      "stroke-width": "1"
    }));
    svg.appendChild(svgEl("text", {
      x: "24", y: "208",
      fill: "#ABA79E",
      "font-size": "12.5"
    }, "审核端 164 项测试  ·  质检端 177 项测试  ·  个人敏感信息不出本机"));
    svg.appendChild(svgEl("text", {
      x: "618", y: "208",
      "text-anchor": "end",
      fill: "#D2B27E",
      "font-size": "12.5",
      "font-weight": "600"
    }, "双端架构"));

    return svg;
  }

  function buildCapabilityIcon(name) {
    const svg = svgEl("svg", {
      viewBox: "0 0 24 24",
      class: "cap-icon",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });
    if (name === "layers") {
      svg.appendChild(svgEl("path", { d: "M12 3l9 4.5-9 4.5-9-4.5L12 3z" }));
      svg.appendChild(svgEl("path", { d: "M3 12l9 4.5 9-4.5" }));
      svg.appendChild(svgEl("path", { d: "M3 16.5l9 4.5 9-4.5" }));
    } else if (name === "workflow") {
      svg.appendChild(svgEl("rect", { x: "3", y: "4", width: "6", height: "6", rx: "1" }));
      svg.appendChild(svgEl("rect", { x: "15", y: "4", width: "6", height: "6", rx: "1" }));
      svg.appendChild(svgEl("rect", { x: "9", y: "14", width: "6", height: "6", rx: "1" }));
      svg.appendChild(svgEl("path", { d: "M9 7h6M12 10v4" }));
    } else if (name === "cube") {
      svg.appendChild(svgEl("path", { d: "M12 2l9 5v10l-9 5-9-5V7l9-5z" }));
      svg.appendChild(svgEl("path", { d: "M3 7l9 5 9-5M12 12v10" }));
    } else {
      svg.appendChild(svgEl("path", { d: "M12 3l8 3.5v5.5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6.5L12 3z" }));
      svg.appendChild(svgEl("path", { d: "M9 12l2 2 4-4" }));
    }
    return svg;
  }

  function renderProfile(data) {
    const { profile, meta } = data;
    document.getElementById("profile-name").textContent = profile.name;
    document.getElementById("profile-role").textContent = profile.role;
    document.getElementById("profile-headline").textContent = profile.headline;
    document.getElementById("profile-summary").textContent = profile.summary;

    const avatarEl = document.getElementById("profile-avatar");
    if (avatarEl) {
      const av = profile.avatar;
      if (av && isSafeAsset(av.src)) {
        avatarEl.src = av.src;
        avatarEl.alt = av.alt || `${profile.name}证件照`;
        avatarEl.hidden = false;
      } else {
        avatarEl.hidden = true;
      }
    }

    const updatedEl = document.getElementById("updated-meta");
    if (updatedEl && meta && meta.lastUpdated) {
      updatedEl.textContent = `数据更新于 ${meta.lastUpdated}`;
    }

    const factsList = document.getElementById("profile-facts");
    factsList.textContent = "";
    for (const fact of profile.facts || []) {
      const row = el("div", "fact-row");
      row.appendChild(el("dt", "", fact.label));
      const dd = el("dd");
      if (fact.href && isSafeHref(fact.href)) {
        const link = el("a", "", fact.value);
        link.href = fact.href;
        if (fact.href.startsWith("https://") || fact.href.startsWith("http://")) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        dd.appendChild(link);
      } else {
        dd.appendChild(el("span", "", fact.value));
      }
      if (fact.copyable) {
        const copyBtn = el("button", "copy-link", "复制");
        copyBtn.type = "button";
        copyBtn.setAttribute("aria-label", `复制${fact.label}`);
        copyBtn.addEventListener("click", () => handleCopy(fact.value, copyBtn));
        dd.appendChild(copyBtn);
      }
      row.appendChild(dd);
      factsList.appendChild(row);
    }
  }

  async function handleCopy(text, button) {
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "true");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
    }
    button.textContent = ok ? "已复制" : "请手动复制";
    window.clearTimeout(button._resetTimer);
    button._resetTimer = window.setTimeout(() => {
      button.textContent = "复制";
    }, 1800);
  }

  function renderTabs(categories) {
    const container = document.getElementById("category-tabs");
    container.textContent = "";
    for (const cat of categories) {
      const btn = el("button", "", cat);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat === state.activeCategory));
      btn.addEventListener("click", () => {
        if (state.activeCategory === cat) return;
        state.activeCategory = cat;
        renderTabs(categories);
        renderProjects(state.data.projects);
      });
      container.appendChild(btn);
    }
  }

  function getVisibleProjects(projects) {
    if (state.activeCategory === DEFAULT_CATEGORY) return projects;
    return projects.filter((p) => p.category === state.activeCategory);
  }

  function buildCardMedia(proj) {
    const media = el("div", "card-media");
    if (proj.visualMode === "svg-funnel") {
      media.classList.add("is-schematic");
      media.appendChild(buildAuditFunnelSvg());
      return media;
    }

    const cover = Array.isArray(proj.images) && proj.images[0] ? proj.images[0] : null;
    if (!cover || !isSafeAsset(cover.src)) {
      return media;
    }

    if (proj.visualMode === "portrait-frame") {
      media.classList.add("is-portrait-stage");
      const bezel = el("div", "portrait-bezel");
      const img = document.createElement("img");
      img.src = cover.src;
      img.alt = cover.alt || proj.title;
      bezel.appendChild(img);
      media.appendChild(bezel);
      return media;
    }

    if (proj.id === "blender-mcp-3d") {
      media.classList.add("is-mecha");
    }
    const img = document.createElement("img");
    img.src = cover.src;
    img.alt = cover.alt || proj.title;
    media.appendChild(img);
    return media;
  }

  function renderProjects(projects) {
    const grid = document.getElementById("project-grid");
    grid.textContent = "";
    const isFiltered = state.activeCategory !== DEFAULT_CATEGORY;
    grid.classList.toggle("is-filtered", isFiltered);

    const visible = getVisibleProjects(projects);
    for (const proj of visible) {
      const spanClass =
        !isFiltered && proj.bentoSpan === "wide"
          ? "bento-card span-wide"
          : !isFiltered && proj.bentoSpan === "tall"
            ? "bento-card span-tall"
            : "bento-card";

      const card = el("article", spanClass);
      card.dataset.projectId = proj.id;
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", `查看项目详情：${proj.title}`);

      card.appendChild(buildCardMedia(proj));

      const body = el("div", "card-body");
      body.appendChild(el("p", "card-meta", `${proj.period} · ${proj.category}`));
      body.appendChild(el("h3", "card-title", proj.title));
      body.appendChild(el("p", "card-summary", proj.summary));
      body.appendChild(el("p", "card-metrics", proj.metricsLine));
      body.appendChild(el("p", "card-stack", proj.stackLine));

      // Print-only full dossier for clean 2-page A4 PDF export
      const printDossier = el("div", "print-dossier");
      for (const [heading, text] of [
        ["解决的问题", proj.problem],
        ["实现与架构", proj.architecture],
        ["验证与结果", proj.verification]
      ]) {
        const block = el("div", "dossier-block");
        block.appendChild(el("h4", "", heading));
        block.appendChild(el("p", "", text));
        printDossier.appendChild(block);
      }
      body.appendChild(printDossier);

      const foot = el("div", "card-foot");
      foot.appendChild(el("span", "card-meta", proj.status));
      const action = el("span", "card-action", "查看详情 →");
      foot.appendChild(action);
      body.appendChild(foot);

      card.appendChild(body);

      card.addEventListener("click", () => openProjectModal(proj.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProjectModal(proj.id);
        }
      });

      grid.appendChild(card);
    }
  }

  function renderModalStage(proj) {
    const stage = document.getElementById("modal-stage");
    const switcher = document.getElementById("modal-switcher");
    const caption = document.getElementById("modal-caption");
    stage.textContent = "";
    stage.className = "modal-stage";
    switcher.textContent = "";

    if (proj.visualMode === "svg-funnel") {
      stage.classList.add("is-schematic");
      stage.appendChild(buildAuditFunnelSvg());
      switcher.hidden = true;
      caption.hidden = false;
      caption.textContent = "本地 0-API 规则与 7 天缓存优先消化确定性判断，降低调用开销并保证个人字段不出本机。";
      return;
    }

    const images = Array.isArray(proj.images) ? proj.images.filter((i) => isSafeAsset(i.src)) : [];
    if (images.length === 0) {
      switcher.hidden = true;
      caption.hidden = true;
      return;
    }

    const idx = Math.min(state.activeImageIndex, images.length - 1);
    const current = images[idx];

    if (proj.visualMode === "portrait-frame") {
      stage.classList.add("is-portrait");
    }
    const img = document.createElement("img");
    img.src = current.src;
    img.alt = current.alt || proj.title;
    stage.appendChild(img);

    if (current.caption) {
      caption.hidden = false;
      caption.textContent = current.caption;
    } else {
      caption.hidden = true;
    }

    if (images.length > 1) {
      switcher.hidden = false;
      images.forEach((item, i) => {
        const tab = el("button", "", item.label || `视角 ${i + 1}`);
        tab.type = "button";
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", String(i === idx));
        tab.addEventListener("click", () => {
          state.activeImageIndex = i;
          renderModalStage(proj);
        });
        switcher.appendChild(tab);
      });
    } else {
      switcher.hidden = true;
    }
  }

  function populateModal(proj) {
    document.getElementById("modal-meta").textContent = `${proj.period} · ${proj.category}`;
    document.getElementById("modal-title").textContent = proj.title;
    document.getElementById("modal-metrics").textContent = proj.metricsLine;
    document.getElementById("modal-stack").textContent = proj.stackLine;
    document.getElementById("modal-status").textContent = `当前状态：${proj.status}`;

    const demoLink = document.getElementById("modal-demo");
    if (proj.demoUrl && isSafeHref(proj.demoUrl)) {
      demoLink.hidden = false;
      demoLink.href = proj.demoUrl;
      demoLink.textContent = `${proj.demoLabel || "查看在线演示"} →`;
    } else {
      demoLink.hidden = true;
    }

    const dossier = document.getElementById("modal-dossier");
    dossier.textContent = "";
    for (const [heading, text] of [
      ["解决的问题", proj.problem],
      ["实现与架构", proj.architecture],
      ["验证与结果", proj.verification]
    ]) {
      const block = el("div", "dossier-block");
      block.appendChild(el("h4", "", heading));
      block.appendChild(el("p", "", text));
      dossier.appendChild(block);
    }

    renderModalStage(proj);
  }

  function openProjectModal(projectId) {
    if (!state.data) return;
    const proj = state.data.projects.find((p) => p.id === projectId);
    if (!proj) return;
    state.activeProjectId = projectId;
    state.activeImageIndex = 0;
    populateModal(proj);

    const dialog = document.getElementById("project-modal");
    document.body.classList.add("modal-open");
    if (!dialog.open) dialog.showModal();
  }

  function stepModal(delta) {
    if (!state.data || !state.activeProjectId) return;
    const list = getVisibleProjects(state.data.projects);
    const currIdx = list.findIndex((p) => p.id === state.activeProjectId);
    if (currIdx === -1) return;
    const nextIdx = (currIdx + delta + list.length) % list.length;
    state.activeProjectId = list[nextIdx].id;
    state.activeImageIndex = 0;
    populateModal(list[nextIdx]);
  }

  function renderCapabilities(items) {
    const grid = document.getElementById("capabilities-grid");
    grid.textContent = "";
    for (const item of items || []) {
      const plate = el("div", "cap-plate");
      const head = el("div", "cap-head");
      head.appendChild(buildCapabilityIcon(item.icon));
      head.appendChild(el("h3", "", item.title));
      plate.appendChild(head);
      plate.appendChild(el("p", "", item.description));
      grid.appendChild(plate);
    }
  }

  function renderApproach(items) {
    const panel = document.getElementById("approach-grid");
    panel.textContent = "";
    for (const item of items || []) {
      const cell = el("div", "approach-cell");
      cell.appendChild(el("h3", "", item.title));
      cell.appendChild(el("p", "", item.description));
      panel.appendChild(cell);
    }
  }

  function bindGlobalEvents() {
    const header = document.getElementById("site-header");
    const brandMark = header ? header.querySelector(".brand-mark") : null;
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      const showBrand = window.scrollY > 110;
      header.classList.toggle("show-brand", showBrand);
      if (brandMark) {
        brandMark.tabIndex = showBrand ? 0 : -1;
        brandMark.setAttribute("aria-hidden", String(!showBrand));
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const printBtn = document.getElementById("print-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    const dialog = document.getElementById("project-modal");
    if (dialog) {
      dialog.addEventListener("close", () => {
        document.body.classList.remove("modal-open");
      });
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });
      document.getElementById("modal-close").addEventListener("click", () => dialog.close());
      document.getElementById("modal-prev").addEventListener("click", () => stepModal(-1));
      document.getElementById("modal-next").addEventListener("click", () => stepModal(1));
      window.addEventListener("keydown", (e) => {
        if (!dialog.open) return;
        if (e.key === "ArrowLeft") stepModal(-1);
        if (e.key === "ArrowRight") stepModal(1);
      });
    }
  }

  async function init() {
    bindGlobalEvents();
    try {
      const res = await fetch(DATA_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.data = data;

      renderProfile(data);
      renderTabs(data.categories || [DEFAULT_CATEGORY]);
      renderProjects(data.projects || []);
      renderCapabilities(data.capabilities);
      renderApproach(data.approach);

      const footerCopy = document.getElementById("footer-copy");
      if (footerCopy && data.meta && data.meta.lastUpdated) {
        footerCopy.textContent = `周炜琦 · AI 应用开发与工作流工程 · 最近更新 ${data.meta.lastUpdated}`;
      }
    } catch (err) {
      const errorEl = document.getElementById("load-error");
      if (errorEl) {
        errorEl.hidden = false;
        errorEl.textContent = `简历数据加载失败（${err.message}），请刷新重试。`;
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
