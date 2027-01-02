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
