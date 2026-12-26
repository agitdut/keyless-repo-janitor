// Deterministic janitor rules. No LLM, no randomness: same input, same brief.
const DAY = 86400000;

function tokens(title) {
  return new Set(String(title || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2));
}
function similarity(a, b) {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return 0;
  let hit = 0; for (const t of A) if (B.has(t)) hit++;
  return hit / (A.size + B.size - hit);
}

// items: GitHub issues API shape (PRs have .pull_request). now: ms epoch.
function buildBrief(items, now = Date.now()) {
  const open = items.filter(i => i.state === "open");
  const queue = [];
  for (const i of open) {
    const isPR = Boolean(i.pull_request);
    const ageDays = Math.floor((now - Date.parse(i.updated_at)) / DAY);
    if (ageDays > 14) queue.push({ id: `stale-${i.number}`, kind: "stale", number: i.number, title: i.title,
      reason: `No activity for ${ageDays} days`, action: { type: "comment", body: "Friendly janitor ping: is this still relevant? Reply to keep it open." } });
    if (isPR && !(i.body || "").trim()) queue.push({ id: `nodesc-${i.number}`, kind: "pr-no-description", number: i.number, title: i.title,
      reason: "Pull request has no description", action: { type: "comment", body: "Janitor note: please add a short description so reviewers know what this changes." } });
    if (!isPR && !(i.labels || []).length) queue.push({ id: `nolabel-${i.number}`, kind: "issue-no-label", number: i.number, title: i.title,
      reason: "Issue has no labels", action: { type: "label", labels: ["needs-triage"] } });
  }
  const issues = open.filter(i => !i.pull_request);
  for (let a = 0; a < issues.length; a++) for (let b = a + 1; b < issues.length; b++) {
    const s = similarity(issues[a].title, issues[b].title);
    if (s >= 0.6) {
      const [keep, dup] = issues[a].number < issues[b].number ? [issues[a], issues[b]] : [issues[b], issues[a]];
      queue.push({ id: `dup-${dup.number}`, kind: "duplicate", number: dup.number, title: dup.title,
        reason: `Title ${(s * 100).toFixed(0)}% similar to #${keep.number} "${keep.title}"`,
        action: { type: "close-duplicate", keep: keep.number, body: `Closing as duplicate of #${keep.number}. Janitor action approved by the repo owner.` } });
    }
  }
  return queue.sort((x, y) => x.number - y.number || x.kind.localeCompare(y.kind));
}
module.exports = { buildBrief, similarity };
