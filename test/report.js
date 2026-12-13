import coverage from "istanbul-lib-coverage";
import reports from "istanbul-reports";
import libReport from "istanbul-lib-report";
import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
export function report(data) {
  const map = coverage.createCoverageMap(data);
  const context = libReport.createContext({
    dir: "coverage",
    coverageMap: map,
  });
  for (const type of ["text", "html", "json", "json-summary"])
    reports.create(type).execute(context);
  for (const name of readdirSync("src")) {
    const file = map.fileCoverageFor(process.cwd() + "/src/" + name);
    const summary = file.toSummary();
    const lines = readFileSync(file.path, "utf8").split("\n");
    for (const [id, hits] of Object.entries(file.b))
      if (hits.includes(0)) {
        const line = file.branchMap[id].loc.start.line;
        console.log(name, line, hits, lines[line - 1].trim().slice(0, 100));
      }
    if (
      summary.lines.pct !== 100 ||
      summary.branches.pct !== 100 ||
      summary.functions.pct !== 100 ||
      summary.statements.pct !== 100
    )
      process.exitCode = 1;
  }
  assert.ok(map.files().length);
}
