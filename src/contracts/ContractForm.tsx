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
import { Button, Card } from "../ui.tsx";
import type { Contract } from "./api.ts";

type Props = {
  /** The contract to edit. Missing when adding a new one. */
  contract?: Contract;
  onClose: () => void;
};

export function ContractForm({ contract, onClose }: Props) {
  return (
    <Card>
      <p className="mb-4 text-sm">
        Your turn: {contract ? `edit "${contract.title}"` : "a new contract"}
      </p>
      <Button onClick={onClose}>Cancel</Button>
    </Card>
  );
}
