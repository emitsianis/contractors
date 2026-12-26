/*
 * Ready made: the same pattern as ContractorsPage, so there is nothing new to
 * learn by typing it. The form is yours: ContractForm.tsx
 */
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button, Message, PageTitle, Table, Td, Th } from "../ui.tsx";
import { getContracts, type Contract } from "./api.ts";
import { ContractForm } from "./ContractForm.tsx";

export function ContractsPage() {
  // null: form closed, "new": adding, a contract: editing that one
  const [editing, setEditing] = useState<Contract | "new" | null>(null);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["contracts"],
    queryFn: ({ signal }) => getContracts(signal),
  });

  return (
    <>
      <PageTitle>Contracts</PageTitle>
      <div className="mb-4">
        <Button onClick={() => setEditing("new")}>Add contract</Button>
      </div>

      {editing && (
        <ContractForm
          contract={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}

      {isLoading && <Message>Loading...</Message>}
      {error && (
        <Message>
          {error.message}
          <Button onClick={() => refetch()}>Try again</Button>
        </Message>
      )}
      {data && (
        <Table>
          <thead>
            <tr>
              <Th>Contractor</Th>
              <Th>Title</Th>
              <Th>Monthly rate</Th>
              <Th>Start</Th>
              <Th>End</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {data.map((contract) => (
              <tr key={contract.id}>
                <Td>{contract.contractorName}</Td>
                <Td>{contract.title}</Td>
                <Td>
                  {contract.monthlyRate} {contract.currency}
                </Td>
                <Td>{contract.startDate}</Td>
                <Td>{contract.endDate ?? "Active"}</Td>
                <Td>
                  <Button onClick={() => setEditing(contract)}>Edit</Button>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
