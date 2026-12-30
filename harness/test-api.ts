/*
 * Runs the API checks on a fresh database. Run with:  npm run test:api
 * npm run exam uses it too, for the files in experiments/.
 *
 * The database is named after the folder: payroll uses payroll_test, a copy in
 * payroll-x uses payroll_x_test. So two copies never disturb each other.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

const project = join(import.meta.dirname, "..");
const name = (process.env.TEST_DB ?? `${basename(project)}_test`)
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "_");

execFileSync(
  "docker",
  [
    "exec",
    "-i",
    "iv-postgres",
    "psql",
    "-q",
    "-U",
    "postgres",
    "-v",
    `db=${name}`,
  ],
  {
    input: readFileSync(join(project, "db/schema.sql")),
    stdio: ["pipe", "inherit", "inherit"],
  },
);

const url = new URL(process.env.DATABASE_URL!); // from .env.test
url.pathname = name;

const tests = spawnSync(
  "node",
  ["--test", "--test-concurrency=1", process.argv[2] ?? "checks/*.test.ts"],
  {
    cwd: project,
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: url.href },
  },
);
process.exit(tests.status ?? 1);
