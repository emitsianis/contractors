/*
 * The rules of a contract, used by both the API and the form.
 * The rate is text on purpose, so money stays exact.
 */
import { z } from "zod";

export const contractSchema = z
  .object({
    contractorId: z.number("Choose a contractor").int().min(1),
    title: z.string("Title is required").trim().min(1),
    monthlyRate: z
      .string("Enter an amount like 4200.50")
      .regex(/^\d{1,8}(\.\d{1,2})?$/)
      .refine((val) => parseFloat(val) > 0),
    currency: z.enum(["EUR", "USD", "GBP"], "Choose a currency"),
    startDate: z.iso.date("Enter a start date"),
    endDate: z.iso.date("Enter a valid end date").nullable(),
  })
  .refine((data) => !data.endDate || data.endDate >= data.startDate, {
    error: "End date is before the start",
    path: ["endDate"],
  });

/** What the form sends. The type comes from the schema, so they can't differ. */
export type ContractInput = z.infer<typeof contractSchema>;
