/* Keep comparisons independent of the search, reading list and blended taxonomy tags. */
(function (root) {
  "use strict";

  const LIMIT = 4;
  const STORE = "embodied-ai-comparison-v1";
  const keyOf = (p) => p.arxiv_id || [p.year, p.venue, p.title].join("::");
  const copy = {
    en: {
      compare: "Compare", selected: "Selected", title: "Paper comparison", close: "Close", clear: "Clear all",
      remove: "Remove", more: "Add papers", limit: "Compare up to four papers. Remove one to add another.",
      one: "Choose another paper to compare. You can switch searches and filters.",
      none: "Choose Compare beside two to four papers, even across different searches.",
      note: "Each column uses its own source record. A dash indicates missing metadata.",
      local: "This selection is only available until you reload.",
      differences: "Differences only", abstracts: "Show abstracts", download: "Export Markdown",
      date: "Venue / date", links: "Sources", authors: "Authors", path: "Research area", evidence: "Classification evidence",
      abstract: "Abstract", selectedLabel: "Selected papers", scroll: "Scroll sideways to see more papers",
    },
    zh: {
      compare: "对比", selected: "已选", title: "论文对比", close: "关闭", clear: "清空对比",
      remove: "移除", more: "继续选论文", limit: "最多对比 4 篇，请先移除一篇。",
      one: "再选一篇即可对比，切换搜索词或筛选条件后仍会保留已选论文。",
      none: "点击论文旁的「对比」选择 2 至 4 篇，可以跨搜索结果选择。",
      note: "每列只使用该篇论文对应来源的记录。「—」表示未提供该项信息。",
      local: "浏览器无法保存选择，刷新后将清空。",
      differences: "只看差异", abstracts: "显示原文摘要", download: "导出 Markdown",
      date: "来源与日期", links: "原文与出处", authors: "作者", path: "研究方向与子领域", evidence: "分类依据",
      abstract: "原文摘要", selectedLabel: "已选论文", scroll: "左右滑动查看更多论文",
    },
  };

  // Resolve stored identities against both raw corpora, including records hidden by title deduplication.
  function makeSelection(records, stored) {
    const index = new Map(records.map((p) => [keyOf(p), p]));
    const keys = new Set();
    try {
      const values = JSON.parse(stored);
      if (Array.isArray(values)) {
        for (const key of values) {
          if (index.has(key)) keys.add(key);
          if (keys.size === LIMIT) break;
        }
      }
    } catch (_) { /* A damaged local preference should not block the catalog. */ }
    return {
      get size() { return keys.size; },
      has: (key) => keys.has(key),
      entries: () => Array.from(keys, (key) => index.get(key)),
      serialize: () => JSON.stringify([...keys]),
      clear: () => keys.clear(),
      toggle(key) {
        if (keys.delete(key)) return true;
        if (!index.has(key) || keys.size >= LIMIT) return false;
        keys.add(key);
        return true;
      },
    };
  }

  // Build one matrix for the dialog and its Markdown export. Only compare the displayed metadata.
  function matrix(records, api, { differences, abstracts }) {
    const { label, facetName, trackName, subcategoryName, specialtyName, sourceName, fields } = api;
    const t = copy[api.language()];
    const rows = [];
    function add(title, read) {
      const cells = records.map((p) => read(p) || "—");
      if (!differences || new Set(cells).size > 1) rows.push({ title, cells });
    }
    add(t.date, (p) => p.source_type === "arxiv" ? "arXiv · " + (p.published || p.year) :
      [p.venue, p.year, sourceName(p.source_type)].join(" · "));
    add(label("specialty"), (p) => specialtyName(p.track, p.subcategory, p.specialty));
    for (const field of fields) {
      add(label(field), (p) => (p[field] || []).map((tag) => facetName(field, tag)).sort().join(" · "));
    }
    add(t.path, (p) => [trackName(p.track), subcategoryName(p.track, p.subcategory)].join(" › "));
    add(label("classification_status"), (p) => label(p.classification_status) +
      (p.subcategory_status === "provisional" ? " · " + label("provisionalParent") : ""));
    add(t.evidence, (p) => p.primary_evidence || p.taxonomy_evidence);
    add(t.authors, (p) => (p.authors || []).join(", "));
    if (abstracts) add(t.abstract, (p) => p.abstract);
    return rows;
  }

  function links(p, label) {
    return [[label("paper"), p.paper_url], [label("source"), p.official_url], [label("pdf"), p.pdf_url], [label("code"), p.code_url]]
      .filter(([, url], i, all) => /^https?:\/\//i.test(url) && all.findIndex((item) => item[1] === url) === i);
  }

  function markdown(records, rows, api) {
    const t = copy[api.language()];
    const escape = (text) => String(text).replace(/[\\|`*_[\]<>]/g, "\\$&").replace(/[\r\n]+/g, " ");
    const row = (cells) => "| " + cells.join(" | ") + " |";
    return [
      "# " + t.title + " · " + api.updated, "", t.note, "",
      row([api.label("paper"), ...records.map((p) => escape(p.title))]),
      row(Array(records.length + 1).fill("---")),
      row([t.links, ...records.map((p) => links(p, api.label).map(([name, url]) => "[" + name + "](<" + url.replace(/[<>|\s]/g, encodeURIComponent) + ">)").join(" · "))]),
      ...rows.map(({ title, cells }) => row([title, ...cells.map(escape)])), "",
    ].join("\n");
  }

  function mount(api) {
    const openButton = document.querySelector("#open-comparison");
    if (!openButton) return null;
    const { escapeHtml: esc, label } = api;
    const selection = makeSelection(api.records, api.readSetting(STORE));
    let stored = true;
    const t = () => copy[api.language()];
    const floating = document.createElement("button");
    floating.type = "button";
    floating.id = "comparison-dock";
    floating.setAttribute("aria-haspopup", "dialog");
    floating.setAttribute("aria-live", "polite");
    const dialog = document.createElement("dialog");
    dialog.id = "paper-comparison";
    dialog.setAttribute("aria-labelledby", "comparison-heading");
    document.body.append(floating, dialog);

    const icon = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.5" y="2.5" width="5" height="11" rx="1"/><rect x="9.5" y="2.5" width="5" height="11" rx="1"/></svg>';
    function renderActions() {
      const count = selection.size;
      openButton.disabled = false;
      openButton.innerHTML = icon + t().compare + '<strong>' + count + '</strong>';
      openButton.title = count === 0 ? t().none : t().title;
      floating.innerHTML = icon + t().compare + ' <strong>' + count + ' / ' + LIMIT + '</strong>';
      floating.hidden = !count;
    }

    function rowButton(paper) {
      const key = keyOf(paper);
      const selected = selection.has(key);
      return `<button type="button" class="compare-paper" aria-label="${t().compare} · ${esc(paper.title)}" aria-pressed="${selected}" data-compare-key="${esc(key)}">${selected ? "✓ " + t().selected : "+ " + t().compare}</button>`;
    }

    function sync() {
      stored = api.saveSetting(STORE, selection.serialize());
      renderActions();
      for (const button of document.querySelectorAll("[data-compare-key]")) {
        const active = selection.has(button.dataset.compareKey);
        button.setAttribute("aria-pressed", String(active));
        button.textContent = active ? "✓ " + t().selected : "+ " + t().compare;
      }
    }

    function renderTable() {
      const papers = selection.entries();
      const rows = matrix(papers, api, {
        differences: dialog.querySelector("#comparison-differences").checked,
        abstracts: dialog.querySelector("#comparison-abstracts").checked,
      });
      const table = dialog.querySelector("table");
      table.style.setProperty("--comparison-count", papers.length);
      table.innerHTML = `<thead><tr><th scope="col">${label("paper")}</th>${papers.map((p, i) =>
        `<th scope="col"><div class="comparison-column"><span>0${i + 1}</span>
          <button type="button" data-remove="${i}" aria-label="${t().remove} · ${esc(p.title)}">${t().remove} ×</button></div>
          <a href="${esc(p.paper_url)}" target="_blank" rel="noopener">${esc(p.title)}</a></th>`
      ).join("")}</tr></thead><tbody>
      <tr><th scope="row">${t().links}</th>${papers.map((p) =>
        `<td class="comparison-links">${links(p, label).map(([name, url]) =>
          `<a href="${esc(url)}" target="_blank" rel="noopener">${name} ↗</a>`).join("")}</td>`
      ).join("")}</tr>
      ${rows.map(({ title, cells }) => `<tr><th scope="row">${esc(title)}</th>${cells.map((v) =>
        `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody>`;
      updateHint();
      const download = dialog.querySelector("[data-download]");
      if (download) download.onclick = () => api.downloadFile("paper-comparison.md", markdown(papers, rows, api), "text/markdown;charset=utf-8");
    }

    function updateHint() {
      const viewport = dialog.querySelector(".comparison-viewport");
      if (dialog.open && viewport) dialog.querySelector(".comparison-hint").hidden = viewport.scrollWidth <= viewport.clientWidth;
    }
    window.addEventListener("resize", updateHint);
    function show() {
      const count = selection.size;
      const canCompare = count >= 2;
      const message = canCompare ? t().note : count ? t().one : t().none;
      const differences = canCompare && dialog.querySelector("#comparison-differences")?.checked;
      const abstracts = dialog.querySelector("#comparison-abstracts")?.checked;
      dialog.innerHTML = `<header><div><h2 id="comparison-heading">${t().title} <span>${count} / ${LIMIT}</span></h2>
        <p>${message}${stored ? "" : " " + t().local}</p></div>
        <button type="button" data-close autofocus aria-label="${t().close}">×</button></header>
        ${count ? `<div class="comparison-tools">
          <label><input type="checkbox" id="comparison-differences" ${differences ? "checked" : ""} ${canCompare ? "" : "disabled"}>${t().differences}</label>
          <label><input type="checkbox" id="comparison-abstracts" ${abstracts ? "checked" : ""}>${t().abstracts}</label>
          <span class="comparison-hint" hidden>${t().scroll} →</span></div>
          <div class="comparison-viewport" role="region" aria-label="${t().selectedLabel}" tabindex="0"><table aria-label="${t().title}"></table></div>` : ""}
        <footer>${count ? `<button type="button" data-clear>${t().clear}</button>` : ""}
        <button type="button" data-close>${t().more}</button>
        ${canCompare ? `<button type="button" data-download>${t().download}</button>` : ""}</footer>`;
      if (!dialog.open) dialog.showModal();
      if (count) renderTable();
    }
    openButton.addEventListener("click", show);
    floating.addEventListener("click", show);
    document.querySelector("#paper-grid").addEventListener("click", (event) => {
      const button = event.target.closest("[data-compare-key]");
      if (!button) return;
      if (!selection.toggle(button.dataset.compareKey)) return api.showToast(t().limit);
      sync();
      if (!stored) api.showToast(t().local);
      else if (selection.size === 1 && selection.has(button.dataset.compareKey)) api.showToast(t().one);
    });
    dialog.addEventListener("change", renderTable);
    dialog.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-close")) return dialog.close();
      if (button.hasAttribute("data-clear")) selection.clear();
      else if (button.hasAttribute("data-remove")) selection.toggle(keyOf(selection.entries()[Number(button.dataset.remove)]));
      else return;
      sync();
      if (!selection.size) {
        dialog.close();
        openButton.focus();
      } else {
        const next = Math.min(Number(button.dataset.remove), selection.size - 1);
        show();
        dialog.querySelector(`[data-remove="${next}"]`).focus();
      }
    });
    return { rowButton, renderActions };
  }

  const api = { mount, makeSelection, keyOf, matrix, markdown };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PaperComparison = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
