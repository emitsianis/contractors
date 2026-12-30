export type Contractor = {
  id: number;
  fullName: string;
  email: string | null;
  country: string;
  company: string;
  activeContracts: number;
};

export type ContractorDetail = Contractor & {
  paid: Array<{ currency: string; total: string }>;
};

export async function getContractors(
  q: string,
  signal: AbortSignal,
): Promise<Contractor[]> {
  const response = await fetch(`/api/contractors?q=${encodeURIComponent(q)}`, {
    signal,
  });

  if (!response.ok) throw new Error("Something went wrong");

  return await response.json();
}

export async function getContractor(
  id: number,
  signal: AbortSignal,
): Promise<ContractorDetail> {
  const response = await fetch(`/api/contractors/${id}`, { signal });

  if (!response.ok) throw new Error("Something went wrong");

  return await response.json();
}
