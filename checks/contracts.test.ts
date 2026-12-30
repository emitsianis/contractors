/*
 * The API rules of feature 2, as code. Uses the payroll_test database, never
 * the one you see in the app.
 */
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, afterEach, before, test } from "node:test";
import { app } from "../server/app.ts";
import { pool } from "../server/db.ts";

let server: Server;
let baseUrl: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}/api/contracts`;
});

// Contracts 1 to 12 come with the database, the rest were added by a test.
afterEach(() => pool.query("DELETE FROM contracts WHERE id > 12"));

after(async () => {
  server.close();
  await pool.end();
});

const valid = {
  contractorId: 12,
  title: "Office Manager",
  monthlyRate: "2500.50",
  currency: "EUR",
  startDate: "2026-12-01",
  endDate: null as string | null,
};

type Answer = Record<string, unknown> & { id: number };

async function send(method: "POST" | "PUT", path: string, body: unknown) {
  const response = await fetch(baseUrl + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: (await response.json()) as Answer };
}

const list = async () => (await (await fetch(baseUrl)).json()) as Answer[];

/** Sends a wrong contract, expects a 400 for that field and nothing saved. */
async function expectError(change: object, field: string, message: string) {
  const answer = await send("POST", "", { ...valid, ...change });
  assert.equal(answer.status, 400);
  assert.deepEqual(answer.body, { errors: { [field]: message } });
  assert.equal((await list()).length, 12);
}

test("adding returns 201 and the new contract, and saves it", async () => {
  const { status, body } = await send("POST", "", valid);
  assert.equal(status, 201);
  assert.equal(typeof body.id, "number");
  assert.deepEqual(body, {
    ...valid,
    id: body.id,
    contractorName: "Hannah Schmidt",
  });
  const saved = (await list()).find((row) => row.id === body.id);
  assert.deepEqual(saved, body);
});

test("spaces around the title are removed", async () => {
  const { body } = await send("POST", "", { ...valid, title: "  Cook " });
  assert.equal(body.title, "Cook");
});

test("an end date on the start date is fine", async () => {
  const { status } = await send("POST", "", {
    ...valid,
    endDate: "2026-12-01",
  });
  assert.equal(status, 201);
});

test("title is required", async () => {
  await expectError({ title: "" }, "title", "Title is required");
  await expectError({ title: "   " }, "title", "Title is required");
});

test("the rate must be an amount above 0 that fits", async () => {
  for (const monthlyRate of [
    "",
    "abc",
    "-5",
    "0",
    "0.00",
    "10.555",
    "1e3",
    "123456789",
  ]) {
    await expectError(
      { monthlyRate },
      "monthlyRate",
      "Enter an amount like 4200.50",
    );
  }
});

test("the currency must be one we know", async () => {
  await expectError({ currency: "XXX" }, "currency", "Choose a currency");
});

test("the dates must be real dates", async () => {
  await expectError({ startDate: "" }, "startDate", "Enter a start date");
  await expectError(
    { startDate: "2026-02-30" },
    "startDate",
    "Enter a start date",
  );
  await expectError({ endDate: "soon" }, "endDate", "Enter a valid end date");
});

test("the end can't be before the start", async () => {
  await expectError(
    { endDate: "2026-11-30" },
    "endDate",
    "End date is before the start",
  );
});

test("the contractor must be chosen and must exist", async () => {
  await expectError({ contractorId: 0 }, "contractorId", "Choose a contractor");
  await expectError(
    { contractorId: 999 },
    "contractorId",
    "Contractor not found",
  );
});

test("a contractor id too big for the database is not found", async () => {
  await expectError(
    { contractorId: 99999999999 },
    "contractorId",
    "Contractor not found",
  );
});

test("several wrong fields are all reported", async () => {
  const { status, body } = await send("POST", "", {
    ...valid,
    title: "",
    currency: "XXX",
  });
  assert.equal(status, 400);
  assert.deepEqual(body, {
    errors: { title: "Title is required", currency: "Choose a currency" },
  });
});

test("editing returns 200 and saves every field", async () => {
  const { body: added } = await send("POST", "", valid);
  const change = {
    contractorId: 12,
    title: "Chef",
    monthlyRate: "3000.00",
    currency: "USD",
    startDate: "2026-12-02",
    endDate: "2027-01-31",
  };
  const { status, body } = await send("PUT", `/${added.id}`, change);
  assert.equal(status, 200);
  assert.deepEqual(body, { ...added, ...change });
});

test("editing checks the values too", async () => {
  const { body: added } = await send("POST", "", valid);
  const { status, body } = await send("PUT", `/${added.id}`, {
    ...valid,
    title: "",
  });
  assert.equal(status, 400);
  assert.deepEqual(body, { errors: { title: "Title is required" } });
});

test("editing never moves a contract to another contractor", async () => {
  const { body: added } = await send("POST", "", valid);
  const { body } = await send("PUT", `/${added.id}`, {
    ...valid,
    contractorId: 1,
  });
  assert.equal(body.contractorId, 12);
});

test("editing an unknown contract is a 404", async () => {
  assert.equal((await send("PUT", "/99999", valid)).status, 404);
  assert.equal((await send("PUT", "/abc", valid)).status, 404);
});

test("editing an id too big for the database is a 404", async () => {
  const { status, body } = await send("PUT", "/99999999999", valid);
  assert.equal(status, 404);
  assert.deepEqual(body, { error: "Contract not found" });
});
