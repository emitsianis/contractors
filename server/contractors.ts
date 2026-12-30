import { Router } from "express";
import { pool } from "./db.ts";
import { idParamSchema } from "./utils.ts";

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
