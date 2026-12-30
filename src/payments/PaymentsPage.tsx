import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  Button,
  Field,
  Message,
  PageTitle,
  Select,
  Table,
  Td,
  Th,
} from "../ui.tsx";
import { getPayments, type Payment } from "./api.ts";

export function PaymentsPage() {
  const [status, setStatus] = useState("");
  const [month, setMonth] = useState("");

  const { data: allData } = useQuery<Payment[]>({
    queryKey: ["payments", "", ""],
    queryFn: ({ signal }) => getPayments("", "", signal),
    retry: false,
    staleTime: 60_000,
  });

  const months = useMemo(
    () =>
      [...new Set(allData?.map((p) => p.paidOn.slice(0, 7)))].sort().reverse(),
    [allData],
  );

  const { data, error, isLoading, refetch, isPlaceholderData } = useQuery<
    Payment[]
  >({
    queryKey: ["payments", status, month],
    queryFn: ({ signal }) => getPayments(status, month, signal),
    retry: false,
    staleTime: 60_000,
    placeholderData: (previousData) => previousData,
  });

  return (
    <>
      <PageTitle>Payments</PageTitle>
      <div className="flex flex-wrap gap-4">
        <div className="w-40">
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              <option value="paid">paid</option>
              <option value="pending">pending</option>
              <option value="failed">failed</option>
            </Select>
          </Field>
        </div>
        <div className="w-40">
          <Field label="Month">
            <Select value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="">All</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </div>
      {(isLoading || (isPlaceholderData && !data?.length)) && (
        <Message>Loading...</Message>
      )}
      {error && (
        <Message>
          {error.message}
          <Button onClick={() => refetch()}>Try again</Button>
        </Message>
      )}
      {data && !data.length && !isPlaceholderData && (
        <Message>No results match your filters</Message>
      )}
      {data && data.length > 0 && (
        <Table>
          <thead>
            <tr>
              <Th>Contractor</Th>
              <Th>Amount</Th>
              <Th>Currency</Th>
              <Th>Paid On</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {data.map((payment) => (
              <tr key={payment.id}>
                <Td>{payment.contractorName}</Td>
                <Td>{payment.amount}</Td>
                <Td>{payment.currency}</Td>
                <Td>{payment.paidOn}</Td>
                <Td>{payment.status}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
