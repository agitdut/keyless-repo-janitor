// Demo-mode seed (used until the GitHub connector gateway is wired).
// Same shape as the GitHub issues API so the rules engine cannot tell.
const now = Date.now(), d = n => new Date(now - n * 86400000).toISOString();
module.exports = [
  { number: 1, state: "open", title: "Login page crashes on empty password", body: "Steps...", labels: [{ name: "bug" }], updated_at: d(2) },
  { number: 2, state: "open", title: "Login page crashes with empty password", body: "Same as 1?", labels: [], updated_at: d(1) },
  { number: 3, state: "open", title: "Add dark mode to settings", body: "Nice to have", labels: [], updated_at: d(40) },
  { number: 4, state: "open", title: "Fix typo in README", body: "", labels: [], updated_at: d(3), pull_request: { url: "x" } },
  { number: 5, state: "open", title: "Upgrade dependencies", body: "Bumps everything, tests pass.", labels: [{ name: "chore" }], updated_at: d(1), pull_request: { url: "x" } },
  { number: 6, state: "closed", title: "Old resolved thing", body: "", labels: [], updated_at: d(90) },
];
