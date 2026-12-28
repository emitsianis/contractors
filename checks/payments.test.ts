import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { app } from "../server/app.ts";
import { pool } from "../server/db.ts";

let server: Server;
let baseUrl: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}/api/payments`;
});

after(async () => {
  server.close();
  await pool.end();
});

type Payment = {
  id: number;
  contractorName: string;
  amount: string;
  currency: string;
  paidOn: string;
  status: string;
};

type Total = {
  month: string;
  total: string;
  currency: string;
  payments: number;
};

async function get(query: string) {
  const response = await fetch(baseUrl + query);
  return { status: response.status, body: (await response.json()) as unknown };
}

test("lists all 31 payments, newest first", async () => {
  const { status, body } = await get("");
  const payments = body as Payment[];
  assert.equal(status, 200);
  assert.equal(payments.length, 31);
  assert.equal(payments[0].id, 31);
  assert.equal(payments[30].id, 1);
});

test("each payment has exactly the right fields", async () => {
  const { body } = await get("");
  const payments = body as Payment[];
  assert.deepEqual(payments[0], {
    id: 31,
    contractorName: "Daniel Costa",
    amount: "4100.00",
    currency: "USD",
    paidOn: "2026-11-30",
    status: "paid",
  });
});

test("?status=pending returns only pending payments", async () => {
  const { status, body } = await get("?status=pending");
  const payments = body as Payment[];
  assert.equal(status, 200);
  assert.equal(payments.length, 2);
  assert.ok(payments.every((p) => p.status === "pending"));
});

test("?status=failed returns only failed payments", async () => {
  const { status, body } = await get("?status=failed");
  const payments = body as Payment[];
  assert.equal(status, 200);
  assert.equal(payments.length, 2);
  assert.ok(payments.every((p) => p.status === "failed"));
});

test("?month=2026-11 returns only November 2026 payments", async () => {
  const { status, body } = await get("?month=2026-11");
  const payments = body as Payment[];
  assert.equal(status, 200);
  assert.equal(payments.length, 10);
  assert.ok(payments.every((p) => p.paidOn.startsWith("2026-11")));
});

test("?status and ?month can be combined", async () => {
  const { status, body } = await get("?status=paid&month=2026-11");
  const payments = body as Payment[];
  assert.equal(status, 200);
  assert.equal(payments.length, 7);
  assert.ok(
    payments.every(
      (p) => p.status === "paid" && p.paidOn.startsWith("2026-11"),
    ),
  );
});

test("invalid status returns 400", async () => {
  const { status, body } = await get("?status=invalid");
  assert.equal(status, 400);
  assert.ok((body as { errors: Record<string, string> }).errors.status);
});

test("invalid month format returns 400", async () => {
  for (const month of ["2026-13", "not-a-month", "2026-10-01", "26-10"]) {
    const { status, body } = await get(`?month=${month}`);
    assert.equal(status, 400, `expected 400 for month=${month}`);
    assert.ok((body as { errors: Record<string, string> }).errors.month);
  }
});

test("payments of the same day are sorted by id", async () => {
  const { body } = await get("");
  const payments = body as Payment[];

  const sorted = payments.toSorted(
    (a, b) => b.paidOn.localeCompare(a.paidOn) || b.id - a.id,
  );

  assert.deepEqual(payments, sorted);
});

test("payments field type must be number", async () => {
  const { body } = await get("/totals");
  const totals = body as Total[];

  totals.forEach((item) => {
    assert.equal(typeof item.payments, "number");
  });
});
