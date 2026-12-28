import { Router } from "express";
import { pool } from "./db.ts";
import z from "zod";
import { firstErrors } from "./utils.ts";

export const paymentsRouter = Router();

const querySchema = z.object({
  status: z.enum(["paid", "pending", "failed"], "Invalid status").optional(),
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Invalid month")
    .optional(),
});

paymentsRouter.get("/", async (req, res) => {
  const result = z.safeParse(querySchema, req.query);
  if (result.error) {
    return res.status(400).json({ errors: firstErrors(result.error) });
  }

  const { status, month } = result.data;

  const payments = await pool.query(
    /* sql */ `
      SELECT
        p.id,
        ct.full_name AS "contractorName",
        p.amount,
        p.currency,
        p.paid_on AS "paidOn",
        p.status
      FROM
        payments p
        JOIN contracts cn ON cn.id = p.contract_id
        JOIN contractors ct ON ct.id = cn.contractor_id
      WHERE
        (
          $1::text IS NULL
          OR p.status = $1
        )
        AND (
          $2::text IS NULL
          OR TO_CHAR(p.paid_on, 'YYYY-MM') = $2
        )
      ORDER BY
        p.paid_on DESC,
        p.id DESC
    `,
    [status ?? null, month ?? null],
  );

  return res.status(200).json(payments.rows);
});

/*
 * FEATURE 3, step 3: totals per month   (you write this one, no AI)
 *
 * GET /api/payments/totals
 *
 * How much was paid each month:
 *   [{ "month": "2026-11", "currency": "EUR", "total": "22900.00", "payments": 5 }, ...]
 *
 * Rules:
 *   1. One row for each month and currency. Never add euros and dollars.
 *   2. Only payments that were really paid, not pending or failed.
 *   3. total is text, like every amount. payments is a number.
 *   4. Newest month first. In the same month, sorted by currency.
 *
 * Try the query in DataGrip first, then bring it here.
 * Check your work:  npm run test:api
 *
 * Then think: your CLAUDE.md says every ORDER BY ends with id. There is no id
 * here. Is the order still the same every time? Why?
 */
paymentsRouter.get("/totals", async (_req, res) => {
  const payments = await pool.query(/* sql */ `
    SELECT
      to_char(paid_on, 'YYYY-MM') AS month,
      currency,
      sum(amount) as total,
      count(*)::int as payments
    FROM
      payments
    WHERE
      status = 'paid'
    GROUP BY
      month,
      currency
    ORDER BY
      month DESC,
      currency
  `);

  return res.status(200).json(payments.rows);
});
