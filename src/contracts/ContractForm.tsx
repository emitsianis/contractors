/*
 * FEATURE 2, step 3 of 4: the form   (do steps 1 and 2 first)
 *
 * One form for adding and editing: Contractor, Title, Monthly rate, Currency,
 * Start date, End date, and the buttons Save and Cancel.
 *
 * Rules:
 *   1. Adding starts empty, with EUR chosen. Editing starts with the
 *      contract's values, and the contractor can't be changed.
 *   2. Save with wrong values shows each message under its field, and sends
 *      no request. Check with contractSchema, don't write the rules again.
 *   3. After that, fixing a field removes its message straight away.
 *   4. Errors that only the server finds (400) also show under their field.
 *      Any other failure shows one general message, and keeps what was typed.
 *   5. Save is disabled while saving, so a double click adds only one.
 *   6. After saving, the form closes and the list shows the change. The
 *      Contractors tab shows the right number of active contracts too.
 *   7. No end date is sent as null, not as "".
 *   8. With the form open, Edit on another row shows that row's values.
 *
 * New here: useMutation, for changing data (useQuery is for reading it).
 *   const mutation = useMutation({ mutationFn: ..., onSuccess: ... })
 *   mutation.mutate(values)     mutation.isPending     mutation.error
 * And useQueryClient, for invalidateQueries.
 *
 * Use Card, Field, Input, Select and Button from src/ui.tsx. The contractors
 * for the dropdown: the same query as the Contractors page, with no search.
 *
 * Before you say done, click through rules 1 to 8 once.
 *
 * Then answer here: which errors are in state, and which are not?
 */
import { useState } from "react";
import { Button, Card, Field, Input, Select } from "../ui.tsx";
import { FieldsError, saveContract, type Contract } from "./api.ts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getContractors, type Contractor } from "../contractors/api.ts";
import { contractSchema, type ContractInput } from "../../shared/contract.ts";
import z from "zod";

type Props = {
  /** The contract to edit. Missing when adding a new one. */
  contract?: Contract;
  onClose: () => void;
};

const currencies = ["EUR", "USD", "GBP"];

export function ContractForm({ contract, onClose }: Props) {
  const queryClient = useQueryClient();

  const [submitted, setSubmitted] = useState(false);
  const [formValue, setFormValue] = useState({
    contractorId: String(contract?.contractorId ?? ""),
    title: contract?.title ?? "",
    monthlyRate: contract?.monthlyRate ?? "",
    currency: contract?.currency ?? "EUR",
    startDate: contract?.startDate ?? "",
    endDate: contract?.endDate ?? "",
  });

  const { data } = useQuery<Contractor[]>({
    queryKey: ["contractors", ""],
    queryFn: ({ signal }) => getContractors("", signal),
    retry: false,
    staleTime: 60_000,
  });

  const addMutation = useMutation({
    mutationFn: (values: ContractInput) => saveContract(values, contract?.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      queryClient.invalidateQueries({ queryKey: ["contractors"] });
      onClose();
    },
  });

  const result = contractSchema.safeParse({
    ...formValue,
    contractorId: Number(formValue.contractorId),
    endDate: formValue.endDate || null,
  });

  const errors =
    submitted && result.error ? z.flattenError(result.error).fieldErrors : {};

  const serverErrors: Record<string, string> =
    addMutation.error instanceof FieldsError ? addMutation.error.fields : {};

  return (
    <Card>
      {addMutation.error && !(addMutation.error instanceof FieldsError) && (
        <p className="mb-4 text-sm text-red-600">{addMutation.error.message}</p>
      )}
      <form
        onChange={() => addMutation.reset()}
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
          if (result.success) addMutation.mutate(result.data);
        }}
      >
        <Field
          label="Contractor"
          error={errors.contractorId?.[0] ?? serverErrors.contractorId}
        >
          <Select
            disabled={!!contract}
            value={formValue.contractorId}
            onChange={(e) =>
              setFormValue((prev) => ({
                ...prev,
                contractorId: e.target.value,
              }))
            }
          >
            <option value="">Choose a contractor</option>
            {data &&
              data.length > 0 &&
              data.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.fullName}
                </option>
              ))}
          </Select>
        </Field>
        <Field label="Title" error={errors.title?.[0] ?? serverErrors.title}>
          <Input
            value={formValue.title}
            onChange={(e) =>
              setFormValue((prev) => ({ ...prev, title: e.target.value }))
            }
          />
        </Field>
        <Field
          label="Monthly Rate"
          error={errors.monthlyRate?.[0] ?? serverErrors.monthlyRate}
        >
          <Input
            value={formValue.monthlyRate}
            onChange={(e) =>
              setFormValue((prev) => ({ ...prev, monthlyRate: e.target.value }))
            }
          />
        </Field>
        <Field
          label="Currency"
          error={errors.currency?.[0] ?? serverErrors.currency}
        >
          <Select
            value={formValue.currency ?? ""}
            onChange={(e) =>
              setFormValue((prev) => ({
                ...prev,
                currency: e.target.value,
              }))
            }
          >
            {currencies.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Start Date"
          error={errors.startDate?.[0] ?? serverErrors.startDate}
        >
          <Input
            type="date"
            value={formValue.startDate}
            onChange={(e) =>
              setFormValue((prev) => ({ ...prev, startDate: e.target.value }))
            }
          />
        </Field>
        <Field
          label="End Date"
          error={errors.endDate?.[0] ?? serverErrors.endDate}
        >
          <Input
            type="date"
            value={formValue.endDate}
            onChange={(e) =>
              setFormValue((prev) => ({ ...prev, endDate: e.target.value }))
            }
          />
        </Field>
        <div>
          <Button
            style={{ marginRight: "8px" }}
            type="submit"
            disabled={addMutation.isPending}
          >
            Save
          </Button>
          <Button onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}
