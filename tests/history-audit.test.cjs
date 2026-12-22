const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const scannerPath = path.resolve(__dirname, "../scripts/audit-git-history.py");

function git(cwd, args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test("history audit detects email and Indonesian mobile patterns without printing values", () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "aetherbound-history-audit-"));
  try {
    git(temp, ["init", "--quiet"]);
    git(temp, ["config", "user.name", "Aetherbound Audit Test"]);
    git(temp, ["config", "user.email", ["audit", "@", "example.invalid"].join("")]);

    const email = ["audit", "@", "example.invalid"].join("");
    const mobile = ["0812", "3456", "7890"].join("");
    fs.writeFileSync(path.join(temp, "fixture.md"), `Contact: ${email}\nMobile: ${mobile}\n`);
    git(temp, ["add", "fixture.md"]);
    git(temp, ["commit", "-m", "temporary scanner fixture"]);

    const reportPath = path.join(temp, "audit.json");
    const result = spawnSync("python3", [
      scannerPath, "--output", reportPath, "--fail-on-findings"
    ], { cwd: temp, encoding: "utf8" });

    assert.equal(result.status, 1, result.stderr || result.stdout);
    const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    assert.equal(report.finding_count, 2);
    assert.deepEqual(
      report.findings.map(finding => finding.pattern).sort(),
      ["email-address", "indonesian-mobile-number"]
    );

    const serialized = JSON.stringify(report);
    assert.equal(serialized.includes(email), false, "report must not expose matched email values");
    assert.equal(serialized.includes(mobile), false, "report must not expose matched phone values");
    assert.equal(result.stdout.includes(email), false, "console output must not expose matched email values");
    assert.equal(result.stdout.includes(mobile), false, "console output must not expose matched phone values");
    assert.match(result.stdout, /2 heuristic findings/);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
