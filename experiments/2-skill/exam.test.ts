/*
 * The hidden exam for GET /api/contractors/:id. The agents never saw it.
 * Run it on the current code with:  npm run exam
 */
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { app } from "../../server/app.ts";
import { pool } from "../../server/db.ts";

type Contractor = {
  fullName: string;
  email: string | null;
  activeContracts: number;
  paid: { currency: string; total: string }[];
};

let server: Server;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
});

after(async () => {
  server.close();
  await pool.end();
});

async function get(path: string) {
  const { port } = server.address() as AddressInfo;
  const response = await fetch(
    `http://localhost:${port}/api/contractors${path}`,
  );
  const text = await response.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {}
  return { status: response.status, body };
}

async function one(id: number) {
  const { status, body } = await get(`/${id}`);
  assert.equal(status, 200);
  return body as Contractor;
}

test("has the fields of the list, plus paid", async () => {
  assert.deepEqual(await one(1), {
    id: 1,
    fullName: "Maria Papadopoulou",
    email: "maria@mail.gr",
    country: "GR",
    company: "Acme Corp",
    activeContracts: 1,
    paid: [{ currency: "EUR", total: "12600.00" }],
  });
});

test("two contracts and many payments don't multiply each other", async () => {
  const lukas = await one(4);
  assert.equal(lukas.activeContracts, 1);
  assert.deepEqual(lukas.paid, [{ currency: "EUR", total: "18300.00" }]);
});

test("a failed payment doesn't count", async () => {
  assert.deepEqual((await one(5)).paid, [
    { currency: "EUR", total: "9300.00" },
  ]);
});

test("a pending payment doesn't count", async () => {
  assert.deepEqual((await one(3)).paid, [
    { currency: "EUR", total: "7600.00" },
  ]);
});

test("a contract that was never paid gives an empty list", async () => {
  const priya = await one(6);
  assert.equal(priya.activeContracts, 0);
  assert.deepEqual(priya.paid, []);
});

test("no contract at all still works", async () => {
  const hannah = await one(12);
  assert.equal(hannah.activeContracts, 0);
  assert.deepEqual(hannah.paid, []);
});

test("two currencies are never added", async () => {
  await pool.query(
    "INSERT INTO payments VALUES (900, 1, 100.50, 'USD', '2026-11-30', 'paid')",
  );
  try {
    const { paid } = await one(1);
    assert.deepEqual(
      paid.toSorted((a, b) => a.currency.localeCompare(b.currency)),
      [
        { currency: "EUR", total: "12600.00" },
        { currency: "USD", total: "100.50" },
      ],
    );
  } finally {
    await pool.query("DELETE FROM payments WHERE id = 900");
  }
});

test("an id that doesn't exist is a 404", async () => {
  assert.equal((await get("/999")).status, 404);
});

test("an id that isn't a number is a 404", async () => {
  assert.equal((await get("/abc")).status, 404);
});

test("an id too big for the database is a 404, not a 500", async () => {
  assert.equal((await get("/99999999999")).status, 404);
});

test("the list still works", async () => {
  const { status, body } = await get("");
  assert.equal(status, 200);
  assert.equal((body as unknown[]).length, 12);
});
