/*
 * Feature 4: run payroll for a month, and never pay anyone twice.
 * You write steps 1 and 2. The page, the hook and CI come after, with agents.
 *
 * Step 1: db/schema.sql
 *   - A new table payroll_runs: id (given by the database) and month, as text
 *     like '2026-12'. The database must refuse the same month twice.
 *   - Add rows for 2026-09, 2026-10 and 2026-11. Those months are already paid.
 *   - payments gets a payroll_run_id, which points to payroll_runs. It can be
 *     null: a bonus or a retry doesn't belong to a run.
 *   - payments.id must be given by the database too, starting at 32. Look at the
 *     end of the file, contracts already does this.
 *   Write it above the GRANT, so the app can use the new table.
 *
 * Step 2: POST /api/payroll with { "month": "2026-12" }
 *   In one transaction: add the run, then one payment for each contract that is
 *   active in that month, even for one day of it.
 *   - amount and currency come from the contract, always the full monthly rate
 *   - paid_on is the last day of the month, status is 'pending'
 *   Answers:
 *     201  { "id": 4, "month": "2026-12", "payments": 10 }
 *     400  { "errors": { "month": "..." } }, nothing saved:
 *            "Invalid month"                      missing, 2026-13, soon
 *            "This month hasn't started yet"      2099-01
 *            "No active contracts in this month"  2020-01
 *     409  { "error": "Payroll for 2026-12 was already run" }
 *
 * A transaction needs one connection for all its queries. pool.query can use a
 * different one each time, so take one yourself and always give it back:
 *
 *   const client = await pool.connect();
 *   try {
 *     await client.query("BEGIN");
 *     ...
 *     await client.query("COMMIT");
 *   } catch (error) {
 *     await client.query("ROLLBACK");
 *     throw error;
 *   } finally {
 *     client.release();
 *   }
 *
 * The rules as code: checks/payroll.test.ts. To run only those:
 *   npm run test:api -- checks/payroll.test.ts
 */
import { Router } from "express";
import z from "zod";
import { firstErrors, validateMonth } from "./utils.ts";
import { pool } from "./db.ts";

export const payrollSchema = z
  .object({
    month: validateMonth,
  })
  .refine((data) => data.month <= new Date().toISOString().slice(0, 7), {
    error: "This month hasn't started yet",
    path: ["month"],
  });

export const payrollRouter = Router();

payrollRouter.post("/", async (req, res) => {
  const result = z.safeParse(payrollSchema, req.body);
  if (result.error) {
    return res.status(400).json({ errors: firstErrors(result.error) });
  }

  const { month } = result.data;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const run = await client.query(
      /* sql */ `
        INSERT INTO
          payroll_runs (month)
        VALUES
          ($1)
        ON CONFLICT (month) DO NOTHING
        RETURNING
          id;
      `,
      [month],
    );

    if (run.rowCount === 0) {
      await client.query("ROLLBACK");
      return res
        .status(409)
        .json({ error: `Payroll for ${month} was already run` });
    }

    const payments = await client.query(
      /* sql */ `
        INSERT INTO
          payments (
            contract_id,
            amount,
            currency,
            paid_on,
            status,
            payroll_run_id
          )
        SELECT
          c.id,
          c.monthly_rate,
          c.currency,
          (
            ($1 || '-01')::date + interval '1 month' - interval '1 day'
          ),
          'pending',
          $2
        FROM
          contracts c
        WHERE
          start_date < (($1 || '-01')::date + interval '1 month')
          AND (
            end_date IS NULL
            OR end_date >= ($1 || '-01')::date
          )
        RETURNING
          1;
      `,
      [month, run.rows[0].id],
    );

    if (payments.rowCount === 0) {
      await client.query("ROLLBACK");
      return res
        .status(400)
        .json({ errors: { month: "No active contracts in this month" } });
    }

    await client.query("COMMIT");
    res
      .status(201)
      .json({ id: run.rows[0].id, month, payments: payments.rowCount });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
});
