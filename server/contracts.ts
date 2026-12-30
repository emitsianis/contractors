import { Router } from "express";
import { pool } from "./db.ts";
import z from "zod";
import { contractSchema } from "../shared/contract.ts";
import { firstErrors, idParamSchema } from "./utils.ts";

export const contractsRouter = Router();

// The rate comes back as text, "4200.00".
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


contractsRouter.post("/", async (req, res) => {
  const result = z.safeParse(contractSchema, req.body);
  if (result.error) {
    return res.status(400).json({ errors: firstErrors(result.error) });
  }

  const { title, contractorId, monthlyRate, startDate, endDate, currency } =
    result.data;

  if (!idParamSchema.safeParse({ id: contractorId }).success) {
    return res
      .status(400)
      .json({ errors: { contractorId: "Contractor not found" } });
  }

  let data;
  try {
    data = await pool.query(
      /* sql */ `
        INSERT INTO
          contracts (
            contractor_id,
            title,
            monthly_rate,
            currency,
            start_date,
            end_date
          )
        VALUES
          ($1, $2, $3, $4, $5, $6)
        RETURNING
          id
      `,
      [contractorId, title, monthlyRate, currency, startDate, endDate],
    );
  } catch (error) {
    if ((error as { code?: string }).code === "23503") {
      return res
        .status(400)
        .json({ errors: { contractorId: "Contractor not found" } });
    }
    throw error;
  }

  const contract = await findContract(data.rows[0].id);

  res.status(201).json(contract);
});

contractsRouter.put("/:id", async (req, res) => {
  const result = z.safeParse(contractSchema, req.body);
  if (result.error) {
    return res.status(400).json({ errors: firstErrors(result.error) });
  }

  const params = idParamSchema.safeParse(req.params);
  if (!params.success)
    return res.status(404).json({ error: "Contract not found" });

  const { id } = params.data;

  let contract = await findContract(id);
  if (!contract) return res.status(404).json({ error: "Contract not found" });

  const { title, monthlyRate, startDate, endDate, currency } = result.data;

  await pool.query(
    /* sql */ `
      UPDATE contracts
      SET
        title = $1,
        monthly_rate = $2,
        currency = $3,
        start_date = $4,
        end_date = $5
      WHERE
        id = $6
    `,
    [title, monthlyRate, currency, startDate, endDate, id],
  );

  contract = await findContract(id);

  res.status(200).json(contract);
});
