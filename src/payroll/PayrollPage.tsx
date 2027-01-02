import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import { Button, Card, Field, Message, PageTitle, Select } from "../ui.tsx";
import { runPayroll } from "./api.ts";

const mutationKey = ["payroll"];

/** Newest first, like 2026-12. In UTC, like the check on the server. */
function lastMonths(count: number) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i))
      .toISOString()
      .slice(0, 7),
  );
}

export function PayrollPage() {
  const queryClient = useQueryClient();
  const [month, setMonth] = useState("");

  const { data, error, mutate, reset } = useMutation({
    mutationKey,
    mutationFn: runPayroll,
    // Offline it must fail, not wait and run payroll later.
    networkMode: "always",
    // Also after an error: the answer can get lost after the payments are saved.
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
    },
  });

  // Not the mutation's own isPending, which is lost when the user leaves the
  // page and comes back.
  const isPending = useIsMutating({ mutationKey }) > 0;

  function run() {
    // The button is disabled a moment after the click, so check here too.
    if (queryClient.isMutating({ mutationKey }) === 0) mutate(month);
  }

  return (
    <>
      <PageTitle>Payroll</PageTitle>
      <Card>
        <Field label="Month">
          <Select
            value={month}
            disabled={isPending}
            onChange={(e) => {
              setMonth(e.target.value);
              reset();
            }}
          >
            <option value="">Choose a month</option>
            {lastMonths(12).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </Field>
        <Button disabled={!month || isPending} onClick={run}>
          Run payroll
        </Button>
      </Card>
      {data && (
        <Message>
          {`Payroll for ${data.month} was run. ${data.payments} payments are pending.`}
        </Message>
      )}
      {error && <Message>{error.message}</Message>}
    </>
  );
}
