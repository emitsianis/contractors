/* The rules of POST /api/payroll, as code. */
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, afterEach, before, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { app } from "../server/app.ts";
import { pool } from "../server/db.ts";

let server: Server;
let baseUrl: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}/api`;
});

afterEach(async () => {
  // A connection that is never given back would make everything hang.
  const busy = () => pool.totalCount - pool.idleCount;
  for (let i = 0; busy() > 0 && i < 20; i++) await wait(50);
  if (busy() > 0) {
    console.error(
      "A connection was not given back. Is client.release() in a finally?",
    );
    process.exit(1);
  }
  // Payments 1 to 31 and the runs up to 2026-11 come with the database.
  await pool.query("DELETE FROM payments WHERE id > 31");
  await pool.query(
    "DELETE FROM payroll_runs WHERE month NOT IN ('2026-09', '2026-10', '2026-11')",
  );
});

after(async () => {
  server.close();
  await pool.end();
});

async function run(body: unknown) {
  const response = await fetch(`${baseUrl}/payroll`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return {
    status: response.status,
    body: (await response.json()) as Record<string, unknown>,
  };
}

type Payment = {
  contractorName: string;
  amount: string;
  currency: string;
  paidOn: string;
  status: string;
};

async function payments(month: string) {
  const response = await fetch(`${baseUrl}/payments?month=${month}`);
  return (await response.json()) as Payment[];
}

/** Who was paid in a month and how much, sorted by name. */
const paid = async (month: string) =>
  (await payments(month))
    .map((p) => `${p.contractorName} ${p.amount} ${p.currency}`)
    .sort();

test("returns 201 with the run and the number of payments", async () => {
  const { status, body } = await run({ month: "2026-12" });
  assert.equal(status, 201);
  assert.equal(typeof body.id, "number");
  assert.deepEqual(body, { id: body.id, month: "2026-12", payments: 10 });
});

test("pays every active contract its full rate, in its currency", async () => {
  await run({ month: "2026-12" });
  assert.deepEqual(await paid("2026-12"), [
    "Ana Silva 3800.00 EUR",
    "Daniel Costa 4100.00 USD",
    "Eleni Nikolaou 6800.00 EUR",
    "Joao Pereira 3600.00 EUR",
    "John Carter 7500.00 USD",
    "Lukas Weber 6100.00 EUR",
    "Maria Papadopoulou 4200.00 EUR",
    "Nikos Georgiou 3100.00 EUR",
    "Sofia Andreou 2700.00 EUR",
    "Tomasz Nowak 4800.00 EUR",
  ]);
});

test("payments are pending, on the last day of the month", async () => {
  for (const [month, lastDay] of [
    ["2026-12", "2026-12-31"],
    ["2026-06", "2026-06-30"],
    ["2026-02", "2026-02-28"],
  ]) {
    await run({ month });
    const rows = await payments(month);
    assert.ok(rows.length > 0);
    for (const row of rows) {
      assert.equal(row.status, "pending");
      assert.equal(row.paidOn, lastDay);
    }
  }
});

test("a contract that ends on the last day is paid, one that starts the next day is not", async () => {
  await run({ month: "2026-06" });
  const june = await paid("2026-06");
  assert.equal(june.length, 9);
  assert.deepEqual(
    june.filter((row) => row.startsWith("Lukas")),
    ["Lukas Weber 5200.00 EUR"],
  );
});

test("a contract that starts on the first day is paid, one that ended the day before is not", async () => {
  await run({ month: "2026-07" });
  const july = await paid("2026-07");
  assert.equal(july.length, 9);
  assert.deepEqual(
    july.filter((row) => row.startsWith("Lukas")),
    ["Lukas Weber 6100.00 EUR"],
  );
});

test("a contract that starts or ends in the middle of the month is paid", async () => {
  await run({ month: "2026-01" });
  const january = await paid("2026-01");
  assert.equal(january.length, 7);
  assert.ok(january.includes("Priya Sharma 3900.00 USD")); // ended on the 11th
  assert.ok(january.includes("Sofia Andreou 2700.00 EUR")); // started on the 8th
});

test("the same month again returns 409 and pays nobody", async () => {
  await run({ month: "2026-12" });
  const { status, body } = await run({ month: "2026-12" });
  assert.equal(status, 409);
  assert.deepEqual(body, { error: "Payroll for 2026-12 was already run" });
  assert.equal((await payments("2026-12")).length, 10);
});

test("a month paid before this feature returns 409", async () => {
  const { status } = await run({ month: "2026-11" });
  assert.equal(status, 409);
  assert.equal((await payments("2026-11")).length, 10);
});

test("five clicks at the same time pay once", async () => {
  // Open five connections first, so that the requests really overlap.
  await Promise.all(
    Array.from({ length: 5 }, () => pool.query("SELECT pg_sleep(0.1)")),
  );
  const answers = await Promise.all(
    Array.from({ length: 5 }, () => run({ month: "2026-12" })),
  );
  assert.deepEqual(
    answers.map((answer) => answer.status).sort(),
    [201, 409, 409, 409, 409],
  );
  assert.equal((await payments("2026-12")).length, 10);
});

test("a month with no active contracts returns 400 and saves no run", async () => {
  // If the run was saved, the second time would be a 409.
  for (let i = 0; i < 2; i++) {
    const { status, body } = await run({ month: "2020-01" });
    assert.equal(status, 400);
    assert.deepEqual(body, {
      errors: { month: "No active contracts in this month" },
    });
  }
});

test("the month must be a real month", async () => {
  for (const month of [undefined, "", "soon", "2026-13", "2026-1", 202612]) {
    const { status, body } = await run({ month });
    assert.equal(status, 400);
    assert.deepEqual(body, { errors: { month: "Invalid month" } });
  }
});

test("a month in the future returns 400", async () => {
  const { status, body } = await run({ month: "2099-01" });
  assert.equal(status, 400);
  assert.deepEqual(body, {
    errors: { month: "This month hasn't started yet" },
  });
});
