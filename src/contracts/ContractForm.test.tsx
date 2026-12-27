/*
 * Page tests for the contract form. The setup and the first test are ready.
 *
 * Your turn, two bugs from harness/bugs.ts still escape:
 *
 *   1. "a new contract goes to the wrong contractor"
 *      Fill in the form, choose Nikos, save. Was Nikos's id sent?
 *      What the form sent (saving also reloads the contractors, so look for
 *      the POST, not for the last request):
 *        const post = vi.mocked(fetch).mock.calls.find(
 *          ([, options]) => options?.method === "POST",
 *        );
 *        JSON.parse(post?.[1]?.body as string)
 *
 *   2. "no empty option, ui and state differ"
 *      Open the form and touch nothing. What does the dropdown show?
 *      Wait for the contractors first.
 *
 * Find a field by its label:   screen.getByLabelText("Title")
 * Choose in a dropdown:        await userEvent.selectOptions(field, "Nikos Georgiou")
 * Fill in a date:              await userEvent.type(field, "2026-01-01")
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import type { Contractor } from "../contractors/api.ts";
import { ContractForm } from "./ContractForm.tsx";
import userEvent from "@testing-library/user-event";

const ana: Contractor = {
  id: 3,
  fullName: "Ana Silva",
  email: null,
  country: "PT",
  company: "Acme Corp",
  activeContracts: 1,
};
const nikos: Contractor = { ...ana, id: 9, fullName: "Nikos Georgiou" };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** Opens the form for a new contract. Saving always works. */
function openForm() {
  const onClose = vi.fn();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, _options?: RequestInit) =>
      url.startsWith("/api/contractors")
        ? Response.json([ana, nikos])
        : Response.json({}, { status: 201 }),
    ),
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ContractForm onClose={onClose} />
    </QueryClientProvider>,
  );
  return { onClose };
}

test("every contractor can be chosen", async () => {
  openForm();

  expect(await screen.findByRole("option", { name: "Ana Silva" })).toBeTruthy();
  expect(screen.getByRole("option", { name: "Nikos Georgiou" })).toBeTruthy();
});

test("The correct contractor id is sent", async () => {
  const { onClose } = openForm();

  expect(await screen.findByRole("option", { name: "Ana Silva" })).toBeTruthy();

  await userEvent.type(screen.getByLabelText("Title"), "Developer");
  await userEvent.type(screen.getByLabelText("Monthly Rate"), "4200");
  await userEvent.type(screen.getByLabelText("Start Date"), "2026-01-01");
  await screen.findByRole("option", { name: "Nikos Georgiou" });
  await userEvent.selectOptions(
    screen.getByLabelText("Contractor"),
    "Nikos Georgiou",
  );

  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  const post = vi
    .mocked(fetch)
    .mock.calls.find(([, options]) => options?.method === "POST");

  await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
  const body = JSON.parse(post?.[1]?.body as string);
  expect(body.contractorId).toBe(9);
});

test("an empty form has no contractor value", async () => {
  openForm();

  expect(await screen.findByRole("option", { name: "Ana Silva" })).toBeTruthy();

  const select = screen.getByLabelText<HTMLSelectElement>("Contractor");
  expect(select.value).toBe("");
});
