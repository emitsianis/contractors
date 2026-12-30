/*
 * The hidden exam for GET /api/payments. The agents never saw it.
 * Run it on the current code with:  npm run exam
 */
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { app } from "../../server/app.ts";
import { pool } from "../../server/db.ts";

type Payment = {
  id: number;
  contractorName: string;
  amount: string;
  currency: string;
  paidOn: string;
  status: string;
};

let server: Server;

before(async () => {
  // Rewrites one row with the same values. Postgres stores it in a new place,
  // so a list that isn't sorted by id shows it.
  await pool.query("UPDATE payments SET status = status WHERE id IN (2, 13)");
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
});

after(async () => {
  server.close();
  await pool.end();
});

async function get(query = "") {
  const { port } = server.address() as AddressInfo;
  const response = await fetch(`http://localhost:${port}/api/payments${query}`);
  const text = await response.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {}
  return { status: response.status, body };
}

async function list(query = "") {
  const { status, body } = await get(query);
  assert.equal(status, 200);
  assert.ok(Array.isArray(body), "the answer should be a list");
  return body as Payment[];
}

const ids = (rows: Payment[]) =>
  rows.map((row) => row.id).sort((a, b) => a - b);

test("lists all 31 payments", async () => {
  assert.equal((await list()).length, 31);
});

test("has the right fields, with money and dates as text", async () => {
  const row = (await list()).find((row) => row.id === 21);
  assert.deepEqual(row, {
    id: 21,
    contractorName: "Eleni Nikolaou",
    amount: "950.00",
    currency: "EUR",
    paidOn: "2026-10-15",
    status: "paid",
  });
});

test("newest first", async () => {
  const dates = (await list()).map((row) => String(row.paidOn));
  assert.deepEqual(dates, dates.toSorted().reverse());
});

test("payments of the same day are sorted by id", async () => {
  // The full list: with a filter, Postgres can return them in order by luck.
  const rows = await list();
  const byId = (direction: number) =>
    rows.toSorted(
      (a, b) =>
        String(b.paidOn).localeCompare(String(a.paidOn)) ||
        direction * (a.id - b.id),
    );
  const order = (list: Payment[]) => String(list.map((row) => row.id));
  // Up or down are both fine, random is not.
  assert.ok(
    [order(byId(1)), order(byId(-1))].includes(order(rows)),
    `got ${order(rows)}`,
  );
});

test("filters by status", async () => {
  assert.deepEqual(ids(await list("?status=failed")), [5, 27]);
});

test("filters by month, first to last day", async () => {
  assert.deepEqual(
    ids(await list("?month=2026-10")),
    [6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
  );
});

test("filters by both", async () => {
  assert.deepEqual(ids(await list("?status=pending&month=2026-11")), [24, 29]);
});

test("a month without payments is an empty list", async () => {
  assert.deepEqual(await list("?month=2025-01"), []);
});

async function expectFieldError(query: string, field: string) {
  const { status, body } = await get(query);
  assert.equal(status, 400);
  const { errors } = body as { errors?: Record<string, unknown> };
  assert.equal(typeof errors?.[field], "string", JSON.stringify(body));
}

test("an unknown status is a 400 with the wrong field", () =>
  expectFieldError("?status=lost", "status"));

test("a wrong month is a 400 with the wrong field", async () => {
  await expectFieldError("?month=abc", "month");
  await expectFieldError("?month=2026-13", "month");
});
