(() => {
  const DATA_URL = "data/resume-data.json";
  const DEFAULT_CATEGORY = "全部";

  const state = {
    data: null,
    activeCategory: DEFAULT_CATEGORY,
    openIds: new Set(["ai-audit-suite"])
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function isSafeHref(url) {
    if (!url || typeof url !== "string") return false;
    return url.startsWith("https://") || url.startsWith("http://") || url.startsWith("mailto:");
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
      if (av && typeof av.src === "string" && av.src.startsWith("assets/") && !av.src.includes("..")) {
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

  function syncExpandAllButton(visibleProjects) {
    const btn = document.getElementById("expand-all-btn");
    if (!btn) return;
    const allOpen = visibleProjects.length > 0 && visibleProjects.every((p) => state.openIds.has(p.id));
    btn.textContent = allOpen ? "收起详情" : "全部展开";
    btn.setAttribute("aria-pressed", String(allOpen));
  }

  function renderProjects(projects) {
    const list = document.getElementById("project-list");
    list.textContent = "";
    const visible = getVisibleProjects(projects);

    for (const proj of visible) {
      const isOpen = state.openIds.has(proj.id);
      const article = el("article", isOpen ? "project-item is-open" : "project-item");
      article.dataset.projectId = proj.id;

      const trigger = el("button", "project-trigger");
      trigger.type = "button";
      trigger.setAttribute("aria-expanded", String(isOpen));
      trigger.setAttribute("aria-controls", `detail-${proj.id}`);

      const metaCol = el("div", "project-meta-col");
      metaCol.appendChild(el("span", "", proj.period));
      metaCol.appendChild(el("span", "project-category-text", proj.category));

      const mainCol = el("div", "project-main-col");
      mainCol.appendChild(el("h3", "project-title", proj.title));
      mainCol.appendChild(el("p", "project-summary", proj.summary));
      mainCol.appendChild(el("p", "project-metrics", proj.metricsLine));
      mainCol.appendChild(el("p", "project-stack", proj.stackLine));

      const actionCol = el("div", "project-action-col");
      const toggleLabel = el("span", "", isOpen ? "收起" : "详情");
      const chevron = el("span", "project-chevron");
      chevron.setAttribute("aria-hidden", "true");
      actionCol.appendChild(toggleLabel);
      actionCol.appendChild(chevron);

      trigger.appendChild(metaCol);
      trigger.appendChild(mainCol);
      trigger.appendChild(actionCol);

      const detail = el("div", "project-detail");
      detail.id = `detail-${proj.id}`;
      detail.hidden = !isOpen;

      const dossier = el("div", "dossier-grid");
      const rows = el("div", "dossier-rows");

      const sections = [
        ["解决的问题", proj.problem],
        ["实现与架构", proj.architecture],
        ["验证与结果", proj.verification]
      ];
      for (const [heading, text] of sections) {
        const block = el("div", "dossier-block");
        block.appendChild(el("h4", "", heading));
        block.appendChild(el("p", "", text));
        rows.appendChild(block);
      }
      dossier.appendChild(rows);

      if (Array.isArray(proj.images) && proj.images.length > 0) {
        const mediaClass = proj.images.length === 1 ? "dossier-media is-single" : "dossier-media";
        const media = el("div", mediaClass);
        for (const imgInfo of proj.images) {
          const fig = el("figure", "media-figure");
          const img = document.createElement("img");
          img.src = imgInfo.src;
          img.alt = imgInfo.alt || proj.title;
          img.loading = "lazy";
          fig.appendChild(img);
          if (imgInfo.caption) {
            fig.appendChild(el("figcaption", "", imgInfo.caption));
          }
          media.appendChild(fig);
        }
        dossier.appendChild(media);
      }

      const foot = el("div", "dossier-foot");
      foot.appendChild(el("span", "dossier-status", `当前状态：${proj.status}`));
      if (proj.demoUrl && isSafeHref(proj.demoUrl)) {
        const demoLink = el("a", "demo-link", proj.demoLabel || "查看在线演示");
        demoLink.href = proj.demoUrl;
        demoLink.target = "_blank";
        demoLink.rel = "noopener noreferrer";
        foot.appendChild(demoLink);
      }
      dossier.appendChild(foot);
      detail.appendChild(dossier);

      trigger.addEventListener("click", () => {
        const nowOpen = !state.openIds.has(proj.id);
        if (nowOpen) {
          state.openIds.add(proj.id);
        } else {
          state.openIds.delete(proj.id);
        }
        article.classList.toggle("is-open", nowOpen);
        trigger.setAttribute("aria-expanded", String(nowOpen));
        toggleLabel.textContent = nowOpen ? "收起" : "详情";
        detail.hidden = !nowOpen;
        syncExpandAllButton(visible);
      });

      article.appendChild(trigger);
      article.appendChild(detail);
      list.appendChild(article);
    }

    syncExpandAllButton(visible);
  }

  function renderInfoGrid(containerId, items) {
    const grid = document.getElementById(containerId);
    grid.textContent = "";
    for (const item of items || []) {
      const cell = el("div", "info-cell");
      cell.appendChild(el("h3", "", item.title));
      cell.appendChild(el("p", "", item.description));
      grid.appendChild(cell);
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

    const expandAllBtn = document.getElementById("expand-all-btn");
    if (expandAllBtn) {
      expandAllBtn.addEventListener("click", () => {
        if (!state.data) return;
        const visible = getVisibleProjects(state.data.projects);
        const allOpen = visible.every((p) => state.openIds.has(p.id));
        if (allOpen) {
          for (const p of visible) state.openIds.delete(p.id);
        } else {
          for (const p of visible) state.openIds.add(p.id);
        }
        renderProjects(state.data.projects);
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
      renderInfoGrid("capabilities-grid", data.capabilities);
      renderInfoGrid("approach-grid", data.approach);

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
