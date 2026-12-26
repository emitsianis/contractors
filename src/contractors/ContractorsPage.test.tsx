/*
 * Page tests: they open the page in a fake browser and look at what a user
 * would see. The API is replaced by a fake fetch, so each test decides what
 * the "server" answers, and when.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { ContractorsPage } from "./ContractorsPage.tsx";

const ana = {
  id: 3,
  fullName: "Ana Silva",
  email: null,
  country: "PT",
  company: "Acme Corp",
  activeContracts: 1,
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function openPage(fakeFetch: (url: string) => Promise<Response>) {
  vi.stubGlobal("fetch", vi.fn(fakeFetch));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ContractorsPage />
    </QueryClientProvider>,
  );
}

// This is the bug with the bracket: the API checks could not see it.
test("the first load shows Loading..., then the table", async () => {
  let answer = (_response: Response) => {};
  openPage(() => new Promise((resolve) => (answer = resolve)));

  expect(screen.getByText("Loading...")).toBeTruthy();

  answer(Response.json([ana]));
  expect(await screen.findByText("Ana Silva")).toBeTruthy();
  expect(screen.queryByText("Loading...")).toBeNull();
});

test("no results shows what was searched", async () => {
  openPage(async (url) => Response.json(url.endsWith("q=") ? [ana] : []));
  await screen.findByText("Ana Silva");

  await userEvent.type(screen.getByRole("textbox"), "zzz");

  expect(await screen.findByText(/No contractors match "zzz"/)).toBeTruthy();
});
