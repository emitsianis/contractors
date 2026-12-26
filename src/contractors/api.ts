export type Contractor = {
  id: number;
  fullName: string;
  email: string | null;
  country: string;
  company: string;
  activeContracts: number;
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
