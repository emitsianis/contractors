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

// Remove  { todo: true }  if you do the bonus.
test("bonus: % is just text", async () => {
  assert.deepEqual(await getContractors("%"), []);
});
