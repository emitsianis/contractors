/*
 * The rules of GET /api/payments/totals, as code.
 */
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { app } from "../server/app.ts";
import { pool } from "../server/db.ts";

type Total = {
  month: string;
  currency: string;
  total: string;
  payments: number;
};

let server: Server;
let baseUrl: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}/api/payments/totals`;
});

after(async () => {
  server.close();
  await pool.end();
});

async function getTotals() {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  return (await response.json()) as Total[];
}

const find = (rows: Total[], month: string, currency: string) =>
  rows.filter((row) => row.month === month && row.currency === currency);

test("one row for each month and currency", async () => {
  const rows = await getTotals();
  assert.equal(rows.length, 6);
  assert.equal(find(rows, "2026-10", "EUR").length, 1);
  assert.equal(find(rows, "2026-10", "USD").length, 1);
});

test("the total is text, the number of payments is a number", async () => {
  assert.deepEqual(find(await getTotals(), "2026-10", "EUR"), [
    { month: "2026-10", currency: "EUR", total: "39150.00", payments: 10 },
  ]);
});

test("pending and failed payments don't count", async () => {
  assert.deepEqual(find(await getTotals(), "2026-11", "EUR"), [
    { month: "2026-11", currency: "EUR", total: "22900.00", payments: 5 },
  ]);
});

test("newest month first, then by currency", async () => {
  const rows = await getTotals();
  assert.deepEqual(
    rows.map((row) => `${row.month} ${row.currency}`),
    [
      "2026-11 EUR",
      "2026-11 USD",
      "2026-10 EUR",
      "2026-10 USD",
      "2026-09 EUR",
      "2026-09 USD",
    ],
  );
});
