import z from "zod";

export function firstErrors(error: z.ZodError) {
  const { fieldErrors } = z.flattenError(error);
  return Object.fromEntries(
    Object.entries<string[]>(fieldErrors).map(([field, messages]) => [
      field,
      messages[0],
    ]),
  );
}
