/*
 * FEATURE 1, part 1 of 2: the API
 *
 * GET /api/contractors?q=mar
 *
 * Returns a JSON array, one object per contractor:
 *   {
 *     "id": 1,
 *     "fullName": "Maria Papadopoulou",
 *     "email": "maria@mail.gr",        null when missing
 *     "country": "GR",
 *     "company": "Acme Corp",          the company's name
 *     "activeContracts": 1             contracts with no end date
 *   }
 *
 * Rules:
 *   1. q searches the full name, any part of it, ignoring upper/lower case.
 *   2. Spaces around q are ignored. Missing or empty q returns everyone.
 *   3. Sorted by full name, ties by id.
 *   4. A contractor with no active contract is still listed, with 0.
 *   5. Never paste q into the SQL text. Pass it separately:
 *        pool.query('SELECT ... WHERE x = $1', [value])
 *      The result has the rows in  result.rows
 *
 * Expect: 12 rows with no q, starting with Ana Silva. "niko" gives 2 rows:
 *         Eleni Nikolaou, Nikos Georgiou. Hannah and Priya have 0 active.
 *
 * Bonus: searching for  %  should find nobody. Why does it find everyone?
 *
 * Test the SQL first in your SQL client or psql, then move it here.
 * Check your work:  npm run check
 */
import { Router } from "express";
import z from "zod";
import { pool } from "./db.ts";

export const contractorsRouter = Router();

const selectContractors = /* sql */ `
  SELECT
    ct.id,
    ct.full_name as "fullName",
    ct.email,
    ct.country,
    cm.name as company,
    count(cn.id)::int as "activeContracts"
  FROM
    contractors ct
    LEFT JOIN companies cm ON ct.company_id = cm.id
    LEFT JOIN contracts cn ON (
      cn.contractor_id = ct.id
      AND cn.end_date IS NULL
    )
`;

contractorsRouter.get("/", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const escaped = q.replace(/[\\%_]/g, "\\$&");

  const result = await pool.query(
    `${selectContractors}
      WHERE
        lower(ct.full_name) LIKE lower($1)
      GROUP BY
        ct.id,
        ct.full_name,
        cm.name
      ORDER BY
        ct.full_name,
        ct.id
    `,
    [`%${escaped}%`],
  );

  return res.status(200).json(result.rows);
});

const idParamSchema = z.object({
  id: z.coerce.number().int().positive().max(2147483647),
});

contractorsRouter.get("/:id", async (req, res) => {
  const parsed = idParamSchema.safeParse(req.params);
  if (!parsed.success) {
    return res.status(404).json({ error: "Contractor not found" });
  }

  const { id } = parsed.data;

  const contractorResult = await pool.query(
    `${selectContractors}
      WHERE ct.id = $1
      GROUP BY ct.id, ct.full_name, cm.name
    `,
    [id],
  );

  const contractor = contractorResult.rows[0];
  if (!contractor) {
    return res.status(404).json({ error: "Contractor not found" });
  }

  const paidResult = await pool.query(
    /* sql */ `
      SELECT
        p.currency,
        sum(p.amount) as total
      FROM
        payments p
        JOIN contracts cn ON cn.id = p.contract_id
      WHERE
        cn.contractor_id = $1
        AND p.status = 'paid'
      GROUP BY
        cn.contractor_id,
        p.currency
      ORDER BY
        p.currency
    `,
    [id],
  );

  return res.status(200).json({ ...contractor, paid: paidResult.rows });
});
