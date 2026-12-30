/*
 * Plants each bug from bugs.ts in a copy of the project, runs the checks, and
 * says which bugs got through. Run with:  npm run bugs
 */
import { spawn } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { bugs } from "./bugs.ts";

const project = join(import.meta.dirname, "..");
const copy = mkdtempSync(join(tmpdir(), "payroll-bugs-"));

/** Runs an npm script in the copy. True when it passed. */
function passes(script: string) {
  return new Promise<boolean>((resolve) => {
    const child = spawn("npm", ["run", "-s", script], {
      cwd: copy,
      stdio: "ignore",
      // Its own database, so npm run check can run at the same time.
      env: { ...process.env, TEST_DB: `${basename(project)}_bugs` },
    });
    child.on("close", (code) => resolve(code === 0));
  });
}

/** Which kinds of checks failed. Empty when everything passed. */
async function failingChecks() {
  const [api, page] = await Promise.all([
    passes("test:api"),
    passes("test:page"),
  ]);
  return [!api && "API check", !page && "page test"].filter(Boolean);
}

try {
  cpSync(project, copy, {
    recursive: true,
    filter: (path) => !/\/(node_modules|\.git|dist)$/.test(path),
  });
  symlinkSync(join(project, "node_modules"), join(copy, "node_modules"));

  const before = await failingChecks();
  if (before.length > 0) {
    console.log(
      `Fix the code first, checks already fail without a bug: ${before.join(", ")}`,
    );
    process.exitCode = 1;
  } else {
    let escaped = 0;
    for (const bug of bugs) {
      const path = join(copy, bug.file);
      const original = readFileSync(path, "utf8");
      if (original.split(bug.find).length !== 2) {
        console.log(
          `?        ${bug.name}: "find" must be in ${bug.file} exactly once`,
        );
        process.exitCode = 1;
        continue;
      }
      writeFileSync(
        path,
        original.replace(bug.find, () => bug.replace),
      );
      const failed = await failingChecks();
      writeFileSync(path, original);

      if (failed.length === 0) escaped++;
      console.log(
        failed.length
          ? `caught   ${bug.name} (${failed.join(", ")})`
          : `ESCAPED  ${bug.name}`,
      );
    }
    console.log(`\n${escaped} of ${bugs.length} bugs escaped`);
    if (escaped > 0) process.exitCode = 1;
  }
} finally {
  rmSync(copy, { recursive: true, force: true });
}
