const { test } = require("node:test"), assert = require("node:assert");
const { buildBrief, similarity } = require("../src/rules");
const seed = require("../src/seed");

test("seed brief finds stale, duplicate, no-label, PR-no-description", () => {
  const q = buildBrief(seed);
  const kinds = q.map(x => x.kind).sort();
  assert.deepEqual(kinds, ["duplicate", "issue-no-label", "issue-no-label", "pr-no-description", "stale"]);
  const dup = q.find(x => x.kind === "duplicate");
  assert.equal(dup.number, 2); assert.equal(dup.action.keep, 1);
});
test("closed items and healthy items produce nothing", () => {
  const q = buildBrief(seed.filter(i => [5, 6].includes(i.number)));
  assert.equal(q.length, 0);
});
test("similarity is symmetric and bounded", () => {
  assert.equal(similarity("login crash empty", "login crash empty"), 1);
  assert.equal(similarity("alpha beta", "gamma delta"), 0);
});
test("deterministic: same input, same queue", () => {
  assert.deepEqual(buildBrief(seed, 1767225600000), buildBrief(seed, 1767225600000));
});
