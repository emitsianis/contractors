/*
 * FEATURE 1, part 2 of 2: the page   (do server/contractors.ts first)
 *
 * A search box and a table: Name, Email, Country, Company, Active contracts.
 *
 * Rules:
 *   1. Everyone is listed when the page opens.
 *   2. Typing searches on the server, 300 ms after the last key press.
 *   3. "  ana " and "ana" are the same search: no second request.
 *   4. First load shows "Loading...".
 *   5. An error shows a message and a "Try again" button that works.
 *   6. No results shows:  No contractors match "zzz".
 *   7. A missing email shows "no email".
 *   8. An old, slow answer never replaces a newer one.
 *
 * Use TanStack Query (like react-06) and the parts in src/ui.tsx.
 * Put the type and the fetch function in src/contractors/api.ts.
 * fetch('/api/contractors?q=...') already reaches the server.
 *
 * To see rule 5: stop the API, or throw an error in your route.
 *
 * Bonus: keep the old table on screen while the next search loads, instead
 *        of flashing "Loading...". Look up  placeholderData.
 *
 * Before you say done, click through rules 1 to 8 once.
 *
 * Then answer here: what is in state, and what is not?
 * The text the user types in the search input is in state, because it is a direct result of their actions and can not be derived.
 * Everything else can be derived from their input, so it's not in state.
 */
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
