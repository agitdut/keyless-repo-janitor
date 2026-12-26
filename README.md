# 🎄 Keyless Repo Janitor 🧹

A personal agent for Fly.io Hack-mas 2026 that tidies your GitHub repo —
and **cannot leak your key, because it never has it.**

Students and indie devs accumulate hundreds of small repos. Handing an
agent a GitHub token to clean them up is exactly how one prompt injection
turns into every repo scrambled. This janitor takes the other path:

- It runs on a **Fly Sprite** and reaches GitHub only through a
  **Sprites connector**. The OAuth token is stored encrypted in the Fly
  organization and attached by the gateway; it never enters the Sprite.
- The connector policy is allow-listed to issue/PR paths of one demo repo.
  Everything else is refused by the gateway, not by our code.
- The agent is **deterministic rules, no LLM**: stale >14 days, duplicate
  titles (token similarity), PRs without descriptions, issues without
  labels. Same input, same morning brief, zero model cost.
- **Nothing executes without a human click.** Each brief item has
  Approve / Reject. Approve performs the real action via the connector
  (label, polite comment, close duplicate with a link). Reject does nothing.
- **"Try to steal my key"** runs the attack a prompt-injected agent would:
  scan env + filesystem for token material, then call a forbidden GitHub
  endpoint through the gateway. The report shows there is no token in the
  Sprite to steal and the gateway refuses the forbidden path.
- UI is an intentionally tacky Christmas sweater. Ugliest Sweater Award,
  we are coming for you.

## Run it

```sh
# Demo mode (seed data, no connector yet):
node server.js            # http://localhost:3000

# On a Sprite, after adding the GitHub connector and granting this Sprite:
sprite-env connectors find github   # prints the gateway URL
GITHUB_GATEWAY_URL=http://sprite.internal/v1/gateway/github/<connection_id> \
JANITOR_REPO=<owner>/<demo-repo> PORT=3000 node server.js
```

No dependencies (Node stdlib only). State persists in `state.json` on the
Sprite disk, so the queue and decision history survive sleep/restart.
The server wakes per HTTP request; nothing runs in the background.

## Tests

```sh
node --test tests/rules.test.js
```

## Architecture

```
Browser ──> Sprite (this server, ugly sweater UI)
              │  fetch, NO Authorization header, ever
              ▼
        Sprites gateway ── policy check (allow-list) ── attaches OAuth token
              ▼
           GitHub API (issues/PRs of one demo repo)
```

Built during Hack-mas (26 Dec 2026 – 1 Jan 2027) with an AI coding agent
under the direction of Agit Dut (Indonesia).
