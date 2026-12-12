const test = require("node:test");
const assert = require("node:assert/strict");
const { keyOf, makeSelection, matrix, markdown } = require("../assets/comparison.js");

const paper = {
  venue: "CoRL", year: 2025, title: "A | B <object>", track: "Hands", subcategory: "Retargeting",
  specialty: "Contact", method_tags: ["Flow", "Optimization"], classification_status: "reviewed",
  primary_evidence: "Title and abstract", paper_url: "https://example.org/paper",
  official_url: "https://example.org/venue", source_type: "publisher",
};
const preprint = {
  ...paper, venue: "arXiv", arxiv_id: "2501.10000", authors: ["E. Lee"], abstract: "data\n| evidence",
  paper_url: "https://arxiv.org/abs/2501.10000", official_url: "https://arxiv.org/abs/2501.10000",
  published: "2025-01-13", source_type: "arxiv", subcategory_status: "provisional",
  method_tags: ["Optimization", "Flow"], data_tags: ["Robot log"],
};
const api = {
  label: (value) => value, sourceName: (value) => value, trackName: (value) => value,
  facetName: (_, value) => value, subcategoryName: (_, value) => value, specialtyName: (_, __, value) => value,
  language: () => "zh", fields: ["method_tags", "data_tags"], updated: "2025-01-31",
};

test("comparison preserves layer identity across filters and restores raw records in order", () => {
  const records = [paper, preprint];
  const selection = makeSelection(records, "invalid");
  assert.equal(selection.size, 0);
  assert(selection.toggle(keyOf(preprint)));
  assert(selection.toggle(keyOf(paper)));
  const restored = makeSelection(records, selection.serialize());
  assert.deepEqual(restored.entries(), [preprint, paper]);
  assert(restored.toggle(keyOf(preprint)));
  assert.deepEqual(restored.entries(), [paper]);
  restored.clear();
  assert.equal(restored.serialize(), "[]");
});

test("comparison rejects missing records and applies the selection limit on clicks and reloads", () => {
  const records = Array.from({ length: 5 }, (_, i) => ({ ...paper, title: String(i) }));
  const selection = makeSelection(records, JSON.stringify(["missing", keyOf(records[0]), ...records.map(keyOf)]));
  assert.deepEqual(selection.entries(), records.slice(0, 4));
  assert.equal(selection.toggle("missing"), false);
  assert.equal(selection.toggle(keyOf(records[4])), false);
  assert(selection.toggle(keyOf(records[2])));
  assert(selection.toggle(keyOf(records[4])));
  assert.deepEqual(selection.entries(), [records[0], records[1], records[3], records[4]]);
});

test("differences ignore tag order and do not fill missing methods, authors or abstracts", () => {
  const rows = matrix([paper, preprint], api, { differences: true, abstracts: false });
  const cells = (name) => rows.find((row) => row.title === name)?.cells;
  assert.equal(cells("method_tags"), undefined);
  assert.equal(cells("原文摘要"), undefined);
  assert.deepEqual(cells("作者"), ["—", "E. Lee"]);
  assert.deepEqual(cells("data_tags"), ["—", "Robot log"]);
  assert.match(cells("classification_status")[1], /provisionalParent/);
  assert.deepEqual(cells("来源与日期"), ["CoRL · 2025 · publisher", "arXiv · 2025-01-13"]);
});

test("comparison export matches the chosen rows and escapes Markdown table content", () => {
  const records = [paper, preprint];
  const rows = matrix(records, api, { abstracts: true });
  const text = markdown(records, rows, api);
  assert(text.includes("论文对比 · 2025-01-31"));
  assert(text.includes("A \\| B \\<object\\>"));
  assert(text.includes("原文摘要 | — | data \\| evidence"));
  assert(text.includes(paper.official_url));
  assert.equal(text.split(preprint.official_url).length, 2);
  const english = { ...api, language: () => "en" };
  assert.match(markdown(records, matrix(records, english, {}), english), /Paper comparison/);
});
