import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { ContractorPage } from "./ContractorPage.tsx";

const maria = {
  id: 1,
  fullName: "Maria Papadopoulou",
  email: "maria@mail.gr",
  country: "GR",
  company: "Acme Corp",
  activeContracts: 1,
  paid: [{ currency: "EUR", total: "12600.00" }],
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function openPage(
  fakeFetch: (url: string) => Promise<Response>,
  onBack = vi.fn(),
) {
  vi.stubGlobal("fetch", vi.fn(fakeFetch));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ContractorPage id={1} onBack={onBack} />
    </QueryClientProvider>,
  );
}

test("the first load shows Loading..., then the contractor", async () => {
  let answer = (_response: Response) => {};
  openPage(() => new Promise((resolve) => (answer = resolve)));

  expect(screen.getByText("Loading...")).toBeTruthy();

  answer(Response.json(maria));
  expect(await screen.findByText("Maria Papadopoulou")).toBeTruthy();
  expect(screen.queryByText("Loading...")).toBeNull();
});

test("shows all contractor fields", async () => {
  openPage(async () => Response.json(maria));

  expect(await screen.findByText("Maria Papadopoulou")).toBeTruthy();
  expect(screen.getByText("maria@mail.gr")).toBeTruthy();
  expect(screen.getByText("GR")).toBeTruthy();
  expect(screen.getByText("Acme Corp")).toBeTruthy();
  expect(screen.getByText("1")).toBeTruthy();
});

test("shows paid totals", async () => {
  openPage(async () => Response.json(maria));

  expect(await screen.findByText("EUR")).toBeTruthy();
  expect(screen.getByText("12600.00")).toBeTruthy();
});

test("a missing email shows 'No email'", async () => {
  openPage(async () => Response.json({ ...maria, email: null }));

  expect(await screen.findByText("No email")).toBeTruthy();
});

test("no payments shows 'No payments yet'", async () => {
  openPage(async () => Response.json({ ...maria, paid: [] }));

  expect(await screen.findByText("No payments yet")).toBeTruthy();
});

test("an error shows the message and a Try again button", async () => {
  openPage(async () => new Response(null, { status: 500 }));

  expect(await screen.findByText("Something went wrong")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
});

test("the back button calls onBack", async () => {
  const onBack = vi.fn();
  openPage(async () => Response.json(maria), onBack);

  await userEvent.click(screen.getByRole("button", { name: /back/i }));
  expect(onBack).toHaveBeenCalledOnce();
});
