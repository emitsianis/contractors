/*
 * FEATURE 2, step 2 of 4: save a contract   (do shared/contract.ts first)
 *
 * POST /api/contracts       add one        201 and the new contract
 * PUT  /api/contracts/13    change one     200 and the changed contract
 *
 * Both get the fields from shared/contract.ts as JSON (req.body), and answer
 * with the same object that GET gives for one contract, see below.
 *
 * Rules:
 *   1. Check req.body with contractSchema.safeParse. If it is wrong: status
 *      400, with the first message of each wrong field, and nothing saved:
 *        { "errors": { "title": "Title is required" } }
 *      Look up  z.flattenError.
 *   2. A contractorId that doesn't exist is also a 400:
 *        { "errors": { "contractorId": "Contractor not found" } }
 *   3. PUT with an id that doesn't exist, or isn't a number ("abc"): 404.
 *   4. PUT never moves a contract to another contractor: ignore contractorId.
 *
 * Useful:
 *   INSERT INTO ... VALUES ($1, $2) RETURNING id
 *   For rule 2, Postgres already refuses. The error it throws has a  code.
 *
 * Test it in Postman: Body -> raw -> JSON.
 */
import { Router } from "express";
import { pool } from "./db.ts";

export const contractsRouter = Router();

// Ready made. The rate comes back as text, "4200.00".
const selectContracts = /* sql */ `
  SELECT
    cn.id,
    cn.contractor_id AS "contractorId",
    ct.full_name AS "contractorName",
    cn.title,
    cn.monthly_rate AS "monthlyRate",
    cn.currency,
    cn.start_date AS "startDate",
    cn.end_date AS "endDate"
  FROM
    contracts cn
    JOIN contractors ct ON ct.id = cn.contractor_id
`;

contractsRouter.get("/", async (_req, res) => {
  const result = await pool.query(
    `${selectContracts} ORDER BY ct.full_name, cn.start_date, cn.id`,
  );
  res.json(result.rows);
});

/** One contract, or undefined. Use it for the answer of POST and PUT. */
export async function findContract(id: number) {
  const result = await pool.query(`${selectContracts} WHERE cn.id = $1`, [id]);
  return result.rows[0];
}

contractsRouter.post("/", async (_req, res) => {
  res.status(501).json({ error: "Not built yet" });
});

contractsRouter.put("/:id", async (_req, res) => {
  res.status(501).json({ error: "Not built yet" });
});
