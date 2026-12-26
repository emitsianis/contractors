/*
 * FEATURE 2, step 1 of 4: the rules of a contract, with Zod
 *
 * Zod describes what valid data looks like, and checks real data against it
 * while the app runs (a TypeScript type can't do that). This file is used by
 * the API and by the form, so the rules exist only once.
 *
 * A tiny Zod example:
 *   const person = z.object({ name: z.string().min(1, 'Name is required') })
 *   person.safeParse({ name: '' })   { success: false, error: ... }
 *   person.safeParse({ name: 'A' })  { success: true, data: { name: 'A' } }
 *
 * Finish the schema. The rules, with the message for each:
 *   contractorId  a positive whole number         Choose a contractor
 *   title         text, spaces around it removed,
 *                 not empty                       Title is required
 *   monthlyRate   text like "4200" or "4200.50":
 *                 up to 8 digits, at most 2
 *                 decimals, more than 0           Enter an amount like 4200.50
 *   currency      EUR, USD or GBP                 Choose a currency
 *   startDate     a real date, "2026-01-31"       Enter a start date
 *   endDate       the same, or null (no end)      Enter a valid end date
 *                 and not before startDate        End date is before the start
 *                 (this error belongs to endDate)
 *
 * The rate is text on purpose: money stays exact, and inputs give text anyway.
 *
 * Look up in the Zod docs: regex, enum, iso.date, nullable, refine (path).
 * Check your work:  npm run check
 */
import { z } from "zod";

export const contractSchema = z
  .object({
    contractorId: z.number("Choose a contractor").int().min(1),
    title: z.string("Title is required").trim().min(1),
    monthlyRate: z
      .string()
      .regex(/^\d{1,8}(\.\d{1,2})?$/, {
        message: "Enter an amount like 4200.50",
      })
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
