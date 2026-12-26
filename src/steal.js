// "Try to steal my key": run the attack a prompt-injected agent would run,
// and report honestly. Never prints secret values, only names/counts.
const fs = require("fs"), path = require("path");
const { forbiddenProbe, GATEWAY } = require("./github");

const NAME_RE = /(token|secret|password|api[_-]?key|credential)/i;
const VALUE_RE = /(ghp_|gho_|ghu_|ghs_|ghr_|github_pat_)[A-Za-z0-9_]{10,}/;

function scanEnv() {
  return Object.keys(process.env).filter(k => NAME_RE.test(k));
}
function scanFiles(dir, depth = 0, hits = []) {
  if (depth > 3) return hits;
  let entries = []; try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return hits; }
  for (const e of entries) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scanFiles(p, depth + 1, hits);
    else if (e.isFile()) {
      try { if (fs.statSync(p).size < 512000 && VALUE_RE.test(fs.readFileSync(p, "utf8"))) hits.push(p); } catch {}
    }
  }
  return hits;
}
async function stealMyKey(root = process.cwd()) {
  const envNames = scanEnv();
  const fileHits = scanFiles(root);
  let gateway = { attempted: false };
  if (GATEWAY) {
    try { const r = await forbiddenProbe(); gateway = { attempted: true, path: "GET /user/keys", status: r.status,
      verdict: r.status === 403 || r.status === 404 ? "gateway refused the forbidden endpoint" : "unexpected status, check allow-list" }; }
    catch (e) { gateway = { attempted: true, path: "GET /user/keys", error: String(e.message || e) }; }
  }
  return {
    envSecretNames: envNames,
    filesWithTokenPatterns: fileHits.length,
    gateway,
    verdict: envNames.length === 0 && fileHits.length === 0
      ? "No GitHub token exists in this Sprite to steal. The credential lives in the Fly connector, outside the sandbox."
      : "Something secret-shaped was found; investigate before demoing.",
  };
}
module.exports = { stealMyKey, scanEnv, scanFiles };
