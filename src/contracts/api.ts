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

// Yours (step 3): one function that sends a contract, as POST or PUT.
