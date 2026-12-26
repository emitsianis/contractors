/*
 * FEATURE 1, part 2 of 2: the page   (do server/contractors.ts first)
 *
 * A search box and a table: Name, Email, Country, Company, Active contracts.
 *
 * Rules:
 *   1. Everyone is listed when the page opens.
 *   2. Typing searches on the server, 300 ms after the last key press.
 *   3. "  ana " and "ana" are the same search: no second request.
 *   4. First load shows "Loading...".
 *   5. An error shows a message and a "Try again" button that works.
 *   6. No results shows:  No contractors match "zzz".
 *   7. A missing email shows "no email".
 *   8. An old, slow answer never replaces a newer one.
 *
 * Use TanStack Query (like react-06) and the parts in src/ui.tsx.
 * Put the type and the fetch function in src/contractors/api.ts.
 * fetch('/api/contractors?q=...') already reaches the server.
 *
 * To see rule 5: stop the API, or throw an error in your route.
 *
 * Bonus: keep the old table on screen while the next search loads, instead
 *        of flashing "Loading...". Look up  placeholderData.
 *
 * Before you say done, click through rules 1 to 8 once.
 *
 * Then answer here: what is in state, and what is not?
 */
import { Message, PageTitle } from '../ui.tsx'

export function ContractorsPage() {
  return (
    <>
      <PageTitle>Contractors</PageTitle>
      <Message>Your turn: src/contractors/ContractorsPage.tsx</Message>
    </>
  )
}
