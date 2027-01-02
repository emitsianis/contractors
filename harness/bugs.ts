/*
 * Bugs that npm run bugs plants one at a time, to see if a check notices.
 * find must be in the file exactly once. If you change the code, change it
 * here too.
 */
export type Bug = { name: string; file: string; find: string; replace: string };

export const bugs: Bug[] = [
  {
    name: "count comes back as text",
    file: "server/contractors.ts",
    find: "count(cn.id)::int",
    replace: "count(cn.id)",
  },
  {
    name: "people with no contract disappear",
    file: "server/contractors.ts",
    find: "LEFT JOIN contracts",
    replace: "JOIN contracts",
  },
  {
    name: "Loading... is missing on the first load",
    file: "src/contractors/ContractorsPage.tsx",
    find: "{(isLoading || (isPlaceholderData && !data?.length)) && (",
    replace: "{isPlaceholderData && !data?.length && (",
  },
  {
    name: "wrong 'No contractors match' while loading",
    file: "src/contractors/ContractorsPage.tsx",
    find: "!data.length && !isPlaceholderData && (",
    replace: "!data.length && (",
  },
  {
    name: "every key press sends a request",
    file: "src/contractors/ContractorsPage.tsx",
    find: "useDebouncedValue(text.trim())",
    replace: "useDebouncedValue(text.trim(), 0)",
  },
  {
    name: "wrong order of $ params in postgres query",
    file: "server/contracts.ts",
    find: "[contractorId, title, monthlyRate, currency, startDate, endDate]",
    replace: "[contractorId, title, monthlyRate, currency, endDate, startDate]",
  },
  {
    name: "a new contract goes to the wrong contractor",
    file: "src/contracts/ContractForm.tsx",
    find: "contractorId: Number(formValue.contractorId),",
    replace: "contractorId: 1,",
  },
  {
    name: "the untrimmed value is used as a query",
    file: "src/contractors/ContractorsPage.tsx",
    find: "const query = useDebouncedValue(text.trim())",
    replace: "const query = useDebouncedValue(text)",
  },
  {
    name: "a missing email is not covered in the ui",
    file: "src/contractors/ContractorsPage.tsx",
    find: `Td>{item.email ?? "No email"}</Td>`,
    replace: `Td>{item.email}</Td>`,
  },
  {
    name: "no empty option, ui and state differ",
    file: "src/contracts/ContractForm.tsx",
    find: `<option value="">Choose a contractor</option>`,
    replace: "",
  },
  {
    name: "payments come back oldest first",
    file: "server/payments.ts",
    find: "p.paid_on DESC,\n        p.id DESC",
    replace: "p.paid_on ASC, p.id ASC",
  },
  {
    name: "status filter compares the wrong column",
    file: "server/payments.ts",
    find: "p.status = $1",
    replace: "p.currency = $1",
  },
  {
    name: "month filter matches year instead of year-month",
    file: "server/payments.ts",
    find: "TO_CHAR(p.paid_on, 'YYYY-MM')",
    replace: "TO_CHAR(p.paid_on, 'YYYY')",
  },
  {
    name: "any status value is accepted",
    file: "server/payments.ts",
    find: `z.enum(["paid", "pending", "failed"], "Invalid status").optional()`,
    replace: "z.string().optional()",
  },
  {
    name: "invalid month format passes validation",
    file: "server/utils.ts",
    find: `.regex(/^\\d{4}-(0[1-9]|1[0-2])$/, "Invalid month")`,
    replace: "",
  },
  {
    name: "payments of the same day come in random order",
    file: "server/payments.ts",
    find: "p.paid_on DESC,\n        p.id DESC",
    replace: "p.paid_on DESC",
  },
  {
    name: "total payments are not a number",
    file: "server/payments.ts",
    find: "count(*)::int as payments",
    replace: "count(*) payments",
  },
  {
    name: "paid total includes pending and failed payments",
    file: "server/contractors.ts",
    find: "AND p.status = 'paid'",
    replace: "",
  },
  {
    name: "unknown contractor id returns 200 instead of 404",
    file: "server/contractors.ts",
    find: "if (!contractor) {\n    return res.status(404)",
    replace: "if (!contractor) {\n    return res.status(200)",
  },
  {
    name: "invalid contractor id is not rejected",
    file: "server/contractors.ts",
    find: "if (!parsed.success) {\n    return res.status(404)",
    replace: "if (!parsed.success) {\n    return res.status(200)",
  },
  {
    name: "paid is null when contractor has no payments",
    file: "server/contractors.ts",
    find: "paid: paidResult.rows }",
    replace: "paid: paidResult.rows[0] ?? null }",
  },
  {
    name: "paid total comes back as a number not text",
    file: "server/contractors.ts",
    find: "sum(p.amount) as total",
    replace: "sum(p.amount)::float as total",
  },
  {
    name: "two currencies are summed together in paid",
    file: "server/contractors.ts",
    find: "sum(p.amount) as total",
    replace: "sum(sum(p.amount)) OVER () as total",
  },
  {
    name: "an id too big for the database is accepted",
    file: "server/utils.ts",
    find: ".max(2147483647)",
    replace: "",
  },
  {
    name: "a contractor id too big for the database is accepted",
    file: "server/contracts.ts",
    find: "if (!idParamSchema.safeParse({ id: contractorId }).success) {",
    replace: "if (false) {",
  },
  {
    name: "the payments page does not send the status filter",
    file: "src/payments/api.ts",
    find: `if (status) params.set("status", status);`,
    replace: "",
  },
  {
    name: "the payments page does not send the month filter",
    file: "src/payments/api.ts",
    find: `if (month) params.set("month", month);`,
    replace: "",
  },
  {
    name: "no message when no payments match",
    file: "src/payments/PaymentsPage.tsx",
    find: "No results match your filters",
    replace: "",
  },
  {
    name: "wrong 'No results' while payments load",
    file: "src/payments/PaymentsPage.tsx",
    find: "!data.length && !isPlaceholderData && (",
    replace: "!data.length && (",
  },
  {
    name: "the old payments disappear while a filter loads",
    file: "src/payments/PaymentsPage.tsx",
    find: "    placeholderData: (previousData) => previousData,\n",
    replace: "",
  },
  {
    name: "Loading... is missing on the first load of payments",
    file: "src/payments/PaymentsPage.tsx",
    find: "{(isLoading || (isPlaceholderData && !data?.length)) && (",
    replace: "{isPlaceholderData && !data?.length && (",
  },
  {
    name: "a failed payments request shows no error",
    file: "src/payments/PaymentsPage.tsx",
    find: "{error && (",
    replace: "{false && (",
  },
  {
    name: "Try again does nothing on the payments page",
    file: "src/payments/PaymentsPage.tsx",
    find: "onClick={() => refetch()}",
    replace: "",
  },
  {
    name: "the status filter has no visible label",
    file: "src/payments/PaymentsPage.tsx",
    find: `<Field label="Status">`,
    replace: `<Field label="">`,
  },
  {
    name: "the month filter has no visible label",
    file: "src/payments/PaymentsPage.tsx",
    find: `<Field label="Month">`,
    replace: `<Field label="">`,
  },
  {
    name: "the month list has only the months of the filtered payments",
    file: "src/payments/PaymentsPage.tsx",
    find: `["payments", "", ""],\n    queryFn: ({ signal }) => getPayments("", "", signal)`,
    replace: `["payments", status, month],\n    queryFn: ({ signal }) => getPayments(status, month, signal)`,
  },
  {
    name: "the month list starts with the oldest month",
    file: "src/payments/PaymentsPage.tsx",
    find: ".sort().reverse()",
    replace: ".sort()",
  },
  {
    name: "the payments table shows no status",
    file: "src/payments/PaymentsPage.tsx",
    find: "<Td>{payment.status}</Td>",
    replace: "<Td>{null}</Td>",
  },
  {
    name: "a contract that ends during the month is not paid",
    file: "server/payroll.ts",
    find: "OR end_date >= ($1 || '-01')::date",
    replace: "OR end_date >= ($1 || '-01')::date + interval '1 month'",
  },
  {
    name: "a month with no active contracts is saved as run",
    file: "server/payroll.ts",
    find: `if (payments.rowCount === 0) {
      await client.query("ROLLBACK");`,
    replace: `if (payments.rowCount === 0) {
     await client.query("COMMIT");
    `,
  },
  {
    name: "the transaction stays open when there are no active contracts",
    file: "server/payroll.ts",
    find: `if (payments.rowCount === 0) {
      await client.query("ROLLBACK");`,
    replace: `if (payments.rowCount === 0) {`,
  },
  {
    name: "payments are dated the first day of the next month",
    file: "server/payroll.ts",
    find: "- interval '1 day'",
    replace: "",
  },
  {
    name: "the same month can be paid twice",
    file: "db/schema.sql",
    find: "month text NOT NULL UNIQUE",
    replace: "month text NOT NULL",
  },
];
