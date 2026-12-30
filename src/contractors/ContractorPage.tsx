import { useQuery } from "@tanstack/react-query";
import { Button, Card, Message, PageTitle, Table, Td, Th } from "../ui.tsx";
import { getContractor, type ContractorDetail } from "./api.ts";

export function ContractorPage({
  id,
  onBack,
}: {
  id: number;
  onBack: () => void;
}) {
  const { data, error, isLoading, refetch } = useQuery<ContractorDetail>({
    queryKey: ["contractor", id],
    queryFn: ({ signal }) => getContractor(id, signal),
    retry: false,
  });

  return (
    <>
      <div className="mb-6">
        <Button onClick={onBack}>← Back</Button>
      </div>
      {isLoading && <Message>Loading...</Message>}
      {error && (
        <Message>
          {error.message}
          <Button onClick={() => refetch()}>Try again</Button>
        </Message>
      )}
      {data && (
        <>
          <PageTitle>{data.fullName}</PageTitle>
          <Card>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="font-medium text-slate-500">Email</dt>
                <dd className="mt-1">{data.email ?? "No email"}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Country</dt>
                <dd className="mt-1">{data.country}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Company</dt>
                <dd className="mt-1">{data.company}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Active contracts</dt>
                <dd className="mt-1">{data.activeContracts}</dd>
              </div>
            </dl>
          </Card>
          {data.paid.length === 0 ? (
            <Message>No payments yet</Message>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Currency</Th>
                  <Th>Paid</Th>
                </tr>
              </thead>
              <tbody>
                {data.paid.map((p) => (
                  <tr key={p.currency}>
                    <Td>{p.currency}</Td>
                    <Td>{p.total}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </>
      )}
    </>
  );
}
