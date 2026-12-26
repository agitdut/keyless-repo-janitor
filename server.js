// Keyless Repo Janitor — personal agent for Fly Hack-mas.
// Node stdlib only. Runs on a Fly Sprite; wakes per HTTP request.
// State persists in state.json on the Sprite disk (survives sleep/restart).
const http = require("http"), fs = require("fs"), path = require("path");
const { buildBrief } = require("./src/rules");
const gh = require("./src/github");
const { stealMyKey } = require("./src/steal");
const seed = require("./src/seed");

const STATE = path.join(__dirname, "state.json");
let state = { queue: [], history: [] };
try { state = JSON.parse(fs.readFileSync(STATE, "utf8")); } catch {}
const save = () => fs.writeFileSync(STATE, JSON.stringify(state, null, 2));
const demo = !gh.GATEWAY;

async function runBrief() {
  let items, source;
  if (demo) { items = seed; source = "demo seed (connector not wired yet)"; }
  else {
    const r = await gh.listOpen();
    if (r.status !== 200) throw new Error(`gateway list issues -> ${r.status}`);
    items = r.data; source = `GitHub via Sprites connector gateway (${gh.REPO})`;
  }
  const decided = new Set(state.history.map(h => h.id));
  state.queue = buildBrief(items).filter(q => !decided.has(q.id));
  save();
  return { source, queue: state.queue };
}

async function decide(id, decision) {
  const item = state.queue.find(q => q.id === id);
  if (!item) throw new Error("not in queue: " + id);
  let result = "rejected, nothing executed";
  if (decision === "approve") {
    if (demo) result = "approved (demo mode: would execute via connector gateway)";
    else { const r = await gh.execute(item.action, item.number); result = `executed via gateway -> HTTP ${r.status}`; }
  }
  state.queue = state.queue.filter(q => q.id !== id);
  state.history.push({ ...item, decision, result, at: new Date().toISOString() });
  save();
  return { item, result };
}

const page = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");
const send = (res, code, body, type = "application/json") => { res.writeHead(code, { "content-type": type }); res.end(typeof body === "string" ? body : JSON.stringify(body)); };

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (url.pathname === "/") return send(res, 200, page, "text/html");
    if (url.pathname === "/api/state") return send(res, 200, { demo, repo: gh.REPO, ...state });
    if (url.pathname === "/api/run" && req.method === "POST") return send(res, 200, await runBrief());
    if (url.pathname === "/api/steal" && req.method === "POST") return send(res, 200, await stealMyKey(__dirname));
    if (url.pathname === "/api/decide" && req.method === "POST") {
      let raw = ""; for await (const c of req) raw += c;
      const { id, decision } = JSON.parse(raw || "{}");
      if (!["approve", "reject"].includes(decision)) return send(res, 400, { error: "decision must be approve|reject" });
      return send(res, 200, await decide(id, decision));
    }
    send(res, 404, { error: "not found" });
  } catch (e) { send(res, 500, { error: String(e.message || e) }); }
}).listen(process.env.PORT || 3000, () => console.log("janitor on", process.env.PORT || 3000, demo ? "(demo mode)" : "(gateway mode)"));
