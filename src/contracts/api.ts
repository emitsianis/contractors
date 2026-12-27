import { type ContractInput } from "../../shared/contract";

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

export class FieldsError extends Error {
  fields: Record<string, string>;

  constructor(fields: Record<string, string>) {
    super("Some fields are wrong");
    this.fields = fields;
  }
}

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

  if (response.status === 400) {
    const body = await response.json();
    throw new FieldsError(body.errors);
  }

  if (!response.ok) throw new Error("Could not save contract");
  return response.json();
}
