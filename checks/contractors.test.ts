/*
 * The API rules of feature 1, as code. Run with:  npm run check
 *
 * This is the first piece of the harness: later, when AI writes a feature,
 * checks like these decide if it is right, not how good the code looks.
 */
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
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  server.close();
  await pool.end();
});

async function getContractors(q?: string) {
  const search = q === undefined ? "" : `?q=${encodeURIComponent(q)}`;
  const response = await fetch(`${baseUrl}/api/contractors${search}`);
  assert.equal(response.status, 200);
  return (await response.json()) as Record<string, unknown>[];
}

const names = (rows: Record<string, unknown>[]) =>
  rows.map((row) => row.fullName);

test("no q returns all 12, sorted by full name", async () => {
  const rows = await getContractors();
  assert.equal(rows.length, 12);
  assert.deepEqual(names(rows).slice(0, 3), [
    "Ana Silva",
    "Daniel Costa",
    "Eleni Nikolaou",
  ]);
});

test("each row has exactly the agreed fields", async () => {
  const [maria] = await getContractors("maria");
  assert.deepEqual(maria, {
    id: 1,
    fullName: "Maria Papadopoulou",
    email: "maria@mail.gr",
    country: "GR",
    company: "Acme Corp",
    activeContracts: 1,
  });
});

test("finds any part of the name, ignoring case", async () => {
  assert.deepEqual(names(await getContractors("NIKO")), [
    "Eleni Nikolaou",
    "Nikos Georgiou",
  ]);
});

test("ignores spaces around q, and treats only spaces as empty", async () => {
  assert.deepEqual(names(await getContractors("  ana ")), ["Ana Silva"]);
  assert.equal((await getContractors("   ")).length, 12);
});

test("a missing email is null", async () => {
  const [nikos] = await getContractors("nikos");
  assert.equal(nikos.email, null);
});

test("people with no active contract are listed with 0", async () => {
  const [hannah] = await getContractors("hannah");
  const [priya] = await getContractors("priya");
  assert.equal(hannah.activeContracts, 0);
  assert.equal(priya.activeContracts, 0);
});

test("ended contracts are not counted", async () => {
  const [lukas] = await getContractors("lukas");
  assert.equal(lukas.activeContracts, 1);
});

test("no match is an empty list, not an error", async () => {
  assert.deepEqual(await getContractors("zzz"), []);
});

test("a quote in q is just text", async () => {
  assert.deepEqual(await getContractors("o'brien"), []);
  assert.deepEqual(await getContractors("' OR 1=1 --"), []);
});

test("bonus: % is just text", async () => {
  assert.deepEqual(await getContractors("%"), []);
});

// GET /api/contractors/:id

async function getContractor(id: number | string) {
  return fetch(`${baseUrl}/api/contractors/${id}`);
}

test("GET /:id returns the contractor with all list fields plus paid", async () => {
  const response = await getContractor(1);
  assert.equal(response.status, 200);
  const body = (await response.json()) as Record<string, unknown>;
  assert.deepEqual(body, {
    id: 1,
    fullName: "Maria Papadopoulou",
    email: "maria@mail.gr",
    country: "GR",
    company: "Acme Corp",
    activeContracts: 1,
    paid: [{ currency: "EUR", total: "12600.00" }],
  });
});

test("GET /:id returns 404 for an unknown id", async () => {
  const response = await getContractor(999);
  assert.equal(response.status, 404);
});

test("GET /:id returns 404 for a non-numeric id", async () => {
  const response = await getContractor("abc");
  assert.equal(response.status, 404);
});

test("GET /:id paid is an empty array when the contractor was never paid", async () => {
  const response = await getContractor(12); // Hannah — no contract
  assert.equal(response.status, 200);
  const body = (await response.json()) as Record<string, unknown>;
  assert.deepEqual(body.paid, []);
});

test("GET /:id pending and failed payments are excluded from paid", async () => {
  // Ana (id=3): Sep paid 3800, Oct paid 3800, Nov pending 3800 → total 7600
  const response = await getContractor(3);
  assert.equal(response.status, 200);
  const body = (await response.json()) as Record<string, unknown>;
  const paid = body.paid as Array<Record<string, unknown>>;
  assert.equal(paid.length, 1);
  assert.equal(paid[0].total, "7600.00");
});

test("GET /:id should return 404 for a very long id", async () => {
  const response = await getContractor("99999999999");
  assert.equal(response.status, 404);
});

test("GET /api/contractors/:id never adds two different currencies together", async () => {
  await pool.query(/* sql */ `
    INSERT INTO
      payments (
        id,
        contract_id,
        amount,
        currency,
        paid_on,
        status
      )
    VALUES
      (900, 1, 100.00, 'USD', '2026-11-30', 'paid')
  `);

  try {
    const response = await fetch(`${baseUrl}/api/contractors/1`);
    assert.equal(response.status, 200);
    const body = (await response.json()) as Record<string, unknown>;
    const paid = body.paid as Array<Record<string, unknown>>;
    assert.deepEqual(paid, [
      { currency: "EUR", total: "12600.00" },
      { currency: "USD", total: "100.00" },
    ]);
  } finally {
    await pool.query(/* sql */ `
      DELETE FROM payments
      WHERE
        id = 900
    `);
  }
});
