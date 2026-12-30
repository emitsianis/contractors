import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { PaymentsPage } from "./PaymentsPage.tsx";

const paid = {
  id: 1,
  contractorName: "Ana Silva",
  amount: "4200.00",
  currency: "EUR",
  paidOn: "2026-10-31",
  status: "paid",
};

const pending = {
  id: 2,
  contractorName: "Bob Jones",
  amount: "1500.00",
  currency: "USD",
  paidOn: "2026-11-30",
  status: "pending",
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function openPage(fakeFetch: (url: string) => Promise<Response>) {
  vi.stubGlobal("fetch", vi.fn(fakeFetch));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PaymentsPage />
    </QueryClientProvider>,
  );
}

test("the first load shows Loading..., then the table", async () => {
  let answer = (_response: Response) => {};
  openPage(() => new Promise((resolve) => (answer = resolve)));

  expect(screen.getByText("Loading...")).toBeTruthy();

  answer(Response.json([paid, pending]));
  expect(await screen.findByText("Ana Silva")).toBeTruthy();
  expect(screen.queryByText("Loading...")).toBeNull();
});

test("table shows contractor, amount, currency, paid on, status columns", async () => {
  openPage(async () => Response.json([paid]));

  await screen.findByText("Ana Silva");
  expect(screen.getByText("4200.00")).toBeTruthy();
  expect(screen.getByText("EUR")).toBeTruthy();
  expect(screen.getByText("2026-10-31")).toBeTruthy();
  expect(screen.getAllByText("paid").length).toBeGreaterThan(0);
});

test("each value is under its own column", async () => {
  openPage(async () => Response.json([paid]));
  await screen.findByText("Ana Silva");

  const texts = (role: string) =>
    screen.getAllByRole(role).map((cell) => cell.textContent);
  expect(texts("columnheader")).toStrictEqual([
    "Contractor",
    "Amount",
    "Currency",
    "Paid On",
    "Status",
  ]);
  expect(texts("cell")).toStrictEqual([
    "Ana Silva",
    "4200.00",
    "EUR",
    "2026-10-31",
    "paid",
  ]);
});

test("status filter fetches only matching payments", async () => {
  openPage(async (url) => {
    if (url.includes("status=paid")) return Response.json([paid]);
    return Response.json([paid, pending]);
  });

  await screen.findByText("Bob Jones");

  await userEvent.selectOptions(
    screen.getByRole("combobox", { name: "Status" }),
    "paid",
  );

  await screen.findByText("Ana Silva");
  expect(screen.queryByText("Bob Jones")).toBeNull();
});

test("month filter fetches only matching payments", async () => {
  openPage(async (url) => {
    if (url.includes("month=2026-10")) return Response.json([paid]);
    return Response.json([paid, pending]);
  });

  await screen.findByText("Bob Jones");

  await userEvent.selectOptions(
    screen.getByRole("combobox", { name: "Month" }),
    "2026-10",
  );

  await screen.findByText("Ana Silva");
  expect(screen.queryByText("Bob Jones")).toBeNull();
});

test("no matching results shows the right message", async () => {
  openPage(async (url) => {
    if (url.includes("status=failed")) return Response.json([]);
    return Response.json([paid]);
  });

  await screen.findByText("Ana Silva");

  await userEvent.selectOptions(
    screen.getByRole("combobox", { name: "Status" }),
    "failed",
  );

  expect(await screen.findByText("No results match your filters")).toBeTruthy();
  expect(screen.queryByText("Ana Silva")).toBeNull();
});

test("the old table stays while the next filter loads", async () => {
  let answer = (_response: Response) => {};
  openPage((url) => {
    if (!url.includes("?")) {
      return Promise.resolve(Response.json([paid, pending]));
    }
    return new Promise((resolve) => (answer = resolve));
  });
  await screen.findByText("Bob Jones");

  await userEvent.selectOptions(
    screen.getByRole("combobox", { name: "Status" }),
    "paid",
  );

  expect(screen.getByText("Bob Jones")).toBeTruthy();
  expect(screen.queryByText("Loading...")).toBeNull();

  answer(Response.json([paid]));
  await waitFor(() => expect(screen.queryByText("Bob Jones")).toBeNull());
  expect(screen.getByText("Ana Silva")).toBeTruthy();
});

test("'No results' doesn't show while the next filter loads", async () => {
  openPage((url) => {
    if (!url.includes("?")) return Promise.resolve(Response.json([paid]));
    if (url.includes("status=failed")) {
      return Promise.resolve(Response.json([]));
    }
    return new Promise<Response>(() => {});
  });
  await screen.findByText("Ana Silva");

  const status = screen.getByRole("combobox", { name: "Status" });
  await userEvent.selectOptions(status, "failed");
  await screen.findByText("No results match your filters");

  await userEvent.selectOptions(status, "pending");
  expect(await screen.findByText("Loading...")).toBeTruthy();
  expect(screen.queryByText("No results match your filters")).toBeNull();
});

test("the filters have visible labels", async () => {
  openPage(async () => Response.json([paid]));
  await screen.findByText("Ana Silva");

  expect(screen.getByText("Status", { selector: "label" })).toBeTruthy();
  expect(screen.getByText("Month", { selector: "label" })).toBeTruthy();
});

test("both filters are used together", async () => {
  openPage(async (url) => {
    if (url.includes("status=paid") && url.includes("month=2026-11")) {
      return Response.json([]);
    }
    return Response.json([paid, pending]);
  });
  await screen.findByText("Bob Jones");

  await userEvent.selectOptions(
    screen.getByRole("combobox", { name: "Status" }),
    "paid",
  );
  await userEvent.selectOptions(
    screen.getByRole("combobox", { name: "Month" }),
    "2026-11",
  );

  expect(await screen.findByText("No results match your filters")).toBeTruthy();
});

test("every month can be chosen, newest first, also after filtering", async () => {
  openPage(async (url) =>
    Response.json(url.includes("?") ? [paid] : [paid, pending]),
  );
  await screen.findByText("Bob Jones");

  const month = screen.getByRole("combobox", { name: "Month" });
  const options = () =>
    within(month)
      .getAllByRole("option")
      .map((option) => option.textContent);
  expect(options()).toStrictEqual(["All", "2026-11", "2026-10"]);

  await userEvent.selectOptions(month, "2026-10");
  await waitFor(() => expect(screen.queryByText("Bob Jones")).toBeNull());
  expect(options()).toStrictEqual(["All", "2026-11", "2026-10"]);
});

test("error shows message and try again button that works", async () => {
  let calls = 0;
  openPage(async () => {
    if (calls++ === 0) return new Response(null, { status: 500 });
    return Response.json([paid]);
  });

  expect(await screen.findByText("Something went wrong")).toBeTruthy();

  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Ana Silva")).toBeTruthy();
});
