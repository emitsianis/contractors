export type Payment = {
  id: number;
  contractorName: string;
  amount: string;
  currency: string;
  paidOn: string;
  status: "paid" | "pending" | "failed";
};

export async function getPayments(
  status: string,
  month: string,
  signal: AbortSignal,
): Promise<Payment[]> {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (month) params.set("month", month);
  const query = params.toString() ? `?${params}` : "";
  const response = await fetch(`/api/payments${query}`, { signal });
  if (!response.ok) throw new Error("Something went wrong");
  return response.json();
}
