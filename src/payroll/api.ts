export type PayrollRun = {
  id: number;
  month: string;
  payments: number;
};

/** When it fails, the error's message is the text to show to the user. */
export async function runPayroll(month: string): Promise<PayrollRun> {
  const response = await fetch("/api/payroll", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ month }),
  }).catch(() => null);

  const body = await response?.json().catch(() => null);
  if (response?.ok && body) return body;

  // A 500 has a text too, but it doesn't explain anything.
  const explained =
    response && response.status < 500 && (body?.error ?? body?.errors?.month);
  throw new Error(explained || "Something went wrong, try again");
}
