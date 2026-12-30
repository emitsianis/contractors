import z from "zod";

/** The :id of a route. The max is the biggest int in Postgres. */
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive().max(2147483647),
});

export function firstErrors(error: z.ZodError) {
  const { fieldErrors } = z.flattenError(error);
  return Object.fromEntries(
    Object.entries<string[]>(fieldErrors).map(([field, messages]) => [
      field,
      messages[0],
    ]),
  );
}
