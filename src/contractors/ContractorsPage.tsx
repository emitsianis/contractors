import { useQuery } from "@tanstack/react-query";
import { PageTitle, Table, Th, Td, Message, Input, Button } from "../ui.tsx";
import { useState } from "react";
import { getContractors, type Contractor } from "./api.ts";
import { useDebouncedValue } from "../hooks/useDebouncedValue.ts";

export function ContractorsPage({
  onSelect,
}: {
  onSelect?: (id: number) => void;
}) {
  const [text, setText] = useState("");
  const query = useDebouncedValue(text.trim());

  const { data, error, isLoading, refetch, isPlaceholderData } = useQuery<
    Contractor[]
  >({
    queryKey: ["contractors", query],
    queryFn: ({ signal }) => getContractors(query, signal),
    retry: false,
    staleTime: 60_000,
    placeholderData: (previousData) => previousData,
  });

  return (
    <>
      <PageTitle>Contractors</PageTitle>
      <Input
        placeholder="Search the contractors..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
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
        <Message>No contractors match "{query}"</Message>
      )}
      {data && data.length > 0 && (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Country</Th>
              <Th>Company</Th>
              <Th>Active Contracts</Th>
              {onSelect && <Th />}
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id}>
                <Td>{item.fullName}</Td>
                <Td>{item.email ?? "No email"}</Td>
                <Td>{item.country}</Td>
                <Td>{item.company}</Td>
                <Td>{item.activeContracts}</Td>
                {onSelect && (
                  <Td>
                    <Button onClick={() => onSelect(item.id)}>View</Button>
                  </Td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
