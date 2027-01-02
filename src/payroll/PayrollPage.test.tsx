/*
 * Page tests for running payroll. They open the whole app and use the navbar,
 * because the new payments must also show on the payments tab.
 */
import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../App.tsx";

const november = {
  id: 1,
  contractorName: "Ana Silva",
  amount: "3800.00",
  currency: "EUR",
  paidOn: "2026-11-30",
  status: "paid",
};
const december = [
  { ...november, id: 32, paidOn: "2026-12-31", status: "pending" },
  {
    id: 33,
    contractorName: "John Carter",
    amount: "7500.00",
    currency: "USD",
    paidOn: "2026-12-31",
    status: "pending",
  },
];

const ranDecember = () =>
  Response.json({ id: 4, month: "2026-12", payments: 14 }, { status: 201 });
const alreadyRun = () =>
  Response.json(
    { error: "Payroll for 2026-12 was already run" },
    { status: 409 },
  );

const successText = "Payroll for 2026-12 was run. 14 payments are pending.";
const unknownErrorText = "Something went wrong, try again";

beforeEach(() => {
  // Only the date is fake, so that waiting still works.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-15T12:00:00Z") });
});

afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

/** Opens the app on the payroll tab. post answers POST /api/payroll. */
async function openPage(post: () => Response | Promise<Response>) {
  let payments = [november];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, options?: RequestInit) => {
      if (options?.method === "POST") {
        const response = await post();
        if (response.ok) payments = [...december, november];
        return response;
      }
      return Response.json(url.startsWith("/api/payments") ? payments : []);
    }),
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <App />
    </QueryClientProvider>,
  );
  await goTo("payroll");
}

const goTo = (tab: string) =>
  userEvent.click(
    within(screen.getByRole("navigation")).getByRole("button", { name: tab }),
  );

const monthField = () =>
  screen.getByRole<HTMLSelectElement>("combobox", { name: "Month" });
const runButton = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: "Run payroll" });
const options = () =>
  within(monthField())
    .getAllByRole("option")
    .map((option) => option.textContent);
const tableRows = () =>
  within(screen.getByRole("table"))
    .getAllByRole("row")
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    );
const posts = () =>
  vi
    .mocked(fetch)
    .mock.calls.filter(([, options]) => options?.method === "POST");

async function runMonth(month: string) {
  await userEvent.selectOptions(monthField(), month);
  await userEvent.click(runButton());
}

/** A request that stays pending until answer is called. */
function pendingRequest() {
  let answer = (_response: Response) => {};
  const response = new Promise<Response>((resolve) => (answer = resolve));
  return { post: () => response, answer: (r: Response) => answer(r) };
}

test("the dropdown has a visible label and the last 12 months, newest first", async () => {
  await openPage(ranDecember);

  expect(screen.getByText("Month", { selector: "label" })).toBeTruthy();
  expect(options()).toStrictEqual([
    "Choose a month",
    "2027-01",
    "2026-12",
    "2026-11",
    "2026-10",
    "2026-09",
    "2026-08",
    "2026-07",
    "2026-06",
    "2026-05",
    "2026-04",
    "2026-03",
    "2026-02",
  ]);
});

test("the current month is the same as on the server, which uses UTC", async () => {
  vi.stubEnv("TZ", "Europe/Athens");
  vi.setSystemTime(new Date("2026-12-31T23:30:00Z"));
  expect(new Date().getMonth()).toBe(0); // already January in Athens

  await openPage(ranDecember);

  expect(options().slice(0, 4)).toStrictEqual([
    "Choose a month",
    "2026-12",
    "2026-11",
    "2026-10",
  ]);
  expect(options().at(-1)).toBe("2026-01");
});

test("it starts on 'Choose a month', and the button needs a month", async () => {
  await openPage(ranDecember);

  expect(monthField().selectedOptions[0].textContent).toBe("Choose a month");
  expect(runButton().disabled).toBe(true);

  await userEvent.selectOptions(monthField(), "2026-12");
  expect(runButton().disabled).toBe(false);

  await userEvent.selectOptions(monthField(), "Choose a month");
  expect(runButton().disabled).toBe(true);
});

test("it sends the picked month, and shows the month and number from the API", async () => {
  await openPage(() =>
    Response.json({ id: 4, month: "2026-08", payments: 3 }, { status: 201 }),
  );
  await runMonth("2026-12");

  // Not the picked month, to see that the text really comes from the answer.
  expect(
    await screen.findByText(
      "Payroll for 2026-08 was run. 3 payments are pending.",
    ),
  ).toBeTruthy();

  expect(posts().length).toBe(1);
  const [url, options] = posts()[0];
  expect(url).toBe("/api/payroll");
  expect(new Headers(options?.headers).get("Content-Type")).toBe(
    "application/json",
  );
  expect(JSON.parse(options?.body as string)).toStrictEqual({
    month: "2026-12",
  });
});

test("the button and the dropdown are disabled while the request is pending", async () => {
  const { post, answer } = pendingRequest();
  await openPage(post);
  await runMonth("2026-12");

  await waitFor(() => expect(runButton().disabled).toBe(true));
  expect(monthField().disabled).toBe(true);

  answer(ranDecember());
  await screen.findByText(successText);
  expect(runButton().disabled).toBe(false);
  expect(monthField().disabled).toBe(false);
});

test("two clicks at the same moment send one request", async () => {
  const { post, answer } = pendingRequest();
  await openPage(post);
  await userEvent.selectOptions(monthField(), "2026-12");

  fireEvent.click(runButton());
  fireEvent.click(runButton());

  answer(ranDecember());
  await screen.findByText(successText);
  expect(posts().length).toBe(1);
});

test("the button stays disabled after leaving the page and coming back", async () => {
  const { post, answer } = pendingRequest();
  await openPage(post);
  await runMonth("2026-12");

  await goTo("payments");
  await goTo("payroll");
  // The dropdown can't be used yet, so this is about the request.
  expect(monthField().disabled).toBe(true);
  expect(runButton().disabled).toBe(true);

  answer(ranDecember());
  await waitFor(() => expect(monthField().disabled).toBe(false));
});

test.each([
  ["a 409", alreadyRun, "Payroll for 2026-12 was already run"],
  [
    "a 400",
    () =>
      Response.json(
        { errors: { month: "No active contracts in this month" } },
        { status: 400 },
      ),
    "No active contracts in this month",
  ],
])("%s shows the text from the API", async (_name, post, text) => {
  await openPage(post);
  await runMonth("2026-12");

  expect(await screen.findByText(text)).toBeTruthy();
  expect(screen.queryByText(unknownErrorText)).toBeNull();
  expect(runButton().disabled).toBe(false);
});

test.each([
  [
    "a 500",
    () => Response.json({ error: "Something went wrong" }, { status: 500 }),
  ],
  ["an answer that isn't JSON", () => new Response("<html>", { status: 502 })],
  ["a 400 without a text", () => Response.json({}, { status: 400 })],
  ["no connection", () => Promise.reject(new TypeError("Failed to fetch"))],
])(
  "%s shows the general error, without a retry button",
  async (_name, post) => {
    await openPage(post);
    await runMonth("2026-12");

    expect(await screen.findByText(unknownErrorText)).toBeTruthy();
    const buttons = within(screen.getByRole("main")).getAllByRole("button");
    expect(buttons).toStrictEqual([runButton()]);
    expect(posts().length).toBe(1);
  },
);

test("offline, it fails at once and doesn't run payroll later", async () => {
  await openPage(() => Promise.reject(new TypeError("Failed to fetch")));
  onlineManager.setOnline(false);
  await runMonth("2026-12");

  expect(await screen.findByText(unknownErrorText)).toBeTruthy();
});

test.each([
  ["success", ranDecember, successText],
  ["error", alreadyRun, "Payroll for 2026-12 was already run"],
])(
  "the old %s message disappears when another month is picked",
  async (_name, post, text) => {
    await openPage(post);
    await runMonth("2026-12");
    await screen.findByText(text);

    await userEvent.selectOptions(monthField(), "2026-11");
    await waitFor(() => expect(screen.queryByText(text)).toBeNull());
  },
);

test("the old message disappears when payroll runs again", async () => {
  const second = pendingRequest();
  let calls = 0;
  await openPage(() => (calls++ === 0 ? ranDecember() : second.post()));
  await runMonth("2026-12");
  await screen.findByText(successText);

  await userEvent.click(runButton());
  await waitFor(() => expect(screen.queryByText(successText)).toBeNull());

  second.answer(alreadyRun());
  expect(
    await screen.findByText("Payroll for 2026-12 was already run"),
  ).toBeTruthy();
  expect(screen.queryByText(successText)).toBeNull();
});

test("the payments tab shows the new payments, also if it was open before", async () => {
  await openPage(ranDecember);
  await goTo("payments");
  await screen.findByRole("table");
  expect(tableRows().length).toBe(1);

  await goTo("payroll");
  await runMonth("2026-12");
  await screen.findByText(successText);

  await goTo("payments");
  await waitFor(() =>
    expect(tableRows()).toStrictEqual([
      ["Ana Silva", "3800.00", "EUR", "2026-12-31", "pending"],
      ["John Carter", "7500.00", "USD", "2026-12-31", "pending"],
      ["Ana Silva", "3800.00", "EUR", "2026-11-30", "paid"],
    ]),
  );
  expect(options()).toStrictEqual(["All", "2026-12", "2026-11"]);
});

test("the payments tab updates when payroll finishes after leaving the page", async () => {
  const { post, answer } = pendingRequest();
  await openPage(post);
  await runMonth("2026-12");
  await goTo("payments");
  await screen.findByRole("table");
  expect(tableRows().length).toBe(1);

  answer(ranDecember());
  await waitFor(() => expect(tableRows().length).toBe(3));
});

test("the payments are loaded again after an error, in case payroll did run", async () => {
  await openPage(alreadyRun);
  await goTo("payments");
  await screen.findByRole("table");
  const loads = () =>
    vi.mocked(fetch).mock.calls.filter(([url]) => url === "/api/payments")
      .length;
  const before = loads();

  await goTo("payroll");
  await runMonth("2026-12");
  await screen.findByText("Payroll for 2026-12 was already run");
  await goTo("payments");
  await waitFor(() => expect(loads()).toBe(before + 1));
});
