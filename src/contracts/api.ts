import type { ContractInput } from "../../shared/contract";

export type Contract = {
  id: number;
  contractorId: number;
  contractorName: string;
  title: string;
  monthlyRate: string;
  currency: string;
  startDate: string;
  endDate: string | null;
};

export async function getContracts(signal: AbortSignal): Promise<Contract[]> {
  const response = await fetch("/api/contracts", { signal });
  if (!response.ok) throw new Error("Could not load contracts");
  return response.json();
}

export async function saveContract(
  contract: ContractInput,
  id?: number,
): Promise<Contract> {
  const response = await fetch(`/api/contracts${id ? "/" + id : ""}`, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(contract),
  });

  if (!response.ok) throw new Error("Could not save contract");
  return response.json();
}
