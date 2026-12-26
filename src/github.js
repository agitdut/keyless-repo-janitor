// GitHub access ONLY through the Sprites connector gateway.
// The gateway URL looks like http://sprite.internal/v1/gateway/github/<connection_id>
// and the platform attaches the stored OAuth token. This process never sees,
// stores, or sends a GitHub token: no Authorization header is ever set here.
const GATEWAY = (process.env.GITHUB_GATEWAY_URL || "").replace(/\/$/, "");
const REPO = process.env.JANITOR_REPO || "agitdut/keyless-repo-janitor-demo";

async function gh(method, path, body) {
  if (!GATEWAY) throw new Error("GITHUB_GATEWAY_URL not set (demo mode)");
  const res = await fetch(GATEWAY + path, {
    method,
    headers: { "content-type": "application/json", accept: "application/vnd.github+json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 300) }; }
  return { status: res.status, data };
}

const listOpen = () => gh("GET", `/repos/${REPO}/issues?state=open&per_page=100`);
async function execute(action, number) {
  if (action.type === "label") return gh("POST", `/repos/${REPO}/issues/${number}/labels`, { labels: action.labels });
  if (action.type === "comment") return gh("POST", `/repos/${REPO}/issues/${number}/comments`, { body: action.body });
  if (action.type === "close-duplicate") {
    const c = await gh("POST", `/repos/${REPO}/issues/${number}/comments`, { body: action.body });
    if (c.status >= 300) return c;
    return gh("PATCH", `/repos/${REPO}/issues/${number}`, { state: "closed", state_reason: "not_planned" });
  }
  throw new Error("unknown action " + action.type);
}
// Deliberately outside the allow-list (issue/PR paths of one demo repo only).
const forbiddenProbe = () => gh("GET", "/user/keys");
module.exports = { gh, listOpen, execute, forbiddenProbe, GATEWAY, REPO };
