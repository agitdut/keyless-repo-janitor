const { test } = require("node:test"), assert = require("node:assert");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "public", "index.html"), "utf8");

test("esc() neutralizes HTML payloads from issue titles", () => {
  const src = html.match(/const esc=v=>[^\n]+/)[0];
  const esc = eval(src + " esc");
  assert.equal(
    esc('<img src=x onerror="alert(1)">'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"
  );
  assert.equal(esc("<script>alert(1)</script>"), "&lt;script&gt;alert(1)&lt;/script&gt;");
  assert.equal(esc("a & b 'c'"), "a &amp; b &#39;c&#39;");
  assert.equal(esc(null), "");
});

test("no GitHub-controlled field reaches innerHTML unescaped", () => {
  for (const raw of ["${q.title}", "${q.reason}", "${q.kind}", "${q.number}",
                     "${h.kind}", "${h.result}", "${r.source", "${JSON.stringify(r"]) {
    assert.ok(!html.includes(raw), `raw interpolation left in page: ${raw}`);
  }
  for (const safe of ["${esc(q.title)}", "${esc(q.reason)}", "${esc(h.result)}"]) {
    assert.ok(html.includes(safe), `missing escaped interpolation: ${safe}`);
  }
});
