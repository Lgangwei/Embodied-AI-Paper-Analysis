/* Progressive UI for the real catalog. Filter state and URL stay in app.js. */
window.WorkbenchUI = (() => {
  const fieldNames = ["corpus", "year", "venue", "track", "subcategory", "specialty", "source"];
  const text = (zh, en) => state.language === "zh" ? zh : en;
  const button = (label, fn) => {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    control.addEventListener("click", fn);
    return control;
  };
  const results = () => {
    $("#results").focus({ preventScroll: true });
    $("#results").scrollIntoView({ block: "start" });
  };
  function filters(open) {
    $("#mobile-filters").setAttribute("aria-expanded", String(open));
    $("#filter-panel").classList.toggle("is-open", open);
  }
  function apply() {
    state.visible = PAGE_SIZE;
    $("#paper-search").value = state.query;
    renderFilters();
    renderPapers();
    updateUrl();
  }
  function remove(field) {
    if (field === "query") state.query = "";
    else {
      state[field] = "all";
      if (field === "track") state.subcategory = "all";
      if (["track", "subcategory"].includes(field)) state.specialty = "all";
    }
    apply();
    $("#active-filters button")?.focus({ preventScroll: true });
  }
  function activeLabel(field) {
    const value = state[field];
    if (field === "corpus") return label(value === "conference" ? "conference" : "recentArxiv");
    if (field === "source") return sourceName(value);
    if (field === "track") return trackName(value);
    if (field === "subcategory") return subcategoryName(state.track, value);
    if (field === "specialty") return specialtyName(state.track, state.subcategory, value);
    if (facetFields.includes(field)) return facetName(field, value);
    return value;
  }
  function renderChips() {
    const active = [...fieldNames, ...facetFields].filter(field => state[field] !== "all");
    if (state.query.trim()) active.unshift("query");
    const chips = active.map(field => {
      const name = activeLabel(field);
      const chip = button(name + " ×", () => remove(field));
      chip.setAttribute("aria-label", text("移除筛选 ", "Remove filter ") + name);
      return chip;
    });
    if (active.length > 1) chips.push(button(label("reset"), clearFilters));
    $("#active-filters").replaceChildren(...chips);
    for (const quick of document.querySelectorAll("[data-quick]")) {
      quick.setAttribute("aria-pressed", String(state[quick.dataset.quick] === quick.dataset.value));
    }
  }
  const yearCounts = new WeakMap();
  function chart() {
    // Show all years for this source, even when the selected year has no matches.
    const source = basePapers();
    if (!yearCounts.has(source)) yearCounts.set(source, [...counts(source, "year")].sort(([a],[b]) => a - b));
    const series = yearCounts.get(source);
    const max = Math.max(1, ...series.map(([, value]) => value));
    const bars = series.map(([year, count]) => {
      const selected = String(year) === String(state.year);
      const bar = button("", () => {
        state.year = selected ? "all" : String(year);
        apply();
        $("#year-chart [data-year='" + year + "']")?.focus({ preventScroll: true });
      });
      bar.dataset.year = year;
      bar.setAttribute("aria-pressed", String(selected));
      bar.setAttribute("aria-label", year + " · " + number(count) + " " + label("papers"));
      bar.title = text("按年份筛选，再点取消", "Filter by year. Select again to clear.");
      bar.innerHTML = "<strong>" + number(count) + "</strong><i></i><span>" + year + "</span>";
      bar.style.setProperty("--height", count * 100 / max + "%");
      return bar;
    });
    $("#year-chart").replaceChildren(...bars);
    $("#year-chart").setAttribute("aria-label", text("按来源层统计，点击年份筛选", "Source totals by year, select to filter"));
    $(".year-copy span").textContent = label(state.corpus === "all" ? "researchRecords" :
      state.corpus === "conference" ? "conferencePapers" : "recentArxiv");
    $("#paper-count").textContent = number(source.length);
  }
  function init() {
    $("#load-status").hidden = true;
    $("#paper-form").inert = false;
    $(".workbench-toolbar").inert = false;
    $("#paper-search").disabled = false;
    $("#paper-form").addEventListener("submit", e => { e.preventDefault(); filters(false); results(); });
    $("#mobile-filters").addEventListener("click", e => filters(e.currentTarget.getAttribute("aria-expanded") !== "true"));
    $("#close-filters").addEventListener("click", () => { filters(false); results(); });
    document.querySelector(".quick-topics").addEventListener("click", e => {
      const control = e.target.closest("[data-quick]");
      if (!control) return;
      const { quick, value } = control.dataset;
      if (state[quick] === value) { remove(quick); return; }
      // Presets start a new search. Use the facet controls to combine constraints.
      resetFacets();
      Object.assign(state, Object.fromEntries(fieldNames.map(field => [field, "all"])),
        { view: "all", query: "", [quick]: value });
      filters(false);
      apply();
    });
    $("#filter-panel").addEventListener("click", e => {
      const chip = e.target.closest("[data-filter]");
      if (chip) requestAnimationFrame(() => {
        const active = $("#filter-panel [data-filter='" + chip.dataset.filter + "'][aria-pressed='true']");
        active?.focus({ preventScroll: true });
      });
    });
  }
  function render(items) {
    chart();
    renderChips();
    $("#close-filters").textContent = label("showResults") + " · " + number(items.length);
    $("#paper-search").setAttribute("aria-label", label("searchPlaceholder"));
    $("#header-saved").setAttribute("aria-label", label("readingList") + " " + state.saved.size);
    $(".course-link").href = "https://lgangwei.github.io/Embodied-AI-Zero-to-Hero/" + text("index_cn/", "");
  }
  return { init, render };
})();
